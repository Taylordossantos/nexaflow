import { Storage } from "../core/storage.js";
import { UI } from "../core/ui.js";
import { emitDataChanged } from "../core/events.js";

/* --- MÓDULO CLIENTES (CRUD Real) --- */
export const Clients = {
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
        Storage.update("nexa_clients", obj.id, obj);
        UI.showToast("success", "Cliente atualizado!");
      } else {
        Storage.add("nexa_clients", obj);
        UI.showToast("success", "Cliente adicionado!");
      }

      UI.closeModal("modal-cliente");
      this.renderTable();
      emitDataChanged();
      btn.disabled = false;
    }, 400);
  },
};
