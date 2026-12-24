cat /tmp/claude-0/s/783197278975/scratchpad/rec/kopf.js /tmp/claude-0/s/783197278975/scratchpad/rec/hilf.js - | curl -s --noproxy '*' --max-time ${2:-280} --data-binary @- http://127.0.0.1:$1/
