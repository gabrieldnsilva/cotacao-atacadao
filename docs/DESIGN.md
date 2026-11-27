---
name: Atacadão Operational Design System
description: Sistema de design pragmático de alta densidade, contraste assertivo e ergonomia operacional para o ecossistema Atacadão
colors:
  primary-deep: "#006d37"
  primary: "#27ae60"
  primary-hover: "#219150"
  secondary: "#db7612"
  secondary-dark: "#c66a0f"
  secondary-light: "#ff9233"
  neutral-bg: "#f0f4f8"
  neutral-surface: "#ffffff"
  neutral-surface-subtle: "#f8fafc"
  neutral-surface-mint: "#f4fbf1"
  neutral-text-main: "#2c3e50"
  neutral-text-muted: "#64748b"
  neutral-border: "#e2e8f0"
  status-success: "#198754"
  status-info: "#0dcaf0"
  status-danger: "#dc3545"
  status-highlight: "#fef08a"
typography:
  display:
    fontFamily: "'Inter', sans-serif"
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Inter', sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Inter', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "normal"
  body:
    fontFamily: "'Inter', 'Montserrat', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "'Inter', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.05em"
  barcode:
    fontFamily: "'Libre Barcode 39', cursive"
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 2
rounded:
  sm: "4px"
  md: "6px"
  base: "8px"
  lg: "12px"
  xl: "16px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral-surface}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.neutral-surface}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-action:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.neutral-surface}"
    rounded: "{rounded.md}"
    padding: "10px 24px"
  card-surface:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.neutral-text-main}"
    rounded: "{rounded.base}"
    padding: "24px"
  input-base:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.neutral-text-main}"
    rounded: "{rounded.base}"
    padding: "10px 14px"
---

# Design System: Atacadão Operational Design System

## Overview

**Creative North Star: "Pragmatismo Operacional (Eficiência em Alta Escala)"**

O Atacadão Operational Design System foi concebido para atender às realidades de alta demanda do setor atacadista e de autosserviço (Cash & Carry). Em ambientes operacionais, onde operadores, compradores e administradores processam centenas de cotações, faturamentos e importações de catálogos diariamente, a interface não pode ser um obstáculo ornamental: ela deve agir como uma extensão ergonômica, rápida e confiável do trabalho humano.

A filosofia visual rejeita layouts dispersos e transições desnecessariamente lentas. A identidade baseia-se na clareza estrutural, na legibilidade imediata de números e tabelas densas, e no contraste assertivo entre a solidez corporativa do Verde Institucional Atacadão (`#006d37` / `#27ae60`) e a urgência energética do Laranja de Ação (`#db7612`). Cada decisão de espaçamento, cor e elevação comunica função, estado e prioridade.

**Key Characteristics:**
- **Ergonomia Operacional:** Tipografia robusta em `Inter`, dados numéricos alinhados à direita e suporte nativo a código de barras (`Libre Barcode 39`).
- **Contraste Funcional Rigoroso:** O verde ancora a confiança institucional e a navegação; o laranja direciona ações irreversíveis ou de avanço de fluxo; alertas semânticos possuem bordas sólidas laterais de alto impacto.
- **Densidade Escaneável:** Tabelas e cards organizados para permitir leitura rápida de SKU, descrição, lote e valores totais sem fadiga visual.
- **Microinterações Táteis:** Feedback de foco com anel verde suave (`0 0 0 3px rgba(39, 174, 96, 0.15)`), estados ativos com elevação sutil e transições velozes (150ms - 200ms).

---

## Colors

A paleta é fundamentada na tradição visual do Atacadão, combinando verdes florestais com laranja comercial, ancorados em superfícies cinza-ardósia neutras e funcionais.

```
+-------------------+   +-------------------+   +-------------------+
|   Primary Deep    |   |      Primary      |   |     Secondary     |
|      #006d37      |   |      #27ae60      |   |      #db7612      |
|  Verde Florestal  |   |   Verde Esmeralda |   |   Laranja Ação    |
+-------------------+   +-------------------+   +-------------------+
```

### Primary
- **Verde Florestal Profundo (`#006d37`):** Utilizado em barras de navegação superiores, cabeçalhos de alto nível e fundos de destaque (Hero/Topbars institucionais). Comunica estabilidade, autoridade e a marca Atacadão.
- **Verde Esmeralda Operacional (`#27ae60`):** Cor primária da aplicação. Utilizada em botões primários, ícones ativos, bordas de cards em destaque e badges de sucesso.
- **Verde Esmeralda Hover (`#219150`):** Estado de hover e interação direta com botões primários.

