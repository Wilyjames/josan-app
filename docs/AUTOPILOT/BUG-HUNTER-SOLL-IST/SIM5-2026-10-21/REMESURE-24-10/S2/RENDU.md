# RENDU · S2 · RE-MESURE 24.10.2026

**Tête** : branche `sim5-remesure-s2`, base `6cea6e7b5` (`pose-deux-lignees`),
commits de cette passe : `2ee29b18c`, `b2cc10744`, `66f27170a` (+ celui-ci).
Staging mesuré : `https://josan-app-staging.josan-cockpit.workers.dev`,
**build_servi `index-Cj1OXjO1.js`** sur chaque écran relu aujourd'hui (lu sur
la page, jamais supposé).

**Comptes** : `p-rolle-lohn`, `p-rolle-lnb` (et **aucun autre**).
`p-rolle-qm` a été retiré en cours de passe par la coordination (d2,
message reçu ~17h51 UTC) — repris par la nouvelle ligne S2B sur ordre de
le propriétaire ; je n'ai jamais ouvert ce compte cette passe, rien à fermer de mon
côté. Les 15 instances QM (chapitre 21-22) et ses 5 contrôles DEP sortent
donc de mon périmètre (`BLANC-S2-REMESURE-SCOPE-QM-01`).

## Chiffres

| | |
|---|---|
| Instances dans mon périmètre (lohn+lnb, QM retiré) | **59** |
| Contrôles DEP (profil × 5 salariés) dans mon périmètre | **10** (5 lohn + 5 lnb) |
| Rejouées à l'écran cette passe avec verdict PASS/FAILED | **5** (S008.P01, M01-M05) |
| — PASS | 2 (M01, M03 — 22 €/h, 21 €/h, corrects) |
| — FAILED, écart déjà connu, toujours ouvert | 2 (M02, M04 — 100 SI toujours +0€) |
| — ÉCART NOUVEAU trouvé cette passe | 1 (M05 — « 3 €/h fest » au lieu de 23 €/h) |
| Blocage racine re-vérifié à l'écran (statut inchangé, BLOCKED_ENV) | 12 (chap. 17-19, cause S028) |
| Blocage inféré par chaîne de dépendance (pas réécranné) | 10 (chap. 16, S081/S082) |
| BLOCKED_CALENDAR confirmées encore futures (via /antr) | 32 (chap. 26 S126-S131 + chap. 28 S137/S138) |
| **Total avec un statut daté au 24.10, aucune instance muette** | **59/59** |
| DEP (droits) : menu + écrans interdits, niveau profil | **10/10 PASS** (0 manquante/en-trop, 48/48 écrans interdits rabattus sur les deux comptes, 0 mutation métier, 0 abandon de garde) |
| Écarts (ABW) | **2** |
| Blancs nommés | **4** |

## Écarts (preuve d'écran) — `ECARTS.jsonl`

1. **`ABW-LOHN-CATALOGUE-100SI-01`** — le catalogue global `100 SI` reste à
   +0 € au lieu de +1 € (`paket/03-FIXTURE-5-MA.json`). `150 SA` est bien
   passé à +2 € depuis la dernière mesure (22-23.10) — la moitié du
   correctif a tenu, l'autre non. M02 (Benoit Muster) lu à 18 €/h, M04
   (Daria Muster) à 17 €/h, au lieu de 19/18 €/h attendus. **Écart déjà
   nommé par le train Lohn (`BLANC-LOHN-CATALOGUE-FUNKTION-01`,
   22-23.10) — toujours vrai après les correctifs du 24.10, pas un
   nouveau constat mais une reconfirmation négative.**
