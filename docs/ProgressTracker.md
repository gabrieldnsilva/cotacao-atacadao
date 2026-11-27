# Progress Tracker — Cotação Online Atacadão

Registro vivo de estado em produção, marcos de desenvolvimento e decisões técnicas do projeto.

---

## Estado Atual em Produção

- **Ambiente:** Servidor Atacadão (`srvsave945.br-atacadao.corp/cotacao-atacadao/`), Apache 2 sem acesso root (`AllowOverride None`, sem `mod_rewrite`).
- **Stack:** PHP 8.1+ Vanilla (MVSC) + MariaDB + HTML5 / CSS3 / Bootstrap 5.3 / Vanilla JS + jQuery (`html2canvas` + `jsPDF`).
- **Design System:** Documentado em [docs/DESIGN.md](DESIGN.md) e [.impeccable/design.json](../.impeccable/design.json).
- **Testes Automatizados:** `phpunit --testdox` (backend e roteamento) + `node --test tests/js/pdf-paginator.test.mjs` (paginação determinística do PDF).

---

## Decisões Técnicas e Arquiteturais

1. **Arquitetura Apache Zero-Root (2026-08-01):** Criação de wrappers físicos em `api/*/index.php` e uso exclusivo de links relativos com barra final (`../../api/.../`), permitindo execução nativa no Apache corporativo mesmo com `AllowOverride None` e sem `mod_rewrite` (detalhes em [deploy_apache_producao.md](deploy_apache_producao.md)).
2. **Endpoint `/api/catalog/stats/` Público e Sem Session Lock (2026-11-27):** Removido `session_start()` do entrypoint físico `api/catalog/stats/index.php` para evitar contenção de lock entre múltiplos operadores simultâneos; `is_today` é calculado diretamente via `CURDATE()` no MariaDB para evitar divergência de fuso horário entre PHP e banco, e o Operador exibe um selo inteligente de frescor na Barra de Contexto.
3. **PDF Multipágina Determinístico por Altura Real (2026-11-27):** Substituída a captura única de página A4 (que cortava itens e ocultava o `TOTAL GERAL` acima de ~10 itens) pelo módulo `frontend/assets/js/pdf-paginator.js`. O motor mede as alturas reais no DOM após `document.fonts.ready` (preservando a legibilidade de `Libre Barcode 39`), evita cortar linhas/códigos de barras ao meio, mantém o Header Institucional apenas na Página 1, usa faixa compacta + `thead` nas Páginas 2+ e garante `TOTAL GERAL` + `Observações` inteiros na última página com proteção contra página órfã.
4. **Abandono do Fluxo SDD/AIOX (2026-11-27):** Removidas as dependências de `.aiox-core/`, `.codex/`, `.gemini/`, `.superpowers/`, `docs/stories/`, `docs/PRDs.md` e afins. O controle do projeto passa a ser guiado diretamente por este `ProgressTracker.md`, `AGENTS.md` enxuto, `docs/DESIGN.md` e suítes automatizadas.

---

## Marcos de Desenvolvimento

