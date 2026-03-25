"use client";

import { useRouter } from "next/navigation";
import { deleteProject } from "@/app/actions";

export function DeleteProjectButton({ projectId }: { projectId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this project and all its data?")) return;
    await deleteProject(projectId);
    router.push("/");
  }

  return (
    <button
      onClick={handleDelete}
      className="text-xs text-muted hover:text-danger transition-colors cursor-pointer"
    >
      Delete Project
    </button>
  );
}
