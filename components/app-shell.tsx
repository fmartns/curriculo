"use client";

import { useEffect } from "react";
import { Download } from "lucide-react";

import { AiAdaptationPanel } from "@/components/ai-adaptation-panel";
import {
  EducationListSection,
  ExperienceListSection,
  LanguagesSection,
  PersonalInfoSection,
  SkillsSection
} from "@/components/editor-sections";
import { ResumePreviewPanel } from "@/components/resume-preview-panel";
import { backupResume, loadResumeFromStorage, persistResumeToStorage, pushHistorySnapshot } from "@/lib/storage";
import type { AiAdaptationResponse, ResumeData } from "@/lib/schema";
import { useResumeStore } from "@/store/resume-store";

const saveDelayMs = 400;
const buildEducationFallback = () =>
  [
    "- Desenvolvimento de base analitica e organizacional aplicavel ao contexto da vaga.",
    "- Fortalecimento de comunicacao profissional, colaboracao e resolucao de problemas.",
    "- Evolucao academica com foco em aplicacao pratica no ambiente de trabalho."
  ].join("\n");

const isRedundantEducationDescription = (description: string, ed: ResumeData["education"][number]) => {
  const text = description.toLowerCase();
  const includesCoreFields =
    (!!ed.title && text.includes(ed.title.toLowerCase())) ||
    (!!ed.university && text.includes(ed.university.toLowerCase())) ||
    ((!!ed.startDate || !!ed.endDate) &&
      text.includes((ed.startDate || "").toLowerCase()) &&
      text.includes((ed.endDate || "").toLowerCase()));

  return includesCoreFields && (text.includes("instituicao:") || text.includes("periodo:") || text.includes("formacao em"));
};

