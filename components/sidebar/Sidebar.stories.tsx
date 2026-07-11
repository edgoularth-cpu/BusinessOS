import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Sidebar } from "@/components/sidebar/Sidebar";
import type { SecaoDefinicao } from "@/lib/sections";

const SECOES_MOCK: SecaoDefinicao[] = [
  {
    slug: "founder",
    titulo: "Founder",
    rota: "/founder",
    itens: [
      { slug: "objetivo", titulo: "Objetivo", tipo: "nota" },
      { slug: "estilo-de-vida", titulo: "Estilo de vida", tipo: "nota" },
    ],
  },
  {
    slug: "direcao",
    titulo: "Direção",
    rota: "/direcao",
    itens: [
      { slug: "mapa-mercado", titulo: "Mapa do Mercado", tipo: "nota" },
      { slug: "mapa-problemas", titulo: "Mapa de Problemas", tipo: "nota" },
      { slug: "perfil-cliente-ideal", titulo: "Perfil Ideal de Cliente", tipo: "nota" },
      { slug: "tese-de-valor", titulo: "Tese de Valor", tipo: "nota" },
      { slug: "oferta", titulo: "Oferta", tipo: "nota" },
    ],
  },
  {
    slug: "validacao",
    titulo: "Validação",
    rota: "/validacao",
    itens: [
      { slug: "oferta", titulo: "Oferta", tipo: "nota" },
      { slug: "primeiros-clientes", titulo: "Primeiros clientes", tipo: "lista-clientes" },
    ],
  },
  {
    slug: "caixa",
    titulo: "Caixa",
    rota: "/caixa",
    itens: [
      { slug: "fluxo-de-caixa", titulo: "Fluxo de Caixa", tipo: "financeiro" },
      { slug: "erp", titulo: "ERP", tipo: "integracao" },
    ],
  },
];

const meta = {
  title: "Sidebar/Sidebar",
  component: Sidebar,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    secoes: SECOES_MOCK,
  },
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nenhuma seção corresponde à rota atual do Storybook: nenhum item fica ativo. */
export const SemItemAtivo: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/uma-rota-que-nao-existe",
      },
    },
  },
};

/** A seção Founder está ativa, primeira da lista de quatro seções. */
export const FounderAtivo: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/founder",
      },
    },
  },
};

/** A seção Direção está ativa. */
export const DirecaoAtivo: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/direcao",
      },
    },
  },
};

/** A seção Validação está ativa. */
export const ValidacaoAtivo: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/validacao",
      },
    },
  },
};

/** A seção Caixa está ativa, também demonstrando o estado de hover ao passar o mouse sobre os demais itens. */
export const CaixaAtivo: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/caixa",
      },
    },
    pseudo: { hover: ["a[href='/founder']"] },
  },
};
