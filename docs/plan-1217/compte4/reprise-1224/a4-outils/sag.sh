cat /tmp/claude-0/s/394410623593/scratchpad/rec/kopf.js - | curl -s --noproxy '*' --max-time ${2:-280} --data-binary @- http://127.0.0.1:$1/
