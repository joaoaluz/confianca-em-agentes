---
version: alpha
name: Agenda Clara
description: Agendamento de consultas de fisioterapia. Exemplo preenchido; troque tudo pelo seu produto.
colors:
  primary: "#1F2A2E"
  secondary: "#56666B"
  tertiary: "#2F6F5E"
  on-tertiary: "#FFFFFF"
  error: "#B3261E"
  on-error: "#FFFFFF"
  light:
    surface: "#F6F7F5"
    surface-raised: "#FFFFFF"
  dark:
    surface: "#121817"
    surface-raised: "#1B2321"
    on-surface: "#E4E9E7"
    on-surface-muted: "#9AA8A4"
    tertiary: "#6FBFA6"
    on-tertiary: "#0D1F1A"
    error: "#F2B8B5"
    on-error: "#601410"
typography:
  display:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.01em
  headline:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.3
  numeric:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: '"tnum" 1'
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
rounded:
  sm: 6px
  md: 10px
  lg: 16px
  full: 9999px
components:
  page:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.primary}"
  page-muted:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.secondary}"
  card:
    backgroundColor: "{colors.light.surface-raised}"
    textColor: "{colors.primary}"
    rounded: "{rounded.lg}"
  button-primary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    rounded: "{rounded.md}"
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-error}"
    rounded: "{rounded.md}"
  page-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
  page-dark-muted:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface-muted}"
  card-dark:
    backgroundColor: "{colors.dark.surface-raised}"
    textColor: "{colors.dark.on-surface}"
    rounded: "{rounded.lg}"
  button-primary-dark:
    backgroundColor: "{colors.dark.tertiary}"
    textColor: "{colors.dark.on-tertiary}"
    rounded: "{rounded.md}"
  button-danger-dark:
    backgroundColor: "{colors.dark.error}"
    textColor: "{colors.dark.on-error}"
    rounded: "{rounded.md}"
---

# Agenda Clara

<!-- Modelo preenchido com um produto de exemplo. Troque tudo. Os títulos das seções ficam em
inglês porque são os nomes que o formato DESIGN.md e o linter reconhecem. -->

## Overview

**O produto:** pacientes marcam, remarcam e confirmam consultas de fisioterapia. Muitos têm mais
de 60 anos e usam o celular com a fonte grande.

**A tarefa de cada tela:** saber quando é a próxima consulta e mudar isso em dois toques.

**Personalidade:** calma, precisa, acolhedora.
**Não é:** corporativa, infantil, "tecnológica".

**Referências** (prints em `docs/design/referencias/`):
- Um bilhete de trem: a data e a hora são o maior elemento da página, o resto é secundário.
- O app Calendário do sistema: horários alinhados em coluna, sem enfeite.
- A Atkinson Hyperlegible, desenhada pelo Braille Institute para leitores com baixa visão: é a
  razão de a fonte ter sido escolhida.

**O lugar ousado:** o cartão "Próxima consulta", com a data e a hora em `display`, como num bilhete.
É o único elemento grande da tela. Todo o resto é quieto.

## Colors

- **Tinta (primary):** texto principal e títulos.
- **Ardósia (secondary):** texto de apoio, legendas, horários passados.
- **Verde-sálvia (tertiary):** só a ação principal da tela. Uma por tela.
- **Erro (error):** só erro e ação destrutiva, sempre junto de texto (nunca só a cor).
- **Superfícies:** `surface` é o fundo; `surface-raised` é o cartão. No escuro, quanto mais
  elevada a superfície, mais clara.
- **Bordas:** a cor do texto a 16% (`color-mix`), nunca um cinza novo. O contorno de campo usa a
  cor do texto a 58% (`borda-campo`), para ter 3:1 contra o fundo (WCAG 1.4.11).
- **Sem gradiente de enfeite, sem brilho, sem vidro.** O único gradiente é a luz do botão (`relevo`).

## Typography

Uma família só, a Atkinson Hyperlegible Next, em dois pesos: 400 no texto e 700 nos títulos.
Os números de horário e de valor usam algarismos tabulares (`numeric`), para alinharem em coluna.
O corpo tem 17 px, não 16, porque o público lê com dificuldade. Linhas de até 70 caracteres.
Títulos com `text-wrap: balance`, parágrafos com `text-wrap: pretty`. No tema, os tamanhos vão
em `rem` e as entrelinhas sem unidade. A fonte é hospedada no próprio projeto, sem CDN de
terceiros.

