import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  createdAt: text("created_at").notNull(),
});

export const prompts = sqliteTable("prompts", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  createdAt: text("created_at").notNull(),
});

export const scans = sqliteTable("scans", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  brand: text("brand").notNull(),
  status: text("status").notNull(), // "running" | "completed" | "partial"
  createdAt: text("created_at").notNull(),
});

export const schedules = sqliteTable("schedules", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  cron: text("cron").notNull(), // cron expression e.g. "0 * * * *"
  label: text("label").notNull(), // human-readable e.g. "Every hour"
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
});

export const scanResults = sqliteTable("scan_results", {
  id: text("id").primaryKey(),
  scanId: text("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  model: text("model").notNull(),
  prompt: text("prompt").notNull(),
  snapshotId: text("snapshot_id").notNull(),
  status: text("status").notNull(), // "pending" | "ready" | "error"
  answerText: text("answer_text"),
  mentioned: integer("mentioned", { mode: "boolean" }),
  error: text("error"),
});
