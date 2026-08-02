# 📋 Guia de Deploy Sem Acesso Root (Arquitetura Restrita Apache 2 - Atacadão)

## 📌 1. Análise da Restrição de Infraestrutura

No ambiente de produção do Atacadão (`srvsave945.br-atacadao.corp`), aplicam-se as seguintes restrições corporativas de segurança:
- **Sem acesso root / sudo**: Não é possível alterar `/etc/apache2/apache2.conf` ou habilitar módulos (`a2enmod rewrite`).
- **`AllowOverride None` ativo**: O Apache **ignora completamente** qualquer arquivo `.htaccess`.
- **Sem `mod_rewrite`**: O servidor não processa reescritas dinâmicas de URL (ex: transformar `/api/health` em `index.php`).
- **Subdiretório de Aplicação**: A aplicação executa em `http://srvsave945.br-atacadao.corp/cotacao-atacadao/`.

---

## 🏛️ 2. Solução Arquitetural Implementada (Arquitetura Zero-Root)

Para resolver o erro `404 Not Found` **sem modificar nenhuma configuração do servidor e sem precisar de acesso root**, a aplicação foi adaptada para uma **Arquitetura de Endpoints Físicos e Links Relativos**.

O Apache 2, mesmo com `AllowOverride None` e sem `mod_rewrite`, entrega com 100% de sucesso qualquer arquivo ou diretório existente fisicamente no disco através de sua regra padrão de `DirectoryIndex index.php index.html`.

### A. Estrutura Física de Endpoints para a API (`/api/*`)
Foram criados wrappers físicos de entrada dentro de `api/` para cada rota do sistema:

```text
cotacao-atacadao/
├── index.php                      (Front Controller Central)
├── index.html                     (Fallback Root Redirect)
├── api/
│   ├── health/index.php           (Trata GET /api/health)
│   ├── login/index.php            (Trata POST /api/login)
│   ├── logout/index.php           (Trata POST /api/logout)
│   ├── auth/
│   │   └── status/index.php       (Trata GET /api/auth/status)
│   └── catalog/
│       ├── index.php              (Trata GET /api/catalog)
│       ├── stats/index.php        (Trata GET /api/catalog/stats)
│       └── upload/index.php       (Trata POST /api/catalog/upload)
└── frontend/
    ├── index.html                 (Homepage)
    ├── admin/index.html           (Painel Administrativo)
    └── operador/index.html        (Módulo Operador)
```

**Como funciona:**
Quando a aplicação Frontend (JS) faz uma chamada AJAX para `../../api/catalog?search=arroz` ou `../../api/auth/status`:
1. O Apache localiza a pasta física `api/catalog/` no disco.
2. Como a pasta existe, o Apache executa nativamente o arquivo `api/catalog/index.php`.
3. O wrapper define a `REQUEST_URI` correta e delega a execução para o Front Controller central (`index.php`), mantendo o TDD, os Controllers e os Models intactos.

---

### B. Correção dos Links Internos do Frontend (Navegação Relativa)
Removidas as barras iniciais absolutas dos botões na homepage (`/frontend/operador/index.html` ➔ `operador/index.html`).

- Ao acessar `http://srvsave945.br-atacadao.corp/cotacao-atacadao/frontend/index.html`:
  - Botão **"Iniciar Cotação"**: aponta para `operador/index.html` ➔ abre `http://srvsave945.br-atacadao.corp/cotacao-atacadao/frontend/operador/index.html`
  - Botão **"Painel Administrativo"**: aponta para `admin/index.html` ➔ abre `http://srvsave945.br-atacadao.corp/cotacao-atacadao/frontend/admin/index.html`
- Ao acessar a raiz `http://srvsave945.br-atacadao.corp/cotacao-atacadao/`:
  - O arquivo `index.html` da raiz faz o redirecionamento automático imediato para `frontend/index.html`.

---

## 🧪 3. Matriz de URLs Válidas em Produção

Sem alterar nada no servidor, todas as URLs a seguir funcionam nativamente:

| Funcionalidade | URL de Acesso em Produção | Status HTTP |
| :--- | :--- | :--- |
| **Homepage Principal** | `http://srvsave945.br-atacadao.corp/cotacao-atacadao/frontend/index.html` | `200 OK` |
| **Raiz da Aplicação** | `http://srvsave945.br-atacadao.corp/cotacao-atacadao/` | `200 OK` |
| **Módulo Operador** | `http://srvsave945.br-atacadao.corp/cotacao-atacadao/frontend/operador/index.html` | `200 OK` |
| **Painel Admin** | `http://srvsave945.br-atacadao.corp/cotacao-atacadao/frontend/admin/index.html` | `200 OK` |
| **API Status Auth** | `http://srvsave945.br-atacadao.corp/cotacao-atacadao/api/auth/status/` | `200 OK (JSON)` |
| **API Busca Catálogo**| `http://srvsave945.br-atacadao.corp/cotacao-atacadao/api/catalog/` | `200 OK (JSON)` |
| **API Stats** | `http://srvsave945.br-atacadao.corp/cotacao-atacadao/api/catalog/stats/` | `200 OK (JSON)` |
| **API Health Check** | `http://srvsave945.br-atacadao.corp/cotacao-atacadao/api/health/` | `200 OK (JSON)` |

---

## 🚀 4. Instruções de Atualização em Produção

Para aplicar a solução no servidor Atacadão:
1. Copie todo o conteúdo do repositório para a pasta do servidor `/files/portal/cotacao-atacadao/`.
2. Garanta que as permissões de leitura nos arquivos PHP e HTML estejam ativas (`chmod -R 755 /files/portal/cotacao-atacadao/`).
3. Acesse `http://srvsave945.br-atacadao.corp/cotacao-atacadao/` ou `http://srvsave945.br-atacadao.corp/cotacao-atacadao/frontend/index.html` pelo navegador.
