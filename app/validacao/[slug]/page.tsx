import { notFound } from "next/navigation";

// NOTA DE INTEGRAÇÃO: `lib/content.ts` é responsabilidade de outro agente e
// ainda não existe no momento em que este arquivo foi escrito. Importado
// assumindo a assinatura `lerItem(secaoSlug, itemSlug): Promise<Item | null>`
// descrita no SPEC.
import { lerItem } from "@/lib/content";
import { ItemEditor } from "@/components/editor/ItemEditor";

const SECAO_SLUG = "validacao" as const;

interface ValidacaoItemPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ValidacaoItemPage({ params }: ValidacaoItemPageProps) {
  const { slug } = await params;
  const item = await lerItem(SECAO_SLUG, slug);

  if (!item) {
    notFound();
  }

  return (
    <div className="p-6 sm:p-8">
      <ItemEditor
        key={item.frontmatter.atualizado_em}
        secaoSlug={SECAO_SLUG}
        itemSlug={slug}
        item={item}
      />
    </div>
  );
}
