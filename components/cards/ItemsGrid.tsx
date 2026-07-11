import { ItemCard, type StatusItem } from "@/components/cards/ItemCard";
import { cn } from "@/lib/utils";

export interface ItemResumo {
  secao: string;
  slug: string;
  titulo: string;
  tipo: string;
  status: StatusItem;
  tags: string[];
  resumo: string;
  atualizadoEm: string;
}

export interface ItemsGridProps {
  itens: ItemResumo[];
  modo: "grid" | "lista";
  className?: string;
}

export function ItemsGrid({ itens, modo, className }: ItemsGridProps) {
  if (itens.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum item encontrado nesta seção.
      </p>
    );
  }

  return (
    <div
      className={cn(
        modo === "grid"
          ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          : "flex flex-col gap-2",
        className
      )}
    >
      {itens.map((item) => (
        <ItemCard
          key={`${item.secao}/${item.slug}`}
          titulo={item.titulo}
          tipo={item.tipo}
          status={item.status}
          tags={item.tags}
          resumo={item.resumo}
          atualizadoEm={item.atualizadoEm}
          href={`/${item.secao}/${item.slug}`}
          layout={modo === "lista" ? "horizontal" : "vertical"}
        />
      ))}
    </div>
  );
}
