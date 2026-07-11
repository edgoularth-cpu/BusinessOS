"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { FrontmatterFields } from "@/components/editor/FrontmatterFields";
import { MarkdownBody } from "@/components/editor/MarkdownBody";

import type { Item } from "@/lib/content";
import type { Frontmatter } from "@/lib/schemas";
import {
  salvarItemAction as salvarItemPadrao,
  excluirItemAction as excluirItemPadrao,
} from "@/lib/actions";

export interface ItemEditorProps {
  secaoSlug: string;
  itemSlug: string;
  item: Item;
  /** Injeção da Server Action de salvamento; sobrescrita em stories para mock. */
  salvarItemAction?: typeof salvarItemPadrao;
  /** Injeção da Server Action de exclusão; sobrescrita em stories para mock. */
  excluirItemAction?: typeof excluirItemPadrao;
}

/**
 * Compõe o formulário de frontmatter, o corpo markdown e as ações de
 * salvar, excluir e voltar de um item. Trata o conflito de concorrência
 * descrito no PRD: se `salvarItem` retornar `motivo: "conflito"`, avisa o
 * founder por toast que o arquivo mudou em disco (provavelmente por um
 * agente) e oferece as duas saídas descritas no PRD, ver a versão atual em
 * disco (recarrega a página, que busca o item novamente no servidor) ou
 * sobrescrever mesmo assim (reenvia sem `atualizadoEmEsperado`).
 */
export function ItemEditor({
  secaoSlug,
  itemSlug,
  item,
  salvarItemAction = salvarItemPadrao,
  excluirItemAction = excluirItemPadrao,
}: ItemEditorProps) {
  const router = useRouter();
  const [frontmatter, setFrontmatter] = useState<Frontmatter>(item.frontmatter);
  const [corpo, setCorpo] = useState(item.corpo);
  const [alteracaoNaoSalva, setAlteracaoNaoSalva] = useState(false);
  const [dialogExcluirAberto, setDialogExcluirAberto] = useState(false);
  const [pendenteSalvar, startTransicaoSalvar] = useTransition();
  const [pendenteExcluir, startTransicaoExcluir] = useTransition();

  const atualizadoEmOriginal = item.frontmatter.atualizado_em;

  function handleFrontmatterChange(next: Frontmatter) {
    setFrontmatter(next);
    setAlteracaoNaoSalva(true);
  }

  function handleCorpoChange(next: string) {
    setCorpo(next);
    setAlteracaoNaoSalva(true);
  }

  async function persistir(forcarSobrescrita: boolean) {
    const resultado = await salvarItemAction(secaoSlug, itemSlug, {
      frontmatter,
      corpo,
      atualizadoEmEsperado: forcarSobrescrita ? undefined : atualizadoEmOriginal,
    });

    if (resultado.ok) {
      setAlteracaoNaoSalva(false);
      toast.success("Item salvo com sucesso.");
      router.refresh();
      return;
    }

    if (resultado.motivo === "conflito") {
      toast.custom(
        (toastId) => (
          <div className="flex w-full flex-col gap-2 rounded-lg border border-border bg-popover p-3 text-sm text-popover-foreground shadow-md">
            <p className="font-medium">Conflito de versão</p>
            <p className="text-muted-foreground">
              Este arquivo mudou em disco desde que o editor foi aberto, provavelmente por um agente.
              Veja a versão atual ou sobrescreva com as suas alterações.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  toast.dismiss(toastId);
                  router.refresh();
                }}
              >
                Ver versão atual em disco
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  toast.dismiss(toastId);
                  startTransicaoSalvar(() => {
                    void persistir(true);
                  });
                }}
              >
                Sobrescrever mesmo assim
              </Button>
            </div>
          </div>
        ),
        { duration: 20000 }
      );
      return;
    }

    toast.error(
      "Não foi possível salvar: os dados não passaram na validação para o tipo deste item. Revise os campos e tente novamente."
    );
  }

  function handleSalvar() {
    startTransicaoSalvar(() => {
      void persistir(false);
    });
  }

  function handleExcluir() {
    startTransicaoExcluir(async () => {
      try {
        await excluirItemAction(secaoSlug, itemSlug);
        toast.success(`"${frontmatter.titulo}" foi excluído.`);
        setDialogExcluirAberto(false);
        router.push(`/${secaoSlug}`);
      } catch {
        toast.error("Não foi possível excluir o item. Tente novamente.");
      }
    });
  }

  function handleVoltar() {
    if (alteracaoNaoSalva) {
      const confirmar = window.confirm(
        "Há alterações não salvas neste item. Deseja realmente sair sem salvar?"
      );
      if (!confirmar) return;
    }
    router.push(`/${secaoSlug}`);
  }

  const salvando = pendenteSalvar;
  const excluindo = pendenteExcluir;

  return (
    <div className="flex flex-col gap-6">
      <FrontmatterFields
        frontmatter={frontmatter}
        onChange={handleFrontmatterChange}
        disabled={salvando || excluindo}
      />

      <Separator />

      <MarkdownBody value={corpo} onChange={handleCorpoChange} disabled={salvando || excluindo} />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button type="button" variant="outline" onClick={handleVoltar} disabled={salvando || excluindo}>
          Voltar
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="destructive"
            onClick={() => setDialogExcluirAberto(true)}
            disabled={salvando || excluindo}
          >
            Excluir
          </Button>
          <Button type="button" onClick={handleSalvar} disabled={salvando || excluindo}>
            {salvando ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </div>

      <Dialog open={dialogExcluirAberto} onOpenChange={setDialogExcluirAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir &quot;{frontmatter.titulo}&quot;</DialogTitle>
            <DialogDescription>
              Esta ação remove permanentemente o arquivo <code>{itemSlug}.md</code> da seção{" "}
              <code>{secaoSlug}</code>. Não é possível desfazer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogExcluirAberto(false)}
              disabled={excluindo}
            >
              Cancelar
            </Button>
            <Button type="button" variant="destructive" onClick={handleExcluir} disabled={excluindo}>
              {excluindo ? "Excluindo..." : "Excluir definitivamente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
