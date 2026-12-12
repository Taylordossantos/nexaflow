import { App } from "./app.js";
import { UI, initGlobalListeners } from "./core/ui.js";
import { onDataChanged } from "./core/events.js";
import { Finance } from "./modules/finance.js";
import { Clients } from "./modules/clients.js";
import { Reports } from "./modules/reports.js";
import { Settings } from "./modules/settings.js";

/**
 * Ações disparadas por elementos com [data-action].
 * Um único listener no document atende a página inteira, inclusive
 * linhas de tabela criadas dinamicamente (delegação de eventos).
 */
const actions = {
  navigate: (el) => App.navigateTo(el.dataset.view),
  "switch-tab": (el) => App.switchTab(el.dataset.tab),
  "toggle-dropdown": (el) => UI.toggleDropdown(el.dataset.target),
  "close-modal": (el) => UI.closeModal(el.dataset.target),
  "toast-close": (el) => el.closest(".toast")?.remove(),
  "toggle-theme": () => Settings.toggleTheme(),
  "reset-data": () => Settings.resetData(),
  "finance-create": () => Finance.openCreate(),
  "finance-edit": (el) => Finance.openEdit(el.dataset.id),
  "finance-delete": (el) => Finance.delete(el.dataset.id),
  "client-create": () => Clients.openCreate(),
  "client-edit": (el) => Clients.openEdit(el.dataset.id),
  "client-delete": (el) => Clients.delete(el.dataset.id),
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  const action = el && actions[el.dataset.action];
  if (!action) return;
  if (el.tagName === "A") e.preventDefault();
  action(el, e);
});

/** Liga um evento a um elemento pelo id, se ele existir na página. */
function on(id, event, handler) {
  document.getElementById(id)?.addEventListener(event, handler);
}

function bindForms() {
  on("fin-filter-type", "change", () => Finance.renderTable());
  on("fin-filter-status", "change", () => Finance.renderTable());
  on("cli-search", "input", () => Clients.renderTable());
  on("cli-filter-status", "change", () => Clients.renderTable());
  on("rep-filter-period", "change", () => Reports.render());
  on("settings-currency", "change", (e) =>
    Settings.changeCurrency(e.target.value),
  );
  on("form-transacao", "submit", (e) => Finance.handleSave(e));
  on("form-cliente", "submit", (e) => Clients.handleSave(e));
}

initGlobalListeners();
onDataChanged(() => App.refreshData());

document.addEventListener("DOMContentLoaded", () => {
  bindForms();
  App.init();
});
