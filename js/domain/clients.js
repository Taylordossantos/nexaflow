/**
 * Regras de negócio de clientes (funções puras).
 */

/** Busca por nome ou e-mail (sem diferenciar maiúsculas) + filtro de status. */
export function filterClients(clients, { search = "", status = "Todos" } = {}) {
  const term = search.trim().toLowerCase();
  return clients.filter(
    (c) =>
      (c.nome.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term)) &&
      (status === "Todos" || c.status === status),
  );
}

const STATUS_BADGE = {
  Ativo: "badge-success",
  Inativo: "badge-danger",
  "Em Negociação": "badge-primary",
};

export function clientStatusBadge(status) {
  return STATUS_BADGE[status] || "badge-neutral";
}
