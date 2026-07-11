# BusinessOS: PRD

## Princípio geral de navegação

A hierarquia de informação do produto tem dois níveis: seção e item. Seção é uma das quatro áreas do negócio (Founder, Direção, Validação, Caixa) e vira uma página de navegação fixa no sidebar. Item é uma unidade de informação dentro de uma seção (por exemplo, "Mapa do Mercado" dentro de Direção) e vira um card clicável dentro da página da seção. Essa hierarquia de dois níveis, e não mais, é a decisão de produto adotada para toda a estrutura recebida: quatro páginas, cada uma listando os itens da sua seção como cards, sem sub-navegação adicional. O motivo é manter a carga cognitiva baixa para um usuário único que vai voltar a essas páginas com frequência: duas camadas bastam para localizar qualquer informação do negócio em no máximo dois cliques a partir do sidebar.

## Inventário de páginas e itens

| Seção | Rota | Item | Arquivo (slug) | Tipo de frontmatter |
|---|---|---|---|---|
| Founder | /founder | Objetivo | objetivo | nota |
| Founder | /founder | Estilo de vida | estilo-de-vida | nota |
| Direção | /direcao | Mapa do Mercado | mapa-mercado | nota |
| Direção | /direcao | Mapa de Problemas | mapa-problemas | nota |
| Direção | /direcao | Perfil Ideal de Cliente | perfil-cliente-ideal | nota |
| Direção | /direcao | Tese de Valor | tese-de-valor | nota |
| Direção | /direcao | Oferta | oferta | nota |
| Validação | /validacao | Oferta | oferta | nota |
| Validação | /validacao | Primeiros clientes | primeiros-clientes | lista-clientes |
| Caixa | /caixa | Fluxo de Caixa | fluxo-de-caixa | financeiro |
| Caixa | /caixa | ERP | erp | integracao |

O item "Oferta" aparece nas duas seções Direção e Validação com o mesmo nome, mas representa coisas diferentes: em Direção é a definição estratégica da oferta, em Validação é o registro de como essa oferta está performando com clientes reais. Os dois viram arquivos separados (`content/direcao/oferta.md` e `content/validacao/oferta.md`), porque o slug só precisa ser único dentro da própria seção, não no projeto inteiro. Essa regra de unicidade por seção, e não global, é uma decisão de arquitetura documentada aqui e detalhada no SPEC.

## Decisões de produto adotadas

A lista de onze itens acima é o conteúdo semente de cada seção, criado automaticamente na primeira execução do sistema caso os arquivos ainda não existam em disco. Isso garante que nenhuma página apareça vazia na primeira vez que o founder abre o produto. A partir daí, cada seção aceita itens adicionais além da semente: o founder pode criar um novo card dentro de qualquer seção (por exemplo, um segundo mapa de mercado para um novo segmento) e pode excluir qualquer item, incluindo os da semente, sem proteção especial, porque o produto é uma ferramenta pessoal e a responsabilidade pelo conteúdo é do próprio founder.

Como agentes de IA vão escrever nos mesmos arquivos que o founder edita manualmente, o produto adota uma convenção para que uma contribuição de agente nunca se disfarce de anotação do founder. Todo item que recebe escrita de um agente tem o campo de frontmatter `revisado_por_agente_em` atualizado com a data da escrita, e o corpo do agente é inserido ou atualizado sob um cabeçalho reservado `## Notas dos agentes`, separado da prosa livre do founder. A interface deve exibir esse campo e esse cabeçalho de forma visualmente distinta no editor, para que o founder sempre saiba o que foi escrito por ele e o que foi escrito por um agente.

## Comportamento de cada página

Toda página de seção segue o mesmo padrão. Ela busca a lista de itens da seção no filesystem, renderiza cada um como card e oferece um controle select no topo da página para alternar entre visualização em grid (padrão) e em lista; a escolha de visualização é estado de sessão da interface, não é persistida em arquivo nem em banco nesta fase. Cada card mostra o título do item, um badge de status, as tags (se houver) e a data da última atualização; no modo lista, os mesmos dados aparecem em linha horizontal em vez de bloco quadrado. Um botão fixo "novo item" abre um formulário curto (título, slug, tipo) e cria o arquivo correspondente com frontmatter padrão do tipo escolhido e corpo vazio. Cada card tem uma ação de exclusão acessível por um menu secundário, que abre um diálogo de confirmação antes de remover o arquivo.

Clicar em um card navega para a rota de edição daquele item (`/<secao>/<slug>`). O editor mostra os campos de frontmatter apropriados ao tipo do item (todo tipo tem título, status como select com as opções rascunho, em andamento, validado e desatualizado, e tags como input de múltiplos valores; os tipos financeiro, lista-clientes e integracao somam campos próprios, detalhados no SPEC) e uma área de texto para o corpo em markdown livre, onde o founder escreve suas anotações. O editor tem um botão salvar, que grava frontmatter e corpo de volta no arquivo e atualiza `atualizado_em` automaticamente, e um botão voltar, que retorna à página da seção; se houver alteração não salva, o botão voltar pergunta antes de descartar.

