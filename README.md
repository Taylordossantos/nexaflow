# NexaFlow

[![CI](https://github.com/Taylordossantos/nexaflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Taylordossantos/nexaflow/actions/workflows/ci.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-33_testes-6E9F18?logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

Sistema de gestão empresarial que integra **CRM, controle financeiro e relatórios**, feito em **JavaScript puro**, sem framework. O objetivo é simular a experiência de um produto SaaS real, com dados consistentes entre os módulos e uma arquitetura organizada e testável.

**[Ver demo ao vivo →](https://nexaflow-kappa.vercel.app/)**

![Dashboard do NexaFlow](docs/dashboard.png)

## Funcionalidades

- **Dashboard com insights automáticos**: variação da receita sobre o mês anterior, despesas atrasadas ou vencendo em 7 dias e clientes em negociação
- **CRM**: cadastro, edição e exclusão de clientes, com busca por nome/e-mail e filtro por status
- **Financeiro**: receitas e despesas vinculadas a clientes, com filtros por tipo e status
- **Receita por cliente** calculada automaticamente a partir das transações vinculadas
- **Relatórios** com gráfico de barras em CSS puro, filtrados pelos últimos 30 ou 90 dias
- **Notificações** de despesas pendentes e atrasadas
- **Dark mode** e **moeda (BRL/USD)** persistidos entre sessões
- Skeleton loading, empty states, toasts tipados, modais de confirmação e atalho `/` para busca

| Clientes                       | Dark mode                        |
| ------------------------------ | -------------------------------- |
| ![Clientes](docs/clientes.png) | ![Dark mode](docs/dark-mode.png) |

## Arquitetura

```
js/
├── main.js            # ponto de entrada: delegação de eventos e binds
├── app.js             # navegação, notificações e insights
├── core/
│   ├── storage.js     # persistência (localStorage) com backend injetável
│   ├── ui.js          # modais, toasts, skeleton, tema
│   └── events.js      # barramento de eventos entre módulos
├── domain/            # regras de negócio: funções puras, 100% testadas
│   ├── finance.js
│   ├── clients.js
│   └── format.js
├── modules/           # telas: leem o DOM, chamam o domínio e renderizam
│   ├── finance.js
│   ├── clients.js
│   ├── reports.js
│   └── settings.js
└── data/seed.js       # dados de demonstração
css/                   # estilos separados por responsabilidade
tests/                 # testes com Vitest
```

O fluxo de uma ação é sempre o mesmo:

```
clique em [data-action] → main.js → módulo de tela → domain (cálculo) → storage
                                                   ↓
                         App.refreshData() ← evento "nexa:data-changed"
```

## Decisões técnicas

**JavaScript puro em vez de React.** O projeto foi pensado para exercitar os fundamentos que os frameworks escondem: manipulação de DOM, delegação de eventos, módulos e gerenciamento de estado na mão.

**Regras de negócio separadas da interface.** Todo cálculo (receita por cliente, resumo do período, insights) fica em `js/domain/` como funções puras que recebem dados e devolvem resultados, sem tocar no DOM nem no `localStorage`. Por isso dá para testar tudo de forma isolada, e a interface fica responsável só por exibir.

**localStorage com backend injetável.** `createStorage(backend)` aceita qualquer objeto com `getItem`/`setItem`/`removeItem`. No navegador recebe o `localStorage`; nos testes, um fake em memória. Trocar por uma API REST no futuro mexe só nessa camada.

**Barramento de eventos.** Quando um módulo altera dados, ele emite `nexa:data-changed` em vez de chamar o `App` diretamente. Isso elimina a dependência circular entre os módulos e o núcleo.

**Delegação de eventos com `data-action`.** Um único listener no `document` atende a página inteira, inclusive as linhas de tabela criadas dinamicamente. Não há `onclick` inline nem objetos expostos em `window`.

**Segurança.** Todo texto digitado pelo usuário passa por `escapeHtml()` antes de ir para o `innerHTML`, evitando XSS (um cliente chamado `<img src=x onerror=...>` aparece como texto, não executa).

## Evolução do projeto

A primeira versão era um único `index.html` de 3.124 linhas, com HTML, CSS e JavaScript juntos. O histórico de commits deste repositório mostra a refatoração passo a passo:

1. Importação da versão original
2. CSS extraído em arquivos por responsabilidade
3. JavaScript dividido em ES Modules
4. Regras de negócio extraídas para funções puras
5. Correção de XSS
6. Handlers inline trocados por delegação de eventos
7. Vite, ESLint, Prettier, testes e CI

Cada etapa foi validada com um teste automatizado no navegador (Playwright), comparando o comportamento com o da versão original.

## Como rodar

Pré-requisito: Node.js 20 ou superior.

```bash
git clone https://github.com/Taylordossantos/nexaflow.git
cd nexaflow
npm install
npm run dev
```

| Comando            | O que faz                         |
| ------------------ | --------------------------------- |
| `npm run dev`      | servidor de desenvolvimento       |
| `npm test`         | roda os testes                    |
| `npm run coverage` | testes com relatório de cobertura |
| `npm run lint`     | ESLint                            |
| `npm run format`   | formata com Prettier              |
| `npm run build`    | build de produção em `dist/`      |

> Os dados ficam no `localStorage` do navegador. Para voltar aos dados de demonstração, use **Configurações → Restaurar Dados Demo**.

## Autor

**Taylor dos Santos**: [taylordossantos.com.br](https://taylordossantos.com.br) · [GitHub](https://github.com/Taylordossantos)

## Licença

[MIT](LICENSE)
