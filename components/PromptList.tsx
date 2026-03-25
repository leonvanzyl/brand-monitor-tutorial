"use client";

import { deletePromptAction } from "@/app/actions";

interface Prompt {
  id: string;
  text: string;
}

export function PromptList({
  prompts,
  projectId,
}: {
  prompts: Prompt[];
  projectId: string;
}) {
  if (prompts.length === 0) {
    return (
      <p className="text-sm text-muted/60 italic">
        No prompts yet. Add one above to get started.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {prompts.map((prompt) => (
        <li
          key={prompt.id}
          className="flex items-center gap-3 bg-surface/50 border border-card-border rounded-lg px-3 py-2 group"
        >
          <span className="flex-1 text-sm font-mono text-foreground/80">
            {prompt.text}
          </span>
          <button
            onClick={() => deletePromptAction(projectId, prompt.id)}
            className="opacity-0 group-hover:opacity-100 text-muted hover:text-danger transition-all text-xs cursor-pointer"
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