## Requisitos funcionais

O sidebar apresenta as quatro seções como links fixos, com hover background em cada item e destaque visual no item da seção ativa. Cada página de seção lista os itens daquela seção como cards, em grid por padrão, com um select para alternar para lista. Cada card exibe título, status, tags e data de atualização, e é clicável para abrir o editor do item correspondente. O editor exibe os campos de frontmatter do tipo do item mais um corpo de markdown livre, com ações de salvar e voltar. A criação de item gera um novo arquivo `.md` dentro da pasta da seção com frontmatter padrão do tipo escolhido. A exclusão de item remove o arquivo correspondente após confirmação explícita do founder. Os onze itens semente são criados automaticamente se ainda não existirem em disco na inicialização do sistema. Erros de parse de frontmatter em um arquivo não derrubam a página inteira: o item malformado aparece como card de erro, com link para o conteúdo bruto do arquivo, enquanto os demais itens da seção continuam renderizando normalmente. Ao salvar um item, a interface compara o `atualizado_em` que tinha em memória com o valor atual do arquivo em disco; se divergirem, sinaliza conflito ao founder em vez de sobrescrever silenciosamente uma mudança feita por um agente enquanto o editor estava aberto. Escritas feitas por agente seguem a convenção de `revisado_por_agente_em` e do cabeçalho `## Notas dos agentes` descrita acima.

## Requisitos não funcionais

A leitura de todos os itens de uma seção, no máximo algumas dezenas de arquivos na escala prevista de uso pessoal, deve renderizar em menos de 300 milissegundos localmente, sem necessidade de camada de cache: o filesystem local é rápido o suficiente nessa escala. O sidebar e os cards devem ser navegáveis por teclado e manter contraste adequado mesmo dentro da paleta monocromática, checado contra o padrão WCAG AA. Nenhuma ação da interface pode corromper um arquivo `.md` existente: toda escrita deve ser atômica, escrevendo primeiro em um arquivo temporário e só então renomeando por cima do arquivo final, para que uma falha no meio da operação nunca deixe um arquivo truncado. Qualquer arquivo dentro de `/content` deve permanecer markdown com frontmatter YAML válido e legível por humano ou por outra ferramenta, sem depender de metadado escondido em banco ou em armazenamento local do navegador. Adicionar um novo tipo de frontmatter ou um novo item dentro de uma seção existente não deve exigir migração de banco, porque não há banco: exige apenas atualizar o catálogo estático de seções e, quando o tipo for novo, o schema de validação correspondente. O produto deve funcionar inteiramente offline nesta fase, já que não há banco conectado nem chamada de rede externa nesta fase.

## Casos de uso do agente de IA

Um agente lê `content/direcao/mapa-mercado.md` e `content/direcao/perfil-cliente-ideal.md` antes de sugerir uma nova oferta, para não propor algo desalinhado com o que o founder já registrou sobre o mercado e o cliente ideal. Um agente processa uma exportação de extrato bancário fora do sistema e atualiza `content/caixa/fluxo-de-caixa.md`, preenchendo os campos numéricos do tipo financeiro e deixando uma nota explicativa sob o cabeçalho de notas de agente. Um agente conduz ou analisa uma conversa de vendas e atualiza `content/validacao/primeiros-clientes.md`, adicionando uma entrada na lista de clientes com status e valor. Um agente audita a seção Direção inteira, compara a tese de valor com o perfil de cliente ideal registrado, e sinaliza inconsistências diretamente no corpo de `content/direcao/tese-de-valor.md` sob o cabeçalho reservado, sem alterar o texto que o founder escreveu. Em todos os casos, o agente opera lendo e escrevendo o arquivo diretamente pelo filesystem, sem chamar uma API própria do BusinessOS: o contrato é o arquivo e o schema de frontmatter documentado, não um endpoint.

## Critérios de aceite por página

A página Founder é aceita quando exibe os dois cards semente (Objetivo, Estilo de vida), permite alternar grid e lista, permite criar um terceiro item e abrir cada card no editor correspondente sem erro. A página Direção é aceita quando exibe os cinco cards semente, incluindo o card Oferta específico dessa seção, e quando editar e salvar qualquer um deles reflete a mudança ao voltar para o grid sem precisar recarregar a página manualmente. A página Validação é aceita quando exibe os dois cards semente, incluindo o card Oferta específico dessa seção (distinto do card Oferta de Direção), e quando o editor do item Primeiros clientes permite adicionar e remover entradas da lista de clientes sem corromper o restante do frontmatter. A página Caixa é aceita quando exibe os dois cards semente, quando o editor de Fluxo de Caixa aceita e persiste os campos numéricos do tipo financeiro, e quando o editor de ERP aceita e persiste o status de integração como um dos valores permitidos pelo schema.
