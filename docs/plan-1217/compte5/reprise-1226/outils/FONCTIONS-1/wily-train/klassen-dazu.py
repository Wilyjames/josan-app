# ajoute les titres manquants à klassen.json (même forme de fichier)
import json,sys
p='e/scripts/wily-trainiert-1225/klassen.json'; K=json.load(open(p))
N={"dossier-anlegen":"Leg ein Dossier an","pers-f40":"Wer ist auf Schulung?","plan-f49":"Wer war bei der Präsenz-Kontrolle da?","qm-f23":"Welche Abweichungen sind offen?","x:angebot-schreiben":"Schreib ein Angebot für den Kunden","x:diagramm-stunden":"Zeig mir die Stunden als Diagramm","x:geraet-abmelden":"Meld das alte Handy von {p} ab"}
for k,v in N.items(): K.setdefault(k,v)
open(p,'w').write(json.dumps(K,ensure_ascii=False,indent=0)+'\n')
