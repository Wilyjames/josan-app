---
name: notices-academy
description: "Collection « JOSAN Cockpit Academy » (docs/handbuch) — 14 profils, tout en FRANÇAIS, tout en CLAIR (le propriétaire n'aime pas le dark mode), HTML responsive + PDF, captures régénérables"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4d23efa9-9e1b-4ac0-8ca2-56df6bbca7de
  modified: 2026-08-07T09:35:07.866Z
---

# Les notices d'utilisation — décisions de le propriétaire (07.08.2026)

Livré dans `docs/handbuch/` (31 pages HTML + 31 PDF) avec les scripts de
régénération dans `scripts/handbuch/` (voir `docs/handbuch/README.md` pour le
détail technique). Ce qui suit, ce sont les **choix** qu'il a tranchés et qu'il
ne faut pas re-proposer autrement :

- **Tout en français.** Il a d'abord répondu « Français », puis envoyé un
  concept truffé d'intitulés allemands ; re-interrogé, il a confirmé
  « tout en français ». Seuls les mots qui apparaissent à l'écran restent
  allemands (Schicht, Bestätigung, Leistungsnachweis…).
- **Pas de dark mode.** « le dark mode ne me plait pas » → couverture, barre de
  navigation et en-têtes de tableaux en clair. Et il a aussi visé le menu navy
  de l'app dans les captures : celles-ci sont donc **recadrées sur `.main`**
  (contenu seul) ; une seule image par profil montre la fenêtre entière
  (`<rôle>__fenster`), là où le menu est le sujet.
- **Le HTML doit s'ouvrir sur mobile et être responsive** — pas seulement
  imprimable.
- **Structure imposée par lui** (message du 07.08) : couverture, cockpit avec
  repères numérotés, écran par écran (voir / faire / statuts / *ce qui se passe
  après*), procédures au format Ziel–Voraussetzung–étapes–Systemreaktion–modules
  touchés–résultat, chaînes de conséquences, journée type, checklist, erreurs
  fréquentes, « ce que je n'ai pas le droit de faire », Quick Start, index
  « je veux… ». Guides Statistik et Administrator volontairement plus poussés.

## Pièges rencontrés (à ne pas refaire)

- La **déduplication par empreinte** des captures faisait pointer
  `einsatzleiter__notation` vers le cliché d'un autre profil : chaque vue garde
  désormais son fichier.
- `page.evaluate` + `canvas.toDataURL` sur des images `file://` échoue
  silencieusement sans `--allow-file-access-from-files` (les PDF restaient à
  18 Mo au lieu de 4).
- Le report de congés expire au **30.03** (`uebertragVerfaelltAm`), pas au
  31.03 — le commentaire de `roles.js` est faux sur ce point.

Voir [[reprise-v2-etat]] pour l'état du produit, [[wortlaut-fait-foi]] pour
l'autorité des exigences.
