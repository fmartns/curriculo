import { Mail, MapPin, Phone, Plus, Trash2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ResumeData } from "@/lib/schema";

type Setter = (updater: (prev: ResumeData) => ResumeData) => void;

type SharedProps = {
  resume: ResumeData;
  setResume: Setter;
};

export function PersonalInfoSection({ resume, setResume }: SharedProps) {
  const setField = (field: keyof ResumeData["personal"], value: string) =>
    setResume((prev) => ({ ...prev, personal: { ...prev.personal, [field]: value } }));

  const handlePhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setResume((prev) => ({
        ...prev,
        personal: { ...prev.personal, photo: { mode: "base64", value: result } }
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">Dados principais</h2>
      <div className="grid grid-cols-1 gap-3">
        <label className="text-sm font-medium text-zinc-700">
          Foto
          <Input type="file" accept="image/*" className="mt-1" onChange={(e) => handlePhoto(e.target.files?.[0])} />
        </label>
        <label className="text-sm font-medium text-zinc-700">
          Nome completo
          <Input className="mt-1" value={resume.personal.fullName} onChange={(e) => setField("fullName", e.target.value)} />
        </label>
        <label className="text-sm font-medium text-zinc-700">
          Profissao
          <Input className="mt-1" value={resume.personal.profession} onChange={(e) => setField("profession", e.target.value)} />
        </label>
        <label className="text-sm font-medium text-zinc-700">
          <span className="inline-flex items-center gap-2">
            <Phone className="h-4 w-4 text-zinc-500" /> Telefone
          </span>
          <Input className="mt-1" value={resume.personal.phone} onChange={(e) => setField("phone", e.target.value)} />
        </label>
        <label className="text-sm font-medium text-zinc-700">
          <span className="inline-flex items-center gap-2">
            <Mail className="h-4 w-4 text-zinc-500" /> Email
          </span>
          <Input className="mt-1" value={resume.personal.email} onChange={(e) => setField("email", e.target.value)} />
        </label>
        <label className="text-sm font-medium text-zinc-700">
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-zinc-500" /> Cidade
          </span>
          <Input className="mt-1" value={resume.personal.city} onChange={(e) => setField("city", e.target.value)} />
        </label>
        <label className="text-sm font-medium text-zinc-700">
          Objetivo profissional
          <Textarea
            className="mt-1 min-h-24"
            value={resume.personal.objective}
            onChange={(e) => setField("objective", e.target.value)}
          />
        </label>
      </div>
    </Card>
  );
}

type ExperienceProps = SharedProps & { addExperience: () => void; removeExperience: (id: string) => void };

export function ExperienceListSection({ resume, setResume, addExperience, removeExperience }: ExperienceProps) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Experiencias</h2>
        <Button variant="secondary" onClick={addExperience}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar
        </Button>
      </div>
      <div className="space-y-4">
        {resume.experiences.map((item, index) => (
          <div key={item.id} className="rounded-lg border border-zinc-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-700">Experiencia {index + 1}</p>
              <Button variant="ghost" onClick={() => removeExperience(item.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <Input
                placeholder="Cargo"
                value={item.role}
                onChange={(e) =>
                  setResume((prev) => ({
                    ...prev,
                    experiences: prev.experiences.map((xp) => (xp.id === item.id ? { ...xp, role: e.target.value } : xp))
                  }))
                }
              />
              <Input
                placeholder="Empresa"
                value={item.company}
                onChange={(e) =>
                  setResume((prev) => ({
                    ...prev,
                    experiences: prev.experiences.map((xp) => (xp.id === item.id ? { ...xp, company: e.target.value } : xp))
                  }))
                }
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Inicio"
                  value={item.startDate}
                  onChange={(e) =>
                    setResume((prev) => ({
                      ...prev,
                      experiences: prev.experiences.map((xp) => (xp.id === item.id ? { ...xp, startDate: e.target.value } : xp))
                    }))
                  }
                />
                <Input
                  placeholder="Fim"
                  value={item.endDate}
                  onChange={(e) =>
                    setResume((prev) => ({
                      ...prev,
                      experiences: prev.experiences.map((xp) => (xp.id === item.id ? { ...xp, endDate: e.target.value } : xp))
                    }))
                  }
                />
              </div>
            </div>
            <Textarea
              className="mt-2 min-h-20"
              placeholder="Descricao"
              value={item.description}
              onChange={(e) =>
                setResume((prev) => ({
                  ...prev,
                  experiences: prev.experiences.map((xp) =>
                    xp.id === item.id ? { ...xp, description: e.target.value } : xp
                  )
                }))
              }
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

type EducationProps = SharedProps & { addEducation: () => void; removeEducation: (id: string) => void };

export function EducationListSection({ resume, setResume, addEducation, removeEducation }: EducationProps) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Formacao</h2>
        <Button variant="secondary" onClick={addEducation}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar
        </Button>
      </div>
      <div className="space-y-4">
        {resume.education.map((item, index) => (
          <div key={item.id} className="rounded-lg border border-zinc-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-700">Formacao {index + 1}</p>
              <Button variant="ghost" onClick={() => removeEducation(item.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <Input
                placeholder="Titulo"
                value={item.title}
                onChange={(e) =>
                  setResume((prev) => ({
                    ...prev,
                    education: prev.education.map((ed) => (ed.id === item.id ? { ...ed, title: e.target.value } : ed))
                  }))
                }
              />
              <Input
                placeholder="Universidade"
                value={item.university}
                onChange={(e) =>
                  setResume((prev) => ({
                    ...prev,
                    education: prev.education.map((ed) =>
                      ed.id === item.id ? { ...ed, university: e.target.value } : ed
                    )
                  }))
                }
              />
              <Input
                placeholder="Inicio"
                value={item.startDate}
                onChange={(e) =>
                  setResume((prev) => ({
                    ...prev,
                    education: prev.education.map((ed) =>
                      ed.id === item.id ? { ...ed, startDate: e.target.value } : ed
                    )
                  }))
                }
              />
              <Input
                placeholder="Fim"
                value={item.endDate}
                onChange={(e) =>
                  setResume((prev) => ({
                    ...prev,
                    education: prev.education.map((ed) => (ed.id === item.id ? { ...ed, endDate: e.target.value } : ed))
                  }))
                }
              />
            </div>
            <Textarea
              className="mt-2 min-h-20"
              placeholder="Descricao"
              value={item.description}
              onChange={(e) =>
                setResume((prev) => ({
                  ...prev,
                  education: prev.education.map((ed) =>
                    ed.id === item.id ? { ...ed, description: e.target.value } : ed
                  )
                }))
              }
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function SkillsSection({ resume, setResume }: SharedProps) {
  const text = resume.skills.join("\n");
  return (
    <Card>
      <h2 className="mb-2 text-lg font-semibold">Habilidades tecnicas</h2>
      <p className="mb-2 text-xs text-zinc-500">Uma habilidade por linha.</p>
      <Textarea
        className="min-h-28"
        value={text}
        onChange={(e) =>
          setResume((prev) => ({
            ...prev,
            skills: e.target.value
              .split("\n")
              .map((item) => item.trim())
              .filter(Boolean)
          }))
        }
      />
    </Card>
  );
}

type LanguagesProps = SharedProps & { addLanguage: () => void; removeLanguage: (id: string) => void };

export function LanguagesSection({ resume, setResume, addLanguage, removeLanguage }: LanguagesProps) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Idiomas</h2>
        <Button variant="secondary" onClick={addLanguage}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar
        </Button>
      </div>
      <div className="space-y-2">
        {resume.languages.map((lang) => (
          <div key={lang.id} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Input
              placeholder="Idioma"
              value={lang.name}
              onChange={(e) =>
                setResume((prev) => ({
                  ...prev,
                  languages: prev.languages.map((item) =>
                    item.id === lang.id ? { ...item, name: e.target.value } : item
                  )
                }))
              }
            />
            <Input
              placeholder="Nivel"
              value={lang.level}
              onChange={(e) =>
                setResume((prev) => ({
                  ...prev,
                  languages: prev.languages.map((item) =>
                    item.id === lang.id ? { ...item, level: e.target.value } : item
                  )
                }))
              }
            />
            <Button variant="ghost" onClick={() => removeLanguage(lang.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}
