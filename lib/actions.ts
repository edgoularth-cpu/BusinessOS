"use server";

import { revalidatePath } from "next/cache";

import { SECOES, type TipoFrontmatter } from "./sections";
import type { Frontmatter } from "./schemas";
import {
  criarItem as criarItemNoDisco,
  excluirItem as excluirItemNoDisco,
  salvarItem as salvarItemNoDisco,
  type Item,
  type ResultadoSalvar,
} from "./content";

function rotaDaSecao(secaoSlug: string): string {
  const secao = SECOES.find((s) => s.slug === secaoSlug);
  return secao?.rota ?? `/${secaoSlug}`;
}

/** Salva um item existente e revalida a rota da seção (e do próprio item). */
export async function salvarItemAction(
  secaoSlug: string,
  itemSlug: string,
  dados: {
    frontmatter: Partial<Frontmatter>;
    corpo: string;
    atualizadoEmEsperado?: string;
  }
): Promise<ResultadoSalvar> {
  const resultado = await salvarItemNoDisco(secaoSlug, itemSlug, dados);
  if (resultado.ok) {
    revalidatePath(rotaDaSecao(secaoSlug));
    revalidatePath(`${rotaDaSecao(secaoSlug)}/${itemSlug}`);
  }
  return resultado;
}

/** Cria um novo item e revalida a rota da seção para que o grid reflita a mudança. */
export async function criarItemAction(
  secaoSlug: string,
  definicao: { slug: string; titulo: string; tipo: TipoFrontmatter }
): Promise<Item> {
  const item = await criarItemNoDisco(secaoSlug, definicao);
  revalidatePath(rotaDaSecao(secaoSlug));
  return item;
}

/** Exclui um item e revalida a rota da seção para que o grid reflita a mudança. */
export async function excluirItemAction(secaoSlug: string, itemSlug: string): Promise<void> {
  await excluirItemNoDisco(secaoSlug, itemSlug);
  revalidatePath(rotaDaSecao(secaoSlug));
}
