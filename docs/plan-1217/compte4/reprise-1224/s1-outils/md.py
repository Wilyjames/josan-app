import sys,re
# lauf-Ausgabe -> Tabelle Frage | Antwort (Kopf)
q=None; print('| Frage | Antwort |\n|---|---|')
for l in open(sys.argv[1]):
    if l.startswith('>> '): q=l[3:].strip()
    elif q and l.startswith('   ['):
        t=re.sub(r'^\s+\[[^\]]*\]\s*','',l).strip(); t=re.split(r' (?:FAKTEN|Quelle:|WAS JETZT|EINGEPLANT \d) ?',t)[0]
        t=re.sub(r'^((THEMA|ZEIT|GEMEINT|Zeit|Thema|Baustelle|Person|Fahrzeug|Gemeint) ?: ?\S+ ?)+','',t); print(f'| {q} | {t[:230].replace("|","/")} |'); q=None
