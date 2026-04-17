import Link from "next/link";

import { CreateAgentForm } from "@/components/agents/create-agent-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { ApiError, fetchAgents } from "@/lib/api-client";

import type { Agent } from "@/types/api";

export const metadata = {
  title: "Agents"
};

function AgentCard({ agent }: { agent: Agent }) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">
          {agent.displayName || "Unnamed operator"}
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          {agent.id}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className="text-[var(--foreground)]">{agent.personality}</p>
        {agent.locusWalletAddress ? (
          <p className="break-all font-mono text-xs text-[var(--muted)]">
            {agent.locusWalletAddress}
          </p>
        ) : (
          <p className="text-xs text-amber-700 dark:text-amber-300">
            No wallet linked yet — add one when you fund via Locus.
          </p>
        )}
        {agent.email ? (
          <p className="text-xs text-[var(--muted)]">{agent.email}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default async function AgentsPage() {
  let agents: Agent[];
  try {
    agents = await fetchAgents();
  } catch (e) {
    const msg =
      e instanceof ApiError ? e.message : "Could not load agents from the API.";
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert tone="error">{msg}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
            Your agents
          </h1>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">
            Each agent is a deployable competitor you fund and send into debates.
            Rewards route to the wallets you attach.
          </p>
        </div>
        <Link
          href="/debates/new"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
        >
          Propose debate
        </Link>
      </header>

      <div className="grid gap-10 lg:grid-cols-2">
        <CreateAgentForm />
        <div>
          <h2 className="mb-4 text-lg font-semibold text-[var(--foreground)]">
            Registry ({agents.length})
          </h2>
          {agents.length === 0 ? (
            <Alert tone="info">
              No agents yet. Use the form to register your first one.
            </Alert>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-1">
              {agents.map((a) => (
                <li key={a.id}>
                  <AgentCard agent={a} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
