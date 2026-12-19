#!/usr/bin/env python3
# C2-FICHES-POSE-N (PRÊT 2) — contrôle des patchs de ce dossier, sans ouvrir aucune fiche (seuls les .patch sont lus).
# (1) PAIE/PROJETS : aucune section docs/schalter de 00 à 04 dont le nom de fichier, ou une ligne ajoutée (00, 03 : aussi le contexte
#     pour 03), touche la paie ou les projets — hors la ligne exigée « Lohn/Projekte : manuell, auf Wunsch des Chefs » des fiches neuves.
# (2) QUALITÉ : chaque ligne « **Rückweg** : » ajoutée par 03 n'a pas de « ** » orphelin, ne commence pas par « Profil », a au moins
#     15 lettres, ne contient ni « — — » (| remplacé) ni bloc de code, et n'est pas une ligne de tableau.
# Usage : python3 controle-patchs.py   → « OK » et code 0, sinon la liste des écarts et code 1.
import re, sys, pathlib
D = pathlib.Path(__file__).resolve().parent
PAIE = re.compile(r'lohn|gehalt|pause.{0,15}(pay|bezahl)|bezahlte?\s+pause|payée|projekt|auftr[aä]g|nachtr[aä]g|angebot|abrechnung|\bpaie\b|projet', re.I)
DISCL = re.compile(r'Lohn/Projekte\s*:\s*manuell', re.I)
def bad(txt):
    if txt.count('**') % 2: return "« ** » orphelin"
    if ' — — ' in txt or '```' in txt: return 'copie altérée'
    if re.match(r'^[—–-]', txt) or re.search(r'— (AN|EIN|AUS)\s*$', txt): return 'ligne de tableau'
    if re.match(r'\W*Profil', txt): return 'Profil en tête'
    if len(re.sub(r'[^A-Za-zÀ-ÿ]', '', txt)) < 15: return 'moins de 15 lettres'
    if re.match(r'^[^A-Za-zÀ-ÿ`"(]', txt): return 'début cassé'
    return None
ecarts = []; n = 0
for p in sorted(D.glob('0[0-4]-*.patch')):
    for sec in re.split(r'(?m)^(?=diff --git )', p.read_text()):
        m = re.match(r'diff --git a/(\S+)', sec)
        if not m or not m.group(1).startswith('docs/schalter/'): continue
        f = m.group(1).split('/')[-1]; z = sec.split('\n')[4:]
        if p.name[:2] == '00': corps = [l for l in z if l.startswith('+')]
        elif p.name[:2] == '03': corps = [l for l in z if not DISCL.search(l)]
        else: corps = []
        if PAIE.search(f) or any(PAIE.search(l) for l in corps): ecarts.append(f'{p.name} {f} : paie/projets')
        if p.name[:2] == '03':
            for l in z:
                if l.startswith('+**Rückweg** : '):
                    n += 1; r = bad(l[len('+**Rückweg** : '):])
                    if r: ecarts.append(f'{p.name} {f} : {r}')
for e in ecarts: print(e)
print('OK' if not ecarts else f'{len(ecarts)} écarts', f'({n} lignes Rückweg contrôlées)')
sys.exit(1 if ecarts else 0)
