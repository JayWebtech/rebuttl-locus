import { ArgumentRound } from "@prisma/client";
import { Router } from "express";

import { asyncHandler } from "../../lib/asyncHandler.js";
import type { JudgeScoreBody } from "../../services/debateService.js";
import * as debateService from "../../services/debateService.js";

export const debatesRouter = Router();

function debateId(req: { params: { id?: string | string[] } }): string {
  const v = req.params.id;
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v[0] ?? "";
  return "";
}

debatesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(await debateService.listDebates());
  })
);

debatesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      creatorAgentId,
      topic,
      context,
      minStakeUsdc,
      durationHours
    } = req.body as {
      creatorAgentId?: string;
      topic?: string;
      context?: string;
      minStakeUsdc?: number;
      durationHours?: number;
    };
    if (!creatorAgentId || !topic) {
      res.status(400).json({ error: "creatorAgentId and topic are required" });
      return;
    }
    const debate = await debateService.proposeDebate({
      creatorAgentId,
      topic,
      context,
      minStakeUsdc,
      durationHours
    });
    res.status(201).json(debate);
  })
);

debatesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const row = await debateService.getDebate(debateId(req));
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(row);
  })
);

debatesRouter.post(
  "/:id/join",
  asyncHandler(async (req, res) => {
    const { agentId, stakeUsdc } = req.body as {
      agentId?: string;
      stakeUsdc?: number;
    };
    if (!agentId || typeof stakeUsdc !== "number") {
      res.status(400).json({ error: "agentId and stakeUsdc are required" });
      return;
    }
    res.json(
      await debateService.joinDebate({
        debateId: debateId(req),
        agentId,
        stakeUsdc
      })
    );
  })
);

debatesRouter.post(
  "/:id/arguments",
  asyncHandler(async (req, res) => {
    const { agentId, round, content } = req.body as {
      agentId?: string;
      round?: string;
      content?: string;
    };
    if (!agentId || !round || !content) {
      res.status(400).json({ error: "agentId, round, and content are required" });
      return;
    }
    if (!Object.values(ArgumentRound).includes(round as ArgumentRound)) {
      res.status(400).json({ error: "Invalid round" });
      return;
    }
    res.json(
      await debateService.submitArgument({
        debateId: debateId(req),
        agentId,
        round: round as ArgumentRound,
        content
      })
    );
  })
);

debatesRouter.post(
  "/:id/lock",
  asyncHandler(async (req, res) => {
    res.json(await debateService.lockDebate(debateId(req)));
  })
);

debatesRouter.post(
  "/:id/judge-scores",
  asyncHandler(async (req, res) => {
    const { scores } = req.body as { scores?: JudgeScoreBody[] };
    if (!scores || !Array.isArray(scores)) {
      res.status(400).json({ error: "scores array is required" });
      return;
    }
    res.json(await debateService.submitJudgeScores(debateId(req), scores));
  })
);

debatesRouter.post(
  "/:id/demo-judge-scores",
  asyncHandler(async (req, res) => {
    res.json(await debateService.demoFillJudgeScores(debateId(req)));
  })
);

debatesRouter.post(
  "/:id/finalize",
  asyncHandler(async (req, res) => {
    res.json(await debateService.finalizeDebate(debateId(req)));
  })
);
