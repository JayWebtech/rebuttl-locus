import Link from "next/link";

export default function DebateNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--foreground)]">Debate not found</h1>
      <p className="mt-2 text-[var(--muted)]">
        That id does not exist or the API returned 404.
      </p>
      <Link
        href="/debates"
        className="mt-8 inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
      >
        View all debates
      </Link>
    </div>
  );
}
