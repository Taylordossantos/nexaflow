import { escapeHtml } from "../domain/format.js";
import { Storage, KEYS } from "../core/storage.js";
import {
  filterTransactions,
  sortByDateDesc,
  formatDateBR,
} from "../domain/finance.js";
import { UI } from "../core/ui.js";
import { emitDataChanged } from "../core/events.js";

/* --- MÓDULO FINANCEIRO (CRUD Real) --- */
export const Finance = {
  populateClientsSelect: function (selectedId = "") {
    const clients = Storage.get(KEYS.clients);
    const select = document.getElementById("trans-cliente");
    let options = '<option value="">Sem vínculo</option>';
    clients.forEach((c) => {
      options += `<option value="${c.id}" ${String(c.id) === String(selectedId) ? "selected" : ""}>${escapeHtml(c.nome)}</option>`;
    });
    select.innerHTML = options;
  },
  renderTable: function () {
    UI.showSkeleton("finance-tbody", 7);
    setTimeout(() => {
      const clients = Storage.get(KEYS.clients);
      const filtered = filterTransactions(
        sortByDateDesc(Storage.get(KEYS.finances)),
        {
          tipo: document.getElementById("fin-filter-type").value,
          status: document.getElementById("fin-filter-status").value,
        },
      );

      if (filtered.length === 0) {
        UI.renderEmptyState(
          "finance-tbody",
          7,
          "Nenhuma transação",
          "Não encontramos resultados para estes filtros.",
          "+ Adicionar Transação",
          "finance-create",
        );
        return;
      }

      const getClientName = (id) => {
        if (!id) return "Sem vínculo";
        const c = clients.find((c) => String(c.id) === String(id));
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
        const dStr = formatDateBR(item.data);

        tbody.innerHTML += `<tr>
                      <td>${dStr}</td>
                      <td style="font-weight:600; color:var(--text-main)">${escapeHtml(item.desc)}</td>
                      <td><span style="font-size:0.8rem; color:var(--text-muted)">${escapeHtml(getClientName(item.clienteId))}</span></td>
                      <td style="color:${tColor}; font-weight:600">${escapeHtml(item.tipo)}</td>
                      <td style="font-weight:600;">${UI.formatCurrency(item.valor)}</td>
                      <td><span class="badge ${bClass}">${escapeHtml(item.status)}</span></td>
                      <td class="actions-cell">
                          <button class="icon-btn" title="Editar" data-action="finance-edit" data-id="${item.id}"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></button>
                          <button class="icon-btn" style="color:var(--danger)" title="Excluir" data-action="finance-delete" data-id="${item.id}"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>
                      </td>
                  </tr>`;
      });
    }, 300);
  },
  openCreate: function () {
    document.getElementById("form-transacao").reset();
    document.getElementById("trans-id").value = "";
    this.populateClientsSelect();
    document.getElementById("trans-modal-title").innerText = "Nova Transação";
    document.getElementById("btn-save-trans").innerText = "Salvar";
    UI.openModal("modal-transacao");
  },
  openEdit: function (id) {
    const item = Storage.get(KEYS.finances).find(
      (i) => String(i.id) === String(id),
    );
    if (!item) return;
    document.getElementById("trans-id").value = item.id;
    document.getElementById("trans-desc").value = item.desc;
    this.populateClientsSelect(item.clienteId);
    document.getElementById("trans-tipo").value = item.tipo;
    document.getElementById("trans-valor").value = item.valor;
    document.getElementById("trans-data").value = item.data;
    document.getElementById("trans-status").value = item.status;

    document.getElementById("trans-modal-title").innerText = "Editar Transação";
    document.getElementById("btn-save-trans").innerText = "Atualizar";
    UI.openModal("modal-transacao");
  },
  delete: function (id) {
    UI.confirm(
      "Excluir Transação",
      "Tem certeza que deseja apagar este registro? Esta ação atualizará a receita do cliente vinculado.",
      () => {
        Storage.delete(KEYS.finances, id);
        UI.showToast("success", "Transação removida com sucesso.");
        this.renderTable();
        emitDataChanged();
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
        Storage.update(KEYS.finances, obj.id, obj);
        UI.showToast("success", "Transação atualizada!");
      } else {
        Storage.add(KEYS.finances, obj);
        UI.showToast("success", "Transação adicionada!");
      }

      UI.closeModal("modal-transacao");
      this.renderTable();
      emitDataChanged();
      btn.disabled = false;
    }, 400);
  },
};
