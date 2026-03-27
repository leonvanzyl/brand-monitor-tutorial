// ── Stub queries (no database needed for UI boilerplate) ──

type Project = { id: string; name: string; brand: string; createdAt: string };
type Prompt = { id: string; projectId: string; text: string; createdAt: string };
type Scan = { id: string; projectId: string; brand: string; status: string; createdAt: string };
type ScanResult = { id: string; scanId: string; model: string; prompt: string; snapshotId: string; status: string; answerText: string | null; mentioned: boolean | null; error: string | null };
type Schedule = { id: string; projectId: string; cron: string; label: string; active: boolean; createdAt: string };

// ── Projects ──

export function getProjects(): Project[] {
  return [];
}

export function getProject(_id: string): Project | undefined {
  return undefined;
}

export function createProject(_data: { id: string; name: string; brand: string }) {}

export function deleteProject(_id: string) {}

// ── Prompts ──

export function getPromptsByProject(_projectId: string): Prompt[] {
  return [];
}

export function createPrompt(_data: { id: string; projectId: string; text: string }) {}

export function deletePrompt(_id: string) {}

// ── Scans ──

export function getScansByProject(_projectId: string): Scan[] {
  return [];
}

export function getScan(_id: string): Scan | undefined {
  return undefined;
}

export function createScan(_data: { id: string; projectId: string; brand: string }) {}

export function updateScanStatus(_id: string, _status: string) {}

// ── Scan Results ──

export function getResultsByScan(_scanId: string): ScanResult[] {
  return [];
}

export function createScanResult(_data: { id: string; scanId: string; model: string; prompt: string; snapshotId: string }) {}

export function updateScanResult(_id: string, _data: { status?: string; snapshotId?: string; answerText?: string | null; mentioned?: boolean | null; error?: string | null }) {}

// ── Schedules ──

export function getSchedulesByProject(_projectId: string): Schedule[] {
  return [];
}

export function getActiveSchedules(): Schedule[] {
  return [];
}

export function getSchedule(_id: string): Schedule | undefined {
  return undefined;
}

export function createSchedule(_data: { id: string; projectId: string; cron: string; label: string }) {}

export function updateScheduleActive(_id: string, _active: boolean) {}

export function deleteSchedule(_id: string) {}
