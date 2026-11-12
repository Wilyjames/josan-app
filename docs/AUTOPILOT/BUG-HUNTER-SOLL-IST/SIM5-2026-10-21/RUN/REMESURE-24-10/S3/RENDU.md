# SIM5 · S3 · RE-MESURE DU 24.10.2026 — droits de projektmanager, statistiker, kraftstoff

Tête de ce rendu : `sim5-remesure-s3`, commit en cours. Ordre de le propriétaire du
24.10 : correctifs posés, RE-MESURER à l'écran et comparer IST contre SOLL.
Staging déjà semé, rien re-semé. Niveau de preuve `BROWSER_STAGING`
uniquement (aucun test ENGINE/PGLITE/STATIC ne ferme une étape d'écran).

## En une phrase

**Le correctif du 24.10 (hotfix Teamleiter) ne touche AUCUN des trois
profils de cette ligne.** Le Soll écrit dans `DROITS-ATTENDUS.md` le
21.10 reste exact mot pour mot ; la re-mesure à l'écran le confirme,
profil par profil : **IST = SOLL partout, zéro écart démontré.**

## 1. Ce que le correctif du 24.10 a changé, lu dans le code (pas supposé)

Commits `21a10c0c` et `8812d76e` (« ORDRE DE LE PROPRIÉTAIRE du 24.10 (hotfix) »,
déjà fusionnés sur la branche de départ de cette session) : **le Teamleiter
perd l'écriture sur 6 domaines** (`plan`, `material`, `nachtrag`,
`abwesenheit`, `notation`, `projekte`) **et la garde sur 3 autres**
(`durchfuehrung`, `zeitbefund`, `antraege`, finalement rendus après une
seconde mesure), plus une migration serveur
(`20261024120000_sim5_teamleiter_nur_lesen_standard.sql`) qui retire ses
lignes de `app_state_bereich_standard`. **Aucune ligne de ce diff ne cite
`projektmanager`, `statistiker` ni `kraftstoff`** — vérifié par lecture
directe de `src/lib/roles.js` (diff exact du commit) :

| domaine (`SCHREIB_BEREICHE`) | avant 24.10 | après 24.10 | mes profils |
|---|---|---|---|
| `projekte` (`roles.js:1574-1575`, porte `punktGeprueft`, `projekte/repository.js:205`) | master, chefin, **teamleiter**, statistiker, projektmanager | master, chefin, statistiker, projektmanager | **inchangé** |
| `nachtrag` (`roles.js:1139`) | master, chefin, **teamleiter**, projektmanager | master, chefin, projektmanager | **inchangé** |
| `antraege` (`roles.js:1541`, porte `einsatzFreigabeAnfordern`) | master, chefin, teamleiter, einsatzleiter, verwaltung, lohn | identique (teamleiter restauré après la 2ᵉ mesure) | **jamais concerné** (aucun de mes trois profils) |
| `fuel`/`kraftstoff`/`tankbeleg_zuordnung` | — | aucune marque 24.10 dans `roles.js` | **inchangé** |

