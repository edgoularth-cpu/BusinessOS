"use client";

import { useState } from "react";

import { CardViewToggle, type ModoVisualizacao } from "@/components/cards/CardViewToggle";
import { ItemsGrid, type ItemResumo as ItemResumoCard } from "@/components/cards/ItemsGrid";
import type { ItemResumo as ItemResumoConteudo } from "@/lib/content";

export interface SecaoContentProps {
  itens: ItemResumoConteudo[];
}

/**
 * Wrapper client component compartilhado pelas quatro páginas de seção.
 * Mantém como estado de sessão (não persistido) o modo de visualização
 * grid/lista, conforme PRD, e renderiza o toggle e a grade de itens.
 *
 * `lib/content.ts` retorna cada item como `{ frontmatter, resumo }`
 * (frontmatter tipado completo), enquanto `ItemsGrid` espera uma forma já
 * achatada `{ secao, slug, titulo, tipo, status, tags, resumo, atualizadoEm }`.
 * Este componente faz essa adaptação.
 */
export function SecaoContent({ itens }: SecaoContentProps) {
  const [modo, setModo] = useState<ModoVisualizacao>("grid");

  const itensParaGrid: ItemResumoCard[] = itens.map((item) => ({
    secao: item.frontmatter.secao,
    slug: item.frontmatter.slug,
    titulo: item.frontmatter.titulo,
    tipo: item.frontmatter.tipo,
    status: item.frontmatter.status,
    tags: item.frontmatter.tags,
    resumo: item.resumo,
    atualizadoEm: item.frontmatter.atualizado_em,
  }));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <CardViewToggle value={modo} onValueChange={setModo} />
      </div>
      <ItemsGrid itens={itensParaGrid} modo={modo} />
    </div>
  );
}
