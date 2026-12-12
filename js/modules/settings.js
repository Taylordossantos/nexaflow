import { Storage } from "../core/storage.js";
import { UI } from "../core/ui.js";
import { emitDataChanged } from "../core/events.js";

/* --- MÓDULO CONFIGURAÇÕES --- */
export const Settings = {
  init: function () {
    const isDark = document.body.classList.contains("dark-mode");
    const toggle = document.getElementById("settings-theme-toggle");
    if (toggle && isDark) toggle.classList.add("active");

    const curr = localStorage.getItem("nexa_currency") || "BRL";
    const select = document.getElementById("settings-currency");
    if (select) select.value = curr;
  },
  toggleTheme: function () {
    UI.toggleDarkMode();
    const toggle = document.getElementById("settings-theme-toggle");
    if (toggle) toggle.classList.toggle("active");
  },
  changeCurrency: function (val) {
    localStorage.setItem("nexa_currency", val);
    UI.showToast("success", "Moeda atualizada. Painel re-renderizado.");
    emitDataChanged();
  },
  resetData: function () {
    UI.confirm(
      "DANGER ZONE",
      "Isto apagará TODAS as suas edições e retornará os dados ao padrão inicial (demo). Tem certeza?",
      () => {
        localStorage.removeItem("nexa_finances");
        localStorage.removeItem("nexa_clients");
        Storage.seedDataIfEmpty();
        UI.showToast(
          "info",
          "O sistema foi restaurado para os dados iniciais.",
        );
        emitDataChanged();
      },
    );
  },
};
