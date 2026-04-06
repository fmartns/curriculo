import { Mail, MapPin, Phone } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { ResumeData } from "@/lib/schema";

type Props = { resume: ResumeData };
const buildEducationFallback = () =>
  [
    "- Desenvolvimento de base analitica e organizacional aplicavel ao contexto da vaga.",
    "- Fortalecimento de comunicacao profissional, colaboracao e resolucao de problemas.",
    "- Evolucao academica com foco em aplicacao pratica no ambiente de trabalho."
  ].join("\n");

export function ResumePreviewPanel({ resume }: Props) {
  return (
    <Card className="min-h-[70vh] print:min-h-0 print:border-0 print:bg-white print:shadow-none">
      <article id="resume-document" className="space-y-4 text-sm text-zinc-700">
        <header className="border-b border-zinc-200 pb-3">
          <div className="flex items-start gap-3">
            {resume.personal.photo.mode === "base64" && resume.personal.photo.value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resume.personal.photo.value}
                alt="Foto de perfil"
                className="h-16 w-16 rounded-full border border-zinc-300 object-cover"
              />
            ) : null}
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-zinc-900">{resume.personal.fullName || "Seu nome"}</h1>
              <p className="font-medium text-zinc-700">{resume.personal.profession || "Sua profissao"}</p>
              <div className="flex flex-wrap gap-3 text-xs text-zinc-600">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {resume.personal.phone || "Telefone"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3 w-3" /> {resume.personal.email || "Email"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {resume.personal.city || "Cidade"}
                </span>
              </div>
            </div>
          </div>
        </header>

        <section>
          <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-zinc-900">Objetivo</h3>
          <p className="whitespace-pre-line">{resume.personal.objective || "Descreva seu objetivo profissional."}</p>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-900">Experiencias</h3>
          <div className="space-y-3">
            {resume.experiences.map((xp) => (
              <div key={xp.id}>
                <p className="text-sm font-semibold text-zinc-900">
                  {xp.role || "Cargo"} <span className="text-zinc-500">-</span>{" "}
                  <span className="text-zinc-800">{xp.company || "Empresa"}</span>
                </p>
                <p className="text-xs font-medium text-zinc-600">
                  {xp.startDate || "Inicio"} - {xp.endDate || "Fim"}
                </p>
                <p className="mt-1 whitespace-pre-line">{xp.description || "Descricao da experiencia."}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-900">Formacao</h3>
          <div className="space-y-3">
            {resume.education.map((ed) => (
              <div key={ed.id}>
                <p className="font-semibold text-zinc-900">{ed.title || "Curso"}</p>
                <p className="text-xs text-zinc-600">
                  {ed.university || "Instituicao"} ({ed.startDate || "Inicio"} - {ed.endDate || "Fim"})
                </p>
                <p className="mt-1 whitespace-pre-line">{ed.description.trim() || buildEducationFallback()}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-900">Habilidades tecnicas</h3>
          <ul className="list-disc space-y-1 pl-5">
            {resume.skills.length ? resume.skills.map((skill) => <li key={skill}>{skill}</li>) : <li>Sem habilidades ainda.</li>}
          </ul>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-900">Idiomas</h3>
          <ul className="list-disc space-y-1 pl-5">
            {resume.languages.map((lang) => (
              <li key={lang.id}>
                {lang.name || "Idioma"} - {lang.level || "Nivel"}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </Card>
  );
}
