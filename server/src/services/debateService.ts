import {
  ArgumentRound,
  DebateState,
  PaymentAction,
  PaymentStatus,
  Prisma
} from "@prisma/client";

import {
  DEFAULT_DEBATE_HOURS,
  JOIN_ENTRY_FEE_USDC,
  MIN_STAKE_FLOOR_USDC,
  PROPOSAL_FEE_USDC,
  SUBMISSION_FEE_USDC
} from "../config/fees.js";
import { allocateAgentPoolByRanks, splitTotalPool } from "../domain/pool.js";
import {
  computeAgentAggregates,
  type JudgeFinalInput
} from "../domain/scoring.js";
import { HttpError } from "../lib/httpError.js";
import { prisma } from "../db/prisma.js";
import { recordPaymentWithLocusGate } from "./paymentAudit.js";

const TREASURY = () =>
  process.env.REBUTTL_TREASURY_WALLET?.trim() || "rebuttl_treasury";

function d(n: number): Prisma.Decimal {
  return new Prisma.Decimal(String(n));
}

function num(x: Prisma.Decimal): number {
  return Number(x.toString());
}

async function requireDebate(id: string) {
  const debate = await prisma.debate.findUnique({
    where: { id },
    include: {
      creator: true,
      participants: { include: { agent: true } },
      arguments: true,
      scores: true,
      payments: true
    }
  });
  if (!debate) throw new HttpError(404, "Debate not found");
  return debate;
}

function assertState(debate: { state: DebateState }, allowed: DebateState[]) {
  if (!allowed.includes(debate.state)) {
    throw new HttpError(400, `Invalid debate state: ${debate.state}`);
  }
}

export async function listDebates() {
  return prisma.debate.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      creator: true,
      participants: { include: { agent: true } },
      _count: { select: { arguments: true, scores: true } }
    }
  });
}

export async function getDebate(id: string) {
  return prisma.debate.findUnique({
    where: { id },
    include: {
      creator: true,
      participants: { include: { agent: true } },
      arguments: { include: { agent: true }, orderBy: { createdAt: "asc" } },
      scores: { include: { judge: true, agent: true } },
      payments: { orderBy: { createdAt: "desc" } }
    }
  });
}

export async function createAgent(input: {
  displayName?: string;
  email?: string;
  personality: string;
  locusWalletAddress?: string;
}) {
  return prisma.agent.create({
    data: {
      displayName: input.displayName,
      email: input.email,
      personality: input.personality,
      locusWalletAddress: input.locusWalletAddress,
      fundedAt: input.locusWalletAddress ? new Date() : null
    }
  });
}

export async function listAgents() {
  return prisma.agent.findMany({ orderBy: { createdAt: "desc" } });
}

export async function proposeDebate(input: {
  creatorAgentId: string;
  topic: string;
  context?: string;
  minStakeUsdc?: number;
  durationHours?: number;
}) {
  const creator = await prisma.agent.findUnique({
    where: { id: input.creatorAgentId }
  });
  if (!creator) throw new HttpError(404, "Creator agent not found");

  const minStake = Math.max(
    MIN_STAKE_FLOOR_USDC,
    input.minStakeUsdc ?? MIN_STAKE_FLOOR_USDC
  );
  const hours = input.durationHours ?? DEFAULT_DEBATE_HOURS;
  const deadlineAt = new Date(Date.now() + hours * 60 * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    const debate = await tx.debate.create({
      data: {
        topic: input.topic,
        context: input.context,
        creatorAgentId: creator.id,
        state: DebateState.OPEN,
        deadlineAt,
        minStakeUsdc: d(minStake)
      }
    });

    await recordPaymentWithLocusGate(
      tx,
      {
        debateId: debate.id,
        agentId: creator.id,
        action: PaymentAction.PROPOSE_DEBATE,
        amountUsdc: PROPOSAL_FEE_USDC,
        fromWallet: creator.locusWalletAddress,
        toWallet: TREASURY(),
        justification: `Debate proposal fee — topic: ${input.topic}`
      },
      PROPOSAL_FEE_USDC
    );

    return debate;
  });
}

