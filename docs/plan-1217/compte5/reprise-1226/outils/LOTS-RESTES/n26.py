import json
D="docs/ablaeufe-1216/dissection"; B="src/modules/bestaetigung/"
def lade(p): return json.load(open(p))
def schreibe(p,j):
    raw=open(p).read(); e="\n" if raw.endswith("\n") else ""
    ind=next((i for i in (1,2) if json.dumps(json.loads(raw),ensure_ascii=False,indent=i)+e==raw),None)
    if ind is None: raise AssertionError(p)
    open(p,"w").write(json.dumps(j,ensure_ascii=False,indent=ind)+e)
T=[
 {"id":"bestaetigung.zusagenNachziehen","appels":[B+"zusagenUmzug1226.js:45",B+"zusagenUmzug1226.js:49",B+"zusageFolgt1226.js:123"],"raison":"le oui suit la personne à sa place neuve, ses retours et ses cas avec lui ; qui est sorti du plan reçoit sa cloche ; le geste et son Ablauf sont dans D6 (bestaetigung.zusagen.nachziehen)"},
 {"id":"bestaetigung.antwortenZuruecksetzen","appels":[B+"zusagenUmzug1226.js:33"],"raison":"« Rückgängig » d'une Zusage nachgetragen dans le Lohn-Monat : la réponse d'avant se remet si rien n'est arrivé depuis ; motif et Verlauf"},
 {"id":"durchfuehrung.alleZuruecknehmen","appels":["src/modules/durchfuehrung/repository.js:633"],"raison":"« Rückgängig » d'un constat en lot : seulement ce que ce geste a posé, un mois clos ou un constat changé reste ; inverse de durchfuehrung.alleDurchgefuehrt"}]
N=[{"appels":[B+"zusageFolgt1226.js:29","src/modules/durchfuehrung/absageTor1226.js:27"],"raison":"Map.delete de la valeur forcée d'une clé, pour les bancs : aucune donnée"}]
import sys
p=f"{D}/D1.json"; j=lade(p); j["techniques"]+=[{**x,"teil":"bestdurch"} for x in T]; j["nonEcritures"]+=[{**x,"teil":"bestdurch"} for x in N]; schreibe(p,j)
p=f"{D}/d1-teile/bestdurch.json"
try: j=lade(p); j["techniques"]+=T; j["nonEcritures"]+=N; schreibe(p,j)
except AssertionError:
    raw=open(p).read()
    for k,xs in (("techniques",T),("nonEcritures",N)):
        a=f'"{k}": ['; assert raw.count(a)==1; raw=raw.replace(a,a+"".join("\n    "+json.dumps(x,ensure_ascii=False)+"," for x in xs))
    json.loads(raw); open(p,"w").write(raw)
p=f"{D}/d2-lots/ln1.json"; j=lade(p); j["techniques"].append({"id":"ln.tech.sakraTuer1226","appels":["src/modules/ln/sakraTuer1226.js:38","src/modules/ln/sakraTuer1226.js:47"],"raison":"le message du canal Sakra envoyé depuis l'app Mitarbeiter par les portes du serveur (sakra_kanal_schreiben, sakra_kanal_gelesen), et sa ligne de Verlauf : le même geste que l'envoi du bureau"}); schreibe(p,j)
print("ok")
