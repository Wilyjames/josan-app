# fen.py — écrit fen.md : chaque fenêtre NON archivée du groupe 2 (id complet, branche, tête origin, état, prochaine étape)
import json,subprocess
d=json.load(open('data.json')); e=json.load(open('etat.json'))
R='/home/user/josan-app'
import os
RP=json.load(open('rapports.json')) if os.path.exists('rapports.json') else {}
ls=subprocess.run(['git','-C',R,'ls-remote','origin','refs/heads/a/*-1111'],capture_output=True,text=True).stdout
H={l.split('\t')[1].replace('refs/heads/',''):l[:10] for l in ls.splitlines() if '\t' in l}
o=["## Fenêtres NON archivées (autosuffisant — ids complets, têtes lues sur origin)","","| Fenêtre | id de session | branche | tête origin | état | rapport poussé (fichier sur la branche) | peut encore pousser | prochaine étape / bloquants |","|---|---|---|---|---|---|---|---|"]
for nn,nom in d['noms'].items():
    for fam,pre,t in (('A','mod','Audit'),('R','rev','Revue')):
        k=fam+nn; st=e[k]['st']
        if st.startswith('ARCHIVED'): continue
        b=f"a/{pre}-{nom}-1111"
        rp=RP.get(nn,'') if fam=='R' else ''
        rap=('oui : '+rp) if rp else 'non (rapport = dernier message de la fenêtre ; résumé complet dans le tableau « NN domaine » ci-dessus)'
        pp='oui (machine en marche)' if st.startswith('RUNNING') else 'oui, seulement si on la réveille par un message (au repos, machine rendue ; tout est poussé)'
        o.append(f"| {t} {nn} — {nom} | {e[k]['id']} | {b} | {H.get(b,'?')} | {st} | {rap} | {pp} | {d[fam][nn][2]} |")
X={'X-lotC':('Lot C — Clé stable sid (App.jsx) [groupe 1]','a/lot-c-sid-1111','corrige F10f, F16 styles.js, F25, F39 (mes fautes App.jsx)'),
'X-R50-lib':('Revue 50 — lib [autre groupe]','a/rev-lib-1111','corrige F12a-e, F19, F23, F27, F34'),
'X-lotK':('Lot K — paie restes [groupe 1]','a/lot-k-paie-reste-1111','F14a-c + F38 (dokumentation/repository.js) envoyées'),
'X-G3':('Correctifs G3 — material, kraftstoff… [groupe 3]','a/corr-g3-divers-1111','F22b + F32 part kraftstoff envoyées 01:10Z')}
e.setdefault('X-G3',{'st':'RUNNING/WORKING','id':'session_01UVC4SuZrWi49Xav6vu83g5','ts':'','up':'','n':0})
o+=["","Fenêtres HORS groupe qui portent des fautes du groupe 2 :","","| Fenêtre | id de session | branche | tête origin | ce qu'elle doit au groupe 2 |","|---|---|---|---|---|"]
for k,(t,b,w) in X.items(): o.append(f"| {t} | {e[k]['id']} | {b} | {H.get(b,'?')} | {w} |")
open('fen.md','w').write("\n".join(o)+"\n")
