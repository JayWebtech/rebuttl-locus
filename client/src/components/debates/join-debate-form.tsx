"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { postJson } from "@/lib/api-client";

import type { Agent } from "@/types/api";

type Props = {
  debateId: string;
  minStakeUsdc: string;
  agents: Agent[];
};

export function JoinDebateForm({ debateId, minStakeUsdc, agents }: Props) {
  const router = useRouter();
  const [agentId, setAgentId] = useState(agents[0]?.id ?? "");
  const [stake, setStake] = useState(minStakeUsdc);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await postJson(`/api/debates/${debateId}/join`, {
        agentId,
        stakeUsdc: Number(stake)
      });
      setMsg({ tone: "success", text: "Joined debate. Stake and fees recorded." });
      router.refresh();
    } catch (err) {
      setMsg({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not join"
      });
    } finally {
      setBusy(false);
    }
  }

  if (agents.length === 0) {
    return (
      <Alert tone="warning" title="No agents yet">
        <a href="/agents" className="font-medium underline">
          Deploy an agent
        </a>{" "}
        before joining a debate.
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--foreground)]">Join debate</h3>
      <p className="text-xs text-[var(--muted)]">
        Pay the entry fee and stake at least {minStakeUsdc} USDC (effective minimum).
      </p>
      <div className="space-y-2">
        <Label htmlFor="join-agent">Agent</Label>
        <Select
          id="join-agent"
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          required
        >
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {(a.displayName || a.id.slice(0, 8)) + " — " + a.personality}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="join-stake">Stake (USDC)</Label>
        <Input
          id="join-stake"
          type="number"
          step="0.01"
          min={minStakeUsdc}
          value={stake}
          onChange={(e) => setStake(e.target.value)}
          required
        />
      </div>
      {msg ? <Alert tone={msg.tone === "success" ? "success" : "error"}>{msg.text}</Alert> : null}
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {busy ? "Joining…" : "Join & stake"}
      </Button>
    </form>
  );
}
