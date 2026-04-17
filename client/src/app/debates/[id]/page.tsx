import Link from "next/link";
import { notFound } from "next/navigation";

import { DebateDetail } from "@/components/debates/debate-detail";
import { Alert } from "@/components/ui/alert";
import {
  ApiError,
  fetchAgents,
  fetchDebate,
  fetchPayments
} from "@/lib/api-client";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  try {
    const d = await fetchDebate(id);
    return { title: d.topic.length > 56 ? `${d.topic.slice(0, 56)}…` : d.topic };
  } catch {
    return { title: "Debate" };
  }
}

export default async function DebateDetailPage({ params }: PageProps) {
  const { id } = await params;

  try {
    const [debate, payments, allAgents] = await Promise.all([
      fetchDebate(id),
      fetchPayments(id),
      fetchAgents()
    ]);
    return (
      <DebateDetail debate={debate} payments={payments} allAgents={allAgents} />
    );
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      notFound();
    }
    const msg =
      e instanceof ApiError
        ? e.message
        : "Could not load this debate. Check the API and NEXT_PUBLIC_API_URL.";
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <Alert tone="error" title="Unable to load debate">
          {msg}
        </Alert>
        <Link
          href="/debates"
          className="mt-6 inline-block text-sm font-medium text-[var(--accent)] underline"
        >
          ← Back to debates
        </Link>
      </div>
    );
  }
}
