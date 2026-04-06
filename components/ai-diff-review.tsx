import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AiAdaptationResponse, ResumeData } from "@/lib/schema";

type Props = {
  resume: ResumeData;
  suggestion: AiAdaptationResponse | null;
  onDiscard: () => void;
  onApplyAll: () => void;
};

export function AiDiffReview({ resume, suggestion, onDiscard, onApplyAll }: Props) {
  if (!suggestion) return null;

  return (
    <Card className="border-blue-200">
      <h3 className="mb-3 text-lg font-semibold text-zinc-900">Revisao das alteracoes da IA</h3>
      <div className="space-y-3 text-sm">
        <div>
          <p className="mb-1 font-semibold text-zinc-800">Objetivo</p>
          <p className="rounded bg-zinc-50 p-2 text-zinc-600">Antes: {resume.personal.objective || "-"}</p>
          <p className="mt-1 rounded bg-blue-50 p-2 text-zinc-800">Depois: {suggestion.objective || "-"}</p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" onClick={onDiscard}>
          Descartar
        </Button>
        <Button onClick={onApplyAll}>Aplicar alteracoes</Button>
      </div>
    </Card>
  );
}
