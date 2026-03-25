"use server";

import { revalidatePath } from "next/cache";
import {
  createProject as dbCreateProject,
  deleteProject as dbDeleteProject,
  createPrompt as dbCreatePrompt,
  deletePrompt as dbDeletePrompt,
} from "@/lib/db/queries";

export async function createProject(formData: FormData) {
  const name = formData.get("name") as string;
  const brand = formData.get("brand") as string;

  if (!name?.trim() || !brand?.trim()) {
    throw new Error("Name and brand are required");
  }

  const id = crypto.randomUUID();
  dbCreateProject({ id, name: name.trim(), brand: brand.trim() });
  revalidatePath("/");
  return { id };
}

export async function deleteProject(projectId: string) {
  dbDeleteProject(projectId);
  revalidatePath("/");
}

export async function addPrompt(projectId: string, formData: FormData) {
  const text = formData.get("prompt") as string;

  if (!text?.trim()) {
    throw new Error("Prompt text is required");
  }

  const id = crypto.randomUUID();
  dbCreatePrompt({ id, projectId, text: text.trim() });
  revalidatePath(`/projects/${projectId}`);
}

export async function deletePromptAction(projectId: string, promptId: string) {
  dbDeletePrompt(promptId);
  revalidatePath(`/projects/${projectId}`);
}
