import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type StatusItem = "rascunho" | "em-andamento" | "validado" | "desatualizado";

const STATUS_LABEL: Record<StatusItem, string> = {
  rascunho: "Rascunho",
  "em-andamento": "Em andamento",
  validado: "Validado",
  desatualizado: "Desatualizado",
};

const STATUS_BADGE_CLASS: Record<StatusItem, string> = {
  rascunho: "bg-transparent text-muted-foreground border-border",
  "em-andamento": "bg-secondary text-secondary-foreground border-transparent",
  validado: "bg-primary text-primary-foreground border-transparent",
  desatualizado:
    "bg-destructive/10 text-destructive border-transparent dark:bg-destructive/20",
};

export interface ItemCardProps {
  titulo: string;
  tipo: string;
  status: StatusItem;
  tags: string[];
  resumo: string;
  atualizadoEm: string;
  href: string;
  /** "vertical" (padrão) renderiza bloco quadrado para o modo grid; "horizontal" renderiza linha compacta para o modo lista. */
  layout?: "vertical" | "horizontal";
  className?: string;
}

export function ItemCard({
  titulo,
  tipo,
  status,
  tags,
  resumo,
  atualizadoEm,
  href,
  layout = "vertical",
  className,
}: ItemCardProps) {
  const badge = (
    <Badge variant="outline" className={cn("shrink-0", STATUS_BADGE_CLASS[status])}>
      {STATUS_LABEL[status]}
    </Badge>
  );

  const tagsNode = tags.length > 0 && (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <Badge key={tag} variant="secondary" className="font-normal">
          {tag}
        </Badge>
      ))}
    </div>
  );

  if (layout === "horizontal") {
    return (
      <Link href={href} className={cn("group block focus-visible:outline-none", className)}>
        <Card
          size="sm"
          className="flex-row items-center gap-4 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <CardContent className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-2 px-4">
            <span className="min-w-40 flex-1 truncate text-sm font-medium">{titulo}</span>
            <span className="w-28 shrink-0 text-xs uppercase tracking-wide text-muted-foreground">
              {tipo}
            </span>
            {badge}
            {tagsNode}
            <span className="ml-auto shrink-0 text-xs text-muted-foreground">
              Atualizado em {atualizadoEm}
            </span>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={href} className={cn("group block focus-visible:outline-none", className)}>
      <Card className="h-full gap-3 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring/50">
        <CardHeader className="gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-2 text-base">{titulo}</CardTitle>
            {badge}
          </div>
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {tipo}
          </span>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="line-clamp-3 text-sm text-muted-foreground">{resumo}</p>
          {tagsNode}
          <span className="text-xs text-muted-foreground">
            Atualizado em {atualizadoEm}
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
