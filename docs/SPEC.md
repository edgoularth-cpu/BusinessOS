# BusinessOS: Especificação Técnica

## Princípio de arquitetura

A regra que governa toda decisão técnica deste documento é a separação entre dado e apresentação. O conteúdo do negócio vive em arquivos markdown com frontmatter dentro de `/content`, com um schema documentado e estável por tipo de item. Os componentes de interface são funções de apresentação que recebem esse conteúdo já lido como propriedades, e não sabem ler arquivo sozinhos; quem lê e escreve arquivo é uma camada isolada em `lib/content.ts`. Essa separação é o que permite que um agente de IA rodando fora do processo Next.js (por exemplo Claude Code na máquina do founder) participe como escritor de primeira classe: ele não precisa da interface nem de uma API própria do produto, só precisa conhecer o caminho do arquivo e o schema YAML, ambos documentados abaixo. Qualquer decisão futura que quebre essa separação, como esconder metadado relevante em um banco só acessível pela UI, contraria o princípio e deve ser evitada.

## Estrutura de pastas

```
BusinessOS/
  app/
    layout.tsx              // layout raiz com Sidebar fixo e slot de conteúdo
    page.tsx                // redireciona para /founder
    globals.css              // tema Tailwind, fonte Inter, tokens preto e branco
    founder/
      page.tsx               // grid/lista dos itens de Founder
      [slug]/
        page.tsx              // editor de um item de Founder
    direcao/
      page.tsx
      [slug]/
        page.tsx
    validacao/
      page.tsx
      [slug]/
        page.tsx
    caixa/
      page.tsx
      [slug]/
        page.tsx
  components/
    sidebar/
      Sidebar.tsx
      SidebarItem.tsx
      Sidebar.stories.tsx
    cards/
      ItemCard.tsx
      CardViewToggle.tsx
      ItemsGrid.tsx
      ItemCard.stories.tsx
      CardViewToggle.stories.tsx
    editor/
      ItemEditor.tsx
      FrontmatterFields.tsx
      MarkdownBody.tsx
      ItemEditor.stories.tsx
    ui/                      // componentes gerados pelo shadcn/ui
  content/
    founder/
      objetivo.md
      estilo-de-vida.md
    direcao/
      mapa-mercado.md
      mapa-problemas.md
      perfil-cliente-ideal.md
      tese-de-valor.md
      oferta.md
    validacao/
      oferta.md
      primeiros-clientes.md
    caixa/
      fluxo-de-caixa.md
      erp.md
  lib/
    sections.ts               // catálogo estático de seções e itens semente
    schemas.ts                // schemas de validação (zod) por tipo de frontmatter
    content.ts                 // leitura e escrita de arquivo
    actions.ts                 // Server Actions que expõem content.ts para a UI
  .storybook/
    main.ts
    preview.ts
  docs/
    BRIEFING.md
    PRD.md
    SPEC.md
```

A pasta `content` fica na raiz do repositório, não dentro de `app`, porque não é código de aplicação: é dado, e precisa continuar acessível e legível mesmo para quem abrir o repositório sem rodar o Next.js.

## Catálogo de seções como dado estruturado

O arquivo `lib/sections.ts` define, em um único lugar, a lista de seções, suas rotas e os itens semente de cada uma. Esse catálogo popula o sidebar, popula a criação automática de itens semente na inicialização, e serve de referência para validar o campo `tipo` de um novo item criado pelo founder.

```ts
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
```

O slug de um item só precisa ser único dentro da própria seção, porque o caminho completo do arquivo (`content/<secao>/<slug>.md`) já garante unicidade global. É por isso que `oferta` pode existir simultaneamente em `direcao` e em `validacao` sem conflito.

## Schema de frontmatter por tipo

Todo item, independentemente do tipo, carrega o bloco base abaixo. Os tipos `lista-clientes`, `financeiro` e `integracao` somam campos próprios ao final do bloco base.

