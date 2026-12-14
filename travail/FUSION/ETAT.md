> RÉSUMÉ (14.12, ~19:30Z) — POSE 3 = **a84c850d31** (poussée). Base prod db7c9c4f9e (HF-IOS sur 4bc171abc4 POSE 2bis).
> Lots : AUTO 27b1a5d986 (+ lecteur 120000–120700), AUTO-RES 6c881d8116 + 249115b692 + 5fc5c8ed42 (cherry-pick -x 304072c050), AUTO-VERW 4b8aea2071 + #253 (patch d68bbf44…, git am → 16c3962eaf, arbre ff37538064),
> AUTO-PLAN f8738f2b21 + 9745dc6092 + 37e0177a9f, AUTO-GELD f2605f72cc + 43f27da455 + de3c166933 (③), AUTO-TERRAIN 323437165c + #88 2f3084644a + 58082cc8da (patchs, sha identiques),
> AUTO-KOMM #90 a513919976 + 19c89e54ed (①②) + 12a5b2cfa4, AUTO-LN b3749e5d87 + 0e63628814, HF-TEXTE c11bf49304, ULTRA af2e5264d6 (200000, DOK), hotfix-lv 95af7bba71.
> Migrations à poser : 120000…120700, 130000, 130100, 140000, 140100, 160000, 160100, 170100, 180000, 180100, 180200, 190000, 200000 (161000 déjà en prod). Edge : netz-vorschlaege.
> g6 : SANS_AUCH + 130000/130100/140000/140100/160000/160100/170100 ; 10/10 UTC et Berlin. m02 : 0 écart non expliqué. Chaîne « Rien à relancer ».
> Delta final 1519 fichiers / 16266 tests UTC ∥ Berlin : A design.klassen, h2bis-tour7, p017 (verts seuls) ; B p016-radar (rouge en prod) ; w2-datenschicht corrigé (echtzeitKarte régénérée). Build index-BLIomyQS.js.
> Générateurs par lot : fichenIndex, messung/schalterManifest, echtzeitKarte. Rouges C trouvés et corrigés chez leurs lots : TERRAIN inverses (N3), KOMM KommTeam +2 lignes / 190000 koerper, GELD .drole.
> POSE 2b = e3fc9c6a5c (= arbre prod 46145857ee). POSE 2 = 5765f5a82b.

> RÉSUMÉ (14.12, ~12:00Z) — POSE 1 = **d4f4573834** (3f1f64620a + correctif signature jsonb, dok/doku-signatur-1214). POSE 2 = **961d6bef98** (poussée), sans cockpit5 (attendu de DOK).
> POSE 2 sur d4f4573834 : hotfix-anzeige rétabli (revert du revert) + F e9f152ea4f ; HF-TEXTE lots 1-3 e30c14c4ec ; AUTO-KOMM 6ec78bfbd3 seul (entrée ETAT-CIBLE client retirée, T12) ;
> ULTRA f9fd3e3d60 ; Tank MA H/H2/H3 (tête 3f24120e7b) + design.klassen lit tank-premium-1214.css. Aucune migration neuve depuis POSE 1. Build vert (index-rwVXGR_A.js, factices).
> Deltas UTC ∥ Berlin (méthode Z1) : 468 + 157 fichiers ; rouges rejoués seuls : charge verts seuls ; vrais (t12, design.klassen) corrigés sans affaiblir.
> Branche locale pose2-local = ancien repère (peut être supprimée). Suite entière : en 4 quarts chez DOK.

> RÉSUMÉ (14.12, ~10:40Z) — candidate POSE 1 = **3f1f64620a** (z1/zwilling-fusion-1213, poussée), suite entière en 4 quarts chez DOK sur adf47bcb08.
> Contient : DOK 0b8693e6a6 (squash) + _garde + 55 m02 ; josan-katalog 0ab7d1d462 + correctif cee33ecd8e ; MA e404b39bb1 + e7bf6b4977 + correctif 3f1f64620a.
> Hotfix-anzeige 8d41935037 versé puis RETIRÉ (revert 157b6ff399, décision DOK) : deux bancs se contredisent. Migration neuve : 20261214100000 seule (+ inverse).
> Bancs ciblés 420 fichiers UTC ∥ Berlin verts après rejeu seul ; build vert (adresses factices, index-D44WoDXe.js) ; chaîne LAUF 4 « Rien à relancer ».
> Prochain : POSE 2 (hotfix + F e9f152ea4f, HF-TEXTE 64a6775a23 + e30c14c4ec, cockpit5 632df8b9c5, AUTO-KOMM 6ec78bfbd3) sur le sha de la POSE 1.

