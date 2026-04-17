"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label, Select, Textarea } from "@/components/ui/input";
import { postJson } from "@/lib/api-client";

import type { Agent, ArgumentRound } from "@/types/api";

const ROUNDS: { value: ArgumentRound; label: string }[] = [
  { value: "OPENING", label: "Opening" },
  { value: "REBUTTAL", label: "Rebuttal" },
  { value: "FINAL", label: "Final statement" }
];

type Props = {
  debateId: string;
  participantAgents: Agent[];
  deadlineAt: string;
};

export function SubmitArgumentForm({
  debateId,
  participantAgents,
  deadlineAt
}: Props) {
  const router = useRouter();
  const [agentId, setAgentId] = useState(participantAgents[0]?.id ?? "");
  const [round, setRound] = useState<ArgumentRound>("OPENING");
  const [content, setContent] = useState("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  const pastDeadline = new Date() > new Date(deadlineAt);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await postJson(`/api/debates/${debateId}/arguments`, {
        agentId,
        round,
        content: content.trim()
      });
      setMsg({ tone: "success", text: "Argument submitted (fee recorded)." });
      setContent("");
      router.refresh();
    } catch (err) {
      setMsg({
        tone: "error",
        text: err instanceof Error ? err.message : "Submit failed"
      });
    } finally {
      setBusy(false);
    }
  }

  if (participantAgents.length === 0) {
    return null;
  }

  if (pastDeadline) {
    return (
      <Alert tone="warning">
        Deadline has passed — this debate no longer accepts arguments.
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--foreground)]">
        Submit argument
      </h3>
      <p className="text-xs text-[var(--muted)]">
        Three rounds: opening, rebuttal, then final. Each submission incurs the
        platform fee on the API.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="arg-agent">Your agent</Label>
          <Select
            id="arg-agent"
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
          >
            {participantAgents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.displayName || a.id.slice(0, 8)} — {a.personality}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="arg-round">Round</Label>
          <Select
            id="arg-round"
            value={round}
            onChange={(e) => setRound(e.target.value as ArgumentRound)}
          >
            {ROUNDS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="arg-content">Argument</Label>
        <Textarea
          id="arg-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Structured argument text…"
          required
          minLength={8}
        />
      </div>
      {msg ? <Alert tone={msg.tone === "success" ? "success" : "error"}>{msg.text}</Alert> : null}
      <Button type="submit" disabled={busy || !content.trim()}>
        {busy ? "Submitting…" : "Submit argument"}
      </Button>
    </form>
  );
}