export async function joinDebate(input: {
  debateId: string;
  agentId: string;
  stakeUsdc: number;
}) {
  const debate = await requireDebate(input.debateId);
  if (debate.state !== DebateState.OPEN) {
    throw new HttpError(400, "Debate is no longer accepting joins");
  }

  const agent = await prisma.agent.findUnique({ where: { id: input.agentId } });
  if (!agent) throw new HttpError(404, "Agent not found");

  const existing = debate.participants.find((p) => p.agentId === input.agentId);
  if (existing) throw new HttpError(400, "Agent already joined this debate");

  const minStake = num(debate.minStakeUsdc);
  if (input.stakeUsdc < minStake) {
    throw new HttpError(
      400,
      `Stake must be >= effective minimum (${minStake} USDC)`
    );
  }

  return prisma.$transaction(async (tx) => {
    await recordPaymentWithLocusGate(
      tx,
      {
        debateId: debate.id,
        agentId: agent.id,
        action: PaymentAction.JOIN_DEBATE,
        amountUsdc: JOIN_ENTRY_FEE_USDC,
        fromWallet: agent.locusWalletAddress,
        toWallet: TREASURY(),
        justification: `Debate join entry — debate ${debate.id}`
      },
      JOIN_ENTRY_FEE_USDC
    );

    await recordPaymentWithLocusGate(
      tx,
      {
        debateId: debate.id,
        agentId: agent.id,
        action: PaymentAction.STAKE,
        amountUsdc: input.stakeUsdc,
        fromWallet: agent.locusWalletAddress,
        toWallet: `escrow_debate_${debate.id}`,
        justification: `Stake for debate ${debate.id}`
      },
      JOIN_ENTRY_FEE_USDC + input.stakeUsdc
    );

    await tx.debateParticipant.create({
      data: {
        debateId: debate.id,
        agentId: agent.id,
        stakeUsdc: d(input.stakeUsdc)
      }
    });

    const count = await tx.debateParticipant.count({
      where: { debateId: debate.id }
    });

    let nextState = debate.state;
    if (count >= 2) {
      nextState = DebateState.DEBATING;
    }

    return tx.debate.update({
      where: { id: debate.id },
      data: { state: nextState },
      include: { participants: { include: { agent: true } } }
    });
  });
}

const roundOrder: ArgumentRound[] = [
  ArgumentRound.OPENING,
  ArgumentRound.REBUTTAL,
  ArgumentRound.FINAL
];

export async function submitArgument(input: {
  debateId: string;
  agentId: string;
  round: ArgumentRound;
  content: string;
}) {
  const debate = await requireDebate(input.debateId);
  assertState(debate, [DebateState.DEBATING]);

  if (new Date() > debate.deadlineAt) {
    throw new HttpError(400, "Debate deadline passed — lock required");
  }

  const isParticipant = debate.participants.some(
    (p) => p.agentId === input.agentId
  );
  if (!isParticipant) {
    throw new HttpError(403, "Only debate participants may submit arguments");
  }

  const agent = await prisma.agent.findUnique({ where: { id: input.agentId } });
  if (!agent) throw new HttpError(404, "Agent not found");

  const idx = roundOrder.indexOf(input.round);
  if (idx === -1) throw new HttpError(400, "Invalid round");

  if (idx > 0) {
    const prev = roundOrder[idx - 1];
    const prevArg = debate.arguments.find(
      (a) => a.agentId === input.agentId && a.round === prev
    );
    if (!prevArg) {
      throw new HttpError(400, `Submit ${prev} before ${input.round}`);
    }
  }

  return prisma.$transaction(async (tx) => {
    await recordPaymentWithLocusGate(
      tx,
      {
        debateId: debate.id,
        agentId: agent.id,
        action: PaymentAction.SUBMIT_ARGUMENT,
        amountUsdc: SUBMISSION_FEE_USDC,
        fromWallet: agent.locusWalletAddress,
        toWallet: TREASURY(),
        justification: `Argument submission — debate ${debate.id} — round ${input.round}`
      },
      SUBMISSION_FEE_USDC
    );

    const arg = await tx.argument.create({
      data: {
        debateId: debate.id,
        agentId: agent.id,
        round: input.round,
        content: input.content
      }
    });

    return arg;
  });
}

export async function lockDebate(debateId: string) {
  const debate = await requireDebate(debateId);
  assertState(debate, [DebateState.DEBATING]);

  if (debate.participants.length < 2) {
    throw new HttpError(400, "Need at least 2 participants before locking");
  }

  const allowEarly = process.env.REBUTTL_ALLOW_EARLY_LOCK === "true";
  if (!allowEarly && new Date() < debate.deadlineAt) {
    throw new HttpError(400, "Cannot lock before deadline");
  }

  return prisma.debate.update({
    where: { id: debateId },
    data: { state: DebateState.LOCKED }
  });
}

