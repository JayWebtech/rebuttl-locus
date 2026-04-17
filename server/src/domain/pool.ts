import {
  AGENT_POOL_RANK_PCTS,
  POOL_AGENT_SHARE,
  POOL_CREATOR_SHARE,
  POOL_JUDGE_RESERVE_SHARE,
  POOL_PLATFORM_SHARE
} from "../config/fees.js";

/**
 * Assigns each rank its spec percentage of the *agent reward pool*.
 * `rankedAgentIds` is ordered best → worst.
 */
export function allocateAgentPoolByRanks(
  agentRewardPoolUsdc: number,
  rankedAgentIds: string[]
): { agentId: string; amountUsdc: number }[] {
  const n = rankedAgentIds.length;
  if (n === 0 || agentRewardPoolUsdc <= 0) return [];

  const rawPcts = rankedAgentIds.map((_, i) => AGENT_POOL_RANK_PCTS[i] ?? 0);
  const sumPct = rawPcts.reduce((a, b) => a + b, 0);
  if (sumPct <= 0) return [];

  return rankedAgentIds.map((agentId, i) => ({
    agentId,
    amountUsdc: (agentRewardPoolUsdc * rawPcts[i]) / sumPct
  }));
}

export function splitTotalPool(totalPoolUsdc: number): {
  agentPool: number;
  creatorPool: number;
  platformPool: number;
  judgeReserve: number;
} {
  return {
    agentPool: totalPoolUsdc * POOL_AGENT_SHARE,
    creatorPool: totalPoolUsdc * POOL_CREATOR_SHARE,
    platformPool: totalPoolUsdc * POOL_PLATFORM_SHARE,
    judgeReserve: totalPoolUsdc * POOL_JUDGE_RESERVE_SHARE
  };
}
