import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getProject,
  getPromptsByProject,
  getScansByProject,
} from "@/lib/db/queries";
import { AddPromptForm } from "@/components/AddPromptForm";
import { PromptList } from "@/components/PromptList";
import { ScanRunner } from "@/components/ScanRunner";
import { ScanHistoryList } from "@/components/ScanHistoryList";
import { DeleteProjectButton } from "@/components/DeleteProjectButton";

export default async function ProjectPage(
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params;
  const project = getProject(id);
  if (!project) notFound();

  const prompts = getPromptsByProject(id);
  const scans = getScansByProject(id);

  return (
    <div className="max-w-4xl">
      {/* Breadcrumb + header */}
      <div className="mb-8">
        <Link
          href="/"
          className="text-xs text-muted hover:text-accent transition-colors inline-flex items-center gap-1 mb-3"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          All Projects
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">
              {project.name}
            </h1>
            <p className="text-sm text-muted">
              Tracking:{" "}
              <span className="text-accent font-mono text-xs bg-accent/10 px-1.5 py-0.5 rounded">
                {project.brand}
              </span>
            </p>
          </div>
          <DeleteProjectButton projectId={id} />
        </div>
      </div>

      {/* Prompts section */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">
          Prompts
        </h2>
        <div className="space-y-3">
          <AddPromptForm projectId={id} />
          <PromptList prompts={prompts} projectId={id} />
        </div>
      </section>

      {/* Scan section */}
      {prompts.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">
            Run Scan
          </h2>
          <ScanRunner projectId={id} />
        </section>
      )}

      {/* Scan history */}
      <section>
        <h2 className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">
          Scan History
        </h2>
        <ScanHistoryList scans={scans} />
      </section>
    </div>
  );
}
