# Modelos de banco: o pool de conexões e os índices

Os arquivos dos fundamentos [14](../../fundamentos.md#14-conexões-com-o-banco) e
[15](../../fundamentos.md#15-índices-para-as-consultas-que-se-repetem), para Node com Postgres
(`pg`). Em outro stack, a ideia é a mesma, e a tabela do fundamento diz onde fica cada
ajuste.

| Arquivo | Para quê | Vai para |
|---|---|---|
| `db.ts` | O pool único do processo: tamanho, timeouts, consulta, transação que sempre devolve a conexão, métricas e desligamento | `src/db/index.ts` |
| `vazamento.test.ts` | Prova que toda conexão volta, que o pool esgotado falha rápido e que consulta e transação esquecidas são cortadas | `tests/aceitacao/` |
| `eslint.banco.mjs` | Barra o driver do banco fora de `src/db/` | Junte ao `eslint.config` do projeto |
| `papel-do-app.sql` | Limite de conexões e timeouts por papel (web, jobs), versionados | Uma migration |
| `planos.test.ts` | Roda o `EXPLAIN` das consultas recorrentes com volume e reprova tabela grande lida inteira, índice planejado que não é usado e chave estrangeira sem índice | `tests/aceitacao/` |
| `indices-exemplo.sql` | Os índices das consultas do teste: composto na ordem certa, parcial e de expressão, criados sem travar a escrita | Uma migration sem transação |
| `diagnostico-indices.sql` | Só lê: as consultas mais caras, as tabelas lidas inteiras, os índices sem uso e os inválidos | Rode por mês, na réplica ou fora do pico |

## Comandos

```bash
npm i pg && npm i -D @types/pg typescript-eslint

# O teste, contra o banco de TESTE e com pool pequeno, para o problema aparecer
DATABASE_URL=<banco de teste> DB_POOL_MAX=2 DB_ESPERA_MS=300 DB_CONSULTA_MS=500 \
DB_TRANSACAO_OCIOSA_MS=500 node --test --test-force-exit --experimental-strip-types \
  tests/aceitacao/vazamento.test.ts
```

## O teste de planos

Ele só vale com volume. No banco de teste, rode antes um seed de volume, com as tabelas grandes
perto do tamanho de produção (o `GRANDES` do teste diz o mínimo e reprova se faltar). Troque as
consultas do exemplo pelas da seção "Consultas recorrentes" das specs, cada uma com o índice
planejado. A checagem de chave estrangeira olha o schema `public`; ajuste se o app usa outro.

```bash
DATABASE_URL=<banco de teste, com o seed de volume> node --test --test-force-exit \
  --experimental-strip-types tests/aceitacao/planos.test.ts
```

## A conta, antes de escolher o tamanho

```text
DB_POOL_MAX × instâncias × workers por instância ≤ max_connections − reserva
```

Exemplo: banco com 100 conexões e reserva de 20 (migração, administrador, painel, réplica).
Sobram 80. Com 4 instâncias de 2 workers cada, o pool é de no máximo 10. Um pool de jobs à parte
entra na mesma conta. Escreva a conta no README de infraestrutura do projeto e refaça a cada
mudança no número de instâncias. Em serverless, o número de instâncias não é fixo: por isso o
pooler é obrigatório lá.

## Ao adaptar

- **Variáveis:** `DB_POOL_MAX`, `DB_ESPERA_MS` (pegar conexão), `DB_CONSULTA_MS`,
  `DB_TRANSACAO_OCIOSA_MS`, `DB_OCIOSA_MS` e `DB_APP_NAME`. Os valores que valem de verdade são os
  do papel do app, no banco (`papel-do-app.sql`); os do pool são uma segunda barreira.
- **Pool esgotado vira 503:** na rota, `if (poolEsgotado(erro))` responde 503 com "tente de novo em
  instantes", sem nova tentativa automática em laço (fundamento 9).
- **Desligamento:** no `SIGTERM`, feche o servidor HTTP, espere as requisições em curso e chame
  `encerrar()`.

  ```ts
  process.once("SIGTERM", () => servidor.close(() => encerrar().finally(() => process.exit(0))));
  ```

- **Jobs e relatórios:** um segundo módulo igual a este, com o papel `app_jobs`, o
  `DB_APP_NAME` próprio e um pool menor.
- **Serverless:** a `DATABASE_URL` aponta para o pooler em modo transação, com `DB_POOL_MAX`
  pequeno. Na Vercel com Fluid compute, registre o pool com `attachDatabasePool(pool)`, do
  `@vercel/functions`. As migrações usam a `DIRECT_URL`.
- **Prisma, Drizzle, postgres.js:** o `db.ts` vira o lugar onde o cliente da biblioteca é criado,
  uma vez, com o tamanho e os timeouts dela. O teste continua valendo: troque `transacao` e
  `consulta` pelos da biblioteca e `metricas` pelo que ela expõe.
- **Lint:** o `eslint.banco.mjs` usa a versão do typescript-eslint do `no-restricted-imports`. No
  flat config, a mesma regra em dois blocos não soma, o último apaga o outro, e o `eslint.web.mjs`
  e o `eslint.mobile.mjs` já usam a do ESLint. Deixe na lista `DRIVERS` só os do seu stack.
- **Supabase:** os papéis do app são `authenticated` e `anon`. Ajuste o `statement_timeout` neles
  (`ALTER ROLE authenticated SET statement_timeout = '8s'`), conforme a documentação do Supabase.
