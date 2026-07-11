import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { CardViewToggle, type ModoVisualizacao } from "@/components/cards/CardViewToggle";

const meta = {
  title: "Cards/CardViewToggle",
  component: CardViewToggle,
  parameters: {
    layout: "centered",
  },
  args: {
    value: "grid",
    onValueChange: fn(),
  },
} satisfies Meta<typeof CardViewToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Grade: Story = {
  args: { value: "grid" },
};

export const Lista: Story = {
  args: { value: "lista" },
};

/** Versão interativa: o valor selecionado é mantido em estado local, útil para verificar a alternância na prática. */
export const Interativo: Story = {
  render: (args) => {
    function Wrapper() {
      const [valor, setValor] = useState<ModoVisualizacao>(args.value);
      return (
        <CardViewToggle
          value={valor}
          onValueChange={(novoValor) => {
            setValor(novoValor);
            args.onValueChange(novoValor);
          }}
        />
      );
    }
    return <Wrapper />;
  },
};
