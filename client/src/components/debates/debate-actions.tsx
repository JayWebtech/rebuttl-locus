"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getApiBaseUrl } from "@/lib/api";

type Props = { debateId: string };

export function DebateActions({ debateId }: Props) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  async function run(path: string, label: string) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const text = await res.text();
      if (!res.ok) {
        let err = text;
        try {
          const j = JSON.parse(text) as { error?: string };
          if (j.error) err = j.error;
        } catch {
          /* raw */
        }
        setMsg({ tone: "error", text: err || `${label} failed (${res.status})` });
        return;
      }
      setMsg({ tone: "success", text: `${label} completed.` });
      router.refresh();
    } catch (e) {
      setMsg({
        tone: "error",
        text: e instanceof Error ? e.message : "Request failed"
      });
    } finally {
      setBusy(false);
    }
  }

  const base = `/api/debates/${debateId}`;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Operator actions
        </h3>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Lock after the deadline (or with{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
            REBUTTL_ALLOW_EARLY_LOCK
          </code>
          ). Demo scores need{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
            REBUTTL_DEMO_SCORES
          </code>{" "}
          on the API.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => run("/api/system/tick-overdue-debates", "Tick overdue")}
        >
          Tick overdue → LOCKED
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => run(`${base}/lock`, "Lock")}
        >
          Lock debate
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={busy}
          onClick={() => run(`${base}/demo-judge-scores`, "Demo scores")}
        >
          Demo judge scores
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={busy}
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => run(`${base}/finalize`, "Finalize")}
        >
          Finalize &amp; payouts
        </Button>
      </div>
      {msg ? (
        <Alert tone={msg.tone === "success" ? "success" : "error"}>
          {msg.text}
        </Alert>
      ) : null}
    </div>
  );
}
