# AGENTS 1111 (v3, 11.11 03:24Z) — la liste nominative : ~50 agents par compte

Wilfrid : « On doit lancer minimum 50 agents par compte, jusqu'à 60. Tout doit se faire le plus rapidement possible. Le but, c'est que tous les trains soient remplis. La suite complète des trains doit aller très rapidement, et les corrections aussi. »
Ce fichier FAIT FOI pour qui lance qui. Le QUOI vient de `PLAN-1111.md` (bâti sur `coord/uebergabe:CHEFS-1111/LES-50-AGENTS-1111.md`, numéros n°1–50) ; le COMMENT de `PROTOCOLE.md`.
Adresse bus de chaque agent = la colonne « adresse ». Modèle : DEUX NIVEAUX (PROTOCOLE §8) — poste SENSIBLE `claude-opus-5-5`, poste MOINS SENSIBLE `claude-opus-5` ; 15 sessions vivantes au plus par compte.

## 0. Règles de lancement (pour tenir 50 sessions par compte)
- Par **vagues de 10**, un `create_session` toutes les **20–25 s** (le quota de machines refuse les rafales). Une création refusée : on la retente à la vague suivante et on la note dans `etat/<compte>.md`. Ordre des vagues = ordre des tableaux ci-dessous (le plus urgent d'abord).
- Chaque session : `create_session` avec le modèle de son niveau (PROTOCOLE §8), `clone_depth: 100000`, `source_url: https://github.com/Wilyjames/josan-app`, titre `<adresse> · <poste>`, et le prompt `onboarding/PROMPT-FENETRE.md` rempli PAR LE CHEF (jamais par Wilfrid).
- **UN PROPRIÉTAIRE PAR MODULE** (§4) : une seule fenêtre de toute la campagne écrit dans un module donné. Les autres lui envoient leurs fautes par le bus (RENDU « FAUTE … » à son adresse). C'est ce qui permet 150 agents sans collision.
- Branche existante de l'autre compte (`a/*`, têtes dans `coord/uebergabe:CHEFS-1111/TETES-1111.md`) : on la reprend à sa tête et à son POINT D'ARRÊT (ligne de `groupe-N.md` / `RAPPORT-*.md`). Sinon branche neuve `<compte minuscule>/<adresse sans compte>-1111` (ex. `m1/c-lohn-1111`) depuis la dernière tête de `origin/coord/train-ecrans-5`.

## 1. Compte A — train, prod, fichiers partagés (n°1–14) — 4 chefs, 45 fenêtres (+ A = 50 sessions)

### A.chef-train — remplir les trains et les envoyer en prod (14)
| adresse | poste |
|---|---|
| A.t30 | TRAIN 30 maintenant : candidate `claude/coord-trains-27-28-pamhni` @2a8b95bc09 → banc entier (via A.b1–b6), rouges rejoués seuls, build, push `coord/train-ecrans-5`, `deploy:beide`, curl 3 URL ; puis devient assembleur des trains 33, 35… |
| A.b1 … A.b6 | une tranche `--shard=i/6` du banc entier chacune, pour CHAQUE train (rouges rejoués seuls, codes nus au chef) — 6 fenêtres permanentes |
| A.t31 | train 31 : fix-lib-2 6d31bbf364, fix-styles 8886bbb4b0, fix-lib-3 e787c03a98, puis wagons « TÊTE » des groupes 1–4, puis « +n » au hash vert (REPRISE §4) ; ensuite assembleur des trains 34, 36… |
| A.t32 | train 32 : lots J, L (`git revert` de ca9c91d7b4 d'abord), C en dernier, quand M1 les rend ; puis tout wagon prêt |
| A.file | gardien de la file des wagons : lit chaque RENDU, `devant`/`derrière`, `git merge-tree --write-tree`, classe (prêt / conflit / rouge), donne le wagon au prochain assembleur libre ; tient la file dans `etat/A.md` |
| A.mig | migrations : renumérotations NUMEROS-1111, staging, PROD (délégation de Wilfrid), `db-manifest`, `ausstehend` ; les 6 du train 30 juste après son deploy |
| A.inter | interrupteurs : fiche, preuve staging, bascule PROD (délégation), retour arrière prêt |
| A.edge | fonctions edge admin-accounts v14 + notify v10 en PROD (délégation), puis toute fonction edge rendue par M2.s-edge ; contrôle après chaque deploy |
| A.prod | contrôle après chaque deploy : 3 URL même index, fumée des écrans principaux en local sur la tête prod, alerte URGENT |

### A.chef-lib — `src/lib/**` (seul compte autorisé) (17)
Un fichier de `src/lib` = une seule fenêtre. Les fautes routées par M1/M2 vers `src/lib/<fichier>` vont à la fenêtre qui le tient ; sinon à A.l-revue-a/b/c/d selon le sous-dossier.
| adresse | poste |
|---|---|
| A.l-horsligne | BLOQUANT P100-06 = P070-01 (`hartNeuLaden.js:26-38`) + startWache |
| A.l-storage | P091-2 (`storage.js:255`) |
| A.l-supakv | P096-04 (`supabase.js:288`) + 046-1 (`supabase.js` + `kvEigen.js`) + P044-1 (`kvEigen.js:168`) |
| A.l-p083 | P083-F1, P083-F2 |
| A.l-p028 | P028-3 |
| A.l-woche | P032-4 (`woche.js:969`) |
| A.l-p030 | suite de a/fix-lib-3-1111 : voisins de `globalSuche.js`, 32 bancs entscheidungen, + P032-3 (`entscheidungen.js:879`) |
| A.l-pdf | P048-3 (`export/pdf.js:86-99`) |
| A.l-p098 | P098-5 |
| A.l-f47 | F47, F94, F95, F99 |
| A.l-f12 | F12a–e |
| A.l-f19 | F19, F23, F27, F34 |
| A.l-revue-a / -b / -c / -d | fautes trouvées par M1.r24 (revue lib, a/rev-lib-1111 tête 1af4f418fd ; P010-1 à 50c7f2a8f7) et routées par M1/M2, réparties par sous-dossier de `src/lib` |
| A.l-perf | LENTEUR GLOBALE : bundle, découpage en chunks, imports paresseux, requêtes au démarrage, cache — mesuré avant/après (les lignes d'App.jsx passent par A.u-app2) |

### A.chef-uniques — App.jsx, styles.js, roles.js (7)
| adresse | poste |
|---|---|
| A.u-app1 | App.jsx, n°6 : file du Lot C (porteur du jeton App.jsx en premier) |
| A.u-app2 | App.jsx, n°7 : fautes des parcours (P030-1 partie 4986, P043-1, P048-1, P025-F3, P087-F6, F39) + tout ce qui est routé vers App.jsx — APRÈS A.u-app1 ; en attendant, prépare ses remplacements |
| A.u-prep1, A.u-prep2 | préparateurs App.jsx : pour chaque faute routée vers App.jsx, écrivent le remplacement exact (ligne, avant, après, banc .rouge) dans un fichier `PATCHS-APPJSX/<faute>.md` de leur branche, SANS toucher App.jsx ; le porteur applique |
| A.u-styles | `src/styles.js` + `src/styles/` : P061-5 + toutes les fautes CSS routées (M1, M2) — remplacer, jamais insérer |
| A.u-styles-prep | préparateur CSS : même principe que u-prep pour styles.js |
| A.u-roles | `src/lib/roles.js` + R6 (rollen-inventar-wache) |

### A.chef-qualite — bloquants, rouges, dettes (7)
| adresse | poste |
|---|---|
| A.q-p029 | BLOQUANT P029-3 : preuve par banc (Lot C 477154e540), correction si besoin |
| A.q-seed | P019-F7 (`supabase/seed.sql:158-163` + w4-rechte-einheit) |
| A.q-r4 | R4 (vt-lns-lohn-klaerung-freigabe) |
| A.q-f22b | F22b : eslint (config, NachfassMarke) ; les 205 erreurs des modules sont corrigées par le PROPRIÉTAIRE de chaque module (§4) |
| A.q-liens | dette LIENS-LAUF-4.json > 50 Mo |
| A.q-waechter | dette s1-waechter entre 00 h et 01 h Berlin + bancs datés |
| A.q-dette | droit futur antraege.vorschuss_betrag_sehen / material.miete_geld (lot J) côté roles/lib, avec A.u-roles |

## 2. Compte M1 — finir l'inachevé, répartir et CORRIGER (n°15–32 + manques) — 4 chefs, 47 fenêtres (+ M1 = 52 sessions)

### M1.chef-routeurs — répartir les ≈65 fautes non réparties (7)
Parcours non répartis (REPRISE §6) : 021, 022, 023, 024, 026, 037, 038, 039, 040, 041, 043, 045, 047, 048, 051, 052, 060, 068 ; + 071–100 (48 ouvertes) ; + `video-ma/Defauts-vus-dans-l-app.md` (branche a/video-ma-1111). Chaque faute → au PROPRIÉTAIRE de son fichier (§4), avec n°, fichier:ligne, texte, banc `.rouge` à écrire.
| adresse | poste |
|---|---|
| M1.r15a / M1.r15b | n°15 : parcours 021–028 / 029–035 |
| M1.r16a / M1.r16b / M1.r16c | n°16 : 036–047 / 048–059 / 060–070 |
| M1.r17a / M1.r17b | n°17 : 071–085 / 086–100 + défauts de la Vidéo |

### M1.chef-lots — les lots commencés (n°18–22) (6)
| adresse | poste |
|---|---|
| M1.lot-c | n°18 Lot C (a/lot-c-sid-1111) — ses lignes App.jsx passent par A.u-app1 |
| M1.lot-h | n°19 Lot H (a/lot-h-banc-rapide-1111) : banc « après » tranches 2–6, migration 301000 |
| M1.lot-k | n°20 Lot K (a/lot-k-paie-reste-1111) : P059-6, P053-5, P053-1, rejouer lohn |
| M1.lot-l1 / M1.lot-l2 | n°21 Lot L (a/lot-l-sicherheit-1111) : remise sur le train (revert ca9c91d7b4), 17 migrations 111000…111970 réparties en deux moitiés, banc hygiene-base/c-eventlog ⑤ mis à jour avec la migration |
| M1.lot-j | n°22 Lot J (a/lot-j-geld-sicht-1111) : rejouer la tête, conflits dokumentation/repository.js et antraege/logic.js résolus |

### M1.chef-revues — revues inachevées (n°23–32) (13)
| adresse | poste |
|---|---|
| M1.r23 | audit tutorial (13 chapitres) |
| M1.r24 | revue lib (TROUVE seulement ; corrections → A.chef-lib) |
| M1.r25 | correctifs G3 (a/corr-g3-divers-1111, tête ab3622c046 WIP) : migration 307100, P034-02, kraftstoff n° 15 |
| M1.r26 | revue ln (a/rev-ln-1111 + parcours 032) — propriétaire de `ln` |
| M1.r27 | revue papierkorb (2 rouges) — propriétaire de `papierkorb` |
| M1.r28 | revue unterkunft (liens ⑧, buecher) — propriétaire de `unterkunft` |
| M1.r29a / M1.r29b / M1.r29c | correctifs verwaltung (a/corr-verwaltung-1111, 214 bancs) en trois tiers de fichiers — propriétaires de `verwaltung` (par tiers) |
| M1.r30a / M1.r30b | revue datencenter / revue dateien (rejouer les têtes) — propriétaires |
| M1.r31 | revue koordination (R6, 066-F3) — propriétaire de `koordination` |
| M1.r32 | parcours 090 (à refaire) |

### M1.chef-modules — PROPRIÉTAIRES qui corrigent (+ revue complète là où il n'y en a jamais eu) (21)
Chacun : corrige toutes les fautes routées vers son module (routeurs, M2, Vidéo), ses erreurs eslint, et fait la revue en profondeur (PLAN §1 M2 : fonction, serveur, lenteur, collisions, CSS) de son module.
**Manques relevés (pas inventés)** : `lohn`, `kraftstoff`, `material` n'ont JAMAIS eu de revue a/rev-* ni a/mod-* (seulement des lots partiels K, B, A) → revue complète obligatoire.
| adresse | modules |
|---|---|
| M1.c-lohn1 / M1.c-lohn2 | lohn (393 fichiers) en deux moitiés de sous-dossiers — **revue complète** |
| M1.c-kraft | kraftstoff — **revue complète** |
| M1.c-material | material + Mietmaterial (questions ouvertes : vue Buchhaltung, Kaution, fin de Baustelle — tranchées selon le Wortlaut) — **revue complète** |
| M1.c-zeit | zeitbefund, abwesenheit |
| M1.c-antraege | antraege, bestaetigung |
| M1.c-durch | durchfuehrung, abschluss, verlauf, ketten, pflichten |
| M1.c-stat | statistik |
| M1.c-projekte | projekte, dokumentation |
| M1.c-flotte | fuhrpark, fahrgemeinschaft |
| M1.c-einsatz | einsatzsteuerung |
| M1.c-ma1 | ma, maHeute, maTabbar, maTabbarB2, maB3 |
| M1.c-ma2 | maDesign2, ma-design, ma-profil, ma-suche, ma-einreichen — + Team point 4 côté écrans (refus / confidentialité des anniversaires) |
| M1.c-components | src/components |
| M1.c-divers1 | stammdaten, rechte, audit, suche, smart, assistent, todo |
| M1.c-divers2 | demo, diagnose, erfahrung, anforderungen, phasec, schale, navigation, pwa, gemeinsam, anschlaege, notation, tutorial-integriert |
| M1.t-dispoteam | dispoteam — BLOQUANT P047-F1 (Schwarzes Brett, KommTeam.jsx:933/444 ; déplacé de A vers le propriétaire du module pour éviter deux auteurs) + Team points 1, 8, 10 (RAPPORT-claude-komm-12-b) |
| M1.t-chat | chat |
| M1.t-notif | notifications, mitteilungen |
| M1.t-mateam | maTeamB1, maTeamB2 — Team point 3 (vocal côté Mitarbeiter) |
| M1.t-serveur | migrations Team (points 1, 4, 8 ; plage 20261111410000–419999) + borne vidéo point 2 (côté `src/lib/files.js` → A.l-revue) |

## 3. Compte M2 — prouver, repasser en profondeur, serveur (n°33–50) — 4 chefs, 50 fenêtres (+ M2 = 55 sessions)
M2 TROUVE et PROUVE ; il corrige seulement ce dont il est propriétaire (SQL neuf, fonctions edge). Tout le reste → au propriétaire du module (§4), par le bus, avec le banc `.rouge`.

### M2.chef-preuves — n°33–42 (20)
| adresse | parcours |
|---|---|
| M2.v01 … M2.v20 | v01 = 001–005, v02 = 006–010, …, v20 = 096–100 : pour chaque faute dite « CORRIGÉE », rejouer son banc `.rouge` sur la candidate du train 30 puis sur chaque nouveau train ; non corrigée → rouverte et routée |

### M2.chef-profils-a et M2.chef-profils-b — n°43–49 enrichis (21)
Chaque profil × 3 axes : **F** = fonction + CSS dans les 3 tailles (390 / 820 / 1440) ; **L** = lenteur (temps jusqu'à l'écran utilisable, requêtes, rendus, chunks — avant/après) ; **C** = collisions (double envoi, deux utilisateurs sur la même ligne, temps réel qui écrase une saisie, file hors ligne rejouée deux fois, courses entre onglets).
| chef | adresses |
|---|---|
| M2.chef-profils-a | M2.p-ma-f / -l / -c (Mitarbeiter, téléphone 360) · M2.p-tl-f / -l / -c (Teamleiter) · M2.p-dispo-f / -l / -c (Einsatzleitung / Dispo) · M2.p-lohn-f / -l / -c (Lohn / Büro) |
| M2.chef-profils-b | M2.p-gf-f / -l / -c (Geschäftsführung / Admin) · M2.p-verw-f / -l / -c (Verwaltung / Lagerist / Fuhrpark) · M2.p-off-f / -l / -c (hors ligne + PWA, tous profils) |

### M2.chef-serveur — le back-end en profondeur (9)
| adresse | poste |
|---|---|
| M2.s-paie | RPC, vues, RLS, index de la paie et du temps (lohn, zeitbefund, abwesenheit, antraege, bestaetigung) |
| M2.s-chantier | ln, projekte, dokumentation, dateien, unterkunft |
| M2.s-flotte | kraftstoff, fuhrpark, material (dont miete), fahrgemeinschaft |
| M2.s-komm | team, chat, notifications, push |
| M2.s-droits | RLS de TOUTES les tables × tous les rôles : ni fuite, ni refus à tort |
| M2.s-index | requêtes lentes globales : index manquants, N+1, `select *`, pagination |
| M2.s-realtime | temps réel et collisions côté serveur : versions, `updated_at`, triggers, idempotence des écritures |
| M2.s-edge | code des fonctions edge (admin-accounts, notify, push-dispatch, assistent-ki, backfill, kartenlink, konfig) — propriétaire de `supabase/functions/` ; A.edge les met en prod |
| M2.rapport | n°50 : rapport final tenu en continu (trouvées / corrigées / prouvées / restantes, par domaine) |
Les corrections SQL = migrations NEUVES (plage 20261111420000–429999), propriétaire M2.s-* ; A.mig les pose. Les corrections dans le JS d'un module → au propriétaire du module.

## 4. Propriétaires de module (une seule fenêtre écrit dans chaque module)
`src/legacy/App.jsx` → A.u-app1 puis A.u-app2 · `src/styles.js`, `src/styles/` → A.u-styles · `src/lib/roles.js` → A.u-roles · `src/lib/**` → fenêtre A.l-* qui tient le fichier (§1), sinon A.l-revue-a/b/c/d · `supabase/functions/` → M2.s-edge · `supabase/migrations/` → fichiers NEUFS seulement, chacun dans sa plage, A.mig pose · `supabase/seed.sql` → A.q-seed · modules → tableau M1.chef-modules et M1.chef-revues ci-dessus (ln → M1.r26, papierkorb → M1.r27, unterkunft → M1.r28, verwaltung → M1.r29a/b/c, datencenter → M1.r30a, dateien → M1.r30b, koordination → M1.r31, tutorial → M1.r23).
Un LOT (M1.lot-*) qui touche un module a priorité sur son propriétaire tant qu'il n'est pas fondu : le propriétaire lit `git diff --name-only <base> <lot>` et ne touche pas ces fichiers avant le VERDICT du lot.

## 5. Le flux qui remplit les trains
Propriétaire corrige → push toutes les 20 min → RENDU (wagon) à `A` dès qu'un lot de corrections est vert (n'attends pas « tout » : **un wagon toutes les 1 à 2 h par fenêtre**) → A.file classe → assembleur libre (A.t30 / A.t31 / A.t32, en rotation) fond → A.b1–b6 banc en parallèle → push → deploy → A.mig / A.inter / A.edge → INFO « TRAIN n en prod » à tous → chaque propriétaire fusionne la nouvelle tête (merge, jamais rebase). Objectif : **un train toutes les 60–90 min, toujours plein.**
