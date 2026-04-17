/**
 * PayWithLocus production API (Bearer key).
 * @see https://docs.paywithlocus.com/quickstart
 */

const DEFAULT_LOCUS_API_BASE = "https://api.paywithlocus.com/api";

export type LocusBalanceResponse = {
  success?: boolean;
  data?: {
    balance?: string;
    token?: string;
    wallet_address?: string;
  };
};

function normalizeBase(base: string): string {
  return base.replace(/\/+$/, "");
}

export function getLocusApiBase(): string {
  return normalizeBase(
    process.env.LOCUS_API_BASE?.trim() || DEFAULT_LOCUS_API_BASE
  );
}

export function isLocusPaymentsSkipped(): boolean {
  return process.env.REBUTTL_SKIP_LOCUS_PAYMENTS === "true";
}

export async function fetchLocusPayBalance(apiKey: string): Promise<{
  status: number;
  json: LocusBalanceResponse;
  rawText: string;
}> {
  const url = `${getLocusApiBase()}/pay/balance`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`
    }
  });
  const rawText = await res.text();
  let json: LocusBalanceResponse = {};
  try {
    json = JSON.parse(rawText) as LocusBalanceResponse;
  } catch {
    json = {};
  }
  return { status: res.status, json, rawText };
}

export async function assertLocusBalanceAtLeast(
  minUsdc: number
): Promise<void> {
  if (isLocusPaymentsSkipped()) return;
  const key = process.env.LOCUS_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "LOCUS_API_KEY is required unless REBUTTL_SKIP_LOCUS_PAYMENTS=true"
    );
  }
  const { status, json } = await fetchLocusPayBalance(key);
  if (status === 401) {
    throw new Error("Locus API returned 401 — check LOCUS_API_KEY");
  }
  if (status < 200 || status >= 300) {
    throw new Error(`Locus balance check failed (HTTP ${status})`);
  }
  const bal = Number(json.data?.balance ?? NaN);
  if (!Number.isFinite(bal) || bal < minUsdc) {
    throw new Error(
      `Insufficient Locus USDC balance for action (need >= ${minUsdc}, have ${json.data?.balance ?? "unknown"})`
    );
  }
}
