/** Dados de demonstração carregados no primeiro acesso. */

export const SEED_CLIENTS = [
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
];

export const SEED_FINANCES = [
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
];
