import { Storage, KEYS } from "./core/storage.js";
import { buildNotifications, computeInsights } from "./domain/finance.js";
import { escapeHtml } from "./domain/format.js";
import { UI } from "./core/ui.js";
import { Finance } from "./modules/finance.js";
import { Clients } from "./modules/clients.js";
import { Reports } from "./modules/reports.js";
import { Settings } from "./modules/settings.js";

/* --- APP CORE & INSIGHTS --- */
export const App = {
  currentTab: "dashboard",
  init: function () {
    UI.initTheme();
    Storage.seedDataIfEmpty();
    Settings.init();
  },
  navigateTo: function (viewId) {
    document.getElementById("view-landing").classList.add("hidden");
    document.getElementById("view-dashboard-app").classList.add("hidden");

    if (viewId === "dashboard") {
      document
        .getElementById("view-dashboard-app")
        .classList.remove("hidden");
      this.switchTab("dashboard");
    } else {
      document.getElementById("view-landing").classList.remove("hidden");
    }
    window.scrollTo(0, 0);
  },
  switchTab: function (tabId) {
    this.currentTab = tabId;
    document
      .querySelectorAll(".dashboard-container")
      .forEach((el) => el.classList.add("hidden"));
    document
      .querySelectorAll(".sidebar-nav .nav-item")
      .forEach((el) => el.classList.remove("active"));
    const activeNav = document.querySelector(
      `.sidebar-nav .nav-item[data-tab="${tabId}"]`,
    );
    if (activeNav) activeNav.classList.add("active");

    document.getElementById(`tab-${tabId}`).classList.remove("hidden");
    this.refreshData();
  },
  refreshData: function () {
    this.updateNotifications();
    this.generateInsights(); // Atualiza os Insights sempre que houver qualquer mudança

    if (this.currentTab === "finance") Finance.renderTable();
    if (this.currentTab === "clients") Clients.renderTable();
    if (this.currentTab === "reports") Reports.render();
  },
  updateNotifications: function () {
    const notifications = buildNotifications(Storage.get(KEYS.finances));

    const notifMenu = document.querySelector(
      "#notif-dropdown .dropdown-menu",
    );
    const notifBadge = document.querySelector(
      "#notif-dropdown .icon-badge",
    );

    if (notifMenu && notifBadge) {
      if (notifications.length > 0) {
        notifBadge.style.display = "block";
        let html = `<div class="dropdown-header">Notificações <span class="badge badge-primary">${notifications.length} Novas</span></div>`;
        notifications.slice(0, 5).forEach((n) => {
          const color =
            n.type === "danger" ? "var(--danger)" : "var(--warning)";
          html += `
                          <div class="dropdown-item" style="flex-direction: column; align-items: flex-start; gap:0.2rem; cursor:default;">
                              <span style="font-weight: 600; color: ${color};">${n.title}</span>
                              <span style="font-size: 0.75rem;">${escapeHtml(n.desc)} - ${UI.formatCurrency(n.valor)}</span>
                          </div>
                      `;
        });
        notifMenu.innerHTML = html;
      } else {
        notifBadge.style.display = "none";
        notifMenu.innerHTML = `<div class="dropdown-header">Notificações</div><div class="dropdown-item" style="cursor:default;">Nenhuma nova notificação.</div>`;
      }
    }
  },
  generateInsights: function () {
    const {
      receita,
      despesa,
      totalClientes,
      receitaMesAtual,
      crescimento,
      contasAtrasadas,
      contasPendentes,
      clientesNegociacao,
    } = computeInsights(Storage.get(KEYS.finances), Storage.get(KEYS.clients));

    document.getElementById("kpi-revenue").innerText =
      UI.formatCurrency(receita);
    document.getElementById("kpi-expenses").innerText =
      UI.formatCurrency(despesa);
    document.getElementById("kpi-clients").innerText = totalClientes;

    let growthHtml = "";
    if (crescimento !== null) {
      const varPerc = crescimento;
      if (varPerc > 0) {
        growthHtml = `<li><span class="badge badge-success">↑ +${varPerc.toFixed(1)}%</span> Crescimento de receita sobre o mês anterior.</li>`;
      } else if (varPerc < 0) {
        growthHtml = `<li><span class="badge badge-danger">↓ ${varPerc.toFixed(1)}%</span> Queda de receita em relação ao mês anterior.</li>`;
      } else {
        growthHtml = `<li><span class="badge badge-neutral">→ 0%</span> Receita estável em relação ao mês anterior.</li>`;
      }
    } else if (receitaMesAtual > 0) {
      growthHtml = `<li><span class="badge badge-success">↑ Nova Receita</span> Você já registrou receita este mês!</li>`;
    } else {
      growthHtml = `<li><span class="badge badge-neutral">Info</span> Nenhuma receita registrada recentemente.</li>`;
    }

    let billsHtml = "";
    if (contasAtrasadas > 0) {
      billsHtml = `<li><span class="badge badge-danger">Crítico</span> Você tem ${contasAtrasadas} despesa(s) atrasada(s).</li>`;
    } else if (contasPendentes > 0) {
      billsHtml = `<li><span class="badge badge-warning">Atenção</span> Você tem ${contasPendentes} conta(s) a pagar vencendo em breve.</li>`;
    } else {
      billsHtml = `<li><span class="badge badge-success">✓</span> Suas contas estão em dia para os próximos 7 dias.</li>`;
    }

    let crmHtml = "";
    if (clientesNegociacao > 0)
      crmHtml = `<li><span class="badge badge-primary">Oportunidade</span> Você tem ${clientesNegociacao} cliente(s) em negociação pendente.</li>`;
    else
      crmHtml = `<li><span class="badge badge-neutral">CRM</span> Nenhum cliente em negociação no momento.</li>`;

    const container = document.getElementById("insights-container");
    container.innerHTML = `
              <div class="insight-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg></div>
              <div class="insight-content">
                  <p style="font-size:0.75rem; text-transform:uppercase; font-weight:700; color:var(--text-muted); margin-bottom:0.25rem;">Inteligência NexaFlow</p>
                  <ul>${growthHtml}${billsHtml}${crmHtml}</ul>
              </div>`;
  },
};
