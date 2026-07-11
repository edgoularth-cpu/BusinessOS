import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ItemEditor, type ItemEditorProps } from "@/components/editor/ItemEditor";
import type { Item } from "@/lib/content";
import type {
  FrontmatterFinanceiro,
  FrontmatterListaClientes,
  FrontmatterNota,
} from "@/lib/schemas";

// As stories mockam as Server Actions via as props `salvarItemAction` e
// `excluirItemAction` de ItemEditor (injeção de dependência), para nunca
// tocar o filesystem real dentro do Storybook. Ver ItemEditor.tsx.

type SalvarItemActionFn = NonNullable<ItemEditorProps["salvarItemAction"]>;
type ExcluirItemActionFn = NonNullable<ItemEditorProps["excluirItemAction"]>;

const camposBase = {
  secao: "founder" as const,
  criado_em: "2026-01-10",
  atualizado_em: "2026-07-01",
  revisado_por_agente_em: null as string | null,
};

const salvarSucesso: SalvarItemActionFn = async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { ok: true };
};

const salvarErroValidacao: SalvarItemActionFn = async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { ok: false, motivo: "erro-validacao" };
};

const salvarConflito: SalvarItemActionFn = async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { ok: false, motivo: "conflito" };
};

const excluirSucesso: ExcluirItemActionFn = async () => {
  await new Promise((resolve) => setTimeout(resolve, 200));
};

const meta = {
  title: "Editor/ItemEditor",
  component: ItemEditor,
  parameters: {
    layout: "padded",
  },
  args: {
    salvarItemAction: salvarSucesso,
    excluirItemAction: excluirSucesso,
  },
} satisfies Meta<typeof ItemEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

const notaVaziaFrontmatter: FrontmatterNota = {
  ...camposBase,
  titulo: "Objetivo",
  slug: "objetivo",
  tipo: "nota",
  status: "rascunho",
  tags: [],
};

const notaVaziaItem: Item = {
  frontmatter: notaVaziaFrontmatter,
  corpo: "",
};

export const TipoNotaVazio: Story = {
  args: {
    secaoSlug: "founder",
    itemSlug: "objetivo",
    item: notaVaziaItem,
  },
};

const notaPreenchidaFrontmatter: FrontmatterNota = {
  ...camposBase,
  titulo: "Estilo de vida",
  slug: "estilo-de-vida",
  tipo: "nota",
  status: "em-andamento",
  tags: ["pessoal", "prioridades"],
};

const notaPreenchidaItem: Item = {
  frontmatter: notaPreenchidaFrontmatter,
  corpo: [
    "## Resumo",
    "",
    "Quero manter jornada de trabalho abaixo de 45h semanais e reservar",
    "duas manhãs por semana para exercício.",
    "",
    "## Notas dos agentes",
    "",
    "Comparando com o objetivo registrado, a meta de receita atual exige",
    "mais horas do que o limite declarado aqui. Sinalizado para revisão.",
  ].join("\n"),
};

export const TipoNotaPreenchido: Story = {
  args: {
    secaoSlug: "founder",
    itemSlug: "estilo-de-vida",
    item: notaPreenchidaItem,
  },
};

const financeiroFrontmatter: FrontmatterFinanceiro = {
  ...camposBase,
  secao: "caixa",
  titulo: "Fluxo de Caixa",
  slug: "fluxo-de-caixa",
  tipo: "financeiro",
  status: "em-andamento",
  tags: ["financeiro", "mensal"],
  revisado_por_agente_em: "2026-07-09",
  saldo_atual: 18400,
  moeda: "BRL",
  entradas_mes: 9200,
  saidas_mes: 6100,
  data_referencia: "2026-07-01",
};

const financeiroItem: Item = {
  frontmatter: financeiroFrontmatter,
  corpo: [
    "## Resumo",
    "",
    "O caixa está positivo desde abril. A maior parte da entrada ainda vem",
    "de consultoria avulsa, não da oferta recorrente que está em validação.",
    "",
    "## Notas dos agentes",
    "",
    "Três dos cinco primeiros clientes ainda pagam por projeto fechado, não",
    "por assinatura. Sugestão: migrar pelo menos um cliente para o modelo",
    "recorrente antes do fechamento do próximo mês.",
  ].join("\n"),
};

export const TipoFinanceiro: Story = {
  args: {
    secaoSlug: "caixa",
    itemSlug: "fluxo-de-caixa",
    item: financeiroItem,
  },
};

const listaClientesFrontmatter: FrontmatterListaClientes = {
  ...camposBase,
  secao: "validacao",
  titulo: "Primeiros clientes",
  slug: "primeiros-clientes",
  tipo: "lista-clientes",
  status: "validado",
  tags: ["vendas"],
  clientes: [
    {
      nome: "Ateliê Bela Vista",
      status: "fechado",
      valor_mensal: 890,
      contato: "contato@atelierbelavista.com",
      data_entrada: "2026-04-12",
    },
    {
      nome: "Estúdio Nortec",
      status: "negociacao",
      valor_mensal: null,
      contato: null,
      data_entrada: "2026-06-02",
    },
  ],
};

const listaClientesItem: Item = {
  frontmatter: listaClientesFrontmatter,
  corpo: "## Resumo\n\nDois clientes fechados, um em negociação avançada.",
};

export const TipoListaClientes: Story = {
  args: {
    secaoSlug: "validacao",
    itemSlug: "primeiros-clientes",
    item: listaClientesItem,
  },
};

export const ConflitoDeConcorrencia: Story = {
  args: {
    secaoSlug: "caixa",
    itemSlug: "fluxo-de-caixa",
    item: financeiroItem,
    salvarItemAction: salvarConflito,
  },
};

export const ErroDeValidacao: Story = {
  args: {
    secaoSlug: "founder",
    itemSlug: "objetivo",
    item: notaVaziaItem,
    salvarItemAction: salvarErroValidacao,
  },
};
