# Documentação Técnica — Etapa 08: Aplicação com Framework Front-End

**Projeto:** EasySched — Gestão Integrada de Cronogramas e Lembretes  
**Objetivo:** Migrar a interface web para uma biblioteca moderna de desenvolvimento front-end (**React**), mantendo integração completa com a API REST e o banco de dados SQLite desenvolvidos nas etapas anteriores.

---

## 1. Escolha Tecnológica e Organização do React

Para a camada de apresentação final do **EasySched**, foi utilizado o **React 18** com **Vite** como ferramenta de empacotamento e servidor de desenvolvimento.

### 1.1. Como o React Organiza Componentes
No React, a interface é dividida em uma **árvore hierárquica de componentes funcionais** independentes e declarativos. Cada componente recebe dados de entrada por meio de propriedades imutáveis (`props`) e retorna a estrutura visual correspondente em **JSX**:

* **Composição e Especialização:** Em vez de manipular o DOM imperativamente, a tela é montada pela composição de peças menores com responsabilidades únicas (ex.: `Header`, `ResumoCards`, `AtividadeCard`, `AtividadeForm`, `AtividadeDetalhesModal` e `RelatorioView`).
* **Reutilização:** Componentes genéricos como `StatusBadge`, `CategoriaBadge`, `FeedbackBanner` e `AtividadeForm` são reaproveitados em múltiplos contextos — por exemplo, `AtividadeForm` atende tanto ao cadastro de uma nova tarefa quanto à edição de um registro existente, alterando seu comportamento conforme as `props` recebidas.
* **Comunicação Unidirecional (*One-Way Data Flow*):** Os dados fluem de cima para baixo (*top-down*) do componente pai (`App.jsx`) para os filhos via `props`. Quando ocorre uma interação do usuário em um componente filho (como clicar em *Visualizar*, *Editar* ou *Excluir*), o filho notifica o pai de baixo para cima (*bottom-up*) invocando funções de *callback* recebidas por `props`.

### 1.2. Como o React Gerencia Estado
O gerenciamento de estado no React é **reativo e declarativo**, baseado em *Hooks* nativos (`useState`, `useEffect` e `useMemo`):

* **Estado Centralizado vs. Estado Local:** O componente raiz (`App.jsx`) concentra o estado compartilhado da aplicação (listas de `atividades` e `categorias`, indicadores de `carregando`, `salvando`, `erro`, `sucesso` e controle da jornada ativa). Já componentes com interações internas isoladas — como os campos controlados de `AtividadeForm` e o filtro de período de `RelatorioView` — mantêm estados locais próprios via `useState`.
* **Ciclo de Vida e Efeitos Colaterais:** O *Hook* `useEffect` dispara a carga inicial assíncrona dos dados (`GET /api/atividades` e `GET /api/categorias`) assim que o componente `App` é montado na tela, além de sincronizar o preenchimento do formulário quando uma atividade é selecionada para edição.
* **Atualização Reativa da Interface:** Sempre que uma operação CRUD (`POST`, `PUT` ou `DELETE`) é confirmada pela API, o estado é atualizado de forma imutável através das funções *setter* (`setAtividades`). O React compara a árvore virtual (*Virtual DOM*) e re-renderiza automaticamente apenas os componentes afetados, sem recarregar a página.

---

## 2. Arquitetura de Componentes (`client/src/`)

```text
client/
├── index.html                                    # Ponto de entrada HTML da SPA
├── package.json                                  # Dependências (react, react-dom, vite)
├── vite.config.js                                # Configuração do servidor de desenvolvimento (porta 5500)
└── src/
    ├── main.jsx                                  # Montagem do componente raiz no DOM
    ├── index.css                                 # Estilização global e responsiva
    ├── App.jsx                                   # Orquestrador de estado, navegação e operações CRUD
    ├── services/
    │   └── api.js                                # Camada HTTP (Fetch API) para /api/atividades e /api/categorias
    └── components/
        ├── Header.jsx                            # Cabeçalho, contador global e navegação entre abas
        ├── FeedbackBanner.jsx                    # Exibição reutilizável de carregamento, erros e sucesso
        ├── StatusBadge.jsx                       # Badges reutilizáveis de status e categoria
        ├── ResumoCards.jsx                       # Indicadores quantitativos e carga horária planejada
        ├── AtividadeCard.jsx                     # Card individual com ações rápidas de CRUD
        ├── AtividadeDetalhesModal.jsx            # Modal para visualização detalhada (GET /:id)
        ├── AtividadeForm.jsx                     # Formulário controlado reutilizado para criação e edição
        └── RelatorioView.jsx                     # Consolidação de tempo por categoria e status
```

