# RAPPORT — M1.ba-17 (reprise de M1.ba-11, paie) · 12.11.2026

Branche : `m1/ba-11-t47-1112` (reprise par merge, sans rebase ni force-push). Base : prod `coord/train-ecrans-5` @ed7fbec01e.

## Tableau
| Point | État | Où |
|---|---|---|
| T47 a) pause selon les réglages de l'app | FAIT par ba-11 (@4e1328edad), inchangé | src/lib/lnOptimierung.js:187, sous AUS `lohn:feiertag_stundengenau` |
| T47 b) plancher 8 h Baustelle | EXISTE, réutilisé | src/modules/lohn/logic.js `mindestJeTag` |
| T47 c) exceptions du Lohnmanager avant le plancher | EXISTE, réutilisé | `lohnSonderfall`, `LOHN_MANAGER_IST_VOR_BODEN` |
| T47 d) Minijobber de la Baustelle : plancher 8 h aussi | FAIT derrière `lohn:minijob_baustelle_mindest` (AUS) ; ligne générée posée avec le OUI d'A.chef-lib (…7p6u) | minijobMindest.js, logic.js `mindestOhneMinijob()` |
| Plancher hors Büro (999) | vérifié par banc | `MINDEST_NUR_BAUSTELLE` (inchangé) |
| Exemples de concepts/T47.md (correction 12:21Z) | justes : 3,5 / 8 / 7,5 / 5,5 / 0 h = banc t47 | bus travail/concepts/T47.md |
| OUI d'A.chef-lib sur le patch src/lib | REDEMANDÉ avec le diff exact | bus, --a A.chef-lib |
| m1/ba-11-bestaetigt-1112 | NON repris (accord de M1 requis) ; reste dit à M1 | fiche passation/M1.ba-11.md §4 |

## T47 d) v2 — DERRIÈRE L'INTERRUPTEUR `lohn:minijob_baustelle_mindest` (AUS) — consigne M1 13:41Z
La v1 (@d7869b2031 : constante à false, 3 bancs inversés) est REMPLACÉE : M1 bloque, « tout reste derrière son interrupteur AUS
jusqu'à la preuve ». Choix : un read_from NEUF, car `lohn:feiertag_stundengenau` règle le FZ (autre sens).
- `src/modules/lohn/minijobMindest.js` (neuf) : `minijobBaustelleMindest()` = schalterAn("lohn:minijob_baustelle_mindest") ;
  banc : `minijobBaustelleMindestSetzen(true|false|null)`.
- `logic.js` : `mindestOhneMinijob()` = `MINDEST_OHNE_MINIJOB && !minijobBaustelleMindest()`, lu par `mindestJeTag` et par
  `mindestGrundPflicht` (mindestGrund.js). `MINDEST_OHNE_MINIJOB` reste true.
- Fiche : docs/schalter/lohn-minijob-baustelle-mindest.md.
- Les 3 bancs rmh0-mindest-8h, audit1011-mindest-ein-rechenweg, ln-opt-mindest-grund : remis à l'identique de la prod, verts sous AUS.
- src/lib : une ligne GÉNÉRÉE de echtzeitKarte.js (`"lohn:minijob_baustelle_mindest": [["lohn"]]`), OUI d'A.chef-lib demandé
  (…3o7u), OUI écrit reçu (…7p6u, 14:07Z). Régénérée par l'instrument sur la branche (identique au worktree), --check « aktuell ».
  La carte de la prod @ed7fbec01e était déjà périmée (chat:bilanz sans zeitbefund) : la régénération de ba-11 (@0d49625da2) la corrige aussi.
- Rejeu dans l'arbre réel après la ligne : 690 fichiers → 689 verts + 1 sauté (préexistant), 7874 tests, 0 rouge, N=0.
- Bancs v2 (worktree branche + ligne générée), piège, env -u, filtre --propres (1 banc navigateur exclu), N=0 :
  690 fichiers → 689 verts + 1 sauté (préexistant), 7874 tests, 0 rouge. t47d : ROUGE 4/10 sans d), VERT 10/10 avec.

## T47 d) v1 (historique, remplacée)
- `MINDEST_OHNE_MINIJOB` passe de true à false (une ligne). Le Minijob n'est plus sauté par `mindestJeTag` ni par
  `mindestGrundPflicht` (mindestGrund.js, qui lit la même constante) : un décompte du Lohnmanager sous 8 h pour un Minijob
  de CHANTIER demande donc un Grund, comme pour les autres. Le Büro (999) reste dehors pour tous.
