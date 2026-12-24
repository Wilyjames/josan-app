# tri en familles : ordre du Chef / mot changé / dépend du moment / téléphone replié / RESTE (à regarder). Une ligne par page et élément.
import re,sys,collections,runpy,io,contextlib
b=io.StringIO()
with contextlib.redirect_stdout(b): g=runpy.run_path('/tmp/claude-0/s/241824184706/scratchpad/tri.py')
ORDRE=re.compile(r"Deine Schritte nach Profil|^Profile zeigen|^Abläufe zeigen|^Mein Zwilling$|^Planspiel$|Zu „Digitaler Zwilling|^Guten Tag$")
MOT=re.compile(r"^Einnahmen|FÜHRERSCHEIN-DATENBANK|Alle empfangenen Uploads|App-Cache leeren|Parameter bearbeiten|auszieht heute|Rechnung fehlt|erwartete LN sind überfällig|ERLÖS JE BAUSTELLE|ohne Stundenangabe|Std\. fehlen in der Kette|gemessen, # € vorhergesagt|unvollständige Akte|Dezember · KW")
MOMENT=re.compile(r"nicht gemessen|^Ersatz einplanen|^Ich bin (da|vor Ort)|Einsatz entscheiden|Berechne …|Alles sauber|nicht gelesen|^Schicht (ohne|unvollst)|Frist morgen|^offen$|^# Std\.$|ungeklärt sind|Kraftstoff-Anfrage offen|Offene Aufgaben|^# Abweichung$|halten voraussichtlich nicht|Nachbestellen ·|^(Erledigen|Jetzt öffnen)$")
d=collections.OrderedDict()
for (n,pg,ort,m),e in g['d'].items():
    fam="ordre" if ORDRE.search(m) or pg=="mein_zwilling" else "mot" if MOT.search(m) else "moment" if MOMENT.search(m) else "stamm390" if pg=="stamm" and e["s"]=="fermé" and e["b"]=={390} else "RESTE"
    x=d.setdefault((fam,n,pg,m),{**e,"o":[], "b":set(), "n":0}); x["o"].append(ort); x["b"]|=e["b"]; x["n"]+=1
c=collections.Counter(k[0] for k in d); print("brut",len(g['d']),"· sans doublons",len(d),dict(c))
for (f,n,pg,m),e in sorted(d.items(),key=lambda q:q[0]):
    if f=="RESTE" or "-v" in sys.argv: print(f,"|",n.split(" · ")[0],"|",pg,"›",(e["o"][0]+(f" +{e['n']-1}" if e["n"]>1 else "")),"|",e["a"],"|",m[:90].replace("\n"," "),"|",g['ST'][e["s"]],e["x"][:50],"|",sorted(e["b"]))