```yaml
# campos base, presentes em todo item
titulo: string
secao: founder | direcao | validacao | caixa
slug: string
tipo: nota | lista-clientes | financeiro | integracao
status: rascunho | em-andamento | validado | desatualizado
tags: string[]
criado_em: string   # data ISO 8601
atualizado_em: string   # data ISO 8601, atualizada a cada salvamento
revisado_por_agente_em: string | null   # data ISO 8601 da última escrita de agente
```

Tipo `nota` não soma campo nenhum ao bloco base: é o tipo padrão para conteúdo puramente narrativo, usado por Objetivo, Estilo de vida, os cinco itens de Direção e o item Oferta de Validação.

```yaml
# campos extras do tipo lista-clientes
clientes:
  - nome: string
    status: lead | negociacao | fechado | perdido
    valor_mensal: number | null
    contato: string | null
    data_entrada: string   # data ISO 8601
```

```yaml
# campos extras do tipo financeiro
saldo_atual: number
moeda: string          # padrão "BRL"
entradas_mes: number
saidas_mes: number
data_referencia: string   # data ISO 8601
```

```yaml
# campos extras do tipo integracao
sistema: string
status_integracao: nao-iniciado | em-configuracao | ativo | pausado
url: string | null
```

Exemplo completo de arquivo, `content/caixa/fluxo-de-caixa.md`:

```markdown
---
titulo: Fluxo de Caixa
secao: caixa
slug: fluxo-de-caixa
tipo: financeiro
status: em-andamento
tags:
  - financeiro
  - mensal
criado_em: 2026-06-01
atualizado_em: 2026-07-10
revisado_por_agente_em: 2026-07-09
saldo_atual: 18400
moeda: BRL
entradas_mes: 9200
saidas_mes: 6100
data_referencia: 2026-07-01
---

## Resumo

O caixa está positivo desde abril. A maior parte da entrada ainda vem de
consultoria avulsa, não da oferta recorrente que está em validação.

## Notas dos agentes

Comparando com content/validacao/primeiros-clientes.md, três dos cinco
primeiros clientes ainda pagam por projeto fechado, não por assinatura.
Isso explica a variação mês a mês do saldo. Sugestão: migrar pelo menos
um cliente para o modelo recorrente antes do fechamento do próximo mês.
```

O cabeçalho `## Notas dos agentes` é reservado por convenção: qualquer agente que escreve neste arquivo deve inserir ou atualizar conteúdo sob esse cabeçalho específico, nunca editar silenciosamente o texto que está acima dele, que pertence à prosa do founder.

## Contrato de leitura e escrita de conteúdo

`lib/content.ts` é o único módulo do projeto autorizado a tocar o filesystem de `/content`. Expõe as seguintes funções, todas assíncronas exceto a leitura do catálogo estático:

```ts
listarSecoes(): SecaoDefinicao[]
// retorna o catálogo de lib/sections.ts, usado para montar o sidebar

listarItens(secaoSlug: string): Promise<ItemResumo[]>
// lê todos os .md de content/<secaoSlug>/, faz parse com gray-matter,
// retorna frontmatter + um resumo curto do corpo (sem o corpo completo),
// suficiente para renderizar os cards da página de seção

lerItem(secaoSlug: string, itemSlug: string): Promise<Item | null>
// lê content/<secaoSlug>/<itemSlug>.md, retorna frontmatter tipado
// conforme o schema do tipo e o corpo markdown completo;
// retorna null se o arquivo não existir

salvarItem(
  secaoSlug: string,
  itemSlug: string,
  dados: { frontmatter: Partial<Frontmatter>; corpo: string; atualizadoEmEsperado?: string }
): Promise<{ ok: true } | { ok: false; motivo: "conflito" | "erro-validacao" }>
// valida os dados contra o schema zod do tipo do item;
// se atualizadoEmEsperado for informado e divergir do atualizado_em
// atual em disco, retorna motivo "conflito" em vez de sobrescrever;
// escreve em arquivo temporário e renomeia por cima do arquivo final
// (escrita atômica) e atualiza atualizado_em automaticamente

criarItem(
  secaoSlug: string,
  definicao: { slug: string; titulo: string; tipo: TipoFrontmatter }
): Promise<Item>
// cria o arquivo com frontmatter padrão do tipo e corpo vazio

excluirItem(secaoSlug: string, itemSlug: string): Promise<void>
// remove o arquivo do disco

garantirSeed(): Promise<void>
// percorre lib/sections.ts e cria em disco qualquer item semente
// que ainda não exista; chamado uma vez na inicialização do app
```

