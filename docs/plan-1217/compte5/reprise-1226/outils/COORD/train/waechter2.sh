# hält das Üben an, solange gebaut wird ; sonst läuft es
while pgrep -f "viel2.py" >/dev/null; do P=$(pgrep -f "python [v]iel2.py"); if pgrep -f "node_modules/.bin/vite( |$)|vite build|npm run build" >/dev/null; then kill -STOP $P; else kill -CONT $P; fi; sleep 2; done