# FUSION — état au 14.12.2026 ~10:40Z (coordination DOK)

## Candidate POSE 1 = 3f1f64620a (sur dfa3a8d662, = prod)
| commit | contenu |
|---|---|
| 4f8773cc18 | squash DOK 0b8693e6a6 (projekte:dokumentation_1214, AUS) ; conflit unique vertretung-pglite (NACH : 100000 avant 110000) ; dokfix SANS le hunk ProjekteBereich (déjà 1202 lignes chez DOK) : projekt_doku_pruefen → projekt_doku_garde (corps identique au renommage près), banc ⑦ ; 55 écarts m02 « 20261214100000 » par `db-manifest-ausstehend.mjs --schreiben` (0 sans auteur) ; `db-manifest vergleich` : 0 écart |
| 43750dcf56 | merge hotfix-anzeige 8d41935037 — **retiré** par 157b6ff399 |
| ebb2007ab2 | merge josan-katalog 0ab7d1d462 (josan:katalog_ziel_1214, AUS) |
| 0b0745264c | chaîne LAUF 4 + fichenIndex + WORTLAUT |
| 3d73e905a0 / e96ae57f2e | merge MA e404b39bb1 (ma:mein_zwilling_sichtbar_1214, AUS) + chaîne + fichenIndex |
| b640b5c4ee | merge MA e7bf6b4977 seul (pas l'inventaire ad5c59ec00) + chaîne |
| cee33ecd8e | correctif katalog : faktenraum.js l.1280, `// …` avalait szenarioStellen → `/* … */` (j3-josan-voll, voll-handeln-1213) |
| 157b6ff399 | revert du merge hotfix : dark-inline-styles ① exige `style={{ background: "var(--flaeche-tief)" }}` au sicht-hinweis, le banc du hotfix l.65 l'interdit ; kaskade-leiste ⑦ 482 ≠ 475 |
| adf47bcb08 | chaîne + leser-anker-poser (ANKER-APP-A-POSER, ⑬) + WORTLAUT |
| 3f1f64620a | correctif MA : zwillingMa/ohneLohnwort.js → maWortfilter.js (porte3 zwilling-dauer-std : aucune source Zwilling nommée « lohn ») + chaîne |

## t6 (a)–(e)
(a) aucune projekt_doku_pruefen (migration, inverse, manifeste) ; (b) corps identique au renommage près (diff vide après sed) ;
(c) 55 m02, vergleich 0 ; (d) revoke public/anon/authenticated : table + aides fermées (an, json, garde, waechter, kein_truncate), public/anon sur les 3 RPC ;
(e) generalprobe, projektdoku ⑦, T12 etat-cible, vertretung-pglite, b-abwesenheit-vertretung : verts UTC et Berlin (bancs ciblés).

## Bancs ciblés (méthode Z1, TESTS-COMMENT-1214)
420 fichiers (importent/nomment un fichier changé, bancs 100000, gardes de migrations, m02/vergleich, T12, generalprobe, vertretung, chaîne lauf4, MA),
UTC ∥ Berlin, --maxWorkers=2, sur adf47bcb08 : UTC 6233 tests / 19 rouges, Berlin 6233 / 24 rouges ; rejoués SEULS (UTC et Berlin) :
liens, p007 navigateur, t18 ×2, projekt-format-t17, ln-versand navigateur = verts seuls (charge) ; zwilling-dauer-std = vrai rouge (MA) → corrigé 3f1f64620a ;
après correctif : 7 fichiers MA/zwilling 92/92 UTC et Berlin. Rouges sur dfa3a8d662 : aucun de ceux-ci.
Note : parcours-015 tl-*-schirm (vus dans la tranche 1 du banc complet arrêté) = garde d'environnement (ne tournent que sous scripts/profils-1111/lanceur-sur.sh).
Build : vert (adresses factices), dist/assets/index-D44WoDXe.js (le bundle de prod, construit avec les vraies adresses, peut porter un autre nom).

## Rappels
- Ne JAMAIS verser z1/farbe-*. Le squash 6b1059853b n'a jamais été poussé.
- Commits sans réécriture : DOK fait rejouer seulement les fichiers changés depuis adf47bcb08.

---- (état précédent, 14.12 06:40Z) ----

> RÉSUMÉ (5 lignes) — sha de la branche : celui de ce commit (code = dfa3a8d662, inchangé).
> Vérifié : dfa3a8d662 = HF-NAV versé, 2684/2684 UTC+Berlin, build vert, PORTE CONFORME.
> DOK non versé (tête finale non déclarée) ; correctif prêt : travail/FUSION/dokfix-sur-512d848162.patch (1618/1618 ciblés).
> Reste : squash de la tête finale DOK + patch, chaîne LAUF 4, fichenIndex, WORTLAUT, bancs UTC+Berlin, vérif t6 (a)–(e).
> Jamais z1/farbe-*. Le squash local 6b1059853b n'a jamais été poussé : ne pas le reprendre.

# FUSION — état au 14.12.2026, 06:40Z (passation à la coordination DOK)

Branche : z1/zwilling-fusion-1213. Dernière tête poussée et vérifiée : **dfa3a8d662**
(HF-NAV 1a6eaa4e19 versé ; 247 fichiers 2684/2684 UTC+Berlin ; build vert ; PORTE CONFORME).
Prod = 311fd3d800 + correctif n1 1c91c885fe (migration 20261214110000 posée staging+prod par Z1).

## DOK (Projekt-Dokumentation) — NON versé
- Ordre Z1 : verser la tête que DOK déclare finale (travail/DOK/ETAT.md sur dok/projektdoku-1214),
  en squash sous identité Z1, avec les 55 écarts m02 « 20261214100000 ». Au moment de l'arrêt : pas d'ETAT.md,
  tête dok/projektdoku-1214 = bcd1493a3e (migration et ProjekteBereich identiques à 512d848162).
- Un squash local de 512d848162 (6b1059853b, jamais poussé) a donné aux bancs complets 3 rouges, identiques UTC/Berlin :
  1. nachtrag-terrain-client ⑤ et 2. t51 app-faute-und-paritaet : « ProjekteBereich garde ses 1202 lignes » (DOK en ajoute 2) ;
  3. pose-generalprobe (c) : projekt_doku_lesen(text) non reconnue contrôlée (garde nommée _pruefen, le banc lit *_garde).
- Correctif prêt (accord Z1) : `travail/FUSION/dokfix-sur-512d848162.patch`, à appliquer APRÈS le squash DOK :
  - ProjekteBereich : import DOK replié en début de ligne 14, montage <ProjektDokumentation> en fin de ligne 785
    (insertions sur des lignes existantes, règle du banc ⑤ ; tranché par Z1) → 1202 lignes, eslint propre ;
  - migration 20261214100000 (non posée, corrigée en place) : projekt_doku_pruefen → projekt_doku_garde (corps identique) ;
    banc projektdoku-1214-pglite ⑦ : le nom dans la liste des aides fermées ;
  - manifest-abweichungen.json : entrées funktion:/koerper: renommées, plus aucune _pruefen ; vergleich 0.
  - Bancs ciblés (ProjekteBereich, generalprobe, nachtrag-terrain, t51, src/modules/projekte) : 1618/1618 verts.
- Reste à faire sur la tête finale : squash + patch, chaîne LAUF 4 (Berlin, 3 passes, `liens --plan --controle` = « Rien à relancer »),
  fichenIndex, WORTLAUT, bancs complets UTC + Berlin, build ; sha à la coordination ; t6 vérifie (a)–(e) de sa note du 06:02Z
  (aucune _pruefen, corps identique, m02, revoke public/anon/authenticated, generalprobe/⑦/m02/T12/vertretung verts).

## Rappels
- Ne JAMAIS verser z1/farbe-* (la propriétaire a refusé les couleurs ; ordre de 06:19Z annulé par Z1 à 06:24Z).
- Hotfix d'affichage z1/hotfix-anzeige-1214 : annoncé par Z1, à verser après DOK si la coordination le demande.
- Bancs v10.oeil-sol-propre-port-libre / v10.porte-phantome : à rejouer depuis le dépôt principal (vite sur 4173 meurt depuis un worktree).
