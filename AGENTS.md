# AGENTS.md — Cotação Online Atacadão

Guia enxuto para desenvolvimento, manutenção e verificação neste repositório. Este projeto **não utiliza SDD nem AIOX**; o histórico de marcos e decisões técnicas vive em [docs/ProgressTracker.md](docs/ProgressTracker.md) e a referência visual vive em [docs/DESIGN.md](docs/DESIGN.md).

## Visão Geral e Stack

- **Backend:** PHP 8.1+ Vanilla em padrão MVSC (`Models`, `Services`, `Controllers`, `Core`) + Front Controller (`index.php`)
- **Banco de Dados:** MariaDB (`database/migrations/`)
- **Frontend:** HTML5, CSS3, Bootstrap 5.3, Vanilla JS + jQuery, SweetAlert2, `html2canvas` + `jsPDF`, fontes `Inter` e `Libre Barcode 39`
- **Testes:** `phpunit` (backend PHP e rotas) e `node --test` (lógica pura JS, ex.: paginação de PDF)

## Mapa do Repositório

- `index.php` — Front Controller central (roteamento API, páginas e assets em servidor local / mod_rewrite)
- `api/` — Wrappers físicos de entrada para produção Apache sem `mod_rewrite` (`api/health/`, `api/login/`, `api/logout/`, `api/auth/status/`, `api/catalog/`, `api/catalog/stats/`, `api/catalog/upload/`)
- `backend/` — `Core/`, `Models/`, `Services/`, `Controllers/`
- `frontend/` — `index.html`, `admin/`, `operador/`, `assets/css/`, `assets/js/`
- `database/` — Scripts de migração MariaDB
- `tests/` — Suíte PHPUnit (`tests/*.php`) e testes unitários JS (`tests/js/*.test.mjs`)
- `docs/` — [DESIGN.md](docs/DESIGN.md), [ProgressTracker.md](docs/ProgressTracker.md) e guias operacionais de produção

## Invariantes de Produção (Críticos)

1. **Arquitetura Apache Zero-Root:** O servidor corporativo roda em subdiretório (`/cotacao-atacadao/`) com `AllowOverride None` e sem `mod_rewrite`.
   - Toda nova rota da API **precisa** ter endpoint físico correspondente em `api/<rota>/index.php` além do registro em `index.php`.
   - Chamadas `AJAX` no frontend devem usar caminhos relativos com barra final (ex.: `../../api/catalog/stats/`).
   - Links entre páginas e assets devem permanecer relativos (sem barra inicial `/`), sem exigir etapa de build (`npm run build`).
2. **Endpoints Públicos Somente-Leitura:** Rotas públicas como `GET /api/catalog/stats/` e `GET /api/catalog/` não devem iniciar sessão desnecessariamente (`session_start()` apenas onde houver auth/upload), evitando session-lock concorrente.
3. **Consistência Visual:** Toda alteração de UI deve seguir [docs/DESIGN.md](docs/DESIGN.md) e preservar contraste operacional e legibilidade de código de barras (`Libre Barcode 39`).

## Quality Gates

Antes de concluir qualquer alteração:

1. **Testes PHPUnit:** `phpunit --testdox`
2. **Testes JS puros:** `node --test tests/js/pdf-paginator.test.mjs`
3. **Verificação UI (quando houver mudança visual):** testar desktop e mobile no navegador local (`php -S 127.0.0.1:8088`), sem erros no console.
4. **Registro:** atualizar [docs/ProgressTracker.md](docs/ProgressTracker.md) quando houver marco relevante ou decisão técnica.

## Skills Pertinentes ao Projeto

Curadoria de skills recomendadas para este repositório:

| Área | Skills | Quando Utilizar |
| :--- | :--- | :--- |
| **UI & Design System** | `impeccable`, `accessibility`, `a11y-debugging` | Evoluir/polir telas em modo Operate, revisar contraste/foco/teclado e manter `docs/DESIGN.md` |
| **Validação em Browser** | `browser-testing-with-devtools`, `chrome-devtools` | Inspecionar busca, drag-and-drop CSV, PDF multipágina real, console e layout responsivo |
| **Testes & Qualidade** | `tdd`, `test-driven-development`, `verification-before-completion` | Criar/manter testes em `phpunit` e `node --test` com evidência real antes de concluir |
| **Debugging & KISS** | `diagnosing-bugs`, `systematic-debugging`, `code-simplification`, `code-review-and-quality` | Investigar bugs Apache/PHP/MariaDB, CSV encoding, PDF clipping e manter código simples |
| **Segurança & Resiliência** | `security-and-hardening`, `error-handling-patterns` | Escape XSS no DOM/PDF, queries PDO parametrizadas e contratos JSON estritos |
| **Git & Documentação** | `caveman-commit` (`.agents/skills/`), `git-workflow-and-versioning`, `writing-for-agents` | Commits concisos (Conventional Commits), fluxo Git e manutenção enxuta deste guia |