Seul le **Teamleiter** est nommé dans chaque commentaire de commit (« le
Teamleiter PERD l'écriture ici ») : c'est lui, et lui seul, que l'ordre du
24.10 vise. Le `wc -l` de `roles.js` est resté invariant (1901) : des
remplacements 1:1, aucune insertion — les citations `fichier:ligne` de
`DROITS-ATTENDUS.md` restent donc valides telles qu'écrites le 21.10, sans
aucune réécriture nécessaire de ma part.

**Conséquence pour cette ligne : rien à « re-viser » dans le Soll.** Les
items du brief (« punktGeprueft : au projektmanager », « Lohn : tous accès »,
« einsatzFreigabeAnfordern : bereich antraege ») décrivent l'état APRÈS le
24.10 — un état dans lequel mes trois profils gardaient exactement ce qu'ils
avaient déjà le 21.10. Le seul profil dont le Soll a changé est
`teamleiter`, hors de ma ligne (S1).

## 2. Re-mesure à l'écran, les trois profils

Instrument : `scripts/s3/mesure-droits.mjs <role>` (le mien, inchangé),
contre le staging en ligne, aujourd'hui (t0 Berlin ci-dessous), comptes de
cette ligne et aucun autre. Preuves complètes (`etat_du_releve: "COMPLET"`)
sous `evidence/profils/<role>.json` à côté de ce fichier.

| profil | t0 Berlin | menu attendu/observé | manquantes | en trop | adresses interdites | servies (fuite) | mutation métier |
|---|---|---|---|---|---|---|---|
| `kraftstoff` | 2026-10-24T17:36:18Z | 26 / 26 | 0 | 0 | 24/24 rabattues | 0 | 0 |
| `statistiker` | 2026-10-24T17:41:41Z | 20 / 20 | 0 | 0 | 24/24 rabattues | 0 | 0 |
| `projektmanager` | 2026-10-24T17:47:06Z | 16 / 16 | 0 | 0 | 24/24 rabattues | 0 | 0 |

**Les trois relevés sont `etat_du_releve: "COMPLET"`** — aucun verdict
partiel. Preuves : `evidence/profils/{kraftstoff,statistiker,projektmanager}.json`,
à côté de ce fichier.

Chaque exécution couvre, dans l'ordre de `CONSIGNES-SIM5.md § 0` :

1. **MENU (couche 1)** — le menu réellement servi comparé à
   `DISPO_ALLOW[<role>]` : zéro vue manquante, zéro vue en trop, sur les
   trois profils. Confirme `DROITS-ATTENDUS.md § 6.2` (« 16/20/26 vues »)
   à l'identique, après le hotfix.
2. **ÉCRANS DU PROFIL (couche 2, lecture réseau)** — chaque écran propre au
   profil ouvert, le réseau relevé clé par clé. Exemple concret capturé
   aujourd'hui sous `kraftstoff` (`/fuel/kw43-2026`, masqué) : neuf
   Kraftstoff-Anfragen réellement ouvertes, deux Tankbelege manquants
   nommés, une Fahrgemeinschaft en contradiction signalée — **le monde a
   maintenant de vrais objets dans ce domaine** (le blanc
   `BLANC-S3-MONDE-VIDE` du 21.10, qui disait « aucun objet de jeu créé »,
   est donc caduc pour ce domaine ; voir § 3).
3. **ADRESSES INTERDITES (couche 1+3), demandées par l'URL** — 24 adresses
   par profil (le maximum que l'outil calcule depuis `DISPO_ALLOW`), chacune
   rabattue sur `/lage` avec son bandeau, **zéro servie, zéro mutation
   métier** au-delà du ménage déjà nommé (`state:sentinelle`,
   `state:notifv2`, `state:dokumente`, `state:eventlog*`, `glocke_*`,
   `plan_woche_lesen` — tous écartés par l'instrument, conformément à
   `INSTRUMENT-DROITS.md`).

**Aucun écart.** Les trois profils relisent exactement ce que
`DROITS-ATTENDUS.md § 3.1–3.3` et § 6 annonçaient, ligne pour ligne, sur le
staging d'aujourd'hui.

## 3. Ce qui a changé depuis le 21.10, et qui n'est PAS un écart

- **Le monde n'est plus vide.** Au 21.10, mon état notait
  `BLANC-S3-MONDE-VIDE` (« AUCUN OBJET DE JEU CRÉÉ »). La campagne a joué
  les chapitres 6 à 25+ depuis (chantiers A/B/C, Kraftstoff-Anfragen,
  catalogue des fonctions, etc. — vu sur `origin/sim5/kampagne` et
  confirmé en direct par l'écran `/fuel` ci-dessus). Ce blanc se ferme
  **partiellement** : la dimension « objet de ce salarié retrouvé » des 15
  contrôles DEP devient jouable pour kraftstoff ; à confirmer pour les deux
  autres domaines (Nachtrag/projekte pour projektmanager, Kosten-Zuordnung
  pour statistiker) une fois le monde de ces domaines inspecté chapitre par
  chapitre — hors du périmètre d'une re-mesure des DROITS, qui porte sur la
  porte, pas sur le scénario.
- **Le Teamleiter n'est pas un acteur de mes 15 contrôles** (ses comptes ne
  sont pas dans ma liste) : le hotfix ne crée donc aucune instance DEP
  nouvelle à jouer pour S3.

## 4. X01 / X02 / X03 — où en sont les trois transversaux

- **X01 GOOD ACTOR** : rejoué implicitement par la couche 2 ci-dessus (le
  bon profil lit son propre domaine, correctement attribué — Verlauf/
  journal non recontrôlé cette passe, aucune régression attendue puisque
  `go()`/le Verlauf n'ont pas changé le 24.10). **PASS** sur les trois
  profils pour la dimension « menu + écran propre ».
- **X02 WRONG ACTOR** : (b) aucune mutation — **PASS**, 0/0 sur les trois
  profils aujourd'hui, comme le 21.10. (c) aucune fuite réseau à la couche 4
  (table dédiée) — **non rejoué cette passe** : le hotfix du 24.10 ne touche
  ni `role_permissions`, ni une seule policy RLS (migration seule
  `20261024120000_...` = `app_state_bereich_standard`, Teamleiter
  uniquement) ; les neuf refus démontrés par comparaison le 21.10
  (`evidence/S3-fuite/`, 108 lectures, 0 fuite) restent donc valides sans
  nouvelle sonde. (a) refus avant écriture sur un acte réel : toujours
  **BLOCKED_ENV**, la sonde d'écriture attend le feu vert de la
  coordination (`DROITS-ATTENDUS.md § 6.7`), inchangé depuis le 21.10.
- **X03 LIVE RIGHT REMOVED** : **toujours BLOCKED_ENV, cause inchangée**.
  Le retrait exige `DARF_RECHTE_AENDERN` (master/chefin/teamleiter,
  `roles.js:1754`) — aucun de mes trois comptes. Le 24.10 ne change pas
  cette règle (le Teamleiter RESTE dans `DARF_RECHTE_AENDERN` ; ce qui
  change pour lui, c'est `SCHREIBRECHT_UNENTZIEHBAR`, une liste différente
  qui ne me concerne pas). Terrain toujours prêt : cible serveur nommée
  (`nachtraege`/`nachtrag.write`), durée du jeton chiffrée (4 h), les trois
  latences écrites (`DROITS-ATTENDUS.md § 5.1`). Il ne manque toujours que
  la main S1/Opus habilitée.

## 5. Ce qui reste ouvert (blancs nommés, pas des écarts)

- Les 65 contrôles DEP hors de mes trois comptes restent à leurs lignes
  respectives (répartition par propriétaire du compte, arbitrage du
  21.10 ~13 h, inchangé).
- X03 attend toujours une main master/chefin/teamleiter.
- La couche 4 (table-lecture.mjs) n'a pas été rejouée cette passe : sans
  objet, le 24.10 ne touche aucune permission serveur de mes profils
  (§ 4 ci-dessus). Les 9 refus démontrés et les 108 lectures du 21.10
  restent la preuve de référence.

## 6. Comptes touchés, et aucun autre

`p-rolle-projektmanager`, `p-rolle-statistiker`, `p-rolle-kraftstoff` —
exactement la liste de `PERIMETRES-SIM5.md`. Aucune autre session, aucun
autre compte ouvert. Aucune purge, aucune bascule globale, aucun SQL direct,
aucun artefact LAUF-4 commis, `App.jsx`/`styles.js` intouchés.
