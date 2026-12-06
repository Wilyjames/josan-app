# Offenbach rouges — captures AVANT / APRÈS du geste C4-D6a (TrackerLos, clé `projekte:ln_zeile_korrigieren_1204`) — M40-W2, 06.12

- **AVANT** = la prod **ad752bd529**. **APRÈS** = `m40w2/offenbach-rouges-1206` @ **de52c7ee13** (geste dans la cellule LN-Nr.).
- Script : `d6a-captures.mjs` (même harnais que la porte D1 : monde Offenbach PGlite, double PostgREST, réseau bloqué hors 127.0.0.1).
  - Données inventées : 3 lignes LN X-2026-02xx par projet. Compte Leitung (chefin).
  - Build D70 de chaque côté, avec les `VITE_SUPABASE_*` factices du harnais.
- Chromium, 390×844 et 1280×900, deviceScaleFactor 2, clair puis sombre. Clé AUS puis AN.
- Les autres clés sont celles de la prod du harnais.
- Noms de fichier : `d6a-{heute,modell}-{aus,an}-{390,1280}-{hell,dunkel}-{tabelle,korrektur,entfernen}.png`.
  - `heute` = vue Los de LV & Lose (Tracker) ; `modell` = vue Los du Nachtrag-Modell.
  - `-korrektur` = la carte ouverte sur la 2ᵉ ligne ; `-entfernen` = la confirmation.

## Relevé (`releve.json` de chaque côté)
| | avant (AUS et AN) | après AUS | après AN |
|---|---|---|---|
| bouton « Korrigieren » | aucun | aucun | 1 par ligne, dans la cellule LN-Nr. |
| débordement de page / hors écran | 0 / 0 | 0 / 0 | 0 / 0 (table, carte, confirmation) |
| cibles < 44 px (bouton, champs, boutons de la carte) | — | — | 0 |
| contraste le plus bas des éléments neufs, clair / sombre | — | — | 5,78 / 5,52 |
| noms de personnes à l'écran | aucun | aucun | aucun |
| pageerror / console / réseau sortant | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |

- AVANT, clé AN : l'écran d'hier. Le vieux code ignore cette clé pour l'écran : sa couche de données (M10-C5) existait, mais pas de bouton.
- APRÈS, clé AUS : même écran. Le HTML de TrackerLos est identique à l'octet (md5, banc `offenbach-ln-zeile-geste-1206-aus`).

## Premier passage, corrigé (commit de52c7ee13)
- Le premier essai (8bb36d85e2) mettait le bouton dans une colonne « Aktion » neuve.
- En 1280, cette colonne tombait à droite de la table défilante, hors de vue.
- En 390, le champ LN-Datum de la carte était trop étroit (« Fr.… »).
- Correction :
  - le bouton est passé dans la cellule LN-Nr., sans colonne neuve ;
  - le champ date fait 210 à 260 px.
- Les captures APRÈS sont celles du second passage.
