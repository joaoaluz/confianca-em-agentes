-- Diagnóstico de índices no Postgres. Só lê. Rode na réplica ou fora do horário de pico.

-- 1. As consultas que mais custam no total (precisa da extensão pg_stat_statements, que o
--    Supabase, o RDS e o Neon já oferecem). Comece pelo topo: tempo total = frequência × duração.
SELECT round(total_exec_time) AS total_ms, calls, round(mean_exec_time::numeric, 1) AS media_ms,
       rows, left(regexp_replace(query, '\s+', ' ', 'g'), 120) AS consulta
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 20;

-- 2. Tabelas grandes lidas inteiras muitas vezes: candidatas a índice.
SELECT relname AS tabela, seq_scan, seq_tup_read, idx_scan, n_live_tup AS linhas
FROM pg_stat_user_tables
WHERE n_live_tup > 10000
ORDER BY seq_tup_read DESC
LIMIT 20;

-- 3. Índices nunca usados desde o último reset das estatísticas: custam em toda escrita.
--    Antes de apagar, confira a réplica e o período (relatório de fim de mês também conta).
SELECT s.relname AS tabela, s.indexrelname AS indice, pg_size_pretty(pg_relation_size(s.indexrelid)) AS tamanho
FROM pg_stat_user_indexes s
JOIN pg_index i ON i.indexrelid = s.indexrelid
WHERE s.idx_scan = 0 AND NOT i.indisunique AND NOT i.indisprimary
ORDER BY pg_relation_size(s.indexrelid) DESC;

-- 4. Índices que sobraram de um CREATE INDEX CONCURRENTLY que falhou: não servem e pesam na escrita.
SELECT indexrelid::regclass AS indice_invalido FROM pg_index WHERE NOT indisvalid;

-- 5. Para uma consulta específica, o plano de verdade (executa a consulta; numa escrita, use
--    BEGIN ... ROLLBACK):
-- EXPLAIN (ANALYZE, BUFFERS) SELECT ...;
