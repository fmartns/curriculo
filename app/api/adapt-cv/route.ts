import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { buildAdaptationPrompt } from "@/lib/ai-prompt";
import { aiAdaptationResponseSchema, resumeSchema } from "@/lib/schema";

type RequestBody = {
  resume: unknown;
  jobDescription: string;
  locale?: string;
};

type OpenAIResponsePayload = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      type?: string;
      text?: string;
      json?: unknown;
    }>;
  }>;
  error?: { message?: string };
};

const safeJsonParse = (value: string) => {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
};

const extractStructuredOutput = (payload: OpenAIResponsePayload): unknown => {
  if (payload.output_text) {
    const parsed = safeJsonParse(payload.output_text);
    if (parsed) return parsed;
  }

  for (const item of payload.output ?? []) {
    for (const content of item.content ?? []) {
      if (typeof content.json === "object" && content.json) return content.json;
      if (typeof content.text === "string" && content.text.trim()) {
        const parsed = safeJsonParse(content.text);
        if (parsed) return parsed;
      }
    }
  }

  return null;
};

const buildEducationFallback = () =>
  [
    "- Desenvolvimento de base analitica e organizacional aplicavel ao contexto da vaga.",
    "- Fortalecimento de comunicacao profissional, colaboracao e resolucao de problemas.",
    "- Evolucao academica com foco em aplicacao pratica no ambiente de trabalho."
  ].join("\n");

const buildExperienceFallback = () =>
  [
    "- Atuação orientada a organização, colaboração e execução com qualidade.",
    "- Aplicação de comunicação profissional e resolução de problemas na rotina de trabalho.",
    "- Contribuição para entregas alinhadas às prioridades da vaga."
  ].join("\n");

const toBulletList = (description: string) => {
  const lines = description
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) return "";
  if (lines.every((line) => line.startsWith("- "))) return lines.join("\n");

  const sentences = description
    .split(/[\.\n;]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (!sentences.length) return "";
  return sentences.map((sentence) => `- ${sentence}`).join("\n");
};

const isRedundantEducationDescription = (description: string, title: string, university: string, startDate: string, endDate: string) => {
  const text = description.toLowerCase();
  const includesCoreFields =
    (!!title && text.includes(title.toLowerCase())) ||
    (!!university && text.includes(university.toLowerCase())) ||
    ((!!startDate || !!endDate) && text.includes((startDate || "").toLowerCase()) && text.includes((endDate || "").toLowerCase()));

  return includesCoreFields && (text.includes("instituicao:") || text.includes("periodo:") || text.includes("formacao em"));
};

const sanitizeAgainstOriginal = (inputResume: unknown, adaptation: unknown) => {
  const parsedResume = resumeSchema.parse(inputResume);
  const parsedAdaptation = aiAdaptationResponseSchema.parse(adaptation);

  const experiences = parsedResume.experiences.map((xp) => {
    const match = parsedAdaptation.experiences.find((item) => item.id === xp.id);
    const source = match?.description?.trim() || xp.description.trim() || buildExperienceFallback();
    const description = toBulletList(source);
    return { id: xp.id, description: description || buildExperienceFallback() };
  });

  const education = parsedResume.education.map((ed) => {
    const match = parsedAdaptation.education.find((item) => item.id === ed.id);
    const adaptedDescription = match?.description?.trim();
    const currentDescription = ed.description.trim();
    const currentIsRedundant = isRedundantEducationDescription(
      currentDescription,
      ed.title,
      ed.university,
      ed.startDate,
      ed.endDate
    );
    const safeCurrent = currentIsRedundant ? "" : currentDescription;

    const nextDescription = adaptedDescription || safeCurrent || buildEducationFallback();
    return {
      id: ed.id,
      description: nextDescription
    };
  });

  const languages = parsedResume.languages.map((lang) => {
    const match = parsedAdaptation.languages.find((item) => item.id === lang.id);
    return match ? { ...match } : { id: lang.id, name: lang.name, level: lang.level };
  });

  return {
    objective: parsedAdaptation.objective,
    experiences,
    education,
    skills: parsedAdaptation.skills.filter(Boolean),
    languages,
    notes: parsedAdaptation.notes ?? []
  };
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;
    const resumeParsed = resumeSchema.safeParse(body.resume);
    if (!resumeParsed.success) {
      return NextResponse.json({ error: "Curriculo invalido." }, { status: 400 });
    }
    if (!body.jobDescription?.trim()) {
      return NextResponse.json({ error: "Descricao da vaga obrigatoria." }, { status: 400 });
    }

    const { system, user } = buildAdaptationPrompt(resumeParsed.data, body.jobDescription, body.locale);
    const openAiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

    if (!openAiKey) {
      return NextResponse.json({ error: "Configure OPENAI_API_KEY para usar a adaptacao por IA." }, { status: 500 });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiKey}`
      },
      body: JSON.stringify({
        model,
        input: [
          { role: "system", content: [{ type: "input_text", text: system }] },
          { role: "user", content: [{ type: "input_text", text: user }] }
        ],
        text: {
          format: {
            type: "json_schema",
            name: "resume_adaptation",
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                objective: { type: "string" },
                experiences: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: { type: "string" },
                      description: { type: "string" }
                    },
                    required: ["id", "description"]
                  }
                },
                education: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: { type: "string" },
                      description: { type: "string" }
                    },
                    required: ["id", "description"]
                  }
                },
                skills: { type: "array", items: { type: "string" } },
                languages: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: { type: "string" },
                      name: { type: "string" },
                      level: { type: "string" }
                    },
                    required: ["id", "name", "level"]
                  }
                },
                notes: { type: "array", items: { type: "string" } }
              },
              required: ["objective", "experiences", "education", "skills", "languages", "notes"]
            },
            strict: true
          }
        }
      })
    });

    const payload = (await response.json()) as OpenAIResponsePayload;

    if (!response.ok) {
      const upstreamMessage = payload.error?.message ?? "Falha na resposta da IA.";
      const normalized = upstreamMessage.toLowerCase();
      if (
        normalized.includes("exceeded your current quota") ||
        normalized.includes("quota") ||
        normalized.includes("billing")
      ) {
        return NextResponse.json(
          {
            error:
              "IA indisponivel no momento: sua conta da API atingiu o limite de quota/faturamento. Verifique billing e saldo para continuar."
          },
          { status: 402 }
        );
      }
      return NextResponse.json({ error: `IA indisponivel: ${upstreamMessage}` }, { status: 502 });
    }

    const parsedOutput = extractStructuredOutput(payload);

    if (!parsedOutput) {
      return NextResponse.json({ error: "Resposta da IA em formato invalido." }, { status: 502 });
    }

    const adaptation = sanitizeAgainstOriginal(resumeParsed.data, parsedOutput);
    const promptHash = createHash("sha256").update(system + user).digest("hex");

    return NextResponse.json({
      adaptation,
      promptHash
    });
  } catch {
    return NextResponse.json({ error: "Erro inesperado ao adaptar curriculo." }, { status: 500 });
  }
}
