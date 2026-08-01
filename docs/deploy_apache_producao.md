# 📋 Guia de Diagnóstico e Configuração do Apache 2 em Produção (Servidor Atacadão)

## 📌 1. Visão Geral e Causa Raiz do Erro 404 em Produção

Na infraestrutura do Atacadão (`srvsave945.br-atacadao.corp` rodando Ubuntu 22.04 + Apache 2.4 + PHP 8.1.2), a aplicação está hospedada no caminho `/files/portal/cotacao-atacadao/` e acessível via URL `http://srvsave945.br-atacadao.corp/cotacao-atacadao/`.

A partir da análise detalhada da pasta `/etc/apache2` do servidor (`apache2_example_atacadao`), identificamos as **causas raiz exatas** do erro `404 Not Found` ao acessar a rota principal e as APIs:

---

### 🔍 Causas Raiz Identificadas na Configuração do Servidor

1. **`AllowOverride None` bloqueando o `.htaccess` (Causa Principal)**
   - No arquivo `/etc/apache2/apache2.conf` (linhas 170-180), o diretório pai `/files/portal/` está configurado com:
     ```apache
     <Directory /files/portal/>
         Options None
         AllowOverride None
         Require all denied
         ...
     </Directory>
     ```
   - **Efeito:** Quando `AllowOverride None` está definido, **o Apache ignora sumariamente qualquer arquivo `.htaccess`** na pasta da aplicação. As regras de reescrita de URL (`RewriteEngine On`, `RewriteRule`) não funcionam e o Apache tenta localizar fisicamente o arquivo correspondente à rota na pasta `/files/portal/cotacao-atacadao/`, retornando `404 Not Found`.

2. **Ausência da opção `FollowSymLinks` em `Options`**
   - O módulo `mod_rewrite` do Apache exige obrigatoriamente a opção `FollowSymLinks` (ou `SymLinksIfOwnerMatch`) no diretório da aplicação. Como `/files/portal/` tem `Options None`, qualquer tentativa de reescrita resulta em falha ou erro de acesso.

3. **Necessidade de ativação do módulo `mod_rewrite`**
   - No Ubuntu/Debian, o módulo `mod_rewrite` não vem ativado por padrão na instalação limpa do Apache 2. Ele deve ser ativado explicitamente via `a2enmod rewrite`.

4. **Detecção Dinâmica do Subdiretório no Front Controller (`index.php`)**
   - Em desenvolvimento local, a aplicação executa no root (`/`).
   - Em produção, a requisição passa o prefixo do subdiretório (`/cotacao-atacadao/`).
   - O `index.php` precisa calcular o *Base Path* dinamicamente para que `/cotacao-atacadao/api/health` seja interpretado internamente como `/api/health`, funcionando em ambos os ambientes sem trocar nenhuma linha de código.

---

## 🛠️ 2. Guia de Configuração do Servidor Apache (Passo a Passo)

Para corrigir definitivamente o problema no servidor de produção `srvsave945.br-atacadao.corp`, siga os passos abaixo:

### Passo 2.1: Ativar o módulo `mod_rewrite` no Apache
Execute no terminal do servidor como `root` ou com `sudo`:
```bash
sudo a2enmod rewrite
```

---

### Passo 2.2: Permitir `.htaccess` e `FollowSymLinks` para a aplicação
Edite o arquivo de VirtualHost SSL (`/etc/apache2/sites-available/default-ssl.conf`) ou o arquivo principal (`/etc/apache2/apache2.conf`) e adicione a permissão específica para a pasta do projeto:

Adicione o bloco abaixo dentro do VirtualHost em `/etc/apache2/sites-available/default-ssl.conf` (ou em `/etc/apache2/apache2.conf`):

```apache
<Directory /files/portal/cotacao-atacadao/>
    Options FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>
```

> **Por que este bloco resolve?**
> - `AllowOverride All`: Permite que o arquivo `.htaccess` do projeto assuma o controle do reescrito de rotas.
> - `Options FollowSymLinks`: Libera a execução das regras do `mod_rewrite`.
> - `Require all granted`: Garante que o Apache permita a leitura dos arquivos da aplicação sem erros de permissão (HTTP 403).

---

### Passo 2.3: Reiniciar o Apache para aplicar as alterações
```bash
sudo systemctl restart apache2
```

---

## 💻 3. Arquivos de Aplicação Atualizados (Agnósticos a Ambiente)

Para garantir que a mesma base de código funcione perfeitamente no ambiente de desenvolvimento local (`php -S localhost:8000`) e no servidor Apache em produção (`http://srvsave945.br-atacadao.corp/cotacao-atacadao/`), os seguintes arquivos foram ajustados:

### 3.1 `index.php` (Front Controller com Base Path Dinâmico)
O `index.php` agora calcula o subdiretório automaticamente via `dirname($_SERVER['SCRIPT_NAME'])`:

```php
// Detecção dinâmica de Base Path (ex: "/cotacao-atacadao" ou "")
$scriptDir = dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php');
$basePath = ($scriptDir === '/' || $scriptDir === '\\') ? '' : rtrim(str_replace('\\', '/', $scriptDir), '/');

$rawUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($basePath !== '' && str_starts_with($rawUri, $basePath)) {
    $uri = substr($rawUri, strlen($basePath));
} else {
    $uri = $rawUri;
}
if ($uri === '' || $uri === false) {
    $uri = '/';
}
```

### 3.2 `.htaccess` (Configuração de Reescrita Defensiva)
O arquivo `.htaccess` na raiz do projeto redireciona todas as requisições que não sejam arquivos físicos diretos para o `index.php`:

```apache
# Increase PHP upload limits
<IfModule mod_php.c>
    php_value upload_max_filesize 20M
    php_value post_max_size 20M
</IfModule>
<IfModule mod_php7.c>
    php_value upload_max_filesize 20M
    php_value post_max_size 20M
</IfModule>

<IfModule mod_rewrite.c>
    RewriteEngine On

    # Redirect all non-file/non-directory requests to index.php
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.php [QSA,L]
</IfModule>
```

---

## 🧪 4. Checklist de Teste e Validação em Produção

Após aplicar as alterações no servidor Apache, valide os seguintes acessos via navegador ou `curl`:

1. **Homepage (Página Inicial)**:
   - URL: `https://srvsave945.br-atacadao.corp/cotacao-atacadao/`
   - Expectativa: HTTP 200 OK, renderizando o `frontend/index.html`.

2. **Módulo Operador**:
   - URL: `https://srvsave945.br-atacadao.corp/cotacao-atacadao/operador`
   - Expectativa: HTTP 200 OK, renderizando o `frontend/operador/index.html`.

3. **Painel Administrativo**:
   - URL: `https://srvsave945.br-atacadao.corp/cotacao-atacadao/admin`
   - Expectativa: HTTP 200 OK, renderizando o `frontend/admin/index.html`.

4. **Endpoint da API**:
   - URL: `https://srvsave945.br-atacadao.corp/cotacao-atacadao/api/health`
   - Expectativa: HTTP 200 OK, retornando JSON `{"status":"ok", "timestamp":"..."}`.

5. **Arquivos Estáticos**:
   - URL: `https://srvsave945.br-atacadao.corp/cotacao-atacadao/assets/css/global.css`
   - Expectativa: HTTP 200 OK, retornando CSS com `Content-Type: text/css`.
