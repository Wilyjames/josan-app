# RAPPORT — LOT J « Geld-Sicht » — a/lot-j-geld-sicht-1111

État : ARRÊTÉ sur ordre. Travail fait et poussé ; train 30 (`a/train-30-assemblage-1111`) fusionné dans la branche.

## Fait
- Migrations 20261111109000 (deux droits semés à parité : `material.miete_geld`, `antraege.vorschuss_betrag_sehen`) et 20261111109100 (interrupteurs `geld_sicht.<teil>`, AUS par défaut). Aucune migration appliquée nulle part.
- F1 Potenzial € en notification, F2 envoi Wirtschaftsbuch/Lohnbuch, F3 prix de state:material, F4 montant du Vorschuss : chacune derrière son interrupteur (potenzial, doku, material, vorschuss). AUS = comportement d'aujourd'hui, aucun droit retiré.
- `material.miete_geld` lu par le client (`rechtOderStandard`), inventaire des rôles et manifeste mis à jour.
- Faute Fuhrpark (perte de montant à l'écriture, material EIN) corrigée, banc rouge→vert.
- Fautes mitteilungen de l'audit groupe 3 (H2–H5) corrigées, banc dédié.
- Bancs : `src/__tests__/lot-j-geld-sicht/` (PGlite 21, client 15, audit g3 10) verts.
- Runbook : `docs/schalter/geld-sicht.md`.

## Vérifié après fusion du train 30
- 390 fichiers de bancs verts sur 392, manifeste 0 écart, eslint 0, build 133 fichiers, invariants de lignes intacts.
- Les 2 rouges sont ceux du train lui-même, hors périmètre, non touchés : `w4-reihenfolge-31-32` (ajouter "20261111101000" à NACH_32) et `rollen-inventar-wache` (koordination/logic.js:1575, `r !== "qm"`).

## Reste
- Rien dans le périmètre du lot.
- POUR WILFRID (rien n'est basculé) : les quatre interrupteurs `geld_sicht.*` (profil par profil dans le runbook) ; Rentabilität du Teamleiter ; saisie des locations par le Fuhrpark.

---

# REPRISE M1.lot-j (11.11, 03:40Z–08:55Z) — ARRÊTÉ sur ordre de relève (SAUVEGARDE §8, 08:46Z)

## Fait dans cette reprise
- **Fusion de la tête du train** `coord/train-ecrans-5 @ac82d59cc9` : commit `7dec30073`. Un seul conflit, `supabase/baseline/manifest-abweichungen.json` (artefact) : côté train (112000, 120000, 121000 sortent de l'attente), puis entrées `ausstehend` des migrations non posées remises. `node scripts/db-manifest.mjs vergleich` : 0 écart, code 0. `dokumentation/repository.js` et `antraege/logic.js` : plus de conflit.
- **Fautes J-D1, J-D2 (A.q-dette, bus 04:07Z)** : commit `0d21b8d03`, dans `20261111109000_geld_sicht_rechte.sql` (non posée).
  - J-D1 : ligne `rechte_katalog` des deux droits, placée AVANT la semence, `on conflict (recht) do update` (la version proposée — en fin de fichier, `do nothing` — n'écrivait rien : le déclencheur `trg_rechte_katalog_nachziehen` fabrique déjà une ligne générique à la semence).
  - J-D2 : `antraege.vorschuss_betrag_sehen` semé depuis les porteurs vivants de `lohn.betraege_lesen`, sans l'Einsatzleitung (G40). Tranché selon PROTOCOLE §7 « aucun droit retiré sans décision ». Semence du dépôt inchangée (administrator, geschaeftsfuehrung, lohn).
  - Banc `src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js` : 2 cas neufs, 2 rouges avant, 23/23 après (code 0). Manifeste : 0 écart. Runbook `docs/schalter/geld-sicht.md` mis à jour.
  - J-D3 : NON faite, rendue à A.q-dette (fichier de `src/lib`, dépend de son PATCH 01).

## Ce que la branche apporte au train (pour A)
- 499+ commits devant `coord/train-ecrans-5`, dont 13 du lot J. Les 487 autres = `ca9c91d7b4` (ancienne candidate du train 30 : 621 fichiers, migrations 101000, 102000, 106000, 106100, 106200, 106300 des lots A, B, F), ABSENTE du train. Contre la candidate `2a8b95bc09` (mesure A.t32, 03:54Z, sur 7dec30073c) : 4 derrière / 12 devant, seul conflit le manifeste.
- Fichiers PROPRES au lot : `src/modules/{antraege/logic.js, dokumentation/repository.js, material/miete.js, mitteilungen/warteschlange.js, statistik/entscheidungen.js}`, `src/lib/geldSicht.js`, `src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js`, `src/__tests__/lot-j-geld-sicht/*` (3), `src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js`, migrations 109000 et 109100, `scripts/rechte/rollen-inventar-bestand.json`, `docs/schalter/geld-sicht.md`, manifeste.

## Interrupteurs
- Les 4 `geld_sicht.*` (material, vorschuss, potenzial, doku) sont AUS par défaut : aucune migration ne pose « ein » ; `geldSichtAn` rend false si la carte est illisible. Parité AUS = avant : banc PGlite du lot, vert.

## Banc entier — INCOMPLET, PAS DE RENDU
- Tranches 1–3 sur `7dec30073` (04:02Z, 04:17Z, 04:30Z), code 1 chacune : 2 842 fichiers, **5 rouges NON rejoués seuls, causes NON établies** :
  - `src/__tests__/w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite.test.js` (4 cas ; borne de temps, machine chargée ?)
  - `src/__tests__/gate-sweep.test.js` (3 cas : `statistikRepository.rechnungZeitraumSetzen` / `…Zuruecksetzen` · CLOSED MONTH : gruen → ohne)
  - `src/__tests__/lauf4/leser-anker-poser.test.js` (⑬ artefact pas régénéré)
  - `src/modules/lohn/__tests__/audit/audit-lohn-rejeu-buildgeld-appelants.test.js` (1 appelant sans lohnZaehlt + befund)
  - `src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js` (② `erneut_abgelehnt` sans libellé)
  Aucun de ces fichiers n'est du lot J ; à comparer à la candidate du train 30 avant de les attribuer.
- Tranches 4–6 : lancées 08:47Z, INTERROMPUES à l'arrêt (et sur un arbre mixte : la migration a changé pendant la tranche 4). À relancer en entier sur la tête.
- `npm run build` : NON rejoué.
- Bancs `.rouge` des parcours à rejouer sur la tête (demandés par M1.r15a / M1.r16c), NON joués : 021 `plan-fusion-kastenfelder`, 025 `p025-ein-tage`, 027 `team-einsatzleiter-browser` (cas P027-2), 068 `kosten-tausender`.

## Fautes reçues
- Traitées : J-D1, J-D2 (ci-dessus).
- Refusées et renvoyées (fichiers hors lot, venus du train 30) : P051-F1 (→ M1.r16b pour M1.c-antraege), P068-D3 et P068-D4 (→ M1.r16c pour les propriétaires).
- Non traitées : J-D3 (à A.q-dette) ; rejeu des bancs .rouge P021-F1, P025-F5, P027-2, P068-F1 (messages bus de M1.r15a non accusés : …vw4y, …jpge).

## À signaler (§7)
- Le commit `7dec30073` (poussé) porte une ligne `Co-Authored-By` avec un nom de modèle. Non réécrit (pas de force-push). Les commits suivants n'en portent pas.

## POINT D'ARRÊT
Tête `a/lot-j-geld-sicht-1111` = le commit WIP qui porte ce rapport (au-dessus de `0d21b8d03`). Prochain pas : (1) banc entier 6 tranches sur la tête ; (2) rejouer seuls les rouges et les comparer à la candidate du train 30 ; (3) bancs .rouge des parcours 021/025/027/068 ; (4) `npm run build` ; (5) RENDU au chef et sur le bus.
