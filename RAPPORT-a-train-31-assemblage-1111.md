# RAPPORT — a/train-31-assemblage-1111 (A.t31, assembleur du train 31)

Base : `claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Rien déployé, rien posé, aucune migration appliquée, pas de push sur coord/train-ecrans-5.

## REPRISE A.t31 (session 2, 11.11 ~08:44Z) — décisions de A via A.chef-train
- Point 1 FAIT : `git revert -m 1 82abeeead9` → 34e8c8488. Conflit unique : manifest-abweichungen.json = côté train moins la clé 20261111301000. 301000 retirée aussi de NACH_32 (w4-reihenfolge). Banc hotfix-0611-rpc-woche-pglite = blob af245d0260, identique à 2a8b95bc09 ; joué seul : 0 (26/26). Invariants 22520/21440/1901. Retire 60 fichiers (+76/−1310). lot-g, lot-c, lot-h exclus du 31.
- Point 2 FAIT : w4-reihenfolge-31-32-pglite rejoué : 0 (3/3).
- Point 3 FAIT : rev-fuhrpark EXCLU (ee95dc3f4 = revert -m 1 de 5099aa4cb) à 09:05Z : fuehrerschein-setzen-pglite ⑥ rouge par 308000 (['administrator','fuhrpark',+1]), aucune correction du banc (origin @56830d528 = WIP de sauvegarde). Pas de conflit au revert ; 308000 retirée de NACH_32 ; repository.js et ses citations = base. Le wagon repart au 32.
- Point 4 : u-styles n°3 NON rendu (chef 08:46 : 1e4d7609cf est un WIP, ne pas fondre). Attendu.
- Point 5, wagons donnés par le chef (A.file, contre 34e8c84881) :
  - a/q-liens-1111 @b9d4108bae FONDU (4658fe07d) ; conflit LIENS-LAUF-4.json : côté wagon ; la chaîne refabrique "format": "liens-lauf-4/2" en 1re clef → gardé.
  - a/l-horsligne-1111 @854eb12723 FONDU (08143aff4).
  - a/l-woche-1111 @0fe9295e0b fondu (d5cc32962) puis EXCLU (bbf82f64d) : src/lib n270 ⑨ (.ics 4≠2) et n320 ⑦ (6≠3) rouges à sa fonte, verts à 08143aff4. Propriétaire A.l-woche.
  - a/l-p028-1111 @a44c494be4 FONDU (5d1df977f).
- Point 6 FAIT : train 30 poussé sur coord/train-ecrans-5 @7e8b6d789f → fusion 2a7840f01. 15 conflits : 14 artefacts (--ours, refabriqués) + kontrollen.mjs combiné à la main (nos citations notation/repository.js:81 + le champ « was » de stellungnahmeSpeichern apporté par la base). Aucun fichier src cité touché par la base : pas de recalage.
- 09:11Z : banc sur 8f3aed224 interrompu (nouvelle base et nouveaux wagons arrivés ; il aurait été à refaire).
- Fondus après la base 30 : l-pdf cfd587c369, l-f47 d886b7a49e, l-revue-b 4f79a88806, fix-lib-3 e1312d8957 (aucun artefact ramené), u-roles-2 86fd6acd54 + rev-koordination 70719f19d1. Recalage ketten/repository.js 15 remaps (base 728427e02).
- Base 30b : origin/coord/train-ecrans-5 @fddbebab1e → 961d4aaa4. Artefacts --ours ; manifest-abweichungen = côté train (101000, 102000, 106000/106100/106300, 400000 posées) + clés ausstehend du 31 (union, insertion pure).
- n°3 : u-roles-2 @545f9c16bd (manifest : + ausstehend 400200) ; rev-koordination @d3e00dd524 ; u-app2 @f5998bf263 (tête donnée ; branche à 2f1ce024a2 NON fondue) ; u-styles @c53760efc2 (aucun « anywhere » ajouté vs 2a8b95bc09 ; styles.js 21440).
- BLOC 2 : 12 fondus (q-f22b 7a56d0b687, boot-wache 80d913c1b4, c-lohn2 e82186615f, c-antraege c2f5b6f124, rev-pwa 95de7f3adf, rev-diagnose-demo 9a1a029c01, rev-phasec 791699374e, rev-navigation 69359e10e1, rev-gemeinsam d26b065875, rev-erfahrung 89779c0193, rev-anschlaege 5c00910040, rev-notation e178855386). EXCLU : rev-anforderungen 41b1ab62ce (conflit de CODE src/modules/anforderungen/components/MaFuerDich.jsx contre le train 30), non fondu.
- BLOC 3 : s-realtime 0f0abbcc77 (426000), s-index c73efe93d0 (425000/100/200), s-komm 32b85295b7 (423000…423300, 10 fichiers), t-serveur 8c3f446bb9 (410000), r28 rev-unterkunft 37d6294bc6 (305000 ; manifest union). w4-reihenfolge NACH_32 += 305000, 400200, 410000, 423, 425, 426000 ; glocke-meldungen-paritaet l.36 ohne += 423100 (demande de l'auteur).
- Recalage (base 961d4aaa4) : koordination/repository.js 117 remaps + :1665→:1671 à la main (ligne modifiée sur place, R6) ; unterkunft/aufenthaltEntfernen.js 1. unterkunft/repository.js : 3 citations « la base n'a pas cette ligne » (:1588, :1763, :1777) non touchées.
- Chaîne sur 1bacf0e29 : tout à 0 (kontrollen 2 passages) ; echtzeitKarte.js refabriqué (debaa8723). Portes 0/0 (7881 gestes). Banc ciblé + build : EN COURS sur debaa8723.

## CANDIDATE PRÊTE @9c454eceb (11.11, ~11:20Z, A.t31 session 2)
Base : origin/coord/train-ecrans-5 @fddbebab1e (train 30 + express 30b, en prod), fusionnée. Rien posé, rien déployé, pas de push sur coord/train-ecrans-5.

Codes nus sur 9c454eceb :
- chaîne : gate-sweep ERZEUGEN 0 · kontrollen 0 (point fixe) · liens ×4 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker ×3 0 · poser 0 · wortlaut-abdeckung 0 · echtzeit-karte 0
- portes : liens --plan --controle 0 (7883 gestes, 5100 liens ouverts) · refus-motif-leer 0
- build : 0
- banc ciblé lot1 (src/components, src/data, src/__tests__/lauf4, gate-sweep, hygiene-base, w4, rechte, u-roles-1111, u-prep2-1111, u-styles-hotfix-1111, serveur-rapide-1011, v10.ein-wort, m02, fuehrerschein-setzen + 287 bancs ajoutés/modifiés depuis la base) : 0 — 711 fichiers, 6257 tests
- banc ciblé lot2 (41 modules touchés + assistent, fahrgemeinschaft, ketten, dispoteam, todo, chat, maDesign2, ln, verlauf, notifications + src/lib) : 0 — 2727 fichiers, 27255 tests
- banc entier : pas à moi.

FONDUS (55 fontes + 1 cherry-pick) : fix-lib-2 6d31bbf364 · fix-styles 8886bbb4b0 · fix-lib-3 e787c03a98 puis e1312d8957 · lot-m e970f0207c · rev-bestaetigung ebf9558afc · rev-audit 2f5b3a6dcc · rev-einsatzsteuerung 496dff4d85 · rev-ma-einreichen 3f130d7a51 · rev-notation 476fe4c0bb puis e178855386 · rev-pflichten fb82635cf3 · rev-stammdaten 43246066d8 · rev-projekte 03801bf5ff · rev-phasec 166c5a9c10 puis 791699374e · rev-tutorial 32f2524cc0 · lot-k 9d7684a035 · rev-dokumentation 108ccd7360 · rev-datencenter 992228966b · rev-dateien 694cbb5db1 · corr-g3-divers 17aab2113b · rev-components c1b1312db7 · rev-statistik b566f39087 · rev-zeitbefund f18b5f769e · rev-smart 8d2b17a694 · rev-papierkorb a53999bf60 · rev-pwa c5ca6e3ad1 puis 95de7f3adf · q-liens b9d4108bae · l-horsligne 854eb12723 · l-p028 a44c494be4 · l-pdf cfd587c369 · l-f47 d886b7a49e · l-revue-b 4f79a88806 · u-roles-2 86fd6acd54, 545f9c16bd, 6a4656b4fe · rev-koordination 70719f19d1, d3e00dd524 · u-styles c53760efc2, cffcfe21ed · q-f22b 7a56d0b687 · boot-wache 80d913c1b4 · c-lohn2 e82186615f · rev-diagnose-demo 9a1a029c01 · rev-navigation 69359e10e1 · rev-gemeinsam d26b065875 · rev-erfahrung 89779c0193 · rev-anschlaege 5c00910040 · t-serveur 8c3f446bb9 · l-f19 4fcd7b2b18 · rev-anforderungen 41b1ab62ce (MaFuerDich l.126/133 côté wagon) · hotfix Team m1/t-dispoteam-hotfix abaa8e0c9 · l-revue-a c8fb6adb91 · S-KOMM-01 cherry-pick b0102d51b1 c1bbb90bfd.

RETIRÉS par revert -m 1 de leur fonte (repartent au 32) :
- lot-h e6b35ddcbc — décision A (banc hotfix-0611 pris côté wagon).
- rev-fuhrpark 24cf919747 — fuehrerschein-setzen ⑥ (308000), pas de correction à l'échéance.
- l-woche 0fe9295e0b — src/lib n270 ⑨, n320 ⑦ (.ics doublés).
- r28 rev-unterkunft 37d6294bc6 — stornieren#CLOSED MONTH sans bloc monat (kontrollen ②bis/③, sceau 12-04:454).
- s-realtime 0f0abbcc77 — trg_99z_app_state_stempel (c-eventlog ⑤, wache-sonden-t26 ③).
- c-antraege c2f5b6f124 — befunde-03 ⑤ (preuve NOTIFICATION d'antragBearbeiten sur sSet).
- rev-rechte ca7709ef22 — rollen-inventar-wache ① (rechte_setzen 303000 nomme des rôles).
- s-komm 32b85295b7, s-index c73efe93d0 — dossier A.mig (423210 sans interrupteur : ext38, gpt-retest ; sim5 ②).
- u-app2 f5998bf263 + 4f40f5414 — maDesign2/mq2-urlaub-escape ③ (bissection : 41769aee5).
- rev-notifications 81237a0a5d — wortlaut-477 ⑦ (bissection : 25e420fcb).
- rev-todo 25e755ef63 — mod-todo-1111 rouge à sa propre fonte.
- rev-verlauf 2af3435417 — heritage ⑤ (n26 ×2).
- rev-ln 26d9fa1e88 — heritage ⑤ (n15) + sceaux ohne-r2 kanalRepository.senden ×2.
- lot-d ae368f2b0b — wache1 ① (kv_feld_merge_* sans classe).
- rev-ma-design 7a09d56683 — dépend de rev-ln (ln/maDigital.js absent : build cassé).
Jamais fondus (conflit de code, session 1) : lot-g eb8976231b, rev-dispoteam a8927acd0e, rev-mateam fb1ba0aaf5.

MIGRATIONS apportées par le 31 (aucune posée) : 20261111309000 (rev-notation) · 20261111310000 (rev-bestaetigung) · 20261111400200 (u-roles-2, AUS) · 20261111410000 (t-serveur) · 20261111421000 (S-KOMM-01, AUS). manifest-abweichungen : ausstehend = 030100, 106200 + ces 5.
Rouges restants : aucun dans le banc ciblé.

## POINT D'ARRÊT (session 1) (11.11, ~08:35Z — sauvegarde et relève demandées par A.chef-train)
Aucune fusion ni revert à moitié fait dans l'arbre. Tout est committé et poussé. Une session neuve reprend à cette tête.

### RESTE À FAIRE (les 7 points de A.chef-train, AUCUN n'est commencé)
1. **lot-h EXCLU** : `git revert -m 1 82abeeead9` (ma fonte de lot-h), invariants après, dire ce que le revert retire (wc -l) et s'il heurte une fonte postérieure. Motif : j'avais résolu à la main un conflit de BANC (src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js pris côté lot-h) — les corrections du train 29 (7aedd11d5c, cfe42ddb4d) n'y sont plus ; le revert doit les ramener (à vérifier : le blob doit redevenir af245d0260).
2. src/lib ×5 rendus à A : a/l-horsligne-1111 8cdf54e2f6 · a/l-p083-1111 8a9a77bd6f · a/l-p028-1111 d6c2ad9162 · a/l-pdf-1111 afd6929f85 · a/l-p098-1111 f77f00f1d7 (PAS 854eb12723 ni l-woche).
3. a/u-styles-1111 54810daad0 (dite contenir fix-styles 8886bbb4b0 : vérifier `merge-base --is-ancestor`, styles.js 21440).
4. a/rev-koordination-1111 70719f19d1 (R6) puis jouer rechte/rollen-inventar-wache.test.js, code nu.
5. Têtes NEUVES rendues (ancêtre + merge-tree d'abord) : rev-fuhrpark 0d1e9b4dda, rev-bestaetigung 931156d66d, rev-projekte 9f392592fa, rev-dokumentation c4415be2c0, rev-dateien 188a4bbf69, rev-zeitbefund 87a72c5384 ; neufs : rev-abwesenheit a9e0905ca9, rev-fahrgemeinschaft 0fad43a98e, m1/c-kraft-1111 70847ab99a, m1/c-antraege-1111 1a7c31dcf5, corr-verwaltung d629466273. NE PAS fondre rev-statistik 347b40470 ni rev-chat (dit par A.file). Liste complète : `git show origin/a/file-1111:FILE-WAGONS.md` §8 (pas relue par moi).
6. Rouges à ATTRIBUER par dichotomie sur les commits de fonte, wagon rouge retiré par `git revert -m 1` (voir « Rouges » ci-dessous : aucun n'est encore attribué par dichotomie). Rouges DITS à rejouer : rev-papierkorb (2), rev-datencenter (buecher.test.js), rev-ma-profil.
7. Fusion de la tête du train 30 (et de l'express 30b a/u-styles-hotfix-1111 6d5f61e32d) quand le chef la donne ; puis chaîne, deux portes, banc ciblé, `npm run build` (JAMAIS joué par moi), RENDU.
Aussi : mes commits de fonte déjà poussés portent une ligne « Claude-Session » (pas de Co-Authored-By, pas de nom de modèle) ; les commits neufs n'en portent plus.

## Wagons FONDUS, dans l'ordre (34)
1. a/fix-lib-2-1111 @6d31bbf364 — der/dev=5/3
2. a/fix-styles-1111 @8886bbb4b0 — der/dev=4/6
3. a/fix-lib-3-1111 @e787c03a98 — der/dev=13/3
4. lot-d @ae368f2b0b — der/dev=542/6 · mig=20261111104000_lot_d_feld_merge_kern.sql 20261111104100_lot_d_feld_merge_regeln.sql 20261111104200_lot_d_feld_merge_waechter_neutral.sql  · [registre: UNION +ausstehend:20261111104000 +ausstehend:20261111104200]
5. lot-m @e970f0207c — der/dev=548/7
6. lot-h @e6b35ddcbc — der/dev=556/16 · mig=20261111301000_sante_prod_ablauf_berliner_tag.sql  · [côté wagon déclaré: src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js] [registre: UNION +ausstehend:20261111301000]
7. rev-bestaetigung @ebf9558afc — der/dev=523/3 · mig=20261111310000_f30_umbenennen_rueckmeldungen_faelle_erinner.sql  · [registre: UNION +ausstehend:20261111310000]
8. rev-audit @2f5b3a6dcc — der/dev=527/2
9. rev-einsatzsteuerung @496dff4d85 — der/dev=547/2
10. rev-ma-einreichen @3f130d7a51 — der/dev=543/5
11. rev-ln @26d9fa1e88 — der/dev=556/30 · mig=20261111306000_ln_ma_digital_schalter.sql 20261111306100_ln_ma_digital_admis.sql  · [registre: UNION +ausstehend:20261111306000 +ausstehend:20261111306100]
12. rev-notation @476fe4c0bb — der/dev=604/7 · mig=20261111309000_rev33_notation_ma_vorschlag_null_weglassen.sql  · [registre: UNION +ausstehend:20261111309000]
13. rev-ma-design @7a09d56683 — der/dev=528/4
14. rev-fuhrpark @24cf919747 — der/dev=601/29 · mig=20261111308000_gf_fuehrerschein_pflegen.sql  · [registre: UNION +ausstehend:20261111308000]
15. rev-notifications @81237a0a5d — der/dev=648/6
16. rev-pflichten @fb82635cf3 — der/dev=632/18
17. rev-rechte @ca7709ef22 — der/dev=659/14 · mig=20261111303000_rechte_setzen_rollenname.sql  · [registre: UNION +ausstehend:20261111303000]
18. rev-stammdaten @43246066d8 — der/dev=675/7
19. rev-projekte @03801bf5ff — der/dev=675/19
20. rev-phasec @166c5a9c10 — der/dev=694/12
21. rev-tutorial @32f2524cc0 — der/dev=711/15
22. rev-todo @25e755ef63 — der/dev=727/16
23. lot-k @9d7684a035 — der/dev=772/8
24. rev-dokumentation @108ccd7360 — der/dev=754/28
25. rev-datencenter @992228966b — der/dev=784/29
26. rev-dateien @694cbb5db1 — der/dev=806/2
27. corr-g3-divers @17aab2113b — der/dev=818/22
28. rev-components @c1b1312db7 — der/dev=843/46
29. rev-verlauf @2af3435417 — der/dev=878/9
30. rev-statistik @b566f39087 — der/dev=888/1
31. rev-zeitbefund @f18b5f769e — der/dev=886/1
32. rev-smart @8d2b17a694 — der/dev=904/25
33. rev-papierkorb @a53999bf60 — der/dev=930/14
34. rev-pwa @c5ca6e3ad1 — der/dev=940/9

Les « +n » sont fondus AU HASH VERT, pas à la tête. rev-components : `git merge-base --is-ancestor 1411cd0469` = 0 (branche et c1b1312db7).
Résolutions : `supabase/baseline/manifest-abweichungen.json` = côté train + union des clés NEUVES du wagon dans `ausstehend` (comme au train 30) ; lot-h : banc hotfix-0611-rpc-woche pris côté wagon (FAUTE de ma part, voir point 1).

## Wagons EXCLUS (conflit de CODE, `git merge --abort`)
- a/lot-g-offline-nummern-1111 @eb8976231b — src/modules/lohn/klaerung.js (stages 1,2,3) contre 2ce334e2ed (paie E3, déjà au train).
- a/rev-dispoteam-1111 @a8927acd0e — src/modules/chat/components/AlleMitarbeiterKanal.jsx (1,2,3) contre lot-m (674f37418b).
- a/rev-mateam-1111 @fb1ba0aaf5 — src/modules/maTeamB1/TeamMaB1.jsx (1,2,3) contre lot-m (e970f0207c).

## Migrations apportées (10 fichiers, aucune posée ; 752 fichiers dans supabase/migrations)
20261111104000, 104100, 104200 (lot-d) · 301000 (lot-h — repart avec lui au revert) · 303000 (rev-rechte) · 306000, 306100 (rev-ln) · 308000 (rev-fuhrpark) · 309000 (rev-notation) · 310000 (rev-bestaetigung).
Les migrations 302000 (papierkorb), 304000–304300 (verlauf), 307000 (corr-g3) ne sont PAS dans le train : elles n'existent qu'après le hash vert de leur branche.

## Chiffres
- Invariants après chaque fonte : App.jsx 22520 / styles.js 21440 / roles.js 1901.
- Recalage (`recale-un-passage.mjs`, base 2a8b95bc09, 33 fichiers cités) : 3 remaps FAUX défaits à la main (ligne modifiée sur place, texte retrouvé ailleurs) : fuhrpark/repository.js:508, ln/managementRepository.js:340, ln/rechnungRepository.js:363. Citations restées sur une ligne modifiée : managementRepository.js:848, :981, :1008 ; rechnungRepository.js:373 ; ln/repository.js:184.

## Bancs (sur 8429f3f0c2, codes nus)
- gate-sweep ERZEUGEN : 0. Chaîne : kontrollen 0 (2 passages), liens 0, --plan 0, --tabellen 0, --ancres 0, profil-tage 0, joubar 0, leseplan 0, leser-anker ×3 0, poser 0, wortlaut-abdeckung 0, echtzeit-karte 0.
- PORTES lues en clair : `liens.mjs --plan --controle` 0 (7882 gestes, 5100 liens ouverts) ; `refus-motif-leer.mjs` 0 (0 violation).
- Banc ciblé lot 1 (src/components, src/data, src/__tests__/lauf4, gate-sweep, dossiers de bancs des wagons, bancs touchés, hygiene-base, w4-reihenfolge, m02) : **1** — 4508 tests, 5 rouges.
- Banc ciblé lot 2 (34 modules touchés + src/lib) : **1** — 24194 tests, 6 rouges.
- `npm run build` : NON JOUÉ. Banc entier : pas à moi.

## Rouges (aucun attribué par dichotomie ; « base » = rejoué seul sur un worktree nu @2a8b95bc09)
Déjà rouges sur la base (train 30, pas mes wagons) :
- src/data/__tests__/s01-quellen-register.test.js ① (« material:miete_zeilen » absent du registre, 18 ≠ 17).
- lauf4/sceaux-morts-aucun-de-plus ② : BEWEIS-BANC-2026-12-04.jsonl:410 ohne-m2 notationRepository.stellungnahmeSpeichern.
- lauf4/un-trou-de-motif ③ : notationRepository.stellungnahmeSpeichern sans monat.was.
- verlauf/k1676 ② erneut_abgelehnt (annoncé par A comme rouge du train 30 ; non rejoué sur la base par moi).
Apportés par le train 31 (verts sur la base) :
- lauf4/heritage ⑤ : 3 bancs nommés n<NNN> sans ligne d'héritage — rev-ln-1111/n15-anforderung-schliessen.test.js (rev-ln) ; verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js et n26-lohnsatz-maske.test.js (rev-verlauf). Remède : renommer ces bancs (propriétaires M1.r26, M1.c-durch).
- lauf4/sceaux-morts ② : 2 sceaux neufs « ohne-r2 kanalRepository.senden » (BEWEIS-BANC-2026-11-26.jsonl:913, BEWEIS-2026-11-26.jsonl:3229) : gate-sweep RÜCKWEG passe de « ohne » à « rot » après rev-ln (92de469daa, kanalRepository.js) — propriétaire M1.r26.
- w4/w4-reihenfolge-31-32-pglite « même catalogue » (koerper:app_state_ln_ma_inhalt_garde, rev-ln 306000/306100) : corrigé dans le commit WIP (les 10 migrations du train 31 ajoutées à NACH_32, par analogie avec le train 30) — **PAS REJOUÉ après correction**.
Origine NON cherchée (lot 2) :
- src/lib/__tests__/a-der-mindestlohn-erreicht-statistik-und-cockpit.test.js (« le GF-Cockpit et l'export DATEV-Lohn… »)
- src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js (table neuve sans classe — probablement lot-d kv_feld_merge_*, non vérifié)
- src/lib/__tests__/wortlaut-477-notifikationen.test.js ⑦ (2 au lieu de 4)
- src/modules/todo/__tests__/mod-todo-1111.test.jsx (« patch sans titre refusé »)
- src/modules/lohn/__tests__/audit/audit-lohn-rejeu-buildgeld-appelants.test.js (1 appelant sans lohnZaehlt + befund)
Rouges du train 30 annoncés par A et NON vus dans mes deux lots (hors liste jouée) : audit-knopf-ohne-grund, v10.be-recettes-310, w4/r34-kraftstoff.

## Non vérifié
Build ; banc entier ; lecture complète de TETES-1111.md et groupe-1..4.md (seules les lignes des lots ont été lues) ; FILE-WAGONS.md ; les bancs des rouges dits (papierkorb, datencenter/buecher, ma-profil) rejoués seuls.
