cd /tmp/claude-0/s/431028195639/scratchpad/prod/srv/logs
timeout 50 node spalten.mjs sbiwnyrmfroabvnbjslj "select event_message, timestamp from logs where source='postgres_logs' and timestamp > '2026-12-23 19:35:00' and timestamp < '2026-12-23 19:46:30' order by timestamp desc limit 60" 2 zeilen 2>&1 | cut -c1-240 | head -60