## Layout

- Celular primeiro. A agenda cabe numa coluna de até 40 rem; no computador, a lista de horários
  ganha uma segunda coluna.
- Espaços da escala (`xs` a `xl`): perto o que é da mesma coisa, longe o que não é.
- Alvos de toque com pelo menos 44 × 44 px no celular e 24 × 24 px no computador.
- Respeitar as áreas seguras (`env(safe-area-inset-*)`) em tudo que é fixo na tela.

## Elevation & Depth

A luz vem de cima: o botão sobe, o campo afunda. Três níveis de elevação: o cartão
(`shadow-baixa`), o que flutua sobre a página, como menus e a barra fixa (`shadow-media`), e o
que fica por cima de tudo, como sheet e toast (`shadow-alta`). Sombras em duas camadas,
tingidas com o tom da tinta. Botão principal com `relevo` (realce no topo, luz de 3 a 6%,
afunda ao apertar); campo com `afundado`. No modo escuro a elevação vem da superfície mais clara
e de um realce de 1 px no topo.

## Shapes

- `sm`: campos e etiquetas. `md`: botões. `lg`: cartões e sheets. `full`: só avatar.
- Raio aninhado: o de dentro é menor ou igual ao de fora.

## Motion & Micro-interaction

O CLI 0.4.0 do formato ainda ignora o bloco `motion` do YAML, por isso os tokens de movimento
ficam nesta tabela e no tema.

| Token | Duração | Curva | Uso |
|---|---|---|---|
| `state-change` | 120 ms | `cubic-bezier(0.23, 1, 0.32, 1)` | Toque, troca de estado de botão e chave |
| `surface-enter` | 220 ms | `cubic-bezier(0.23, 1, 0.32, 1)` | Menu, popover, toast entrando |
| `surface-exit` | 160 ms | `cubic-bezier(0.23, 1, 0.32, 1)` | Saindo: mais rápido que a entrada |
| `sheet` | 400 ms | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheet e gaveta |
| `expand` | 250 ms | `cubic-bezier(0.23, 1, 0.32, 1)` | "Mostrar mais": o bloco recolhido abre no lugar |

- **Move:** o que responde ao toque da pessoa; o que entra e sai da tela.
- **Não move:** a lista ao rolar, os cartões ao passar o mouse, nada que se repete o dia todo.
- **Um momento só:** a confirmação da consulta marcada (o cartão "Próxima consulta" aparece).
- Só `transform` e `opacity`; a altura, só no `expand`, pela classe `recolhivel` do tema. Com
  "reduzir movimento" ligado, fica só o esmaecer.

## Voice & Content Strategy

- Português do Brasil, frases curtas, verbo no botão: "Marcar horário", "Remarcar", "Cancelar
  consulta". O aviso repete o verbo: "Consulta remarcada".
- Um nome para cada coisa: é sempre "consulta", nunca "sessão" numa tela e "agendamento" na outra.
- Datas por extenso no destaque ("Terça, 3 de dezembro, 14:30") e curtas nas listas ("03/12,
  14:30"). Tudo com `Intl`, em `pt-BR`.
- Erro diz o que houve e o que fazer: "Esse horário acabou de ser ocupado. Escolha outro abaixo."
  Sem "Ops!" e sem pedir desculpa.
- Tela vazia convida a agir: "Você não tem consultas marcadas." + botão "Marcar horário".

## Components

- Use os componentes de `src/components/ui/`. Componente novo entra lá, com uma história por
  estado.
- Estados obrigatórios de toda tela: carregando (esqueleto com o formato do conteúdo), vazio,
  erro, lista longa, texto longo (nome de 60 caracteres), sem conexão.
- Observação que passa de 4 linhas no cartão da consulta recolhe com o `Recolhivel`. Data, hora,
  local e profissional nunca recolhem.
- Ação destrutiva pede confirmação ou oferece "Desfazer".

## Do's and Don'ts

- Faça: uma ação em destaque por tela.
- Faça: horário sempre com algarismos tabulares.
- Não faça: cartão dentro de cartão.
- Não faça: rótulo em caixa alta acima dos títulos.
- Não faça: ícone sem texto, exceto os universais (fechar, voltar), e sempre com nome acessível.
- Não faça: emoji no lugar de ícone.
