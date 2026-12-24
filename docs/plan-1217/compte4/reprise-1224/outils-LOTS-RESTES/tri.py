import json,re,collections
S='/tmp/claude-0/s/241824184706/scratchpad/'
import sys
z=json.load(open(S+(sys.argv[1] if len(sys.argv)>1 else 'inv25.md.json')))
W=[("A1 · Wochenplan, Koordination",["plan","koord","quartal"]),("A5 · Lohn",["lohn","lohnmonat","lohnauto","loehne"]),("A6 · Durchführung, Stunden, Abwesenheit, Urlaub, Anträge",["durchfuehrung","abwesenheiten","urlaubverw","antr","unbest","bestaetigungen"]),
("A4 · Kraftstoff",["fuel","kosten"]),("LOTS-RESTES · Leistungsnachweise",["ln"]),("P1 · Projekte, Projektierung",["projekte","projektierung"]),("S2 · Team, Baustellen-Postfach",["postfach","msgs","showroom"]),("S5 · Lage, cockpits",["lage","start","gfcockpit","cockpit","monat","ueberwachung","entscheidungen"]),
("Z0 · Mein digitaler Zwilling",["mein_zwilling"]),("Z1 · Leitwerk",["tagesberichte_team","ziele","berichte","todosall","todos"]),("Z2 · Wirtschaft, Rentabilität, Statistik",["finanzen","rentab","defizit","bilanz","statzuord","statkosten"]),
("Z3 · Fuhrpark",["fzliste","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten","fzzuord","fzprotokoll"]),("Z4 · Material, PSA",["material","matverfolgung","psakleidung","wa"]),("Z5 · Personal, Nachweise",["dokumente","schulungen","medizinisch","notation"]),
("S2 · Unterkunft, Fahrgemeinschaft",["unterkunft","fahrgemeinschaft"]),("S1 · Assistent",["assistent"]),("MA-1, 2, 3, MA-TELEFON · App Mitarbeiter",None),("S2, ABNAHME-2 · Stammdaten, Dateien, Konten",["stamm","datencenter","dokumentation","konto","speicher","diagnose"]),("ABNAHME-3 · Quality, Audit",["qmcockpit","abweichungen","auditmappe"]),("RECETTE · Verlauf",["verlauf"])]
fen={}
for n,l in W:
    for s in l or []: fen[s]=n
MA="MA-1, 2, 3, MA-TELEFON · App Mitarbeiter"
NAMEN=re.compile(r"Kira Vorlage|Lasse Attrappe|Modellmann|Schablone|Kulisse|Szenario$|Brachfeld|Musterfeld|Beispiel\b|Übungsberg|Sandmark|Demowski|Platzhalter|Scheinbar|Fantasius|Erfunden|Fernbach|Tannreich|Morgental|Testmann|Probst|Versuch|Entwurf\b|Skizze|Musterstadt|Testdorf|Probeheim|Modellingen|Übungstal|Beispielhausen|XX-UE|Projekt Übung|p-rolle|Kompass|Vorschau$")
GEN=re.compile(r"^(Baustelle fällt aus|Personal fällt aus|Büro fehlt|Was wäre wenn\? — im Planungsassistenten|Abwesenheit ungeklärt|Schichttausch wartet auf Entscheidung|Schicht nicht bestätigt|LV-Budget fast ausgeschöpft.*|Bestand unter Mindestmenge.*|Pflicht nicht gedeckt.*|Fahrzeug benötigt|Neue Abweichung — bewerten|Leistungsnachweis eingegangen|Leistungsnachweise je KW|Auftrag & Machbarkeit|Mängel & Maßnahmen|kette|radar|erfahrung|kompass|Lektionen|Personen|nicht gelesen|LÄUFT DEMNÄCHST AB|# offen|P-Rolle-.*|Warum\??|Öffnen|Später|Alles dazu|Dossier öffnen|Zur Lage|Lage öffnen|Aufgabe[rn]? ansehen|Alle zeigen.*|Einklappen.*|Weitere zeigen.*|Administrator|Geschäftsführung|Teamleiter|Verwaltung|Materialwirtschaft|Statistiker|Kraftstoff|Lohnbuchhaltung|LN-Management|Projektmanager|Unterkunft|Qualitätsmanagement|Einsatzleitung|Fahrgemeinschaft|Fuhrpark)$")
ST={"parti":"parti ou autre mot","fermé":"derrière un clic","autre onglet":"dans un autre onglet","autre page":"sur une autre page","descendu":"plus bas"}
R={"parti":0,"autre page":1,"fermé":2,"autre onglet":3,"descendu":4}
d=collections.OrderedDict()
seiten_je=collections.defaultdict(set)
for k,ort,s,a,t,y,f,x in z: seiten_je[re.sub(r'\d+([.,:]\d+)*','#',t)].add(k[2])
for k,ort,s,a,t,y,f,x in z:
    if a=="text" and f>=17: a="grand texte"
    if a in("text","case") : continue
    m=re.sub(r'\d+([.,:]\d+)*','#',t)
    if NAMEN.search(m) or GEN.match(m) or len(m)<3: continue
    if s=="autre page" and a=="bouton" and len(seiten_je[m])>6: continue
    if len(seiten_je[m])>9: continue
    n=MA if k[2].startswith("ma/") else fen.get(k[2],"Autres")
    e=d.setdefault((n,k[2],ort,m),{"s":s,"a":a,"t":m,"y":y,"x":x,"b":set(),"p":set()})
    if R[s]<R[e["s"]]: e.update(s=s,y=y,x=x)
    e["b"].add(k[1]); e["p"].add(k[0])

cnt=collections.Counter(e["s"] for e in d.values()); print("TOTAL",sum(cnt.values()),dict(cnt))
for (n,pg,ort,m),e in sorted(d.items(),key=lambda q:(q[0][0],q[0][1],R[q[1]["s"]])): print(n.split(" · ")[0],"|",pg+(" › "+ort if ort else ""),"|",e["a"],"|",m[:80],"|",ST[e["s"]],e["x"][:50],"|",sorted(e["b"]),"|",",".join(sorted(e["p"]))[:40])