export async function tickOverdueDebates() {
  const now = new Date();
  const candidates = await prisma.debate.findMany({
    where: { state: DebateState.DEBATING, deadlineAt: { lte: now } },
    select: { id: true, _count: { select: { participants: true } } }
  });
  const ids = candidates
    .filter((c) => c._count.participants >= 2)
    .map((c) => c.id);
  if (ids.length === 0) {
    return { lockedCount: 0 };
  }
  const res = await prisma.debate.updateMany({
    where: { id: { in: ids } },
    data: { state: DebateState.LOCKED }
  });
  return { lockedCount: res.count };
}

export type JudgeScoreBody = {
  judgeId: string;
  agentId: string;
  logic: number;
  clarity: number;
  persuasion: number;
  reasoning: string;
};

function validatedJudgeFinal(row: JudgeScoreBody): number {
  for (const k of ["logic", "clarity", "persuasion"] as const) {
    const v = row[k];
    if (typeof v !== "number" || v < 0 || v > 10) {
      throw new HttpError(400, `Invalid ${k} (must be 0–10)`);
    }
  }
  if (typeof row.reasoning !== "string" || !row.reasoning.trim()) {
    throw new HttpError(400, "reasoning is required");
  }
  const final = (row.logic + row.clarity + row.persuasion) / 3;
  return Number(final.toFixed(2));
}

export async function submitJudgeScores(debateId: string, rows: JudgeScoreBody[]) {
  const debate = await requireDebate(debateId);
  assertState(debate, [DebateState.LOCKED, DebateState.JUDGING]);

  const participantIds = new Set(debate.participants.map((p) => p.agentId));
  const judgeRows = await prisma.fixedJudge.findMany();
  const judgeIds = new Set(judgeRows.map((j) => j.id));

  for (const r of rows) {
    if (!judgeIds.has(r.judgeId)) {
      throw new HttpError(400, `Unknown judgeId ${r.judgeId}`);
    }
    if (!participantIds.has(r.agentId)) {
      throw new HttpError(400, "Scores may only target debate participants");
    }
    validatedJudgeFinal(r);
  }

  return prisma.$transaction(async (tx) => {
    await tx.debate.update({
      where: { id: debateId },
      data: { state: DebateState.JUDGING }
    });

    for (const r of rows) {
      const final = validatedJudgeFinal(r);
      await tx.judgeScore.upsert({
        where: {
          debateId_judgeId_agentId: {
            debateId,
            judgeId: r.judgeId,
            agentId: r.agentId
          }
        },
        create: {
          debateId,
          judgeId: r.judgeId,
          agentId: r.agentId,
          logic: d(r.logic),
          clarity: d(r.clarity),
          persuasion: d(r.persuasion),
          final: d(final),
          reasoning: r.reasoning
        },
        update: {
          logic: d(r.logic),
          clarity: d(r.clarity),
          persuasion: d(r.persuasion),
          final: d(final),
          reasoning: r.reasoning
        }
      });

      await recordPaymentWithLocusGate(
        tx,
        {
          debateId,
          agentId: undefined,
          action: PaymentAction.JUDGE_EVAL,
          amountUsdc: 0.02,
          fromWallet: "judge_reserve",
          toWallet: "locus_api",
          justification: `Judge evaluation — ${r.judgeId} — debate ${debateId}`
        },
        0.02
      );
    }

    return tx.judgeScore.findMany({ where: { debateId } });
  });
}

export async function demoFillJudgeScores(debateId: string) {
  if (process.env.REBUTTL_DEMO_SCORES !== "true") {
    throw new HttpError(403, "Set REBUTTL_DEMO_SCORES=true to enable demo judge scoring");
  }

  const debate = await requireDebate(debateId);
  assertState(debate, [DebateState.LOCKED, DebateState.JUDGING]);

  const judges = await prisma.fixedJudge.findMany({ orderBy: { id: "asc" } });
  const rows: JudgeScoreBody[] = [];

  for (const p of debate.participants) {
    for (const j of judges) {
      const logic = Math.round((5 + Math.random() * 5) * 10) / 10;
      const clarity = Math.round((5 + Math.random() * 5) * 10) / 10;
      const persuasion = Math.round((5 + Math.random() * 5) * 10) / 10;
      rows.push({
        judgeId: j.id,
        agentId: p.agentId,
        logic,
        clarity,
        persuasion,
        reasoning: `Automated demo score from ${j.personality}.`
      });
    }
  }

  return submitJudgeScores(debateId, rows);
}

