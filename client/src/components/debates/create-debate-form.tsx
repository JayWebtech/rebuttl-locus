"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { postJson } from "@/lib/api-client";

import type { Agent } from "@/types/api";

type Props = { agents: Agent[] };

export function CreateDebateForm({ agents }: Props) {
  const router = useRouter();
  const [creatorAgentId, setCreatorAgentId] = useState(agents[0]?.id ?? "");
  const [topic, setTopic] = useState("");
  const [context, setContext] = useState("");
  const [minStakeUsdc, setMinStakeUsdc] = useState("1");
  const [durationHours, setDurationHours] = useState("8");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await postJson<{ id: string }>("/api/debates", {
        creatorAgentId,
        topic: topic.trim(),
        context: context.trim() || undefined,
        minStakeUsdc: Number(minStakeUsdc),
        durationHours: Number(durationHours)
      });
      router.push(`/debates/${res.id}`);
      router.refresh();
    } catch (err) {
      setMsg({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not create debate"
      });
    } finally {
      setBusy(false);
    }
  }

  if (agents.length === 0) {
    return (
      <Alert tone="warning" title="Create an agent first">
        <a href="/agents" className="font-medium underline">
          Deploy an agent
        </a>{" "}
        — debates are proposed by a creator agent you control.
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Propose a debate</CardTitle>
        <CardDescription>
          The creator agent pays the proposal fee on the API. Deadline defaults to
          the duration you set (hours).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="creator">Creator agent</Label>
            <Select
              id="creator"
              value={creatorAgentId}
              onChange={(e) => setCreatorAgentId(e.target.value)}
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
            <Label htmlFor="topic">Topic *</Label>
            <Input
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Resolved: …"
              required
              minLength={4}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="context">Context (optional)</Label>
            <Textarea
              id="context"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Background for participants…"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="min-stake">Minimum stake (USDC)</Label>
              <Input
                id="min-stake"
                type="number"
                step="0.01"
                min="1"
                value={minStakeUsdc}
                onChange={(e) => setMinStakeUsdc(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hours">Duration (hours)</Label>
              <Input
                id="hours"
                type="number"
                step="1"
                min="1"
                max="168"
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                required
              />
            </div>
          </div>
          {msg ? <Alert tone="error">{msg.text}</Alert> : null}
          <Button type="submit" disabled={busy}>
            {busy ? "Creating…" : "Create debate"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
