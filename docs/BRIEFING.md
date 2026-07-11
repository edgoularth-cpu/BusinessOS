# BusinessOS: Briefing de Produto

## Problema

Founders em estágio inicial tomam decisão de negócio com informação espalhada: um documento aqui, uma planilha ali, uma conversa com IA que não lembra o que foi decidido na sessão anterior. Não existe um lugar único onde as informações centrais do negócio (quem é o cliente, qual é a oferta, quanto dinheiro entra e sai) fiquem registradas, atualizadas e acessíveis tanto para o founder quanto para as ferramentas de IA que ele usa no dia a dia. O resultado é retrabalho: o founder reexplica contexto a cada nova sessão de agente, e o agente trabalha com informação desatualizada ou incompleta porque não tem onde consultar a versão corrente do negócio.

BusinessOS resolve isso criando um repositório único de verdade sobre o negócio, editável pelo founder através de uma interface simples e acessível por leitura e escrita a agentes de IA através dos mesmos arquivos em disco.

## Para quem

Uso pessoal e individual do founder, sem multiusuário, sem convite de equipe, sem controle de permissão por papel. O sistema roda localmente na máquina do founder, ou em um ambiente que ele controla, e assume que a única pessoa com acesso é ele mesmo. Essa restrição é deliberada nesta fase: simplifica a arquitetura inteira, elimina a necessidade de autenticação, autorização e sincronização multiusuário, e mantém o foco no problema real, que é organizar e disponibilizar informação, não gerenciar acesso.

## Proposta de valor

BusinessOS é uma central de tomada de decisão onde o founder registra e mantém atualizadas as informações centrais do negócio (quem é ele como founder, para onde o negócio está indo, o que já foi validado, quanto dinheiro existe em caixa) em páginas editáveis organizadas por seção. Ao mesmo tempo, essas informações ficam disponíveis, no mesmo formato e no mesmo caminho de arquivo, para agentes de IA como Claude Code trabalharem em cima delas: ler o contexto atual do negócio antes de sugerir uma ação e escrever de volta atualizações, descobertas ou propostas depois de um trabalho. A interface e os agentes não são dois sistemas que precisam ser sincronizados, são dois consumidores do mesmo dado.

## Princípios de design

O princípio central é conteúdo como fonte de verdade, desacoplado da interface. Cada item de informação do negócio é um arquivo markdown com frontmatter, guardado em um caminho previsível dentro do repositório do projeto. A interface é uma camada de leitura e escrita sobre esses arquivos, não a dona dos dados: ela poderia desaparecer amanhã e a informação continuaria legível e editável em qualquer editor de texto comum. Essa escolha é o que torna o sistema aberto a agentes, porque qualquer processo capaz de ler e escrever arquivos de texto no filesystem pode participar, sem depender de uma API proprietária, um SDK específico ou um formato binário fechado.

O segundo princípio é simplicidade visual como funcionalidade, não como estética isolada. O design é minimalista, em preto e branco, com a fonte Inter, bordas arredondadas e hover background nos itens do sidebar. É consequência direta de o produto servir a uma única pessoa em um contexto de trabalho denso: quanto menos ruído visual, mais espaço cognitivo sobra para a decisão que a página está apoiando.

## Stack e por que

Next.js com App Router e TypeScript é a base porque o produto precisa de renderização no servidor para ler arquivos do filesystem diretamente (Server Components e Server Actions eliminam a necessidade de uma API intermediária só para servir o próprio conteúdo local) e porque App Router organiza bem quatro seções de navegação como rotas de primeiro nível. Tailwind cobre a estilização utilitária que sustenta um design system minimalista sem CSS avulso espalhado pelo projeto. shadcn/ui fornece os componentes de interface (card, select, dialog, input) como código copiado para dentro do projeto, não como dependência de pacote fechado, o que combina com o princípio de não lock-in que rege o produto inteiro. Storybook documenta e isola os componentes visuais (sidebar, card, toggle de visualização, editor de item) fora do contexto de dados reais, o que acelera a iteração de design e serve como catálogo vivo à medida que a interface cresce. gray-matter faz o parse de frontmatter YAML dentro dos arquivos markdown: é a biblioteca de fato padrão para esse propósito no ecossistema Node e evita reinventar um parser.

Supabase é citado neste briefing como plano de persistência futura, para quando o produto crescer além do que um diretório de arquivos locais suporta bem (por exemplo, se o founder quiser acessar o sistema de mais de uma máquina, ou se o volume de itens tornar buscas em arquivo lentas). Nesta fase, Supabase não é implementado: não há SDK instalado, não há projeto criado, não há cliente configurado em nenhum ponto do código. Toda a persistência desta fase é o filesystem local.

## Fora de escopo nesta fase

Autenticação multiusuário fica de fora porque o produto serve a uma pessoa só e não há sessão a proteger além do acesso físico à máquina. Banco de dados conectado fica de fora porque arquivos markdown no filesystem já resolvem o requisito real desta fase, que é dado legível por humano e por agente sem intermediário. IA generativa embutida dentro do próprio app, como um botão "gerar com IA" na interface, fica de fora porque o papel da IA neste produto é o de agente externo que consome e produz os mesmos arquivos que o founder edita, não o de um recurso de produto dentro da UI. Misturar os dois papéis nesta fase adicionaria complexidade sem resolver o problema central, que é ter um repositório de verdade compartilhado entre founder e agentes.
