PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **1 ligne `OPEN`** (P2,
  revalidation après n°250) : le mode au prochain boot est **RETEST**.
STATUS=✅ **TICK_CLOSED — RETEST P2 `dateien` joué, défaut n°250 corrigé,
  déployé et re-mesuré à l'écran en différentiel A→B→A'.**
LAST_CLOSED=**RETEST P2 — `dateien` : l'app réclamait une photo qu'aucun écran
  ne pouvait donner.** ① **L'absence MESURÉE aux deux bouts avant tout geste** :
  côté DEMANDE le Datencenter reprochait `📷 BAUSTELLEN-FOTOS: FEHLT` sur deux
  chantiers (`1/4`) ; côté OFFRE la section `📷 FOTOS` du Postfach avait **0
  bouton, 0 `input[type=file]`** et le panneau n'offrait que **3** modes.
  ② **DÉFAUT n°250, famille (iii)**, 3ᵉ occurrence : `fotoHinzufuegen` /
  `fotoLoeschen` écrites, exportées, testées — aucun appelant. ③ **La ligne de
  file disait QUATRE commandes ; le code en dit DEUX** — `statusSetzen` /
  `wiederherstellen` ONT une porte (le `<select>` du Datencenter). Pas une
  porte manquante : une **AUTORITÉ DOUBLE**, qui cachait une perte réelle —
  `seriellesRepository` sérialise PAR CLÉ, donc deux files, et **3 survivants
  sur 5** écritures concurrentes (banc ⑬). Corrigé par délégation.
  ④ **Un garde-fou a attrapé ma propre conséquence** : en déléguant, le seul
  littéral `invalidateQueries(["dateien",…])` que l'analyse statique voit
  disparaissait → écrit en toutes lettres chez l'écrivain unique (banc ⑯).
  ⑤ **DÉCISIONS** : porte au Postfach (Wortlaut l. 30) ; profil **non choisi
  ici** (le Datencenter déclare déjà `rollen:["einsatzleiter"]` pour cette
  catégorie) ; la photo **ne suit pas les `ziele`** (un lieu, un moment) ;
  elle se retire (clause 19.07). ⑥ Après : `2/4`, `FEHLT` levé, les deux
  autres manques conservés, témoin `P-TEST22` immobile ; A' rend `1/4`.
NEXT_DEFECT=n251 (nextN = 251)
LAST_COMMIT=`3ae8b22` — n°250 ; les registres partent dans ce tick
LAST_BUILD=**index-CeQROZBm.js**, Version ID `23a60ffb-e321-4791-8a60-290c7cdc9c15`
AUTH_STATE=**AUTHENTIFIÉ**, session retrouvée sur disque, aucun AUTH_BOOTSTRAP.
  ⚠ Playwright est reparti à `about:blank` **deux fois** : relire `location.href`
  avant de conclure à une panne, et re-naviguer.
  ⚠ **MIGRATIONS NON VÉRIFIÉES CE TICK** : `scripts/marathon/migration-supabase.ps1`
  a été refusé par la garde de permissions du worker (3 formes essayées). Aucune
  autre route vers la base n'a été tentée (contrat). Aucun fichier SQL postérieur
  au `20260813120000` n'existe → `A_JOUR` très probable, mais **non prouvé**.
  ⚠ **UN AUTRE ACTEUR ÉCRIT DANS CE DÉPÔT** : deux commits sont apparus pendant
  le tick (`12e9fc9`, `ce5e4fb`, migrations/RLS) et `docs/AUTOPILOT/PROMPT.md`
  est modifié dans l'arbre. **Non touché, non commité** — seuls mes chemins ont
  été stagés. Ne pas le réverter : ce n'est pas du travail de campagne.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc
  seul) · n°245 « le refus de `schichtTor` n'est pas observable depuis un
  écran » · TEST 57 (a) surcharge manuelle km/Start et (b) refus d'une adresse
  non *genau* · n°247 (a) sites `aufteilung`/`leistungszeitraum` de
  `kostenSpalte` injouables pour `kraftstoff`, (b) redistribution pauschale
  mesurée à 0,00 €, (c) CSV de rentabilité non téléchargé · TEST 58 (a) limite
  mensuelle du Belegverlust (banc seul), (b) bascule 1→0 de `stornoKandidaten`
  non filmée · n°249 « la dette DIMINUE quand le ticket arrive » (banc seul)
  · **NEUVE — n°250** : `dateienRepository.wiederherstellen` n'a pas de bouton
  qui porte SON nom — la capacité « ramener à `neu` » est atteignable par le
  `<select>` du Datencenter (option `● Neu`), et la frontière est prouvée au
  banc ⑭. Ne pas la confondre avec `↩ Wiederherstellen` du Datencenter, qui
  est la couche document (`geloescht:false`), un AUTRE fait.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne P2** — revalidation après n°250. Deux raisons propres à
  ce commit : (a) `bearbStatusSetzen` **change d'écrivain**, donc tout ce que le
  Datencenter affiche du cycle de vie (KPI, `<select>`, badge, Papierkorb)
  passe par la route neuve ; (b) `BaustellenPostfach.jsx` porte AUSSI les trois
  autres portes du dossier (LN, Rechnung, Tankbeleg) et leurs suppressions,
  prouvées aux TEST 22/33/53 — à re-mesurer sur `index-CeQROZBm.js`.
STALE_PASSES=**aucun.** Le geste joué n'écrit ni euro ni heure : ni les comptes,
  ni la paie, ni la rentabilité ne sont atteints. Sol re-mesuré au centime après
  le deploy : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`,
  comptes `−28,48 / −0,59 / 0,00 / 0,00` (4), 0 erreur console. Production
  rendue à l'identique — aucun objet `P-*` résiduel.
FLAKY_BLOCKERS=aucun. **8ᵉ occurrence** de la famille de contention
  (`interaktion.cloche-tous-profils` : 1 échec en suite complète, **27/27 vert
  en isolation en 2,32 s**, vert au re-run). Motif lu avant de classer, comme
  l'exige la leçon du n°163. Sans rapport avec `dateien`/`datencenter`.
NEXT_ACTION=**RETEST P2 revalidation après n°250** (file non vide → mode
  RETEST), puis TEST 59 — Aperçu en temps réel (`TEST-ULTIME-COMPLET.md` l. 883).
