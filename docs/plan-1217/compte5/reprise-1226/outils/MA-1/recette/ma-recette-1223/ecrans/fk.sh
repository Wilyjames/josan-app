# fk.sh <alt|neu> <port> <breite> <wer> <wege.json> <de> <a> <teil>
SP=/tmp/claude-0/s/053264261257/scratchpad; python3 - "$@" <<'P'
import sys,json
x,port,b,w,f,a,z,t=sys.argv[1:9]; S='/tmp/claude-0/s/053264261257/scratchpad/'
s=open(S+'fk.js').read().replace('__X__',x).replace('__B__',b).replace('__WEGE__',json.dumps(json.load(open(f))[int(a):int(z)])).replace('__W__',w).replace('__T__',t)
open(S+f'fk-{x}-{w}-{b}-{t}.js','w').write(s)
P
curl --noproxy '*' -s -m 7000 127.0.0.1:$2 --data-binary @$SP/fk-$1-$4-$3-$8.js
