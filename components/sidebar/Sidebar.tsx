"use client";

import { usePathname } from "next/navigation";
import { Compass, LayoutGrid, User, Wallet } from "lucide-react";

import type { SecaoDefinicao } from "@/lib/sections";
import { SECOES } from "@/lib/sections";
import { SidebarItem } from "@/components/sidebar/SidebarItem";

const ICONES: Record<SecaoDefinicao["slug"], React.ReactNode> = {
  founder: <User className="size-4" />,
  direcao: <Compass className="size-4" />,
  validacao: <LayoutGrid className="size-4" />,
  caixa: <Wallet className="size-4" />,
};

export interface SidebarProps {
  secoes?: SecaoDefinicao[];
}

export function Sidebar({ secoes = SECOES }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col gap-1 border-r border-border bg-sidebar px-3 py-6 text-sidebar-foreground">
      <div className="mb-4 px-3">
        <span className="text-sm font-semibold tracking-tight">BusinessOS</span>
      </div>
      <nav className="flex flex-col gap-1" aria-label="Navegação principal">
        {secoes.map((secao) => (
          <SidebarItem
            key={secao.slug}
            titulo={secao.titulo}
            href={secao.rota}
            ativo={pathname === secao.rota || pathname.startsWith(`${secao.rota}/`)}
            icone={ICONES[secao.slug]}
          />
        ))}
      </nav>
    </aside>
  );
}
