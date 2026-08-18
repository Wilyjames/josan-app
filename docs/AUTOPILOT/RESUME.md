PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **1 ligne `OPEN`** (P2, neuve,
  posée par CE tick) : le mode au prochain boot est donc **RETEST**, pas TEST 59.
STATUS=✅ **TICK_CLOSED — RETEST P2 « revalidation après n°252 » JOUÉ ET FERMÉ.**
  Aucune donnée métier écrite de tout le tick.
LAST_CLOSED=**RETEST P2 — revalidation après le n°252** (chunk `index-C3RR-e-o.js`
  relu au `script[src]` avant tout geste). **Rien de ce qui passait n'a cassé.**
  ① **LA LEÇON DE MÉTHODE** : un défaut de fuseau ne se re-prouve pas en plein
  midi — à 12:15 UTC et l'heure locale s'accordent, donc un champ pré-rempli
  afficherait la bonne valeur **même avec le code fautif**. Ce qui discrimine
  sans toucher à l'horloge, c'est l'**arithmétique dérivée d'aujourd'hui** :
  `Vertrag endet in 28 Tagen (2026-09-15)` = 18.08+28 ; les **quatre** retards
  TÜV (`22.07→27`, `09.08→9`, `01.02→198`, `01.03→170`) retombent **tous** sur
  le 18.08 local ; et Kraftstoff `6,98 € bisher diesen Monat → 12,02 €
  hochgerechnet` = 6,98 × **31/18** — **l'expression même que le n°252 a
  réparée**, qui prouve maintenant que jour local et mois local s'accordent.
  ② **ÉCRANS REJOUÉS** : Unterkunft ×4 vues (`1/14 · 13 frei`, `2300,00 €`,
  `UNTERKÜNFTE (4)`, `BEDARF (10)` dont le `FREI GESAMT 13` recoupe l'Übersicht,
  `VON` = `2026-08-18` à `input.value`) · Fuhrpark (`44` véhicules, `TÜV (4)`,
  `TERMINE (20)`) · Verlauf (`500 · 25 HEUTE · 16 · 61`) · Datencenter (`(5)`,
  `3·1·1·0`, `(4)`, `◔ 2`, cinq `<select>` `neu·in_bearbeitung·neu·neu·bearbeitet`
  — identiques aux n°250/251) · Kraftstoff (`KONTEN (4)` = `−28,48 / −0,59 /
  0,00 / 0,00`) · Lohn (`Summe 3 · 19:00 · 88,00 €`, `PRÜFASSISTENT · 2026-08`)
  · Fahrgemeinschaft (`2026-08-18`). ③ **UNE IMPRÉCISION DE LA FILE CORRIGÉE** :
  `dateiName` ne nomme **pas** les cinq portes du n°241 — celles-ci viennent de
  `lohnDateiname`, qui ne demande jamais la date du jour et ne pouvait donc pas
  régresser. Porte réellement concernée jouée : Lohn-Monat → **Excel** →
  **`Josan_Lohn_2026-08_2026-08-18.xlsx`** réellement descendu. ④ **0 erreur
  console · 2370/2370 requêtes `/rest/v1/` en `200`.**
NEXT_DEFECT=n253 (nextN = 253)
LAST_COMMIT=`1f12a42` — les registres de CE tick partent juste après
LAST_BUILD=**index-C3RR-e-o.js** (inchangé : aucun code touché ce tick)
AUTH_STATE=**AUTHENTIFIÉ** — session retrouvée sur disque, **aucun bootstrap
  nécessaire**. ⚠ Playwright est reparti à `about:blank` (3ᵉ fois) : naviguer
  vers la cible suffit, la session survit. ⚠ **MIGRATIONS NON VÉRIFIÉES (4ᵉ
  fois)** : `migration-supabase.ps1` de nouveau refusé par la garde de
  permissions du worker, sous deux formes (tube `2>&1 | tail`, puis la forme
  exacte du contrat). Aucune autre route vers la base tentée (contrat).
  **À DÉBLOQUER PAR WILFRID** : autoriser ce script.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · n°247 (a)(b)(c)
  · TEST 58 (a)(b) · n°249 · n°250 `wiederherstellen` sans bouton à son nom
  · `datencenterBadge` n'est lu par AUCUN écran (forme (ii), non traité)
  · `heuteMonat` RESERVE(écran) — visible le 1ᵉʳ d'un mois entre 00:00 et 02:00
  · **NEUVE — limite mensuelle Kraftstoff RESERVE(écran)** : aucun affichage en
  lecture seule (`belegverlustErlaubt` n'a aucun appelant hors bancs) et la
  jouer exige un `belegverlust` **sans inverse**. Banc `n252` ④ la couvre.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne P2, NEUVE** — « le contrat d'une Unterkunft a DEUX
  autorités ». Mesuré sans rien écrire, sur UNE page : KPI `VERTRÄGE: FRIST IM
  BLICK` = **`0`** pendant que le panneau dit `Vertrag endet in 28 Tagen
  (2026-09-15)` et que l'onglet 📄 dit `VERTRÄGE (0)` — alors que les **quatre**
  fiches maison portent chacune leur `📄 Vertrag <von> → <bis>`. Le KPI parcourt
  la collection `vertraege`, l'avertissement parcourt `u.vertragsEnde` (champ de
  la MAISON). Va jusqu'à l'argent : l'onglet déclare que le contrat « macht das
  Soll des Monats », mais le tableau `SOLL` sort de `u.kostenMonat`.
  **SINGLE_SOURCE + MONEY.** Sans rapport avec le n°252. Voir DATA-LINEAGE.
STALE_PASSES=**aucun.** Aucun code touché ce tick.
FLAKY_BLOCKERS=aucun. Rappel du piège de la veille : après tout `stash`/`checkout`,
  vérifier les fins de ligne (dépôt MIXTE LF/CRLF ; les bancs qui scannent le
  TEXTE SOURCE avec `\n` cassent pendant que `git diff` reste propre).
NEXT_ACTION=**RETEST P2 « les deux autorités du contrat d'Unterkunft »** (file non
  vide → mode RETEST), puis TEST 59 — Aperçu en temps réel (l. 883).
