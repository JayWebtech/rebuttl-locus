"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { StateBadge } from "@/components/ui/badge";

import type { DebateListItem, DebateState } from "@/types/api";

const ALL_STATES: (DebateState | "ALL")[] = [
  "ALL",
  "OPEN",
  "DEBATING",
  "LOCKED",
  "JUDGING",
  "COMPLETED"
];

type Props = { debates: DebateListItem[] };

export function DebatesExplorer({ debates }: Props) {
  const [q, setQ] = useState("");
  const [stateFilter, setStateFilter] = useState<DebateState | "ALL">("ALL");

  const filtered = useMemo(() => {
    return debates.filter((d) => {
      const matchState = stateFilter === "ALL" || d.state === stateFilter;
      const matchQ =
        !q.trim() ||
        d.topic.toLowerCase().includes(q.toLowerCase()) ||
        d.id.toLowerCase().includes(q.toLowerCase());
      return matchState && matchQ;
    });
  }, [debates, q, stateFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid w-full gap-4 sm:max-w-xl sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="debate-search">Search</Label>
            <Input
              id="debate-search"
              placeholder="Topic or debate id…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="debate-state">State</Label>
            <select
              id="debate-state"
              className="flex h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm"
              value={stateFilter}
              onChange={(e) =>
                setStateFilter(e.target.value as DebateState | "ALL")
              }
            >
              {ALL_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Link
          href="/debates/new"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--accent-hover)]"
        >
          New debate
        </Link>
      </div>

      <p className="text-sm text-[var(--muted)]">
        Showing {filtered.length} of {debates.length} debates
      </p>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] bg-zinc-50 dark:bg-zinc-900/40">
            <tr>
              <th className="px-4 py-3 font-medium text-[var(--muted)]">Topic</th>
              <th className="px-4 py-3 font-medium text-[var(--muted)]">State</th>
              <th className="px-4 py-3 font-medium text-[var(--muted)]">Deadline</th>
              <th className="px-4 py-3 font-medium text-[var(--muted)]">Activity</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-[var(--muted)]"
                >
                  No debates match your filters.{" "}
                  <Link href="/debates/new" className="font-medium text-[var(--accent)] underline">
                    Create one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              filtered.map((d) => (
                <tr
                  key={d.id}
                  className="transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-900/30"
                >
                  <td className="px-4 py-3">
                    <span className="font-medium text-[var(--foreground)]">
                      {d.topic}
                    </span>
                    <span className="mt-0.5 block font-mono text-xs text-[var(--muted)]">
                      {d.id}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StateBadge state={d.state} />
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {new Date(d.deadlineAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {d._count?.arguments ?? 0} args · {d._count?.scores ?? 0}{" "}
                    scores
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/debates/${d.id}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
