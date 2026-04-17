import { getApiBaseUrl } from "./api";

import type { Agent, DebateDetail, DebateListItem, PaymentAudit } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(status: number, message: string, body: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

async function parseResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    let msg = text;
    try {
      const j = JSON.parse(text) as { error?: string };
      if (j?.error) msg = j.error;
    } catch {
      /* keep raw */
    }
    throw new ApiError(res.status, msg || `HTTP ${res.status}`, text);
  }
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

function base(): string {
  return getApiBaseUrl();
}

export async function fetchDebatesList(): Promise<DebateListItem[]> {
  const res = await fetch(`${base()}/api/debates`, {
    cache: "no-store",
    headers: { Accept: "application/json" }
  });
  return parseResponse<DebateListItem[]>(res);
}

export async function fetchDebate(id: string): Promise<DebateDetail> {
  const res = await fetch(`${base()}/api/debates/${encodeURIComponent(id)}`, {
    cache: "no-store",
    headers: { Accept: "application/json" }
  });
  return parseResponse<DebateDetail>(res);
}

export async function fetchPayments(debateId?: string): Promise<PaymentAudit[]> {
  const q = debateId
    ? `?debateId=${encodeURIComponent(debateId)}`
    : "";
  const res = await fetch(`${base()}/api/payments${q}`, {
    cache: "no-store",
    headers: { Accept: "application/json" }
  });
  return parseResponse<PaymentAudit[]>(res);
}

export async function fetchAgents(): Promise<Agent[]> {
  const res = await fetch(`${base()}/api/agents`, {
    cache: "no-store",
    headers: { Accept: "application/json" }
  });
  return parseResponse<Agent[]>(res);
}

export async function postJson<T>(
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  return parseResponse<T>(res);
}
