# 📋 Plano de Estabilização de Contrato (Frontend x API) e Guia de Produção

## 📌 Contexto e Objetivos

Este documento estabelece as diretrizes rígidas, o roteiro de execução por etapas, os critérios de aceite e o procedimento de captura de logs em tempo real para estabilizar o módulo Administrativo (Login e Upload de Catálogo CSV) do **Cotação Online Atacadão**, garantindo funcionamento 100% confiável tanto em ambiente local quanto em produção.

---

## 🎯 1. Diretrizes de Implementação

1. **Corrigir primeiro o contrato entre Frontend e API**: Garantir que as estruturas JSON de requisição e resposta estejam rigorosamente alinhadas antes de qualquer alteração de lógica.
2. **Validar Login e Upload separadamente**: Tratar cada fluxo de forma isolada e modular para evitar contaminação de escopo.
3. **Tratar respostas inesperadas da API com fallback seguro no Frontend**:
   - Nunca assumir que um código de status HTTP `200 OK` por si só indica sucesso.
   - O JavaScript deve verificar explicitamente a presença da propriedade `res && res.success === true` e validar a integridade dos dados retornados.
   - Se o servidor retornar HTML (ex: página de fallback 404/200) em vez de JSON válido, a aplicação deve rejeitar a operação e exibir mensagem de erro compreensível.
4. **Não alterar escopo além do necessário**: Manter foco estrito na estabilização dos fluxos de Login e Upload.
5. **Validação contínua**: Toda e qualquer mudança deve ser seguida de validação automatizada (`phpunit`) e verificação manual antes de prosseguir.

---

## 🚦 2. Ordem Sugerida de Execução

```text
Etapa 1: Diagnóstico do Contrato
  └── Etapa 2: Estabilização do Login
        └── Etapa 3: Estabilização do Upload CSV
              └── Etapa 4: Suíte de Testes e Validação Final
```

### 🔍 Etapa 1: Diagnóstico do Contrato
- [ ] **Conferir rotas usadas pelo Admin**: Verificar URLs chamadas pelo `admin.js` (`../../api/login`, `../../api/auth/status`, `../../api/logout`, `../../api/catalog/upload`, `../../api/catalog/stats`).
- [ ] **Conferir formato de Request e Response do Login**:
  - Request: `POST` com payload JSON `{"username": "...", "password": "..."}`.
  - Response Esperado: `{"success": true, "message": "...", "user": {...}}` ou HTTP 401 `{"success": false, "message": "Credenciais inválidas"}`.
- [ ] **Conferir formato de Request e Response do Upload**:
  - Request: `POST` com `FormData` (campo `catalog_csv`).
  - Response Esperado: `{"success": true, "count": 11837}` ou HTTP 422 `{"success": false, "message": "..."}`.
- [ ] **Confirmar exigência de caminhos em Produção**: Garantir uso de caminhos relativos resilientes para compatibilidade com subdiretórios (ex: `/cotacao-atacadao/`).

---

### 🔑 Etapa 2: Estabilização do Login
- [ ] **Validar envio de usuário e senha**: Confirmar que os campos `#username` e `#password` são capturados e serializados corretamente.
- [ ] **Garantir tratamento seguro contra bypass**:
  - Atualizar o callback no `admin.js` para checar `if (res && res.success === true)`.
  - Se a resposta não contiver `res.success === true` ou não for JSON válido, redirecionar para a tela de erro de login.
- [ ] **Confirmar criação e leitura de sessão PHP**:
  - Verificar se `$_SESSION['admin_id']` é gravado no backend e lido no endpoint `/api/auth/status`.
- [ ] **Confirmar funcionamento de Logout e Status em produção**:
  - Testar se a destruição da sessão impede chamadas subsequentes de upload.

---

### 📤 Etapa 3: Estabilização do Upload
- [ ] **Validar seleção de arquivo**: Exigir seleção prévia de arquivo `.csv` no formulário.
- [ ] **Confirmar envio `multipart/form-data`**: Garantir que o `ajax` utilize `processData: false` e `contentType: false`.
- [ ] **Garantir mensagem clara de sucesso e erro**:
  - Validar a propriedade `res.count` no JavaScript: `const count = (res && typeof res.count !== 'undefined') ? res.count : 0;`.
  - Exibir contagem exata no alerta de sucesso.
