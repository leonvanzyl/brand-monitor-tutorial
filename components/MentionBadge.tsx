export function MentionBadge({
  status,
  mentioned,
}: {
  status: string;
  mentioned: boolean | null;
}) {
  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted">
        <span className="w-2 h-2 rounded-full bg-muted animate-pulse-dot" />
        Pending
      </span>
    );
  }

  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-danger/80">
        <span className="w-2 h-2 rounded-full bg-danger" />
        Error
      </span>
    );
  }

  if (mentioned) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-success font-medium">
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="M20 6L9 17l-5-5" />
        </svg>
        Mentioned
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-danger/80">
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5}>
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
      Not found
    </span>
  );
}
