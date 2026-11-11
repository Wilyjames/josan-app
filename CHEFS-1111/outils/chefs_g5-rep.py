import sys,json,re,glob,os
# usage: g5-rep.py <fichier...> : pour chaque transcription, lignes des textes assistant citant P0NN-… avec CORRIG/REFUS/TRANCH
for f in sys.argv[1:]:
    t=open(f).read(); i=t.find('{"ccr"')
    try: obj,_=json.JSONDecoder().raw_decode(t[i:])
    except Exception as e: print(f[-17:],'illisible',e); continue
    ev=obj['ccr'].get('data',[]); texts=[]
    def walk(x):
        if isinstance(x,dict):
            if x.get('type')=='text' and isinstance(x.get('text'),str): texts.append(x['text'])
            for v in x.values(): walk(v)
        elif isinstance(x,list):
            for v in x: walk(v)
    walk(ev)
    hits=[]
    for tx in texts:
        for l in tx.split('\n'):
            if re.search(r'P0\d\d-|P006|F[1-6]\b',l) and re.search(r'CORRIG|REFUS|TRANCH|corrig',l): hits.append(l.strip()[:260])
    seen=[];[seen.append(h) for h in hits if h not in seen]
    print('##',f[-17:],len(ev),'evts',len(texts),'textes'); print('\n'.join(seen[-12:]))
