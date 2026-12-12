import { describe, it, expect } from "vitest";
import { filterClients, clientStatusBadge } from "../js/domain/clients.js";
import { formatCurrency, escapeHtml } from "../js/domain/format.js";

const clients = [
  { id: 1, nome: "TechCorp Ltda", email: "ola@techcorp.com", status: "Ativo" },
  {
    id: 2,
    nome: "Agência XYZ",
    email: "contato@xyz.com",
    status: "Em Negociação",
  },
  {
    id: 3,
    nome: "Construtora",
    email: "compras@horizonte.eng",
    status: "Inativo",
  },
];

describe("filterClients", () => {
  it("busca por nome sem diferenciar maiúsculas", () => {
    expect(filterClients(clients, { search: "tech" })).toHaveLength(1);
  });

  it("busca também pelo e-mail", () => {
    expect(filterClients(clients, { search: "horizonte" })[0].id).toBe(3);
  });

  it("ignora espaços nas pontas da busca", () => {
    expect(filterClients(clients, { search: "  xyz " })).toHaveLength(1);
  });

  it("combina busca e status", () => {
    expect(filterClients(clients, { search: "o", status: "Ativo" })).toEqual([
      clients[0],
    ]);
  });
});

describe("clientStatusBadge", () => {
  it("mapeia status para a classe do badge", () => {
    expect(clientStatusBadge("Ativo")).toBe("badge-success");
    expect(clientStatusBadge("Em Negociação")).toBe("badge-primary");
    expect(clientStatusBadge("Qualquer")).toBe("badge-neutral");
  });
});

describe("formatCurrency", () => {
  it("formata em reais por padrão", () => {
    expect(formatCurrency(1234.5)).toMatch(/R\$\s?1\.234,50/);
  });

  it("formata em dólar", () => {
    expect(formatCurrency("25850", "USD")).toBe("$25,850.00");
  });
});

describe("escapeHtml", () => {
  it("neutraliza tags e atributos", () => {
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe(
      "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;",
    );
  });

  it("trata null/undefined como texto vazio", () => {
    expect(escapeHtml(undefined)).toBe("");
  });
});
