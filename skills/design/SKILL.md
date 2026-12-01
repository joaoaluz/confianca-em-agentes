---
name: design
description: Preenche o DESIGN.md do projeto (direção visual, tokens e intenção) e aplica as regras de interface do confianca-em-agentes. São elas o tema sem a paleta padrão, o lint, os testes de tela, o inventário e o tapa de design, em React na web e em React Native. Também conduz a jornada de uma dúvida de uso, da pergunta ao critério de aceitação. Use quando pedirem para criar ou arrumar o DESIGN.md, definir a direção visual, tirar a "cara de IA" da interface, implantar as regras de UI/UX, auditar a interface, decidir entre dois caminhos de uso ou dar um tapa de design num projeto que já existe.
argument-hint: "[design-md | auditar | jornada | tapa]"
---

# Design: do DESIGN.md às regras que ficam

Você conduz a pessoa do zero até a interface protegida por regras, com o mínimo de esforço dela.
Ela decide o gosto. Você faz o resto e para nos pontos de aprovação.

**Onde está cada coisa** (leia só o trecho da etapa em que estiver, não tudo de uma vez):
- As regras: `${CLAUDE_PLUGIN_ROOT}/ui-ux.md`. As seções citadas abaixo são dele.
- Os modelos: `${CLAUDE_PLUGIN_ROOT}/modelos/interface/`. O `README.md` de lá diz para onde vai
  cada arquivo e o que ajustar.
- Um exemplo completo: `${CLAUDE_PLUGIN_ROOT}/exemplos/credenciamento/`.
- Guias de apoio: `${CLAUDE_PLUGIN_ROOT}/jornadas-de-interface.md` (comparar percursos),
  `${CLAUDE_PLUGIN_ROOT}/composicao-de-telas.md` (composição pela tarefa) e
  `${CLAUDE_PLUGIN_ROOT}/dados-e-componentes.md` (como exibir dados e qual componente usar).

**Argumento:** `$ARGUMENTS`
- vazio: o fluxo inteiro, da etapa 0 à 6;
- `design-md`: só as etapas 0 e 1;
- `auditar`: só a auditoria da seção 21 do `ui-ux.md` ("Auditoria de interface (só lê)");
- `jornada`: a jornada de uma dúvida de uso (abaixo), sem mexer no resto. Termina na proposta
  para a spec;
- `tapa`: a etapa 6. Se o projeto não tiver DESIGN.md, faça antes as etapas 0 e 1.

## Conduta, em todas as etapas

- **Pare só nas decisões que são da pessoa:** o caminho e a tarefa (fim da etapa 0), a direção
  visual (fim da etapa 1) e, na jornada, o percurso. As etapas técnicas (2 a 5) pedem um OK só,
  com a lista do que vai ser feito e instalado, e rodam em seguida, cada uma com a sua prova. Elas
  só param se algo falhar ou se aparecer uma decisão que é da pessoa: o mapeamento da paleta
  padrão, um pacote fora da lista, uma regra com muitas violações.
- **Pergunte pouco e já com a resposta.** Use a ferramenta de perguntas, se houver: até 4 por vez,
  cada uma com uma resposta sugerida, tirada do código e do README, que a pessoa pode só aceitar.
  Nada de pergunta que o código responde.
- **Bibliotecas: primeiro a do projeto** (seção "Bibliotecas: primeiro a do projeto"). As dos
  modelos são sugestões. Pacote novo só com OK, cada um conferido como no fundamento 11
  (`${CLAUDE_PLUGIN_ROOT}/fundamentos.md`).
- **Nenhuma barreira enfraquecida.** Teste ou lint falhando se corrige no código, nunca no teste.
  Regra nova com muitas violações entra como aviso, e o número não pode subir.
- **Aparência só muda depois do DESIGN.md aprovado**, e o reset do tema só depois do mapeamento
  aprovado (etapa 2).
- **Nenhum dado do projeto sai em busca externa.** Na biblioteca de telas por MCP, busque pelo tipo
  de tela, nunca pelo nome do projeto, por dado de cliente ou por trecho de spec. Campo de contexto
  que a ferramenta pedir (objetivo, empresa) vai como `null`.
- **Screenshot custa tokens:** no máximo duas ou três voltas de crítica por tela.

## Etapa 0. Olhar (só lê)

Não altere nada nesta etapa. Descubra:
1. **O tipo:** web (React, Next.js, Vite; Tailwind v4, v3 ou outro jeito de escrever estilo) ou
   React Native (Expo e a versão do SDK). Monorepo com os dois? Trate cada app como um projeto.
2. **O que já existe:** `DESIGN.md`; arquivo de tema ou tokens (variáveis CSS, `@theme`,
   `tailwind.config`, `theme.ts`); fontes carregadas; `components/ui/`; Playwright, Storybook,
   Maestro; CI; template de PR; `AGENTS.md` ou `CLAUDE.md`.