- [ ] **Silenciar avisos de depreciação do `fgetcsv()` (PHP 8.1+)**:
  - Passar o 5º parâmetro `$escape` em `fgetcsv($handle, 0, ';', '"', '\\')` para evitar estouro de buffer e corrupção da resposta JSON.
- [ ] **Validar respostas da API para casos de exceção**:
  - CSV inválido ou corrompido ➔ HTTP 422.
  - Tentativa sem login ➔ HTTP 401.
  - Colunas obrigatórias ausentes (`MERC`, `DIGITO`, etc.) ➔ Mensagem explícita no modal.

---

### 🧪 Etapa 4: Testes e Validação
- [ ] **Executar suíte de testes automatizados**:
  ```bash
  phpunit
  ```
- [ ] **Validação manual no navegador**:
  - Testar login com credenciais incorretas ➔ Deve bloquear o acesso.
  - Testar login com credenciais corretas ➔ Deve abrir o dashboard.
  - Testar upload de CSV de teste ➔ Deve exibir o número de itens inseridos e popular a tabela `catalog`.
- [ ] **Confirmar estabilidade das demais funcionalidades**:
  - Pesquisa no módulo Operador (`/operador`).
  - Geração e exportação de PDF de faturamento.

---

## 🏆 3. Critérios de Aceite

| Requisito | Critério de Aceite |
| :--- | :--- |
| **Login Válido** | Autentica com credenciais corretas em produção e abre o dashboard. |
| **Login Inválido** | Bloqueia qualquer tentativa com credenciais incorretas e exibe erro legível (sem bypass). |
| **Upload Válido** | Importa o CSV, grava as linhas no MariaDB e exibe a contagem exata de itens. |
| **Upload Inválido** | Exibe mensagem clara do motivo da falha (ex: colunas ausentes, tamanho excedido). |
| **Regressão Zero** | Nenhuma funcionalidade já existente (busca, PDF, estatísticas) é quebrada. |

---

## 🔍 4. Como Capturar Logs do PHP em Tempo Real (Servidor Produção / Apache)

Para diagnosticar com precisão a execução do PHP e ver erros em tempo real no servidor de produção, utilize os métodos abaixo:

### A. Acompanhamento em Tempo Real dos Logs do Apache
No terminal do servidor (via SSH):

```bash
# Monitorar log de erros do Apache e PHP em tempo real
tail -f /var/log/apache2/error.log

# Monitorar log de requisições de acesso HTTP em tempo real
tail -f /var/log/apache2/access.log
```

---

### B. Inserção de Logs Personalizados de Depuração no Código PHP
Você pode inserir chamadas `error_log()` estratégicas nas classes do backend. As mensagens serão gravadas imediatamente no arquivo `/var/log/apache2/error.log`:

```php
// Exemplo em AuthController.php ou CsvImportService.php:
error_log("[DEBUG ATACADAO] Tentativa de login para usuário: " . $username);
error_log("[DEBUG ATACADAO] Resultado da importação CSV: " . print_r($result, true));
```

---

### C. Verificação de Diretivas no `php.ini` ou `.htaccess`
Garantir que a gravação de logs esteja ativa sem expor erros na tela do usuário final:

```ini
; Configuração recomendada para Produção:
display_errors = Off
log_errors = On
error_log = /var/log/apache2/error.log
```

---

## 🔬 5. Diagnóstico dos Problemas Atuais Informados

### 1. Por que qualquer usuário/senha estava dando acesso?
No `admin.js`, a chamada `$.ajax` considerava qualquer resposta com status HTTP `200` como sucesso. Se a rota de API em produção estivesse caindo no fallback e retornando o arquivo HTML da homepage (`200 OK`), o JavaScript disparava a função de sucesso e exibia o painel.
**Solução:** O JS deve validar obrigatoriamente `if (res && res.success === true)`.

### 2. Por que o upload exibe "undefined itens"?
No PHP 8.1+, a função `fgetcsv()` sem o parâmetro `$escape` emite avisos `Deprecated` a cada linha do CSV. Com 11.000+ linhas, o buffer de saída do PHP estoura, misturando texto de aviso com o JSON de resposta. O navegador recebe o JSON corrompido e não encontra a propriedade `res.count`.
**Solução:** Passar o 5º parâmetro no `fgetcsv($handle, 0, ';', '"', '\\')` para gerar JSON puro.
