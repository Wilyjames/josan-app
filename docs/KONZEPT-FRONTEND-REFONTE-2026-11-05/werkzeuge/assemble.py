#!/usr/bin/env python3
"""Assemble les chapitres du concept en un seul document et prépare le dossier de livraison.

Usage : python3 -I assemble.py [--repo /home/user/josan-app]
Sortie : konzept/KONZEPT-FRONTEND-REFONTE-2026-11-05.md (+ copie dans le dépôt si --repo)
"""
import os, re, sys, shutil, glob, datetime

K = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(os.path.dirname(K), 'agents', 'md')
NAME = 'KONZEPT-FRONTEND-REFONTE-2026-11-05'
ORDER = ['teil1.md', 'teil2.md', 'teil3.md', 'teil4-bausteine.md', 'teil5-mitarbeiter.md', 'teil6-licht.md',
         'teil7-performance.md', 'teil8-baenke.md', 'teil9-css.md', 'teil10-lose.md', 'teil11-sync-qcm.md']
BILDER = [('bureau-lage', 'La Lage au bureau (1440 × 900) : la barre aux seuls Ressorts, la salutation première, les quatre portes, Heute im Einsatz, Jetzt erledigen, la bande Josan en bas.'),
          ('bureau-lage-dunkel', 'La même Lage en thème sombre : coque #0C1826, contenu sur ses trois paliers, or de nuit.'),
          ('bureau-ressort', 'La page du Ressort Disposition : la seule scène bleu nuit pleine, les sept modules avec leurs compteurs, ce qui compte aujourd\'hui, le dernier mouvement du Ressort.'),
          ('bureau-plan', 'Le Wochenplan au bureau, rail étroit et Werkbank épinglée : Ressort-Leiste bleu nuit, Kopfzeile, Werkzeugleiste en clair, Instrumentenzeile, grille à colonne Baustelle collante, onze commandes visibles, Kasten en quatre zones et trois états.'),
          ('bureau-plan-dunkel', 'Le Wochenplan en thème sombre.'),
          ('bureau-ln', 'Un Ressort à un seul module (Leistungsnachweise) : le Kopf de module soudé à 72 px sur bleu nuit, les Kennzahlen, les Bereiche en onglets soulignés d\'or, la Tafel.'),
          ('telefon-lage', 'La Lage au téléphone (390 × 844) : Kopfleiste d\'une ligne, salutation, Nächster Schritt, Daumenleiste à quatre cases plus Mehr, J au-dessus de la barre.'),
          ('telefon-plan', 'Le Wochenplan au téléphone : Ressort-Leiste de 48 px, ‹ KW ›, outils en pastilles, sept colonnes avec étiquette collante de 92 px, Falten après la grille.'),
          ('telefon-lage-dunkel', 'La Lage téléphone en thème sombre.'),
          ('ma-heute', 'L\'app Mitarbeiter, Heute : tête bleu nuit avec date · KW et bouclier Notfall, salutation une seule fois, la carte rouge de la prochaine Schicht, Jetzt zu tun, les sept onglets.'),
          ('ma-plan', 'L\'app Mitarbeiter, Plan : Deine Woche collante, la carte de Schicht en quatre zones à la verticale, le tri-état en texte, un seul bouton plein.'),
          ('ma-heute-dunkel', 'Heute en thème sombre.')]


def lesen(p):
    with open(p, encoding='utf-8') as f:
        return f.read().strip() + '\n'


def toc(text):
    lines = []
    for m in re.finditer(r'^(##|###) (.+)$', text, re.M):
        lvl, t = m.group(1), m.group(2).strip()
        lines.append(('- ' if lvl == '##' else '  - ') + t)
    return '\n'.join(lines)


