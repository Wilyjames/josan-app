# ROUGES-B — tableau des rouges des lots de B (B.rouges, 08.11.2026)

Ordre de Wilfrid (14:00Z) : tous les rouges, d'avant ou d'après, sont corrigés. Il n'y a plus de rouge « hérité toléré ».

## Points mesurés
- **base** = `98f6e38b86` (coord/hotfix-accueil, tête de référence du brief ; la branche distante est depuis passée à 1dcb21f581).
- **coque** = `fa30a7d668` (claude/ma-design, tête du brief ; la coque est depuis passée à a2ab0c2549, puis à 25e3b80555 / 8b4b dans b407).
- **intég.** = intégration locale `16a64b9966`, NON poussée : base + coque fa30a7d668 + b1 a2077dd746 + b3 7aa58c02f8 + c1 366c7bf19f + c2 4fb7c244a6 + gate-sweep 3bb2ab4bbc (ce sont les têtes finales que B a annoncées ; claude/ma-design-2 n'a pas été fusionnée).
- **b407** = `b407e4ae23` (coord/train-ecrans-1, l'arbre unique de A). Colonne ajoutée sur ordre de B (15:18Z). Elle remplace la colonne « a2ab » : la coque a2ab est contenue dans b407.
- Notation : R*n* = rouge avec *n* cas ; V = vert ; – = banc absent sur ce point.
- Essais base, coque et b407 : les fichiers rouges, lancés ensemble dans un seul vitest par arbre, pendant que les shards 7 et 8 tournaient. Un banc pglite peut varier sous cette charge. Sur la coque fa30, wache-sonden et kv-spiegel sont verts parce que la coque n'a pas les migrations de la base.

## Conflits de l'intégration (notés, non tranchés)
- `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` (fichier fabriqué) est en conflit à chaque fusion (coque, b1, c1). J'ai pris le côté entrant, puis régénéré le fichier avec `node scripts/v10/lauf4/liens.mjs` (EXIT 0).
- `src/legacy/App.jsx` : aucun conflit entre coque et B1.
- Doublon silencieux, sans conflit git : `src/__tests__/design.klassen-existieren.test.js:32` et `:37` déclarent tous deux `const lesen`. Le bloc L30-33 vient de c1 (87c1339356), le bloc L35-38 de c2 (a12e87492a). Ils sont séparés par la ligne vide L34, donc git garde les deux (voir la ligne 4).

## EXIT
| mesure | EXIT | fichiers rouges / cas rouges |
|---|---|---|
| vitest shard 1/8 | 1 | 5 / 7 |
| vitest shard 2/8 | 1 | 1 / 1 |
| vitest shard 3/8 | 1 | 9 / 16 |
| vitest shard 4/8 | 1 | 6 / 6 |
| vitest shard 5/8 | 1 | 5 / 5 |
| vitest shard 6/8 | 1 | 3 / 3 |
| vitest shard 7/8 | 1 | 3 / 5 |
| vitest shard 8/8 | 1 | 3 / 4 |
| gate-sweep résumé | 0 | portes 728, rot 55 |
| gate-sweep --rot | 1 | 55 lignes (base 98f6 : 53 ; b407 : 55) |
| ESLint `eslint .` (intégration) | 1 | 181 erreurs, 21 avertissements (non comparés à la base : arrêt au GEL) |

Shards lancés l'un après l'autre (8 × ~13 min), dans un seul script de fond (aucun shard n'a dû mourir). Le premier plan est impossible ici : un appel au premier plan s'arrête à 600 s.

## Tableau (shards 1-6 : 29 fichiers, 38 cas)

| # | fichier | cas | base | coque | intég. | b407 | propriétaire | cause | correction proposée |
|---|---|---|---|---|---|---|---|---|---|
| 1 | src/__tests__/audit-knopf-ohne-grund.test.js | aucun bouton ne refuse sans le dire | R1 | R1 | R1 | R1 | **2b** (26), **c2** (11), **B1** (6), **1b** (6), **B3** (6), **KOMM-9** (2) | 57 `disabled` sans `title` : maDesign2/plan/Plan.jsx 22, stunden/Stunden.jsx 4 ; ma-einreichen/MaC2Einreichen.jsx 10, MaC2ProblemWahl.jsx 1 ; maTeamB1/TeamFuerDich 4, AntraegeKnopf 1, TeamChats 1 ; ma-design/MaHeute.jsx:131,153,166,209, maHeute/components/HeuteHeld.jsx 2 ; maB3/MaterialMa 4, TankMa 2 ; chat/components/ChatTermin.jsx:32,88 | code : `title={cond ? tt("…") : ""}` sur chaque bouton, chaque lot chez soi |
| 2 | src/__tests__/flex-zeilen.sweep.test.js | le balayage paresseux rend les mêmes cas que l'exhaustif | R1 | R1 | R1 | R1 | **KOMM** (ChatTermin) | 2 cas neufs : chat/components/ChatTermin.jsx:74 et :76, rangée `ter-form-zeit > cst-label` (Tag, Uhrzeit), apportés par 22595bea7f (ma-chat-plus t-4), déjà dans la base | code : rangée flex conforme dans ChatTermin. Ne pas régénérer le registre pour absorber le cas |
| 3 | src/__tests__/agenten-datumfeld.test.jsx | ③ `<input type="date"` hors de DatumFeld | R1 | R1 | R1 | R1 | **KOMM** (ChatTermin:75) + **2b** (Plan.jsx:753,755) | input date nu : chat/components/ChatTermin.jsx:75, maDesign2/plan/Plan.jsx:753 et :755 | code : `DatumFeld` à la place de l'input nu |
| 4 | src/__tests__/design.klassen-existieren.test.js | (fichier) ne se parse pas | R1* | V | R1 | V | **c1/c2** (c1-h dédoublonne dans c2) | `const lesen` déclaré deux fois (:32 c1 87c1339356, :37 c2 a12e87492a). *Sur la base, le rouge est autre : « une classe n'existe pas » ; il est vert sur b407 | banc : ne garder qu'un bloc (au train ou dans c2) |
| 5 | src/__tests__/audit-schirm-rendu.test.js | chat/ChatTermin se peint sans poison | R4 | R2 | R1 | V | **KOMM** | ChatTermin : « aucun composant par défaut ». La base a aussi MaTeamHeld, TabBadges et ⑨ (76 ≠ 70) en rouge | code : export par défaut de ChatTermin (déjà vert sur b407) |
| 6 | src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js | les seules règles « anywhere » sont les douze à jeton | R1 | R1 | R1 | R1 | **KOMM** (`.ter-text small`, `.ter-titel`) + **c1** (`.dt-zeile-profil`) | 3 règles `overflow-wrap:anywhere` neuves, sans jeton insécable | code : `break-word` ou jeton insécable dans la feuille. Ne pas allonger la liste |
| 7 | src/__tests__/sim5-teamleiter-nur-lesen.test.js | ⑸ les 53 domaines (57≠58) ; matrice des 14 autres profils | R2 | R2 | R2 | R2 | **pris par B.droits** | domaine `chat_gruppen` neuf (chefin, einsatzleiter, master) | B.droits |
| 8 | src/lib/__tests__/agenten-bauB-lohn-bereiche-in-der-matrix.test.js | ④ aucun domaine préexistant n'a bougé (58≠57) | R1 | R1 | R1 | R1 | **pris par B.droits** | même `chat_gruppen` | B.droits |
| 9 | src/lib/__tests__/sim5-drei-rechte-wilfrid-qm-urlaub-einsatzleiter-stammdaten.test.js | ⑪ le cas témoin (25 ≠ 24 domaines écrits par l'Einsatzleiter) | R1 | R1 | R1 | R1 | **pris par B.droits** | `chat_gruppen` écrit par l'Einsatzleiter | B.droits |
| 10 | src/__tests__/wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js | ① aucune migration ne tire un instant en jour sans fuseau | R1 | R1 | R1 | R1 | **pris par B.sondes** (migration 270900) | supabase/migrations/20261108250800_waechter_uk_bedarf.sql:132 `(p::timestamp)::date`, par ebafaaf3ce (B.k5) | migration neuve : `(p::timestamptz at time zone 'Europe/Berlin')::date` |
| 11 | src/__tests__/lauf4/wache-sonden-t26-pglite.test.js | ① ordre de la prod d'avant gf03 : les deux sondes manquent | R1 | V† | R1 | R1 | **pris par B.sondes** | 2 sondes attendues absentes. †La coque fa30 n'a pas les migrations de la base | B.sondes |
| 12 | src/__tests__/w2/kv-spiegel-pglite.test.js | le chemin chaud : UNE paire de déclencheurs | R1 | V† | R1 | R1 | **pris par B.sondes** | 3 déclencheurs `trg_95_kv_spiegel…` au lieu de 2 | B.sondes |
| 13 | src/__tests__/v10.oeil-sol-propre-port-libre.test.js | ×3 (ŒIL, VOLET MOBILE, 4173 libre) | V | R3 | R3 | R3 | **pris par B.sondes** | PAS une collision de port (4173 libre, rouge reproduit seul). beforeAll lance `npm run build` ; l'enfant hérite de NODE_ENV=test → 268 assets > MAX_ASSETS 140 (scripts/lib/chunk-plan.mjs:108). Sans NODE_ENV=test : 136 assets, EXIT 0 | banc : `env: {...process.env, NODE_ENV: "production"}` dans le spawnSync (test.js:95) |
| 14 | src/__tests__/w2-datenschicht.test.js | P04 la carte générée = le relevé du code | V | V | R1 | R1 | **B** (registre) | `node scripts/echtzeit-karte.mjs` ne rend plus la carte commitée : des clés neuves arrivent à la fusion | régénérer la carte à la pose du train, dans le commit de pose |
| 15 | src/__tests__/v10.loi.test.js | ③c le document commité n'a pas dérivé | V | R1 | R1 | R1 | **1b** | le document Wortlaut-Abdeckung a dérivé de sa source | `node scripts/v10/loi/wortlaut-abdeckung.mjs` à la pose (1b l'annonce corrigé en a2ab ; encore rouge sur b407) |
| 16 | src/__tests__/w4/r35-view-as-ma-gleich-ma-sitzung.test.jsx | ① /ma/heute, plan, stunden, chat, material, antr, profil (×6-7) ; « was der Schirm zeigt » | V | R6 | R7 | R1 | **1b** (en-tête) ; le cas restant sur b407 : **B1** à confirmer | coque : « Anna Muster » absent du rendu (nom à l'en-tête). b407 : seul « was der Schirm zeigt » reste, « Bert » (le collègue) absent | code : nom entier à l'en-tête (fait sur b407) ; le collègue rendu dans Team |
| 17 | src/__tests__/r3637-ma-plan-schirm.test.jsx | ② MaPlan reçoit la LN-Zeile compacte | V | R1 | R1 | R1 | **2b** | App.jsx `MA` ne rend plus `<MaPlan lnZeile={<MaGrosseWarnung…` : le Plan de maDesign2 l'a remplacé (App.jsx:376 importe `Plan` de maDesign2) | code : brancher la LN-Zeile dans le Plan maDesign2, ou réécrire le banc sur le nouveau Plan avec un mutant ROUGE |
| 18 | src/__tests__/perf/ma-weg-direkt.test.js | ① pas de barrel de module dans la coque statique d'App.jsx | V | R1 | R1 | R1 | **2b** (`maDesign2/index.js`) + **B1** (`anforderungen/index.js`) | App.jsx:376 `from "../modules/maDesign2/index.js"` ; anforderungen/index.js tiré par maTeamB1 (useTeamFuerDich.js, teamLeser.js) | code : chemins directs vers les fichiers, sans barrel |
| 19 | src/__tests__/sim5-a16-der-mitarbeiter-zaehlt-seine-bestaetigungen.test.js | ⑦ les cartes du jour passent par le filtre, et lui seul | V | R1 | R1 | V | **2b** (décision de A, tgfe) | `maSichtbareKarten(` appelé 3 fois au lieu de 2 | 2b (vert sur b407) |
| 20 | src/__tests__/n301-das-kreuz-lag-unter-der-kopfzeile.test.js | ④ un seul portail | V | R1 | R1 | V | **2b — connu (180a)** | 10 portails au lieu de 9 | réglé chez 2b |
| 21 | src/__tests__/lauf4/leser-anker-poser.test.js | ⑬ l'artefact est au niveau de son générateur | V | R1 | R1 | V | **A — connu (recalé au train)** | extraction non régénérée | A au train |
| 22 | src/__tests__/wortlaut-556-josan-nie-oben.test.jsx | pas de dégradé neuf (182 > 180) | V | R1 | R1 | V | **tableau de 1b — connu** | +2 dégradés | 1b |
| 23 | src/__tests__/wortlaut-444-dispo-uniformitaet.test.js | la digue : graisses 900 et couleurs en dur (3987 > 3902) | V | R1 | R1 | V | **1b** | +85 graisses ou couleurs en dur apportées par la coque fa30 | code : jetons (vert sur b407). Ne pas monter la borne |
| 24 | src/__tests__/p0.design-premium.test.js | les trois plafonds du document = ceux de la feuille | V | R1 | R1 | R3 | **hex-digue** | docs/DESIGN-PREMIUM.md et la feuille divergent ; sur b407, 3 cas | hex-digue |
| 25 | src/__tests__/p2.phasec-premium.test.js | les trois plafonds = la feuille (dégradés 182 ≠ 178) | V | R1 | R1 | R2 | **hex-digue** | idem, côté P2 | hex-digue |
| 26 | src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js | chaque clé écrite tombe sous un préfixe admis | V | R1 | R1 | R1 | **1b** (`ma.heute`, `ma.kopf`) + **B1** (`ma.team`) | clés écrites par modules/ma-design/heuteSchalter.js et modules/maTeamB1/teamSchalter.js, hors ERLAUBTE_PREFIXE | code : ajouter le préfixe à ERLAUBTE_PREFIXE (le banc dit : surtout pas l'inverse) |
| 27 | src/__tests__/rechte/rollen-inventar-wache.test.js | ① pas de nouvelle Stelle | V | V | R1 | R1 | **B1** | src/modules/maTeamB2/maBrettAnsicht.js:20 `r === "verwaltung"` (droit accroché à un nom de rôle), venu de b1 | code : `rechtOderStandard("<recht>", drole, …)` |
| 28 | src/lib/demo/__tests__/wortlaut-484-die-demo-erklaert-die-app.test.js | ④ aucun semis n'écrit une date en dur | V | V | R1 | R1 | **B1** | `maquetteB1.demodata.js` écrit `"2026-11-09"` | code : date relative à la semaine affichée |
| 29 | src/modules/maB3/__tests__/palette-semis.test.js | Tank : Schätzung = 28,05 € · 1 Fahrt · 152 km | – | – | R1 | R1 | **B3** | rend « — » au lieu de 28,05 € (palette-semis.test.js:67) | code : l'estimation Tank lit le semis de la palette |

## v2 — shards 7-8 (6 fichiers, 9 cas)
| # | fichier | cas | base | coque | intég. | b407 | propriétaire | cause | correction / routé à-par |
|---|---|---|---|---|---|---|---|---|---|
| 30 | src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js | ⑤ 66 déclencheurs | R1 | R1 | R1 | R1 | **pris par B.sondes** | 69 déclencheurs au lieu de 66 | B.sondes |
| 31 | src/__tests__/lauf4/kontrollen.test.js | ① fichiers de jour = générateur (2026-11-26) | R1 | V | R1 | V | **A — connu** | jour non régénéré | A au train |
| 32 | src/__tests__/lauf500.familie17.test.js | 57 domaines nommés (58) | R1 | R1 | R1 | R1 | **B.droits** (7e3e) | `chat_gruppen` | routé par B 15:50Z |
| 33 | src/lib/__tests__/agenten-axe-r06-a1-a4-a10-a14-a15-die-matrix.test.js | ×3 (nul ne peut ÉCRIRE… ; (139) ; (83) : 58≠57) | R3 | R3 | R3 | R3 | **pris par B.droits** | `chat_gruppen` | B.droits |
| 34 | src/modules/fahrgemeinschaft/__tests__/train-r35-eigener-rueckzug-sichtbar.test.jsx | ① et ③ « Carla Clever » absente | V | V | R2 | R2 | **c1-h** | né de l'intégration | routé par B 15:50Z |
| 35 | src/modules/maDesign2/__tests__/mq2-woche-urlaub-app.test.js | ② `{modal&&<AntragModal typ={modal}` absent | – | V | R1 | R1 | **c1-h** | né de l'intégration | routé par B 15:50Z |

## gate-sweep --rot : 55 lignes
- 53 sont déjà sur la base 98f6 (antraege 8, chat 2, dateien 2, datencenter 3, dispoteam 4, lib 2, notifications 11, todo 19, unterkunft 2). Liste : `node scripts/v10/gardes/gate-sweep.mjs --rot`. Propriétaire : B (gate-sweep), puis le lot de chaque module.
- 2 sont nées de l'intégration : AUDIT P1 `planungRepository.writeIndex` (src/data/repositories/planung.js:1159) et `writeWeek` (:909). planung.js n'a pas bougé. C'est le balayage W0 (94ad6cf52f, alias d'import) qui voit maintenant ces appelants → **B**. Correction : poser l'audit sur les deux écritures. Ne pas ignorer l'alias.

## ein-wort sur b407 (priorité A 79fu) : 29 trouvées, 19 autorisées, 10 en trop
| sélecteur | fichier:ligne | origine | lot |
|---|---|---|---|
| .dt-anf-text b,.dt-anf-text small | src/styles/dispoTeam.js:410 | 0b2d129a23 komm-2 t1 | KOMM (komm-cablage-2) |
| .dt-anf-notiz | dispoTeam.js:415 | 0b2d129a23 | KOMM |
| .dt-anf-empf li | dispoTeam.js:418 | 0b2d129a23 (+37bddecc18) | KOMM |
| .dt-anf-ma | dispoTeam.js:429 | 0b2d129a23 (+37bddecc18) | KOMM |
| .dt-zeile-profil | dispoTeam.js:82 | a59052ce1a team-3css (dans la base) | corrigé par c1-h (encore là sur b407) |
| .teamapp .bub | src/styles/team.js:309 | 7a19545c1f komm-design-2 (+37bddecc18) | KOMM-10 |
| .teamapp .media div | team.js:498 | 7a19545c1f | KOMM-10 |
| .teamapp .req .rh b | team.js:927 | 7a19545c1f | KOMM-10 |
| .ter-titel | src/styles/baustellenChat.js:202 | 22595bea7f (base) | KOMM |
| .ter-text small | baustellenChat.js:203 | 88a4a3ed5a (base) | KOMM |

## design.* de t379 (B.k5)
- Ce sont design.klassen-existieren (base : `.mc-frist` dans maHeute/components/HeuteKarten.jsx, à 1b) et design.schrift-einheitlich (base : 34 tailles hors échelle, maHeute/stil.js 25 → 1b, chat/components/MaTeamHeld.jsx 9 → KOMM). Les deux sont rouges sur la base 98f6, verts sur b407. Les 14 fichiers design.* passent sur l'intégration, sauf design.klassen (le doublon, ligne 4).

## Rouges de la suite complète de A et C sur b407 (relayés par B 15:50Z, non mesurés par moi)
| banc | routé à |
|---|---|
| train-r35 Carla Clever | c1-h |
| josanwahl-459, wortlaut-512 | B1 (corrigés dans 2d64, à confirmer) |
| z5-buero, kontrast-dunkel, mq2-kontrast-dunkel, messung-k1843 | hex-digue |
| palette-semis 28,05 | B3 |
| mq2-urlaub-app ② | c1-h |
| p1.schirme-premium Material | hex-digue / B3 |
| familie17 | B.droits 7e3e |
| r25-r26 ⑥ (instable) | B.reseau |
| palette qui joint *.supabase.co | B.reseau |
| d2-aufgabe-panel-kette ④ | Y (A) |

## Routage (relais de B)
- 15:41Z, B : ma-weg-direkt, praefixliste ma.team, r35 → B1 ; palette-semis → B3 ; ein-wort → c1 ; les lignes 1b, 2b et KOMM et w2-datenschicht → A.
- 15:50Z, B : la liste des rouges de A et C ci-dessus.

## Non fait (GEL 16:20Z)
- r332-spiegel (seul, puis sous charge) : non lancé → reste à A / SUITE-W.
- ESLint : pas de comparaison à la base, ni de liste par propriétaire.
- Colonne a2ab : remplacée par b407.

## Répartition provisoire (shards 1-6)
- 2b : 1 (part), 3 (part), 17, 18 (part), 19, 20 (connu)
- 1b : 1 (part), 15, 16, 22 (connu), 23, 26 (part)
- B1 : 1 (part), 16 (b407, à confirmer), 18 (part), 26 (part), 27, 28
- B3 : 1 (part), 29
- c1/c2 : 1 (c2 part), 4, 6 (c1 part)
- KOMM / KOMM-9 : 1 (part), 2, 3 (part), 5, 6 (part)
- B.droits : 7, 8, 9 · B.sondes : 10, 11, 12, 13 · B : 14 · hex-digue : 24, 25 · A : 21

## État
- 08.11 16:40 local : v1 (shards 1-6).
- 08.11 17:25 local : v2 (shards 7-8, gate-sweep, ESLint, ein-wort b407, design.* t379, liste A/C). Total vitest : 35 fichiers, 47 cas. GEL : arrêt.
