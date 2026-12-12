/* --- STORAGE (Dados Locais Mocks) --- */
export const Storage = {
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