def main():
    repo = None
    if '--repo' in sys.argv:
        repo = sys.argv[sys.argv.index('--repo') + 1]
    parts = []
    for n in ORDER:
        p = os.path.join(K, n)
        if not os.path.exists(p):
            print('MANQUE', n); continue
        parts.append(lesen(p))
    body = '\n\n'.join(parts)
    # §15 maquettes
    bilder = ['## 15 Les maquettes (die Entwürfe)', '',
              'Douze rendus de la maquette HTML (`maquetten/maquetten.html`, tokens P0 clair et sombre, Inter servie localement), capturés à l\'échelle 2. Ce sont des dessins, pas des écrans codés : les chiffres y sont ceux de la démo du 05.11.', '']
    for b, t in BILDER:
        bilder.append(f'### {b}\n\n{t}\n\n![{b}](./{NAME}/bilder/{b}.png)\n')
    annexes = ['## 16 Les annexes (die Anlagen)', '',
               f'Tout est dans `docs/{NAME}/` :', '',
               '- `ENTSCHEIDUNGEN.md` — la colonne vertébrale des décisions, telle qu\'elle a gouverné la rédaction.',
               '- `rapports/` — les dix lectures du front actuel (coque et navigation, feuille et jetons, Wochenplan, app Mitarbeiter, écrans de module, données et performance, formulaires et dialogues, Wortlaut et doctrine, bancs et contraintes, typographie et icônes), chacune avec ses mesures et ses commandes.',
               '- `esquisses/` — les six esquisses indépendantes (le contenu d\'abord, la tâche d\'abord, le téléphone d\'abord, le système, le Wochenplan comme instrument, la chaleur et la lumière).',
               '- `jugements/` — les dix-huit jugements (œil du propriétaire, ingénieur de la maison, utilisateurs sur place) qui ont trié les esquisses.',
               '- `bilder/` — les douze rendus ; `maquetten/` — la maquette HTML qui les produit et son script de rendu.',
               '- `captures/` — un échantillon de l\'app actuelle (planches) qui fonde le §1.', '']
    kopf = [f'# {NAME}', '',
            '**Josan Cockpit — KONZEPT Die Schale und die Schirme neu gesetzt : la refonte profonde et complète du front, non régressive, dans le même sens.**', '',
            f'Version 1 du 05.11.2026 (assemblée le {datetime.date.today().strftime("%d.%m.%Y")}). Branche `claude/konzept-frontend-refonte-2026-11`, écrite sur l\'app actuelle `origin/audit/integration-20261104` (train 11, `3028c797`). Ce document est l\'ordre de travail des fenêtres dès que Wilfrid a répondu aux questions du §14 ; ses défauts s\'appliquent sinon.', '',
            '## Sommaire', '']
    full = '\n'.join(kopf) + toc(body + '\n' + '\n'.join(bilder) + '\n'.join(annexes)) + '\n\n' + body + '\n\n' + '\n'.join(bilder) + '\n' + '\n'.join(annexes)
    out = os.path.join(K, NAME + '.md')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(full)
    print('écrit', out, len(full), 'caractères')
    if repo:
        d = os.path.join(repo, 'docs', NAME)
        os.makedirs(d, exist_ok=True)
        shutil.copy(out, os.path.join(repo, 'docs', NAME + '.md'))
        shutil.copy(os.path.join(K, 'ENTSCHEIDUNGEN.md'), os.path.join(d, 'ENTSCHEIDUNGEN.md'))
        for sub, pat in [('rapports', 'lesen-*.md'), ('esquisses', 'entwerfen-*.md'), ('jugements', 'richten-*.md')]:
            os.makedirs(os.path.join(d, sub), exist_ok=True)
            for p in glob.glob(os.path.join(A, pat)):
                shutil.copy(p, os.path.join(d, sub, os.path.basename(p)))
        os.makedirs(os.path.join(d, 'bilder'), exist_ok=True)
        for b, _ in BILDER:
            shutil.copy(os.path.join(K, 'bilder', b + '.png'), os.path.join(d, 'bilder', b + '.png'))
        m = os.path.join(d, 'maquetten')
        os.makedirs(os.path.join(m, 'fonts'), exist_ok=True)
        for n in ['maquetten.html', 'render.cjs', 'logo.png']:
            shutil.copy(os.path.join(K, n), os.path.join(m, n))
        for p in glob.glob(os.path.join(K, 'fonts', '*')):
            shutil.copy(p, os.path.join(m, 'fonts', os.path.basename(p)))
        print('copié dans', d)


if __name__ == '__main__':
    main()
