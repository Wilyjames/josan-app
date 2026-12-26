# Contrôle : aucun de mes fichiers ne doit contenir une vraie donnée de l'ébauche.
# Les valeurs interdites sont LUES dans le script du prototype (rien n'est écrit en dur ici).
# Usage : python3 -I controle-donnees.py <script.js du prototype> <fichier ou dossier> [...]
# N'affiche jamais la valeur trouvée : seulement le fichier, la ligne et la sorte.
import os, re, sys

src = open(sys.argv[1], encoding='utf-8').read()
interdits = {}  # valeur -> sorte


def ajoute(v, sorte, mini=3):
    v = (v or '').strip()
    if len(v) >= mini:
        interdits[v.lower()] = sorte


m = re.search(r'const people=\[(.*?)\];', src, re.S)
for nom, fn, plage in re.findall(r"\['([^']+)','([^']+)','([^']+)'\]", m.group(1) if m else ''):
    ajoute(nom, 'nom de personne')
    for part in nom.split(' '):
        ajoute(part, 'nom de personne (partie)', 4)
    ajoute(fn, 'sigle de fonction')
    ajoute(plage, 'plage horaire')
    for borne in re.split('[–-]', plage):
        ajoute(borne, 'heure de Schicht', 5)
for v in re.findall(r'<em>([^<]+)</em>', src):
    ajoute(v, 'prénom du compte')
for v in re.findall(r"'([^'·]+) · nächste 72 Std\.'", src):
    ajoute(v, 'site')
for a, b in re.findall(r"für heute','([^'·]+) · ([^'·]+)'", src):
    ajoute(a, 'site'); ajoute(b, 'site')
for a, b in re.findall(r"zu klären','([^'·]+) · ([^'·]+) · seit", src):
    ajoute(a, 'site'); ajoute(b, 'site')
for v in re.findall(r"line\('','pin','([^']+)'", src):
    ajoute(v, 'site')
for v in re.findall(r"[A-ZÄÖÜ]{1,3}[- ][A-Z]{1,2} \d{3,4}", src):
    ajoute(v, 'plaque')
for a, b in re.findall(r"\?'(\d\d:\d\d)':'(\d\d:\d\d)'", src):
    ajoute(a, 'heure de lecture', 5); ajoute(b, 'heure de lecture', 5)
for v in re.findall(r"\d\d\.\d\d\. · \d\d:\d\d", src):
    ajoute(v, 'horodatage')
# compteurs et dates : motifs (un nombre collé à un mot du métier ; une date autre que le 24.12.)
motifs = [
    (r"\b\d+ (Personen|Nachweise|offene|nicht eingeplant|abwesend|dringend|Zeilen|Fälle|Fällen|Mitarbeiter|Fahrzeuge|Fahrzeugen|Zeiten|fehlende|Leistungsnachweise|Zusagen|Dokumente|Tankbelege|weitere|davon|Posten|Aufträge|der \d+)\b", 'compteur'),
    (r"\b(25|26|27)\. (Dezember|und)|\b(25|26|27)\.12\.|\b30\.11\.|\b14\.12\.|\b14\. Dezember|\b0[56]\.12\.", 'date'),
]

fichiers = []
for cible in sys.argv[2:]:
    if os.path.isdir(cible):
        for d, _, fs in os.walk(cible):
            for f in fs:
                if f.endswith(('.md', '.js', '.jsx', '.css', '.json', '.txt', '.html', '.svg')):
                    fichiers.append(os.path.join(d, f))
    else:
        fichiers.append(cible)

total = 0
for f in fichiers:
    try:
        lignes = open(f, encoding='utf-8').read().split('\n')
    except Exception as e:
        print('illisible', f, e); continue
    for i, l in enumerate(lignes, 1):
        bas = l.lower()
        for v, sorte in interdits.items():
            if re.search(r'(?<![a-zäöüß])' + re.escape(v) + r'(?![a-zäöüß])', bas):
                print(f'{f}:{i}: {sorte}'); total += 1
        for rx, sorte in motifs:
            if re.search(rx, l):
                print(f'{f}:{i}: {sorte}'); total += 1
print(f'{len(fichiers)} fichier(s), {len(interdits)} valeurs interdites lues, {total} alerte(s)')
