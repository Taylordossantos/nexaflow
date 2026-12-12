import { escapeHtml } from "../domain/format.js";
import { Storage, KEYS } from "../core/storage.js";
import { calcClientRevenue } from "../domain/finance.js";
import { filterClients, clientStatusBadge } from "../domain/clients.js";
import { UI } from "../core/ui.js";
import { emitDataChanged } from "../core/events.js";

/* --- MÓDULO CLIENTES (CRUD Real) --- */
export const Clients = {
  renderTable: function () {
    UI.showSkeleton("clients-tbody", 6);
    setTimeout(() => {
      const finances = Storage.get(KEYS.finances);
      const filtered = filterClients(Storage.get(KEYS.clients), {
        search: document.getElementById("cli-search").value,
        status: document.getElementById("cli-filter-status").value,
      });

      if (filtered.length === 0) {
        UI.renderEmptyState(
          "clients-tbody",
          6,
          "Nenhum cliente",
          "A busca não retornou resultados.",
          "+ Novo Cliente",
          "client-create",
        );
        return;
      }

      const tbody = document.getElementById("clients-tbody");
      tbody.innerHTML = "";
      filtered.forEach((item) => {
        const bClass = clientStatusBadge(item.status);
        const receitaGerada = calcClientRevenue(finances, item.id);

        tbody.innerHTML += `<tr>
                      <td style="font-weight:600; color:var(--text-main)">${escapeHtml(item.nome)}</td>
                      <td>${escapeHtml(item.email)}</td><td>${escapeHtml(item.tel || "-")}</td>
                      <td style="font-weight:600">${UI.formatCurrency(receitaGerada)}</td>
                      <td><span class="badge ${bClass}">${escapeHtml(item.status)}</span></td>
                      <td class="actions-cell">
                          <button class="icon-btn" title="Editar" data-action="client-edit" data-id="${item.id}"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></button>
                          <button class="icon-btn" style="color:var(--danger)" title="Excluir" data-action="client-delete" data-id="${item.id}"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>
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
    const item = Storage.get(KEYS.clients).find(
      (i) => String(i.id) === String(id),
    );
    if (!item) return;
    document.getElementById("cli-id").value = item.id;
    document.getElementById("cli-nome").value = item.nome;
    document.getElementById("cli-email").value = item.email;
    document.getElementById("cli-tel").value = item.tel;
    document.getElementById("cli-status").value = item.status;

    document.getElementById("cli-modal-title").innerText = "Editar Cliente";
    document.getElementById("btn-save-cli").innerText = "Atualizar";
    UI.openModal("modal-cliente");
  },
  delete: function (id) {
    UI.confirm(
      "Excluir Cliente",
      "Tem certeza que deseja apagar este cliente? As transações vinculadas perderão o nome do cliente associado.",
      () => {
        Storage.delete(KEYS.clients, id);
        UI.showToast("success", "Cliente apagado com sucesso.");
        this.renderTable();
        emitDataChanged();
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
        Storage.update(KEYS.clients, obj.id, obj);
        UI.showToast("success", "Cliente atualizado!");
      } else {
        Storage.add(KEYS.clients, obj);
        UI.showToast("success", "Cliente adicionado!");
      }

      UI.closeModal("modal-cliente");
      this.renderTable();
      emitDataChanged();
      btn.disabled = false;
    }, 400);
  },
};
