import json,sys,re
S='/tmp/claude-0/s/359350721108/scratchpad/ecr/'
n=sys.argv[1]; A=json.load(open(S+'alt/'+n+'.json'))['seiten']; N=json.load(open(S+'neu/'+n+'.json'))['seiten']
norm=lambda t:re.sub(r'[\d.,:%›…\s]+',' ',t).strip().lower()
def m(v): return {norm(b) for k in('titel','reiter','falten','knoepfe') for a,b in v[k]}|{norm(l) for l in v['text'].split('\n')}
W={k:m(v) for k,v in N.items()}; AN={k:set(v['anker']) for k,v in N.items()}
for seite,v in A.items():
    if seite=='start': continue
    print('##',n,seite)
    for k in('titel','reiter','falten','knoepfe'):
        ges=set()
        for a,b in v[k]:
            x=norm(b.replace('ZU ','').replace('AUF ',''))
            if x in ges or not x: continue
            ges.add(x); wo=[q for q in W if any(x==y or x==y.replace('zu ','',1).replace('auf ','',1) for y in W[q])]
            if 'start' not in wo and 'stadt' not in wo and 'stadt_innen' not in wo: print('  ',k,'|',b[:70],'->',','.join(wo) or 'FEHLT')
    fehl=[x for x in dict.fromkeys(v['anker']) if not any(x in AN[q] for q in AN)]
    print('   Anker FEHLT:',fehl)
