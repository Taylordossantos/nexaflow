import { App } from "./app.js";
import { UI, initGlobalListeners } from "./core/ui.js";
import { onDataChanged } from "./core/events.js";
import { Finance } from "./modules/finance.js";
import { Clients } from "./modules/clients.js";
import { Reports } from "./modules/reports.js";
import { Settings } from "./modules/settings.js";

// Temporário: os handlers inline do HTML (onclick="App...") ainda
// dependem de objetos globais. Será removido na migração para data-action.
Object.assign(window, { App, UI, Finance, Clients, Reports, Settings });

initGlobalListeners();
onDataChanged(() => App.refreshData());

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
