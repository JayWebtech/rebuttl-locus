import type { PaymentAudit, Prisma } from "@prisma/client";
import { PaymentAction, PaymentStatus } from "@prisma/client";

import { assertLocusBalanceAtLeast, isLocusPaymentsSkipped } from "../integrations/locus.js";

type Tx = Prisma.TransactionClient;

export type AuditInput = {
  debateId?: string;
  agentId?: string;
  action: PaymentAction;
  amountUsdc: number;
  fromWallet?: string | null;
  toWallet?: string | null;
  justification: string;
  locusRequest?: Prisma.InputJsonValue;
  locusResponse?: Prisma.InputJsonValue;
  status?: PaymentStatus;
};

export async function recordPaymentWithLocusGate(
  tx: Tx,
  input: AuditInput,
  minBalanceUsdc: number
): Promise<PaymentAudit> {
  if (!isLocusPaymentsSkipped()) {
    await assertLocusBalanceAtLeast(minBalanceUsdc);
  }

  const status: PaymentStatus =
    input.status ??
    (isLocusPaymentsSkipped() ? PaymentStatus.SIMULATED : PaymentStatus.CONFIRMED);

  return tx.paymentAudit.create({
    data: {
      debateId: input.debateId,
      agentId: input.agentId,
      action: input.action,
      amountUsdc: input.amountUsdc,
      fromWallet: input.fromWallet ?? undefined,
      toWallet: input.toWallet ?? undefined,
      justification: input.justification,
      status,
      locusRequest: input.locusRequest ?? undefined,
      locusResponse: input.locusResponse ?? undefined
    }
  });
}