2. **`ABW-LOHN-MO5-ZUSATZ-INDIVIDUEL-FEST-01`** — NOUVEAU. La surcharge
   individuelle de +3 €/h d'Elena Beispiel (M05) sur sa fonction active
   `150 SA` est posée dans le champ de **taux fixe** de la table
   Stundenlöhne (`title="3 €/h · fest"`) au lieu du champ `± Zusätze`
   individuel : elle serait payée 3 €/h sur `150 SA`, pas 23 €/h (20
   Grundlohn + 3 eigen attendus). Candidat le plus probable : une erreur de
   **donnée de semis** (le +3 de la fixture tapé au mauvais endroit), pas
   affirmé comme défaut de Josan — nommé avec sa preuve exacte, la cause
   reste à départager par une relecture indépendante avant toute
   correction.

Ni l'un ni l'autre n'a encore reçu de contre-épreuve par un agent distinct
(règle §8 : « Aucun écart n'entre au compte des défauts démontrés sans
reproduction exécutée et contre-vérification »). Je les livre comme
candidats prouvés à l'écran par moi seule cette passe.

## Blancs nommés — `BLANCS.jsonl`

1. **`BLANC-S2-REMESURE-S028-01`** — S028 (affectation du personnel sur
   Musterstadt A/B/C) **toujours non joué** au 24.10 : `/ln/kw45-2026`
   sous `p-rolle-lnb` affiche encore « ⚠ Niemand ist für diese Baustelle
   eingeplant » pour les trois chantiers. Bloque 12 instances (chap. 17-19).
2. **`BLANC-S2-REMESURE-CH16-01`** — S081/S082 (chap. 16, 10 instances)
   restent BLOCKED_ENV par la même chaîne de dépendance (S080 → S028),
   **inféré** cette passe, pas rejoué directement à l'écran (économie d'une
   troisième connexion sur un blocage déjà établi deux fois
   indépendamment par d'autres lignes).
3. **`BLANC-S2-REMESURE-ABSENCES-01`** — chap. 26 (S126-S131) et chap. 28
   (S137/S138), 32 instances, encore futures par construction (semaine FIN
   02-06.11, clôture dès le 30.11) ; confirmé en passant que `/antr` ne
   montre encore aucune absence active.
4. **`BLANC-S2-REMESURE-SCOPE-QM-01`** — administratif, voir ci-dessus.

## Preuves

- `REMESURE-24-10/S2/dep-lohn.json`, `dep-lnb.json` — mesure DEP complète
  (arrivée, menu, 9+6 écrans « miennes », 24+24 écrans interdits), niveau
  `BROWSER_STAGING`, masquage des tiers appliqué.
- `REMESURE-24-10/S2/lohn-chiffres-catalogue.json` — catalogue global et
  barème des 5 sujets du jeu, lu au `.value`/`.title` des `<input>` (jamais
  `.innerText`, qui ne voit rien des champs de saisie — bug trouvé et
  corrigé dans mon propre script avant dépôt, voir son historique de commit).
- `REMESURE-24-10/S2/lnb-ln-kw45-s028.json` — `/ln` sur KW45, bandeau S028
  cité mot pour mot.
- `remesure-lohn-chiffres.mjs`, `remesure-lnb-kw45.mjs` — les deux scripts
  de mesure écrits cette passe, lecture seule, aucune écriture tentée,
  aucune mutation métier observée sur les deux comptes (`mutations_metier_du_run`
  = 0 dans les deux DEP).

## Ce qui reste sur la table pour la prochaine passe

- Rejouer S008.P01 (M02, M04, M05) dès que le catalogue `100 SI` et la
  cellule `150 SA` d'Elena sont corrigés — pas avant.
- Dès que S028 avance (einsatzleiter, `p-rolle-einsatzleiter`, hors de mon
  périmètre de compte) : rejouer chap. 16 (S081/S082, lohn) et chap. 17-19
  (lnb) pour de vrai, plus que confirmer le même blocage.
- Chap. 26/28 : à la date réelle (02.11 puis 30.11.2026).

**Livré.** Rien d'autre à jouer dans mon périmètre actuel sans une donnée
qui n'existe pas encore sur le staging.
