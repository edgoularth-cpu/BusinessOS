import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import matter from "gray-matter";

import { SECOES, type SecaoDefinicao, type TipoFrontmatter } from "./sections";
import { frontmatterSchema, secaoSlugSchema, schemaPorTipo, type Frontmatter } from "./schemas";

// ---------------------------------------------------------------------------
// Tipos expostos pela camada de conteúdo
// ---------------------------------------------------------------------------

export interface Item {
  frontmatter: Frontmatter;
  corpo: string;
}

export interface ItemResumo {
  frontmatter: Frontmatter;
  resumo: string;
}

export type ResultadoSalvar =
  | { ok: true }
  | { ok: false; motivo: "conflito" | "erro-validacao" };

// ---------------------------------------------------------------------------
// Helpers internos de filesystem
// ---------------------------------------------------------------------------

const CONTENT_DIR = path.join(process.cwd(), "content");

function caminhoSecao(secaoSlug: string): string {
  return path.join(CONTENT_DIR, secaoSlug);
}

function caminhoItem(secaoSlug: string, itemSlug: string): string {
  return path.join(caminhoSecao(secaoSlug), `${itemSlug}.md`);
}

function agoraISO(): string {
  return new Date().toISOString();
}

function ehErroArquivoInexistente(erro: unknown): boolean {
  return (erro as NodeJS.ErrnoException)?.code === "ENOENT";
}

/** Gera um resumo curto e sem markdown de heading a partir do corpo. */
function resumirCorpo(corpo: string, tamanhoMax = 160): string {
  const textoLimpo = corpo
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  if (textoLimpo.length <= tamanhoMax) return textoLimpo;
  return `${textoLimpo.slice(0, tamanhoMax).trimEnd()}…`;
}

/** Escreve em arquivo temporário e renomeia por cima do arquivo final (escrita atômica). */
async function escreverArquivoAtomico(caminhoFinal: string, conteudo: string): Promise<void> {
  const dir = path.dirname(caminhoFinal);
  await fs.mkdir(dir, { recursive: true });
  const caminhoTemp = path.join(dir, `.${path.basename(caminhoFinal)}.${randomUUID()}.tmp`);
  await fs.writeFile(caminhoTemp, conteudo, "utf8");
  await fs.rename(caminhoTemp, caminhoFinal);
}

// ---------------------------------------------------------------------------
// Contrato de leitura e escrita de conteúdo
// ---------------------------------------------------------------------------

export function listarSecoes(): SecaoDefinicao[] {
  return SECOES;
}

export async function listarItens(secaoSlug: string): Promise<ItemResumo[]> {
  const dir = caminhoSecao(secaoSlug);

  let arquivos: string[];
  try {
    arquivos = await fs.readdir(dir);
  } catch (erro) {
    if (ehErroArquivoInexistente(erro)) return [];
    throw erro;
  }

  const itens: ItemResumo[] = [];
  for (const arquivo of arquivos) {
    if (!arquivo.endsWith(".md")) continue;
    const caminho = path.join(dir, arquivo);
    const bruto = await fs.readFile(caminho, "utf8");
    const { data, content } = matter(bruto);
    const resultado = frontmatterSchema.safeParse(data);
    if (!resultado.success) continue; // ignora arquivos com frontmatter inválido/corrompido
    itens.push({
      frontmatter: resultado.data,
      resumo: resumirCorpo(content),
    });
  }

  return itens;
}

export async function lerItem(secaoSlug: string, itemSlug: string): Promise<Item | null> {
  const caminho = caminhoItem(secaoSlug, itemSlug);

  let bruto: string;
  try {
    bruto = await fs.readFile(caminho, "utf8");
  } catch (erro) {
    if (ehErroArquivoInexistente(erro)) return null;
    throw erro;
  }

  const { data, content } = matter(bruto);
  const resultado = frontmatterSchema.safeParse(data);
  if (!resultado.success) return null;

  return {
    frontmatter: resultado.data,
    corpo: content.replace(/^\n+/, ""),
  };
}