### Secondary (Ação & Conversão)
- **Laranja Atacadão Ação (`#db7612`):** Cor de ação de alta prioridade. Utilizada na tipografia da marca, em botões de faturamento/finalização (`.btn-action`), destaques de conversão e elementos de atalho operacional.
- **Laranja Intenso Sombra (`#c66a0f`):** Gradiente e estado hover do botão de ação (`linear-gradient(90deg, #db7612, #c66a0f)`).
- **Laranja Vibrante (`#ff9233`):** Ponto de luz para gradientes secundários e destaques visuais em landing pages.

### Neutral
- **Fundo de Página Neutro (`#f0f4f8` / `#f4f7f6`):** Tom cinza-azulado calmo que reduz a fadiga ocular durante turnos prolongados em comparação ao branco puro (#ffffff).
- **Superfície Branca (`#ffffff`):** Fundo para cards, tabelas, modais, inputs e painéis de dados.
- **Superfície Suave / Sidebar (`#f8fafc`):** Utilizada em cabeçalhos de tabela (`thead`), barras laterais e rodapés de resumo.
- **Superfície Menta Sutil (`#f4fbf1` / `#ecfdf5`):** Fundo para itens selecionados, inputs em foco e hover de navegação ativa.
- **Texto Principal (`#2c3e50`):** Azul-ardósia profundo com excelente contraste em superfícies claras.
- **Texto Secundário / Muted (`#64748b` / `#6c757d`):** Utilizado para labels, metadados, instruções auxiliares e rótulos de colunas.
- **Borda Estrutural (`#e2e8f0`):** Divisórias de tabelas, contornos de cards e separadores de seção.

### Semantic Feedback
- **Status Sucesso (`#198754`):** Confirmação de upload, produtos validados e operações concluídas.
- **Status Informativo (`#0dcaf0`):** Contexto da cotação, dicas de busca e badges de aviso operacional (`--status-info-bg: #e0f7fa`).
- **Status Perigo / Erro (`#dc3545`):** Alertas de falha de conexão, campos obrigatórios não preenchidos ou exclusão de registros.
- **Destaque de Totais / Atenção (`#fef08a`):** Amarelo-canário suave para caixas de valor total (`.total-display-box`) e linhas destacadas em conferência (`.row-highlight`).

### Named Rules
**A Regra da Dualidade Verde-Laranja.** O Verde (`#006d37` / `#27ae60`) representa a estrutura, a navegação institucional e o ambiente de trabalho seguro. O Laranja (`#db7612`) é reservado exclusivamente para o logotipo da marca e para o gatilho de avanço ou conclusão de negócio (gerar cotação, emitir pedido, faturar). Nunca use laranja para ações secundárias ou cancelamentos.

**A Regra da Borda Lateral Semântica.** Alertas de sistema e cards de métrica crítica devem aplicar uma borda esquerda sólida de `4px` a `6px` com a cor semântica do estado, permitindo identificação imediata na visão periférica do operador.

---

## Typography

A tipografia combina a precisão geométrica e neutra da família `Inter` com a legibilidade de alta velocidade da `Montserrat` para termos institucionais, além da fonte especializada `Libre Barcode 39` para renderização operacional de códigos de barras.

```
Inter (Geométrica / Operacional)  +  Libre Barcode 39 (Automação / EAN)
```

**Display Font:** `'Inter', sans-serif`
**Body Font:** `'Inter', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif`
**Barcode Font:** `'Libre Barcode 39', cursive`
**Character:** Racional, técnica, de leitura desobstruída e alta definição em telas de resolução padrão de armazéns e escritórios.

### Hierarchy
- **Display** (Weight 800, `3.5rem / 56px`, Line-height `1.1`): Hero titles em portais de entrada e boas-vindas institucionais.
- **Headline** (Weight 700, `2.25rem / 36px`, Line-height `1.2`): Títulos de seções principais em dashboards e landing pages.
- **Page Title** (Weight 800-900, `2rem / 32px`, Line-height `1.2`, Uppercase): Cabeçalhos operacionais com status ("PEDIDO PARA FATURAR").
- **Title / Card Heading** (Weight 700-900, `1.25rem - 1.5rem`, Line-height `1.3`): Títulos de cards de métricas, modais e seções de login.
- **Body / Content** (Weight 400-500, `0.875rem - 1rem`, Line-height `1.5`): Textos corridos, células de tabela de produtos e descrições.
- **Label / Overline** (Weight 600-700, `0.75rem / 12px`, Letter-spacing `0.05em - 1px`, Uppercase): Cabeçalhos de colunas de tabela (`th`), rótulos de campos (`label`) e subtítulos institucionais.
- **Data Total / Metric** (Weight 800-900, `1.5rem - 2.5rem`, Line-height `1.1`): Valores monetários (R$), contadores de itens e faturamento total.
- **Barcode** (Weight 400, `3rem / 48px`, Line-height `2`): Renderização legível de código de barras para leitura por pistola óptica / scanner em mesa de conferência.

### Named Rules
**A Regra da Caixa Alta em Cabeçalhos de Dados.** Todos os cabeçalhos de tabela (`th`), subtítulos de cards de estatísticas (`.stat-label`) e rótulos de contexto operacional devem ser formatados em `uppercase`, peso 700 e `letter-spacing: 0.05em`. Isso garante separação visual nítida entre o dado dinâmico e o rótulo da coluna.

**A Regra do Alinhamento Financeiro.** Valores monetários, quantidades fracionadas e totais sempre devem ser alinhados à direita (`text-align: right`) e formatados em peso semibold ou bold (600/800).

---

## Layout

O sistema de layout atende a três necessidades distintas:
1. **Portal Público / Landing (Persuade):** Grid fluido com Hero impactante, Bento Grid de 3 colunas para recursos (`repeat(3, 1fr)`) e faixa de métricas de 4 colunas.
2. **Backoffice / Gestão (Operate - Admin):** Estrutura fixa com Topbar fixa (`64px`), Sidebar lateral recolhível (`260px`) e área central fluida com limite de leitura (`max-width: 1200px`).
3. **Mesa Operacional / PDV (Operate - Operator):** Layout expansivo de largura total (`.operator-shell` com `max-width: 1440px`), barra superior compacta, barra de contexto (Cliente, Cupom, Data e Indicador de Frescor do Catálogo) e tabela operacional contínua com rodapé fixo de somatório.

### Breakpoints Padrão
- **sm:** `576px` (Mobile portrait)
- **md:** `768px` (Tablets e coletores móveis - a sidebar recolhe e o grid do hero empilha)
- **lg:** `992px` (Telas de laptops compactos)
- **xl:** `1200px` (Desktops padrão)
- **xxl:** `1440px` (Estações de trabalho operacionais multi-monitor)

### Grid & Espaçamento
A métrica de espaçamento é estritamente baseada no multiplicador de `8px`:
- `4px` (`spacing.xs`): Gaps microscópicos, padding interno de badges.
- `8px` (`spacing.sm`): Gaps entre ícone e texto, espaçamento de formulários densos.
- `16px` (`spacing.md`): Padding padrão de células de tabela, botões e margens internas.
- `24px` (`spacing.lg`): Padding interno de cards e stat widgets.
- `32px` (`spacing.xl`): Gaps entre seções operacionais.
- `48px` - `64px` (`spacing.xxl`): Espaçamento de topo em headers e landing pages.

---

## Elevation & Depth

O sistema utiliza elevação sutil baseada em luz suave e difusa, complementada por camadas de superfície tonais em vez de sombras pesadas ou skeumorfismo.

```
Flat Base (0) -> Card Layer (1) -> Context Bar (2) -> Dropdown / Modal (3) -> Loading (4)
```

### Shadow Vocabulary
- **Subtle Surface (`0 1px 3px rgba(0, 0, 0, 0.05)`):** Usada em barras de navegação superiores e divisores sutis de seção.
- **Base Card Shadow (`0 6px 18px rgba(0, 0, 0, 0.08)`):** A sombra padrão do sistema (`--shadow-base`). Aplicada em `.card`, `.stat-card`, `.table-card` e `.context-info-card`.
- **Floating / Elevated Modal (`0 20px 40px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.05)`):** Utilizada no card de login central e em janelas de diálogo do SweetAlert2.
- **Action Button Glow (`0 4px 12px rgba(219, 118, 18, 0.3)`):** Sombra colorida aplicada exclusivamente no `.btn-action` para projetar calor e prioridade de clique. Hover intensifica para `0 6px 16px rgba(219, 118, 18, 0.4)`.
- **Autocomplete Flyout (`0 10px 25px rgba(0, 0, 0, 0.1)`):** Sombra projetada do dropdown de resultados de busca de mercadorias (`.search-results`).
- **Focus Ring Glow (`0 0 0 3px rgba(39, 174, 96, 0.15)`):** Anel de foco acessível para campos de formulário e inputs operacionais.

### Named Rules
**A Regra da Camada Tonal Preferencial.** Para separar elementos em uma mesma página operacional, priorize alternar entre o fundo da página (`#f0f4f8`), superfícies de cartão (`#ffffff`) e cabeçalhos em cinza sutil (`#f8fafc`), em vez de adicionar múltiplas sombras concorrentes.

---

## Shapes

A linguagem de formas do Atacadão equilibra modernidade profissional com estabilidade institucional.

- **Bordas de Cards & Superfícies:** Raio base de `8px` (`--border-radius-base`), podendo expandir para `12px` - `16px` em cards de destaque ou no painel de login.
- **Bordas de Botões e Controles:** Raio de `6px`. Garante um aspecto firme e industrial sem parecer agressivo nem excessivamente arredondado.
- **Bordas Pílula (`999px` / `20px`):** Reservadas exclusivamente para badges oficiais de status (`.badge-official`), botão de retorno rápido (`.btn-back-home`) e tags de chip.
- **Contorno Suave:** Linha sólida de `1px solid rgba(0, 0, 0, 0.05)` ou `1px solid #e2e8f0` para manter contraste mesmo em monitores corporativos com calibração imperfeita de gama.

---

## Components

### 1. Brand Lockup
A assinatura canônica da marca Atacadão na interface.
- **Estrutura:** Logo ícone quadrado de `38px x 38px` (ou `48px` em login), com canto suave e leve drop-shadow (`0 2px 4px rgba(0,0,0,0.12)`).
- **Tipografia:** Duas linhas compactas (`line-height: 1.1`). Linha superior "ATACADÃO" em `font-weight: 900`, cor `#db7612` ou `#006d37`. Linha inferior (subtítulo do portal: "Cotações", "Painel Admin", "Portal de Gestão") em `font-size: 0.75rem`, `font-weight: 700`, uppercase, cor `#27ae60`.
- **Interação:** No hover, eleva `transform: translateY(-1px)` e o logo rotaciona levemente (`scale(1.05) rotate(-3deg)`).

### 2. Botões (Buttons)
- **Primary Button (`.btn-primary`):**
  - Fundo: `#27ae60` | Texto: `#ffffff` | Raio: `6px` | Peso: `600` | Padding: `8px 16px`.
  - Hover: `#219150`. Sem borda externa.
- **Action CTA Button (`.btn-action`):**
  - Fundo: `linear-gradient(90deg, #db7612, #c66a0f)` | Texto: `#ffffff` | Raio: `6px` | Peso: `700`.
  - Sombra: `0 4px 12px rgba(219, 118, 18, 0.3)`.
  - Hover: Opacidade 0.95 e sombra `0 6px 16px rgba(219, 118, 18, 0.4)`.
  - Uso: Finalizar Cotação, Emitir Pré-Pedido, Iniciar Operação.
- **Outline Primary (`.btn-outline-primary`):**
  - Borda: `2px solid #27ae60` | Texto: `#27ae60` | Fundo: transparente | Peso: `600`.
  - Hover: Fundo `#27ae60` com texto `#ffffff`.
- **Navigation Pill Button (`.btn-back-home`):**
  - Fundo: `#f8fafc` | Borda: `1px solid #cbd5e1` | Raio: `20px` | Texto: `#475569`.
  - Hover: Texto `#27ae60`, fundo `#ecfdf5`, borda `#a7f3d0`.

### 3. Cards & Stat Containers
- **Card Padrão (`.card`, `.table-card`):**
  - Fundo: `#ffffff` | Borda: `1px solid rgba(0,0,0,0.05)` | Raio: `8px` | Sombra: `0 6px 18px rgba(0,0,0,0.08)`.
- **Stat Metric Card (`.stat-card`):**
  - Borda lateral esquerda: `4px solid #27ae60` (ou `#0dcaf0` para informativos).
  - Label: `0.75rem`, uppercase, `#64748b`, peso 600.
  - Valor: `1.5rem` a `2.5rem`, `#2c3e50`, peso 800.

### 4. Campos de Entrada (Inputs & Search)
- **Base Input (`.form-control`, `.operator-input`):**
  - Fundo: `#ffffff` ou `#f4fbf1` (fundo menta sutil para destaque operacional).
  - Borda: `1px solid #e2e8f0` | Raio: `6px` a `12px` | Padding: `10px 14px`.
  - Focus: Borda `#27ae60` e `box-shadow: 0 0 0 3px rgba(39, 174, 96, 0.15)`.
- **Search Input com Ícone Interno (`.search-container`):**
  - Ícone posicionado com `absolute`, `left: 1rem`, cor `#64748b`.
  - Input com padding esquerdo expandido (`2.75rem`).
- **Preço Editável Inline (`.price-input`):**
  - Em repouso: transparente com borda transparente, peso 700, alinhado à direita.
  - No hover/focus: borda `1px solid #27ae60` e fundo branco com raio de `4px`.

### 5. Tabelas Operacionais de Alta Densidade (`.operator-table`)
- **Thead:** Fundo `#f8fafc`, borda inferior `1px solid #e2e8f0`.
- **Th:** Padding `1rem`, `font-size: 0.75rem`, `font-weight: 700`, uppercase, cor `#2c3e50`.
- **Td:** Padding `0.75rem 1rem`, alinhamento vertical ao centro.
- **Linha em Destaque (`.row-highlight`):** Fundo amarelo translúcido `rgba(254, 240, 138, 0.15)`.
- **Barcode Cell (`.font-barcode`):** Renderiza código de barras em 48px centralizado.

### 6. Caixas de Somatório e Totais (`.total-display-box`)
- Fundo: `#fef08a` | Borda: `1px solid #e2e8f0` | Padding: `0.5rem 1.5rem`.
- Label: `1.125rem`, peso 800, uppercase ("TOTAL DO PEDIDO:").
- Valor: `1.75rem` a `2rem`, peso 900, `#2c3e50`.

### 7. Barra de Contexto Operacional (`.context-bar`)
- Card horizontal com campos integrados de Cliente (`#client-name-input`), Quantidade de Cupons e Data formatada.
- **Indicador de Frescor do Catálogo (`#catalog-freshness-badge`):** Cápsula de borda completa + tint suave exibindo status da última carga do catálogo (`freshness-ok` em verde menta `#ecfdf5` quando atualizado hoje, `freshness-stale` em âmbar `#fffbeb` quando de data anterior, `freshness-error` em vermelho `#fef2f2` quando vazio/indisponível), acompanhada de botão discreto de atualização manual.
- Badge informativo lateral de status da operação (`.status-badge-info`) com borda ciano de `5px` (`border-left: 5px solid #0dcaf0`).

### 8. Área de Upload / Dropzone (`.upload-area`)
- Borda: `2px dashed rgba(39, 174, 96, 0.4)` | Fundo: `#fcfdfc` | Raio: `8px`.
- Interação: No hover, borda `#27ae60`, fundo `#f1f9f4` e `transform: translateY(-2px)`.
- Ícone: Tamanho `3rem`, cor `#27ae60`.

### 9. Feedback Semântico & Alertas (`.alert`)
- `.alert-success`: Borda esquerda `4px solid #198754`.
- `.alert-info`: Borda esquerda `4px solid #0dcaf0`.
- `.alert-danger`: Borda esquerda `4px solid #dc3545`.

---

## Do's and Don'ts

### Do:
- **Do** utilizar o Verde Institucional (`#006d37` / `#27ae60`) para toda a estrutura de navegação, status ativo e ações primárias de rotina.
- **Do** reservar o Laranja (`#db7612`) exclusivamente para o logotipo e para botões de ação final/conversão (`.btn-action`).
- **Do** manter valores monetários e numéricos sempre alinhados à direita com peso 600 ou superior.
- **Do** usar cabeçalhos de coluna e labels em `uppercase` com `letter-spacing: 0.05em`.
- **Do** fornecer feedback visual em até 200ms para qualquer ação do operador (hover, foco, inclusão de item).
- **Do** utilizar o anel de foco verde `rgba(39, 174, 96, 0.15)` em todos os inputs acessíveis via teclado.

### Don't:
- **Don't** utilizar azul puro ou roxo para ações principais; isso descaracteriza a identidade de marca do Atacadão.
- **Don't** aplicar fundos cinzas escuros no corpo das tabelas operacionais; o operador necessita de máximo contraste para digitação e conferência.
- **Don't** utilizar animações com duração superior a 250ms em telas operacionais e de PDV; agilidade é prioritária.
- **Don't** ocultar informações essenciais de SKU, código de barras e estoque dentro de tooltips em tabelas de cotação.
- **Don't** misturar múltiplos raios de borda arbitrários; mantenha-se na escala canônica (`4px`, `6px`, `8px`, `12px`, `999px`).
- **Don't** remover a borda esquerda sólida nos alertas de sistema; ela é o indicador visual imediato de conformidade ou erro.
