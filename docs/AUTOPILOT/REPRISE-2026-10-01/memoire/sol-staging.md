---
name: sol-staging
description: Poser le sol de mesure de staging (comptes p-rolle-*, miroir prod, 9 témoins) avec staging-sol.mjs et rollen-konten.mjs --staging ; la prod est vide de témoins depuis le reset d'usine
metadata:
  type: project
---

Le 10.09.2026, la production a été trouvée SANS témoins de mesure ni comptes
de campagne (reset d'usine avant la mise en service : 16 clefs, 67
Mitarbeiter). Staging portait un vieux miroir (75 Mitarbeiter) sans témoins
ni comptes : 37 rouges sur 74 au Schirm, toutes « cécité d'instrument ».

**Why:** depuis « un seul build, deux mondes » ([[deploiement-arbre-propre]]),
staging et prod servent le même hash ; le test à l'écran ne se joue QUE sur
staging (la prod est en service, jamais de profil dessus). Sans sol, un
rejeu staging ne prouve rien.

**How to apply:** quatre commandes, dans cet ordre, depuis le checkout
principal (le jeton `sbp_` vient du coffre Windows, le mot de passe des
comptes du coffre DPAPI ; rien ne s'imprime) :
1. `node scripts/v10/balayage/staging-sol.mjs` — inventaire des deux bases.
2. `node scripts/v10/oeil/rollen-konten.mjs --staging` — 15 comptes p-rolle-*.
3. `node scripts/v10/balayage/staging-sol.mjs --spiegel --anwenden` — 12 clefs
   de mesure copiées prod → staging (jamais backup:, file:, chat:, caches).
4. `node scripts/v10/balayage/staging-sol.mjs --zeugen --anwenden` — les 9
   témoins semés depuis semis-soll.mjs (P-R01-VOLLZEIT garde l'id w3a8s42).
L'outil ne peut PAS écrire la production. Chaque clef de staging remplacée est
sauvegardée sous `backup:staging-sol:<clef>:<ts>`. À refaire après tout reset
d'usine ou toute divergence des données. Les mois de paie d'août et les
Nachweise des témoins ne se sèment PAS ici : ce sont les sondes « semis » de
la campagne qui les posent.

**Complément 10.09 (après-midi).** `--zeugen` pose aussi, pour chaque témoin et
pour l'aide de campagne `P-KETTE-S15CONF`, une pièce contrôlée par Pflicht-Typ
du catalogue (`state:verwaltung.maDokumente`) : avec `dokumentRegel =
auch_fehlend`, un témoin sans documents n'est pas planifiable et toute sonde
qui le planifie reste rouge. Les sondes d'écran laissent des résidus sur
staging (fiches P-KETTE-*, cas de Klärung P-R01-*) : les nettoyer par SQL
staging (backup d'abord) quand un rejeu tombe sur « un ancien cas ».

**5e commande, 10.09 13 h : le monde VT10F.** `node scripts/v10/balayage/semis-staging.mjs --anwenden`
verse docs/AUTOPILOT/VT10F/WELT-DUMP.json (photo de `_semis-export.test.js`,
T01…T06, VT10F-B01…B04, 21.09 → 11.10.2026) dans staging par FUSION, sans
toucher au miroir ni aux témoins P-R01. Preuve d'écran : sonde
`vt10f-vier-schirme` (Stammdaten, Wochenplan KW39, Lohn-Monat septembre,
Rentabilität), 11/11 le 10.09. Le mois d'AOÛT des témoins P-R01 n'existe plus
nulle part (reset d'usine) : les 18 sondes Lohn de la campagne V10 qui le
lisent restent rouges par cécité, recommandation = les remplacer par des
sondes sur le monde VT10F, pas reconstruire août à la main.

**10.09.2026 au soir — LE CATALOGUE DOUBLÉ N'ÉTAIT QUE STAGING.** Huit types
de documents sur staging (chaque nom deux fois) : le semis standard de l'app
(`standardTypenSicherstellen`) avait créé quatre types sur un catalogue vide,
puis `--spiegel` a FUSIONNÉ par identifiant les quatre de production
(`reset-september.mjs#fusion` : les listes s'additionnent). La production n'a
que quatre types (lu en lecture seule : `staging-sql.mjs --prod --lesen
state:verwaltung`). Avant d'annoncer « donnée de production », TOUJOURS lire la
production elle-même, pas son miroir fusionné. La migration
`dokumentTypenDublettenZusammenfuehren` (commit 176ccb78) assainit staging et
est sans effet en production.