A camada de UI nunca chama `fs` diretamente: chama `lib/actions.ts`, um conjunto de Server Actions (`"use server"`) que envolvem essas funções e disparam `revalidatePath` na rota da seção afetada depois de salvar, criar ou excluir, para que o grid reflita a mudança sem recarregamento manual. Um agente de IA rodando fora do processo Next.js ignora `actions.ts` inteiramente e opera direto sobre os arquivos em `/content`, respeitando o mesmo schema; a escrita atômica e a checagem de `atualizado_em` em `content.ts` protegem contra corrupção quando os dois caminhos de escrita, UI e agente, coincidem no tempo.

## Roteamento Next.js

O projeto usa App Router. `/` redireciona para `/founder`, que é a primeira página que o founder normalmente quer revisar. Cada seção tem uma rota de primeiro nível (`/founder`, `/direcao`, `/validacao`, `/caixa`) que renderiza a página de grid ou lista, e uma rota dinâmica filha (`/<secao>/[slug]`) que renderiza o editor daquele item específico. Não há rota de API separada nesta fase: toda escrita passa por Server Actions, o que é suficiente porque o único cliente da escrita pela UI é o próprio app Next.js rodando no mesmo processo que lê o filesystem. Se o produto precisar futuramente de um cliente externo além de agentes que leem e escrevem arquivo diretamente, uma rota de API pode ser adicionada sem alterar `lib/content.ts`, que já é a camada de domínio isolada da camada de transporte.

## Componentes shadcn/ui a instalar

O projeto instala os componentes button, card, select, input, textarea, label, badge, separator, dialog, dropdown-menu, sonner, scroll-area, skeleton e tooltip, via `npx shadcn add <componente>`. Card sustenta o `ItemCard`; select sustenta o `CardViewToggle` e o campo de status no editor; dialog sustenta a confirmação de exclusão; dropdown-menu sustenta o menu secundário de ações do card; sonner sustenta o aviso de sucesso ou conflito ao salvar; skeleton cobre o estado de carregamento das listagens; tooltip e scroll-area apoiam o sidebar e listas longas de itens.

## Setup do Storybook

O Storybook usa o framework `@storybook/nextjs`, compatível com App Router e com as fontes carregadas via `next/font`. `.storybook/main.ts` aponta o glob de stories para `../components/**/*.stories.tsx` e habilita os addons essentials e a11y, este último alinhado ao requisito não funcional de acessibilidade do PRD. Os componentes recebem dado sempre via propriedades, nunca lendo arquivo diretamente, o que torna toda story uma composição de props mockadas, sem qualquer dependência do filesystem real.

A ordem de documentação segue a ordem de dependência visual do produto. Primeiro `Sidebar`, com stories cobrindo as quatro seções, o item ativo destacado e o estado de hover. Segundo `ItemCard`, com stories cobrindo cada valor de status, presença e ausência de tags, e título longo o suficiente para testar quebra de linha ou truncamento. Terceiro `CardViewToggle`, com stories para o estado grid selecionado e o estado lista selecionado. Quarto o editor de item (`ItemEditor`), com stories para o tipo nota vazio, o tipo nota preenchido, o tipo financeiro, o tipo lista-clientes e o estado de conflito de concorrência descrito no PRD, em que a interface precisa comunicar que o arquivo mudou em disco desde que o editor foi aberto. Essa ordem garante que, no momento de montar as páginas reais em `app/`, os quatro blocos visuais mais reutilizados do produto já estejam testados e documentados de forma isolada.
