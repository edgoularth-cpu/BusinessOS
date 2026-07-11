"use client";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const CABECALHO_NOTAS_DE_AGENTE = "## Notas dos agentes";

export interface MarkdownBodyProps {
  /** Conteúdo markdown livre do corpo do item. */
  value: string;
  /** Chamado a cada alteração do textarea. */
  onChange: (value: string) => void;
  /** Desabilita a edição (ex.: durante um salvamento em andamento). */
  disabled?: boolean;
}

/**
 * Área de texto livre para o corpo markdown do item. Nesta fase não há
 * preview renderizado: o founder edita texto puro, com contagem simples de
 * caracteres. Quando o corpo contém o cabeçalho reservado "## Notas dos
 * agentes", um badge sinaliza a presença de contribuição de agente, para que
 * o founder saiba que parte do texto abaixo não foi escrita por ele.
 */
export function MarkdownBody({ value, onChange, disabled }: MarkdownBodyProps) {
  const contemNotasDeAgente = value.includes(CABECALHO_NOTAS_DE_AGENTE);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="item-corpo-markdown">Corpo (markdown livre)</Label>
        {contemNotasDeAgente && (
          <Badge variant="secondary" title={`Contém o cabeçalho "${CABECALHO_NOTAS_DE_AGENTE}"`}>
            Contém notas de agente
          </Badge>
        )}
      </div>
      <Textarea
        id="item-corpo-markdown"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder="Escreva livremente em markdown. O cabeçalho ## Notas dos agentes, quando presente, é reservado para escrita de agentes de IA."
        className="min-h-80 font-mono text-sm"
      />
      <p className="text-xs text-muted-foreground">{value.length} caracteres</p>
    </div>
  );
}
