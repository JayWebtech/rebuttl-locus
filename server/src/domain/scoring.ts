/**
 * Weighted judge consensus from Rebuttl system spec.
 */

export type JudgeFinalInput = {
  judgeId: string;
  agentId: string;
  final: number;
  logic: number;
};

export type JudgeWeightDetail = {
  judgeId: string;
  agentId: string;
  judgeScore: number;
  meanScore: number;
  deviation: number;
  weight: number;
};

export type AgentAggregate = {
  agentId: string;
  meanScore: number;
  weightedFinal: number;
  details: JudgeWeightDetail[];
  highLogicCount: number;
};

function clampScore(n: number): number {
  if (n < 0) return 0;
  if (n > 10) return 10;
  return n;
}

export function computeAgentAggregates(
  scores: JudgeFinalInput[]
): AgentAggregate[] {
  const byAgent = new Map<string, JudgeFinalInput[]>();
  for (const s of scores) {
    const list = byAgent.get(s.agentId) ?? [];
    list.push(s);
    byAgent.set(s.agentId, list);
  }

  const out: AgentAggregate[] = [];

  for (const [agentId, judgeRows] of byAgent) {
    const finals = judgeRows.map((r) => clampScore(r.final));
    const meanScore =
      finals.reduce((a, b) => a + b, 0) / Math.max(1, finals.length);

    const details: JudgeWeightDetail[] = [];
    let weightedNum = 0;
    let weightedDen = 0;

    for (const row of judgeRows) {
      const judgeScore = clampScore(row.final);
      const deviation = Math.abs(judgeScore - meanScore);
      let weight = 1 / (1 + deviation);
      if (deviation > 3) {
        weight = 0.1;
      }
      weightedNum += judgeScore * weight;
      weightedDen += weight;
      details.push({
        judgeId: row.judgeId,
        agentId,
        judgeScore,
        meanScore,
        deviation,
        weight
      });
    }

    const weightedFinal =
      weightedDen > 0 ? weightedNum / weightedDen : meanScore;

    const highLogicCount = judgeRows.filter((r) => r.logic >= 8).length;

    out.push({
      agentId,
      meanScore,
      weightedFinal,
      details,
      highLogicCount
    });
  }

  out.sort(
    (a, b) =>
      b.weightedFinal - a.weightedFinal ||
      b.highLogicCount - a.highLogicCount
  );

  return out;
}
