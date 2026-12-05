// O driver do banco só entra em src/db/, onde está o pool. Junte ao eslint.config do projeto.
// Usa a versão do typescript-eslint do no-restricted-imports: no flat config, a mesma regra em dois
// blocos não soma, o último apaga o outro, e o eslint.web.mjs e o eslint.mobile.mjs já usam a do ESLint.
// npm i -D typescript-eslint
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

const mensagem = "Use o pool de src/db: ele já tem tamanho, timeouts e devolve a conexão.";
// Os drivers e clientes que abrem conexão. Deixe só os do seu stack, ou acrescente o seu.
const DRIVERS = ["pg", "pg-pool", "postgres", "@neondatabase/serverless", "mysql2", "mysql2/promise", "mariadb", "oracledb", "mongodb", "@prisma/client"];

export default defineConfig([
  {
    files: ["src/**/*.{ts,tsx,js,jsx}"],
    ignores: ["src/db/**"],
    languageOptions: { parser: tseslint.parser },
    plugins: { "@typescript-eslint": tseslint.plugin },
    rules: {
      "@typescript-eslint/no-restricted-imports": ["error", {
        // Importar só o tipo (import type { Pedido } from "@prisma/client") não abre conexão.
        paths: DRIVERS.map((name) => ({ name, message: mensagem, allowTypeImports: true })),
        patterns: [{ group: ["drizzle-orm/node-postgres", "drizzle-orm/postgres-js", "drizzle-orm/mysql2", "@prisma/adapter-*"], message: mensagem }],
      }],
    },
  },
]);
