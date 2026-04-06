import { Sparkles } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ResumeData } from "@/lib/schema";

type Props = {
  resume: ResumeData;
  loading: boolean;
  error: string | null;
  onChangeJobDescription: (value: string) => void;
  onAdapt: () => void;
};

export function AiAdaptationPanel({
  resume,
  loading,
  error,
  onChangeJobDescription,
  onAdapt
}: Props) {
  return (
    <Card>
      <h2 className="mb-2 text-lg font-semibold">Adaptacao com IA</h2>
      <p className="mb-3 text-sm text-zinc-600">
        Cole a descricao da vaga para otimizar apenas o texto do curriculo sem inventar informacoes.
      </p>
      <Textarea
        className="min-h-36"
        placeholder="Cole aqui a descricao completa da vaga..."
        value={resume.aiContext.jobDescription}
        onChange={(e) => onChangeJobDescription(e.target.value)}
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button onClick={onAdapt} disabled={loading}>
          <Sparkles className="mr-2 h-4 w-4" />
          {loading ? "Adaptando..." : "Adaptar curriculo para esta vaga"}
        </Button>
      </div>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </Card>
  );
}
