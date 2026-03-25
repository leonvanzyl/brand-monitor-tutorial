import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-card-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center group-hover:bg-accent/30 transition-colors">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-accent"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <span className="font-semibold text-sm tracking-tight">
            AI Brand Monitor
          </span>
        </Link>
        <div className="flex items-center gap-4 text-xs text-muted">
          <span className="hidden sm:inline">
            Powered by{" "}
            <span className="text-accent font-medium">Bright Data</span>
          </span>
        </div>
      </div>
    </header>
  );
}
