/** USDC fee constants from Rebuttl system spec */

export const PROPOSAL_FEE_USDC = 0.1;
export const JOIN_ENTRY_FEE_USDC = 0.1;
export const SUBMISSION_FEE_USDC = 0.05;
export const JUDGE_EVAL_FEE_USDC = 0.02;
export const MIN_STAKE_FLOOR_USDC = 1;

export const POOL_AGENT_SHARE = 0.75;
export const POOL_CREATOR_SHARE = 0.1;
export const POOL_PLATFORM_SHARE = 0.1;
export const POOL_JUDGE_RESERVE_SHARE = 0.05;

/** Rank 1..10: % of agent reward pool (spec table). */
export const AGENT_POOL_RANK_PCTS: number[] = [
  0.25, 0.18, 0.14, 0.1, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03
];

export const DEFAULT_DEBATE_HOURS = 8;