---

## 3. Mapeamento dos Requisitos Técnicos

| Requisito | Implementação no Projeto |
| :--- | :--- |
| **1. Componentização** | Interface segmentada em 8 componentes especializados em `client/src/components/` + orquestrador `App.jsx`. |
| **2. Reutilização de componentes** | `AtividadeForm` reutilizado para criar e editar; `StatusBadge`, `CategoriaBadge` e `FeedbackBanner` reutilizados em cards, modal, formulário e relatórios. |
| **3. Comunicação entre componentes** | Passagem de dados via `props` de `App.jsx` para os filhos e retorno de eventos via *callbacks* (`onVisualizar`, `onEditar`, `onSalvar`, `onExcluir`, `onAlternarStatus`). |
| **4. Gerenciamento de estado** | Hooks `useState` (dados, formulários, modais, feedback), `useEffect` (carga inicial e sincronização de edição) e `useMemo` (filtros e cálculos derivados). |
| **5. Consumo da API própria** | Módulo `client/src/services/api.js` consumindo `GET`, `POST`, `PUT` e `DELETE` em `http://localhost:3000/api`. |
| **6. Tratamento de carregamento** | Estados `carregando`, `carregandoDetalhes` e `salvando` exibem banners de status e desabilitam botões durante requisições em andamento. |
| **7. Tratamento de erros** | Captura de falhas de rede e mensagens de validação (`400`/`404`) retornadas pela API, exibidas em `FeedbackBanner` com botão de recuperação (*Tentar novamente*). |
| **8. Formulários** | `AtividadeForm` com *controlled components*, validação local antes do envio, habilitação condicional de campos de lembrete e exibição de erros retornados pelo servidor. |
| **9. Atualização pós-CRUD** | Operações `POST`, `PUT` e `DELETE` atualizam o array `atividades` em memória imediatamente após resposta `200`/`201` da API, refletindo nos cards, contadores e relatórios. |

---

## 4. Jornada Completa Implementada (`consultar → visualizar → criar → editar → excluir`)

A aplicação implementa o ciclo de vida completo de uma atividade integrado ao banco de dados SQLite:

1. **Consultar (`GET /api/atividades` e `GET /api/categorias`):**  
   Ao abrir a aplicação, `App.jsx` carrega todas as atividades e categorias persistidas no banco, exibindo os totalizadores em `ResumoCards` e a lista filtrável (por texto, categoria e status) em `AtividadeCard`.
2. **Visualizar (`GET /api/atividades/:id`):**  
   Ao clicar em **Visualizar** em qualquer card, a aplicação consulta o endpoint individual da atividade na API e abre o componente `AtividadeDetalhesModal` com todos os atributos registrados (`id`, data, horários, descrição, categoria, status e configurações de lembrete).
3. **Criar (`POST /api/atividades`):**  
   Ao acessar **+ Nova Atividade**, o usuário preenche o formulário controlado `AtividadeForm`. Após validação, a requisição `POST` persiste o registro no SQLite e adiciona o novo card diretamente à listagem.
4. **Editar (`PUT /api/atividades/:id`):**  
   Ao clicar em **Editar** (tanto no card quanto dentro do modal de visualização), `AtividadeForm` é aberto preenchido com os dados atuais da atividade. Ao salvar, a requisição `PUT` atualiza o registro no banco e substitui o item na lista (além da opção de avanço rápido de status diretamente pelo card).
5. **Excluir (`DELETE /api/atividades/:id`):**  
   Ao clicar em **Excluir** e confirmar a caixa de diálogo, a requisição `DELETE` remove o registro do SQLite e atualiza imediatamente a lista, os resumos e os relatórios.

---

## 5. Instruções de Execução

1. **Iniciar o Back-end e o Banco SQLite (Terminal 1):**
   ```bash
   cd server
   npm install
   npm start
   ```
2. **Iniciar o Front-end React (Terminal 2):**
   ```bash
   cd client
   npm install
   npm run dev
   ```
3. **Acessar no navegador:** `http://localhost:5500`