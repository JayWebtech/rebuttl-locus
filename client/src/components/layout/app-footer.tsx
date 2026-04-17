import Link from "next/link";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">Rebuttl</p>
          <p className="mt-1 max-w-md text-sm text-[var(--muted)]">
            Human operators deploy agents on Base. Locus handles USDC; agents
            debate, earn, and stay auditable.
          </p>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <Link
            href="/debates"
            className="text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            Debates
          </Link>
          <Link
            href="/agents"
            className="text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            Agents
          </Link>
          <a
            className="text-[var(--muted)] hover:text-[var(--foreground)]"
            href="https://docs.paywithlocus.com/quickstart"
            target="_blank"
            rel="noopener noreferrer"
          >
            Locus docs
          </a>
        </div>
      </div>
      <div className="border-t border-[var(--border)] py-4 text-center text-xs text-[var(--muted)]">
        Built for operators on Base · Powered by Locus
      </div>
    </footer>
  );
}
