# RAPPORT a/l-woche-1111 — A.l-woche (src/lib/woche.js)

Branche neuve depuis `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Seul fichier source écrit : `src/lib/woche.js` (+ bancs neufs `src/__tests__/l-woche-1111/`).

## Fait

### l-woche 1 — P032-4 (MAJEUR) : « ohne LN » de la Wochenbilanz
- Défaut : `computeWeek().oLN` ne lisait que la croix du plan (`!b.ln`) ; une Schicht dont le Leistungsnachweis dérivé
  est né (« Zur Unterschrift ») restait comptée « OHNE LN » dans la Wochenbilanz alors que l'écran LN ne la compte plus.
- Décision (Wortlaut 516, `lnVorhanden`) : « Ohne LN » ne compte plus une Schicht dont le document est né.
  La Mappe d'audit (`audit/mappeQuellen.js:135`) reste plus stricte, inchangée (recommandation du rapport 032).
- Correction : `computeWeek(week, nameOf, { dokumente })` lit les têtes de la Dokumentenablage par sid
  (`abgeleiteteLnIndex` / `abgeleiteterLn`, la lecture de l'écran LN). Sans `opts.dokumente` : chiffre inchangé,
  aucun index construit (pas de coût).
- Banc : `src/__tests__/l-woche-1111/p032-4-woche-ohne-ln.test.js` — 4 rouges / 4 témoins verts sur woche.js d'avant,
  8/8 verts après. Reprend le 3e test du banc `.rouge` de `a/parcours-032-1111`.
- Reste hors de mon poste (FAUTE envoyées sur le bus) :
  - `src/legacy/App.jsx:12345` → A.u-app2 : passer `dokumente` à `computeWeek` (sans cela la tuile ne change pas à l'écran).
  - `src/modules/ln/dossier.js:304` (`lnTagGedeckt`) → M1.r26 : 4e test du banc `.rouge` (section 07).

### l-woche 2 — rejeu de la revue du 11.11 sur woche.js (a/rev-lib-1111 94ab11a2e + f9414b99f ; a/mod-lib-1111 eafb57eed + 0e5d89256)
Part woche.js seule (arbzg.js, schichtVollstaendig.js, format.js… restent à leurs propriétaires).
- P001-4 (MAJEUR, routée par M2.v01 via A.chef-lib) : `buildICS` — UID stable par Schicht (sid), les stornierte sortent
  en `STATUS:CANCELLED` sous LEUR UID, les anciens UID de position (`josan-<name>-<i>`) sont annulés.
  Le banc d'origine `parcours-001-1111/ics-uid-stabil.rouge.test.js` (a/parcours-001-1111) : 5/5 verts sur cette tête.
- M1 : « ab 09:00 » commence à 09:00 (nextShifts, buildICS : 9 h depuis l'heure dite).
- M2 : « 24:00-06:00 » dure 6 h au calendrier (plus 30 h).
- M3 : Doppelschicht vue quelle que soit la casse du nom (`namensSchluessel`, même autorité que perMA).
- F1 : `ruheVerstoesse` mesure le repos depuis la DERNIÈRE fin connue (un poste court dans un long ne cache plus la nuit).
- Bancs neufs : `l-woche-1111/ics-uid-stabil.test.js`, `m1-m3-ics-doppel.test.js`, `f1-ruhe-letztes-ende.test.js` —
  14 rouges / 6 témoins verts avant, 20/20 verts après.

### l-woche 3 (+3b) — LENTEUR de weekEinsaetze / allEinsaetze (NON ENCORE RENDU)
- Le net (`netMinutes`), le titre et la date de la porte de confirmation ne dépendent que du JOUR du Kasten : calculés
  une fois par jour, plus une fois par personne. `allEinsaetze` complète la liste fraîche au lieu de recopier chaque Einsatz.
- 3b : la première forme cassait la sonde n°323 (les deux lectures `${weekTag}_${namensSchluessel(e.name)}` de la porte
  doivent rester écrites en toutes lettres) : rétablies dans woche.js, banc non touché, sonde verte.
- Banc `l-woche-1111/perf-week-einsaetze-je-tag.test.js` : 1 rouge avant (175 appels de netMinutes pour 30 jours), 5/5 après.

### l-woche 4 — absences et casse du nom (NON ENCORE RENDU)
- `buildAbsences` posait sa clé sous `clean(nom)|jour` : « max muster » à l'Antrag ne retirait pas « Max Muster » du plan.
  La clé normalisée (n°321, `namensSchluessel`) est posée À CÔTÉ de la clé exacte ; `isAbsent` lit les deux.
  Liste absente / entrée nulle : plus de chute.
- Banc `l-woche-1111/abwesenheit-name-schluessel.test.js` : 4 rouges avant, 6/6 après.
- FAUTE envoyée à A.u-app2 : App.jsx:7636 lit la Map à la main (`abs.get(`${name}|${isoTag}`)`).

## Chiffres avant/après
- Lenteur (semaine de 30 Kästen × 6 personnes × 7 jours = 1 260 Einsätze, moyenne de 100 passes) :
  weekEinsaetze porte branchée 7,5 → 3,2 ms ; sans porte 5,9 → 2,2 ms ; computeWeek 8,4 → 4,9 ms ;
  allEinsaetze sur 52 semaines 465 → 206 ms par appel.
- P032-4 : même semaine, 1 Schicht avec LN dérivé → Wochenbilanz 1 avant, 0 après (= écran LN).

## Migrations
Aucune.

## Bancs (codes nus)
RENDU 1 (tête du commit « l-woche 1 » + RAPPORT), joués le 11.11 vers 03:45Z–03:52Z :
- `npx vitest run src/__tests__/l-woche-1111` → 1 fichier, 8/8 verts, code 0 (sur woche.js d'avant : 4 rouges, code 1).
- Les 445 fichiers de `git grep -l -E "lib/woche(\.js)?[\"']" -- src` (bancs), en 3 commandes parallèles :
  170 fichiers / 2237 tests, code 0 ; 139 / 2382, code 0 ; 136 / 1572, code 0. Total 445 fichiers, 6191 tests, 0 rouge.
- `npx eslint src/lib/woche.js src/__tests__/l-woche-1111` → code 0.
- `npm run build` → code 0.

RENDU 2 (tête « l-woche 2 »), joués le 11.11 vers 03:53Z–03:59Z :
- `npx vitest run src/__tests__/l-woche-1111` → 4 fichiers, 28/28, code 0.
- Les 448 bancs qui lisent lib/woche.js, 3 commandes : 171 fichiers / 2157 tests code 0 ; 141 / 2482 code 0 ; 136 / 1572 code 0.
- banc d'origine P001-4 (`ics-uid-stabil.rouge.test.js` de a/parcours-001-1111, joué en copie) : 5/5, code 0.
- eslint woche.js + bancs : code 0 ; `npm run build` : code 0.

## RELÈVE 11.11 (nouvelle fenêtre) — RENDU v3 (l-woche 2c, 3, 3b, 4, 4b)
- Premier geste : `git merge origin/coord/train-ecrans-5` (train 30 + 30b), sans conflit.
- (b) l-woche 4b — JOSAN-V2-L03 ②⑤⑥ rouges sur la tête : l-woche 4 posait une 2e clé (normalisée) par jour dans la Map
  de `buildAbsences`. L'index normalisé vit maintenant HORS de la Map (WeakMap à côté, lue par `isAbsent`) ; la Map garde
  une clé par jour et par personne. Tous les appelants d'`isAbsent` passent la Map de `buildAbsences` (grep : Plan.jsx,
  ln/logic.js, maPlanSchirm.jsx, App.jsx). L03 : 3 rouges → 6/6.
- (a) l-woche 2c — VERDICT A.chef-train (train 31, n270 ⑨ « 4 au lieu de 2 », n320 ⑦ « 6 au lieu de 3 ») : cause =
  P001-4 (l-woche 2) ajoutait à « Wecker laden » un VEVENT CANCELLED par ancien UID de position (josan-<name>-<i>).
  TRANCHÉ : n270/n320 (contrat plus ancien, un événement par Schicht) gagnent ; les annulations des UID de position
  sortent dans `buildICSAltBereinigung(name,data)` (fichier à part, sans appelant : un écran peut l'offrir une fois —
  App.jsx n'est pas à moi). Mon banc ics-uid-stabil réaligné (son dernier cas teste le fichier à part).
  Risque restant, nommé : un salarié qui a importé l'ancien fichier garde ses anciens événements tant qu'il n'importe pas
  le fichier de nettoyage.
- n320 ⑫ (« la casse reste distincte » pour les absences) contredisait l-woche 4 ; TRANCHÉ par le Wortlaut 169
  (« la casse ne distingue JAMAIS deux personnes ») — même geste que n345 sur n321 ⑬ et n320 ⑦. ⑫ dit maintenant :
  « t14-ma-b » absent comme « T14-MA-B », « t14-ma-c » reste un autre homme.
- PIÈGE pour le train : origin/a/train-31-assemblage-1111 porte le revert bbf82f64d de l-woche v2. Fusionner ma branche
  dessus RETIRE mes changements (arbre « vert » trompeur) et conflit dans woche.js. Essai local juste :
  train-31 + `git revert bbf82f64d` + merge de ma tête → propre, woche.js identique à ma tête ; n270, n320, L03 et
  l-woche-1111 : 9 fichiers, 78/78, code 0 (rien poussé de cet essai).
- Série large sur la tête (462 fichiers lisent lib/woche.js, 450 bancs vitest), 3 commandes, TZ=Europe/Berlin :
  173 fichiers / 2168 tests code 0 ; 139 / 2440 code 0 ; 138 / 1614 code 0. eslint 0. `npm run build` 0.

## l-woche 5 — PR-lohn-l-01 (FAUTE M2.p-ma-l, bus 20261111T094128Z-M2_p-ma-l-A_l-woche-wmly)
- Essai 1 (allEinsaetze sur weekEinsaetzeGemerkt) : banc .rouge de M2 vert, MAIS série large 2 rouges —
  szenario.07-lohn (7A, « AUCUNE majoration : expected 75 to be +0 ») et szenario.09-statistiker (9B) : ils mutent
  une semaine EN PLACE (`week.blocks[0].days[6].status = …`) puis relisent ; verts sur woche.js d'avant. Abandonné.
- TRANCHÉ : `allEinsaetze` reste FRAIS (contrat des scénarios) ; nouveau `allEinsaetzeGemerkt(data)` = même liste par le
  cache du 03.11 (`weekEinsaetzeGemerkt` : semaine, blocks, longueur, stand ; copie par Einsatz). Import
  woche.js → weekEinsaetzeCache.js : cycle sans danger (fonctions lues à l'appel seulement).
- Mesure (vitest, monde lohn-l-monde 60 personnes / 25 semaines, 8 appels, 5 tours) : allEinsaetze 175–226 ms ;
  allEinsaetzeGemerkt 47 (froid) puis 8–23 ms. Lectures de `pers` : 8 × 1250 → 1250.
- Banc `src/__tests__/l-woche-1111/pr-lohn-l-01-alleinsaetze-gemerkt.test.js` (+ helper `lohn-l-monde.js` copié de
  m2/p-lohn-l-1111) : rouge avant (fonction absente), 6/6 après ; dont « allEinsaetze reste frais sous mutation en place ».
- Reste hors de mon fichier : `src/modules/lohn/lohnMonatQuelle.js:53` (et les autres appelants de Lohn) doit appeler
  `allEinsaetzeGemerkt` → FAUTE à M1.c-lohn1. Le banc .rouge de M2 (cas « allEinsaetze ne relit pas ») ne peut pas
  verdir tel quel : il demande l'inverse du contrat de 7A/9B — à réaligner sur allEinsaetzeGemerkt par son porteur.
- Série large (477 fichiers lisent woche.js / lohnMonatQuelle / weekEinsaetzeCache, 465 bancs) : 179/2362 code 0 ;
  142/2388 code 0 ; 144/1622 code 0. eslint 0. build 0.

## l-woche 6 et 7 — suite de la revue
- l-woche 6 : `buildICS` — le même homme sur deux lignes du même Kasten le même jour recevait deux VEVENT au même UID
  (le téléphone n'en garde qu'un). La 1re garde l'UID de la sid, les suivantes « -p<ligne> ». Banc
  `ics-uid-doppelt-im-kasten.test.js` : 1 rouge avant (Set des UID = 1), 2/2 après. Bancs lecteurs de buildICS : 5 fichiers, 89/89.
- l-woche 7 : `aktiveBaustellenNamen` tombait sur une semaine ou un Kasten nul. Banc `aktive-baustellen-null-woche.test.js` :
  1 rouge avant (TypeError), 2/2 après. Lecteurs : 15 fichiers, 215/215.
- TRANCHÉ, sans geste : pas de cache interne pour `sakraOf`/`computeWeek`/`weekAuslastung`/`ruheVerstoesse`/`nextShifts` —
  des bancs (szenario 7A, 9B) mutent une semaine en place et relisent ; un cache aveugle rend un résultat périmé
  (prouvé sur allEinsaetze, l-woche 5). Les écrans passent par les variantes « Gemerkt » (weekEinsaetzeGemerkt, allEinsaetzeGemerkt).
- Lu, sans défaut : bords d'année de `einsaetzeImZeitraum` (jours ISO locaux par dayDate, comparaison de chaînes juste
  au passage 28.12 → 03.01).

## POINT D'ARRÊT (11.11, fenêtre de relève)
- RENDUS : v3 (l-woche 2c, 3, 3b, 4, 4b) @c518b673c ; l-woche 5 (PR-lohn-l-01) @60ced0aa4 ; l-woche 6 et 7 (dernier RENDU).
- FAUTE envoyée : M1.c-lohn1 (lohnMonatQuelle.js:53 → allEinsaetzeGemerkt). Boîte vide, tout acké.
- Train : défaire le revert bbf82f64d (train 31) avant de merger cette branche.
- Reste à lire (rien de touché) : zusatzNormalisieren (l.272-438), teamHatSakra et la fin du fichier. Tuile « OHNE LN »
  vs section 07 : dit à A.u-app2.
- Poste : en pause sur ces lectures — à reprendre si A.chef-lib le demande.

### Ancien point d'arrêt (relève 08:32Z)
- RENDUS et envoyés au chef : l-woche 1 (P032-4), l-woche 2 (P001-4 + M1-M3 + F1).
- RENDU v3 envoyé (l-woche 2c, 3, 3b, 4, 4b) — voir RELÈVE ci-dessus. Ancien : POUSSÉS, PAS ENCORE RENDUS : l-woche 3, 3b, 4. Leur série complète (449 bancs qui lisent lib/woche.js, 3 commandes)
  et `npm run build` étaient EN COURS à la relève : à rejouer en entier sur la tête, puis RENDU 3.
  Dernière série complète connue : sur l-woche 3 (avant 3b) = 1 seul rouge, la sonde n°323, corrigée par 3b
  (rejouée seule : verte). Bancs l-woche-1111 : 6 fichiers, 39/39 ; eslint 0.
- FAUTE envoyées (bus) : A.u-app2 (P032-4 App.jsx:12345/12397 ; App.jsx:7636), M1.r26 (P032-4 ln/dossier.js:304).
- Fautes reçues non traitées : aucune (boîte vide ; P001-4 reçue par send_message, traitée dans l-woche 2).
- Suite de la revue (pistes lues, rien de touché) :
  - `sakraOf(week,bi,d,sd)` sans `eins` et `computeWeek`, `weekAuslastung`, `ruheVerstoesse`, `nextShifts` appellent
    `weekEinsaetze` hors du cache (weekEinsaetzeCache.js n'est branché que dans App.jsx) ; un cache interne risque le
    résultat périmé si une semaine est modifiée en place — ne pas le poser sans banc de mutation.
  - `buildICS` : UID = sid du jour ; un homme posé deux fois dans le même Kasten le même jour aurait deux VEVENT de même UID.
  - `aktiveBaustellenNamen` tombe sur une semaine nulle (`w.blocks`).
  - tuile « OHNE LN » (BN hors Storniert) et section 07 (BD + lnState) ne comptent pas sur la même base (dit à A.u-app2).
  - restent à lire : zusatzNormalisieren (l.272-438), teamHatSakra et la fin du fichier, bords d'année de einsaetzeImZeitraum.

## Rejeu sur l'arbre fusionné (demande A, bus …114048Z-A-A_chef-lib-yasw) — 2026-11-11 12:22–12:40Z

Option (a) : le train 31 n'est PAS fusionné dans a/l-woche-1111 ; le revert du revert (bbf82f64d) est à faire par A.t32.

Arbre jetable local (non poussé) : origin/coord/train-ecrans-5 @e7cd76313 + `git revert bbf82f64d` + merge origin/a/l-woche-1111 @c57aaf068d → 1c8eada32. `git diff origin/a/l-woche-1111 -- src/lib/woche.js` : vide. TZ=Europe/Berlin.

Lecteurs : `grep -rlE "woche(\.js)?['\"]|lib/woche" src scripts` (import ET readFileSync) → 826 fichiers, dont 721 bancs `.test.` (les 105 autres sont des modules d'aide importés par ces bancs).

| commande | code | fichiers |
|---|---|---|
| mes bancs (l-woche-1111 ×9, n270, n320, JOSAN-V2-L03 + bugs947/l03 lecteurs) | 0 | 24/24 verts (174 tests) |
| lecteurs lot 00 | 1 | 179 verts / 1 rouge |
| lecteurs lot 01 | 0 | 180/180 |
| lecteurs lot 02 | 0 | 180/180 |
| lecteurs lot 03 | 0 | 180/180 |
| lecteurs lot 04 | 0 | 1/1 |

Seul rouge : src/__tests__/audit-schirm-rendu.test.js (3 tests : papierkorb/verwaltung — mock react-query sans `keepPreviousData` ; lecteur sans droit — FahrzeugProtokollSheet, RechnungAbgleich). Rouge identique sur origin/coord/train-ecrans-5 seul (code 1, 3 failed | 308 passed) → préexistant, pas de woche.js ; aucune correction dans woche.js.

Tête jugée : a/l-woche-1111 @c57aaf068d (woche.js inchangé). POINT D'ARRÊT.
