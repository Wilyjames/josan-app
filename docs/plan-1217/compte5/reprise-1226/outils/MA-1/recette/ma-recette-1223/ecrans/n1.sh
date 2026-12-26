# n1.sh <alt|jet> <port> <breite> <wer> [wege.json]
SP=/tmp/claude-0/s/053264261257/scratchpad; python3 - "$@" <<'P'
import sys
x,port,b,w=sys.argv[1:5]; wege=open(sys.argv[5]).read() if len(sys.argv)>5 else "null"
s=open('/tmp/claude-0/s/053264261257/scratchpad/n1.js').read().replace('__X__',x).replace('__B__',b).replace('__W__',w).replace('__WEGE__',wege)
open(f'/tmp/claude-0/s/053264261257/scratchpad/n1-{x}.js','w').write(s)
P
curl --noproxy '*' -s -m 3000 127.0.0.1:$2 --data-binary @$SP/n1-$1.js
