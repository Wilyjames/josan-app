# RAPPORT — a/train-32-assemblage-1111 (A.t32) — PRÉPARATION, rien fondu

Branche créée depuis la candidate du train 30 `claude/coord-trains-27-28-pamhni` @2a8b95bc096b6b0db3583b36861bcefa2138f2a1 (ordre d'A.chef-train, 11.11 08:31Z). Ce fichier est le SEUL ajout. Aucune fusion, aucun revert, aucune migration posée, aucun geste staging/prod.
Relevé rejoué le 11.11 à ~08:35Z (`git fetch` puis `git merge-tree --write-tree`, objets hors branche). Poste : AGENTS-1111 §1 « train 32 : lots J, L (`git revert` de ca9c91d7b4 d'abord), C en dernier, quand M1 les rend ; puis tout wagon prêt ».

## 0. Têtes (lues dans git)
| réf | tête | derrière/devant sur 2a8b95bc09 |
|---|---|---|
| coord/train-ecrans-5 (prod, train 29) | ac82d59cc9 | 491/0 |
| claude/coord-trains-27-28-pamhni (candidate train 30) | 2a8b95bc09 | — |
| a/train-31-assemblage-1111 (A.t31) | 8429f3f0c2 | 0/459 — contient la candidate |
| a/lot-j-geld-sicht-1111 | 7dec30073c | 4/12 |
| a/lot-l-sicherheit-1111 | 639dcda014 | 461/10 |
| a/lot-c-sid-1111 | ec52168554 | 411/324 |
| a/parcours-090-1111 | e0a944f530 | 0/2 |

Les mesures ci-dessous sont faites contre 2a8b95bc09, PAS contre la tête du train 31 (8429f3f0c2, apparue après) : à rejouer contre la tête sur laquelle le train 32 sera réellement bâti.

## 1. Lot J — @7dec30073c
- Contient ca9c91d7b4 (a fusionné a/train-30-assemblage-1111 par c33bfa9c2f), pas 2a8b95bc09. Dernier commit : fusion de ac82d59cc9.
- merge-tree rc=1 ; UN conflit, stages 1,2,3 : `supabase/baseline/manifest-abweichungen.json` (registre → union : côté train + clés 20261111109000 / 109100 ; à l'assembleur).
- Les deux conflits de code du train 30 (`src/modules/dokumentation/repository.js`, `src/modules/antraege/logic.js`) n'existent plus.
- La fusion changerait 17 fichiers ; App.jsx / styles.js / roles.js non touchés. Migrations : 20261111109000_geld_sicht_rechte, 20261111109100_geld_sicht_schalter.
- Entrée : RENDU de M1.lot-j avec ses bancs rejoués SUR la tête (dernier chiffre connu 390/392 à 323af1b30a, 2 rouges dits « du train 30 lui-même » ; tête non rejouée).

## 2. Lot L — @639dcda014 (code inchangé depuis 20df75e5fa : les 3 commits suivants ne touchent que son RAPPORT)
- Ne contient ni ca9c91d7b4 ni la candidate (voulu). Contient 5ef6cf1730.
- ca9c91d7b4 = commit de retrait, un seul parent (b0ae03c700), ancêtre de la candidate sur sa ligne first-parent ; il avait retiré 35 fichiers et modifié 7 (11+/3191−).
- Sans revert : fusion directe = 3 modify/delete (stages 1,3) en plus → le revert d'abord est obligatoire.
- `git revert ca9c91d7b4` simulé sur la candidate : rc=0 (aussi après J). Ramène 35 A + 7 M :
  - 15 migrations 20261111111000…111950 (lignes : 74, 70, 205, 34, 30, 75, 52, 126, 86, 108, 90, 98, 55, 222, 63) ;
  - 19 fichiers `src/__tests__/lot-l-sicherheit/` (37 à 152 lignes) ; `docs/LOT-L-OFFENE-ENTSCHEIDUNGEN-1111.md` 70 ; `docs/schalter/lot-l-sicherheit.md` 209 ;
  - M : `scripts/rechte/zurueck-auf-27-10.mjs` 812 · `src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js` 240 · `src/components/DateiVorschau.jsx` 167 · `src/lib/data-url.js` 50 · `supabase/baseline/manifest-abweichungen.json` 162 · `supabase/functions/admin-accounts/index.ts` 934 · `supabase/functions/notify/index.ts` 471.
  - Invariants après revert : 22520 / 21440 / 1901.
- Fusion de la tête après revert : rc=1, 2 conflits stages 1,2,3, aucun de code :
  - `supabase/baseline/manifest-abweichungen.json` (union) ;
  - `src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js` : UNE ligne, la liste `NACH_32` — train = 26 éléments (dont les 6 migrations du train 30), L = 21 (dont « 20261111111 ») → union, 27 éléments.
  - Elle apporte en plus 111960 (52 l.) et 111970 (140 l.), un banc l15, la mise à jour du banc hygiene.
- CONDITION D'ENTRÉE tenue dans git : `src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js:118-119` attend `n: 73` et nomme `trg_16_dispoprofile_fremd_fest` (commit 6e8e78b2dd). Ce n'est pas une borne montée : le compte suit un déclencheur déclaré.
- 17 migrations : 111000, 100, 200, 300, 400, 500, 600, 700, 800, 900, 910, 920, 930, 940, 950, 960, 970. Ordre lexical = ordre de pose. Aucun numéro en double (branche ; arbre simulé J+L : 761 fichiers, 0 doublon).
- Séquence : train 30 fondu → `git revert --no-edit ca9c91d7b4` → `git merge origin/a/lot-l-sicherheit-1111` → union registre + NACH_32 → chaîne. Le revert est fait par l'assembleur (M1, via A).
- Entrée : RENDU de M1.lot-l1/l2 (bancs lot-l-sicherheit, hygiene-base, w4-reihenfolge sur la tête). Le lot signale lui-même un écart §7 (4 commits poussés avec une ligne Co-Authored-By) : non réécrit.

## 3. Lot C — @ec52168554 (PAS FINI ; se fond en DERNIER)
- Ne contient ni ca9c91d7b4 ni la candidate ; merge-base = ac82d59cc9 (train 29).
- `git diff --numstat $(git merge-base 2a8b95bc09 <tête>) <tête>` : App.jsx **155+/155−** → n = m, remplacement pur, ACCEPTÉ (22520 lignes). styles.js 2+/2− (21440). roles.js intact (1901).
- merge-tree rc=1, stages 1,2,3 :
  - `src/styles.js` l.15058, règle `.wm-zeit` — CODE, fichier sensible : train (ccd7c89459, P061-5) et lot C ajoutent tous deux `flex:0 0 auto` à deux endroits de la règle. NON résolu → wagon exclu en l'état. À faire par M1.lot-c : fusionner la tête du train dans sa branche et prendre la ligne du train telle quelle (propriétaire A.u-styles).
  - `supabase/baseline/manifest-abweichungen.json` (union, à l'assembleur).
  - `SchichtDetail.jsx` : conflit d'import RÉSOLU par le lot (ec52168554, import déplacé ligne 72).
- Entrée : conflit styles.js levé chez M1.lot-c ; bancs complets rejoués après ses fusions ; RENDU ; **banc de P029-3 vert sur l'arbre fondu** (bloquant levé par le Lot C, preuve d'A.q-p029) ; A.u-app1 informé (App.jsx n = m).

## 4. Parcours 090 — a/parcours-090-1111 @e0a944f530 (WIP, pas de RENDU)
- 0/2 sur la candidate (la contient). merge-tree rc=0, 3 fichiers : `RAPPORT-a-parcours-090-1111.md`, `docs/PARCOURS-1111/090.md`, `src/__tests__/parcours-090-1111/p090-01-lupe-antraege-ohne-recht.rouge.test.js`. Aucun fichier sensible.
- Le sujet du commit dit « banc rouge et correction », mais l'écart ne porte AUCUN fichier de code : seulement le banc `.rouge`. Non vérifié : si ce banc est rouge sur le train. Entrée : RENDU de M1.r32 avec le code nu de ce banc.

## 5. Séquence entière simulée J → revert → L → C
Pas de conflit croisé nouveau. Invariants 22520 / 21440 / 1901 tenus après J, après le revert, après L.

## 6. Non fait / non vérifié
- Aucun banc, aucune chaîne, aucune porte, aucun build joués (rien n'est fondu).
- Mesures contre 2a8b95bc09 seulement ; pas contre a/train-31-assemblage-1111 @8429f3f0c2.
- Les bancs dits verts par les lots ne sont pas rejoués par moi.

## POINT D'ARRÊT
Branche = candidate + ce rapport. Prochain pas de la session qui reprend : fusionner (ou repartir de) la tête du train 31 quand A.chef-train la donne ; rejouer les 4 merge-tree contre elle ; puis, au RENDU de M1, J → `git revert ca9c91d7b4` → L → C (→ parcours-090), invariants après chaque fusion, chaîne (kontrollen jusqu'au point fixe) + deux portes + banc ciblé + build, codes nus au chef. Commits sans Co-Authored-By ni nom de modèle. Le push sur coord/train-ecrans-5 et tout deploy ne sont pas à ce poste.

---
# ASSEMBLAGE DU TRAIN 32 (reprise A.t32, 11.11 à partir de 11:33Z)

## 0. Base
Le train 31 est en prod : `origin/coord/train-ecrans-5` @d39850566f. Merge (pas de rebase) → 747af7c21, sans conflit. Point zéro sur cette tête : porte liens --plan --controle 0, porte refus-motif-leer 0, build 0.
La préparation J / L / C ci-dessus est PÉRIMÉE : le lot J, le gros lot L (a/lot-l-sicherheit) et le lot C ne sont pas dans la file transmise (FILE-WAGONS §34, origin/a/file-1111 @8a3c01398a). Le `git revert ca9c91d7b4` n'a donc PAS été fait : le seul wagon L transmis, F-L2-2 06c33dbabb, contient déjà ca9c91d7b4.

## 1. Fondus (outil : merge --no-ff de la tête, merge-tree vérifié juste avant ; invariants App.jsx/styles.js/roles.js = 22520/21440/1901 après CHAQUE fonte)
Bloc 1 : l-storage d5986d3422 · c-lohn2 727a17d071 · r29 0444ff6f9f · rev-dokumentation 0c9a1c5ecc · diagnose-demo 898c1bb529 · c-einsatz 7b048964d2 · rev-projekte 9245263aa3 (le complément 9f392592fa en est l'ancêtre) · rev-maheute a9e086aa59 · rev-mab3 4f7e72ad9d · rev-phasec 607cc04e65.
Bloc 2 : rev-anschlaege 65507666d2 · rev-gemeinsam 0512914331 · rev-stammdaten c200ebaad7 · rev-audit 714333d07f · rev-suche 78992bd016 · rev-smart 7aeaf56ad8 · rev-assistent 7e81955648 · u-styles n°4 df9a00b525 · t-mateam ef70e6e065 · c-material n°3 9146b55df2.
Bloc 3 : l-revue-a 8514356fda · l-revue-b 6c8807169a · l-revue-d 141d219192 · l-f12 b8898dc843 · l-supakv 161e2ee6ec · c-lohn1 w4 20e4055544 (code AUS ; A ne bascule pas sans runbook) · s-edge a68bd715a1 · s-chantier 8a14bcb133 · s-flotte 58d0048529 · s-droits 6238799d6c · s-paie 470d4b2e21.
Bloc 4 (registre) : r27 5095b4489b · lot-l F-L2-2 06c33dbabb (registre : union côté train + 419500).
Blocs 5-7 (sortis du 31 : revert du retrait défait, puis tête fondue) : c-antraege2 c2f5b6f124 · s-realtime 75f173ee5a · u-app2 4f40f5414e · s-komm e0ea2b1c4c · s-index 73b251375f · rev-notifications 81237a0a5d · rev-todo 25e755ef63 · lot-d ae368f2b0b · l-woche c57aaf068d · r28 37d6294bc6 · rev-rechte 54ff9a3473 · rev-fuhrpark 24cf919747 · lot-h e6b35ddcbc · rev-ma-design 7a09d56683 · rev-ln 57a0da56da.
- rev-ln / rev-ma-design : retrait de rev-ma-design défait d'abord, puis celui de rev-ln, puis tête 57a0da56da : AUCUN conflit dans cet ordre (LnManagementView.jsx compris). `docs/REVUE-1111/22-ln.md` et `LnManagementView.jsx` = version rev-ln 57a0da56da à l'octet. Le bloc PASSATION périmé de 22-ln.md n'est PAS réécrit par moi : à corriger par son auteur.
- s-realtime : 426100 et son banc `m2-s-realtime/read-from-schalter-pglite.test.js` RETIRÉS (doublon de 427100 ; décision chef/A ; recommandation de l'auteur, S-RT-09). Rien ne l'appelle (konfig.test.js vérifie qu'elle n'est PAS appelée).

## 2. Sortis
- rev-verlauf f8dad9fd57 : refondu proprement, puis SORT. Rouge : w4-reihenfolge-31-32 ne s'installe pas (304200 appelle `verlauf_med_verdeckt`, posée seulement avec le gros lot L, absent de ce train). L'auteur avait annoncé ce rouge. Retrait : 9e38f117b9 (revert -m 1 de la fonte) et 0a7e40a0e2 (rétablit le retrait b7756d1aef). 304000–304300 ne sont plus dans l'arbre. Il revient avec le lot L.

## 3. Exclus, non fondus (ordre du chef)
rev-chat n°4 9e86c70f99, rev-statistik n°5 75a62f2988, lot-c 13ea8ecf1a, rev-dispoteam a8927acd0e (base antérieure aux retraits) ; lot-g eb8976231b (conflits de code, porteur à désigner) ; rev-mateam 52c897589f (→ train 33).

## 4. Artefacts recalculés par l'assembleur
- `supabase/baseline/manifest-abweichungen.json` : union 3 voies, côté train + entrées ausstehend des wagons (script d'union : aucun « conflit vrai »).
- `src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js` : pendant les refontes, côté train gardé ; puis NACH_32 recalculé EN DERNIER : + 301000, 303000, 305000, 308000, 426000 (ôtées par les retraits du 31), + 423100, 423110, 423120, 423130, 424000, 425100, 426200 (redéfinissent des corps posés après la 3.2). Banc : 3/3, code 0. 81 lignes avant/après (remplacement d'une ligne).
- Chaîne refabriquée après chaque bloc (kontrollen jusqu'au point fixe : 2, 1, 2, 2 passages), artefacts committés.

## 5. Migrations NEUVES du train 32 (aucune posée ; A les fait relire avant pose)
Plage A : 20261111400300 (l-supakv) · 20261111302000, 20261111419120 (r27) · 20261111419500 (lot-l F-L2-2).
Modules : 20261111104000, 104100, 104200 (lot-d) · 20261111301000 (lot-h) · 20261111303000 (rev-rechte) · 20261111305000 (r28) · 20261111306000, 306100 (rev-ln) · 20261111308000 (rev-fuhrpark).
Serveur M2 : 20261111420000–420400 (s-paie ; **420400 jamais seule** : elle attend lot-c ④ et lot-f ②, aucun des deux n'est dans ce train → À NE PAS POSER, décision de A) · 421100–421600 (s-chantier) · 422000–422300 (s-flotte) · 423000, 423010, 423020, 423021, 423030, 423100, 423110, 423120, 423130, 423200, 423210, 423220, 423300 (s-komm) · 424000–424300 (s-droits) · 425000–425300 (s-index) · 426000, 426200 (s-realtime ; 426100 retirée) · 427000, 427100 (s-edge).
Aucun numéro en double dans supabase/migrations.

## 6. Contrôles sur la tête 9a4321af1d
Chaîne 0 partout · porte liens --plan --controle 0 · porte refus-motif-leer 0 · build 0 · imports relatifs vers un fichier absent : 0 de plus que la base prod (les 7 écarts relevés sont des chemins node_modules ou des chaînes dans des tests).
Banc : le bloc 1 touche `src/lib/storage.js`, importé par 4840 fichiers de test : le banc ciblé + voisins = la suite entière. Je la joue sur la tête finale, puis j'attribue chaque rouge en rejouant son fichier sur la base prod et sur les têtes de bloc.

---
# 32a — LE TRAIN DES MIGRATIONS (ordres du chef 11:37Z–12:21Z) — état à 12:32Z

Base : express 31b @05b3aff10f puis express 31c @e7cd763130 fusionnés (registre en union ; artefacts de chaîne refabriqués). PapierkorbAnsicht.jsx et namenUmhaengen.js : non touchés.

## Fondus en plus du §1
lot-h c7a39fe284 (par-dessus e6b35ddcbc) · lot J 6694c0ac46 (109000/109100 ; banc d'écriture AUS geld-sicht-schreiben-aus présent) · q-waechter a371baaf53 puis cfb29a46e1 (400100) · F-L2-2 d4932a3198 · s-paie 11a953dc31 ENTIÈRE (420000–420500 ; **420400 dans l'arbre, NON POSÉE, ausstehend**) · lot K 6d91663a32 · c-lohn1 2d705de621 · c-zeit zeitbefund 8493f36788 + abwesenheit 08da35be8b · u-styles cee1838476 · u-app2 542ef679b8 (contenu vérifié : 79 fichiers = sa tête, sauf les artefacts de chaîne et ma-responsiv.css, auquel l'express 31b ajoute ses règles ; App.jsx 48+/48−) · l-supakv 184d69874f (400300). Aucun conflit sur App.jsx ou styles.js.

## Sortis (un wagon qui rougit un banc sort ; bisect sur les têtes de bloc, codes nus)
- **s-flotte** 58d0048529 : rechte/zurueck-auf-27-10 ③ (spec de state:fuelreq changée par 422100 ; b4b5a51002 vert → 6139a31c10 rouge). Et 422000 refuse de s'installer quand lot J 109000 a déjà posé state:material dans la lesematrix (« relire avant de poser ») : 25 bancs rouges, collision à trancher par les deux auteurs.
- **rev-fuhrpark** 24cf919747 (308000) : zurueck-auf-27-10 ①–⑨ « Gegenprobe nicht leer » (99847a764e vert-③ → c55e52498b).
- **s-realtime** 75f173ee5a (426000/426200) : 426000 pose trg_99z_app_state_stempel ; c-eventlog ⑤ ne le nomme pas. trg_99 n'est à nommer que si la tête neuve de s-chantier a85c68e0b7 entre (ordre du chef).
- **lot L** 730ac9c265 : sorti par décision du chef (12:13Z ; A.mig : 111000 retire un droit sans interrupteur). Avant cela, il rougissait aussi w4 (catalogue), l2 ①②④⑥ et l9-l15 ② sur l'arbre fusionné. Sa sortie a remis notify/index.ts à la version s-edge seule (le filtre glocke_fremde_fest part avec lui).
- **lot-d** ae368f2b0b : 104000 ne porte pas la classe de kv_feld_merge_regeln / _hinweise dans tabellen_klassen (règle du chef).
- **rev-verlauf** : w4 rouge sans lot L (304200 → verlauf_med_verdeckt). Il part au 32b.
- **lot G** f7edf0aeb5 : conflits de code (src/lib/storage.js, src/supabase.js) contre la tête. Il n'est pas propre à 12:35Z, donc pas de 32a.
- Pas reçu ou non fondu : s-chantier a85c68e0b7 (en attente du vert d'A.mig), r28 neuf, les têtes M2 du bus …yurr (non lu : j'ai gardé les têtes A.file §34 pour s-droits, s-edge, s-komm, s-index, s-chantier).

## Acte de registre
hygiene-base/c-eventlog ⑤ : trg_17_unterkunft_monat_garde nommé, 72 → 73 (ordre du chef 12:21Z ; 421600 entre, A.mig vert). 187 lignes avant comme après.

## Migrations NEUVES dans l'arbre (contre e7cd763130) — aucune posée par moi
109000, 109100 (lot J) · 301000 (lot-h) · 302000, 419120 (r27) · 303000 (rev-rechte) · 305000 (r28) · 306000, 306100 (rev-ln) · 400100 (q-waechter) · 400300 (l-supakv) · 419500 (F-L2-2) · 420000, 420100, 420200, 420300, **420400 (NON POSÉE)**, 420500 (s-paie) · 421100–421600 (s-chantier) · 423000, 423010, 423020, 423021, 423030, 423100, 423110, 423120, 423130, 423200, **423210 (ne pas poser : renommage porteur)**, 423220, 423300 (s-komm) · 424000–424300 (s-droits) · 425000–425300 (s-index) · 427000, 427100 (s-edge). 47 au total, aucun numéro en double. 308000, 422*, 426*, 104*, 111*, 304* : hors de l'arbre.

## Rendu 32a (12:37Z) @662479e7c7 — complète le bloc précédent
- Après 12:32Z : registre = annexe E d'A.mig filtrée sur l'arbre + 421600 + nachricht_aenderung_schutz (423210) ; m02 et w4 verts. lot-d SORT (104000 sans classe). lot L ressorti (décision du chef) ; notify/index.ts revient à la version s-edge seule, 11 bancs notify verts. Express 31d fusionné : PapierkorbAnsicht.jsx et rev-mab3 tasten côté prod. Lot K 8b56f4f0aa et r28-2 bf0ddba04c fondus. rev-rechte SORT (rollen-inventar-wache ① : rechte_setzen nomme des rôles).
- ROUGES RESTANTS : rollen-inventar-wache ① (r27 302000 papierkorb_endgueltig_archivieren nomme 'administrator' ; le revert de r27 coince sur PapierkorbAnsicht.jsx, jeton A.fix31 : r27 est laissé dans l'arbre et signalé) · ext21/qcm-k12-8b-papierkorb ① ⑤×3 (depuis 31d, non bisecté) · m2-s-chantier ln-05 / ln-12 et m2-s-index s-index-04 (témoins à faire suivre, A.mig) · lot-c/eigen-lesen-schnell non bisecté.
- Migrations dans l'arbre : 46 (liste dans le message au chef ; 420400 et 423210 dans l'arbre, NON POSÉES).

## POINT D'ARRÊT (11.11 13:25Z, reprise après relance)
Tête 32a = 6a865cb45e (de7f5f5c93 + 24 artefacts de chaîne). Remise à A, qui reprend la main sur le 32a (bus …g0rp), avec A.fix31 pour les rouges du Papierkorb. HOTFIX-FLOTTE : M2.express-flotte, pas ce poste. Rouges ouverts : rollen-inventar-wache (r27 302000), qcm-k12-8b (Papierkorb), m2-s-chantier perf ×2 (RÉELS, joués seuls 3 fois), ln-05, ln-12, s-index-04. 32b (lot L, lot-d, lot G, s-flotte, rev-fuhrpark, s-realtime, rev-verlauf, rev-rechte, l-revue-c…) : aucun ordre reçu, rien commencé.
