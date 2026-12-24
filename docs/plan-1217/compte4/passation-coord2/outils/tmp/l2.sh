cd /tmp/claude-0/s/431028195639/scratchpad/prod/srv/logs
timeout 50 node spalten.mjs sbiwnyrmfroabvnbjslj "select toStartOfMinute(timestamp) m, source, count(*) n from logs where timestamp > '2026-12-23 19:30:00' and timestamp < '2026-12-23 19:48:00' group by m, source order by m, source limit 200" 2 zeilen 2>&1 | cut -c1-160 | head -120
