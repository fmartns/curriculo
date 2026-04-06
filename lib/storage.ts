import { createEmptyResume, STORAGE_KEYS } from "@/lib/resume-data";
import { resumeSchema, schemaVersion, type ResumeData } from "@/lib/schema";

const HISTORY_LIMIT = 10;

const safeParse = <T>(value: string | null): T | null => {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

const migrateResume = (data: unknown): ResumeData | null => {
  const parsed = resumeSchema.safeParse(data);
  if (!parsed.success) return null;
  const migrated = parsed.data;
  if (migrated.resumeMeta.schemaVersion !== schemaVersion) {
    migrated.resumeMeta.schemaVersion = schemaVersion;
  }
  return migrated;
};

export const loadResumeFromStorage = (): ResumeData => {
  const primaryRaw = safeParse<unknown>(localStorage.getItem(STORAGE_KEYS.resume));
  const primary = migrateResume(primaryRaw);
  if (primary) return primary;

  const backupRaw = safeParse<unknown>(localStorage.getItem(STORAGE_KEYS.backup));
  const backup = migrateResume(backupRaw);
  if (backup) return backup;

  return createEmptyResume();
};

export const persistResumeToStorage = (resume: ResumeData) => {
  localStorage.setItem(STORAGE_KEYS.resume, JSON.stringify(resume));
};

export const backupResume = (resume: ResumeData) => {
  localStorage.setItem(STORAGE_KEYS.backup, JSON.stringify(resume));
};

export const pushHistorySnapshot = (resume: ResumeData) => {
  const history = safeParse<ResumeData[]>(localStorage.getItem(STORAGE_KEYS.history)) ?? [];
  const updated = [resume, ...history].slice(0, HISTORY_LIMIT);
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(updated));
  return updated;
};

export const getHistory = (): ResumeData[] => {
  return safeParse<ResumeData[]>(localStorage.getItem(STORAGE_KEYS.history)) ?? [];
};
