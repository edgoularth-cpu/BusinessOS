import { z } from "zod";

// ---------------------------------------------------------------------------
// Enums compartilhados
// ---------------------------------------------------------------------------

export const secaoSlugSchema = z.enum(["founder", "direcao", "validacao", "caixa"]);
export type SecaoSlug = z.infer<typeof secaoSlugSchema>;

export const tipoFrontmatterSchema = z.enum([
  "nota",
  "lista-clientes",
  "financeiro",
  "integracao",
]);
export type TipoFrontmatterSchema = z.infer<typeof tipoFrontmatterSchema>;

export const statusItemSchema = z.enum([
  "rascunho",
  "em-andamento",
  "validado",
  "desatualizado",
]);
export type StatusItem = z.infer<typeof statusItemSchema>;

// ---------------------------------------------------------------------------
// Datas ISO 8601
//
// gray-matter usa js-yaml para o parse do frontmatter, que converte
// automaticamente escalares YAML sem aspas no formato `AAAA-MM-DD` (o
// formato usado em toda a SPEC, inclusive no exemplo de
// content/caixa/fluxo-de-caixa.md) em objetos `Date` nativos, não em string.
// Para manter o contrato público como `string` (data ISO 8601), o schema
// aceita string ou Date na entrada e normaliza sempre para string ISO.
// ---------------------------------------------------------------------------

const dataISOSchema = z
  .union([z.string(), z.date()])
  .transform((valor) => (valor instanceof Date ? valor.toISOString() : valor));

// ---------------------------------------------------------------------------
// Frontmatter base — presente em todo item, independentemente do tipo
// ---------------------------------------------------------------------------

export const frontmatterBaseSchema = z.object({
  titulo: z.string(),
  secao: secaoSlugSchema,
  slug: z.string(),
  tipo: tipoFrontmatterSchema,
  status: statusItemSchema,
  tags: z.array(z.string()),
  criado_em: dataISOSchema,
  atualizado_em: dataISOSchema,
  revisado_por_agente_em: dataISOSchema.nullable(),
});

export type FrontmatterBase = z.infer<typeof frontmatterBaseSchema>;

// ---------------------------------------------------------------------------
// Tipo "nota": não soma campo nenhum ao bloco base
// ---------------------------------------------------------------------------

export const frontmatterNotaSchema = frontmatterBaseSchema.extend({
  tipo: z.literal("nota"),
});

export type FrontmatterNota = z.infer<typeof frontmatterNotaSchema>;

// ---------------------------------------------------------------------------
// Tipo "lista-clientes"
// ---------------------------------------------------------------------------

export const clienteStatusSchema = z.enum([
  "lead",
  "negociacao",
  "fechado",
  "perdido",
]);
export type ClienteStatus = z.infer<typeof clienteStatusSchema>;

export const clienteSchema = z.object({
  nome: z.string(),
  status: clienteStatusSchema,
  valor_mensal: z.number().nullable(),
  contato: z.string().nullable(),
  data_entrada: dataISOSchema,
});

export type Cliente = z.infer<typeof clienteSchema>;

export const frontmatterListaClientesSchema = frontmatterBaseSchema.extend({
  tipo: z.literal("lista-clientes"),
  clientes: z.array(clienteSchema),
});

export type FrontmatterListaClientes = z.infer<typeof frontmatterListaClientesSchema>;

// ---------------------------------------------------------------------------
// Tipo "financeiro"
// ---------------------------------------------------------------------------

export const frontmatterFinanceiroSchema = frontmatterBaseSchema.extend({
  tipo: z.literal("financeiro"),
  saldo_atual: z.number(),
  moeda: z.string().default("BRL"),
  entradas_mes: z.number(),
  saidas_mes: z.number(),
  data_referencia: dataISOSchema,
});

export type FrontmatterFinanceiro = z.infer<typeof frontmatterFinanceiroSchema>;

// ---------------------------------------------------------------------------
// Tipo "integracao"
// ---------------------------------------------------------------------------

export const statusIntegracaoSchema = z.enum([
  "nao-iniciado",
  "em-configuracao",
  "ativo",
  "pausado",
]);
export type StatusIntegracao = z.infer<typeof statusIntegracaoSchema>;

export const frontmatterIntegracaoSchema = frontmatterBaseSchema.extend({
  tipo: z.literal("integracao"),
  sistema: z.string(),
  status_integracao: statusIntegracaoSchema,
  url: z.string().nullable(),
});

export type FrontmatterIntegracao = z.infer<typeof frontmatterIntegracaoSchema>;

// ---------------------------------------------------------------------------
// União discriminada por `tipo`, usada para validar qualquer frontmatter
// ---------------------------------------------------------------------------

export const frontmatterSchema = z.discriminatedUnion("tipo", [
  frontmatterNotaSchema,
  frontmatterListaClientesSchema,
  frontmatterFinanceiroSchema,
  frontmatterIntegracaoSchema,
]);

export type Frontmatter = z.infer<typeof frontmatterSchema>;

// Mapa auxiliar para resolver o schema correto a partir do campo `tipo`.
export const schemaPorTipo = {
  nota: frontmatterNotaSchema,
  "lista-clientes": frontmatterListaClientesSchema,
  financeiro: frontmatterFinanceiroSchema,
  integracao: frontmatterIntegracaoSchema,
} as const;
