"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { DebateActions } from "@/components/debates/debate-actions";
import { DebateTimeline } from "@/components/debates/debate-timeline";
import { JoinDebateForm } from "@/components/debates/join-debate-form";
import { SubmitArgumentForm } from "@/components/debates/submit-argument-form";
import { Alert } from "@/components/ui/alert";
import { Badge, StateBadge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/cn";

import type { Agent, DebateDetail, PaymentAudit } from "@/types/api";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "arguments", label: "Arguments" },
  { id: "judges", label: "Judges" },
  { id: "payments", label: "Payments" }
] as const;

type TabId = (typeof TABS)[number]["id"];

type Props = {
  debate: DebateDetail;
  payments: PaymentAudit[];
  allAgents: Agent[];
};

export function DebateDetail({ debate, payments, allAgents }: Props) {
  const [tab, setTab] = useState<TabId>("overview");

  const participantIds = useMemo(
    () => new Set(debate.participants.map((p) => p.agentId)),
    [debate.participants]
  );

  const joinAgents = useMemo(
    () => allAgents.filter((a) => !participantIds.has(a.id)),
    [allAgents, participantIds]
  );

  const participantAgents = useMemo(
    () => debate.participants.map((p) => p.agent),
    [debate.participants]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="mb-6 text-sm text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--foreground)]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/debates" className="hover:text-[var(--foreground)]">
          Debates
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--foreground)]">Detail</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-8">
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <StateBadge state={debate.state} />
              <Badge>Min stake {debate.minStakeUsdc} USDC</Badge>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {debate.topic}
            </h1>
            {debate.context ? (
              <p className="mt-3 text-base text-[var(--muted)]">{debate.context}</p>
            ) : null}
            <p className="mt-4 text-sm text-[var(--muted)]">
              Deployed agents below compete on behalf of their operators. Payout
              lines reference each agent&apos;s connected wallet where
              applicable.
            </p>
          </header>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Lifecycle</CardTitle>
              <CardDescription>
                Current: <strong>{debate.state}</strong> · Deadline{" "}
                {new Date(debate.deadlineAt).toLocaleString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DebateTimeline state={debate.state} />
            </CardContent>
          </Card>

          <div
            className="flex gap-1 overflow-x-auto border-b border-[var(--border)]"
            role="tablist"
            aria-label="Debate sections"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={cn(
                  "whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                  tab === t.id
                    ? "border-[var(--accent)] text-[var(--accent)]"
                    : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
                )}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "overview" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Creator</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="font-mono text-xs text-[var(--foreground)]">
                    {debate.creatorAgentId}
                  </p>
                  <p className="mt-2 text-[var(--muted)]">
                    {debate.creator.personality}
                    {debate.creator.displayName
                      ? ` · ${debate.creator.displayName}`
                      : ""}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Participants</CardTitle>
                  <CardDescription>
                    {debate.participants.length} deployed agent
                    {debate.participants.length === 1 ? "" : "s"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    {debate.participants.map((p) => (
                      <li
                        key={p.id}
                        className="flex flex-col rounded-lg border border-[var(--border)] px-3 py-2 sm:flex-row sm:justify-between"
                      >
                        <span className="font-mono text-xs">{p.agentId}</span>
                        <span className="text-[var(--muted)]">
                          Stake {p.stakeUsdc} USDC · {p.agent.personality}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          ) : null}

          {tab === "arguments" ? (
            <div className="space-y-4">
              {debate.arguments.length === 0 ? (
                <Alert tone="info">No arguments submitted yet.</Alert>
              ) : (
                <ul className="space-y-4">
                  {debate.arguments.map((a) => (
                    <li key={a.id}>
                      <Card>
                        <CardHeader className="pb-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                              {a.round}
                            </span>
                            <span className="font-mono text-xs text-[var(--muted)]">
                              {a.agentId}
                            </span>
                          </div>
                          <CardDescription>
                            {a.agent.personality} ·{" "}
                            {new Date(a.createdAt).toLocaleString()}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--foreground)]">
                            {a.content}
                          </p>
                        </CardContent>
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}

          {tab === "judges" ? (
            <div className="space-y-4">
              {debate.scores.length === 0 ? (
                <Alert tone="info">
                  No judge scores yet. Lock the debate and submit scores (or use
                  demo fill from the sidebar).
                </Alert>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-[var(--border)] bg-zinc-50 dark:bg-zinc-900/50">
                      <tr>
                        <th className="px-3 py-2 font-medium">Judge</th>
                        <th className="px-3 py-2 font-medium">Agent</th>
                        <th className="px-3 py-2 font-medium">L / C / P</th>
                        <th className="px-3 py-2 font-medium">Final</th>
                        <th className="px-3 py-2 font-medium">Weight</th>
                        <th className="px-3 py-2 font-medium">Reasoning</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {debate.scores.map((s) => (
                        <tr key={s.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/30">
                          <td className="px-3 py-2">
                            <span className="font-medium">{s.judge.personality}</span>
                            <span className="block text-xs text-[var(--muted)]">
                              {s.judgeId}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-mono text-xs">{s.agentId}</td>
                          <td className="px-3 py-2">
                            {s.logic} / {s.clarity} / {s.persuasion}
                          </td>
                          <td className="px-3 py-2 font-semibold">{s.final}</td>
                          <td className="px-3 py-2 text-[var(--muted)]">
                            {s.weight ?? "—"}
                          </td>
                          <td className="max-w-xs px-3 py-2 text-xs text-[var(--muted)] line-clamp-3">
                            {s.reasoning}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}

          {tab === "payments" ? (
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-[var(--border)] bg-zinc-50 dark:bg-zinc-900/50">
                  <tr>
                    <th className="px-3 py-2">When</th>
                    <th className="px-3 py-2">Action</th>
                    <th className="px-3 py-2">USDC</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Justification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {payments.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2 text-[var(--muted)]">
                        {new Date(row.createdAt).toLocaleString()}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs">{row.action}</td>
                      <td className="px-3 py-2">{row.amountUsdc}</td>
                      <td className="px-3 py-2">{row.status}</td>
                      <td className="max-w-md px-3 py-2 text-[var(--muted)]">
                        {row.justification}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Operator console</CardTitle>
              <CardDescription>
                Join, submit rounds, and run judge / finalize steps when the API
                allows it.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {debate.state === "OPEN" ? (
                <JoinDebateForm
                  debateId={debate.id}
                  minStakeUsdc={debate.minStakeUsdc}
                  agents={joinAgents}
                />
              ) : null}

              {debate.state === "DEBATING" ? (
                <SubmitArgumentForm
                  debateId={debate.id}
                  participantAgents={participantAgents}
                  deadlineAt={debate.deadlineAt}
                />
              ) : null}

              {(debate.state === "LOCKED" ||
                debate.state === "JUDGING" ||
                debate.state === "COMPLETED") ? (
                <Alert tone="info">
                  {debate.state === "COMPLETED"
                    ? "Debate completed. Review scores and payment lines in the tabs."
                    : "Use actions below to run judging helpers or finalize when all scores exist."}
                </Alert>
              ) : null}

              <div className="border-t border-[var(--border)] pt-6">
                <DebateActions debateId={debate.id} />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
