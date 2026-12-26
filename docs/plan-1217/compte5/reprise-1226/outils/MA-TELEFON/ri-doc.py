import json,collections
S='__SCRATCH__/';D=S+'plan/docs/plan-1217/compte4/reprise-1224/'
q=json.load(open(S+'ri.json'));n=q['neu'];k=json.load(open(S+'klass.json'))
T={'A':"Wily : comprendre et formuler (aucun droit)",'B':"Wily : vraies portes et destinataires",'C':"App, Lage, cloche, projets, V2",'D':"Planspiel",'E':"Mein Zwilling",'F':"Serveur (SQL)",'X':"Faux relevés de l'outil"}
st=[]
for i,g,e,r,no in k:
    s=n[i]; x={"sig":s['sig'],"art":s['art'],"ort":f"{s['datei']}:{s['zeile']}","rollen":s['rollen'],"einordnung":e}
    if r: x['recht']=r
    x['notiz']=f"26.12.2026 · {no}"; x['gruppe']=g; st.append(x)
json.dump({"stand":"2026-12-26","basis":"c4/ma-telefon-rouges-1226 @ 1799634db58 + travail en cours","stellen":st,"nicht_mehr_da":q['weg']},open(D+'ROLLEN-INVENTAR-VORSCHLAG-1226.json','w'),ensure_ascii=False,indent=0)
o=["# Rôles écrits en dur : proposition de classement (MA-TELEFON, 26.12.2026)","",
f"{len(n)} endroits neufs relus un par un (708 au dernier compte, {len(n)} avec les fusions d'aujourd'hui et ma branche). Rien n'est inscrit : COORD lit et inscrit. Le détail prêt à copier est dans `ROLLEN-INVENTAR-VORSCHLAG-1226.json` (mêmes champs que la liste, plus `gruppe` à ôter). {len(q['weg'])} anciennes lignes de la liste n'existent plus dans le code (`nicht_mehr_da`).","",
"## 1. À regarder à part","",
"### Un droit ou un destinataire paraît MANQUER",
"1. **« Unbeantwortet: Dokument läuft ab » ne sonne chez personne.** `dok_eskalation_sagen_1224` (et avant elle `erinnerungen_verarbeiten`, `zuweisung_benachrichtigen`) envoie au rôle `einsatzplaner`. Aucun profil du bureau ne donne ce rôle (`rolle_aus_drole` ne le rend jamais, `drole_aus_rolle` rend vide). À compter dans les deux bases : `select count(*) from public.profiles where rolle = 'einsatzplaner' and aktiv;`. Si c'est 0, l'alerte est perdue ; le destinataire naturel est l'Einsatzleitung.",
"2. **LN-Zeitraum et Geschäftsführung.** Wily dit aux autres profils « Die Geschäftsführung kann ihn einstellen » (`lnSchalten1225.js`), mais sa propre liste (`lnb`, `master`) refuse aussi la Geschäftsführung, et la porte du serveur (`ln_zeitraum_setzen`) demande `ln.bearbeiten`, que la semence ne donne qu'au LN-Management et à l'Administrator. Ou bien il manque le droit à la Geschäftsführung, ou bien la phrase doit nommer le LN-Management. À trancher par le Chef.",
"3. **Deuxième profil refusé.** `n3_ereignis_starts_lesen` regarde seulement `profiles.drole` : une personne qui porte Einsatzleitung ou Geschäftsführung en deuxième profil est refusée, alors que les autres portes lisent `zwilling_konto_profile`. Même remarque pour `josan_vertretung_gedeckt` (`hp.drole`) : la Vertretung d'un deuxième profil ne couvre pas.",
"4. **Cloche au rôle principal seulement.** `benachrichtige_rolle('einsatzleiter', …)` dans `dok_ablauf_sagen_1224` sonne chez le rôle principal ; la Verwaltung, dans la même fonction, passe par `glocke_empfaenger`. Deux règles dans une fonction.","",
"### Un droit paraît DE TROP, ou une liste fixe double un droit réglable",
"5. **Prix du Mietmaterial, Projektmanager.** `dinge1224.js` compte le Projektmanager parmi ceux qui voient les montants ; ni `material.miete_geld` ni la liste sœur `mietmaterial1224.js` ne le nomment. Le serveur ne lui donne pas les prix : pas de fuite, mais la liste est fausse d'un nom.",
"6. **Listes fixes à côté d'un droit que l'Administrator peut changer** : s'il donne ou retire le droit, l'écran ne suit pas.",
"   - `projekte/vertragsdaten.js` (chefin, master, projektmanager) ↔ serveur `projekte.write` ;",
"   - `planspiel1215/lesen/regelkreis.js` (`EINSTELLEN_PROFILE.includes`) ↔ `planspiel.einstellen` ;",
"   - `mietmaterial1224.js` et `dinge1224.js` ↔ `material.miete_geld`, `material.miete_preis_lesen` ;",
"   - `lnSchalten1225.js` ↔ `ln.bearbeiten` ;",
"   - `planAuskunft1223.js` (`KONTAKT_DARF`) : aucun droit n'existe encore pour l'Ansprechpartner.",
"7. **La même liste écrite plusieurs fois** : « les 15 profils du bureau » ×4 (`namenSicht.js`, `teamUnterkunft1219/namen.js`, `zwillingModul1224.js`, `direkt/rechte.js`), « chefin, master » dans une trentaine de fichiers. Pas une faute aujourd'hui ; un profil neuf serait oublié quelque part.","",
"### Une faute de l'outil lui-même",
f"8. {sum(1 for x in k if x[1]=='X')} relevés sont faux : l'outil cherche `F.some(`, `V.some(`, `GELD.has(`, `PLAN.has(` dans toute l'app dès qu'UN fichier a une liste de rôles de ce nom. Proposition : ne compter que si la liste est définie ou importée dans le même fichier. Je ne l'ai pas changé, car c'est un garde-fou : dis-moi oui et je le fais.","",
"## 2. Les groupes",""]
for g,t in T.items():
    l=[x for x in k if x[1]==g]; o+=[f"### {g} · {t} : {len(l)}","","| Classement | Droit | Pourquoi | Endroits |","|---|---|---|---|"]
    b=collections.OrderedDict()
    for i,_,e,r,no in l:
        if g=='X': no="Même nom qu'une liste de rôles d'un autre fichier"
        b.setdefault((e,r,no),[]).append(n[i])
    for (e,r,no),ss in b.items():
        c=collections.Counter(x['datei'].replace('sql:funktion:','').split('(')[0] if x['art']=='sql' else x['datei'].split('/')[-1] for x in ss)
        o.append(f"| {e} | {r or '—'} | {no} | {len(ss)} : "+", ".join(f"`{a}`"+(f" ×{b_}" if b_>1 else "") for a,b_ in c.items())+" |")
    o.append("")
open(D+'ROLLEN-INVENTAR-VORSCHLAG-1226.md','w').write("\n".join(o))
