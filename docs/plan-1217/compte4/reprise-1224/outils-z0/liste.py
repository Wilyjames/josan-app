# liste.py <alles.json> <Zielordner> <titre> : toutes les phrases ratées, par fenêtre et par genre (dit / attendu / reçu / pourquoi)
import json,re,sys,os,collections
S='/tmp/claude-0/s/542888767230/scratchpad/'
src=open(S+'genres.py').read(); G=eval(src[src.index('G=[')+2:src.index('\nz=[]')])
R=json.load(open(sys.argv[1])); Z=sys.argv[2]; os.makedirs(Z,exist_ok=True)
W={'S1':[], 'S2':[], 'MA-1':[], 'MA-3':[]}
for r in R:
    if r['note'] not in('falsch','unverstanden','ehrlich'): continue
    w='MA-3' if r['p']=='ma' else 'S1' if r['art']=='fremd' else 'MA-1' if r['teil']=='3' else 'S2' if r['teil']=='2' else 'S1'
    g=next((x[0] for x in G if re.search(x[2],r['grund'],re.I)),'Autre')
    if r['art']=='fremd': g="Demande d'un autre domaine : dire à qui elle appartient et proposer de la transmettre"
    W[w].append((g,r))
MASKE=lambda t:re.sub(r'\b(DB Bahnbau|Spitzke|Leonhard Weiss)\b','Kunde …',re.sub(r'\b(0|\+?49)1[5-7]\d[\d ]{5,}\d',r'(numéro) ',t))
sauber=lambda t:MASKE(re.sub(r'\s+',' ',re.sub(r'^W Wily [\d:]+ ?','',t or '')).replace('|','/')).strip()
N={'falsch':'faux','unverstanden':'pas compris','ehrlich':'dit « rien fait »'}
for w,L in W.items():
    c=collections.Counter(g for g,_ in L); o=[f'# {sys.argv[3]} : les phrases ratées pour {w} ({len(L)})','','Monde inventé, « aujourd’hui » = 24.12.2026. Ces phrases ne sont plus secrètes : réparer la **façon de lire**, pas la phrase. La mesure suivante se fait avec des phrases neuves.','']
    for g,n in sorted(c.items(),key=lambda x:(x[0]=='Autre',-x[1])):
        o+=[f'## {g} ({n})','','| Profil | Dit | Attendu | Reçu | Note | Pourquoi |','|---|---|---|---|---|---|']
        for h,r in L:
            if h==g: o.append(f"| {r['p']} | {sauber(r['q'])} | {sauber(r['gem'])} | {sauber(r['r'])[:170]} | {N[r['note']]} | {sauber(r['grund'])} |")
        o.append('')
    open(f'{Z}/{w}.md','w').write('\n'.join(o)); print(w,len(L),os.path.getsize(f'{Z}/{w}.md'))