### 2026-11-27 — Estabilização Operacional Black Friday, PDF Multipágina, Polimento Operate & Saída do SDD
- **Backend / API (`getStats()`):** Formalizado `GET /api/catalog/stats/` como endpoint público somente-leitura (`Cache-Control: no-store`, HTTP `405` para outros métodos, sem `session_start()`), retornando `last_update_iso` e `is_today` calculado pelo MariaDB; adicionada suíte `tests/CatalogStatsTest.php` (4 testes).
- **Módulo Operador — Frescor do Catálogo:** Adicionado indicador `#catalog-freshness-badge` na Barra de Contexto com estados verde (atualizado hoje), âmbar (data anterior), vermelho (vazio/indisponível) e botão de atualização manual.
- **Módulo Operador — PDF Multipágina (Crítico 10+ itens):** Criado `frontend/assets/js/pdf-paginator.js` + suíte `tests/js/pdf-paginator.test.mjs` (5 cenários incluindo 15, 25 e 60 itens) e refatorado `operator.js` para renderizar múltiplas páginas A4 sem duplicar o header institucional e sem cortar códigos de barras ou totais.
- **Polimento `/impeccable` (Modo Operate):**
  - `global.css`: consolidação completa dos tokens de `docs/DESIGN.md`, `::selection`, `caret-color`, `:focus-visible`, `.tabular-nums` e unificação do `.brand-lockup` e `.btn-back-home`.
  - Operador (`operador/index.html`, `operator.css`, `operator.js`): importação do SweetAlert2 (corrigindo erro ao gerar PDF vazio/limpar), escape XSS, navegação por teclado no autocomplete (`↑`/`↓`/`Enter`/`Esc`), delegação de eventos e correção de classes BS4/Tailwind mortas.
  - Admin (`admin/index.html`, `admin.css`, `admin.js`): correção do vão lateral de 260px e flash do `#admin-dashboard`, correção do badge `"Sistema Operante"`, drag-and-drop real no upload CSV, toggle de visibilidade de senha, destaque de catálogo desatualizado e exibição das 7 colunas obrigatórias reais (`ESTOQ EMB1` e `ESTOQ EMB9` incluídas).
- **Governança Enxuta:** Removida infraestrutura SDD/AIOX (~1.160 arquivos), limpo `.gitignore`, reescrito `AGENTS.md` com curadoria de skills pertinentes ao projeto e sincronizado `docs/DESIGN.md`.

### 2026-09-11 — Extração do Design System
- Criados [docs/DESIGN.md](DESIGN.md) e [.impeccable/design.json](../.impeccable/design.json) consolidando tokens, tipografia, elevação, regras nomeadas e catálogo de componentes para servir de referência oficial ao Atacadão.

### 2026-08-02 — Estabilização de CSV e Roteamento em Produção
- **Feature (CSV Auto-Delimiter):** Detecção automática de delimitador (`;`, `,`, `\t`) no `CsvImportService.php`.
- **Fix (Critical Router Bug):** Corrigido cálculo de `basePath` no `index.php` para ignorar subdiretórios `/api/*` no `SCRIPT_NAME`.
- **Fix (Production Routing):** Ajustadas chamadas AJAX no `admin.js` e `operator.js` para incluir barra final (`../../api/.../`).
- **Docs:** Criado plano de estabilização de contrato em [plano_estabilizacao_producao.md](plano_estabilizacao_producao.md).

### 2026-08-01 — Arquitetura Apache Zero-Root & Diagnóstico CSV
- **Docs:** Criado [deploy_apache_producao.md](deploy_apache_producao.md) e [diagnostico_importacao_csv.md](diagnostico_importacao_csv.md).
- **Fix (CSV PHP 8.1+):** Passado parâmetro `$escape` em `fgetcsv()` e ampliado limite de upload para `20M`.
- **Feature (Routing & Dev Server):** Wrappers físicos em `api/`, isolamento de `Content-Type: application/json`, suporte ao servidor CLI do PHP e criação de `tests/RouterTest.php` + `phpunit.xml`.

### 2026-04-28 — Fundação MVSC, Módulos Admin e Operador
- Implementada arquitetura PHP 8.1 MVSC, schema inicial `database/migrations/20260428_init_schema.sql`, autenticação administrativa por sessão, importação atômica de CSV, busca de produtos com debounce, preço unitário editável, código de barras `Libre Barcode 39` e exportação PDF inicial.

---

## Backlog Enxuto (Oportunidades Futuras)

- Auto-hospedar localmente as fontes `Inter` e `Libre Barcode 39` em `frontend/assets/fonts/` caso algum terminal da filial opere sem acesso externo ao Google Fonts.
- Avaliar geração de histórico local ou exportação CSV/JSON da cotação para recuperação caso o operador feche a aba acidentalmente (`localStorage` com expiração diária).
