import json,collections
S='__SCRATCH__/'
P='scripts/rechte/rollen-inventar-bestand.json'
b=json.load(open(P)); q=json.load(open(S+'ri.json')); neu=q['neu']; weg=set(q['weg'])
p={e['sig']:e for e in json.load(open(S+'plan/docs/plan-1217/compte4/reprise-1224/ROLLEN-INVENTAR-VORSCHLAG-1226.json'))['stellen']}
def ersatz(s):
    t='dinge1224.js#liste#' if 'dinge1224' in s['datei'] else 'n3_ereignis_starts_lesen'
    c=[e for e in p.values() if t in e['sig']]; assert len(c)==1,(s['sig'],len(c)); return c[0]
ein=[]
for s in neu:
    e=p.get(s['sig'])
    if e is None: e=ersatz(s); print('ersetzt',s['sig'][:140],e.get('recht'))
    ort=s['datei']+':'+str(s['zeile'])
    r={'sig':s['sig'],'art':s['art'],'ort':ort,'rollen':s['rollen'],'einordnung':e['einordnung']}
    r['recht']=e.get('recht') or '—'; r['notiz']=e['notiz']
    if e['einordnung'] in('tor','empfaenger'): assert r['recht'].startswith(('bestehend: ','neu: ')),r
    ein.append(r)
alt=[e for e in b['stellen'] if e['sig'] not in weg]
print('alt',len(b['stellen']),'bleiben',len(alt),'neu',len(ein), collections.Counter(r['einordnung'] for r in ein))
b['stellen']=alt+ein; b['stand']='2026-12-26'
c=collections.Counter(e['einordnung'] for e in b['stellen']); b['zaehler']={k:c[k] for k in b['zaehler']}
b['nachtraege'].append({'am':'2026-12-26','basis':'c4/ma-telefon-rouges-1226 sur c4/zug63c-stand-0620','stellen':len(ein),'grund':f"MA-TELEFON, ordre COORD du 26.12. 06:38Z (« inscris ton classement ») : {len(ein)} endroits nés depuis le 19.12. classés un par un, {len(b['stellen'])-len(ein) and len(weg)} endroits disparus du code retirés. Aucun droit ne change ; l'outil ne compte plus un nom simplement identique dans un autre fichier."})
raw=open(P).read(); ind=1
open(P,'w').write(json.dumps(b,ensure_ascii=False,indent=ind)+('\n' if raw.endswith('\n') else ''))
print(b['zaehler'],len(b['stellen']))
for r in ein:
    if any(x in r['ort'] for x in('entscheidung1221.js','ville-entscheidungen/teil.js','neuStart.js')): print(r)
