# weg-vorschlag.py <ordner> : „Weg“ heißt überall „Vorschlag“, wo eine Möglichkeit gemeint ist (nicht der Weg der Stunde, nicht der Weg auf der Karte, nicht die Anfahrt). Nur Texte, keine Kommentare.
import re,sys,glob,os
B=sys.argv[1].rstrip('/')+'/'; TROCKEN=len(sys.argv)>2
R=[(r"\bWeg (?=[ABC]\b)","Vorschlag "),(r"'Weg ' \+ (?=\(?ABC|'ABC')","'Vorschlag ' + "),(r"' Weg ' \+ ABC","' Vorschlag ' + ABC"),(r"Weg \$\{ABC","Vorschlag ${ABC"),
 (r"\b([Üü]bernommene[nrms]?) Weges\b",r"\1 Vorschlags"),(r"\b([Üü]bernommene[nrms]?) Wegen\b",r"\1 Vorschlägen"),(r"\b([Üü]bernommene[nrms]?) Wege\b",r"\1 Vorschläge"),(r"\b([Üü]bernommene[nrms]?) Weg\b",r"\1 Vorschlag"),
 (r"\b([Gg]erechnete[nrms]?|[Bb]este[nrms]?|[Aa]ndere[nrms]?|[Aa]lle|[Kk]eine|[Ee]mpfohlene[nrms]?|guten|gewählten?) Wege\b",r"\1 Vorschläge"),(r"\b([Gg]erechnete[nrms]?|[Bb]este[nrms]?|[Aa]ndere[nrms]?|[Aa]llen|[Kk]einen) Wegen\b",r"\1 Vorschlägen"),
 (r"\b([Kk]ein|[Kk]einen|[Kk]einem|[Jj]eder|[Jj]eden|[Jj]edem|[Dd]ieser|[Dd]iesen|[Dd]iesem|[Ww]elcher|[Ee]ine|gerechnete[nrms]?|empfohlene[nrms]?|gewählte[nrms]?|günstigste[nrms]?|guten|beste[nrms]?) Weg\b",r"\1 Vorschlag"),
 (r"\b(Übernimm (?:dafür )?in der Simulation einen) Weg\b",r"\1 Vorschlag"),(r"\b(wird ein|vor einem|einen gleich guten) Weg\b",r"\1 Vorschlag"),(r"\bWege (?=ansehen|prüfen|vergleichen|betreffen)","Vorschläge "),
 (r"\bzahl\((D\.optionen\.length|f\.f\.opt\.length), 'Weg', 'Wege'\)",r"zahl(\1, 'Vorschlag', 'Vorschläge')"),(r"\bzahl\(D\.optionen\.length, 'Weg ist', 'Wege sind'\)","zahl(D.optionen.length, 'Vorschlag ist', 'Vorschläge sind')"),
 (r"\bDer Weg (?=hat sich|ist verfallen|konnte)","Der Vorschlag "),(r"zuerst den Weg zurück","zuerst den Vorschlag zurück"),(r"zl\('Weg', r\.wahl","zl('Vorschlag', r.wahl"),(r": 'Weg'\)\}</b><br>um",": 'Vorschlag')}</b><br>um"),(r"was ein übernommener Vorschlag",r"was ein übernommener Vorschlag")]
AUS=re.compile(r"Der Weg der Stunde|Weg der Stunde")
n=0
for p in sorted(glob.glob(B+'teile/*.js')+glob.glob(B+'*.js')):
    if os.path.basename(p) in ('rechner.js','wege.js','direkt-kern.js','buehne-direkt.js'): continue
    t=open(p,encoding='utf-8').read(); teile=re.split(r"(/\*.*?\*/)",t,flags=re.S); neu=[]
    for q in teile:
        if q.startswith('/*'): neu.append(q); continue
        z=q.split('\n'); 
        for i,l in enumerate(z):
            if l.lstrip().startswith('//'): continue
            l2=l
            for a,b in R: l2=re.sub(a,b,l2)
            if l2!=l:
                n+=1
                if TROCKEN:
                    for m in re.finditer(r".{34}(?:Vorschlag|Vorschläge|Vorschlägen|Vorschlags)\b.{22}",l2):
                        if m.group(0) not in l: print(os.path.basename(p),':',m.group(0))
            z[i]=l2
        neu.append('\n'.join(z))
    t2=''.join(neu)
    if t2!=t and not TROCKEN: open(p,'w',encoding='utf-8').write(t2)
print('Zeilen',n)
