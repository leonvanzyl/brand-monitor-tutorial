"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createProject } from "@/app/actions";

export function CreateProjectForm() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    try {
      const result = await createProject(formData);
      setIsOpen(false);
      router.push(`/projects/${result.id}`);
    } finally {
      setIsPending(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="rounded-xl border border-dashed border-card-border hover:border-accent/40 bg-card/50 p-5 flex items-center justify-center gap-2 text-sm text-muted hover:text-accent transition-all duration-200 cursor-pointer h-full min-h-[140px]"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        New Project
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-accent/30 bg-card p-5 glow">
      <h3 className="font-semibold text-sm mb-4">Create Project</h3>
      <form action={handleSubmit} className="space-y-3">
        <input
          name="name"
          placeholder="Project name (e.g. Acme CRM)"
          required
          className="w-full bg-surface border border-card-border rounded-lg px-3 py-2 text-sm placeholder:text-muted/60 focus:outline-none focus:border-accent/50 transition-colors"
        />
        <input
          name="brand"
          placeholder="Brand to track (e.g. Acme)"
          required
          className="w-full bg-surface border border-card-border rounded-lg px-3 py-2 text-sm placeholder:text-muted/60 focus:outline-none focus:border-accent/50 transition-colors"
        />
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="bg-accent hover:bg-accent-dim text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isPending ? "Creating..." : "Create"}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-sm text-muted hover:text-foreground px-4 py-2 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