- Pas d'interrupteur neuf : la règle est une constante du plancher, comme `MINDEST_NUR_BAUSTELLE` et
  `LOHN_MANAGER_IST_VOR_BODEN` (décision définitive du propriétaire ; consigne M2 13:22Z « MINDEST_OHNE_MINIJOB = false »).
  Portée datée par le plancher lui-même : seuls les jours ≥ MINDEST_V2_AB (09.11.2026). Aucun mois clos recalculé
  (novembre n'est pas clos). Rien par SQL.
- Hors src/lib : aucun OUI d'A.chef-lib nécessaire pour ce point (src/modules/lohn).

## Bancs (tous sous le lanceur-piège, env -u des 4 VITE_SUPABASE_*, filtre-transitif --propres, « tentatives sortantes : 0 »)
| Passage | Liste | Résultat |
|---|---|---|
| Référence avant d) (@6c75569a82) | lohn + zeitbefund + ln + abwesenheit, 553 fichiers | 553/553, 5502 tests, N=0 |
| Constante seule à false, bancs anciens intacts | 553 fichiers | 6 rouges / 3 fichiers : ils fixaient « pas de plancher pour le Minijob » |
| Banc neuf t47d SANS d) (constante à true) | t47d-minijob-baustelle-8h-1112 | ROUGE 5/8, N=0 |
| Banc neuf + 3 bancs réécrits AVEC d) | 4 fichiers | 37/37, N=0 |
| Large AVEC d) | 664 fichiers (les 553 + tout lecteur de logic.js / mindestGrund / lnOptimierung / echtzeitKarte / zuschlaegeFuer / berechneLohnMonat / mindestJeTag) | 663 passés + 1 sauté (skipIf préexistant, non touché) ; 7197 tests, 0 rouge, N=0 |

Bancs anciens mis à la nouvelle règle (assertion inversée, aucune retirée, une ajoutée chaque fois pour le Büro) :
- `lohn/__tests__/rmh0-mindest-8h-ab-0911.test.js` : constante false ; Minijob chantier 2 h → 90 € ; Minijob Büro → 0 ; Lohn-Monat 90 €.
- `lohn/__tests__/audit1011-mindest-ein-rechenweg.test.js` ③ : Minijob chantier 4 h → 60 € PARTOUT (Lohn-Monat, Verlauf, Detail, PDF) ; Büro → 0 partout.
- `zeitbefund/__tests__/ln-opt-mindest-grund-0911.test.js` : Grund exigé pour le Minijob de chantier, pas pour le Büro ; la porte refuse sans Grund, écrit avec.
Banc neuf : `lohn/__tests__/t47d-minijob-baustelle-8h-1112.test.js` (8) — Minijob chantier 6 h → 8 h ; Minijob Büro 6 h → 6 h ;
Vollzeit Büro 6 h → 6 h ; Minijob 9 h inchangé ; Sonderfall et lmEntschieden passent avant ; Lohn-Monat ; Grund.

## POINT D'ARRÊT
T47 complet poussé sur m1/ba-11-t47-1112 (v2 avec interrupteur, remplace la v1 @d7869b2031 par un commit au-dessus, sans réécriture).
Attendu : le rejeu et le verdict final d'A.chef-lib ; allumages par M2 seul. Suite : bestätigt (accord de M1), fusion de la prod,
tranches 1 à 12 sous le piège avec filtre, RENDU.

## bestätigt (m1/ba-11-bestaetigt-1112) — repris avec l'accord de M1 (14:28Z)
- Prod @ed7fbec01e fusionnée par merge : @265731658b, 7 devant / 0 derrière, poussé.
- Fichier sauté de T47 prouvé : src/__tests__/vt2609/welt/_orakel-ableiten.test.js (skipIf ORAKEL_ABLEITEN, outil qui réécrit
  orakel.json), même compte sur la prod nue (1 fichier, 4 tests sautés).
- Suite complète : 7298 bancs → filtre-transitif (221 navigateur exclus) → 7077, en 12 tranches sous le piège, une après l'autre.
- Carte echtzeit « veraltet » sur cette branche : défaut de la prod + ligne lohn:bestaetigt_ein_richter du wagon lib d'A
  (a/ba11-e1-1111) ; à régénérer AU TRAIN avec les deux wagons. Je n'écris pas src/lib ici.

## POINT D'ARRÊT (bestätigt)
Tranches 1-12 en cours (bilan dans le scratchpad) ; ensuite tri des rouges (préexistants sur la prod nue ou non), RENDU complet.