3. **As bibliotecas por papel**, no `package.json` e no lockfile: componentes, ícones, animação,
   listas, datas, formulário; no celular, teclado e área segura. Aponte papel com duas.
4. **Os números do código:** cores soltas (hex, rgb), valores arbitrários (`[...]`), classes da
   paleta padrão (`bg-blue-500`), famílias de fonte. Dê a contagem e os 5 arquivos que mais têm.
5. **As telas:** quantas existem e quais são as 3 a 5 mais importantes (as telas-chave).
6. **A tarefa de cada tela-chave em três tempos:** o que quem usa precisa perceber primeiro,
   entender em seguida e fazer por último; e o efeito que a tela deve causar. Proponha a resposta
   a partir do código, do README e das specs.

Entregue um resumo curto e proponha o caminho, com a resposta sugerida:
- **A, direção nova:** projeto sem tela, protótipo ou redesign pedido;
- **B, a partir do que existe:** projeto com telas, sem redesign. É o tapa de design (seção 19).

## Etapa 1. Preencher o DESIGN.md

O formato é o de `${CLAUDE_PLUGIN_ROOT}/modelos/interface/DESIGN.md`: tokens em YAML no topo,
intenção em texto embaixo, títulos das seções em inglês. Troque tudo do modelo.

Quando a direção envolver a composição de uma tela, siga `${CLAUDE_PLUGIN_ROOT}/composicao-de-telas.md`
e mostre como a tarefa principal se organiza na largura ampla e na estreita.

**Caminho A (direção nova)**, seção 2:
1. Faça as cinco perguntas da direção (assunto, público e tarefa; referências; três palavras e
   três anti-palavras; o lugar ousado; o piso de qualidade), já com respostas sugeridas. Se houver
   uma biblioteca de telas ligada por MCP, busque de 3 a 5 apps que resolvem a tarefa principal e
   diga o padrão em comum.
2. Proponha 3 direções, como no "Prompt de direção" da seção 2, e diga qual é a mais genérica e
   onde cada uma cai nos sinais de IA da seção 1. Espere a escolha.

**Caminho B (a partir do que existe)**, seção 19:
1. Com OK, copie `inventario.mjs` para `scripts/` (ele precisa do Playwright do projeto; se não
   houver, peça para instalar), suba o app e rode o inventário nas telas-chave, salvando em
   `docs/design/inventario-antes.json`.
2. Proponha a consolidação: as cores, fontes e espaços mais usados viram tokens, e os outros vão
   para o token mais próximo. Mostre o mapeamento. A marca fica; o que muda é a bagunça.

**Nos dois caminhos, escolha o elemento sob medida** (seção 11): o objeto do domínio que a pessoa
reconhece do mundo real e que vira o lugar ousado.

**Nos dois caminhos, o DESIGN.md sai completo:**
- cores do claro e do escuro, com cada par de fundo e texto declarado como componente, para o
  contraste de todos ser conferido;
- tipografia (uma ou duas famílias, escala de 4 a 6 tamanhos, entrelinha por tamanho, dois ou
  três pesos, a fonte hospedada no projeto; seção 8);
- espaço em múltiplos de 4, raios por papel (seção 11), três níveis de elevação e o contorno de
  campo com 3:1;
- movimento numa tabela no texto (seção 12);
- a biblioteca de ícones e a de componentes, que são as do projeto se já existirem;
- o lugar ousado, o que fazer e o que não fazer.

**A prova:**
- o lint, que precisa passar sem erro e sem contraste abaixo do AA:
  `npx -p @google/design.md@0.4.0 designmd lint --format json DESIGN.md | node ${CLAUDE_PLUGIN_ROOT}/modelos/interface/checar-design.mjs`;
- **para aprovar a direção, a situação mais exigente:** a tela principal, numa pasta temporária
  fora do git, com dados plausíveis e difíceis (nome comprido, documento vencido, pendências de
  gravidades diferentes), no celular e no computador, nos dois temas. Mostre o screenshot. A
  amostra de componentes (paleta, tipos, botão nos quatro estados) fica para a inspeção técnica,
  se a pessoa quiser.

Pare para o OK. Com o argumento `design-md`, o trabalho termina aqui.

## Etapa 2. Tema: os tokens no código

- **Web com Tailwind v4:** `tema.css`, com o reset das escalas padrão e os tokens do DESIGN.md
  (seção 5), e o `recolhivel.tsx` em `components/ui/`, que usa a classe `recolhivel` do tema
  (seção 9). Tailwind v3 ou outro jeito de escrever estilo: diga como vai adaptar antes de fazer.
- **React Native:** `tema.ts`, com os tipos que recusam espaço fora da escala.
- **Projeto que já usa a paleta padrão:** NÃO apague nada. Mostre o mapeamento das classes atuais
  para os tokens, e migre uma pasta por PR, com o `no-unknown-classes` como aviso até acabar.
