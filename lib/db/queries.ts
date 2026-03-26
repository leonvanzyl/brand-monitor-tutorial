import { eq, desc } from "drizzle-orm";
import { db } from "./index";
import { projects, prompts, scans, scanResults, schedules } from "./schema";

// ── Projects ──

export function getProjects() {
  return db.select().from(projects).orderBy(desc(projects.createdAt)).all();
}

export function getProject(id: string) {
  return db.select().from(projects).where(eq(projects.id, id)).get();
}

export function createProject(data: { id: string; name: string; brand: string }) {
  return db
    .insert(projects)
    .values({ ...data, createdAt: new Date().toISOString() })
    .run();
}

export function deleteProject(id: string) {
  return db.delete(projects).where(eq(projects.id, id)).run();
}

// ── Prompts ──

export function getPromptsByProject(projectId: string) {
  return db
    .select()
    .from(prompts)
    .where(eq(prompts.projectId, projectId))
    .orderBy(prompts.createdAt)
    .all();
}

export function createPrompt(data: {
  id: string;
  projectId: string;
  text: string;
}) {
  return db
    .insert(prompts)
    .values({ ...data, createdAt: new Date().toISOString() })
    .run();
}

export function deletePrompt(id: string) {
  return db.delete(prompts).where(eq(prompts.id, id)).run();
}

// ── Scans ──

export function getScansByProject(projectId: string) {
  return db
    .select()
    .from(scans)
    .where(eq(scans.projectId, projectId))
    .orderBy(desc(scans.createdAt))
    .all();
}

export function getScan(id: string) {
  return db.select().from(scans).where(eq(scans.id, id)).get();
}

export function createScan(data: {
  id: string;
  projectId: string;
  brand: string;
}) {
  return db
    .insert(scans)
    .values({ ...data, status: "running", createdAt: new Date().toISOString() })
    .run();
}

export function updateScanStatus(id: string, status: string) {
  return db.update(scans).set({ status }).where(eq(scans.id, id)).run();
}

// ── Scan Results ──

export function getResultsByScan(scanId: string) {
  return db
    .select()
    .from(scanResults)
    .where(eq(scanResults.scanId, scanId))
    .all();
}

export function createScanResult(data: {
  id: string;
  scanId: string;
  model: string;
  prompt: string;
  snapshotId: string;
}) {
  return db
    .insert(scanResults)
    .values({ ...data, status: "pending" })
    .run();
}

export function updateScanResult(
  id: string,
  data: {
    status?: string;
    snapshotId?: string;
    answerText?: string | null;
    mentioned?: boolean | null;
    error?: string | null;
  }
) {
  return db.update(scanResults).set(data).where(eq(scanResults.id, id)).run();
}

// ── Schedules ──

export function getSchedulesByProject(projectId: string) {
  return db
    .select()
    .from(schedules)
    .where(eq(schedules.projectId, projectId))
    .orderBy(desc(schedules.createdAt))
    .all();
}

export function getActiveSchedules() {
  return db
    .select()
    .from(schedules)
    .where(eq(schedules.active, true))
    .all();
}

export function getSchedule(id: string) {
  return db.select().from(schedules).where(eq(schedules.id, id)).get();
}

export function createSchedule(data: {
  id: string;
  projectId: string;
  cron: string;
  label: string;
}) {
  return db
    .insert(schedules)
    .values({ ...data, active: true, createdAt: new Date().toISOString() })
    .run();
}

export function updateScheduleActive(id: string, active: boolean) {
  return db.update(schedules).set({ active }).where(eq(schedules.id, id)).run();
}

export function deleteSchedule(id: string) {
  return db.delete(schedules).where(eq(schedules.id, id)).run();
}
