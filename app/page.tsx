import { getProjects, getPromptsByProject, getScansByProject } from "@/lib/db/queries";
import { ProjectCard } from "@/components/ProjectCard";
import { CreateProjectForm } from "@/components/CreateProjectForm";

export default function Dashboard() {
  const projects = getProjects();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight mb-1">Projects</h1>
        <p className="text-sm text-muted">
          Monitor how AI platforms mention your brand
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project, i) => {
          const promptCount = getPromptsByProject(project.id).length;
          const scanCount = getScansByProject(project.id).length;
          return (
            <ProjectCard
              key={project.id}
              id={project.id}
              name={project.name}
              brand={project.brand}
              promptCount={promptCount}
              scanCount={scanCount}
              index={i}
            />
          );
        })}
        <CreateProjectForm />
      </div>

      {projects.length === 0 && (
        <div className="text-center text-muted mt-12">
          <p className="text-sm">
            Create your first project to start tracking brand mentions across
            ChatGPT, Perplexity, Gemini, Grok, and Copilot.
          </p>
        </div>
      )}
    </div>
  );
}
