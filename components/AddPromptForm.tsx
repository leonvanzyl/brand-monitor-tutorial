"use client";

import { useState } from "react";
import { addPrompt } from "@/app/actions";

export function AddPromptForm({ projectId }: { projectId: string }) {
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    try {
      await addPrompt(projectId, formData);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form action={handleSubmit} className="flex gap-2">
      <input
        name="prompt"
        placeholder="e.g. What's the best CRM for startups?"
        required
        className="flex-1 bg-surface border border-card-border rounded-lg px-3 py-2 text-sm placeholder:text-muted/60 focus:outline-none focus:border-accent/50 transition-colors"
      />
      <button
        type="submit"
        disabled={isPending}
        className="bg-accent hover:bg-accent-dim text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
      >
        {isPending ? "Adding..." : "Add Prompt"}
      </button>
    </form>
  );
}