export function AppShell() {
  const {
    resume,
    aiLoading,
    aiError,
    hydrated,
    setHydrated,
    setResume,
    setSaveStatus,
    setAiError,
    setAiLoading,
    addExperience,
    removeExperience,
    addEducation,
    removeEducation,
    addLanguage,
    removeLanguage
  } = useResumeStore();

  const handleDownloadPdf = async () => {
    const target = document.getElementById("resume-document");
    if (!target) return;

    const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const marginMm = 10;
    const contentWidthMm = pageWidth - marginMm * 2;
    const contentHeightMm = pageHeight - marginMm * 2;

    const images = Array.from(target.querySelectorAll("img"));
    await Promise.all(
      images.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) {
              resolve();
              return;
            }
            img.onload = () => resolve();
            img.onerror = () => resolve();
          })
      )
    );

    const blocks = Array.from(target.children) as HTMLElement[];
    let cursorY = marginMm;

    const ensureSpace = (heightMm: number) => {
      if (cursorY + heightMm > marginMm + contentHeightMm) {
        pdf.addPage();
        cursorY = marginMm;
      }
    };

    const renderElement = async (element: HTMLElement) => {
      let mountedElement = element;
      let cleanup: (() => void) | null = null;

      if (!element.isConnected) {
        const sandbox = document.createElement("div");
        sandbox.style.position = "fixed";
        sandbox.style.left = "-99999px";
        sandbox.style.top = "0";
        sandbox.style.width = `${target.clientWidth || 800}px`;
        sandbox.style.background = "#ffffff";
        const clone = element.cloneNode(true) as HTMLElement;
        sandbox.appendChild(clone);
        document.body.appendChild(sandbox);
        mountedElement = clone;
        cleanup = () => {
          document.body.removeChild(sandbox);
        };
      }

      try {
        const blockImage = await toPng(mountedElement, {
          pixelRatio: 2,
          cacheBust: true,
          backgroundColor: "#ffffff"
        });

        const img = new Image();
        img.src = blockImage;
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });

        if (!img.width || !img.height) {
          const lines = pdf.splitTextToSize(mountedElement.textContent?.trim() || "", contentWidthMm);
          const lineHeight = 5;
          const blockHeightMm = Math.max(lines.length * lineHeight + 2, lineHeight);
          ensureSpace(blockHeightMm);
          pdf.text(lines, marginMm, cursorY + 4);
          cursorY += blockHeightMm;
          return;
        }

        const blockHeightMm = (img.height * contentWidthMm) / img.width;
        ensureSpace(blockHeightMm);
        pdf.addImage(blockImage, "PNG", marginMm, cursorY, contentWidthMm, blockHeightMm, "", "FAST");
        cursorY += blockHeightMm + 2.5;
      } finally {
        cleanup?.();
      }
    };

    for (const block of blocks) {
      const list = block.querySelector("ul");
      const heading = block.querySelector("h3");
      const hasOnlyHeadingAndList = !!list && !!heading && block.children.length === 2;

      if (hasOnlyHeadingAndList) {
        await renderElement(heading);

        const listItems = Array.from(list.querySelectorAll(":scope > li")) as HTMLElement[];
        for (const item of listItems) {
          const tempList = document.createElement("ul");
          tempList.className = list.className;
          tempList.style.margin = "0";
          tempList.style.paddingTop = "0";
          tempList.style.paddingBottom = "0";
          tempList.appendChild(item.cloneNode(true));
          await renderElement(tempList);
        }
        continue;
      }

      await renderElement(block);
    }

    pdf.save("curriculo.pdf");
  };

  useEffect(() => {
    if (hydrated) return;
    const loaded = loadResumeFromStorage();
    setResume(() => loaded);
    setHydrated(true);
  }, [hydrated, setHydrated, setResume]);

  useEffect(() => {
    if (!hydrated) return;
    setSaveStatus("saving");
    const timer = window.setTimeout(() => {
      try {
        persistResumeToStorage(resume);
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    }, saveDelayMs);
    return () => window.clearTimeout(timer);
  }, [hydrated, resume, setSaveStatus]);

  const applyAiAdaptation = (adaptation: AiAdaptationResponse) => {
    backupResume(resume);
    pushHistorySnapshot(resume);
    setResume((prev) => ({
      ...prev,
      personal: { ...prev.personal, objective: adaptation.objective },
      experiences: prev.experiences.map((xp) => {
        const match = adaptation.experiences.find((item) => item.id === xp.id);
        return match ? { ...xp, description: match.description } : xp;
      }),
      education: prev.education.map((ed) => {
        const match = adaptation.education.find((item) => item.id === ed.id);
        const currentDescription = ed.description.trim();
        const safeCurrent = isRedundantEducationDescription(currentDescription, ed) ? "" : currentDescription;
        const nextDescription = match?.description?.trim() || safeCurrent || buildEducationFallback();
        return { ...ed, description: nextDescription };
      }),
      skills: adaptation.skills,
      languages: prev.languages.map((lang) => {
        const match = adaptation.languages.find((item) => item.id === lang.id);
        return match ? { ...lang, name: match.name, level: match.level } : lang;
      }),
      aiContext: {
        ...prev.aiContext,
        lastAdaptedAt: new Date().toISOString()
      }
    }));
  };

  const handleAdapt = async () => {
    if (!resume.aiContext.jobDescription.trim()) {
      setAiError("Informe a descricao da vaga antes de adaptar.");
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch("/api/adapt-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume,
          jobDescription: resume.aiContext.jobDescription,
          locale: "pt-BR"
        })
      });
      const payload = (await response.json()) as { adaptation?: unknown; error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Nao foi possivel adaptar o curriculo.");
      }
      applyAiAdaptation(payload.adaptation as AiAdaptationResponse);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "Falha ao adaptar curriculo.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <main className="grid w-full gap-4 px-2 py-4 md:grid-cols-12 md:gap-6 md:px-4 print:block print:p-0">
        <section className="space-y-4 md:col-span-7 print:hidden">
          <AiAdaptationPanel
            resume={resume}
            loading={aiLoading}
            error={aiError}
            onChangeJobDescription={(value) =>
              setResume((prev) => ({ ...prev, aiContext: { ...prev.aiContext, jobDescription: value } }))
            }
            onAdapt={handleAdapt}
          />
          <PersonalInfoSection resume={resume} setResume={setResume} />
          <ExperienceListSection
            resume={resume}
            setResume={setResume}
            addExperience={addExperience}
            removeExperience={removeExperience}
          />
          <EducationListSection
            resume={resume}
            setResume={setResume}
            addEducation={addEducation}
            removeEducation={removeEducation}
          />
          <SkillsSection resume={resume} setResume={setResume} />
          <LanguagesSection
            resume={resume}
            setResume={setResume}
            addLanguage={addLanguage}
            removeLanguage={removeLanguage}
          />
        </section>
        <section id="resume-preview-export" className="md:col-span-5 print:col-span-12">
          <ResumePreviewPanel resume={resume} />
        </section>
      </main>
      <button
        type="button"
        aria-label="Baixar curriculo"
        title="Baixar curriculo"
        onClick={handleDownloadPdf}
        className="fixed bottom-6 right-6 inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-colors hover:bg-blue-700 print:hidden"
      >
        <Download className="h-6 w-6" />
      </button>
    </div>
  );
}
