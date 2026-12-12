import { describe, it, expect } from "vitest";
import {
  formatDateBR,
  sortByDateDesc,
  filterTransactions,
  calcClientRevenue,
  summarizePeriod,
  buildNotifications,
  computeInsights,
} from "../js/domain/finance.js";

const tx = (overrides) => ({
  id: 1,
  data: "2026-03-10",
  desc: "Item",
  clienteId: "",
  tipo: "Receita",
  valor: 100,
  status: "Pago",
  ...overrides,
});

describe("formatDateBR", () => {
  it("converte data ISO para o formato brasileiro", () => {
    expect(formatDateBR("2026-03-05")).toBe("05/03/2026");
    expect(formatDateBR("2026-03")).toBe("03/2026");
  });
});

describe("sortByDateDesc", () => {
  it("ordena da mais recente para a mais antiga sem alterar o array original", () => {
    const list = [
      tx({ id: 1, data: "2026-01-01" }),
      tx({ id: 2, data: "2026-03-01" }),
      tx({ id: 3, data: "2026-02-01" }),
    ];
    expect(sortByDateDesc(list).map((t) => t.id)).toEqual([2, 3, 1]);
    expect(list.map((t) => t.id)).toEqual([1, 2, 3]);
  });
});

describe("filterTransactions", () => {
  const list = [
    tx({ id: 1, tipo: "Receita", status: "Pago" }),
    tx({ id: 2, tipo: "Despesa", status: "Pendente" }),
    tx({ id: 3, tipo: "Despesa", status: "Atrasado" }),
  ];

  it("retorna tudo quando os filtros são 'Todos'", () => {
    expect(filterTransactions(list)).toHaveLength(3);
  });

  it("filtra por tipo e status combinados", () => {
    expect(filterTransactions(list, { tipo: "Despesa" })).toHaveLength(2);
    expect(
      filterTransactions(list, { tipo: "Despesa", status: "Atrasado" }),
    ).toEqual([list[2]]);
  });
});

describe("calcClientRevenue", () => {
  const list = [
    tx({ clienteId: "1", valor: 8500 }),
    tx({ clienteId: "1", valor: "4500" }), // valor como string (vem do form)
    tx({ clienteId: "1", tipo: "Despesa", valor: 999 }),
    tx({ clienteId: "2", valor: 12000 }),
  ];

  it("soma apenas as receitas do cliente", () => {
    expect(calcClientRevenue(list, 1)).toBe(13000);
  });

  it("aceita id numérico ou string", () => {
    expect(calcClientRevenue(list, "2")).toBe(12000);
  });

  it("retorna 0 para cliente sem receitas", () => {
    expect(calcClientRevenue(list, 99)).toBe(0);
  });
});

describe("summarizePeriod", () => {
  const today = new Date("2026-03-31T15:00:00Z");
  const list = [
    tx({ data: "2026-03-20", tipo: "Receita", valor: 1000 }),
    tx({ data: "2026-03-25", tipo: "Despesa", valor: 300 }),
    tx({ data: "2026-02-15", tipo: "Receita", valor: 500 }),
    tx({ data: "2025-10-01", tipo: "Receita", valor: 9999 }), // fora do período
  ];

  it("soma receitas e despesas dentro do período", () => {
    const r = summarizePeriod(list, 90, today);
    expect(r.receita).toBe(1500);
    expect(r.despesa).toBe(300);
    expect(r.saldo).toBe(1200);
  });

  it("agrupa por mês em ordem cronológica", () => {
    const { months } = summarizePeriod(list, 90, today);
    expect(months).toEqual([
      { key: "2026-02", label: "02/2026", rec: 500, desp: 0 },
      { key: "2026-03", label: "03/2026", rec: 1000, desp: 300 },
    ]);
  });

  it("período curto exclui meses anteriores", () => {
    const r = summarizePeriod(list, 30, today);
    expect(r.receita).toBe(1000);
    expect(r.months).toHaveLength(1);
  });

  it("ignora lançamentos futuros", () => {
    const r = summarizePeriod([tx({ data: "2026-04-10" })], 30, today);
    expect(r.months).toEqual([]);
  });
});

describe("buildNotifications", () => {
  it("gera alertas só para despesas pendentes ou atrasadas", () => {
    const list = [
      tx({ tipo: "Despesa", status: "Atrasado", desc: "Aluguel" }),
      tx({ tipo: "Despesa", status: "Pendente", desc: "Internet" }),
      tx({ tipo: "Despesa", status: "Pago" }),
      tx({ tipo: "Receita", status: "Pendente" }),
    ];
    const n = buildNotifications(list);
    expect(n).toHaveLength(2);
    expect(n[0]).toMatchObject({ title: "Despesa Atrasado", type: "danger" });
    expect(n[1]).toMatchObject({ desc: "Internet", type: "warning" });
  });
});

describe("computeInsights", () => {
  const today = new Date("2026-03-15T12:00:00Z");
  const clients = [
    { id: 1, status: "Ativo" },
    { id: 2, status: "Em Negociação" },
    { id: 3, status: "Em Negociação" },
  ];

  it("calcula totais e clientes em negociação", () => {
    const r = computeInsights(
      [tx({ valor: 1000 }), tx({ tipo: "Despesa", valor: 400 })],
      clients,
      today,
    );
    expect(r.receita).toBe(1000);
    expect(r.despesa).toBe(400);
    expect(r.totalClientes).toBe(3);
    expect(r.clientesNegociacao).toBe(2);
  });

  it("calcula o crescimento da receita sobre o mês anterior", () => {
    const r = computeInsights(
      [
        tx({ data: "2026-03-05", valor: 1500 }),
        tx({ data: "2026-02-10", valor: 1000 }),
      ],
      [],
      today,
    );
    expect(r.crescimento).toBeCloseTo(50);
  });

  it("compara janeiro com dezembro do ano anterior", () => {
    const r = computeInsights(
      [
        tx({ data: "2026-01-10", valor: 500 }),
        tx({ data: "2025-12-10", valor: 1000 }),
      ],
      [],
      new Date("2026-01-20T12:00:00Z"),
    );
    expect(r.crescimento).toBeCloseTo(-50);
  });

  it("crescimento é null quando não há receita no mês anterior", () => {
    const r = computeInsights([tx({ data: "2026-03-01" })], [], today);
    expect(r.crescimento).toBeNull();
    expect(r.receitaMesAtual).toBe(100);
  });

  it("conta despesas atrasadas e pendentes que vencem em até 7 dias", () => {
    const r = computeInsights(
      [
        tx({ tipo: "Despesa", status: "Atrasado", data: "2026-01-01" }),
        tx({ tipo: "Despesa", status: "Pendente", data: "2026-03-18" }), // 3 dias
        tx({ tipo: "Despesa", status: "Pendente", data: "2026-04-30" }), // longe
      ],
      [],
      today,
    );
    expect(r.contasAtrasadas).toBe(1);
    expect(r.contasPendentes).toBe(1);
  });
});
