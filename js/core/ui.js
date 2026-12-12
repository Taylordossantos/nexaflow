/* --- UI STATES E HELPERS --- */
export const UI = {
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

// Listeners globais (fechar dropdowns/modais, atalho "/")
export function initGlobalListeners() {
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
}
