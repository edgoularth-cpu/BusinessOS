import { SECOES } from "@/lib/sections";
// NOTA DE INTEGRAÇÃO: `lib/content.ts` é responsabilidade de outro agente e
// ainda não existe no momento em que este arquivo foi escrito. Importado
// assumindo a assinatura `listarItens(secaoSlug): Promise<ItemResumo[]>`
// descrita no SPEC (contrato de leitura e escrita de conteúdo).
import { listarItens } from "@/lib/content";
import { SecaoContent } from "@/app/_components/SecaoContent";

const SECAO_SLUG = "caixa" as const;

export default async function CaixaPage() {
  const secao = SECOES.find((item) => item.slug === SECAO_SLUG);
  const itens = await listarItens(SECAO_SLUG);

  return (
    <div className="flex flex-col gap-6 p-6 sm:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{secao?.titulo ?? "Caixa"}</h1>
        <p className="text-sm text-muted-foreground">Fluxo de caixa e integrações financeiras.</p>
      </header>
      <SecaoContent itens={itens} />
    </div>
  );
}