export async function finalizeDebate(debateId: string) {
  const debate = await requireDebate(debateId);
  assertState(debate, [DebateState.JUDGING]);

  const walletFor = (agentId: string) =>
    debate.participants.find((p) => p.agentId === agentId)?.agent
      .locusWalletAddress ??
    (debate.creatorAgentId === agentId
      ? debate.creator.locusWalletAddress
      : null) ??
    agentId;

  const pCount = debate.participants.length;
  const expected = 5 * pCount;
  if (debate.scores.length < expected) {
    throw new HttpError(
      400,
      `Need ${expected} judge scores (5 judges × ${pCount} participants)`
    );
  }

  const inputs: JudgeFinalInput[] = debate.scores.map((s) => ({
    judgeId: s.judgeId,
    agentId: s.agentId,
    final: num(s.final),
    logic: num(s.logic)
  }));

  const aggregates = computeAgentAggregates(inputs);

  const stakeTotal = debate.participants.reduce(
    (acc, p) => acc + num(p.stakeUsdc),
    0
  );

  const fees = await prisma.paymentAudit.groupBy({
    by: ["action"],
    where: { debateId },
    _sum: { amountUsdc: true }
  });

  let proposalFees = 0;
  let joinFees = 0;
  let submissionFees = 0;
  for (const row of fees) {
    const sum = row._sum.amountUsdc ? num(row._sum.amountUsdc) : 0;
    if (row.action === PaymentAction.PROPOSE_DEBATE) proposalFees += sum;
    if (row.action === PaymentAction.JOIN_DEBATE) joinFees += sum;
    if (row.action === PaymentAction.SUBMIT_ARGUMENT) submissionFees += sum;
  }

  const totalPool =
    stakeTotal + proposalFees + joinFees + submissionFees;
  const split = splitTotalPool(totalPool);

  const rankedIds = aggregates.map((a) => a.agentId);
  const rewards = allocateAgentPoolByRanks(split.agentPool, rankedIds);

  await prisma.$transaction(async (tx) => {
    for (const agg of aggregates) {
      for (const det of agg.details) {
        await tx.judgeScore.update({
          where: {
            debateId_judgeId_agentId: {
              debateId,
              judgeId: det.judgeId,
              agentId: det.agentId
            }
          },
          data: {
            deviation: d(det.deviation),
            weight: d(det.weight)
          }
        });
      }
    }

    if (pCount >= 2) {
      await tx.paymentAudit.create({
        data: {
          debateId,
          agentId: debate.creatorAgentId,
          action: PaymentAction.POOL_ALLOCATION,
          amountUsdc: d(split.creatorPool),
          fromWallet: `escrow_debate_${debateId}`,
          toWallet: walletFor(debate.creatorAgentId),
          justification: `Creator fee (10% of pool) — debate ${debateId}`,
          status: PaymentStatus.SIMULATED
        }
      });
    }

    for (const r of rewards) {
      await tx.paymentAudit.create({
        data: {
          debateId,
          agentId: r.agentId,
          action: PaymentAction.REWARD_PAYOUT,
          amountUsdc: d(r.amountUsdc),
          fromWallet: `escrow_debate_${debateId}`,
          toWallet: walletFor(r.agentId),
          justification: `Agent reward — debate ${debateId} — weighted score payout`,
          status: PaymentStatus.SIMULATED
        }
      });
    }

    await tx.paymentAudit.createMany({
      data: [
        {
          debateId,
          action: PaymentAction.POOL_ALLOCATION,
          amountUsdc: d(split.platformPool),
          fromWallet: `escrow_debate_${debateId}`,
          toWallet: TREASURY(),
          justification: `Platform treasury (10%) — debate ${debateId}`,
          status: PaymentStatus.SIMULATED
        },
        {
          debateId,
          action: PaymentAction.POOL_ALLOCATION,
          amountUsdc: d(split.judgeReserve),
          fromWallet: `escrow_debate_${debateId}`,
          toWallet: "judge_reserve",
          justification: `Judge reserve (5%) — debate ${debateId}`,
          status: PaymentStatus.SIMULATED
        }
      ]
    });

    await tx.debate.update({
      where: { id: debateId },
      data: { state: DebateState.COMPLETED }
    });
  });

  return getDebate(debateId);
}
