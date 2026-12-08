# EasySched — Gestão Integrada de Cronogramas e Lembretes

Aplicação web full-stack para organização de rotina, agendamento de atividades, configuração de lembretes e acompanhamento de métricas de produtividade por categoria e status.

Na **Etapa 08**, o front-end foi reestruturado em **React (com Vite)**, consolidando a jornada completa de CRUD (`consultar → visualizar → criar → editar → excluir`) integrada à API REST e ao banco de dados relacional SQLite implementados nas etapas anteriores.

---

## Tecnologias Utilizadas

* **Front-end:** React 18, Vite, CSS3 e `Fetch API`.
* **Back-end:** Node.js, Express e CORS.
* **Banco de Dados:** SQLite (`sqlite3` + interface assíncrona `sqlite`).
* **Testes e Documentação:** REST Client (`docs/requisicoes.http`) e especificações técnicas em Markdown (`docs/`).

---

## Estrutura do Projeto

```text
EasySched/
├── client/                               # Aplicação Front-end em React + Vite
│   ├── index.html                        # HTML base da SPA
│   ├── package.json                      # Dependências e scripts do front-end
│   ├── vite.config.js                    # Configuração do Vite (porta 5500)
│   └── src/
│       ├── main.jsx                      # Ponto de entrada React
│       ├── index.css                     # Estilos globais da aplicação
│       ├── App.jsx                       # Gerenciamento de estado e jornada CRUD
│       ├── services/
│       │   └── api.js                    # Comunicação HTTP com a API REST
│       └── components/
│           ├── Header.jsx                # Cabeçalho e navegação entre abas
│           ├── FeedbackBanner.jsx        # Estados de carregamento, erro e sucesso
│           ├── StatusBadge.jsx           # Badges reutilizáveis de status e categoria
│           ├── ResumoCards.jsx           # Painel de métricas gerais
│           ├── AtividadeCard.jsx         # Card de atividade com ações CRUD
│           ├── AtividadeDetalhesModal.jsx# Modal de visualização detalhada (GET /:id)
│           ├── AtividadeForm.jsx         # Formulário controlado (criação e edição)
│           └── RelatorioView.jsx         # Relatórios por categoria e status
├── server/                               # Servidor API REST + Persistência SQLite
│   ├── database/
│   │   ├── schema.sql                    # Script DDL de criação das tabelas e seed
│   │   ├── connection.js                 # Gerenciamento da conexão SQLite
│   │   └── easysched.db                  # Banco local gerado em runtime (ignorado no Git)
│   ├── repositories/
│   │   ├── categoriaRepository.js        # Persistência de Categorias
│   │   └── atividadeRepository.js        # Persistência CRUD (com JOIN) de Atividades
│   ├── routes/
│   │   ├── categorias.js                 # Endpoints REST /api/categorias
│   │   └── atividades.js                 # Endpoints REST /api/atividades
│   ├── package.json                      # Dependências e scripts do servidor
│   └── server.js                         # Inicialização do Express e tratamento de erros
└── docs/
    ├── etapa-06.md                       # Documentação da Etapa 06 (API REST)
    ├── etapa-07.md                       # Documentação da Etapa 07 (Persistência SQLite)
    ├── etapa-08.md                       # Documentação da Etapa 08 (Front-end React)
    └── requisicoes.http                  # Coleção de requisições de teste (REST Client)
```

---

## Como Executar o Projeto Localmente

### Pré-requisitos
* **Node.js** (v18 ou superior) instalado.

### 1. Clonar o repositório
```bash
git clone [https://github.com/joaogabi21/EasySched.git](https://github.com/joaogabi21/EasySched.git)
cd EasySched
```

### 2. Iniciar o servidor Back-end e o Banco SQLite (Terminal 1)
```bash
cd server
npm install
npm start
```
A API iniciará em `http://localhost:3000/api/atividades` e criará automaticamente o banco `server/database/easysched.db`.

### 3. Iniciar a aplicação Front-end React (Terminal 2)
```bash
cd client
npm install
npm run dev
```
Acesse **`http://localhost:5500`** no navegador.

---

## Documentação das Etapas

* **Etapa 08 (Aplicação com Framework Front-End):** [`docs/etapa-08.md`](docs/etapa-08.md)
* **Etapa 07 (Persistência e Modelo Relacional):** [`docs/etapa-07.md`](docs/etapa-07.md)
* **Etapa 06 (API REST):** [`docs/etapa-06.md`](docs/etapa-06.md)
* **Coleção de Testes HTTP:** [`docs/requisicoes.http`](docs/requisicoes.http)