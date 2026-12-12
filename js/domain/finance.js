/**
 * Regras de negócio do financeiro.
 * Funções puras: recebem dados e devolvem resultados, sem tocar no DOM
 * nem no localStorage. Por isso podem ser testadas isoladamente.
 */

const DAY_MS = 1000 * 60 * 60 * 24;

/** Converte "AAAA-MM-DD" em Date ao meio-dia UTC (evita erro de fuso). */
export function parseDate(isoDate) {
  return new Date(`${isoDate}T12:00:00Z`);
}

/** "AAAA-MM-DD" -> "DD/MM/AAAA" (ou "AAAA-MM" -> "MM/AAAA"). */
export function formatDateBR(isoDate) {
  return isoDate.split("-").reverse().join("/");
}

export function sortByDateDesc(transactions) {
  return [...transactions].sort((a, b) => new Date(b.data) - new Date(a.data));
}

/** Filtra por tipo e status. "Todos" desativa o filtro. */
export function filterTransactions(
  transactions,
  { tipo = "Todos", status = "Todos" } = {},
) {
  return transactions.filter(
    (t) =>
      (tipo === "Todos" || t.tipo === tipo) &&
      (status === "Todos" || t.status === status),
  );
}

/** Soma das receitas vinculadas a um cliente. */
export function calcClientRevenue(transactions, clientId) {
  return transactions
    .filter(
      (t) => String(t.clienteId) === String(clientId) && t.tipo === "Receita",
    )
    .reduce((acc, t) => acc + parseFloat(t.valor), 0);
}

/**
 * Resumo de um período (últimos `days` dias até `today`):
 * totais de receita/despesa, saldo e agrupamento mensal para o gráfico.
 */
export function summarizePeriod(transactions, days, today = new Date()) {
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() - days);

  let receita = 0;
  let despesa = 0;
  const grouped = {};

  transactions.forEach((t) => {
    const date = parseDate(t.data);
    if (date < cutoff || date > today) return;

    const val = parseFloat(t.valor);
    const key = t.data.substring(0, 7);
    if (!grouped[key]) {
      grouped[key] = { key, label: formatDateBR(key), rec: 0, desp: 0 };
    }

    if (t.tipo === "Receita") {
      receita += val;
      grouped[key].rec += val;
    }
    if (t.tipo === "Despesa") {
      despesa += val;
      grouped[key].desp += val;
    }
  });

  const months = Object.keys(grouped)
    .sort()
    .map((k) => grouped[k]);

  return { receita, despesa, saldo: receita - despesa, months };
}

/** Despesas pendentes ou atrasadas viram notificações. */
export function buildNotifications(transactions) {
  return transactions
    .filter(
      (t) =>
        t.tipo === "Despesa" &&
        (t.status === "Pendente" || t.status === "Atrasado"),
    )
    .map((t) => ({
      title: `Despesa ${t.status}`,
      desc: t.desc,
      valor: t.valor,
      type: t.status === "Atrasado" ? "danger" : "warning",
    }));
}

function isSameMonth(date, month, year) {
  return date.getUTCMonth() === month && date.getUTCFullYear() === year;
}

/**
 * Indicadores usados no dashboard e no painel "Inteligência NexaFlow".
 * - variação da receita do mês atual vs. mês anterior
 * - despesas atrasadas e pendentes vencendo nos próximos 7 dias
 * - clientes em negociação
 */
export function computeInsights(transactions, clients, today = new Date()) {
  const month = today.getMonth();
  const year = today.getFullYear();
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;

  let receita = 0;
  let despesa = 0;
  let receitaMesAtual = 0;
  let receitaMesAnterior = 0;
  let contasAtrasadas = 0;
  let contasPendentes = 0;

  transactions.forEach((t) => {
    const val = parseFloat(t.valor);
    const date = parseDate(t.data);

    if (t.tipo === "Receita") {
      receita += val;
      if (isSameMonth(date, month, year)) receitaMesAtual += val;
      else if (isSameMonth(date, prevMonth, prevYear))
        receitaMesAnterior += val;
    }

    if (t.tipo === "Despesa") {
      despesa += val;
      const diffDays = Math.ceil((date.getTime() - today.getTime()) / DAY_MS);
      if (t.status === "Atrasado") contasAtrasadas++;
      else if (t.status === "Pendente" && diffDays >= -1 && diffDays <= 7) {
        contasPendentes++;
      }
    }
  });

  let crescimento = null; // null = sem base de comparação
  if (receitaMesAnterior > 0) {
    crescimento =
      ((receitaMesAtual - receitaMesAnterior) / receitaMesAnterior) * 100;
  }

  return {
    receita,
    despesa,
    totalClientes: clients.length,
    receitaMesAtual,
    receitaMesAnterior,
    crescimento,
    contasAtrasadas,
    contasPendentes,
    clientesNegociacao: clients.filter((c) => c.status === "Em Negociação")
      .length,
  };
}
