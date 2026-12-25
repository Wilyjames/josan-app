import json,re,sys,os
S='/tmp/claude-0/s/542888767230/scratchpad/'; Z=sys.argv[1]; os.makedirs(Z,exist_ok=True)
A=json.load(open(S+'exm/alles.json')); M={(a['p'],a['q']):a for a in A}
PK=[('1-qui-travaille',r'arbeit|frei am|noch frei|fehl heute|felt|fehle noch leute|leute|schick|sischt|geplant|gebucht|doppel|lucken|wo sind|wohl ist|weg von|plan|setz|nimm|tausch|kommt halbe|gekommen|bahn über|muster statt morgen'),
('2-malades-conges-demandes',r'kran|laub|urlaub|antrag|frei geben|bestätig'),
('3-argent',r'rechn|umsatz|um satz|mahnung|geld|kosten|kostet|schulde|bezahl|budget|bütsche|zahlen|lohn|vor ?schuss|angebot|verbraucht'),
('4-papiers-preuves',r'nach ?weis|beleg|schein|ausweis|aus weis|g fünf|vertrag'),
('5-voitures-logement-materiel',r'auto|wagen|bus|tuf|tüf|kombi|fähr|fahr|bett|schl[aä]f|simmer|zimmer|lager|bagger|gitter|leuchte|lampen|werk|unter kunft'),
('6-le-reste',r'.')]
N={'richtig':'juste','falsch':'faux','unverstanden':'pas compris','gefragt':'redemande','ehrlich':'dit « rien fait »'}
s=lambda t:re.sub(r'\s+',' ',re.sub(r'^W Wily [\d:]+ ?|\bVerstanden\b','',t or '')).replace('|','/').strip()
done=set()
for name,rx in PK:
    L=[a for a in A if id(a) not in done and re.search(rx,a['q'],re.I)]; [done.add(id(a)) for a in L]
    ok=sum(a['note']=='richtig' for a in L); o=[f'# Phrases parlées, accent français : paquet {name} ({len(L)} phrases, {ok} justes)','','Telles que le micro les écrit. Monde inventé, « aujourd’hui » = 24.12.2026. Train 43, sans IA. Attendu : la réponse, pas une question en retour.','','| Profil | Le micro écrit | Voulait dire | Reçu | Note |','|---|---|---|---|---|']
    for a in sorted(L,key=lambda a:a['note']=='richtig'): o.append(f"| {a['p']} | {s(a['q'])} | {s(a['gem'])} | {re.sub(r'(DB Bahnbau|Spitzke|Leonhard Weiss)','Kunde …',s(a['r']))[:150]} | {N[a['note']]} |")
    open(f'{Z}/{name}.md','w').write('\n'.join(o)+'\n'); print(name,len(L),ok)
