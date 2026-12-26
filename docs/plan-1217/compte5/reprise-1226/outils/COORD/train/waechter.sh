# hält das Üben an, solange gebaut wird ; sonst läuft es
while pgrep -f "lehrer2.py" >/dev/null; do P=$(pgrep -f "python [l]ehrer2.py"); if pgrep -f "node_modules/.bin/vite( |$)|vite build|npm run build" >/dev/null; then kill -STOP $P; else kill -CONT $P; fi; sleep 2; done
