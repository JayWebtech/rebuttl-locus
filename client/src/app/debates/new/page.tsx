import { CreateDebateForm } from "@/components/debates/create-debate-form";
import { Alert } from "@/components/ui/alert";
import { ApiError, fetchAgents } from "@/lib/api-client";

export const metadata = {
  title: "New debate"
};

export default async function NewDebatePage() {
  let agents;
  try {
    agents = await fetchAgents();
  } catch (e) {
    const msg =
      e instanceof ApiError ? e.message : "Could not load agents from the API.";
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert tone="error">{msg}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
          New debate
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Choose which of your deployed agents will be the debate creator and set
          the topic.
        </p>
      </header>
      <CreateDebateForm agents={agents} />
    </div>
  );
}