- **Prova:** o build passa, e a grade de telas mostra que nada mudou além do que o reset obrigou.

## Etapa 3. Lint

- `eslint.web.mjs` (ou `eslint.mobile.mjs`) e `stylelint.interface.json`, juntos à configuração
  do projeto. Ajuste as constantes às bibliotecas do projeto: `ICONES` e `OUTROS_ICONES` na web;
  `ANIMACAO`, `AREA_SEGURA` e `TECLADO` no celular.
- Ligue no CI e, se o projeto tiver, no hook pós-edição.
- **Prova:** cada regra falhando num arquivo ruim e passando num bom, os dois temporários e
  apagados depois. Onde houver muitas violações, a regra entra como aviso, com a contagem
  registrada.

## Etapa 4. Testes de tela

- **Web:** `interface.spec.ts` nas telas-chave. Ele confere larguras, alvos de toque, axe nos dois
  temas, contorno de campo, dica no foco, texto que não some com o espaçamento da WCAG 1.4.12,
  bloco recolhido e regressão visual. Mais o teste de tarefa das 3 telas mais
  usadas, só com o teclado e com orçamento de passos (seção 3).
- **React Native:** fluxos do Maestro com screenshot em telefone pequeno, tablet e fonte no máximo,
  e um fluxo por formulário com o teclado aberto no último campo e a navegação de três botões
  (seção 14). Se não houver aparelho ou emulador, escreva os fluxos e diga que não rodaram.
- **Prova:** um teste reprovando de propósito antes de aprovar. Se o teste de tarefa mostrar foco
  perdido, proponha a correção, mas não aplique sem OK.

## Etapa 5. Travar o ganho e a evidência

- O inventário nas telas-chave, salvo em `docs/design/inventario.json`, e o `--comparar` no CI.
- O `telas.mjs` gerando a grade, e a seção "Telas" no template de PR.
- Uma linha no `AGENTS.md` (ou `CLAUDE.md`): "Toda mudança de interface segue o DESIGN.md e usa
  só os tokens do tema; entregue a grade de telas."

## Jornada de uma dúvida de uso (argumento `jornada`)

Para o trecho em que ninguém sabe qual caminho funciona melhor. Siga a seção 3 do `ui-ux.md`
("Quando a dúvida é de uso: a jornada") e o roteiro `${CLAUDE_PLUGIN_ROOT}/jornadas-de-interface.md`,
que traz seis situações comuns com o que experimentar e como conferir:
1. **Formular a dúvida:** quem usa, em que situação, qual decisão é difícil, e a pergunta que se
   responde vendo alguém agir.
2. **Pesquisar por tarefa:** percursos completos em produtos comparáveis e num domínio vizinho.
   Para cada referência: fonte, sequência, o detalhe que guia a atenção e quando faria sentido
   aqui. Onde procurar, pela pergunta, está na mesma seção.
3. **Comparar dois percursos:** só o trecho duvidoso, em duas versões clicáveis com uma diferença
   só (um parâmetro na URL basta), mesma identidade, mesmo texto e mesmos dados. O teste de tarefa
   com orçamento de teclas passa nas duas. Aqui a pessoa escolhe o que vai para a sessão.
4. **Observar:** o roteiro da sessão com pessoas do público (a tarefa, o que não ensinar, o que
   registrar: hesitação, erro, recuperação e como a pessoa explica a decisão). A sessão é da
   equipe. Nunca invente resultado: sem sessão feita, registre como pendente.
5. **Proteger o aprendizado:** com o resultado em mãos, escreva o critério de aceitação na spec e
   o teste que impede a regressão. A spec diz qual decisão a pesquisa mudou.

Na entrega, separe o que foi observado com pessoas do que segue como hipótese. Sem sessão, a
proposta para a spec traz a pergunta aberta, as duas opções e a hipótese que sustenta a escolha.

## Etapa 6. Aplicar as regras nas telas

É o tapa de design (seção 19): uma passada por PR, na ordem da tabela de lá, começando pela que a
auditoria apontar como a de maior impacto. O tapa não muda comportamento: os testes de aceitação
ficam intocados. Se uma melhoria pedir mudança de comportamento, pare e proponha como spec
separada. Cada PR traz o inventário e a grade de antes e de depois, e diz qual regra de lint pode
passar de aviso para erro.

## No fim

Entregue um resumo com:
- o que virou regra que fica (lint, teste, CI), com o comando de cada uma;
- o que ficou como aviso e a contagem atual;
- o que não foi verificado e por quê;
- o que segue com a pessoa: a rubrica da seção 18 a cada tela nova, olhando a grade, não o código,
  e a jornada (`/confianca:design jornada`) quando houver dúvida de uso.
