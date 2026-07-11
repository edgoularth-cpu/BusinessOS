import { notFound } from "next/navigation";

// NOTA DE INTEGRAÇÃO: `lib/content.ts` é responsabilidade de outro agente e
// ainda não existe no momento em que este arquivo foi escrito. Importado
// assumindo a assinatura `lerItem(secaoSlug, itemSlug): Promise<Item | null>`
// descrita no SPEC.
import { lerItem } from "@/lib/content";
import { ItemEditor } from "@/components/editor/ItemEditor";

const SECAO_SLUG = "founder" as const;

interface FounderItemPageProps {
  params: Promise<{ slug: string }>;
}

export default async function FounderItemPage({ params }: FounderItemPageProps) {
  const { slug } = await params;
  const item = await lerItem(SECAO_SLUG, slug);

  if (!item) {
    notFound();
  }

  return (
    <div className="p-6 sm:p-8">
      {/* A key pelo atualizado_em força o editor a remontar com estado
          limpo sempre que a página é recarregada com um item mais recente
          (ex.: após "ver versão atual em disco" num conflito de salvamento). */}
      <ItemEditor
        key={item.frontmatter.atualizado_em}
        secaoSlug={SECAO_SLUG}
        itemSlug={slug}
        item={item}
      />
    </div>
  );
}
