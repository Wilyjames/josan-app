import sys,re
S='/tmp/claude-0/s/411315273691/scratchpad/b/docs/plan-1217/'
ligne,z4=open(sys.argv[1],encoding='utf8').read().split('\n===\n')
p=S+'planspiel-direkt-1223/prets/FILE-LOTS-1224.md'; t=open(p,encoding='utf8').read(); m='\n## En cours de pose'; assert t.count(m)==1; a,b=t.split(m); a=a if a.endswith('\n') else a+'\n'; open(p,'w',encoding='utf8').write(a+ligne.strip()+'\n'+m+b)
p=S+'compte4/reprise-1224/Z4.md'; t=open(p,encoding='utf8').read().rstrip('\n'); open(p,'w',encoding='utf8').write(t+'\n'+z4.strip()+'\n')
