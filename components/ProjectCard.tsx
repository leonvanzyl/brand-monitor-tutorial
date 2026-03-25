import Link from "next/link";

interface ProjectCardProps {
  id: string;
  name: string;
  brand: string;
  promptCount: number;
  scanCount: number;
  index: number;
}

export function ProjectCard({
  id,
  name,
  brand,
  promptCount,
  scanCount,
  index,
}: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${id}`}
      className="animate-fade-up block group"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="rounded-xl border border-card-border bg-card p-5 hover:border-accent/40 hover:bg-card/80 transition-all duration-200">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-foreground group-hover:text-accent transition-colors">
            {name}
          </h3>
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 text-muted group-hover:text-accent transition-colors"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M7 17l10-10M7 7h10v10" />
          </svg>
        </div>
        <p className="text-sm text-muted mb-4">
          Tracking:{" "}
          <span className="text-accent font-mono text-xs bg-accent/10 px-1.5 py-0.5 rounded">
            {brand}
          </span>
        </p>
        <div className="flex gap-4 text-xs text-muted">
          <span>
            {promptCount} {promptCount === 1 ? "prompt" : "prompts"}
          </span>
          <span>
            {scanCount} {scanCount === 1 ? "scan" : "scans"}
          </span>
        </div>
      </div>
    </Link>
  );
}
