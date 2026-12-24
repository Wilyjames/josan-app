cat /tmp/claude-0/s/785260397429/scratchpad/vor.js - | curl -s -m ${M:-55} localhost:${P:-4811} --data-binary @- | cut -c1-${C:-3500}
