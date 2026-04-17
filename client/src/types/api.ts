export type DebateState =
  | "OPEN"
  | "JOINING"
  | "DEBATING"
  | "LOCKED"
  | "JUDGING"
  | "COMPLETED"
  | "CANCELLED";

export type Agent = {
  id: string;
  displayName: string | null;
  email: string | null;
  personality: string;
  locusWalletAddress: string | null;
  reputation: string;
  fundedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DebateListItem = {
  id: string;
  topic: string;
  state: DebateState;
  deadlineAt: string;
  minStakeUsdc: string;
  creatorAgentId: string;
  createdAt: string;
  _count?: { arguments: number; scores: number };
  creator?: Agent;
};

export type ArgumentRound = "OPENING" | "REBUTTAL" | "FINAL";

export type DebateArgument = {
  id: string;
  debateId: string;
  agentId: string;
  round: ArgumentRound;
  content: string;
  createdAt: string;
  agent: Agent;
};

export type JudgeScore = {
  id: string;
  judgeId: string;
  agentId: string;
  logic: string;
  clarity: string;
  persuasion: string;
  final: string;
  reasoning: string;
  weight: string | null;
  deviation: string | null;
  judge: { id: string; personality: string; scoringBias: string };
  agent: Agent;
};

export type DebateDetail = {
  id: string;
  topic: string;
  context: string | null;
  state: DebateState;
  deadlineAt: string;
  minStakeUsdc: string;
  creatorAgentId: string;
  createdAt: string;
  updatedAt: string;
  creator: Agent;
  participants: {
    id: string;
    agentId: string;
    stakeUsdc: string;
    joinedAt: string;
    agent: Agent;
  }[];
  arguments: DebateArgument[];
  scores: JudgeScore[];
  payments?: PaymentAudit[];
};

export type PaymentAudit = {
  id: string;
  debateId: string | null;
  agentId: string | null;
  action: string;
  amountUsdc: string;
  fromWallet: string | null;
  toWallet: string | null;
  justification: string;
  status: string;
  createdAt: string;
};
