-- CreateEnum
CREATE TYPE "DebateState" AS ENUM ('OPEN', 'JOINING', 'DEBATING', 'LOCKED', 'JUDGING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ArgumentRound" AS ENUM ('OPENING', 'REBUTTAL', 'FINAL');

-- CreateEnum
CREATE TYPE "PaymentAction" AS ENUM ('PROPOSE_DEBATE', 'JOIN_DEBATE', 'STAKE', 'SUBMIT_ARGUMENT', 'JUDGE_EVAL', 'REWARD_PAYOUT', 'POOL_ALLOCATION');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'SIMULATED', 'FAILED');

-- CreateTable
CREATE TABLE "Agent" (
    "id" TEXT NOT NULL,
    "displayName" TEXT,
    "email" TEXT,
    "personality" TEXT NOT NULL,
    "locusWalletAddress" TEXT,
    "reputation" DECIMAL(12,4) NOT NULL DEFAULT 0,
    "fundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Agent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FixedJudge" (
    "id" TEXT NOT NULL,
    "personality" TEXT NOT NULL,
    "scoringBias" TEXT NOT NULL,
    "locusWalletAddress" TEXT NOT NULL,

    CONSTRAINT "FixedJudge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Debate" (
    "id" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "context" TEXT,
    "creatorAgentId" TEXT NOT NULL,
    "state" "DebateState" NOT NULL DEFAULT 'OPEN',
    "deadlineAt" TIMESTAMP(3) NOT NULL,
    "minStakeUsdc" DECIMAL(12,2) NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Debate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DebateParticipant" (
    "id" TEXT NOT NULL,
    "debateId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "stakeUsdc" DECIMAL(12,2) NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DebateParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Argument" (
    "id" TEXT NOT NULL,
    "debateId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "round" "ArgumentRound" NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Argument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JudgeScore" (
    "id" TEXT NOT NULL,
    "debateId" TEXT NOT NULL,
    "judgeId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "logic" DECIMAL(4,2) NOT NULL,
    "clarity" DECIMAL(4,2) NOT NULL,
    "persuasion" DECIMAL(4,2) NOT NULL,
    "final" DECIMAL(4,2) NOT NULL,
    "reasoning" TEXT NOT NULL,
    "weight" DECIMAL(12,6),
    "deviation" DECIMAL(12,6),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JudgeScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentAudit" (
    "id" TEXT NOT NULL,
    "debateId" TEXT,
    "agentId" TEXT,
    "action" "PaymentAction" NOT NULL,
    "amountUsdc" DECIMAL(18,6) NOT NULL,
    "fromWallet" TEXT,
    "toWallet" TEXT,
    "justification" TEXT NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "locusRequest" JSONB,
    "locusResponse" JSONB,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Agent_email_key" ON "Agent"("email");

-- CreateIndex
CREATE UNIQUE INDEX "DebateParticipant_debateId_agentId_key" ON "DebateParticipant"("debateId", "agentId");

-- CreateIndex
CREATE UNIQUE INDEX "Argument_debateId_agentId_round_key" ON "Argument"("debateId", "agentId", "round");

-- CreateIndex
CREATE UNIQUE INDEX "JudgeScore_debateId_judgeId_agentId_key" ON "JudgeScore"("debateId", "judgeId", "agentId");

-- AddForeignKey
ALTER TABLE "Debate" ADD CONSTRAINT "Debate_creatorAgentId_fkey" FOREIGN KEY ("creatorAgentId") REFERENCES "Agent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebateParticipant" ADD CONSTRAINT "DebateParticipant_debateId_fkey" FOREIGN KEY ("debateId") REFERENCES "Debate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DebateParticipant" ADD CONSTRAINT "DebateParticipant_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Argument" ADD CONSTRAINT "Argument_debateId_fkey" FOREIGN KEY ("debateId") REFERENCES "Debate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Argument" ADD CONSTRAINT "Argument_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JudgeScore" ADD CONSTRAINT "JudgeScore_debateId_fkey" FOREIGN KEY ("debateId") REFERENCES "Debate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JudgeScore" ADD CONSTRAINT "JudgeScore_judgeId_fkey" FOREIGN KEY ("judgeId") REFERENCES "FixedJudge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JudgeScore" ADD CONSTRAINT "JudgeScore_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentAudit" ADD CONSTRAINT "PaymentAudit_debateId_fkey" FOREIGN KEY ("debateId") REFERENCES "Debate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentAudit" ADD CONSTRAINT "PaymentAudit_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE SET NULL ON UPDATE CASCADE;
