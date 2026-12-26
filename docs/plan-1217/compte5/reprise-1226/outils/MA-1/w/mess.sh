S=/tmp/claude-0/s/181550115543/scratchpad; cd $S; bash ma3.sh $S/kall >/dev/null; python3 w/sum.py; cp ma3a.md erg-kall.md; bash ma3.sh $S/mak >/dev/null; python3 w/sum.py; cp ma3a.md erg-mak.md
python3 - <<'E'
S='/tmp/claude-0/s/181550115543/scratchpad/'
o=[]
for f in('erg-mak.md','erg-kall.md'):
    for l in open(S+f):
        c=[x.strip() for x in l.split(' | ')]
        if len(c)>=6 and c[3]=='gefahr': o.append('\t'.join([c[0].lstrip('| '),c[2],c[5].rstrip('| ')]))
open(S+'gefahr.tsv','w').write('\n'.join(o)+'\n'); print(len(o))
E
bash gef.sh | cut -c1-160 > $S/gef.txt; wc -l < $S/gef.txt
