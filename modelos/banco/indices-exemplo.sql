-- Cada índice nasce de uma consulta recorrente da spec (as mesmas do planos.test.ts).
-- CONCURRENTLY não trava a escrita na tabela, mas não roda dentro de transação: marque esta
-- migration como "sem transação" na sua ferramenta, um índice por comando.
-- Se um CONCURRENTLY falhar, ele deixa um índice INVÁLIDO com o mesmo nome, e o IF NOT EXISTS
-- passaria a pular a criação: apague o inválido (DROP INDEX CONCURRENTLY) antes de rodar de novo.
SET lock_timeout = '3s';

-- "Pedidos recentes do cliente": a igualdade primeiro, depois a ordenação, e o id para desempatar
-- a paginação por cursor. Começa por cliente_id, então também serve à chave estrangeira.
CREATE INDEX CONCURRENTLY IF NOT EXISTS pedidos_cliente_criado_idx
  ON pedidos (cliente_id, criado_em DESC, id DESC);

-- "Fila de pendentes": índice parcial, só com as linhas que a fila lê. Pequeno e barato de manter.
CREATE INDEX CONCURRENTLY IF NOT EXISTS pedidos_pendentes_idx
  ON pedidos (criado_em) WHERE status = 'pendente';

-- "Cliente pelo e-mail": o índice é da expressão que a consulta usa. Único, para não existirem
-- dois cadastros que só mudam nas maiúsculas.
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS clientes_email_lower_idx
  ON clientes (lower(email));
