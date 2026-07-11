import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ItemCard } from "@/components/cards/ItemCard";

const meta = {
  title: "Cards/ItemCard",
  component: ItemCard,
  parameters: {
    layout: "padded",
  },
  args: {
    titulo: "Mapa do Mercado",
    tipo: "nota",
    status: "em-andamento",
    tags: ["mercado", "pesquisa"],
    resumo:
      "Levantamento dos principais concorrentes e do posicionamento de preço observado nas últimas quatro semanas.",
    atualizadoEm: "2026-07-10",
    href: "/direcao/mapa-mercado",
  },
} satisfies Meta<typeof ItemCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const larguraCartao = (Story: React.ComponentType) => (
  <div className="max-w-sm">
    <Story />
  </div>
);

const larguraLinha = (Story: React.ComponentType) => (
  <div className="max-w-3xl">
    <Story />
  </div>
);

export const Rascunho: Story = {
  args: { status: "rascunho" },
  decorators: [larguraCartao],
};

export const EmAndamento: Story = {
  args: { status: "em-andamento" },
  decorators: [larguraCartao],
};

export const Validado: Story = {
  args: { status: "validado" },
  decorators: [larguraCartao],
};

export const Desatualizado: Story = {
  args: { status: "desatualizado" },
  decorators: [larguraCartao],
};

export const ComTags: Story = {
  args: { tags: ["mercado", "pesquisa", "concorrência", "preço"] },
  decorators: [larguraCartao],
};

export const SemTags: Story = {
  args: { tags: [] },
  decorators: [larguraCartao],
};

export const TituloLongo: Story = {
  args: {
    titulo:
      "Mapa completo de mercado incluindo concorrentes diretos, indiretos e substitutos em todas as regiões atendidas",
    resumo:
      "Texto de resumo também propositalmente longo para verificar o comportamento de truncamento em múltiplas linhas dentro do card, garantindo legibilidade mesmo em telas estreitas.",
  },
  decorators: [larguraCartao],
};

export const ModoLista: Story = {
  args: { layout: "horizontal" },
  decorators: [larguraLinha],
};
