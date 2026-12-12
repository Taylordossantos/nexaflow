/* --- 1. STORAGE (Dados Locais Mocks) --- */
const Storage = {
  seedDataIfEmpty: function () {
    if (!localStorage.getItem("nexa_clients")) {
      localStorage.setItem(
        "nexa_clients",
        JSON.stringify([
          {
            id: 1,
            nome: "TechCorp Ltda",
            email: "ola@techcorp.com",
            tel: "(11) 99999-9999",
            status: "Ativo",
          },
          {
            id: 2,
            nome: "Agência XYZ",
            email: "contato@xyz.com",
            tel: "(21) 88888-8888",
            status: "Em Negociação",
          },
          {
            id: 3,
            nome: "Construtora Horizonte",
            email: "compras@horizonte.eng",
            tel: "(41) 3456-7890",
            status: "Inativo",
          },
          {
            id: 4,
            nome: "Logística Brasil SA",
            email: "diretoria@logbr.com",
            tel: "(21) 99999-8888",
            status: "Ativo",
          },
        ]),
      );
    }
    if (!localStorage.getItem("nexa_finances")) {
      localStorage.setItem(
        "nexa_finances",
        JSON.stringify([
          {
            id: 1,
            data: "2026-01-10",
            desc: "Consultoria Inicial",
            clienteId: "1",
            tipo: "Receita",
            valor: 8500,
            status: "Pago",
          },
          {
            id: 2,
            data: "2026-02-26",
            desc: "Licença Software",
            clienteId: "1",
            tipo: "Receita",
            valor: 4500,
            status: "Pago",
          },
          {
            id: 3,
            data: "2026-02-20",
            desc: "Marketing Ads",
            clienteId: "",
            tipo: "Despesa",
            valor: 1200,
            status: "Atrasado",
          },
          {
            id: 4,
            data: "2026-03-05",
            desc: "Aluguel Sala",
            clienteId: "",
            tipo: "Despesa",
            valor: 2500,
            status: "Pendente",
          },
          {
            id: 5,
            data: "2026-02-15",
            desc: "Site Institucional",
            clienteId: "2",
            tipo: "Receita",
            valor: 12000,
            status: "Pago",
          },
          {
            id: 6,
            data: "2026-02-28",
            desc: "Manutenção Servidor",
            clienteId: "4",
            tipo: "Receita",
            valor: 850,
            status: "Pendente",
          },
        ]),
      );
    }
  },
  get: function (key) {
    return JSON.parse(localStorage.getItem(key)) || [];
  },
  save: function (key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  add: function (key, item) {
    const data = this.get(key);
    item.id = Date.now();
    data.push(item);
    this.save(key, data);
  },
  update: function (key, id, updatedItem) {
    let data = this.get(key);
    data = data.map((item) =>
      item.id == id ? { ...item, ...updatedItem, id: item.id } : item,
    );
    this.save(key, data);
  },
  delete: function (key, id) {
    let data = this.get(key);
    data = data.filter((item) => item.id != id);
    this.save(key, data);
  },
};

/* --- 2. UI STATES E HELPERS --- */
const UI = {
  toggleDropdown: function (id) {
    const el = document.getElementById(id);
    const isActive = el.classList.contains("active");
    document
      .querySelectorAll(".dropdown")
      .forEach((d) => d.classList.remove("active"));
    if (!isActive) el.classList.add("active");
  },
  openModal: function (id) {
    document.getElementById(id).classList.add("active");
    setTimeout(() => {
      const firstInput = document.querySelector(
        `#${id} input:not([type="hidden"])`,
      );
      if (firstInput) firstInput.focus();
    }, 100);
  },
  closeModal: function (id) {
    document.getElementById(id).classList.remove("active");
    const form = document.querySelector(`#${id} form`);
    if (form) {
      form.reset();
      form.querySelector('input[type="hidden"]').value = "";
    }
  },
  confirm: function (title, text, onConfirmCallback) {
    document.getElementById("confirm-title").innerText = title;
    document.getElementById("confirm-text").innerText = text;
    const btn = document.getElementById("confirm-btn");

    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener("click", () => {
      onConfirmCallback();
      UI.closeModal("modal-confirm");
    });
    UI.openModal("modal-confirm");
  },
  showToast: function (type, message) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    let icon =
      type === "success"
        ? '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>'
        : type === "error"
          ? '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/></svg>'
          : '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>';

    toast.innerHTML = `${icon} <span style="flex:1">${message}</span> <button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
    container.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 400);
      }
    }, 3500);
  },
  showSkeleton: function (tbodyId, colCount) {
    const tbody = document.getElementById(tbodyId);
    let html = "";
    for (let i = 0; i < 3; i++) {
      html += `<tr class="skeleton">`;
      for (let j = 0; j < colCount; j++) html += `<td>Loading...</td>`;
      html += `</tr>`;
    }
    tbody.innerHTML = html;
  },
  renderEmptyState: function (
    tbodyId,
    colCount,
    title,
    subtitle,
    ctaText,
    ctaAction,
  ) {
    const tbody = document.getElementById(tbodyId);
    let btnHtml = ctaAction
      ? `<button class="btn btn-outline" onclick="${ctaAction}">${ctaText}</button>`
      : "";
    tbody.innerHTML = `
              <tr><td colspan="${colCount}">
                  <div class="empty-state">
                      <svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>
                      <h4>${title}</h4>
                      <p class="text-muted" style="margin-bottom: ${ctaAction ? "1.5rem" : "0"}">${subtitle}</p>
                      ${btnHtml}
                  </div>
              </td></tr>
          `;
  },
  formatCurrency: function (value) {
    const currency = localStorage.getItem("nexa_currency") || "BRL";
    const locale = currency === "BRL" ? "pt-BR" : "en-US";
    return parseFloat(value).toLocaleString(locale, {
      style: "currency",
      currency: currency,
    });
  },
  toggleDarkMode: function () {
    const isDark = document.body.classList.toggle("dark-mode");
    localStorage.setItem("nexa_theme", isDark ? "dark" : "light");
    const themeText = document.getElementById("theme-text");
    if (themeText)
      themeText.innerText = isDark ? "Modo Claro" : "Modo Escuro";
  },
  initTheme: function () {
    if (localStorage.getItem("nexa_theme") === "dark") {
      document.body.classList.add("dark-mode");
      const themeText = document.getElementById("theme-text");
      if (themeText) themeText.innerText = "Modo Claro";
    }
  },
};

// Listeners Globais
document.addEventListener("click", (e) => {
  if (!e.target.closest(".dropdown"))
    document
      .querySelectorAll(".dropdown")
      .forEach((d) => d.classList.remove("active"));
  if (e.target.classList.contains("modal-overlay"))
    UI.closeModal(e.target.id);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document
      .querySelectorAll(".dropdown")
      .forEach((d) => d.classList.remove("active"));
    document
      .querySelectorAll(".modal-overlay")
      .forEach((m) => UI.closeModal(m.id));
  }
  if (e.key === "/") {
    const searchInput = document.querySelector(".header-search input");
    if (searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  }
});

/* --- 3. MÓDULO FINANCEIRO (CRUD Real) --- */
const Finance = {
  populateClientsSelect: function (selectedId = "") {
    const clients = Storage.get("nexa_clients");
    const select = document.getElementById("trans-cliente");
    let options = '<option value="">Sem vínculo</option>';
    clients.forEach((c) => {
      options += `<option value="${c.id}" ${c.id == selectedId ? "selected" : ""}>${c.nome}</option>`;
    });
    select.innerHTML = options;
  },
  renderTable: function () {
    UI.showSkeleton("finance-tbody", 7);
    setTimeout(() => {
      const data = Storage.get("nexa_finances");
      const clients = Storage.get("nexa_clients");
      data.sort((a, b) => new Date(b.data) - new Date(a.data));

      const fType = document.getElementById("fin-filter-type").value;
      const fStatus = document.getElementById("fin-filter-status").value;

      const filtered = data.filter(
        (d) =>
          (fType === "Todos" || d.tipo === fType) &&
          (fStatus === "Todos" || d.status === fStatus),
      );

      if (filtered.length === 0) {
        UI.renderEmptyState(
          "finance-tbody",
          7,
          "Nenhuma transação",
          "Não encontramos resultados para estes filtros.",
          "+ Adicionar Transação",
          "Finance.openCreate()",
        );
        return;
      }

      const getClientName = (id) => {
        if (!id) return "Sem vínculo";
        const c = clients.find((c) => c.id == id);
        return c ? c.nome : "Sem vínculo";
      };

      const tbody = document.getElementById("finance-tbody");
      tbody.innerHTML = "";
      filtered.forEach((item) => {
        const bClass =
          item.status === "Pago"
            ? "badge-success"
            : item.status === "Atrasado"
              ? "badge-danger"
              : "badge-warning";
        const tColor =
          item.tipo === "Receita" ? "var(--secondary)" : "var(--danger)";
        const dStr = item.data.split("-").reverse().join("/");

        tbody.innerHTML += `<tr>
                      <td>${dStr}</td>
                      <td style="font-weight:600; color:var(--text-main)">${item.desc}</td>
                      <td><span style="font-size:0.8rem; color:var(--text-muted)">${getClientName(item.clienteId)}</span></td>
                      <td style="color:${tColor}; font-weight:600">${item.tipo}</td>
                      <td style="font-weight:600;">${UI.formatCurrency(item.valor)}</td>
                      <td><span class="badge ${bClass}">${item.status}</span></td>
                      <td class="actions-cell">
                          <button class="icon-btn" title="Editar" onclick="Finance.openEdit(${item.id})"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></button>
                          <button class="icon-btn" style="color:var(--danger)" title="Excluir" onclick="Finance.delete(${item.id})"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>
                      </td>
                  </tr>`;
      });
    }, 300);
  },
  openCreate: function () {
    document.getElementById("form-transacao").reset();
    document.getElementById("trans-id").value = "";
    this.populateClientsSelect();
    document.getElementById("trans-modal-title").innerText =
      "Nova Transação";
    document.getElementById("btn-save-trans").innerText = "Salvar";
    UI.openModal("modal-transacao");
  },
  openEdit: function (id) {
    const item = Storage.get("nexa_finances").find((i) => i.id == id);
    if (!item) return;
    document.getElementById("trans-id").value = item.id;
    document.getElementById("trans-desc").value = item.desc;
    this.populateClientsSelect(item.clienteId);
    document.getElementById("trans-tipo").value = item.tipo;
    document.getElementById("trans-valor").value = item.valor;
    document.getElementById("trans-data").value = item.data;
    document.getElementById("trans-status").value = item.status;

    document.getElementById("trans-modal-title").innerText =
      "Editar Transação";
    document.getElementById("btn-save-trans").innerText = "Atualizar";
    UI.openModal("modal-transacao");
  },
  delete: function (id) {
    UI.confirm(
      "Excluir Transação",
      "Tem certeza que deseja apagar este registro? Esta ação atualizará a receita do cliente vinculado.",
      () => {
        Storage.delete("nexa_finances", id);
        UI.showToast("success", "Transação removida com sucesso.");
        this.renderTable();
        App.refreshData();
      },
    );
  },
  handleSave: function (e) {
    e.preventDefault();
    const btn = document.getElementById("btn-save-trans");
    btn.disabled = true;
    btn.innerText = "Salvando...";

    const obj = Object.fromEntries(new FormData(e.target).entries());
    obj.valor = parseFloat(obj.valor);

    setTimeout(() => {
      if (obj.id) {
        Storage.update("nexa_finances", obj.id, obj);
        UI.showToast("success", "Transação atualizada!");
      } else {
        Storage.add("nexa_finances", obj);
        UI.showToast("success", "Transação adicionada!");
      }

      UI.closeModal("modal-transacao");
      this.renderTable();
      App.refreshData();
      btn.disabled = false;
    }, 400);
  },
};

/* --- 4. MÓDULO CLIENTES (CRUD Real) --- */
const Clients = {
  renderTable: function () {
    UI.showSkeleton("clients-tbody", 6);
    setTimeout(() => {
      const data = Storage.get("nexa_clients");
      const finances = Storage.get("nexa_finances");
      const search = document
        .getElementById("cli-search")
        .value.toLowerCase();
      const fStatus = document.getElementById("cli-filter-status").value;

      const filtered = data.filter(
        (d) =>
          (d.nome.toLowerCase().includes(search) ||
            d.email.toLowerCase().includes(search)) &&
          (fStatus === "Todos" || d.status === fStatus),
      );

      if (filtered.length === 0) {
        UI.renderEmptyState(
          "clients-tbody",
          6,
          "Nenhum cliente",
          "A busca não retornou resultados.",
          "+ Novo Cliente",
          "Clients.openCreate()",
        );
        return;
      }

      const calcReceita = (clientId) => {
        return finances
          .filter((f) => f.clienteId == clientId && f.tipo === "Receita")
          .reduce((acc, curr) => acc + parseFloat(curr.valor), 0);
      };

      const tbody = document.getElementById("clients-tbody");
      tbody.innerHTML = "";
      filtered.forEach((item) => {
        const bClass =
          item.status === "Ativo"
            ? "badge-success"
            : item.status === "Inativo"
              ? "badge-danger"
              : item.status === "Em Negociação"
                ? "badge-primary"
                : "badge-neutral";
        const receitaGerada = calcReceita(item.id);

        tbody.innerHTML += `<tr>
                      <td style="font-weight:600; color:var(--text-main)">${item.nome}</td>
                      <td>${item.email}</td><td>${item.tel || "-"}</td>
                      <td style="font-weight:600">${UI.formatCurrency(receitaGerada)}</td>
                      <td><span class="badge ${bClass}">${item.status}</span></td>
                      <td class="actions-cell">
                          <button class="icon-btn" title="Editar" onclick="Clients.openEdit(${item.id})"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></button>
                          <button class="icon-btn" style="color:var(--danger)" title="Excluir" onclick="Clients.delete(${item.id})"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>
                      </td>
                  </tr>`;
      });
    }, 300);
  },
  openCreate: function () {
    document.getElementById("form-cliente").reset();
    document.getElementById("cli-id").value = "";
    document.getElementById("cli-modal-title").innerText = "Novo Cliente";
    document.getElementById("btn-save-cli").innerText = "Salvar";
    UI.openModal("modal-cliente");
  },
  openEdit: function (id) {
    const item = Storage.get("nexa_clients").find((i) => i.id == id);
    if (!item) return;
    document.getElementById("cli-id").value = item.id;
    document.getElementById("cli-nome").value = item.nome;
    document.getElementById("cli-email").value = item.email;
    document.getElementById("cli-tel").value = item.tel;
    document.getElementById("cli-status").value = item.status;

    document.getElementById("cli-modal-title").innerText =
      "Editar Cliente";
    document.getElementById("btn-save-cli").innerText = "Atualizar";
    UI.openModal("modal-cliente");
  },
  delete: function (id) {
    UI.confirm(
      "Excluir Cliente",
      "Tem certeza que deseja apagar este cliente? As transações vinculadas perderão o nome do cliente associado.",
      () => {
        Storage.delete("nexa_clients", id);
        UI.showToast("success", "Cliente apagado com sucesso.");
        this.renderTable();
        App.refreshData();
      },
    );
  },
  handleSave: function (e) {
    e.preventDefault();
    const btn = document.getElementById("btn-save-cli");
    btn.disabled = true;
    btn.innerText = "Salvando...";

    const obj = Object.fromEntries(new FormData(e.target).entries());

    setTimeout(() => {
      if (obj.id) {
        Storage.update("nexa_clients", obj.id, obj);
        UI.showToast("success", "Cliente atualizado!");
      } else {
        Storage.add("nexa_clients", obj);
        UI.showToast("success", "Cliente adicionado!");
      }

      UI.closeModal("modal-cliente");
      this.renderTable();
      App.refreshData();
      btn.disabled = false;
    }, 400);
  },
};

/* --- 5. MÓDULO RELATÓRIOS (Gráfico CSS Puro) --- */
const Reports = {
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

/* --- 6. MÓDULO CONFIGURAÇÕES --- */
const Settings = {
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
    App.refreshData();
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
        App.refreshData();
      },
    );
  },
};

/* --- 7. APP CORE & INSIGHTS --- */
const App = {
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
    const fData = Storage.get("nexa_finances");
    const today = new Date();

    let notifications = [];

    fData.forEach((f) => {
      if (
        f.tipo === "Despesa" &&
        (f.status === "Pendente" || f.status === "Atrasado")
      ) {
        notifications.push({
          title: `Despesa ${f.status}`,
          desc: `${f.desc} - ${UI.formatCurrency(f.valor)}`,
          type: f.status === "Atrasado" ? "danger" : "warning",
        });
      }
    });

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
                              <span style="font-size: 0.75rem;">${n.desc}</span>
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
    const fData = Storage.get("nexa_finances");
    const cData = Storage.get("nexa_clients");

    let receita = 0,
      despesa = 0;
    let contasAtrasadas = 0,
      contasPendentes = 0;
    let receitaMesAtual = 0,
      receitaMesAnterior = 0;

    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    fData.forEach((f) => {
      const val = parseFloat(f.valor);
      const itemDate = new Date(f.data + "T12:00:00Z");

      if (f.tipo === "Receita") {
        receita += val;

        if (
          itemDate.getMonth() === currentMonth &&
          itemDate.getFullYear() === currentYear
        ) {
          receitaMesAtual += val;
        } else if (
          (currentMonth === 0 &&
            itemDate.getMonth() === 11 &&
            itemDate.getFullYear() === currentYear - 1) ||
          (itemDate.getMonth() === currentMonth - 1 &&
            itemDate.getFullYear() === currentYear)
        ) {
          receitaMesAnterior += val;
        }
      }
      if (f.tipo === "Despesa") {
        despesa += val;

        const diffTime = itemDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (f.status === "Atrasado") {
          contasAtrasadas++;
        } else if (
          f.status === "Pendente" &&
          diffDays >= -1 &&
          diffDays <= 7
        ) {
          contasPendentes++;
        }
      }
    });

    let clientesNegociacao = cData.filter(
      (c) => c.status === "Em Negociação",
    ).length;

    document.getElementById("kpi-revenue").innerText =
      UI.formatCurrency(receita);
    document.getElementById("kpi-expenses").innerText =
      UI.formatCurrency(despesa);
    document.getElementById("kpi-clients").innerText = cData.length;

    let growthHtml = "";
    if (receitaMesAnterior > 0) {
      const varPerc =
        ((receitaMesAtual - receitaMesAnterior) / receitaMesAnterior) *
        100;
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

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
