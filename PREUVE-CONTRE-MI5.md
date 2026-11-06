# PREUVE · contre-relecture de la refusion mi-5 du hotfix Schicht (LAUF 4)

Cible : `coord/hotfix-schicht-mi5` **9780c8c1d**, mesurée depuis 6afe3fdfb.
patch-id --stable : `c2d18cf62580`, conforme à l'annonce de B.hotfix.
Le delta, examiné seul, est la RÉSOLUTION de la fusion fe2e3affe × 6afe3fdfb
(`git show --remerge-diff`, 6 fichiers). Le contenu ma-erreichbarkeit et droits-fuites arrive
par fe2e3affe et relève de ses propres relecteurs.

## VERDICT : ACCEPTÉ avec mineurs (tête 9780c8c1d)

## Résolution

- `hooks.js` : le clic et `faellige` passent tous deux par
  `wochenplanListe(week, wer, statusMap, { ausser, conf2: daten.conf2 })`. Les recettes R7' et M3
  sont donc unies, et les juges `nichtBestaetigbar`, `geaenderte`, `abgelehnte` et `alleGruen`
  portent `wer`. ✔
- `planSenden.js` : les imports `planAm`, `istMeineSchicht` et `meineFiche` sont présents.
  `glockeFuerMaGesendet` (c) est conservée, et `schichtFreigegeben` est jugé par cellule (mi-5).
  `zelleSichtbar` garde `planAm` (a). ✔
- Assertions de source : elles sont seulement élargies, avec `(name|wer)` et `conf2` en option.
  Aucune n'est retirée. ✔

## Chiffres

| Mesure | Résultat |
|---|---|
| Bancs : hotfix-0611-*, m3-zellname, w2-datenschicht, et les fichiers de test qui importent planSenden ou hooks | 70 fichiers, **668 verts, 1 rouge** (w2-datenschicht P04 = K1, toujours là) |
| Mutants à moi | **4 tués sur 4** : X1 clic sans conf2 (1), X2 `faellige` par name (1), X3 `zelleSichtbar` sur `stand.am` brut (8), X4 `freigegeben` par nom (2) |

## PS-01 (KV conf2), à la demande de C

Ni le header de 150600 ni la passation ne prétendent couvrir le KV. Le « appel API direct » de
l'en-tête vise `schicht_bestaetigen`/RPC (l.40). Le déclencheur porte sur `zuweisungen` seule.
**PS-01 est donc hors lot**, et non un défaut de la tête.

## Mineurs

- **K1 (persiste)** : la carte des clés n'est pas régénérée, et w2-datenschicht P04 est rouge.
  Correction : `node scripts/echtzeit-karte.mjs`.
- **m-3 · Parité JS ↔ SQL rompue par mi-5** (constaté à la lecture, sans sonde PGlite).
  - Le client juge désormais l'envoi PAR CELLULE (`waZelleGesendet` : graphie de la cellule,
    propriété par maId, orphelines de `state:wa_ohne`).
  - Le juge SQL de 150600, lui, cherche la clé `<tag>_<nom de la FICHE>`, puis
    `wochenplan_versand.name_schluessel`. Or le miroir `kvs_wa` (20261027010700:67) n'écrit que
    `name_schluessel`, sans `mitarbeiter_id`.
  - Scénario : une cellule « A. Muster » rattachée par maId à la fiche « Anna Muster », et un plan
    envoyé sous `<tag>_a. muster`. Le client propose la confirmation. Le serveur rend
    `nie_gesendet` : 42501 pour la RPC, et `woche_bestaetigen` filtre en silence.
  - Le serveur est plus STRICT, donc il n'y a pas de fuite de droits. Le défaut est latent tant
    que `zuweisungen` reste vide et que `write_to=tables` est coupé.
  - À reprendre plus tard : juger sur la clé de la cellule du `source_key`, et lire
    `state:wa_ohne`. Ne bloque pas la pose.
