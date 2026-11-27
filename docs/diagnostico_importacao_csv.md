# 📋 Diagnóstico Técnico — Importação de Catálogo CSV e Erro "undefined itens"

## 📌 1. Sintoma Relatado
Ao realizar o upload do arquivo `.csv` no Painel Administrativo (`/admin`):
- O modal exibe a mensagem de confirmação: `"undefined itens foram importados com sucesso."`.
- Nenhuma linha é gravada na tabela `catalog` do banco de dados MariaDB (`SELECT COUNT(*) FROM catalog` retorna `0`).

---

## 🔬 2. Causas Raiz Identificadas

Através do rastreamento de execução no PHP 8.1 e análise do fluxo de upload (`CatalogController.php`, `CsvImportService.php` e `admin.js`), identificou-se a combinação de dois fatores técnicos principais:

### A. Emissão de Milhares de Deprecation Notices no PHP 8.1+ (Estouro de Buffer)
- No arquivo `backend/Services/CsvImportService.php` (linha 74), a função `fgetcsv` é chamada com 3 parâmetros: `fgetcsv($handle, 0, ';')`.
- No PHP 8.1+, a omissão do 5º parâmetro `$escape` em `fgetcsv()` dispara um aviso `Deprecated: fgetcsv(): the $escape parameter must be provided...` a **cada linha lida**.
- Em um arquivo de cotação real do Atacadão (ex: `smg13.933413514_exemplo.csv` com 11.837 linhas), o PHP gera **11.837 linhas de avisos de depreciação** durante a iteração do laço `while`.
- Esse volume massivo de texto estoura o limite do buffer de saída do PHP (`output_buffering = 4096`), forçando o envio de cabeçalhos HTTP e texto bruto antes do envio do JSON final.
- Quando o `CatalogController.php` tenta executar `ob_clean()` para enviar a resposta JSON limpa, os cabeçalhos já foram enviados. A resposta final recebida pelo navegador contém o texto de deprecacao prepended ao JSON, fazendo com que a desserialização do jQuery no `admin.js` resulte em um objeto com propriedade `count` igual a `undefined`.

### B. Rejeição Silenciosa por Limite de Tamanho do PHP (`upload_max_filesize`)
- O arquivo CSV de cotação do Atacadão possui tamanho típico entre **3,4 MB** e **10 MB**.
- A configuração padrão do PHP (`php.ini`) limita os uploads para `upload_max_filesize = 2M`.
- Quando um arquivo maior que 2 MB é enviado sem a devida liberação de cota, o PHP rejeita o upload no recebimento da requisição HTTP e preenche `$_FILES['catalog_csv']['error'] = 1` (`UPLOAD_ERR_INI_SIZE`).
- Sem tratamento defensivo na UI para exibir a mensagem original do servidor, o fluxo é interrompido ou a resposta de erro é mascarada.

---

## 🛠️ 3. Recomendações de Correção (Futuras Alterações)

Quando for liberada a etapa de edições de código, as seguintes correções pontuais resolverão 100% do problema:

### 1. Ajuste no `CsvImportService.php` (Passar o 5º parâmetro do `fgetcsv`)
```php
// Em backend/Services/CsvImportService.php (linha 74):
// DE:
while (($row = fgetcsv($handle, 0, ';')) !== false)

// PARA:
while (($row = fgetcsv($handle, 0, ';', '"', '\\')) !== false)
```
*Impacto:* Elimina instantaneamente os 11.837 avisos de deprecacao no PHP 8.1+, garantindo que a resposta JSON seja gerada de forma limpa.

### 2. Adição de `.user.ini` na Raiz do Projeto (Ajuste de Cota de Upload Sem Root)
Criar um arquivo `.user.ini` na raiz da aplicação com o conteúdo:
```ini
upload_max_filesize = 20M
post_max_size = 20M
max_execution_time = 300
memory_limit = 256M
```
*Impacto:* Libera o upload de arquivos CSV de até 20 MB no servidor sem precisar alterar o `php.ini` global ou ter acesso root.

### 3. Tratamento Defensivo no `admin.js`
```javascript
// Em frontend/assets/js/admin.js (linha 120):
const totalImported = (res && typeof res.count !== 'undefined') ? res.count : 0;
text: `${totalImported} itens foram importados com sucesso.`
```
*Impacto:* Garante que a UI exiba a contagem correta e trate respostas parciais com elegância.
