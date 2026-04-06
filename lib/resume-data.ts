import type { ResumeData } from "@/lib/schema";
import { schemaVersion } from "@/lib/schema";

export const STORAGE_KEYS = {
  resume: "cv_builder.resume.v1",
  backup: "cv_builder.backup.v1",
  history: "cv_builder.history.v1"
} as const;

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const createEmptyResume = (): ResumeData => ({
  resumeMeta: {
    schemaVersion,
    createdAt: "1970-01-01T00:00:00.000Z",
    lastUpdatedAt: "1970-01-01T00:00:00.000Z"
  },
  personal: {
    photo: { mode: "none", value: "" },
    fullName: "",
    profession: "",
    phone: "",
    email: "",
    city: "",
    objective: ""
  },
  experiences: [
    {
      id: "experience-initial",
      startDate: "",
      endDate: "",
      company: "",
      role: "",
      description: ""
    }
  ],
  education: [
    {
      id: "education-initial",
      title: "",
      startDate: "",
      endDate: "",
      university: "",
      description: ""
    }
  ],
  skills: [],
  languages: [{ id: "language-initial", name: "Português", level: "Nativo" }],
  aiContext: {
    jobDescription: "",
    lastPromptHash: "",
    lastAdaptedAt: null
  },
  history: {
    snapshots: []
  }
});

export const createEmptyExperience = () => ({
  id: createId(),
  startDate: "",
  endDate: "",
  company: "",
  role: "",
  description: ""
});

export const createEmptyEducation = () => ({
  id: createId(),
  title: "",
  startDate: "",
  endDate: "",
  university: "",
  description: ""
});

export const createEmptyLanguage = () => ({
  id: createId(),
  name: "",
  level: ""
});
