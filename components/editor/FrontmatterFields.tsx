"use client";

import { PlusIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type {
  Cliente,
  Frontmatter,
  FrontmatterFinanceiro,
  FrontmatterIntegracao,
  FrontmatterListaClientes,
  ClienteStatus,
  StatusItem,
  StatusIntegracao,
} from "@/lib/schemas";

const OPCOES_STATUS: { value: StatusItem; label: string }[] = [
  { value: "rascunho", label: "Rascunho" },
  { value: "em-andamento", label: "Em andamento" },
  { value: "validado", label: "Validado" },
  { value: "desatualizado", label: "Desatualizado" },
];

const OPCOES_STATUS_CLIENTE: { value: ClienteStatus; label: string }[] = [
  { value: "lead", label: "Lead" },
  { value: "negociacao", label: "Negociação" },
  { value: "fechado", label: "Fechado" },
  { value: "perdido", label: "Perdido" },
];

const OPCOES_STATUS_INTEGRACAO: { value: StatusIntegracao; label: string }[] = [
  { value: "nao-iniciado", label: "Não iniciado" },
  { value: "em-configuracao", label: "Em configuração" },
  { value: "ativo", label: "Ativo" },
  { value: "pausado", label: "Pausado" },
];

export interface FrontmatterFieldsProps {
  frontmatter: Frontmatter;
  onChange: (next: Frontmatter) => void;
  disabled?: boolean;
}

/**
 * Formulário dos campos de frontmatter editáveis pelo founder: título,
 * status, tags e, condicionalmente ao `tipo` do item, os campos extras de
 * lista-clientes, financeiro ou integracao. Os campos slug, secao, tipo,
 * criado_em, atualizado_em e revisado_por_agente_em são somente leitura.
 */
export function FrontmatterFields({ frontmatter, onChange, disabled }: FrontmatterFieldsProps) {
  return (
    <div className="flex flex-col gap-6">
      <CamposBase frontmatter={frontmatter} onChange={onChange} disabled={disabled} />

      {frontmatter.tipo === "lista-clientes" && (
        <ListaClientesFields frontmatter={frontmatter} onChange={onChange} disabled={disabled} />
      )}
      {frontmatter.tipo === "financeiro" && (
        <FinanceiroFields frontmatter={frontmatter} onChange={onChange} disabled={disabled} />
      )}
      {frontmatter.tipo === "integracao" && (
        <IntegracaoFields frontmatter={frontmatter} onChange={onChange} disabled={disabled} />
      )}

      <CamposSomenteLeitura frontmatter={frontmatter} />
    </div>
  );
}

function CamposBase({ frontmatter, onChange, disabled }: FrontmatterFieldsProps) {
  const tagsTexto = frontmatter.tags.join(", ");

  function atualizarTags(texto: string) {
    const tags = texto
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
    onChange({ ...frontmatter, tags });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="item-titulo">Título</Label>
        <Input
          id="item-titulo"
          value={frontmatter.titulo}
          disabled={disabled}
          onChange={(event) => onChange({ ...frontmatter, titulo: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="item-status">Status</Label>
        <Select
          value={frontmatter.status}
          onValueChange={(value) => onChange({ ...frontmatter, status: value as StatusItem })}
          disabled={disabled}
        >
          <SelectTrigger id="item-status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OPCOES_STATUS.map((opcao) => (
              <SelectItem key={opcao.value} value={opcao.value}>
                {opcao.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="item-tags">Tags (separadas por vírgula)</Label>
        <Input
          id="item-tags"
          value={tagsTexto}
          disabled={disabled}
          placeholder="ex.: financeiro, mensal"
          onChange={(event) => atualizarTags(event.target.value)}
        />
      </div>
    </div>
  );
}

interface CamposTipoProps<T extends Frontmatter> {
  frontmatter: T;
  onChange: (next: T) => void;
  disabled?: boolean;
}

function ListaClientesFields({
  frontmatter,
  onChange,
  disabled,
}: CamposTipoProps<FrontmatterListaClientes>) {
  function atualizarCliente(index: number, patch: Partial<Cliente>) {
    const clientes = frontmatter.clientes.map((cliente, i) =>
      i === index ? { ...cliente, ...patch } : cliente
    );
    onChange({ ...frontmatter, clientes });
  }

  function adicionarCliente() {
    const novoCliente: Cliente = {
      nome: "",
      status: "lead",
      valor_mensal: null,
      contato: null,
      data_entrada: new Date().toISOString().slice(0, 10),
    };
    onChange({ ...frontmatter, clientes: [...frontmatter.clientes, novoCliente] });
  }

  function removerCliente(index: number) {
    onChange({ ...frontmatter, clientes: frontmatter.clientes.filter((_, i) => i !== index) });
  }

  return (
    <fieldset className="flex flex-col gap-3" disabled={disabled}>
      <div className="flex items-center justify-between gap-2">
        <legend className="text-sm font-medium">Clientes</legend>
        <Button type="button" variant="outline" size="sm" onClick={adicionarCliente}>
          <PlusIcon data-icon="inline-start" />
          Adicionar cliente
        </Button>
      </div>

      {frontmatter.clientes.length === 0 && (
        <p className="text-sm text-muted-foreground">Nenhum cliente cadastrado ainda.</p>
      )}

      <div className="flex flex-col gap-3">
        {frontmatter.clientes.map((cliente, index) => (
          <div
            key={index}
            className="grid grid-cols-1 gap-3 rounded-lg border border-border p-3 sm:grid-cols-6"
          >
            <div className="flex flex-col gap-1 sm:col-span-2">
              <Label htmlFor={`cliente-nome-${index}`}>Nome</Label>
              <Input
                id={`cliente-nome-${index}`}
                value={cliente.nome}
                onChange={(event) => atualizarCliente(index, { nome: event.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor={`cliente-status-${index}`}>Status</Label>
              <Select
                value={cliente.status}
                onValueChange={(value) => atualizarCliente(index, { status: value as ClienteStatus })}
              >
                <SelectTrigger id={`cliente-status-${index}`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPCOES_STATUS_CLIENTE.map((opcao) => (
                    <SelectItem key={opcao.value} value={opcao.value}>
                      {opcao.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor={`cliente-valor-${index}`}>Valor mensal</Label>
              <Input
                id={`cliente-valor-${index}`}
                type="number"
                value={cliente.valor_mensal ?? ""}
                onChange={(event) =>
                  atualizarCliente(index, {
                    valor_mensal: event.target.value === "" ? null : Number(event.target.value),
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor={`cliente-data-${index}`}>Entrada</Label>
              <Input
                id={`cliente-data-${index}`}
                type="date"
                value={cliente.data_entrada?.slice(0, 10) ?? ""}
                onChange={(event) => atualizarCliente(index, { data_entrada: event.target.value })}
              />
            </div>

            <div className="flex items-end justify-between gap-2 sm:col-span-1">
              <div className="flex flex-1 flex-col gap-1">
                <Label htmlFor={`cliente-contato-${index}`}>Contato</Label>
                <Input
                  id={`cliente-contato-${index}`}
                  value={cliente.contato ?? ""}
                  onChange={(event) =>
                    atualizarCliente(index, {
                      contato: event.target.value === "" ? null : event.target.value,
                    })
                  }
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remover cliente ${cliente.nome || index + 1}`}
                onClick={() => removerCliente(index)}
              >
                <XIcon />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function FinanceiroFields({ frontmatter, onChange, disabled }: CamposTipoProps<FrontmatterFinanceiro>) {
  return (
    <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-3" disabled={disabled}>
      <legend className="text-sm font-medium sm:col-span-3">Dados financeiros</legend>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="saldo_atual">Saldo atual</Label>
        <Input
          id="saldo_atual"
          type="number"
          value={frontmatter.saldo_atual}
          onChange={(event) => onChange({ ...frontmatter, saldo_atual: Number(event.target.value) })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="moeda">Moeda</Label>
        <Input
          id="moeda"
          value={frontmatter.moeda}
          onChange={(event) => onChange({ ...frontmatter, moeda: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="data_referencia">Data de referência</Label>
        <Input
          id="data_referencia"
          type="date"
          value={frontmatter.data_referencia?.slice(0, 10) ?? ""}
          onChange={(event) => onChange({ ...frontmatter, data_referencia: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="entradas_mes">Entradas do mês</Label>
        <Input
          id="entradas_mes"
          type="number"
          value={frontmatter.entradas_mes}
          onChange={(event) => onChange({ ...frontmatter, entradas_mes: Number(event.target.value) })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="saidas_mes">Saídas do mês</Label>
        <Input
          id="saidas_mes"
          type="number"
          value={frontmatter.saidas_mes}
          onChange={(event) => onChange({ ...frontmatter, saidas_mes: Number(event.target.value) })}
        />
      </div>
    </fieldset>
  );
}

function IntegracaoFields({ frontmatter, onChange, disabled }: CamposTipoProps<FrontmatterIntegracao>) {
  return (
    <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2" disabled={disabled}>
      <legend className="text-sm font-medium sm:col-span-2">Dados de integração</legend>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="sistema">Sistema</Label>
        <Input
          id="sistema"
          value={frontmatter.sistema}
          onChange={(event) => onChange({ ...frontmatter, sistema: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="status_integracao">Status da integração</Label>
        <Select
          value={frontmatter.status_integracao}
          onValueChange={(value) =>
            onChange({ ...frontmatter, status_integracao: value as StatusIntegracao })
          }
        >
          <SelectTrigger id="status_integracao" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OPCOES_STATUS_INTEGRACAO.map((opcao) => (
              <SelectItem key={opcao.value} value={opcao.value}>
                {opcao.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="url">URL</Label>
        <Input
          id="url"
          value={frontmatter.url ?? ""}
          placeholder="https://"
          onChange={(event) =>
            onChange({ ...frontmatter, url: event.target.value === "" ? null : event.target.value })
          }
        />
      </div>
    </fieldset>
  );
}

function CamposSomenteLeitura({ frontmatter }: { frontmatter: Frontmatter }) {
  const campos: { label: string; valor: string }[] = [
    { label: "Slug", valor: frontmatter.slug },
    { label: "Seção", valor: frontmatter.secao },
    { label: "Tipo", valor: frontmatter.tipo },
    { label: "Criado em", valor: frontmatter.criado_em },
    { label: "Atualizado em", valor: frontmatter.atualizado_em },
  ];

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3">
      <p className="text-xs font-medium text-muted-foreground">Campos somente leitura</p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {campos.map((campo) => (
          <div key={campo.label} className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">{campo.label}</dt>
            <dd className="text-sm">{campo.valor}</dd>
          </div>
        ))}
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Revisado por agente em</dt>
          <dd className="text-sm">
            {frontmatter.revisado_por_agente_em ? (
              <Badge variant="secondary">{frontmatter.revisado_por_agente_em}</Badge>
            ) : (
              <span className="text-muted-foreground">nunca</span>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
