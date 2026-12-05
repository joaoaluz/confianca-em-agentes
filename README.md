# Confiança em agentes

Agente de IA escreve código mais rápido do que eu consigo ler. Ou eu viro revisor em tempo integral,
ou o projeto vira *slop*: aquele código que até funciona, mas que ninguém tem coragem de tocar.

Este repo é o meio-termo que eu montei. Em vez de ler cada linha, eu reviso **o que** o agente vai
fazer (a spec) e **a prova** de que funcionou (testes, prints, vídeo). O resto fica por conta de quem
não cansa: lint, testes que o agente não consegue burlar e regras que quebram o build. Código mesmo,
só onde dói se der errado.

## O que tem aqui

- [**implantar-confianca.md**](implantar-confianca.md): o playbook. Você entrega pro Claude Code e ele
  monta tudo no seu projeto, uma fase por vez, pedindo sua aprovação a cada passo.
- [**guia-de-construcao.md**](guia-de-construcao.md): o porquê de cada peça, pra quando bater a dúvida.
- [**fundamentos.md**](fundamentos.md): os 15 erros que o agente mais comete em app com usuário,
  banco e pagamento (concorrência, webhook duplicado, autorização…), com prompts de correção e uma
  auditoria que só lê.
- [**ui-ux.md**](ui-ux.md): interface sem cara de IA e fácil de usar, em React e React Native.
  Direção visual, tokens, controles, espaço, tipografia, listas, texto longo que recolhe, ícones,
  movimento e acessibilidade, com regras
  que o lint e os testes cobram, e o tapa de design para projetos que já existem.
- [**dados-e-componentes.md**](dados-e-componentes.md): formatos de dados, componentes e exemplos de carteira, cardápio, fila e agenda.
- [**composicao-de-telas.md**](composicao-de-telas.md): como escolher e revisar layouts de painéis, catálogos, editores e outras telas.
- [**roteiro-de-aprendizado.md**](roteiro-de-aprendizado.md): seis semanas pra pegar o jeito.
- [**modelos/interface/**](modelos/interface/): DESIGN.md, tema, lint e testes de tela prontos pra
  copiar.
- [**skills/design/**](skills/design/SKILL.md): a skill `/confianca:design`, que preenche o
  DESIGN.md e aplica as regras do `ui-ux.md` no seu projeto (instalação abaixo).
- [**exemplos/credenciamento/**](exemplos/credenciamento/): protótipo de balcão em que o agente
  preenche o credenciamento e o atendente confere só as exceções. O `ui-ux.md` aplicado do começo
  ao fim.
- [**modelos/banco/**](modelos/banco/): o pool de conexões com o banco, o teste de vazamento, os
  timeouts por papel e o teste que confere se as consultas recorrentes usam índice.
- [**modelos/segredos/**](modelos/segredos/): senhas, tokens e chaves sem sofrimento no deploy.
- [**apresentacao-confiar-em-agentes.html**](apresentacao-confiar-em-agentes.html): os slides, pra quem
  prefere ver a ler.

## Pra começar

Copie o playbook pro seu projeto e peça ao Claude Code:

```
Leia @implantar-confianca.md e execute a Fase 0.
```

A Fase 0 só olha, não mexe em nada. No fim, ela te diz que tipo de projeto é esse, o que está faltando
e por onde começar.

App já no ar, com usuário de verdade? Rode também a auditoria do `fundamentos.md`. Ela também só
lê, e te diz o que corrigir primeiro.

Tem tela? O `ui-ux.md` também tem uma auditoria que só lê: ela tira screenshots, mede a interface
com o inventário e aponta o que mais pesa, da acessibilidade à cara de IA. Depois vem o tapa de
design, uma passada por PR.

### O jeito mais fácil para a interface: a skill `/confianca:design`

Instale o plugin uma vez, no Claude Code (2.1.275 ou mais novo):

```
/plugin install confianca --marketplace joaoaluz/confianca-em-agentes
```

Em versão mais antiga, são dois comandos:

```
/plugin marketplace add joaoaluz/confianca-em-agentes
/plugin install confianca@confianca-em-agentes
```

Depois, em qualquer projeto:

```
/confianca:design
```

Ela olha o projeto, preenche o `DESIGN.md` com você e aplica as regras do `ui-ux.md` (tema, lint,
testes de tela, inventário e o tapa de design), uma etapa por vez, parando para o seu OK. Usa as
bibliotecas que o projeto já tem. Também dá para pedir só uma parte: `/confianca:design design-md`,
`/confianca:design auditar` ou `/confianca:design tapa`. Para atualizar:
`/plugin marketplace update confianca-em-agentes`.

Para comparar dois percursos antes de implementar, use `/confianca:design jornada`. O [roteiro de jornadas](jornadas-de-interface.md) traz seis situações com exemplos e formas de conferir o resultado.

## Regras da casa

1. Uma tarefa por vez.
2. "Pronto, funciona!" sem prova não vale.
3. Corrigiu o agente duas vezes? Vira regra.
4. Limpe antes de construir: o agente copia o que vê.
5. Segredo de verdade nunca passa pelo agente.

## Créditos

A espinha dorsal veio das palestras da Lauren Tan
([workshop](https://www.youtube.com/watch?v=I_oMJk6barY),
[resumo](https://www.youtube.com/watch?v=O0722w0Xby8) e
[All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g)). O resto veio do que
Anthropic, OpenAI, StrongDM, DORA e o pessoal do SlopCodeBench publicaram por aí. Fontes completas no
guia e no playbook.

Use, adapte, discorde. Só não confie cegamente: nem nos agentes, nem neste README.
