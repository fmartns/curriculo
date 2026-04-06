import { z } from "zod";

export const schemaVersion = 1;

const dateText = z.string().max(30);

export const experienceSchema = z.object({
  id: z.string().min(1),
  startDate: dateText,
  endDate: dateText,
  company: z.string().max(120),
  role: z.string().max(120),
  description: z.string().max(2500)
});

export const educationSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(120),
  startDate: dateText,
  endDate: dateText,
  university: z.string().max(150),
  description: z.string().max(2000)
});

export const languageSchema = z.object({
  id: z.string().min(1),
  name: z.string().max(80),
  level: z.string().max(80)
});

export const resumeSchema = z.object({
  resumeMeta: z.object({
    schemaVersion: z.number(),
    createdAt: z.string(),
    lastUpdatedAt: z.string()
  }),
  personal: z.object({
    photo: z.object({
      mode: z.enum(["none", "base64"]),
      value: z.string()
    }),
    fullName: z.string().max(120),
    profession: z.string().max(120),
    phone: z.string().max(40),
    email: z.string().max(120),
    city: z.string().max(120),
    objective: z.string().max(1500)
  }),
  experiences: z.array(experienceSchema),
  education: z.array(educationSchema),
  skills: z.array(z.string().max(80)),
  languages: z.array(languageSchema),
  aiContext: z.object({
    jobDescription: z.string().max(10000),
    lastPromptHash: z.string(),
    lastAdaptedAt: z.string().nullable()
  }),
  history: z.object({
    snapshots: z.array(z.any())
  })
});

export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Language = z.infer<typeof languageSchema>;
export type ResumeData = z.infer<typeof resumeSchema>;

export const aiAdaptationResponseSchema = z.object({
  objective: z.string(),
  experiences: z.array(z.object({ id: z.string(), description: z.string() })),
  education: z.array(z.object({ id: z.string(), description: z.string() })),
  skills: z.array(z.string()),
  languages: z.array(z.object({ id: z.string(), name: z.string(), level: z.string() })),
  notes: z.array(z.string()).optional()
});

export type AiAdaptationResponse = z.infer<typeof aiAdaptationResponseSchema>;
