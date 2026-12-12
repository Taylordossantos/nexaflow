import { Storage } from "../core/storage.js";
import { UI } from "../core/ui.js";

/* --- MÓDULO RELATÓRIOS (Gráfico CSS Puro) --- */
export const Reports = {
  render: function () {
    const container = document.getElementById("chart-container");
    container.innerHTML = `<div class="skeleton" style="height: 250px; width: 100%;"></div>`;

    setTimeout(() => {
      const days = parseInt(
        document.getElementById("rep-filter-period").value,
      );
      const data = Storage.get("nexa_finances");

      const today = new Date();
      const cutoff = new Date(today);
      cutoff.setDate(cutoff.getDate() - days);

      let recTotal = 0,
        despTotal = 0;
      const grouped = {};

      data.forEach((item) => {
        const itemDate = new Date(item.data + "T12:00:00Z");
        if (itemDate >= cutoff && itemDate <= today) {
          const val = parseFloat(item.valor);
          if (item.tipo === "Receita") recTotal += val;
          if (item.tipo === "Despesa") despTotal += val;

          const monthKey = item.data.substring(0, 7);
          if (!grouped[monthKey])
            grouped[monthKey] = {
              rec: 0,
              desp: 0,
              label: monthKey.split("-").reverse().join("/"),
            };
          if (item.tipo === "Receita") grouped[monthKey].rec += val;
          if (item.tipo === "Despesa") grouped[monthKey].desp += val;
        }
      });

      document.getElementById("rep-receita").innerText =
        UI.formatCurrency(recTotal);
      document.getElementById("rep-despesa").innerText =
        UI.formatCurrency(despTotal);
      document.getElementById("rep-saldo").innerText = UI.formatCurrency(
        recTotal - despTotal,
      );
      document.getElementById("rep-saldo").className =
        `kpi-value ${recTotal - despTotal >= 0 ? "text-success" : "text-danger"}`;

      const keys = Object.keys(grouped).sort();
      if (keys.length === 0) {
        container.innerHTML = `<div class="empty-state" style="border:none; padding:2rem 0;"><svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg><p class="text-muted">Sem dados financeiros para o período.</p></div>`;
        return;
      }

      let maxVal = 0;
      keys.forEach((k) => {
        maxVal = Math.max(maxVal, grouped[k].rec, grouped[k].desp);
      });
      if (maxVal === 0) maxVal = 1;

      let chartHTML = `<div class="chart-wrapper">`;
      keys.forEach((k) => {
        const recH = (grouped[k].rec / maxVal) * 100;
        const despH = (grouped[k].desp / maxVal) * 100;
        chartHTML += `
                      <div class="chart-col">
                          <div class="chart-bar-group">
                              <div class="chart-bar receita" style="height: ${recH}%;" title="Receita: ${UI.formatCurrency(grouped[k].rec)}"></div>
                              <div class="chart-bar despesa" style="height: ${despH}%;" title="Despesa: ${UI.formatCurrency(grouped[k].desp)}"></div>
                          </div>
                          <div class="chart-label">${grouped[k].label}</div>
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
