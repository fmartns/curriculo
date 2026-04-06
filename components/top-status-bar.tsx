import { RotateCcw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Props = {
  saveStatus: "idle" | "saving" | "saved" | "error";
  onReset: () => void;
  onUndoAi: () => void;
};

const statusText = {
  idle: "Pronto",
  saving: "Salvando...",
  saved: "Salvo agora",
  error: "Erro ao salvar"
};

export function TopStatusBar({ saveStatus, onReset, onUndoAi }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div>
          <p className="text-base font-semibold text-zinc-900">ResumeCraft IA</p>
          <p className="text-xs text-zinc-500">Editor de curriculo com adaptacao inteligente</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{statusText[saveStatus]}</Badge>
          <Button variant="ghost" onClick={onUndoAi}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Desfazer IA
          </Button>
          <Button variant="danger" onClick={onReset}>
            <Trash2 className="mr-2 h-4 w-4" />
            Limpar
          </Button>
        </div>
      </div>
    </header>
  );
}
