# 📈 Progress Tracker — Cotação Online Atacadão

## 📌 Estado Atual do Projeto
**Sprint:** 2 (Em andamento)
**Data:** 2026-04-28
**Foco:** Módulo Operador e Interface Admin

---

## 🚦 Status das Stories (Realidade vs. Docs)

| ID | Story | Status Real | Observação |
| :--- | :--- | :--- | :--- |
| `1.1` | Fundação Monorepo | ✅ 100% | Estrutura OK, index.php OK. |
| `1.3` | Admin Auth | 🟡 80% | Backend OK, integração UI em teste. |
| `1.4` | Catalog Import | ✅ 100% | Motor CSV funcional e resiliente. |
| `1.5` | Operator Module | 🟡 90% | Frontend CSS externalizado, **API Search OK**. |
| `1.6` | PDF Export | ✅ 100% | Funcional no client-side. |
| `1.7` | Admin Interface | 🟡 80% | UI CSS global aplicado, falta feedback de upload. |

---

## 🛠️ Dívida Técnica & Gaps Detectados
- [x] **API Catalog:** Endpoint `GET /api/catalog` corrigido.
- [x] **TDD:** Retomada a disciplina RED-GREEN-REFACTOR.
- [x] **CSS Global:** Estilos em linha removidos, `assets/css/` criado usando tokens do `DESIGN.md`.
- [ ] **DoD Sync:** Checkboxes nas stories sendo alinhados.
- [x] **Logs:** `ProgressTracker.md` criado.

---

## 📝 Log de Alterações Recentes

### 2026-08-02
- **Feature (CSV Auto-Delimiter):** Implementada a detecção automática de delimitador (`;`, `,`, `\t`) no `CsvImportService.php`. O serviço agora lê a primeira linha do arquivo e identifica se as colunas estão separadas por ponto e vírgula, vírgula ou tabulação, permitindo importar arquivos CSV sem necessidade de edição prévia pelos operadores ou equipe de TI.
- **Fix (Critical Router Bug):** Corrigido o cálculo de `basePath` no `index.php` para ignorar subdiretórios `/api/*` no `SCRIPT_NAME`. Isso impedia que chamadas para `api/login/index.php` tivessem seu caminho zerado para `'/'` (o que fazia o servidor retornar o HTML da Homepage com status 200). A API agora valida o login no MariaDB e retorna HTTP 401 JSON para senhas incorretas e HTTP 200 JSON para senhas corretas.
- **Fix (Production Routing):** Ajustadas as chamadas de API no `admin.js` e `operator.js` para incluir barra final (`../../api/login/`, `../../api/auth/status/`, `../../api/catalog/upload/`, etc.).
- **Docs (Plan):** Criado o plano detalhado de estabilização do contrato Frontend x API (`docs/plano_estabilizacao_producao.md`) cobrindo as 4 etapas de execução, critérios de aceite, diagnóstico de bypass no login e instruções de captura de logs do PHP em tempo real (`tail -f /var/log/apache2/error.log`).

### 2026-08-01
- **Docs (Diagnosis):** Criado o documento de diagnóstico técnico para importação de CSV e erro "undefined itens" (`docs/diagnostico_importacao_csv.md`). Identificadas as causas raiz: estouro de buffer por avisos `Deprecated` do `fgetcsv()` no PHP 8.1+ e limite `upload_max_filesize`.
- **Docs (Deploy):** Criado o guia completo de deploy em produção para Apache 2 (`docs/deploy_apache_producao.md`) com diagnóstico das causas do 404 e instruções de configuração para `mod_rewrite` e `AllowOverride All`.
- **Fix (Routing & BasePath):** Implementada detecção dinâmica de `basePath` no `index.php` para suporte nativo a subdiretórios em produção (`/cotacao-atacadao/`) sem impactar o ambiente local (`php -S`).
- **Fix (Routing):** Reestruturação do Front Controller (`index.php`) para isolar o cabeçalho `Content-Type: application/json` exclusivamente para rotas `/api/*`.
- **Feature (Routing):** Adicionado roteamento amigável para a Homepage (`/`, `/index.html`), Admin (`/admin`, `/admin/`), Operador (`/operador`, `/operador/`) e captura defensiva de ativos estáticos (`/assets/*`).
- **Fix (Dev Server):** Suporte nativo ao servidor CLI do PHP (`php -S localhost:8000`), permitindo que ativos de `frontend/` sejam servidos sem erro 404 JSON.
- **Test (TDD):** Implementado `tests/RouterTest.php` e arquivo de configuração `phpunit.xml`. Suíte completa de 14 testes rodando e aprovada via PHPUnit.
- **Fix (UI):** Ajustado caminho relativo do favicon em `frontend/admin/index.html` e `frontend/operador/index.html`.

### 2026-04-28
- **Feature (Dashboard):** Implementadas estatísticas em tempo real no Dashboard Admin. Cards de "Total de Itens", "Última Atualização" e "Status do Banco" agora consomem dados reais via API `/api/catalog/stats`.
- **Perf (PDF):** Otimizada geração de faturamento. Redução de tamanho de 10MB+ para ~500KB via compressão JPEG (0.7) e redução de escala de captura.
- **Feature (UX):** Campo de "Cliente" agora é editável na barra de contexto do operador, refletindo no PDF final.
- **UX (Print):** Aumentado tamanho da fonte do código de barras (32px) e tabelas no PDF para garantir leitura via scanner.
- **Fix:** Corrigida regressão `TypeError: products.forEach is not a function` no módulo operador. API agora força retorno de array vazio e JS possui verificação defensiva `Array.isArray`.
- **Refactor (UI):** Redesign completo do Módulo Operador (`operador/index.html`) com layout de alta fidelidade, cabeçalho institucional (BrandLockup), barra de contexto e tabela operacional avançada. Integração de `ionicons` e debounce na busca.
- **Refactor (UI):** Redesign completo do Dashboard Administrativo (`admin/index.html`) com Sidebar, Navbar fixa, e cards informativos. Integração de `ionicons` e fonte `Inter`.
- **Refactor (UI):** Redesign completo da Landing Page (`index.html`) utilizando a fonte `Inter`, estrutura Bento Grid e Hero section institucional, traduzindo o protótipo Tailwind para CSS puro em `home.css`.
- **Feature (UX):** Implementado preço unitário editável na tabela do operador com recálculo em tempo real e feedback visual de campo editável.
- **Refactor (UI):** Criação da estrutura de CSS global (`global.css`, `admin.css`, `operator.css`, `home.css`) e limpeza dos arquivos HTML (`index.html`, `admin/index.html`, `operador/index.html`).
- **Fix:** Corrigido bug no `CatalogModel::search` que impedia a busca de produtos (SQLSTATE[HY093]).
- **Test:** Implementado `tests/CatalogSearchTestStandalone.php` seguindo padrão de TDD.
- **Fix:** Melhorada resiliência do parser CSV para lidar com limites de memória e encodings.
- **Docs:** Criado `ProgressTracker.md`.
- **Análise:** Identificada inconsistência entre código do `CatalogController` e funcionalidade real de busca.
