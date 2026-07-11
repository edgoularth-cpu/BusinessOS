export type TipoFrontmatter = "nota" | "lista-clientes" | "financeiro" | "integracao";

export interface ItemSemente {
  slug: string;
  titulo: string;
  tipo: TipoFrontmatter;
}

export interface SecaoDefinicao {
  slug: "founder" | "direcao" | "validacao" | "caixa";
  titulo: string;
  rota: string;
  itens: ItemSemente[];
}

export const SECOES: SecaoDefinicao[] = [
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
