import Link from "next/link";

import { cn } from "@/lib/utils";

export interface SidebarItemProps {
  titulo: string;
  href: string;
  ativo: boolean;
  icone?: React.ReactNode;
}

export function SidebarItem({ titulo, href, ativo, icone }: SidebarItemProps) {
  return (
    <Link
      href={href}
      aria-current={ativo ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        ativo
          ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
          : "text-foreground/80"
      )}
    >
      {icone}
      <span>{titulo}</span>
    </Link>
  );
}
