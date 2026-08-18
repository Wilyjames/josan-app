PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **1 ligne `OPEN`** (P3, famille
  « HEUTE », ouverte par ce tick) : le mode au prochain boot est **RETEST**.
STATUS=✅ **TICK_CLOSED — RETEST P2 fermé ; il a DÉCOUVERT le défaut n°251,
  corrigé, déployé et rejoué à l'écran dans le même tick.**
LAST_CLOSED=**RETEST P2 après n°250 + DÉFAUT n°251 « le Zeitraum commençait un
  jour trop tôt ».** ① **(a) PASS-JOUE** : le nouvel écrivain du cycle de vie
  (n°250) tient — A→B→A' sur les KPI `3·1·1·0`→`2·1·1·1`→`3·1·1·0`, et la
  persistance est prouvée par un **RECHARGEMENT COMPLET**, pas par l'écran qui
  bouge. ② **(b) DÉFAUT n°251, famille (i)** : `isoOf` = `dayDate(...)`
  `.toISOString().slice(0,10)` → une Date LOCALE minuit bascule en UTC et
  retombe sur la VEILLE. Mesuré : `T11-BAU-NACHTRAG`, seul Einsatztag
  `Mi 05.08.26`, panneau ouvert sur `04.08→04.08` = **`🎯 0 BAUSTELLE`** — les
  trois portes (LN, Rechnung, Tankbeleg) visaient le vide. ③ **LA RÈGLE ÉTAIT
  DÉJÀ ÉCRITE** (`ln/hooks.js` l. 283, audit 23.07) et appliquée à **3** appels
  sur **15** : rouge-avant chiffré `6+5+1`, `isoDay` à `3` au lieu de `9`.
  ④ **MÊME ARGENT QUE LE n°75** : celui-ci avait corrigé le CONSOMMATEUR
  (`tagStart`/`tagEnde`) ; le producteur, lui, écrivait toujours la veille —
  banc ⑦ : 900 € → **0 €** et `unmatched 1`. ⑤ **LE COMPTEUR NE SUFFIT PAS** :
  sur un Kasten multi-jours `🎯` rend `1` avant comme après, en visant le
  MAUVAIS jour (`P-TEST17-STORNO` : `19.08` **Storniert** au lieu de `20.08`
  travaillé). Seul un Kasten d'un seul jour fait tomber le compteur à 0 — c'est
  pourquoi les TEST 22/33/53 ne l'ont pas vu. ⑥ 12 sites ramenés à `isoDay`.
NEXT_DEFECT=n252 (nextN = 252)
LAST_COMMIT=`47fe4d2` — le n°251 et ses registres partent dans ce tick
LAST_BUILD=**index-Cs6x6Yyt.js**, Version ID `08395853-1284-4b96-9ab6-8019fa96b24d`
AUTH_STATE=**AUTHENTIFIÉ**, session retrouvée sur disque, aucun AUTH_BOOTSTRAP.
  ⚠ Playwright est encore reparti à `about:blank` **une fois** : relire
  `location.href` avant de conclure à une panne, et re-naviguer.
  ⚠ **MIGRATIONS NON VÉRIFIÉES CE TICK** (2ᵉ fois) : `migration-supabase.ps1`
  refusé par la garde de permissions du worker, sous deux formes. Aucune autre
  route vers la base n'a été tentée (contrat). Aucun SQL postérieur au
  `20260813120000` → `A_JOUR` très probable, **non prouvé**. Les commits
  `9bc5f45`/`1e4c20a` (phase M, M-9) ne touchent QUE des docs — vérifié.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 · n°242 · TEST 56 porte ③ · n°245 « le refus de `schichtTor` n'est pas
  observable depuis un écran » · TEST 57 (a)(b) · n°247 (a)(b)(c) · TEST 58
  (a)(b) · n°249 · n°250 `wiederherstellen` sans bouton à son nom
  · **NEUVE — `datencenterBadge` n'est lu par AUCUN écran** : calculé à
  `datencenter/hooks.js` l. 100, le bouton de nav « Datencenter » ne porte pas
  de compteur là où « Kraftstoff 1 » et « Leistungsnachweise 5 » en portent un ;
  `logic.js` l. 85 annonce pourtant « badge de navigation ». Forme (ii), vérifié
  deux fois dont une sur page fraîche. **Non traité : une seule unité par tick.**
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne P3** — la famille « HEUTE » (~25 sites
  `new Date().toISOString().slice(0,10)` employés comme date du jour, dans
  Unterkunft/Fuhrpark/Lohn/Fahrgemeinschaft/Verlauf/Verwaltung). **Écartée
  VOLONTAIREMENT du commit n°251** : autre fait (« aujourd'hui », pas un jour
  d'Einsatz), décalage seulement entre 22:00 et minuit, et 8 modules sans preuve
  d'écran par module. À trancher : un helper `heuteIso()` unique, ou module par
  module ? ⚠ NE PAS toucher `Date.UTC` (`durchfuehrung` l. 67), l'arithmétique
  tout-UTC (`einsatzsteuerung` l. 1709) ni le garde `T12:00:00` (`verwaltung`
  l. 494) : ils sont CORRECTS.
STALE_PASSES=**aucun.** Le correctif ne réécrit aucun enregistrement : il change
  une valeur par défaut de formulaire et le formatage des Zeiträume à venir. Sol
  re-mesuré au centime après deploy : `Summe 3 · 19:00 · 88,00 € · −6,98 € ·
  81,02 €`, `16 OFFEN`, 0 erreur console, 638 `/rest/v1/` toutes en `200`.
  Aucun objet `P-*` créé ; production rendue à l'identique.
FLAKY_BLOCKERS=aucun. **9ᵉ occurrence** de la famille de contention, la plus
  large : 12 échecs / 10 fichiers au 1ᵉʳ passage (374 s), **509/509 fichiers et
  7877/7877 tests verts au re-run** (74 s). Motifs lus un par un comme l'exige la
  leçon du n°163 : **10 timeouts + 1 ratio de performance + 1 `SYNC_LOG_KEY`
  déjà nommé** — aucune assertion métier. Les 10 fichiers rejoués isolés : 139/139.
NEXT_ACTION=**RETEST P3 « famille HEUTE »** (file non vide → mode RETEST), puis
  TEST 59 — Aperçu en temps réel (`TEST-ULTIME-COMPLET.md` l. 883).
