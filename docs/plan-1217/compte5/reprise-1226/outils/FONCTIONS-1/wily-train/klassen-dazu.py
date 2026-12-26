# ajoute les titres manquants à klassen.json (même forme de fichier)
import json,sys
import sys;p=sys.argv[1]+'/scripts/wily-trainiert-1225/klassen.json'; K=json.load(open(p))
N={"dossier-anlegen":"Leg ein Dossier an","pers-f40":"Wer ist auf Schulung?","plan-f49":"Wer war bei der Präsenz-Kontrolle da?","qm-f23":"Welche Abweichungen sind offen?","x:angebot-schreiben":"Schreib ein Angebot für den Kunden","x:diagramm-stunden":"Zeig mir die Stunden als Diagramm","x:geraet-abmelden":"Meld das alte Handy von {p} ab"}
for a,n in(('smart','Smart'),('team','Team'),('zwilling','Zwilling')):
    im='im' if a=='zwilling' else 'in'
    N.update({f'va:{a}-oeffnen-das':f'Zeig mir das {im} {n}',f'va:{a}-oeffnen-name':f'Öffne {{p}} {im} {n}',f'va:{a}-oeffnen-nichts':f'Öffne {"den " if a=="zwilling" else ""}{n}'})
N['va:team-schreiben-das']='Schreib das ins Team'
for k,v in N.items(): K.setdefault(k,v)
open(p,'w').write(json.dumps(K,ensure_ascii=False,indent=0)+'\n')
