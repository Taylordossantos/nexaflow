import { Storage, KEYS } from "../core/storage.js";
import { summarizePeriod } from "../domain/finance.js";
import { UI } from "../core/ui.js";

/* --- MÓDULO RELATÓRIOS (Gráfico CSS Puro) --- */
export const Reports = {
  render: function () {
    const container = document.getElementById("chart-container");
    container.innerHTML = `<div class="skeleton" style="height: 250px; width: 100%;"></div>`;

    setTimeout(() => {
      const days = parseInt(
        document.getElementById("rep-filter-period").value,
        10,
      );
      const { receita, despesa, saldo, months } = summarizePeriod(
        Storage.get(KEYS.finances),
        days,
      );

      document.getElementById("rep-receita").innerText =
        UI.formatCurrency(receita);
      document.getElementById("rep-despesa").innerText =
        UI.formatCurrency(despesa);
      document.getElementById("rep-saldo").innerText = UI.formatCurrency(saldo);
      document.getElementById("rep-saldo").className =
        `kpi-value ${saldo >= 0 ? "text-success" : "text-danger"}`;

            if (months.length === 0) {
        container.innerHTML = `<div class="empty-state" style="border:none; padding:2rem 0;"><svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg><p class="text-muted">Sem dados financeiros para o período.</p></div>`;
        return;
      }

      const maxVal =
        Math.max(...months.flatMap((m) => [m.rec, m.desp])) || 1;

      let chartHTML = `<div class="chart-wrapper">`;
      months.forEach((m) => {
        const recH = (m.rec / maxVal) * 100;
        const despH = (m.desp / maxVal) * 100;
        chartHTML += `
                      <div class="chart-col">
                          <div class="chart-bar-group">
                              <div class="chart-bar receita" style="height: ${recH}%;" title="Receita: ${UI.formatCurrency(m.rec)}"></div>
                              <div class="chart-bar despesa" style="height: ${despH}%;" title="Despesa: ${UI.formatCurrency(m.desp)}"></div>
                          </div>
                          <div class="chart-label">${m.label}</div>
                      </div>
                  `;
      });
      chartHTML += `</div>
                  <div class="chart-legend">
                      <div class="chart-legend-item"><div class="chart-legend-color" style="background:var(--secondary)"></div> Receitas</div>
                      <div class="chart-legend-item"><div class="chart-legend-color" style="background:var(--danger)"></div> Despesas</div>
                  </div>`;

      container.innerHTML = chartHTML;
    }, 400);
  },
};
