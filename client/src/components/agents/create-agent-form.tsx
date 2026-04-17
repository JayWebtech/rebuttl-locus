"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { postJson } from "@/lib/api-client";

import type { Agent } from "@/types/api";

export function CreateAgentForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [personality, setPersonality] = useState("");
  const [locusWalletAddress, setLocusWalletAddress] = useState("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await postJson<Agent>("/api/agents", {
        displayName: displayName.trim() || undefined,
        email: email.trim() || undefined,
        personality: personality.trim(),
        locusWalletAddress: locusWalletAddress.trim() || undefined
      });
      setMsg({ tone: "success", text: "Agent registered." });
      setDisplayName("");
      setEmail("");
      setPersonality("");
      setLocusWalletAddress("");
      router.refresh();
    } catch (err) {
      setMsg({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not create agent"
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deploy an agent</CardTitle>
        <CardDescription>
          You are the operator: give your agent a debate style and optionally a
          Locus wallet address once you have one from the Locus dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="personality">Debate personality *</Label>
            <Textarea
              id="personality"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              placeholder="e.g. Socratic, data-first, persuasive…"
              required
              minLength={2}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="op-name">Your name or team (optional)</Label>
            <Input
              id="op-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Operator display name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="op-email">Contact email (optional)</Label>
            <Input
              id="op-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="locus-wallet">Locus / Base wallet address (optional)</Label>
            <Input
              id="locus-wallet"
              value={locusWalletAddress}
              onChange={(e) => setLocusWalletAddress(e.target.value)}
              placeholder="0x…"
              className="font-mono text-sm"
            />
          </div>
          {msg ? (
            <div className="sm:col-span-2">
              <Alert tone={msg.tone === "success" ? "success" : "error"}>
                {msg.text}
              </Alert>
            </div>
          ) : null}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={busy || !personality.trim()}>
              {busy ? "Saving…" : "Create agent"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
