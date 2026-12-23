# Les sept réponses d'INFO-STANDARD § 1, comptées sur le texte de la ligne, sans rien ouvrir.
import json,re,sys
S='/tmp/claude-0/s/626725422917/scratchpad/info/'
ORT=r'(Bf|Hbf|Gbf|Strecke|BÜ|Tunnel|Projekt Übung \w+|XX-UE \d+|A-9\d\d\d)'
sd=r'(Testmann|Probst|Musterfeld|Beispiel\b|Übungsberg|Sandmark|Demowski|Platzhalter|Scheinbar|Fantasius|Erfunden|Fernbach|Vorlage|Attrappe|Tannreich|Modellmann|Versuch|Skizze|Entwurf|Schablone|Kulisse|Szenario|Morgental|Brachfeld)'
F={
 'Was':lambda t:bool(re.search(ORT+'|'+sd+r'|📦|\(Übung\)|Schein\b',t)) and bool(re.search(r'[a-zäöü]{4}',t)),
 'Wen':lambda t:bool(re.search(sd+r'|\d[\d.,]* ?(Schicht|Person|Mitarbeiter|Std|Einsatztag|Fahrt|Stück|Nächte|Tage bis|Fälle|draußen|Kolleg|×)|\d+\s*\|\s*(Personen|Schichten|Mitarbeiter)|Team ',t)),
 'Wann':lambda t:bool(re.search(r'\d{1,2}\.\d{1,2}\.|\bseit\b|\bheute\b|\bmorgen\b|\d{1,2}:\d\d|\bin \d+ Tag|\bjetzt\b|KW \d',t)),
 'Warum':lambda t:bool(re.search(r'weil|wegen|Grund|Ursache:|Absage|Keine Zusage|TÜV abgelaufen|weder |ist nicht dokumentiert|steht nicht im LV|kein passendes|kein Telefon|Panne|Krank|überschritten —|statt [A-Z]|nicht nachgereicht|kein Beleg|keine Position|endet vor|kein Erlös|unter seiner Mindestmenge|noch kein Bett|Annahme .* fehlt|höchstens ein Viertel',t)),
 'Folge':lambda t:bool(re.search(r'fall(en|t) aus|wird frei|werden frei|betroffen|erst nach|sonst |bleibt offen|Auswirkungen:|Fahrzeug steht|warten auf|Folgeschritte warten|bezahlt und leer|Std\. weniger|ohne Bett ab|keine Prognose|muss es wissen',t)),
 'Tun':lambda t:bool(re.search(r'Ersatz: |Vorschlag: |Nachtrag jetzt|nachbestellen|Ersatz finden|Ersatz suchen|Rückmeldung erfassen|nachfassen|Zurücknehmen|Vorschlag annehmen|Bewerten|✓ Durchgeführt|Nachweis erneuern|Erneuerung .* anstoßen|Korrigieren|Bestätigen\b|Genehmigen|Annehmen|anfragen|Präsenz .* melden|Rechnung schreiben',t)),
 'Wer':lambda t:bool(re.search(r'zuständig: \w|dran: |Einsatzleit(ung|er) (muss|·)|Träger: (?!ohne)\w|Verantwortlich(er)?:? \| (?!noch niemand)\w|· (Einsatzleitung|Lohnbuchhaltung|LN-Management|Verwaltung|Projektmanager)\b',t,re.I)) and 'noch niemand' not in t,
 'Woher':lambda t:bool(re.search(r'\blaut\b|Quelle|aus de[rm] |Stand \d|gemeldet von|vom Mitarbeiter|Meldung eines|Plan gesendet',t)),
}
K=list(F)
def lade(n): return [json.loads(l) for l in open(S+n+'/zeilen.jsonl')]
if __name__=="__main__":
    D=lade(sys.argv[1]); zeig=len(sys.argv)>2; T=[]
    for d in D:
        P=[[k for k in K if F[k](t)] for r,t in d['wahl']]; n=len(P) or 1
        sieben=[len([x for x in p if x!='Wer'])-(1 if ('Tun' in p and 'Wer' not in p) else 0)*0 for p in P]
        T.append((sum(sieben)/n,d,P))
    for m,d,P in sorted(T,key=lambda x:x[0]):
        print(f"{d['modul']:18} {m:4.1f}/7  n={len(P)} Fälle={d['pool']}/{d['alle']}  "+' '.join(f"{k}{sum(k in p for p in P)}" for k in K)+'  '+' ; '.join(f"{s['route']} {s['hoehe']}px f{s['funktionen']} unter{s['unter']} zu{s['zu']}" for s in d['sicht']))
        if zeig:
            for (r,t),p in zip(d['wahl'],P): print('    ',','.join(p) or '—','|',t[:int(sys.argv[2])])
