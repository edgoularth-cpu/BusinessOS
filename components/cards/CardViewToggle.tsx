"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ModoVisualizacao = "grid" | "lista";

export interface CardViewToggleProps {
  value: ModoVisualizacao;
  onValueChange: (value: ModoVisualizacao) => void;
}

export function CardViewToggle({ value, onValueChange }: CardViewToggleProps) {
  return (
    <Select
      value={value}
      onValueChange={(novoValor) => onValueChange(novoValor as ModoVisualizacao)}
    >
      <SelectTrigger aria-label="Alternar visualização" className="w-32">
        <SelectValue placeholder="Visualização" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="grid">Grade</SelectItem>
        <SelectItem value="lista">Lista</SelectItem>
      </SelectContent>
    </Select>
  );
}
