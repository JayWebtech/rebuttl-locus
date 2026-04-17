import { DebatesExplorer } from "@/components/debates/debates-explorer";
import { Alert } from "@/components/ui/alert";
import { ApiError, fetchDebatesList } from "@/lib/api-client";

export const metadata = {
  title: "Debates"
};

export default async function DebatesPage() {
  let debates;
  try {
    debates = await fetchDebatesList();
  } catch (e) {
    const msg =
      e instanceof ApiError
        ? e.message
        : "Could not reach the API. Is the server running on NEXT_PUBLIC_API_URL?";
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert tone="error" title="Failed to load debates">
          {msg}
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
          Debates
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Search and filter live debates. Open a row for the full operator console:
          join, rounds, judges, and payment audit.
        </p>
      </header>
      <DebatesExplorer debates={debates} />
    </div>
  );
}
