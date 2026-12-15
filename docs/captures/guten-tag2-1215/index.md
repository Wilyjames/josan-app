# hotfix:guten_tag_1215 — v2 : la carte d'accueil (captures relues)

Monde factice, horloge 15.12.2026 14:30 Europe/Berlin, carte de prod du 15.12 (entlasten « aus »), profil « Maren (erfunden) ».
Script : `node scripts/guten-tag-1215/captures.mjs` ; mesures : `mesures.json` (aucune requête hors 127.0.0.1).

- `cote-a-cote-lage-1440-clair.png` : prod (clé AUS) | nouvel accueil (clé AN).
- `cote-a-cote-v1-v2-lage-1440-clair.png` : v1 @2cff4576a9 (une ligne) | v2.
- `lage-<390|1440>-<clair|sombre>-<prod|an>.png` : Lage Geschäftsführung, viewport.
- `ma-390-<clair|sombre>-<prod|an>.png` : Mitarbeiter, onglet Plan.

Relu :
- Titre d'accueil plus grand que tout autre texte de la page : 46,4 px contre 38 px à 1440 ; 34,4 px contre 30 px à 390.
- 390 : scrollWidth = 390, aucun débordement ; le titre tient sur une ligne.
- Sous la carte, la Lage est identique (même bord du Leitstand, x = 306) ; aucun pli (falten = 0).
- Sombre : fond chaud or sur sombre, prénom or clair, lisible.
- Mitarbeiter : « Guten Tag, Linus » en gras (prénom or), la date en dessous ; prod : la date seule.
