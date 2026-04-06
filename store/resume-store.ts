import { create } from "zustand";

import {
  createEmptyEducation,
  createEmptyExperience,
  createEmptyLanguage,
  createEmptyResume
} from "@/lib/resume-data";
import type { AiAdaptationResponse, ResumeData } from "@/lib/schema";

type SaveStatus = "idle" | "saving" | "saved" | "error";

type ResumeState = {
  resume: ResumeData;
  saveStatus: SaveStatus;
  aiLoading: boolean;
  aiError: string | null;
  aiSuggestion: AiAdaptationResponse | null;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  setSaveStatus: (value: SaveStatus) => void;
  setResume: (updater: (prev: ResumeData) => ResumeData) => void;
  resetResume: () => void;
  addExperience: () => void;
  removeExperience: (id: string) => void;
  addEducation: () => void;
  removeEducation: (id: string) => void;
  addLanguage: () => void;
  removeLanguage: (id: string) => void;
  setAiSuggestion: (value: AiAdaptationResponse | null) => void;
  setAiLoading: (value: boolean) => void;
  setAiError: (value: string | null) => void;
};

export const useResumeStore = create<ResumeState>((set) => ({
  resume: createEmptyResume(),
  saveStatus: "idle",
  aiLoading: false,
  aiError: null,
  aiSuggestion: null,
  hydrated: false,
  setHydrated: (value) => set({ hydrated: value }),
  setSaveStatus: (value) => set({ saveStatus: value }),
  setResume: (updater) =>
    set((state) => {
      const next = updater(state.resume);
      return {
        resume: {
          ...next,
          resumeMeta: {
            ...next.resumeMeta,
            lastUpdatedAt: new Date().toISOString()
          }
        }
      };
    }),
  resetResume: () =>
    set({
      resume: createEmptyResume(),
      aiSuggestion: null,
      aiError: null
    }),
  addExperience: () =>
    set((state) => ({
      resume: {
        ...state.resume,
        experiences: [...state.resume.experiences, createEmptyExperience()]
      }
    })),
  removeExperience: (id) =>
    set((state) => ({
      resume: {
        ...state.resume,
        experiences: state.resume.experiences.filter((item) => item.id !== id)
      }
    })),
  addEducation: () =>
    set((state) => ({
      resume: {
        ...state.resume,
        education: [...state.resume.education, createEmptyEducation()]
      }
    })),
  removeEducation: (id) =>
    set((state) => ({
      resume: {
        ...state.resume,
        education: state.resume.education.filter((item) => item.id !== id)
      }
    })),
  addLanguage: () =>
    set((state) => ({
      resume: {
        ...state.resume,
        languages: [...state.resume.languages, createEmptyLanguage()]
      }
    })),
  removeLanguage: (id) =>
    set((state) => ({
      resume: {
        ...state.resume,
        languages: state.resume.languages.filter((item) => item.id !== id)
      }
    })),
  setAiSuggestion: (value) => set({ aiSuggestion: value }),
  setAiLoading: (value) => set({ aiLoading: value }),
  setAiError: (value) => set({ aiError: value })
}));