export async function salvarItem(
  secaoSlug: string,
  itemSlug: string,
  dados: {
    frontmatter: Partial<Frontmatter>;
    corpo: string;
    atualizadoEmEsperado?: string;
  }
): Promise<ResultadoSalvar> {
  const secaoValidada = secaoSlugSchema.safeParse(secaoSlug);
  if (!secaoValidada.success) return { ok: false, motivo: "erro-validacao" };

  const caminho = caminhoItem(secaoSlug, itemSlug);

  let bruto: string;
  try {
    bruto = await fs.readFile(caminho, "utf8");
  } catch (erro) {
    if (ehErroArquivoInexistente(erro)) return { ok: false, motivo: "erro-validacao" };
    throw erro;
  }

  const { data: dataAtual } = matter(bruto);
  const atualAnalisado = frontmatterSchema.safeParse(dataAtual);
  if (!atualAnalisado.success) return { ok: false, motivo: "erro-validacao" };

  if (
    dados.atualizadoEmEsperado !== undefined &&
    dados.atualizadoEmEsperado !== atualAnalisado.data.atualizado_em
  ) {
    return { ok: false, motivo: "conflito" };
  }

  const candidato = {
    ...atualAnalisado.data,
    ...dados.frontmatter,
    secao: secaoValidada.data,
    slug: itemSlug,
    atualizado_em: agoraISO(),
  };

  const resultado = frontmatterSchema.safeParse(candidato);
  if (!resultado.success) return { ok: false, motivo: "erro-validacao" };

  const conteudo = matter.stringify(dados.corpo, resultado.data);
  await escreverArquivoAtomico(caminho, conteudo);

  return { ok: true };
}

export async function criarItem(
  secaoSlug: string,
  definicao: { slug: string; titulo: string; tipo: TipoFrontmatter }
): Promise<Item> {
  const secao = secaoSlugSchema.parse(secaoSlug);
  const agora = agoraISO();

  const base = {
    titulo: definicao.titulo,
    secao,
    slug: definicao.slug,
    status: "rascunho" as const,
    tags: [] as string[],
    criado_em: agora,
    atualizado_em: agora,
    revisado_por_agente_em: null,
  };

  let frontmatterBruto: unknown;
  switch (definicao.tipo) {
    case "lista-clientes":
      frontmatterBruto = { ...base, tipo: "lista-clientes", clientes: [] };
      break;
    case "financeiro":
      frontmatterBruto = {
        ...base,
        tipo: "financeiro",
        saldo_atual: 0,
        moeda: "BRL",
        entradas_mes: 0,
        saidas_mes: 0,
        data_referencia: agora,
      };
      break;
    case "integracao":
      frontmatterBruto = {
        ...base,
        tipo: "integracao",
        sistema: "",
        status_integracao: "nao-iniciado",
        url: null,
      };
      break;
    case "nota":
    default:
      frontmatterBruto = { ...base, tipo: "nota" };
      break;
  }

  const schemaEspecifico = schemaPorTipo[definicao.tipo];
  const frontmatterValidado = schemaEspecifico.parse(frontmatterBruto) as Frontmatter;

  const caminho = caminhoItem(secaoSlug, definicao.slug);
  const conteudo = matter.stringify("", frontmatterValidado);
  await escreverArquivoAtomico(caminho, conteudo);

  return { frontmatter: frontmatterValidado, corpo: "" };
}

export async function excluirItem(secaoSlug: string, itemSlug: string): Promise<void> {
  const caminho = caminhoItem(secaoSlug, itemSlug);
  try {
    await fs.unlink(caminho);
  } catch (erro) {
    if (ehErroArquivoInexistente(erro)) return;
    throw erro;
  }
}

export async function garantirSeed(): Promise<void> {
  for (const secao of SECOES) {
    for (const item of secao.itens) {
      const caminho = caminhoItem(secao.slug, item.slug);
      const existe = await fs
        .access(caminho)
        .then(() => true)
        .catch(() => false);
      if (existe) continue;
      await criarItem(secao.slug, item);
    }
  }
}
