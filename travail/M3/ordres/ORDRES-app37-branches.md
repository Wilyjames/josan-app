# ORDRES-app37 — branches orphelines (hors prod ET hors 39) · M3.app37 · 14.11

Format : travail/M4/audit/CONSIGNE.md, section « branches orphelines ». LECTURE SEULE. Prod = origin/coord/train-ecrans-5 @86cba9abef. 39 = origin/a/train39b-1113 @e62014b12c.
Aucun nom, aucun montant, aucun secret.

## Méthode (preuve par le contenu)

- Une branche = les commits qui ne sont ni dans la prod ni dans le 39 (`git rev-list <tête> ^86cba9abef ^e62014b12c`, sans les merges).
- Une fonction = un commit qui touche du code d'app (src/, supabase/migrations, supabase/functions, public/), hors bancs.
- Les commits qui ne touchent que des bancs, des notes ou des outils comptent « PAS DE FONCTION ».
- Pour chaque fonction, on prend les lignes de code qu'elle AJOUTE (15 caractères ou plus, hors commentaires et imports), puis on les cherche à l'identique dans le même fichier :
  - EN PROD : au moins 90 % de ces lignes sont dans la prod @86cba9abef. Preuve = la première ligne trouvée, en fichier:ligne.
  - AU 39 : au moins 90 % sont dans la prod ou dans le 39. Preuve en fichier:ligne @e62014b12c.
  - PAS EN PROD : sinon. On donne le nombre de lignes absentes et les fichiers. La branche qui porte le travail est en titre de section.
- **Limite :** une fonction refaite AUTREMENT dans la prod (d'autres lignes) compte PAS EN PROD. C'est voulu : pas de preuve, donc PAS EN PROD.
- **Pas encore lues ici** (branches de bus et de coordination, plus de 10 000 commits de messages) : coord/bus, coord/bus-1111, m2/filtre-nav-1112.

## Comptes

87 branches lues · 1570 commits · EN PROD 88 · AU 39 46 · PAS EN PROD 570 · PAS DE FONCTION 866.

## Résumé par branche

| branche@tête | EN PROD | AU 39 | PAS EN PROD | sans fonction | ordres qui la citent |
|---|---|---|---|---|---|
| m3/t28-37-1113@c8d52e866e | 1 | 0 | 3 | 0 | 2kml |
| m3/t28-38-1113@13bacaf384 | 1 | 0 | 3 | 0 | 6ph6, u9v6, o52g |
| m3/t28-39-1114@96ccacf84f | 1 | 0 | 14 | 1 | o52g, srkr |
| m3/t31-37-1113@e091301889 | 1 | 0 | 4 | 0 | fcxp, 1d0u |
| m3/t31-39-1113@1a31f73280 | 1 | 0 | 6 | 1 | cotd, 1d0u, k26d |
| m3/t33-1112@96f8797043 | 1 | 0 | 0 | 2 | 0z6x, yxls, bgz5 |
| m3/t36-w1-37-1113@709dfbf88f | 0 | 0 | 4 | 7 | 1err, sxgf, rgh2 |
| m3/gf-profil-38-1113@dd8a57159c | 0 | 0 | 4 | 0 | 9raj, ux6q, ltgd |
| m3/gf-profil-38-l5-1113@5839139f7c | 0 | 0 | 10 | 1 | iw0y, zc7t, ltgd |
| m3/gf-profil-38-l6-1113-wip@980f30a712 | 0 | 0 | 12 | 1 | — |
| m3/d1-lohn-mineurs-39-1113@734d02c181 | 1 | 0 | 40 | 21 | ykn9, epi6, spx5 |
| m3/b5-entscheidung-39-1113@704907f1ed | 0 | 0 | 15 | 1 | d7hc, cvn6, qvyg |
| m3/t40-e5-39-1113@7600c78db4 | 0 | 2 | 5 | 8 | 5589, c0tq, yqrv |
| m3/paie-39-d13-1113@4a470c5e4e | 1 | 0 | 44 | 21 | a7by, 08v9, q8q9 |
| m3/paie-39-d15-1113@bff1f868d8 | 0 | 0 | 2 | 3 | p0x5, lyfp, t8ai |
| m3/paie-38-rouges-1113@5617f5c754 | 0 | 0 | 27 | 17 | ykn9, epi6, 73qt |
| m3/ln-ordre-w1-1112@bc4ce9fa4e | 2 | 0 | 0 | 0 | — |
| m3/ln-ordre-w2-1112@461291ca88 | 1 | 0 | 0 | 0 | — |
| m3/ln-ordre-w3-1112@3faa6d5c39 | 3 | 0 | 0 | 0 | — |
| m3/ln-ordre-w4-1112@61684f6d97 | 8 | 0 | 0 | 0 | — |
| m3/ln-ordre-w6-1112@2092874656 | 4 | 0 | 0 | 0 | — |
| m3/ln-ordre-w7-1112@18b35cd6d7 | 9 | 0 | 0 | 0 | — |
| m3/perf-w1-verlauf-1112@2331a52873 | 0 | 0 | 1 | 1 | — |
| m3/css-cibles-1111@b26f00f934 | 2 | 0 | 3 | 6 | xubh, w2x8, wxgl |
| m3/css-cibles-modules-1111@9cf262fa10 | 2 | 0 | 3 | 4 | nsv1, epps, w2x8 |
| m3/css-navfaden-1112@f14222bbc0 | 0 | 0 | 3 | 4 | 5434, q384, doi1 |
| m3/css-var-1112@36b3475d66 | 1 | 0 | 1 | 1 | — |
| m3/perf-team-rendu-1112@438012487e | 1 | 0 | 0 | 1 | opni |
| m3/sicht-38-ui-1113@b33a6a75e8 | 1 | 0 | 2 | 1 | — |
| coord/uebergabe@33333e3848 | 0 | 0 | 0 | 220 | q3dj, 7ydj |
| a/mig-1111@5893dce5b7 | 3 | 0 | 0 | 155 | igla, kcut, edfx |
| m4/r-paie-d14-39-1113@649e5ef7a2 | 1 | 0 | 58 | 30 | qork, hjo0, ofh0 |
| m3/d13-sim5-39-1114@c4bae9bcea | 1 | 0 | 43 | 21 | t6z1, a7by, pas2 |
| m3/paie-39-d13-1113-wip@c616a8733f | 1 | 0 | 41 | 21 | 7ibx, w1zs |
| m3/css-balayage-1111@307c3bc25b | 0 | 0 | 0 | 63 | 3uhr, wmga, qoq5 |
| m3/paie-rouges-38-1113@9a72ad28b3 | 0 | 0 | 26 | 17 | 2v13, levd, 9eln |
| m2/s-lohn04-paie-1113@60fd119355 | 0 | 0 | 25 | 14 | eit2, tgo9 |
| m1/ba-03-paie-1111@b1283eea7a | 0 | 0 | 24 | 13 | u6rp |
| m2/fix-verw-2-1111@bfbfabd15b | 0 | 11 | 10 | 9 | 5hsn, 644h |
| m3/audit-admin-1111@d51e569a54 | 0 | 0 | 0 | 27 | 6t08, ugty, yiy4 |
| m2/hotfix-team-css-1111@598069c11f | 2 | 0 | 2 | 22 | 5z4c, ylc1 |
| coord/lohn-ouverts@cfc21c8bb1 | 5 | 0 | 14 | 7 | 7tkb |
| m2/chef-profils-2-1111@595b8e2a80 | 0 | 0 | 0 | 22 | 2ahw, uecl, rlyx |
| m1/ba-22-d5-39-1113@a25007278a | 0 | 0 | 9 | 12 | j037 |
| m2/verwaltung-ad4-prorata-1111@825dde3edb | 0 | 11 | 3 | 3 | 4y7c |
| m1/ba-04-chantier-1111@0e9e7fe4dd | 0 | 0 | 10 | 6 | w2x8 |
| a/rev-chat-1111@5d57ec4b53 | 0 | 0 | 7 | 9 | 44su |
| m3/t36-w2-38-1113-wip@13a47f4fc1 | 0 | 0 | 5 | 10 | sxgf, rgh2 |
| m2/zero-verwaltung-av-1111@85772f5042 | 0 | 11 | 2 | 2 | 4sxc, bhtc, n1wg |
| coord/lohn-mineurs@14af4c53ce | 0 | 0 | 12 | 3 | qipd, tzbb, q1zn |
| a/mod-tutorial-1111@aa7ba1d191 | 0 | 10 | 0 | 5 | wlem, w3ks |
| m3/t36-w2-37-1113-wip@26cc4ec7c2 | 0 | 0 | 4 | 10 | icbv, r0ve, 96lp |
| m3/audit-ma-1111@a608311bd3 | 0 | 0 | 0 | 14 | xwn0, yiy4, 3ylb |
| m3/lohnein-t1-40-1114@6295d9404d | 0 | 0 | 12 | 1 | kinu, o449, ilfs |
| a/u-app3-t34t45-1112@343e98cd34 | 4 | 0 | 0 | 9 | degz, ybk7, 98tt |
| a/train39b-1113@536a7f2678 | 0 | 0 | 11 | 1 | kuot, t8ai, o449 |
| a/l-perf-1111@3fadf21efd | 1 | 0 | 3 | 8 | fkso, lxei, wwpk |
| m3/fix-verw-2-reste-39-1113@f2213a7a23 | 0 | 0 | 8 | 1 | 644h, k9s8, yzop |
| m1/ba-07-gf-1111@54d60e0245 | 1 | 0 | 3 | 4 | bhtc |
| m3/ln-ordre-w5-1112@a2d1512533 | 7 | 0 | 0 | 0 | — |
| m3/ln-ordre-w6-2-1112@e9de79d0e9 | 6 | 0 | 0 | 0 | — |
| a/d8-1114@0c43792ded | 0 | 0 | 5 | 1 | w3u6, u63u, ik7w |
| m1/ba-20-t48-v2-1113@5eb5aae7b2 | 0 | 1 | 2 | 2 | wjzq |
| a/u-app1-f-1111@806a725da7 | 1 | 0 | 2 | 2 | kb0a |
| m3/t46-1112@a56d1a588f | 1 | 0 | 1 | 2 | 0z6x, yxls, ckqk |
| m3/ln-ordre-w3-2-1112@aadf1f73f9 | 4 | 0 | 0 | 0 | — |
| m3/d15-rendu-39-1113@b8085ba7d7 | 0 | 0 | 1 | 3 | t2cj, r1zt, 30e4 |
| m2/s-koord-d3-39-1113@d1daac97e4 | 0 | 0 | 3 | 1 | 1qpl |
| m1/ba-13-t06-37-1113@94e6a0b13a | 2 | 0 | 0 | 2 | ohoj |
| m4/r-paie-ld7-39-1113@11e86fb780 | 0 | 0 | 1 | 2 | ofh0 |
| m3/t31-t32-reste-38-1113@133a11abf9 | 1 | 0 | 2 | 0 | fcxp |
| m3/ln-ordre-w1-2-1112@c6bf3ec98b | 3 | 0 | 0 | 0 | — |
| m2/fix-plansperre-client-2-1111@b7cd07dc23 | 0 | 0 | 2 | 1 | w6iu |
| m1/ba-ordres-1111@b4d51820ec | 0 | 0 | 0 | 3 | 0vnu |
| m3/r2-purge-38-1113@e29b453286 | 0 | 0 | 2 | 0 | d6zw, s3qh, kuot |
| m3/ln-ordre-w2-2-1112@0e10269cac | 2 | 0 | 0 | 0 | — |
| m3/design-stamm5-39-1113@568eb9e620 | 0 | 0 | 1 | 1 | 6gyk, 034v |
| m2/lohn-entscheide-1111@f430fb0cae | 0 | 0 | 2 | 0 | hjo0 |
| m2/design-stamm5-refus-1112@743ee530fd | 0 | 0 | 1 | 1 | eoo2, 6gyk |
| m1/ba-01-edge-version-1112@4344852522 | 0 | 0 | 1 | 1 | u6rp |
| a/perf-plan-2-verlauf-1111@78bc3693bc | 0 | 0 | 1 | 1 | k6j3 |
| a/chef-uniques-magold-1111@7bbb5a99e1 | 0 | 0 | 1 | 1 | 7ebz |
| m3/wip-b5-kuerzung-1113@3e4916fc11 | 0 | 0 | 1 | 0 | ktg1, 71t8 |
| m3/t50-38-voie-i-1113@6e517939a5 | 0 | 0 | 1 | 0 | 58gp |
| m3/t45-37-1113@e7ad8b75dc | 0 | 0 | 1 | 0 | 2ewz, 4ele |
| m3/css-ma-1111@ff23b4da2d | 0 | 0 | 0 | 1 | 7ifm, n1aa, qloh |
| m2/fix-nach-versand-client-1111@6578e2aa0a | 0 | 0 | 1 | 0 | w6iu |

## Les 19 ordres sans réponse ni accusé (inbox M3*)

| source (id) | date | qui | ce qui était demandé | EN PROD / PAS EN PROD | preuve |
|---|---|---|---|---|---|
| …jj1m, …zimw, …kk7s, …9i0l | 12.11 07:51Z | coordinateur (M3), signal du propriétaire | passation à M2 des 4 fenêtres d'audit (audit-ma, -dispo, -gf, -admin) : branche poussée + point d'arrêt | PAS DE FONCTION (passation) | branches m3/audit-ma-1111, m3/audit-admin-1111 poussées (outils d'audit seulement : pilote-modale*.mjs, liste-modales*.json) ; aucune ligne d'app |
| …mes6 | 12.11 22:01Z | coordinateur (M2.preuves-36) | donner une commande qui tire M3_MID pour rejouer les preuves sticky-peinture et ma-remesure | PAS EN PROD (preuve jamais rejouée) | les lots W9 @67a8f1ccff et W11 @af5d7aff74 eux-mêmes sont EN PROD (ancêtres de 86cba9abef) ; les 2 preuves navigateur restent ROUGES, faute de commande : jamais écrit |
| …i8do | 13.11 03:02Z | coordinateur (M2) | étendre le jeton verlaufTabelle.js l.162-166 à M3.vitesse | EN PROD | m3/vitesse-w1-37-1112@0cf27a05be ancêtre de 86cba9abef |
| …0tjc | 13.11 04:55Z | coordinateur (M2.nav37) | poser sur le bus les listes navigateur de W9-37 @67a8f1ccff et W11-37 @af5d7aff74 | EN PROD (les lots) | 67a8f1ccff et af5d7aff74 ancêtres de 86cba9abef ; les listes elles-mêmes : jamais écrites sur le bus |
| …iq2w | 13.11 09:44Z | coordinateur (M1.liaison-m3) | M3.team37 déclare ses tentatives sortantes (contrôle p033) | PAS DE FONCTION (contrôle) | SUIVI-LIAISON : « 09:50-09:57Z déclarations reçues (27gg, 483y) » : fait hors de cette boîte |
| …pj0j | 13.11 10:05Z | coordinateur (M1.liaison-m3) | STOP gp-03 pour qmpost37 (déjà jouée par ba-12) et archivage | PAS DE FONCTION (arrêt) | qmpost37 archivée 09:01Z d'après SUIVI-PROD-M3 |
| …2s7w | 13.11 12:36Z | nav (M2.nav37) | RENDU nav T35 @3767d5a0e4 : 64/65 | EN PROD | m3/t35-37-1113@3767d5a0e4 ancêtre de 86cba9abef |
| …sqqc | 13.11 12:42Z | nav (M2.nav37) | RENDU nav T39 @58f7132906 : 63/64 | EN PROD | m3/t39-37-1113@58f7132906 ancêtre de 86cba9abef |
| …rg4m | 13.11 15:30Z | nav (M2.nav37) | RENDU nav W3 @70f74bacff : 254/255 | EN PROD | m3/w3-team-37-1113@70f74bacff ancêtre de 86cba9abef |
| …fxyg | 13.11 15:45Z | nav (M2.nav37) | RENDU nav L08 ma-l-03 @459b486029 : 40/41 | EN PROD | m3/ma-l-03-37-1113@459b486029 ancêtre de 86cba9abef |
| …w8n4 | 14.11 04:42Z | coordinateur (M4) | OUBLIS : 27 fusions propres + 210 à juger, tri par M5 et M3 | PAS DE FONCTION (ordre d'audit) | remplacé par le STOP …gk4f (05:09Z), puis par l'audit par les ordres …9nnf (05:13Z) : ce fichier en est la réponse |
| …y4hg | 14.11 04:43Z | coordinateur (M4), cite le propriétaire | 11 absents du 38 → 39 avec porteurs (M5 nomme 7 fenêtres) | NON PROUVÉ | la liste des 11 n'est pas dans le message lu ; à croiser avec le tableau de M5 |
| …46di | 14.11 04:51Z | coordinateur (M4), propriétaire | 462 branches absentes de la prod et du 39 → dissection par fonction | PAS DE FONCTION (ordre d'audit) | arrêté par le STOP TOTAL …gk4f (05:09Z) |
| …9ijy | 14.11 05:08Z | coordinateur (M4), propriétaire | MAXIMUM D'AGENTS sur l'audit | PAS DE FONCTION (ordre d'audit) | ce fichier ; agents d'appoint arrêtés par la limite d'usage |
| …gk4f | 14.11 05:09Z | propriétaire via M4 | STOP TOTAL : plus de dissection, pousser l'état | PAS DE FONCTION | D13 et D15 rendus sur branche 04:59–05:20Z, LIBRE 05:20Z |
| …9nnf | 14.11 05:13Z | propriétaire via M4 | plusieurs agents sur l'audit par les ORDRES | PAS DE FONCTION (ordre d'audit) | ORDRES-app37.md (1er rendu 05:26Z) et ce fichier |


## Détail par branche

### m3/t28-37-1113@c8d52e866e

Ordres qui la citent (derniers) : 2kml. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 72aa9b7d48 T28 (reste) : Statistik (8 états vides de KostenTab, ZuordnungTab, Rentabilität, Defizit) et GfCockpit:181 (une source de l'argent tombée = « nicht gemessen ») | PAS EN PROD | 19/19 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfCockpit.jsx, src/modules/statistik/components/StatistikBereich.jsx |
| 89f3207a25 T28 (reste) : GfCockpit lit la panne par useQuelleGefallen (src/modules/gemeinsam/quelleGefallen.js) au lieu d'importer leseFehlerHook — la carte echtzeitKarte | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/gemeinsam/quelleGefallen.js, src/modules/koordination/components/GfCockpit.jsx |
| 03598822a5 T28 (reste) : App.jsx, 25 états vides à source sûre portent schalterQuelle (plan:week:*, state:antraege/ln/finanzen/qualis/showroom/dispomsgs) — remplacement se | PAS EN PROD | 25/25 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| c8d52e866e T28 (reste) : 16835 et 17494 restent <Empty> nus (épingles k3-fin-telefon ① et S34) — 23 états vides à source ; banc ajusté au lot | EN PROD | src/legacy/App.jsx:16835 @86cba9abef (2/2 lignes ajoutées présentes) |

### m3/t28-38-1113@13bacaf384

Ordres qui la citent (derniers) : 6ph6, u9v6, o52g. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 72aa9b7d48 T28 (reste) : Statistik (8 états vides de KostenTab, ZuordnungTab, Rentabilität, Defizit) et GfCockpit:181 (une source de l'argent tombée = « nicht gemessen ») | PAS EN PROD | 19/19 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfCockpit.jsx, src/modules/statistik/components/StatistikBereich.jsx |
| 89f3207a25 T28 (reste) : GfCockpit lit la panne par useQuelleGefallen (src/modules/gemeinsam/quelleGefallen.js) au lieu d'importer leseFehlerHook — la carte echtzeitKarte | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/gemeinsam/quelleGefallen.js, src/modules/koordination/components/GfCockpit.jsx |
| 03598822a5 T28 (reste) : App.jsx, 25 états vides à source sûre portent schalterQuelle (plan:week:*, state:antraege/ln/finanzen/qualis/showroom/dispomsgs) — remplacement se | PAS EN PROD | 25/25 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| c8d52e866e T28 (reste) : 16835 et 17494 restent <Empty> nus (épingles k3-fin-telefon ① et S34) — 23 états vides à source ; banc ajusté au lot | EN PROD | src/legacy/App.jsx:16835 @86cba9abef (2/2 lignes ajoutées présentes) |

### m3/t28-39-1114@96ccacf84f

Ordres qui la citent (derniers) : o52g, srkr. Commits hors prod et hors 39 : 16. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 72aa9b7d48 T28 (reste) : Statistik (8 états vides de KostenTab, ZuordnungTab, Rentabilität, Defizit) et GfCockpit:181 (une source de l'argent tombée = « nicht gemessen ») | PAS EN PROD | 19/19 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfCockpit.jsx, src/modules/statistik/components/StatistikBereich.jsx |
| 89f3207a25 T28 (reste) : GfCockpit lit la panne par useQuelleGefallen (src/modules/gemeinsam/quelleGefallen.js) au lieu d'importer leseFehlerHook — la carte echtzeitKarte | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/gemeinsam/quelleGefallen.js, src/modules/koordination/components/GfCockpit.jsx |
| 03598822a5 T28 (reste) : App.jsx, 25 états vides à source sûre portent schalterQuelle (plan:week:*, state:antraege/ln/finanzen/qualis/showroom/dispomsgs) — remplacement se | PAS EN PROD | 25/25 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| c8d52e866e T28 (reste) : 16835 et 17494 restent <Empty> nus (épingles k3-fin-telefon ① et S34) — 23 états vides à source ; banc ajusté au lot | EN PROD | src/legacy/App.jsx:16835 @86cba9abef (2/2 lignes ajoutées présentes) |
| 3459bf2f30 gf38 L1-L2 : Kontrolle je Abteilung (logique pure, Ampel, décisions par Abteilung, tuiles QM/Unterkunft/Koordination) — non monté, interrupteur gf:profil_v2 AUS | PAS EN PROD | 57/57 lignes absentes de la prod et du 39, dans src/modules/koordination/gfKontrolle.js |
| 3bc8e25b69 gf38 L2-L4 : Aufgabenblick + Kontrolle je Abteilung (GfCockpit : kachelDaten + 2 case sous gf:profil_v2 AUS, jeton M1 …e98w), fiche docs/schalter/gf-profil-v2.m | PAS EN PROD | 87/87 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/gfKontrolle.js |
| fac4b88736 gf38 L5 (WIP, 7 bancs d'inventaire rouges — décision demandée) : state:gfleitlinien + schreiben.leitlinien [master, chefin] (migration 20261113432570, numéro A. | PAS EN PROD | 133/133 lignes absentes de la prod et du 39, dans src/lib/roles.js, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/components/GfLeitlinien.jsx, src/modules/koordination/gfKontrolle.js… |
| b14f48c429 gf38 L5 : leitlinien après le commentaire R3.5.1 de dossier (retouche M1) ; 4 inventaires de domaines + leitlinien 58→59 avec raison (OUI M1 …z2sf) ; sim5 prouv | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/roles.js |
| 1c3dd1e60b gf38 L1-L4 : rouges de la passe 4 bis — classes ancre sans style retirées (data-anker reste), lignes épinglées de GfCockpit remises (lv-lose), ANKER-APP-A-POSER | PAS EN PROD | 4/5 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| 1959180d31 gf38 L5 : rouges de la passe 4 bis — JosanWahl au lieu du select natif, motif du bouton désactivé, clé dans ZUSATZ_BACKUP_KEYS (démo et sauvegarde), libellé gf_ | PAS EN PROD | 18/19 lignes absentes de la prod et du 39, dans src/lib/backup.js, src/lib/echtzeitKarte.js, src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx… |
| e9965d7a5f gf38 L5 : migration 20261113432620 — ligne app_state_lese_rest ('state:gfleitlinien','*') pour AUS-06 (numéro A.mig …da2a, décision ba-24 …v29v) ; banc RLS ⑦ so | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432620_gf38_leitlinien_lese_rest.sql |
| dd8a57159c gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln n'ont pas de style (relecture visuelle, M3 17:10Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| f9eca0b9f5 gf38 L5 : GfLeitlinien — champs en .inp (plus d'aspect natif), marges 16 px, champ Schwelle 64 px, priorité en lecture enveloppée (pas de texte nu) — relecture | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfLeitlinien.jsx |
| 5839139f7c gf38 L5 : backup.js — state:gfleitlinien repliée sur la ligne existante de state:dokumentation_regeln (relecture M2.s-lib37 …sg6j : 0 ligne en plus, 2306 lignes | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |
| 31ba7fbe59 anciens 39 · A3 : au téléphone, le Bereich ouvert est ramené dans le cadre de la rangée (ModulBereiche, comme .ln-reiter) ; banc a3-bereich-aktiv-im-rahmen roug | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/gemeinsam/ModulBereiche.jsx |

### m3/t31-37-1113@e091301889

Ordres qui la citent (derniers) : fcxp, 1d0u. Commits hors prod et hors 39 : 5. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 6853ede4cd T31 (modules et composants) : 12 fenêtres .modal avec rôle dialog, nom, focus à l'ouverture et Tab piégé (aide sans hook src/lib/dialogFokus.js) ; 8 boutons « × | PAS EN PROD | 41/41 lignes absentes de la prod et du 39, dans src/components/Bestaetigen.jsx, src/components/GlobalSearch.jsx, src/components/MaSearch.jsx, src/lib/dialogFokus.js… |
| afd83cc0ce T31 (App.jsx, jeton M1 …medl) : 6 fenêtres .modal avec dialogA11y (rôle dialog, nom, focus, Tab piégé) ; 4 boutons m-x « Schließen » et 4 boutons edp-del « Entf | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| e0ce7c18c4 T31 : remarques de relecture s-lib37 (…wsx3) — ① dialogTab ignore un Tab déjà prévenu (fenêtres imbriquées) ; ② pas de contour :focus-visible sur la boîte focal | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/lib/dialogFokus.js |
| 18409895a9 T31 : MaPlan (fenêtres LN-Upload et Problem melden, 2 ×) remis à l'état prod — le wagon MaPlan du 37 réécrit ce bloc (conflit merge-tree) ; à refaire après sa p | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| e091301889 T31 : les 2 boutons edp-del épinglés (delP, del(i)) gardent leur source d'avant — rouges neufs agenten-11-09-rezepte ⑫, konf2-S75 ④, konf2-S21 ③ (rendu nav37 …7 | EN PROD | src/legacy/App.jsx:10945 @86cba9abef (2/2 lignes ajoutées présentes) |

### m3/t31-39-1113@1a31f73280

Ordres qui la citent (derniers) : cotd, 1d0u, k26d. Commits hors prod et hors 39 : 8. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 6853ede4cd T31 (modules et composants) : 12 fenêtres .modal avec rôle dialog, nom, focus à l'ouverture et Tab piégé (aide sans hook src/lib/dialogFokus.js) ; 8 boutons « × | PAS EN PROD | 41/41 lignes absentes de la prod et du 39, dans src/components/Bestaetigen.jsx, src/components/GlobalSearch.jsx, src/components/MaSearch.jsx, src/lib/dialogFokus.js… |
| afd83cc0ce T31 (App.jsx, jeton M1 …medl) : 6 fenêtres .modal avec dialogA11y (rôle dialog, nom, focus, Tab piégé) ; 4 boutons m-x « Schließen » et 4 boutons edp-del « Entf | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| e0ce7c18c4 T31 : remarques de relecture s-lib37 (…wsx3) — ① dialogTab ignore un Tab déjà prévenu (fenêtres imbriquées) ; ② pas de contour :focus-visible sur la boîte focal | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/lib/dialogFokus.js |
| 18409895a9 T31 : MaPlan (fenêtres LN-Upload et Problem melden, 2 ×) remis à l'état prod — le wagon MaPlan du 37 réécrit ce bloc (conflit merge-tree) ; à refaire après sa p | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| e091301889 T31 : les 2 boutons edp-del épinglés (delP, del(i)) gardent leur source d'avant — rouges neufs agenten-11-09-rezepte ⑫, konf2-S75 ④, konf2-S21 ③ (rendu nav37 …7 | EN PROD | src/legacy/App.jsx:10945 @86cba9abef (2/2 lignes ajoutées présentes) |
| 07c4e581ac T31 sur 39 : MaPlan.jsx (revenu au train 37) — 2 fenêtres reçoivent dialogA11y et leurs boutons × un aria-label ; lignes remplacées, 789 = 789 | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/ma/MaPlan.jsx |
| 37debf804a T31 part App.jsx (jeton 39 n°12, chef-37 …uqfy) : 9 lignes REMPLACÉES (import dialogA11y ; 4 fenêtres .modal avec dialogA11y : Import-Vorschau, Ersatzkette, Sch | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |

### m3/t33-1112@96f8797043

Ordres qui la citent (derniers) : 0z6x, yxls, bgz5. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 2.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| fca2ec4386 T33 : un chapitre par grand domaine pour les quinze profils du bureau (module, aucune ligne de src/lib touchée) | EN PROD | src/modules/tutorial/kapitel/beruf-betrieb.js:16 @86cba9abef (623/668 lignes ajoutées présentes) |

### m3/t36-w1-37-1113@709dfbf88f

Ordres qui la citent (derniers) : 1err, sxgf, rgh2. Commits hors prod et hors 39 : 11. Sans fonction (bancs, notes, outils) : 7.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3fcdbc5d37 T36 W1 (train 37, jeton M1 05:30Z) : SpeicherView sort d'App.jsx vers src/modules/dateien/SpeicherView.jsx, corps octet pour octet (E1) ; App.jsx l.14839 = impo | PAS EN PROD | 104/104 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/modules/dateien/SpeicherView.jsx |
| 2130512f81 T36 W1 : variante B (décision M3 06:19Z) — App.jsx l.14840 réexporte aussi lnFreigabeDateien, qualisMitDatei, wirdVomCacheGeleert (imports que seul le module li | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| 0ea37941b9 T36 W1 · AUDIT3 A3-app-T6-03 : « Alle empfangenen Uploads löschen » ne perd plus rien en silence — aide pure src/modules/dateien/speicherAlle.js (arrêt au 1er é | PAS EN PROD | 18/18 lignes absentes de la prod et du 39, dans src/modules/dateien/SpeicherView.jsx, src/modules/dateien/speicherAlle.js |
| 4e96bd5640 T36 W1 → train 38 : 2 corrections de l'union avec le 37 (cause des 6 rouges de chef-37 …2q0c, trouvée …gbxy) — App.jsx l.14840 n'exporte plus Empty (MaPlan l'ex | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |

### m3/gf-profil-38-1113@dd8a57159c

Ordres qui la citent (derniers) : 9raj, ux6q, ltgd. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3459bf2f30 gf38 L1-L2 : Kontrolle je Abteilung (logique pure, Ampel, décisions par Abteilung, tuiles QM/Unterkunft/Koordination) — non monté, interrupteur gf:profil_v2 AUS | PAS EN PROD | 57/57 lignes absentes de la prod et du 39, dans src/modules/koordination/gfKontrolle.js |
| 3bc8e25b69 gf38 L2-L4 : Aufgabenblick + Kontrolle je Abteilung (GfCockpit : kachelDaten + 2 case sous gf:profil_v2 AUS, jeton M1 …e98w), fiche docs/schalter/gf-profil-v2.m | PAS EN PROD | 87/87 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/gfKontrolle.js |
| 1c3dd1e60b gf38 L1-L4 : rouges de la passe 4 bis — classes ancre sans style retirées (data-anker reste), lignes épinglées de GfCockpit remises (lv-lose), ANKER-APP-A-POSER | PAS EN PROD | 4/5 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| dd8a57159c gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln n'ont pas de style (relecture visuelle, M3 17:10Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx |

### m3/gf-profil-38-l5-1113@5839139f7c

Ordres qui la citent (derniers) : iw0y, zc7t, ltgd. Commits hors prod et hors 39 : 11. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3459bf2f30 gf38 L1-L2 : Kontrolle je Abteilung (logique pure, Ampel, décisions par Abteilung, tuiles QM/Unterkunft/Koordination) — non monté, interrupteur gf:profil_v2 AUS | PAS EN PROD | 57/57 lignes absentes de la prod et du 39, dans src/modules/koordination/gfKontrolle.js |
| 3bc8e25b69 gf38 L2-L4 : Aufgabenblick + Kontrolle je Abteilung (GfCockpit : kachelDaten + 2 case sous gf:profil_v2 AUS, jeton M1 …e98w), fiche docs/schalter/gf-profil-v2.m | PAS EN PROD | 87/87 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/gfKontrolle.js |
| fac4b88736 gf38 L5 (WIP, 7 bancs d'inventaire rouges — décision demandée) : state:gfleitlinien + schreiben.leitlinien [master, chefin] (migration 20261113432570, numéro A. | PAS EN PROD | 133/133 lignes absentes de la prod et du 39, dans src/lib/roles.js, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/components/GfLeitlinien.jsx, src/modules/koordination/gfKontrolle.js… |
| b14f48c429 gf38 L5 : leitlinien après le commentaire R3.5.1 de dossier (retouche M1) ; 4 inventaires de domaines + leitlinien 58→59 avec raison (OUI M1 …z2sf) ; sim5 prouv | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/roles.js |
| 1c3dd1e60b gf38 L1-L4 : rouges de la passe 4 bis — classes ancre sans style retirées (data-anker reste), lignes épinglées de GfCockpit remises (lv-lose), ANKER-APP-A-POSER | PAS EN PROD | 4/5 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| 1959180d31 gf38 L5 : rouges de la passe 4 bis — JosanWahl au lieu du select natif, motif du bouton désactivé, clé dans ZUSATZ_BACKUP_KEYS (démo et sauvegarde), libellé gf_ | PAS EN PROD | 18/19 lignes absentes de la prod et du 39, dans src/lib/backup.js, src/lib/echtzeitKarte.js, src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx… |
| e9965d7a5f gf38 L5 : migration 20261113432620 — ligne app_state_lese_rest ('state:gfleitlinien','*') pour AUS-06 (numéro A.mig …da2a, décision ba-24 …v29v) ; banc RLS ⑦ so | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432620_gf38_leitlinien_lese_rest.sql |
| dd8a57159c gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln n'ont pas de style (relecture visuelle, M3 17:10Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| f9eca0b9f5 gf38 L5 : GfLeitlinien — champs en .inp (plus d'aspect natif), marges 16 px, champ Schwelle 64 px, priorité en lecture enveloppée (pas de texte nu) — relecture | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfLeitlinien.jsx |
| 5839139f7c gf38 L5 : backup.js — state:gfleitlinien repliée sur la ligne existante de state:dokumentation_regeln (relecture M2.s-lib37 …sg6j : 0 ligne en plus, 2306 lignes | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |

### m3/gf-profil-38-l6-1113-wip@980f30a712

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 13. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3459bf2f30 gf38 L1-L2 : Kontrolle je Abteilung (logique pure, Ampel, décisions par Abteilung, tuiles QM/Unterkunft/Koordination) — non monté, interrupteur gf:profil_v2 AUS | PAS EN PROD | 57/57 lignes absentes de la prod et du 39, dans src/modules/koordination/gfKontrolle.js |
| 3bc8e25b69 gf38 L2-L4 : Aufgabenblick + Kontrolle je Abteilung (GfCockpit : kachelDaten + 2 case sous gf:profil_v2 AUS, jeton M1 …e98w), fiche docs/schalter/gf-profil-v2.m | PAS EN PROD | 87/87 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/gfKontrolle.js |
| fac4b88736 gf38 L5 (WIP, 7 bancs d'inventaire rouges — décision demandée) : state:gfleitlinien + schreiben.leitlinien [master, chefin] (migration 20261113432570, numéro A. | PAS EN PROD | 133/133 lignes absentes de la prod et du 39, dans src/lib/roles.js, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/components/GfLeitlinien.jsx, src/modules/koordination/gfKontrolle.js… |
| b14f48c429 gf38 L5 : leitlinien après le commentaire R3.5.1 de dossier (retouche M1) ; 4 inventaires de domaines + leitlinien 58→59 avec raison (OUI M1 …z2sf) ; sim5 prouv | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/roles.js |
| 1c3dd1e60b gf38 L1-L4 : rouges de la passe 4 bis — classes ancre sans style retirées (data-anker reste), lignes épinglées de GfCockpit remises (lv-lose), ANKER-APP-A-POSER | PAS EN PROD | 4/5 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| 1959180d31 gf38 L5 : rouges de la passe 4 bis — JosanWahl au lieu du select natif, motif du bouton désactivé, clé dans ZUSATZ_BACKUP_KEYS (démo et sauvegarde), libellé gf_ | PAS EN PROD | 18/19 lignes absentes de la prod et du 39, dans src/lib/backup.js, src/lib/echtzeitKarte.js, src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx… |
| 0246ec7c80 gf38 L6 (LOCAL, pas poussé avant le jeton App.jsx) : menu GF sous gf:profil_v2 — gfNav/gfNavAlle, App.jsx 8 lignes remplacées, roles.js allow chefin +3 et atter | PAS EN PROD | 27/27 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/lib/roles.js, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx… |
| e9965d7a5f gf38 L5 : migration 20261113432620 — ligne app_state_lese_rest ('state:gfleitlinien','*') pour AUS-06 (numéro A.mig …da2a, décision ba-24 …v29v) ; banc RLS ⑦ so | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432620_gf38_leitlinien_lese_rest.sql |
| 6d1e438dc0 gf38 L6 (LOCAL) : relecture visuelle à la main — les 3 écrans GF dans .kf-lt.ko-schirm (sans lui, .kf-item/.gf-kacheln n'ont pas de style), champs Leitlinien en | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/components/GfLeitlinien.jsx |
| dd8a57159c gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln n'ont pas de style (relecture visuelle, M3 17:10Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| f9eca0b9f5 gf38 L5 : GfLeitlinien — champs en .inp (plus d'aspect natif), marges 16 px, champ Schwelle 64 px, priorité en lecture enveloppée (pas de texte nu) — relecture | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfLeitlinien.jsx |
| 5839139f7c gf38 L5 : backup.js — state:gfleitlinien repliée sur la ligne existante de state:dokumentation_regeln (relecture M2.s-lib37 …sg6j : 0 ligne en plus, 2306 lignes | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |

### m3/d1-lohn-mineurs-39-1113@734d02c181

Ordres qui la citent (derniers) : ykn9, epi6, spx5. Commits hors prod et hors 39 : 62. Sans fonction (bancs, notes, outils) : 21.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |
| 2f6b7096de Paie 4 bis · interaktion.repository-methodes (rouge neuf contre da87c48200) : tankbelegDateiWiederherstellen ouvre sa ligne (l.1109), son commentaire AB-122 pas | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/ln/managementRepository.js |
| 9a0852cf4b paie 3 : casser la boucle d'imports mindestGrund -> ... -> azkAuszahlungRegel -> stammdatenRueckleser | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js |
| bd3a6261a7 d1 reprise : Wartezeit EFZG pour le Krank du chantier ; m1 Urlaub au prorata § 5 BUrlG — sous lohn:wartezeit_krank_baustelle et lohn:urlaub_anteilig (AUS) | PAS EN PROD | 48/48 lignes absentes de la prod et du 39, dans src/lib/lohnMineurs.js, src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/verwaltung/components/VerwaltungBereich.jsx… |
| c6da15174b d1 reprise : lohn-mineurs : m2 fiche Büro sans contrat sur la clé vollzeit_168 ; m3/m12 Fixgehalt — les jours NON payés se retirent | PAS EN PROD | 30/31 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| 350e14e6b0 d1 reprise : m6 ÜZ par jour (moteur, Lohn-Monat, Nachweis, Statistik) ; m11 deux Grundlohn, deux lignes — sous lohn:uez_je_tag et lohn:grundlohn_je_satz (AUS) | PAS EN PROD | 37/37 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/modules/lohn/grundlohnVersionen.js, src/modules/lohn/logic.js… |
| c5f4c58e38 d1 reprise : lohn-mineurs : vertragVerlauf des contrats changés avant le correctif, reconstruit du journal vertragsart_geaendert | PAS EN PROD | 42/42 lignes absentes de la prod et du 39, dans src/modules/lohn/vertragVerlaufNachtrag.js |
| 3b0f8e0b16 d1 reprise : lohn-mineurs : PDF Büro et Verlauf-PDF joués (pdfjs) sur les cas du lot | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisPdf.js |
| bf82ccef5a d1 reprise : Wortlaut n°560 ; m8 cloches de paie au seul profil Lohn (+ master) | PAS EN PROD | 9/10 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| 74cbcf02c6 d1 reprise : lohn-mineurs : mineurs C.rel-lohn — M5 garde week-end (banc), S2 nuit au jour de début (banc témoin), S3 chevauchement signalé au Prüfassistent | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/lohn/pruefassistent.js |
| e18bec6ef7 d1 reprise : lohn-mineurs : C.aud-lohn n°1 — Stundenzettel au taux explicite par fonction : une ligne Grundlohn par taux (écran + PDF) ; e2b : 4e réécriture adm | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx, src/modules/lohn/grundlohnVersionen.js |
| cb364f89b3 d1 reprise : C.aud-lohn n°5 Feiertag dans un Unbezahlt retiré du Fixgehalt ; n°4 BueroTab détaille les jours retirés | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/components/BueroTab.jsx |
| 7da826cd07 d1 : chaque correctif du lot éteint derrière sa clé lohn:… (AUS) ; bancs du lot sous AN ; banc d1-aus-identique (empreinte de la base) | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| cf67b03fd1 d1 : m1 (Urlaub au prorata, lohn:urlaub_anteilig) SORTI du wagon — refus écrit du propriétaire du 11.11 23:20Z (verdict chef-39 0xy0) | EN PROD | src/lib/vertrag.js:60 @86cba9abef (8/8 lignes ajoutées présentes) |
| 90a32d79ac d1 : rouges du 4 bis réglés — buero.js imports sur la ligne existante (sim5 l.810), libellé vertragsverlauf_nachgetragen (k1676), témoin k3-17 sur la branche AU | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verlauf/aktionen.js |
| ac9e6d0595 d1 : src/lib replié (relecture s-lib37 sj45) — code neuf en fin de fichier (lohn.js mitUezTagesVorlauf, vertrag.js krankInWartezeit), gardes collées sur des lig | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/lib/vertrag.js |
| 7d875b0ce8 D1 : src/lib reste pur — lohnMineurs.js lit la carte par ./schalterKarte.js, plus jamais par backendFlag (M4 03:33Z pt 3) | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/lib/schalterKarte.js |

### m3/b5-entscheidung-39-1113@704907f1ed

Ordres qui la citent (derniers) : d7hc, cvn6, qvyg. Commits hors prod et hors 39 : 16. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3459bf2f30 gf38 L1-L2 : Kontrolle je Abteilung (logique pure, Ampel, décisions par Abteilung, tuiles QM/Unterkunft/Koordination) — non monté, interrupteur gf:profil_v2 AUS | PAS EN PROD | 57/57 lignes absentes de la prod et du 39, dans src/modules/koordination/gfKontrolle.js |
| 3bc8e25b69 gf38 L2-L4 : Aufgabenblick + Kontrolle je Abteilung (GfCockpit : kachelDaten + 2 case sous gf:profil_v2 AUS, jeton M1 …e98w), fiche docs/schalter/gf-profil-v2.m | PAS EN PROD | 87/87 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/gfKontrolle.js |
| fac4b88736 gf38 L5 (WIP, 7 bancs d'inventaire rouges — décision demandée) : state:gfleitlinien + schreiben.leitlinien [master, chefin] (migration 20261113432570, numéro A. | PAS EN PROD | 133/133 lignes absentes de la prod et du 39, dans src/lib/roles.js, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/components/GfLeitlinien.jsx, src/modules/koordination/gfKontrolle.js… |
| b14f48c429 gf38 L5 : leitlinien après le commentaire R3.5.1 de dossier (retouche M1) ; 4 inventaires de domaines + leitlinien 58→59 avec raison (OUI M1 …z2sf) ; sim5 prouv | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/roles.js |
| 1c3dd1e60b gf38 L1-L4 : rouges de la passe 4 bis — classes ancre sans style retirées (data-anker reste), lignes épinglées de GfCockpit remises (lv-lose), ANKER-APP-A-POSER | PAS EN PROD | 4/5 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| 1959180d31 gf38 L5 : rouges de la passe 4 bis — JosanWahl au lieu du select natif, motif du bouton désactivé, clé dans ZUSATZ_BACKUP_KEYS (démo et sauvegarde), libellé gf_ | PAS EN PROD | 18/19 lignes absentes de la prod et du 39, dans src/lib/backup.js, src/lib/echtzeitKarte.js, src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx… |
| e9965d7a5f gf38 L5 : migration 20261113432620 — ligne app_state_lese_rest ('state:gfleitlinien','*') pour AUS-06 (numéro A.mig …da2a, décision ba-24 …v29v) ; banc RLS ⑦ so | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432620_gf38_leitlinien_lese_rest.sql |
| dd8a57159c gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln n'ont pas de style (relecture visuelle, M3 17:10Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| f9eca0b9f5 gf38 L5 : GfLeitlinien — champs en .inp (plus d'aspect natif), marges 16 px, champ Schwelle 64 px, priorité en lecture enveloppée (pas de texte nu) — relecture | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfLeitlinien.jsx |
| 5839139f7c gf38 L5 : backup.js — state:gfleitlinien repliée sur la ligne existante de state:dokumentation_regeln (relecture M2.s-lib37 …sg6j : 0 ligne en plus, 2306 lignes | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |
| fbbcb2d95d B5 étape 1 : le Lohnmanager décide de la réduction du droit à l'Urlaub — proposition, décision tracée, reprise (clé lohn:urlaub_kuerzung_entscheidung AUS) ; mig | PAS EN PROD | 174/174 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AbwesenheitHinweise.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/UrlaubKuerzungEntscheidung.jsx, src/modules/lohn/urlaubKuerzung.js… |
| 8ed5d81af9 B5 : 433060 v2 — droit au rôle lohn + administrator seulement (M4 n3qj) ; garde : l'upsert relit la ligne existante (A.mig 1y07 ①) ; sonde réalignée (②) ; bancs | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans supabase/migrations/20261113433060_b5_urlaubkuerzung_entscheidung.sql |
| efb4cd207c B5 4 bis : la clé neuve state:urlaubkuerzung inscrite aux registres hors src/lib | PAS EN PROD | 11/11 lignes absentes de la prod et du 39, dans src/modules/lohn/components/UrlaubKuerzungEntscheidung.jsx, src/modules/lohn/urlaubKuerzungRepository.js |
| b5c8ad03a7 B5 4 bis : state:urlaubkuerzung dans la sauvegarde — src/lib/backup.js l.320, clé collée sur la ligne existante (jeton M4 dw7a, OUI s-lib37 t5i8) ; echtzeitKart | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |
| 31ba7fbe59 anciens 39 · A3 : au téléphone, le Bereich ouvert est ramené dans le cadre de la rangée (ModulBereiche, comme .ln-reiter) ; banc a3-bereich-aktiv-im-rahmen roug | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/gemeinsam/ModulBereiche.jsx |

### m3/t40-e5-39-1113@7600c78db4

Ordres qui la citent (derniers) : 5589, c0tq, yqrv. Commits hors prod et hors 39 : 15. Sans fonction (bancs, notes, outils) : 8.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 636cf0d06f T40 #6 étape 1 : schaetzLauf (colle de VerbrauchAlarm/useVerbrauchsWochen jouable hors React, aucune règle recopiée) + banc d'égalité écran = serveur (vrai comp | AU 39 | src/modules/kraftstoff/schaetzLauf.js:28 @e62014b12c (29/29 lignes présentes) |
| bcb862beca T40 #6 étape 2 : schaetzQuellen — chaque source par la porte de l'écran/de l'app (planung, stammdaten, leitstand, verbrauchRegeln, fahrzeuge, distanz, unterkunf | AU 39 | src/modules/kraftstoff/schaetzQuellen.js:26 @e62014b12c (22/22 lignes présentes) |
| 1658051bde T40 e5 : patch v2 rejoué sur la tête du 38 (revert de 429842c723) + 2 rouges corrigés + edge ks-schaetz-waechter (porte AUS) | PAS EN PROD | 64/64 lignes absentes de la prod et du 39, dans src/lib/akteurKarte.js, src/lib/arbzgSchreiben.js, src/lib/geo.js, src/lib/geoNaehe.js… |
| b14877a412 T40 e5 : edge — unterkunft et distanz/matrix branchables (kvQuelle.js, même décision kv/porte que l'app) ; banc d'égalité PGlite 9/9 contre les vrais repositori | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans supabase/functions/ks-schaetz-waechter/kvQuelle.js |
| cf4b0a033a T40 e5 : normaliseurs extraits en modules purs (OUI M4 …zv0x) + les 8 sources de l'edge + banc d'égalité avec l'écran (PGlite) | PAS EN PROD | 104/104 lignes absentes de la prod et du 39, dans src/modules/fuhrpark/fuhrparkRein.js, src/modules/kraftstoff/fuelreqRein.js, src/modules/kraftstoff/repository.js, src/modules/kraftstoff/schaetzNahe.js… |
| 5680d21185 T40 e5 : kraftstoff/repository.js — norm et ALS_LISTE gardent un nom local qui délègue à fuelreqRein.js, et la ligne 120 garde son « }; » en tête : le relevé LA | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/kraftstoff/repository.js |
| 7600c78db4 T40 e5 : ohnePauseSchicht.js l.2 — l'import schalterAn vient de ./schalterKarte.js (JETON M4 04:30Z, même ligne, même nom) ; hotfix-lohn-ohne-pause 720 AN / 660 | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans supabase/functions/ks-schaetz-waechter/index.ts, supabase/functions/ks-schaetz-waechter/kern.js |

### m3/paie-39-d13-1113@4a470c5e4e

Ordres qui la citent (derniers) : a7by, 08v9, q8q9. Commits hors prod et hors 39 : 66. Sans fonction (bancs, notes, outils) : 21.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 38ee7bc655 m2 zéro lohn-lib : le refus Büro « 07:00–07:00 » nomme sa cause ; Fronleichnam 2026 prouvé par la liste réglable | PAS EN PROD | 6/7 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroPlausi.js |
| f430fb0cae m2 lohn-entscheide : décisions Lohn du propriétaire (A–G), chacune derrière son interrupteur AUS | PAS EN PROD | 79/80 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js… |
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |
| 2f6b7096de Paie 4 bis · interaktion.repository-methodes (rouge neuf contre da87c48200) : tankbelegDateiWiederherstellen ouvre sa ligne (l.1109), son commentaire AB-122 pas | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/ln/managementRepository.js |
| 9a0852cf4b paie 3 : casser la boucle d'imports mindestGrund -> ... -> azkAuszahlungRegel -> stammdatenRueckleser | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js |
| bd3a6261a7 d1 reprise : Wartezeit EFZG pour le Krank du chantier ; m1 Urlaub au prorata § 5 BUrlG — sous lohn:wartezeit_krank_baustelle et lohn:urlaub_anteilig (AUS) | PAS EN PROD | 48/48 lignes absentes de la prod et du 39, dans src/lib/lohnMineurs.js, src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/verwaltung/components/VerwaltungBereich.jsx… |
| c6da15174b d1 reprise : lohn-mineurs : m2 fiche Büro sans contrat sur la clé vollzeit_168 ; m3/m12 Fixgehalt — les jours NON payés se retirent | PAS EN PROD | 30/31 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| 350e14e6b0 d1 reprise : m6 ÜZ par jour (moteur, Lohn-Monat, Nachweis, Statistik) ; m11 deux Grundlohn, deux lignes — sous lohn:uez_je_tag et lohn:grundlohn_je_satz (AUS) | PAS EN PROD | 37/37 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/modules/lohn/grundlohnVersionen.js, src/modules/lohn/logic.js… |
| c5f4c58e38 d1 reprise : lohn-mineurs : vertragVerlauf des contrats changés avant le correctif, reconstruit du journal vertragsart_geaendert | PAS EN PROD | 42/42 lignes absentes de la prod et du 39, dans src/modules/lohn/vertragVerlaufNachtrag.js |
| 3b0f8e0b16 d1 reprise : lohn-mineurs : PDF Büro et Verlauf-PDF joués (pdfjs) sur les cas du lot | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisPdf.js |
| bf82ccef5a d1 reprise : Wortlaut n°560 ; m8 cloches de paie au seul profil Lohn (+ master) | PAS EN PROD | 9/10 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| 74cbcf02c6 d1 reprise : lohn-mineurs : mineurs C.rel-lohn — M5 garde week-end (banc), S2 nuit au jour de début (banc témoin), S3 chevauchement signalé au Prüfassistent | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/lohn/pruefassistent.js |
| e18bec6ef7 d1 reprise : lohn-mineurs : C.aud-lohn n°1 — Stundenzettel au taux explicite par fonction : une ligne Grundlohn par taux (écran + PDF) ; e2b : 4e réécriture adm | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx, src/modules/lohn/grundlohnVersionen.js |
| cb364f89b3 d1 reprise : C.aud-lohn n°5 Feiertag dans un Unbezahlt retiré du Fixgehalt ; n°4 BueroTab détaille les jours retirés | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/components/BueroTab.jsx |
| 7da826cd07 d1 : chaque correctif du lot éteint derrière sa clé lohn:… (AUS) ; bancs du lot sous AN ; banc d1-aus-identique (empreinte de la base) | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| cf67b03fd1 d1 : m1 (Urlaub au prorata, lohn:urlaub_anteilig) SORTI du wagon — refus écrit du propriétaire du 11.11 23:20Z (verdict chef-39 0xy0) | EN PROD | src/lib/vertrag.js:60 @86cba9abef (8/8 lignes ajoutées présentes) |
| 90a32d79ac d1 : rouges du 4 bis réglés — buero.js imports sur la ligne existante (sim5 l.810), libellé vertragsverlauf_nachgetragen (k1676), témoin k3-17 sur la branche AU | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verlauf/aktionen.js |
| ac9e6d0595 d1 : src/lib replié (relecture s-lib37 sj45) — code neuf en fin de fichier (lohn.js mitUezTagesVorlauf, vertrag.js krankInWartezeit), gardes collées sur des lig | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/lib/vertrag.js |
| ed3ba7797d D13 : src/lib replié (s-lib37 …9fro) — insertions au milieu collées sur les lignes existantes ou déplacées en fin de fichier (lnAbgleich, lnOptimierung, lohn) ; | PAS EN PROD | 8/16 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js |
| c4bae9bcea D13 sim5 : les deux gardes beginn_ende de buero.js collées sur la ligne d'avant (lignes remplacées, aucune insertion) — l'appel verlaufListe revient à la ligne | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| e29e1484b9 D13 : buero.js — les 2 lignes (G) collées sur les lignes existantes ; verlaufListe("lohn") revient à la l.810 (chef-39 …xy7d, sim5-verlauf-spanne-appelants:154) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |

### m3/paie-39-d15-1113@bff1f868d8

Ordres qui la citent (derniers) : p0x5, lyfp, t8ai. Commits hors prod et hors 39 : 5. Sans fonction (bancs, notes, outils) : 3.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 88a4769295 D15 rendu nav37b : onglet actif des droits = classe « on » du .seg (la pastille suit le contenu) ; intro « Einzelne Personen » à 0.9em comme les textes voisins | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/rechte/RechteJeKonto.jsx, src/modules/rechte/RechteMatrix.jsx |
| f807352b23 D15 rendu nav37b : intro « Einzelne Personen » avec la classe sec-sub des textes voisins (1 ligne remplacée) | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/rechte/RechteJeKonto.jsx |

### m3/paie-38-rouges-1113@5617f5c754

Ordres qui la citent (derniers) : ykn9, epi6, 73qt. Commits hors prod et hors 39 : 44. Sans fonction (bancs, notes, outils) : 17.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |
| 2f6b7096de Paie 4 bis · interaktion.repository-methodes (rouge neuf contre da87c48200) : tankbelegDateiWiederherstellen ouvre sa ligne (l.1109), son commentaire AB-122 pas | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/ln/managementRepository.js |
| 9a0852cf4b paie 3 : casser la boucle d'imports mindestGrund -> ... -> azkAuszahlungRegel -> stammdatenRueckleser | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js |

### m3/ln-ordre-w1-1112@bc4ce9fa4e

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 461291ca88 LN-ORDRE W2 sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr) au lieu de cinq Bereiche ; entrée sur « Nach Tag » ; « Vorbereite | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (52/53 lignes ajoutées présentes) |
| bc4ce9fa4e LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |

### m3/ln-ordre-w2-1112@461291ca88

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 1. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 461291ca88 LN-ORDRE W2 sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr) au lieu de cinq Bereiche ; entrée sur « Nach Tag » ; « Vorbereite | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (52/53 lignes ajoutées présentes) |

### m3/ln-ordre-w3-1112@3faa6d5c39

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 461291ca88 LN-ORDRE W2 sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr) au lieu de cinq Bereiche ; entrée sur « Nach Tag » ; « Vorbereite | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (52/53 lignes ajoutées présentes) |
| bc4ce9fa4e LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |
| 3faa6d5c39 LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach — ouvre la ligne complète du dossier (ses gestes, mêmes d | EN PROD | src/modules/ln/components/LnEingangTafel.jsx:30 @86cba9abef (14/14 lignes ajoutées présentes) |

### m3/ln-ordre-w4-1112@61684f6d97

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 8. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 52be23d0c5 LN-ORDRE W2 (refusion sur phase 2 LN @361c6f4f88) sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr), entrée « Nach Tag », « Vor | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (48/49 lignes ajoutées présentes) |
| 0e10269cac LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SYNC 19:14Z …87cw) ; commit à part | EN PROD | src/styles/lnModul.js:30 @86cba9abef (4/4 lignes ajoutées présentes) |
| c6bf3ec98b LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |
| aadf1f73f9 LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach — ouvre la ligne complète du dossier (ses gestes, mêmes d | EN PROD | src/modules/ln/components/LnEingangTafel.jsx:30 @86cba9abef (14/14 lignes ajoutées présentes) |
| 55f6ffcf59 LN-ORDRE W6 (EN ATTENTE : zone réservée M2 + jeton src/styles sur les wagons dessous) sous AN ln:ordre_entscheid_ln : Annehmen/Korrektur/Archivieren du LN-Postf | EN PROD | src/modules/ln/lnOrdre.js:78 @86cba9abef (11/12 lignes ajoutées présentes) |
| 8d0ff47a55 LN-ORDRE W5 sous AN ln:ordre_unterschrift : un seul verbe « Zur Unterschrift senden » pour les deux boutons qui libèrent (LN-Postfach, Dokument-Schirm) ; état « | EN PROD | src/modules/dateien/components/DokumentAnsicht.jsx:1104 @86cba9abef (9/9 lignes ajoutées présentes) |
| 914b648efe LN-ORDRE W4a sous AN ln:ordre_profil : sur les cartes Nach Tag / Ohne LN, un bouton dont la porte refuserait le profil n'est plus offert (porte ln : décider, ra | EN PROD | src/modules/ln/components/LnManagementView.jsx:212 @86cba9abef (26/26 lignes ajoutées présentes) |
| e9de79d0e9 ln-ordre W6: l'ecran lit aussi "ein" (meme cle que la porte serveur umlauf-natur 2); fiche | EN PROD | src/modules/ln/lnOrdre.js:86 @86cba9abef (1/1 lignes ajoutées présentes) |

### m3/ln-ordre-w6-1112@2092874656

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 461291ca88 LN-ORDRE W2 sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr) au lieu de cinq Bereiche ; entrée sur « Nach Tag » ; « Vorbereite | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (52/53 lignes ajoutées présentes) |
| bc4ce9fa4e LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |
| 3faa6d5c39 LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach — ouvre la ligne complète du dossier (ses gestes, mêmes d | EN PROD | src/modules/ln/components/LnEingangTafel.jsx:30 @86cba9abef (14/14 lignes ajoutées présentes) |
| 2092874656 LN-ORDRE W6 (EN ATTENTE : zone réservée M2 + jeton src/styles sur les wagons dessous) sous AN ln:ordre_entscheid_ln : Annehmen/Korrektur/Archivieren du LN-Postf | EN PROD | src/modules/ln/lnOrdre.js:78 @86cba9abef (11/12 lignes ajoutées présentes) |

### m3/ln-ordre-w7-1112@18b35cd6d7

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 9. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 52be23d0c5 LN-ORDRE W2 (refusion sur phase 2 LN @361c6f4f88) sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr), entrée « Nach Tag », « Vor | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (48/49 lignes ajoutées présentes) |
| 0e10269cac LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SYNC 19:14Z …87cw) ; commit à part | EN PROD | src/styles/lnModul.js:30 @86cba9abef (4/4 lignes ajoutées présentes) |
| c6bf3ec98b LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |
| aadf1f73f9 LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach — ouvre la ligne complète du dossier (ses gestes, mêmes d | EN PROD | src/modules/ln/components/LnEingangTafel.jsx:30 @86cba9abef (14/14 lignes ajoutées présentes) |
| 55f6ffcf59 LN-ORDRE W6 (EN ATTENTE : zone réservée M2 + jeton src/styles sur les wagons dessous) sous AN ln:ordre_entscheid_ln : Annehmen/Korrektur/Archivieren du LN-Postf | EN PROD | src/modules/ln/lnOrdre.js:78 @86cba9abef (11/12 lignes ajoutées présentes) |
| 8d0ff47a55 LN-ORDRE W5 sous AN ln:ordre_unterschrift : un seul verbe « Zur Unterschrift senden » pour les deux boutons qui libèrent (LN-Postfach, Dokument-Schirm) ; état « | EN PROD | src/modules/dateien/components/DokumentAnsicht.jsx:1104 @86cba9abef (9/9 lignes ajoutées présentes) |
| 914b648efe LN-ORDRE W4a sous AN ln:ordre_profil : sur les cartes Nach Tag / Ohne LN, un bouton dont la porte refuserait le profil n'est plus offert (porte ln : décider, ra | EN PROD | src/modules/ln/components/LnManagementView.jsx:212 @86cba9abef (26/26 lignes ajoutées présentes) |
| ef3b714d64 LN-ORDRE W7 v1 sous AN ln:ordre_css : feuille du module src/modules/ln/ln-ordre.css (hors src/styles), chaque règle bornée à .ln-mgmt[data-ln-css="an"] — action | EN PROD | src/modules/ln/components/LnManagementView.jsx:1155 @86cba9abef (59/59 lignes ajoutées présentes) |
| e9de79d0e9 ln-ordre W6: l'ecran lit aussi "ein" (meme cle que la porte serveur umlauf-natur 2); fiche | EN PROD | src/modules/ln/lnOrdre.js:86 @86cba9abef (1/1 lignes ajoutées présentes) |

### m3/perf-w1-verlauf-1112@2331a52873

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 08c6845194 W1 perf : une seule lecture du Verlauf à l'ouverture du Wochenplan — porte verlauf_seite_brut (431200, verlauf_seite intacte) + PATCH A.chef-lib verlaufTabelle. | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans supabase/migrations/20261112431200_m3_verlauf_seite_brut.sql |

### m3/css-cibles-1111@b26f00f934

Ordres qui la citent (derniers) : xubh, w2x8, wxgl. Commits hors prod et hors 39 : 11. Sans fonction (bancs, notes, outils) : 6.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 07f2bdbd09 css-cibles W5 ①② · coquille : zone de toucher ≥ 44 px (::after) pour menu, pied et tête, taille visible inchangée | PAS EN PROD | 9/28 lignes absentes de la prod et du 39, dans src/modules/navigation/zielZonen.css |
| 5a47eaadd8 css-cibles W5 ①② · zones aussi pour le menu groupé, les outils .mbt de la tête et la semaine ‹ KW › | EN PROD | src/modules/navigation/zielZonen.css:2 @86cba9abef (5/5 lignes ajoutées présentes) |
| a90b83eedf css-cibles W5 ③ · audit : ⓘ du registre NK, zone de toucher 44 px (12×13 rate 8/8 → 0/8) | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/audit/components/nkInfoZiel.css |
| f1164315ce css-cibles W5 ③ · koordination : ⓘ d'Entscheidungsfeld, zone de toucher 44 px (12×13 rate 8/8 → 0/8) | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/koordination/components/entscheidungsfeldZiel.css |
| baaba2552e css-cibles W5 ①② · zone posée par inset min(0,(100%−44)/2) : ne grandit que sous 44 px, n'empiète jamais sur une voisine collée (vert aussi avec le lot :has de | EN PROD | src/modules/navigation/zielZonen.css:6 @86cba9abef (10/10 lignes ajoutées présentes) |

### m3/css-cibles-modules-1111@9cf262fa10

Ordres qui la citent (derniers) : nsv1, epps, w2x8. Commits hors prod et hors 39 : 9. Sans fonction (bancs, notes, outils) : 4.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| da162cd2a5 css-cibles W5b · smart : « Tagesplan öffnen » (.sx-link 32 px) zone de toucher 44 px | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/smart/components/lageZiele.css |
| 1572fa97f7 css-cibles W5b · assistent (tactile) : puces/gestes/Ja-Nein 34 → 44 px, onglet « Heute » zone 44 px | PAS EN PROD | 17/17 lignes absentes de la prod et du 39, dans src/modules/assistent/components/assistentZiele.css |
| c7e99dd046 css-cibles W5b · statistik (tactile) : période Tag/Woche… zone 44 px, ‹ › 21 → 44 px (feuille via DatevEinstellungen) | EN PROD | src/modules/statistik/components/statistikZiele.css:2 @86cba9abef (15/15 lignes ajoutées présentes) |
| 431063614e css-cibles W5b · stammdaten (tactile) : « Excel », summary des lacunes, × des lignes : zones 44 px | EN PROD | src/modules/stammdaten/stammZiele.css:2 @86cba9abef (15/15 lignes ajoutées présentes) |
| c2b2776891 css-cibles W5b · fuhrpark (tactile) : sélecteur des Fahrten (.seg2.wide 26–28 px) zone 44 px | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/fuhrpark/components/fuhrparkZiele.css |

### m3/css-navfaden-1112@f14222bbc0

Ordres qui la citent (derniers) : 5434, q384, doi1. Commits hors prod et hors 39 : 7. Sans fonction (bancs, notes, outils) : 4.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| b279cb0cd8 W8-navfaden : banc navigateur + feuille de module (cible >= 24 px a la souris) | PAS EN PROD | 47/47 lignes absentes de la prod et du 39, dans src/modules/navigation/navFadenCibles.css |
| 43ea972712 W8-navfaden : garde anti-vert-vide (marqueur --w8-navfaden) + infraction declaree | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/navigation/navFadenCibles.css |
| e26a99dc5f W8-navfaden : banc renomme -browser, marqueur de verite, et la 4e classe que personne ne mesurait | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/navigation/navFadenCibles.css |

### m3/css-var-1112@36b3475d66

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| daec238807 w12-var : 5 remplacements dans styles.js (21440 lignes inchangees), aucun ajout de variable | PAS EN PROD | 1/5 lignes absentes de la prod et du 39, dans src/styles.js |
| 36b3475d66 w12-var suite (M2.fautes-app pour M3, ordre de M2) : verbunden.css.txt suit styles.js — var(--line-soft) → var(--linie-weich) ×3 (l.45, 76, 91), la source ne re | EN PROD | src/modules/smart/verbunden.css.txt:45 @86cba9abef (3/3 lignes ajoutées présentes) |

### m3/perf-team-rendu-1112@438012487e

Ordres qui la citent (derniers) : opni. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 4c4062e064 perf-team-rendu (W3) : au montage de Team, la remesure forcée (scrollLeft ×5 + resize) sort du commit d'ouverture vers l'image suivante ; banc rouge sans / vert | EN PROD | src/modules/dispoteam/komm/KommVollbild.jsx:50 @86cba9abef (15/15 lignes ajoutées présentes) |

### m3/sicht-38-ui-1113@b33a6a75e8

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 07e9b202e8 T31 reste : interrupteur ui:barrierefrei (AUS = {} partout) — aide gemeinsam/barrierefrei.js (bezug : étiquette ↔ champ ; klickZeile : ligne au clavier) ; 19 ét | PAS EN PROD | 56/56 lignes absentes de la prod et du 39, dans src/modules/antraege/components/SonstigeAntraegeBereich.jsx, src/modules/fuhrpark/components/FuhrparkBereich.jsx, src/modules/gemeinsam/barrierefrei.js, src/modules/kraftstoff/components/KraftstoffAnfrage.jsx… |
| 9f65592ed8 T31 reste (MaPlan, wagon monté) : les 2 fenêtres du MA-Plan et leurs « × » sous ui:barrierefrei (fenster/schliessen ; src/lib/dialogFokus.js repris à l'identiqu | PAS EN PROD | 31/45 lignes absentes de la prod et du 39, dans src/lib/dialogFokus.js, src/modules/fuhrpark/suche/FuhrparkSuche.jsx, src/modules/gemeinsam/barrierefrei.js, src/modules/ma/MaPlan.jsx |
| 671f854bd3 T31 reste : MaPlan remis à l'état base — t36/e1-maplan-gleicher-text épingle la fonction octet pour octet (rouge neuf évité, épingle intacte) ; fenster/schliess | EN PROD | src/modules/ma/MaPlan.jsx:762 @86cba9abef (14/14 lignes ajoutées présentes) |

### coord/uebergabe@33333e3848

Ordres qui la citent (derniers) : q3dj, 7ydj. Commits hors prod et hors 39 : 220. Sans fonction (bancs, notes, outils) : 220.


### a/mig-1111@5893dce5b7

Ordres qui la citent (derniers) : igla, kcut, edfx. Commits hors prod et hors 39 : 158. Sans fonction (bancs, notes, outils) : 155.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 680f5e092c A.mig : §11.28 — 424110, correctif de 424100 (pre-request exécutable par anon), prouvé sur Postgres 16 réel en séquence PostgREST | EN PROD | supabase/migrations/20261111424110_m2_droits_konto_vor_anfrage_anon.sql:34 @86cba9abef (24/24 lignes ajoutées présentes) |
| 8f28524dd4 A.mig : §11.29 — hotfix-0611 ④ : cause (exception du jour passé), migration 20261111430000 derrière schicht:nach_versand_streng (AUS), banc 7/7, appel réel PG16 | EN PROD | supabase/migrations/20261111430000_schicht_nach_versand_auch_vergangen.sql:42 @86cba9abef (32/32 lignes ajoutées présentes) |
| 386f6c60d0 A.mig : 20261111423230 — remet le corps de 423220 (chat_ungelesen_tabellen, « <> »), écrasé par la pose de 423210 au 32b ; md5 prouvé PG16 | EN PROD | supabase/migrations/20261111423230_s_komm_ungelesen_paritaet_wieder.sql:12 @86cba9abef (18/18 lignes ajoutées présentes) |

### m4/r-paie-d14-39-1113@649e5ef7a2

Ordres qui la citent (derniers) : qork, hjo0, ofh0. Commits hors prod et hors 39 : 89. Sans fonction (bancs, notes, outils) : 30.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 38ee7bc655 m2 zéro lohn-lib : le refus Büro « 07:00–07:00 » nomme sa cause ; Fronleichnam 2026 prouvé par la liste réglable | PAS EN PROD | 6/7 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroPlausi.js |
| f430fb0cae m2 lohn-entscheide : décisions Lohn du propriétaire (A–G), chacune derrière son interrupteur AUS | PAS EN PROD | 79/80 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js… |
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |
| 2f6b7096de Paie 4 bis · interaktion.repository-methodes (rouge neuf contre da87c48200) : tankbelegDateiWiederherstellen ouvre sa ligne (l.1109), son commentaire AB-122 pas | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/ln/managementRepository.js |
| 9a0852cf4b paie 3 : casser la boucle d'imports mindestGrund -> ... -> azkAuszahlungRegel -> stammdatenRueckleser | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js |
| bd3a6261a7 d1 reprise : Wartezeit EFZG pour le Krank du chantier ; m1 Urlaub au prorata § 5 BUrlG — sous lohn:wartezeit_krank_baustelle et lohn:urlaub_anteilig (AUS) | PAS EN PROD | 48/48 lignes absentes de la prod et du 39, dans src/lib/lohnMineurs.js, src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/verwaltung/components/VerwaltungBereich.jsx… |
| c6da15174b d1 reprise : lohn-mineurs : m2 fiche Büro sans contrat sur la clé vollzeit_168 ; m3/m12 Fixgehalt — les jours NON payés se retirent | PAS EN PROD | 30/31 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| 350e14e6b0 d1 reprise : m6 ÜZ par jour (moteur, Lohn-Monat, Nachweis, Statistik) ; m11 deux Grundlohn, deux lignes — sous lohn:uez_je_tag et lohn:grundlohn_je_satz (AUS) | PAS EN PROD | 37/37 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/modules/lohn/grundlohnVersionen.js, src/modules/lohn/logic.js… |
| c5f4c58e38 d1 reprise : lohn-mineurs : vertragVerlauf des contrats changés avant le correctif, reconstruit du journal vertragsart_geaendert | PAS EN PROD | 42/42 lignes absentes de la prod et du 39, dans src/modules/lohn/vertragVerlaufNachtrag.js |
| 3b0f8e0b16 d1 reprise : lohn-mineurs : PDF Büro et Verlauf-PDF joués (pdfjs) sur les cas du lot | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisPdf.js |
| bf82ccef5a d1 reprise : Wortlaut n°560 ; m8 cloches de paie au seul profil Lohn (+ master) | PAS EN PROD | 9/10 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| 74cbcf02c6 d1 reprise : lohn-mineurs : mineurs C.rel-lohn — M5 garde week-end (banc), S2 nuit au jour de début (banc témoin), S3 chevauchement signalé au Prüfassistent | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/lohn/pruefassistent.js |
| e18bec6ef7 d1 reprise : lohn-mineurs : C.aud-lohn n°1 — Stundenzettel au taux explicite par fonction : une ligne Grundlohn par taux (écran + PDF) ; e2b : 4e réécriture adm | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx, src/modules/lohn/grundlohnVersionen.js |
| cb364f89b3 d1 reprise : C.aud-lohn n°5 Feiertag dans un Unbezahlt retiré du Fixgehalt ; n°4 BueroTab détaille les jours retirés | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/components/BueroTab.jsx |
| 1b8da3d3fe audit-1111 L01 : lnwStunden passe le sd entier à zuschlaegeFuer (Stichtage pauseZuschlagAb/lnAbgleichAb) — banc l01 rouge → vert | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/lnw.js |
| 2890ca9b79 audit-1111 L02 : netMinutes 00:00–24:00 = 0 derrière l'interrupteur AUS lohn:netminutes_24h_null (fiche docs/schalter) — banc l02 rouge → vert, AUS = paie d'ava | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/lib/lohn.js |
| 4f0d8dcad6 audit-1111 L03 : bruttoMinuten et pauseMinuten acceptent « 24:00 » = 1440 comme la paie (LN seul, aucun chiffre de paie) — banc l03 rouge → vert | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/lib/lnw.js, src/lib/lnwMaterial.js |
| 36c000e41e audit-1111 L20 : vertragWechsel rétroactif écrit vertragAm(ma, bis) derrière l'interrupteur AUS lohn:vertragwechsel_rueckwirkend (fiche docs/schalter) — banc l2 | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/lib/vertrag.js |
| f10b8149e8 audit-1111 lot 2 ⑦ : minutenSeitBasisRoh à l'heure de Berlin quel que soit le fuseau, derrière l'interrupteur AUS lohn:minuten_seit_basis_berlin (fiche docs/sch | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/lib/dates.js |
| 14061a46aa audit-1111 lot 2 ⑦ (suite) : gelebteMinuten à l'heure murale de Berlin derrière le même interrupteur AUS — banc 07b, UTC EIN NZ 8 → 8,5 (rouge → vert), AUS = pa | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/lib/lohn.js |
| 7319f29317 audit-1111 ⑩ (terrain ba-07 F8) : la Rentabilität arrondit chaque ligne Lohn comme la paie (geldLinie) — banc p10 GF = paie 226,81 + VMA 8,00 à part, rouge → ve | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/statistik/logic.js |
| fb6163a6d7 audit-1111 ⑩ : la Rentabilität dit « inkl. VMA » quand son Lohn inclut le VMA versé (lohnVmaCt, fin de ligne) — banc p10 (+2) | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/statistik/components/StatistikBereich.jsx, src/modules/statistik/logic.js |
| e66f086b40 audit-1111 ⑩ : CSV de la Rentabilität — colonne « davon VMA » en dernière position, seulement quand un VMA est versé (sans VMA : fichier inchangé à l'octet) — b | PAS EN PROD | 11/11 lignes absentes de la prod et du 39, dans src/modules/statistik/logic.js |
| 06b7467516 D14 reprise : dates.js — conflit ⑦ réglé (une seule pose du nullpunkt, interrupteur ⑦ avant D3 datum_streng) | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/dates.js |
| 7da826cd07 d1 : chaque correctif du lot éteint derrière sa clé lohn:… (AUS) ; bancs du lot sous AN ; banc d1-aus-identique (empreinte de la base) | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| a80bd902ec D14 : L01, L03 et ⑩ sous clés AUS (lohn:lnw_zuschlaege_wie_paie, lohn:lnw_bis_2400, lohn:rentabilitaet_wie_paie) + fiches ; s59 rendu à sa valeur d'origine (AUS | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/lib/lnw.js, src/lib/lnwMaterial.js, src/lib/lohn.js, src/modules/statistik/logic.js |
| cf67b03fd1 d1 : m1 (Urlaub au prorata, lohn:urlaub_anteilig) SORTI du wagon — refus écrit du propriétaire du 11.11 23:20Z (verdict chef-39 0xy0) | EN PROD | src/lib/vertrag.js:60 @86cba9abef (8/8 lignes ajoutées présentes) |
| 56cecccb6d D14 L20 : plus d'import backendFlag → vertrag.js (cycle : VERTRAG_WERKSTUDENT_MIT_ZULAGEN lu avant sa déclaration, Vertragsart vide {} ajoutée, szenario200.05 1 | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/vertrag.js |
| 9216be83ea D14 dates.js : repli 0 ligne de M2.s-lib37 (garde ⑦ collé en tête de la ligne if (DATUM_STRENG), déclarations collées au bout de la dernière }, commentaire dans | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/dates.js |
| 90a32d79ac d1 : rouges du 4 bis réglés — buero.js imports sur la ligne existante (sim5 l.810), libellé vertragsverlauf_nachgetragen (k1676), témoin k3-17 sur la branche AU | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verlauf/aktionen.js |
| cf964ac1cd D14 lohn.js : 31 lignes en plus ramenées à 0 (1501 = 1501, tête paiea39) ; lohn.js lit backendFlag.schalterAn par import, backendFlag n'importe plus lohn.js (le | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/lohn.js |
| ac9e6d0595 d1 : src/lib replié (relecture s-lib37 sj45) — code neuf en fin de fichier (lohn.js mitUezTagesVorlauf, vertrag.js krankInWartezeit), gardes collées sur des lig | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/lib/vertrag.js |
| ed3ba7797d D13 : src/lib replié (s-lib37 …9fro) — insertions au milieu collées sur les lignes existantes ou déplacées en fin de fichier (lnAbgleich, lnOptimierung, lohn) ; | PAS EN PROD | 8/16 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js |
| c4bae9bcea D13 sim5 : les deux gardes beginn_ende de buero.js collées sur la ligne d'avant (lignes remplacées, aucune insertion) — l'appel verlaufListe revient à la ligne | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| e29e1484b9 D13 : buero.js — les 2 lignes (G) collées sur les lignes existantes ; verlaufListe("lohn") revient à la l.810 (chef-39 …xy7d, sim5-verlauf-spanne-appelants:154) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |

### m3/d13-sim5-39-1114@c4bae9bcea

Ordres qui la citent (derniers) : t6z1, a7by, pas2. Commits hors prod et hors 39 : 65. Sans fonction (bancs, notes, outils) : 21.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 38ee7bc655 m2 zéro lohn-lib : le refus Büro « 07:00–07:00 » nomme sa cause ; Fronleichnam 2026 prouvé par la liste réglable | PAS EN PROD | 6/7 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroPlausi.js |
| f430fb0cae m2 lohn-entscheide : décisions Lohn du propriétaire (A–G), chacune derrière son interrupteur AUS | PAS EN PROD | 79/80 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js… |
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |
| 2f6b7096de Paie 4 bis · interaktion.repository-methodes (rouge neuf contre da87c48200) : tankbelegDateiWiederherstellen ouvre sa ligne (l.1109), son commentaire AB-122 pas | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/ln/managementRepository.js |
| 9a0852cf4b paie 3 : casser la boucle d'imports mindestGrund -> ... -> azkAuszahlungRegel -> stammdatenRueckleser | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js |
| bd3a6261a7 d1 reprise : Wartezeit EFZG pour le Krank du chantier ; m1 Urlaub au prorata § 5 BUrlG — sous lohn:wartezeit_krank_baustelle et lohn:urlaub_anteilig (AUS) | PAS EN PROD | 48/48 lignes absentes de la prod et du 39, dans src/lib/lohnMineurs.js, src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/verwaltung/components/VerwaltungBereich.jsx… |
| c6da15174b d1 reprise : lohn-mineurs : m2 fiche Büro sans contrat sur la clé vollzeit_168 ; m3/m12 Fixgehalt — les jours NON payés se retirent | PAS EN PROD | 30/31 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| 350e14e6b0 d1 reprise : m6 ÜZ par jour (moteur, Lohn-Monat, Nachweis, Statistik) ; m11 deux Grundlohn, deux lignes — sous lohn:uez_je_tag et lohn:grundlohn_je_satz (AUS) | PAS EN PROD | 37/37 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/modules/lohn/grundlohnVersionen.js, src/modules/lohn/logic.js… |
| c5f4c58e38 d1 reprise : lohn-mineurs : vertragVerlauf des contrats changés avant le correctif, reconstruit du journal vertragsart_geaendert | PAS EN PROD | 42/42 lignes absentes de la prod et du 39, dans src/modules/lohn/vertragVerlaufNachtrag.js |
| 3b0f8e0b16 d1 reprise : lohn-mineurs : PDF Büro et Verlauf-PDF joués (pdfjs) sur les cas du lot | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisPdf.js |
| bf82ccef5a d1 reprise : Wortlaut n°560 ; m8 cloches de paie au seul profil Lohn (+ master) | PAS EN PROD | 9/10 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| 74cbcf02c6 d1 reprise : lohn-mineurs : mineurs C.rel-lohn — M5 garde week-end (banc), S2 nuit au jour de début (banc témoin), S3 chevauchement signalé au Prüfassistent | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/lohn/pruefassistent.js |
| e18bec6ef7 d1 reprise : lohn-mineurs : C.aud-lohn n°1 — Stundenzettel au taux explicite par fonction : une ligne Grundlohn par taux (écran + PDF) ; e2b : 4e réécriture adm | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx, src/modules/lohn/grundlohnVersionen.js |
| cb364f89b3 d1 reprise : C.aud-lohn n°5 Feiertag dans un Unbezahlt retiré du Fixgehalt ; n°4 BueroTab détaille les jours retirés | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/components/BueroTab.jsx |
| 7da826cd07 d1 : chaque correctif du lot éteint derrière sa clé lohn:… (AUS) ; bancs du lot sous AN ; banc d1-aus-identique (empreinte de la base) | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| cf67b03fd1 d1 : m1 (Urlaub au prorata, lohn:urlaub_anteilig) SORTI du wagon — refus écrit du propriétaire du 11.11 23:20Z (verdict chef-39 0xy0) | EN PROD | src/lib/vertrag.js:60 @86cba9abef (8/8 lignes ajoutées présentes) |
| 90a32d79ac d1 : rouges du 4 bis réglés — buero.js imports sur la ligne existante (sim5 l.810), libellé vertragsverlauf_nachgetragen (k1676), témoin k3-17 sur la branche AU | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verlauf/aktionen.js |
| ac9e6d0595 d1 : src/lib replié (relecture s-lib37 sj45) — code neuf en fin de fichier (lohn.js mitUezTagesVorlauf, vertrag.js krankInWartezeit), gardes collées sur des lig | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/lib/vertrag.js |
| ed3ba7797d D13 : src/lib replié (s-lib37 …9fro) — insertions au milieu collées sur les lignes existantes ou déplacées en fin de fichier (lnAbgleich, lnOptimierung, lohn) ; | PAS EN PROD | 8/16 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js |
| c4bae9bcea D13 sim5 : les deux gardes beginn_ende de buero.js collées sur la ligne d'avant (lignes remplacées, aucune insertion) — l'appel verlaufListe revient à la ligne | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |

### m3/paie-39-d13-1113-wip@c616a8733f

Ordres qui la citent (derniers) : 7ibx, w1zs. Commits hors prod et hors 39 : 63. Sans fonction (bancs, notes, outils) : 21.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 38ee7bc655 m2 zéro lohn-lib : le refus Büro « 07:00–07:00 » nomme sa cause ; Fronleichnam 2026 prouvé par la liste réglable | PAS EN PROD | 6/7 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroPlausi.js |
| f430fb0cae m2 lohn-entscheide : décisions Lohn du propriétaire (A–G), chacune derrière son interrupteur AUS | PAS EN PROD | 79/80 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js… |
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |
| 2f6b7096de Paie 4 bis · interaktion.repository-methodes (rouge neuf contre da87c48200) : tankbelegDateiWiederherstellen ouvre sa ligne (l.1109), son commentaire AB-122 pas | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/ln/managementRepository.js |
| 9a0852cf4b paie 3 : casser la boucle d'imports mindestGrund -> ... -> azkAuszahlungRegel -> stammdatenRueckleser | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js |
| bd3a6261a7 d1 reprise : Wartezeit EFZG pour le Krank du chantier ; m1 Urlaub au prorata § 5 BUrlG — sous lohn:wartezeit_krank_baustelle et lohn:urlaub_anteilig (AUS) | PAS EN PROD | 48/48 lignes absentes de la prod et du 39, dans src/lib/lohnMineurs.js, src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/verwaltung/components/VerwaltungBereich.jsx… |
| c6da15174b d1 reprise : lohn-mineurs : m2 fiche Büro sans contrat sur la clé vollzeit_168 ; m3/m12 Fixgehalt — les jours NON payés se retirent | PAS EN PROD | 30/31 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| 350e14e6b0 d1 reprise : m6 ÜZ par jour (moteur, Lohn-Monat, Nachweis, Statistik) ; m11 deux Grundlohn, deux lignes — sous lohn:uez_je_tag et lohn:grundlohn_je_satz (AUS) | PAS EN PROD | 37/37 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/modules/lohn/grundlohnVersionen.js, src/modules/lohn/logic.js… |
| c5f4c58e38 d1 reprise : lohn-mineurs : vertragVerlauf des contrats changés avant le correctif, reconstruit du journal vertragsart_geaendert | PAS EN PROD | 42/42 lignes absentes de la prod et du 39, dans src/modules/lohn/vertragVerlaufNachtrag.js |
| 3b0f8e0b16 d1 reprise : lohn-mineurs : PDF Büro et Verlauf-PDF joués (pdfjs) sur les cas du lot | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisPdf.js |
| bf82ccef5a d1 reprise : Wortlaut n°560 ; m8 cloches de paie au seul profil Lohn (+ master) | PAS EN PROD | 9/10 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| 74cbcf02c6 d1 reprise : lohn-mineurs : mineurs C.rel-lohn — M5 garde week-end (banc), S2 nuit au jour de début (banc témoin), S3 chevauchement signalé au Prüfassistent | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/lohn/pruefassistent.js |
| e18bec6ef7 d1 reprise : lohn-mineurs : C.aud-lohn n°1 — Stundenzettel au taux explicite par fonction : une ligne Grundlohn par taux (écran + PDF) ; e2b : 4e réécriture adm | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx, src/modules/lohn/grundlohnVersionen.js |
| cb364f89b3 d1 reprise : C.aud-lohn n°5 Feiertag dans un Unbezahlt retiré du Fixgehalt ; n°4 BueroTab détaille les jours retirés | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/components/BueroTab.jsx |
| 7da826cd07 d1 : chaque correctif du lot éteint derrière sa clé lohn:… (AUS) ; bancs du lot sous AN ; banc d1-aus-identique (empreinte de la base) | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| cf67b03fd1 d1 : m1 (Urlaub au prorata, lohn:urlaub_anteilig) SORTI du wagon — refus écrit du propriétaire du 11.11 23:20Z (verdict chef-39 0xy0) | EN PROD | src/lib/vertrag.js:60 @86cba9abef (8/8 lignes ajoutées présentes) |
| 90a32d79ac d1 : rouges du 4 bis réglés — buero.js imports sur la ligne existante (sim5 l.810), libellé vertragsverlauf_nachgetragen (k1676), témoin k3-17 sur la branche AU | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verlauf/aktionen.js |
| ed3ba7797d D13 : src/lib replié (s-lib37 …9fro) — insertions au milieu collées sur les lignes existantes ou déplacées en fin de fichier (lnAbgleich, lnOptimierung, lohn) ; | PAS EN PROD | 8/16 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js |

### m3/css-balayage-1111@307c3bc25b

Ordres qui la citent (derniers) : 3uhr, wmga, qoq5. Commits hors prod et hors 39 : 63. Sans fonction (bancs, notes, outils) : 63.


### m3/paie-rouges-38-1113@9a72ad28b3

Ordres qui la citent (derniers) : 2v13, levd, 9eln. Commits hors prod et hors 39 : 43. Sans fonction (bancs, notes, outils) : 17.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |
| 2f6b7096de Paie 4 bis · interaktion.repository-methodes (rouge neuf contre da87c48200) : tankbelegDateiWiederherstellen ouvre sa ligne (l.1109), son commentaire AB-122 pas | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/ln/managementRepository.js |

### m2/s-lohn04-paie-1113@60fd119355

Ordres qui la citent (derniers) : eit2, tgo9. Commits hors prod et hors 39 : 39. Sans fonction (bancs, notes, outils) : 14.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |
| f64f2b9738 M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS lohn:bestaetigt_ein_richter (source injectée, woche.js n | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/woche.js |

### m1/ba-03-paie-1111@b1283eea7a

Ordres qui la citent (derniers) : u6rp. Commits hors prod et hors 39 : 37. Sans fonction (bancs, notes, outils) : 13.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| dcdc44c19a AV-06 : la réservation d'un Urlaub genehmigt et son storno suivent le domaine du décideur (antraege) ; le Teamleiter décompte le compte de congés. Banc rouge av | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 3bf73aef33 L14/L15 (audit lohn M2, bloquantes) derrière AUS : Zuschläge du Nachweis au contrat du jour (lohn:nachweis_zuschlag_vertrag_tag) ; une Schicht non payée n'effac | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| df9a6023a7 L11 derrière AUS (lohn:abzug_verfuegbar_altformat) : le disponible d'une retenue lit le Vorschuss ancien format comme la paie, plus de double retenue ; AF-15 : | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/lohn/abzugVerfuegbar.js, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 01d992d8d2 ba04-8 (abwesenheit) : porte abwesenheitTor.ausDurchfuehrungErledigen + krankAusDurchfuehrungZuruecknehmen — la Krankmeldung krank-df ouverte par la Durchführun | PAS EN PROD | 20/25 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js |
| a471b656bd L17 + L18 derrière AUS : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que le payé (lohn:urlaubsentgelt_nur_bezahlt) ; le Soll hebdomadaire se lit au con | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/lohn/urlaubsentgelt.js, src/modules/lohn/vertragsWochen.js |
| 480de346a0 L19 derrière AUS (lohn:nachweis_pause_gelebt) : la Pause imprimée du Nachweis = durée vécue − net ; la nuit du changement d'heure ne donne plus −0,5 h. Nombre d | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweis.js |
| c26547a379 L23 derrière AUS (lohn:azk_vormonat_monat_zu) : « AZK Vormonat (h) » refuse un mois clos comme les trois autres portes AZK ; L24 : l'échec d'écriture du Vormona | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx |
| 509e66b43b L04 derrière AUS (lohn:buero_kondition_datiert) : une Kondition Büro porte son mois d'effet (abMonat, précédente gardée dans frueher) ; le Lohn-Monat Büro lit l | PAS EN PROD | 16/16 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| a8b1a7ff89 L16 derrière AUS (lohn:nachweis_pdf_azk_folgemonat) : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran (Aufbau einbehalten / Vormonat aus | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |
| 16ef72be33 AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient — porte lnManagementRepository.tankbelegDateiWiederherstellen (raccroche dateiPapierkorb, seco | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/ln/hooks.js, src/modules/ln/managementRepository.js |
| bb245810a8 L12 (statistique) : mindestAusGeld passe l Einsatz à mindestJeTag ; un jour Büro 999 ou un Ausfall bezahlt ne compte plus de plancher 8 h dans les Firmenkosten | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| 47964aa353 L21 (volet écran) : AZK-Aufbau je Mitarbeiter relit app:stammdaten après l'écriture ; « gespeichert » seulement si la valeur relue est la valeur posée, sinon to | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/lohn/components/AzkModusJeMa.jsx, src/modules/lohn/stammdatenRueckleser.js |
| 7930376a75 L05, L07, L08 + buero.js remis à ses numéros de ligne : une date Büro est un jour du calendrier (2026-02-31, 2026-13-05 refusés) ; fragen/antworten refusés sur | PAS EN PROD | 24/24 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroDatiert.js, src/modules/lohn/klaerung.js |
| 72b59f2d8a L09, L10, L13 (mineures) : Excel Büro, journée de plus de 9 h = 45 min de pause ; Speicher freigeben efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un aut | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/ln/speicherFreigabe.js, src/modules/lohn/bueroNachweisExcel.js, src/modules/lohn/stundenlohnTabelle.js |
| f224529779 L29, L30 (mineures, anciens constats VT2609) : rouvrir le mois Büro demande confirmation (frage, comme le mois chantier) ; « abgelehnt » prend la pastille grise | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/components/BueroTab.jsx, src/modules/lohn/components/LohnabzuegeTab.jsx |
| 18f0ddd1dd L25 derrière AUS (zeitbefund:ist_folgt_person) : le relevé Ist suit la PERSONNE, pas la case — un relevé avec maId/name n'est rendu qu'à cette personne (Ma Zwei | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/leser.js |
| 0b7c4a19bc L21 part écran, les 5 autres sites (demande M2) : azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst passent par geprueftSchreiben — écr | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/modules/lohn/azkAuszahlungRegel.js, src/modules/lohn/components/AzkAuszahlungFelder.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/components/VmaAussendienstFeld.jsx… |
| 6c37b894b3 BA06-B5 (abwesenheit, patch de M1.ba-06) : un Urlaub sans compte ne dit plus « Kein Urlaubskonto gefunden » puis « vom Konto abgezogen » — l'aperçu et la questi | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/urlaubGenehmigung.js, src/modules/abwesenheit/wirkung.js |
| 902e1ed477 Rouges de la branche réparés (relevés contre la prod 32q) : AB-122 — la méthode tankbelegDateiWiederherstellen sur sa propre ligne (la matrice JOSAN-V2-001 la l | PAS EN PROD | 12/13 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/ausDurchfuehrung.js, src/modules/abwesenheit/repository.js, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/stammdatenRueckleser.js… |
| 74dce72a65 AB-ZB1 derrière AUS (zeitbefund:abrechnung_ohne_sid) + AB-ZB2, trouvés au geste réel « corriger une heure d'un MA dans l'app » (banc local, profil lohn) : la dé | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/adapter.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 5591ddebee Geste 2 (clore octobre, banc local, profil lohn) : mois clos, les trois gestes de Kasten de la Zeiterfassung (Alle anwesend, Planzeiten übernehmen, Kasten durch | PAS EN PROD | 13/14 lignes absentes de la prod et du 39, dans src/modules/zeitbefund/components/Zeiterfassung.jsx, src/modules/zeitbefund/spaeteKorrektur.js |
| b9eb8b0495 « Actif puis refusé » (ordre M1, relecture de zeitbefund, lohn, ln) — le refus de la porte se dit avant le clic, avec sa phrase ; la porte reste le seul juge. · | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnManagementView.jsx, src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/freigabeVorab.js, src/modules/zeitbefund/components/Zeiterfassung.jsx |
| 24dd3a14bb « Actif puis refusé », suite : LN-Dossier « Phase setzen / zurücknehmen » lisent eux-mêmes les mois des jours que la phase touchera (phaseZielTage → lnMonatAusK | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/modules/ln/components/LnDossier.jsx, src/modules/lohn/components/KlaerungTab.jsx |
| c30905cd26 « Actif puis refusé », fin du lot : Konditionen (Gültig ab) « Speichern » et « Version zurücknehmen » grisés quand le mois du gueltigAb est clos (même mois et m | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/lohn/components/KonditionenGueltigAb.jsx |

### m2/fix-verw-2-1111@bfbfabd15b

Ordres qui la citent (derniers) : 5hsn, 644h. Commits hors prod et hors 39 : 30. Sans fonction (bancs, notes, outils) : 9.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| bec452cf27 AV-03 : après une Kollision, le fichier remplacé fait tomber « geprüft » | AU 39 | src/modules/verwaltung/repository.js:837 @e62014b12c (9/9 lignes présentes) |
| c6a9d9c031 AV-04 : après une Kollision, la purge Art. 17 détruit aussi le binaire | AU 39 | src/modules/verwaltung/repository.js:968 @e62014b12c (5/5 lignes présentes) |
| 300cce2197 AV-05 : après une Kollision, le nouveau contrôle n'est plus pris pour un double clic | AU 39 | src/modules/verwaltung/repository.js:1276 @e62014b12c (5/5 lignes présentes) |
| 31290740ef AV-07 : une lecture tombée du registre ne retire plus les cloches d'échéance | AU 39 | src/modules/verwaltung/repository.js:2640 @e62014b12c (1/1 lignes présentes) |
| 28a6954611 AV-14 : PSA, supprimer puis restaurer une commande livrée ne crée plus de stock fantôme | AU 39 | src/modules/verwaltung/repository.js:3318 @e62014b12c (3/3 lignes présentes) |
| e8d96cafd1 AV-15 : maIdVonName, un nom porté par deux fiches ne désigne personne | AU 39 | src/modules/verwaltung/medizinUrteil.js:36 @e62014b12c (2/2 lignes présentes) |
| 3623537e03 AV-09 : Kosten, les boutons ✎ et 🗑 de ligne passent sous la garde | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:2401 @e62014b12c (2/2 lignes présentes) |
| 61ebd73344 AV-10 : MaDokumente, « Funktionen ✎ bearbeiten » et son Speichern passent sous la garde | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:1230 @e62014b12c (2/2 lignes présentes) |
| 9ec255c97c AV-12 : le board ✓ refuse un mois clos, derrière l'interrupteur verwaltung:av12_board_monat_zu (AUS) | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/bestaetigung/befehle.js, src/modules/bestaetigung/boardMonatZu.js |
| c56327852b AV-17 : une Schulung ne traverse plus un mois clos, derrière l'interrupteur verwaltung:av17_schulung_monat_zu (AUS) | AU 39 | src/modules/verwaltung/repository.js:1869 @e62014b12c (17/17 lignes présentes) |
| 49d33c49de AV-02 : Bestandsschutz, une pièce renouvelée sans contrôle redevient « à vérifier » (interrupteur verwaltung:av02_bestandsschutz_erneuerung, AUS) | PAS EN PROD | 1/9 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 1c2b0ed2cc AD-2 : un report échu le 01.04 reste perdu au changement d'année | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:2117 @e62014b12c (17/17 lignes présentes) |
| 85772f5042 AD-3 : le verrou « mois clos » de uebertragVerfallAufheben porte sur le mois de la déchéance | AU 39 | src/modules/verwaltung/repository.js:218 @e62014b12c (2/2 lignes présentes) |
| a892190db2 AV-19 : la pièce retirée garde le motif et l'auteur (geloeschtVon/geloeschtGrund), la corbeille les montre | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/repository.js |
| 9f170404db AV-20 : une seconde livraison PSA se signale (schonGeliefert), pas de second upsert, l'écran ne dit plus « gebucht » | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/repository.js |
| 5a5ceb757b AV-23 : la cloche d'échéance J-7 (et moins) passe en « hoch », J-30 reste « wichtig » | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 8e16729bcc AV-22 : une pièce Pflicht passée à « geprueft » sonne chez l'Einsatzleitung et le Lohn (freigabeMelden.js, sans nom de type) | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/freigabeMelden.js, src/modules/verwaltung/repository.js |
| 43e2c280bf AV-21 : Diagnose — « ✓ KV » seulement si read_from = kv ; le bouton KV se ferme quand <domaine>:kv = aus ; la promesse de rollback le dit | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/diagnose/components/DiagnoseView.jsx |
| 69919c7cd2 AV-08 : le nom masqué d'un type médical n'est plus réécrit (medizinOriginal.js : typMitStufe et dokumentTypSpeichern reprennent le vrai nom) | PAS EN PROD | 12/12 lignes absentes de la prod et du 39, dans src/modules/verwaltung/medizinOriginal.js, src/modules/verwaltung/medizinSicht.js, src/modules/verwaltung/plansperreFunktion.js, src/modules/verwaltung/repository.js |
| 41466cec1f AV-16 (côté module) : la porte reste fermée au Teamleiter ; prédicat darfMitarbeiterEntfernen = la porte, pour le bouton « × » (A.u-app1) | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/verwaltung/mitarbeiterEntfernenDarf.js |
| bfbfabd15b AV-23 : priorité J-7 posée au point d'envoi du lot (ablaufPrioritaet.js), pour ne pas heurter les lignes de M1.ba-06 | PAS EN PROD | 11/13 lignes absentes de la prod et du 39, dans src/modules/verwaltung/ablaufPrioritaet.js, src/modules/verwaltung/repository.js |

### m3/audit-admin-1111@d51e569a54

Ordres qui la citent (derniers) : 6t08, ugty, yiy4. Commits hors prod et hors 39 : 27. Sans fonction (bancs, notes, outils) : 27.


### m2/hotfix-team-css-1111@598069c11f

Ordres qui la citent (derniers) : 5z4c, ylc1. Commits hors prod et hors 39 : 26. Sans fonction (bancs, notes, outils) : 22.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| c981762b36 WAGON Team : patches 6 et 7 posés, plus T2 et T3 des tablettes (HOTFIX-TEAM-CSS-8 et -9) | PAS EN PROD | 5/39 lignes absentes de la prod et du 39, dans src/modules/dispoteam/komm/kommRahmen.css |
| 52c5944b3c HOTFIX-TEAM-CSS-10 : le point 4 de Wilfrid au téléphone, et le wagon de l'express 31b | EN PROD | src/modules/dispoteam/komm/kommRahmen.css:884 @86cba9abef (9/9 lignes ajoutées présentes) |
| 95fe1f8c5e HOTFIX-TEAM-CSS-11 : le point 4 en plein écran au bureau — et je corrige mon propre banc, qui avait tort | PAS EN PROD | 1/6 lignes absentes de la prod et du 39, dans src/modules/dispoteam/komm/kommRahmen.css |
| 1e9ef9fa4d HOTFIX-TEAM-CSS-12 : au doigt, le champ de recherche de la colonne de gauche tient la règle du doigt | EN PROD | src/modules/dispoteam/komm/kommRahmen.css:1826 @86cba9abef (7/7 lignes ajoutées présentes) |

### coord/lohn-ouverts@cfc21c8bb1

Ordres qui la citent (derniers) : 7tkb. Commits hors prod et hors 39 : 26. Sans fonction (bancs, notes, outils) : 7.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 833bf8c630 paie-reelle : bancs ROUGES de l'audit Lohn (C.aud-lohn 9643f0321) + module datevGrundlage (L-B3, porte App en attente du jeton) | EN PROD | src/modules/lohn/datevGrundlage.js:21 @86cba9abef (10/10 lignes ajoutées présentes) |
| 8295546d86 paie-reelle : L-M4 — VMA par jour civil (paie et Nachweis), banc audit-lohn-vma-je-kalendertag vert, 4 mutants tués | PAS EN PROD | 2/5 lignes absentes de la prod et du 39, dans src/modules/lohn/logic.js |
| c701f60429 paie-reelle : L-M3 — le Nachweis range les Zuschläge par type (ligne SONST pour une règle sans colonne), bancs verts, 5 mutants tués | EN PROD | src/modules/lohn/components/NachweisTab.jsx:432 @86cba9abef (9/9 lignes ajoutées présentes) |
| 26f90842bf paie-reelle : L-M8 — la Freigabe garde le Brutto libéré ; périmée si le mois recalculé diffère (export retenu, nouvelle Freigabe possible), 4 mutants tués | EN PROD | src/modules/lohn/components/LohnBereich.jsx:840 @86cba9abef (9/10 lignes ajoutées présentes) |
| 57a4656868 paie-reelle : m7 — la Statistik lit sd.mindestAusAb comme la paie (2 mutants tués) ; m4 non retenu (Wortlaut 153 : la grille de prod est la règle, le standard r | PAS EN PROD | 1/3 lignes absentes de la prod et du 39, dans src/modules/statistik/firmenkosten.js |
| 6a3570d6ad paie-reelle : m5 — Schicht « Beginn = Ende » : 0 € (décision ArbZG tenue) et anomalie Prüfassistent « hoch » qui retient la clôture ; mutants tués | EN PROD | src/modules/lohn/pruefassistent.js:262 @86cba9abef (6/6 lignes ajoutées présentes) |
| b44d1e53bf paie-reelle : L-M7 — la Statistik et le GF-Cockpit appliquent la Bestätigung de la paie (buildGeld lohnZaehlt, useLohnZaehlt) ; m7 par geld.sd ; banc L-B3 adapt | PAS EN PROD | 15/22 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/modules/koordination/components/GfCockpit.jsx, src/modules/statistik/components/StatistikBereich.jsx, src/modules/statistik/firmenkosten.js… |
| 04289c0631 paie-reelle : L-M12 — la Statistik lit le décompte du Lohn-Manager (buildGeld befund.istFuer, comme la paie), banc rouge → vert, 2 mutants tués | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/modules/statistik/components/StatistikBereich.jsx, src/modules/statistik/firmenkosten.js |
| 1e2d6c6492 paie-reelle : L-M7 / L-M12 / geld.sd rendus à B.stat (coord/stat-kosten e360fbebc, même correction, câblage plus complet) — une seule correction ; m7 garde mind | PAS EN PROD | 10/11 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/modules/koordination/components/GfCockpit.jsx, src/modules/statistik/components/StatistikBereich.jsx, src/modules/statistik/firmenkosten.js… |
| 37750ab0e7 paie-reelle : L-B3 — la porte DATEV Lohn-Grundlage (App.jsx, jeton 20261106T215239Z-A-B_paie-r2u2, 17 remplacements purs, 22520 tenu) écrit toutes les lignes du | EN PROD | src/legacy/App.jsx:16526 @86cba9abef (8/8 lignes ajoutées présentes) |
| 03f90867ff lohn-ouverts : L-B4 réserve 2 — vertragVerlauf refait depuis le journal vertragsart_geaendert (pur + script à blanc) | PAS EN PROD | 18/18 lignes absentes de la prod et du 39, dans src/lib/vertragVerlaufNachtrag.js |
| 3e955690b5 lohn-ouverts-ch : L-m6 — ÜZ 25 % au-delà de 8 h par JOUR civil (paie, Lohn-Monat, Nachweis, DATEV, Lohnabrechnung), banc lohn-ouverts-m6 vert, 4 mutants tués ; | PAS EN PROD | 26/26 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/lib/lohn.js, src/modules/lohn/logic.js, src/modules/lohn/nachweis.js |
| 9657d1333a Lohn ouverts (buero) : Fixgehalt Büro retire les jours non payés (m2/m3/m12) ; droit aux congés au prorata à l'entrée/sortie (m1) | PAS EN PROD | 53/54 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/lohn/components/AbwesenheitHinweise.jsx… |
| 0821c51ff9 lohn-ouverts notif-pdf : cloches de paie au Lohn + master (m8), Freigabe sans Brutto pour l'EL (L-D7), PDF Büro et Verlauf joués | PAS EN PROD | 16/17 lignes absentes de la prod et du 39, dans src/lib/kvEigen.js, src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/repository.js… |
| 8a70a18980 lohn-ouverts (buero) m1 : Wartezeit §4 BUrlG remplie la veille des 6 mois (§§ 187 II, 188 II BGB) — Eintritt 01.07 → minimum légal 20 j | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/vertrag.js |
| 9fcaa29db8 lohn-ouverts m8 : la clôture/réouverture Büro ne sonne plus chez la chefin (Wortlaut n°560 ②) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| 36bf4a5c21 lohn-ouverts-ch : Wartezeit EFZG §3 Abs. 3 pour le Krank chantier (lib/vertrag.js#krankInWartezeit, règle Büro réutilisée) ; Nachweis/gabarit : Krank en Warteze | PAS EN PROD | 11/11 lignes absentes de la prod et du 39, dans src/lib/lohn.js, src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/lohn/nachweis.js… |
| 3bca4baca0 lohn-ouverts-ch : L-m11 — Stundenzettel : plusieurs Grundlohn dans le mois → aucun taux unique (Menge vide, taux nommés au libellé), gabarit inchangé ; banc loh | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx, src/modules/lohn/nachweis.js, src/modules/lohn/nachweisVorlage.js |
| cfc21c8bb1 lohn-ouverts : m11 libellé par euro() (n°91) ; bancs de rejeu rangés sous audit/, doublons auditrejeu retirés | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisVorlage.js |

### m2/chef-profils-2-1111@595b8e2a80

Ordres qui la citent (derniers) : 2ahw, uecl, rlyx. Commits hors prod et hors 39 : 22. Sans fonction (bancs, notes, outils) : 22.


### m1/ba-22-d5-39-1113@a25007278a

Ordres qui la citent (derniers) : j037. Commits hors prod et hors 39 : 21. Sans fonction (bancs, notes, outils) : 12.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3f292d1b78 D5 (39) WIP 1/3 : ma-erreichbarkeit client depuis a/train38 @e3803489d3 — clé mae:client (AUS), meineSchicht/verdiktSetter HORS src/lib (OUI M4), src/lib befehl | PAS EN PROD | 243/247 lignes absentes de la prod et du 39, dans src/lib/befehle.js, src/lib/bugs947/umbenennen.js, src/lib/sitzung-tot.js, src/modules/bestaetigung/befehle.js… |
| 6bc5e92661 D5 (39) WIP 2/3 : planSenden.js fusionné SOUS mae:client — AUS = calcul et envoi du 38 à l'identique (offen, fiche, absences, state:wa, conf2) ; EIN = lot ma-er | PAS EN PROD | 257/260 lignes absentes de la prod et du 39, dans src/modules/einsatzsteuerung/planSenden.js |
| 119849b2d2 D5 (39) serveur : 20261113432940 (= ex-150500, md5 67660d7a, OUI A.mig …fse5) ; 20261113432950 (ex-150700 refaite sur le corps 418520 + 3 lignes wa_ohne sous re | PAS EN PROD | 218/218 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432940_lauf4_wa_ohne_schluessel.sql, supabase/migrations/20261113432950_d5_wa_ohne_umbenennen.sql |
| 3300c0b455 D5 (39) WIP 3 : hooks — sous mae:client, « ganze Woche » par wocheNachZellenBestaetigen (fonction du lot, une écriture par cellule) ; m3 recalé sur le juge du c | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/bestaetigung/hooks.js |
| 0c92882c7c D5 (39) WIP 4 : conditions du chef-39 (…auih) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/bestaetigung/hooks.js |
| ba5aaa4103 D5 (39) WIP 5 : branche serveur de ba-18 mergée (@119849b2d2 : 432940, 432950, bancs PGlite) ; tour9 pglite sous la clé (parties client) | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/einsatzsteuerung/planSenden.js |
| 8298fc304c D5 (39) : src/lib/backup.js — ZUSATZ_BACKUP_KEYS += state:wa_ohne, 1 ligne remplacée (2307 lignes) ; JETON M4 …3dsq ; tour10 MJ4 vert | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |
| d073d85756 D5 (39) : App.jsx du lot ma-erreichbarkeit SOUS mae:client (jeton …6zmt) — 22 lignes remplacées, 22520 ; MaPlan.jsx : eins par istMeineSchicht et maId sous la c | PAS EN PROD | 21/21 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/modules/ma/MaPlan.jsx |
| 3cb64f9f12 D5 (39) : MaPlan onLegacy(alleGruen,zelle) et clé conf = nom de CELLULE (zelle sous mae:client seulement) ; épingle n303 aux deux formes (OUI M4, tour 20:30Z n° | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/ma/MaPlan.jsx |

### m2/verwaltung-ad4-prorata-1111@825dde3edb

Ordres qui la citent (derniers) : 4y7c. Commits hors prod et hors 39 : 17. Sans fonction (bancs, notes, outils) : 3.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| bec452cf27 AV-03 : après une Kollision, le fichier remplacé fait tomber « geprüft » | AU 39 | src/modules/verwaltung/repository.js:837 @e62014b12c (9/9 lignes présentes) |
| c6a9d9c031 AV-04 : après une Kollision, la purge Art. 17 détruit aussi le binaire | AU 39 | src/modules/verwaltung/repository.js:968 @e62014b12c (5/5 lignes présentes) |
| 300cce2197 AV-05 : après une Kollision, le nouveau contrôle n'est plus pris pour un double clic | AU 39 | src/modules/verwaltung/repository.js:1276 @e62014b12c (5/5 lignes présentes) |
| 31290740ef AV-07 : une lecture tombée du registre ne retire plus les cloches d'échéance | AU 39 | src/modules/verwaltung/repository.js:2640 @e62014b12c (1/1 lignes présentes) |
| 28a6954611 AV-14 : PSA, supprimer puis restaurer une commande livrée ne crée plus de stock fantôme | AU 39 | src/modules/verwaltung/repository.js:3318 @e62014b12c (3/3 lignes présentes) |
| e8d96cafd1 AV-15 : maIdVonName, un nom porté par deux fiches ne désigne personne | AU 39 | src/modules/verwaltung/medizinUrteil.js:36 @e62014b12c (2/2 lignes présentes) |
| 3623537e03 AV-09 : Kosten, les boutons ✎ et 🗑 de ligne passent sous la garde | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:2401 @e62014b12c (2/2 lignes présentes) |
| 61ebd73344 AV-10 : MaDokumente, « Funktionen ✎ bearbeiten » et son Speichern passent sous la garde | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:1230 @e62014b12c (2/2 lignes présentes) |
| 9ec255c97c AV-12 : le board ✓ refuse un mois clos, derrière l'interrupteur verwaltung:av12_board_monat_zu (AUS) | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/bestaetigung/befehle.js, src/modules/bestaetigung/boardMonatZu.js |
| c56327852b AV-17 : une Schulung ne traverse plus un mois clos, derrière l'interrupteur verwaltung:av17_schulung_monat_zu (AUS) | AU 39 | src/modules/verwaltung/repository.js:1869 @e62014b12c (17/17 lignes présentes) |
| 49d33c49de AV-02 : Bestandsschutz, une pièce renouvelée sans contrôle redevient « à vérifier » (interrupteur verwaltung:av02_bestandsschutz_erneuerung, AUS) | PAS EN PROD | 1/9 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 1c2b0ed2cc AD-2 : un report échu le 01.04 reste perdu au changement d'année | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:2117 @e62014b12c (17/17 lignes présentes) |
| 85772f5042 AD-3 : le verrou « mois clos » de uebertragVerfallAufheben porte sur le mois de la déchéance | AU 39 | src/modules/verwaltung/repository.js:218 @e62014b12c (2/2 lignes présentes) |
| 825dde3edb AD-4 : congé au prorata de l'Eintritt et de l'Austritt, derrière verwaltung:ad4_urlaub_anteilig (AUS par défaut) | PAS EN PROD | 41/41 lignes absentes de la prod et du 39, dans src/modules/abwesenheit/useUrlaubVorschau.js, src/modules/maDesign2/stunden/Stunden.jsx, src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/urlaubAnteilig.js |

### m1/ba-04-chantier-1111@0e9e7fe4dd

Ordres qui la citent (derniers) : w2x8. Commits hors prod et hors 39 : 16. Sans fonction (bancs, notes, outils) : 6.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 19671bccc1 ba-04 1 : projekte — revue F1/F2/F3/F5/F6 : la section SOLL suit le projet ouvert, un champ traversé sans saisie n'écrase plus le collègue (valeur au focus), un | PAS EN PROD | 38/38 lignes absentes de la prod et du 39, dans src/modules/projekte/components/LvLosePanel.jsx, src/modules/projekte/components/ProjekteBereich.jsx, src/modules/projekte/feldWert.js, src/modules/projekte/lvNachtragTuer.js |
| c01ad04696 ba-04 2 : projekte — revue F7/F8/F9/F10/F12 : le PDF dit l'Ist corrigé à la main, la Verlängerung ne compte plus les Schichten à venir, « 1 liegt seit mindesten | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/projekte/components/ProjekteBereich.jsx, src/modules/projekte/export.js, src/modules/projekte/logic.js, src/modules/projekte/lvLose.js… |
| 378a732247 ba-04 3 : projekte — revue F11 (« 1 Schicht », « 2 Nachträge offen », « 1 Baustelle ») et H2 (la cloche LV repose une alarme revenue dans la même session) — ban | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/projekte/components/LvWaechter.jsx, src/modules/projekte/components/ProjekteBereich.jsx, src/modules/projekte/feldWert.js, src/modules/projekte/lvGesendet.js |
| 862ff0d4aa ba-04 4 : projekte — erreur vue au navigateur (local, 390/1440) : « whitespace text nodes cannot be a child of <tr> » à l'ouverture d'un projet (en-tête de la g | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/projekte/components/ProjekteBereich.jsx |
| 0a4f80d5c2 ba-04 5 : projekte — revue F13 : les deux champs Budget refusent un montant négatif à l'écran (garde du repository routée à A : fichier gelé par le Lot C) — ban | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/projekte/components/ProjekteBereich.jsx |
| 14c5a86a7b ba-04 6 : projekte — audit métier Wortlaut 1577 (INCOMPLET → OK côté projekte) : chaque Baustelle d'une KW dépliée porte « 📥 Postfach », qui ouvre le Baustellen | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/projekte/components/ProjekteBereich.jsx |
| 23738d3275 ba-04 9 : dokumentation — erreur vue au navigateur : le livre « Projektmanagement » écrivait « Budget undefined » et titrait chaque projet par son id (il lisait | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/dokumentation/buecher/projekte.js |
| b90810c356 ba-04 13 : dokumentation — Lohnbuch : un homonyme (autre maId) ne prête plus ses heures Büro ni sa Freigabe (FAUTE M2 lohn.md:108) | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/dokumentation/buecher/lohn.js |
| 48097d7c4e ba-04 14 : durchfuehrung — revue H3 : un « Krank gemeldet » corrigé ou repris le dit à la Verwaltung (cloche « Krankmeldung prüfen ») | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/durchfuehrung/krankZurueck.js, src/modules/durchfuehrung/repository.js |
| 15e78c9ba0 ba-04 15 : abschluss — geste terrain « Abschluss sur un mois passé » : « Öffnen in Lohn-Monat → » ouvre le Lohn-Monat sur le mois affiché (il ouvrait le mois co | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx |

### a/rev-chat-1111@5d57ec4b53

Ordres qui la citent (derniers) : 44su. Commits hors prod et hors 39 : 16. Sans fonction (bancs, notes, outils) : 9.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| fcb662eb80 rev-chat 19 WIP : banc K1-K3 (Alle Mitarbeiter / Gruppe : saisie pendant l'envoi, id d'envoi par rédaction, relecture du fil ouvert) — rouge avant correction, a | PAS EN PROD | 48/48 lignes absentes de la prod et du 39, dans src/modules/chat/alleKanal.js, src/modules/chat/wiederLesen.js |
| e39cfe340e rev-chat 20 : Alle Mitarbeiter et les groupes — la saisie tapée pendant l'envoi reste, un texte corrigé part sous un nouvel id d'envoi, le fil ouvert se relit ( | PAS EN PROD | 19/20 lignes absentes de la prod et du 39, dans src/modules/chat/components/AlleMitarbeiterKanal.jsx, src/modules/chat/components/TeamGruppen.jsx |
| fb1d175805 rev-chat 24 : en mode tables, un message dont l'auteur a été supprimé compte enfin comme non lu (S-KOMM-22) ; F22b : import mort retiré du banc chat-archiv | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/chat/repository.js |
| 67e0bcd050 rev-chat 25 : Gesendet — tant qu'un Antrag n'a pas de résultat, la 3e étape dit « Ergebnis » et non plus « Erledigt » (V-09) | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/modules/chat/gesendetAnsicht.js |
| ce1b186921 rev-chat 26 : en-tête d'un fil à 390 px — le sous-titre d'une Abteilung tient en 2 lignes (texte entier en title), « Zurück » garde son nom accessible et son mo | PAS EN PROD | 4/4 lignes absentes de la prod et du 39, dans src/modules/chat/components/MaChatSchichten.jsx |
| d31329c97f rev-chat 27 : monde palette — un fil Team annoncé (Baustelle ou Abteilung) montre enfin ses messages du seed au lieu de « Noch keine Nachrichten » (V-03, part c | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/chat/repository.js |
| 7c6718f175 rev-chat 31 : lot lenteur L1 — ChatFil garde ses 300 bulles pendant la frappe (useMemo), gestes ✎/🗑/Speichern stabilisés par useCallback ; banc rev2-l1 ; ancres | PAS EN PROD | 20/70 lignes absentes de la prod et du 39, dans src/modules/chat/components/MaChatSchichten.jsx |

### m3/t36-w2-38-1113-wip@13a47f4fc1

Ordres qui la citent (derniers) : sxgf, rgh2. Commits hors prod et hors 39 : 15. Sans fonction (bancs, notes, outils) : 10.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3fcdbc5d37 T36 W1 (train 37, jeton M1 05:30Z) : SpeicherView sort d'App.jsx vers src/modules/dateien/SpeicherView.jsx, corps octet pour octet (E1) ; App.jsx l.14839 = impo | PAS EN PROD | 104/104 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/modules/dateien/SpeicherView.jsx |
| 2130512f81 T36 W1 : variante B (décision M3 06:19Z) — App.jsx l.14840 réexporte aussi lnFreigabeDateien, qualisMitDatei, wirdVomCacheGeleert (imports que seul le module li | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| 0ea37941b9 T36 W1 · AUDIT3 A3-app-T6-03 : « Alle empfangenen Uploads löschen » ne perd plus rien en silence — aide pure src/modules/dateien/speicherAlle.js (arrêt au 1er é | PAS EN PROD | 18/18 lignes absentes de la prod et du 39, dans src/modules/dateien/SpeicherView.jsx, src/modules/dateien/speicherAlle.js |
| 4e96bd5640 T36 W1 → train 38 : 2 corrections de l'union avec le 37 (cause des 6 rouges de chef-37 …2q0c, trouvée …gbxy) — App.jsx l.14840 n'exporte plus Empty (MaPlan l'ex | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| 064d7a3db0 T36 W2 (train 38, jeton attendu) : MonatView sort d'App.jsx vers src/modules/statistik/MonatView.jsx, corps octet pour octet (E1 sha 59f69ac1 vert, E2 5 cas ver | PAS EN PROD | 111/111 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/modules/statistik/MonatView.jsx |

### m2/zero-verwaltung-av-1111@85772f5042

Ordres qui la citent (derniers) : 4sxc, bhtc, n1wg. Commits hors prod et hors 39 : 15. Sans fonction (bancs, notes, outils) : 2.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| bec452cf27 AV-03 : après une Kollision, le fichier remplacé fait tomber « geprüft » | AU 39 | src/modules/verwaltung/repository.js:837 @e62014b12c (9/9 lignes présentes) |
| c6a9d9c031 AV-04 : après une Kollision, la purge Art. 17 détruit aussi le binaire | AU 39 | src/modules/verwaltung/repository.js:968 @e62014b12c (5/5 lignes présentes) |
| 300cce2197 AV-05 : après une Kollision, le nouveau contrôle n'est plus pris pour un double clic | AU 39 | src/modules/verwaltung/repository.js:1276 @e62014b12c (5/5 lignes présentes) |
| 31290740ef AV-07 : une lecture tombée du registre ne retire plus les cloches d'échéance | AU 39 | src/modules/verwaltung/repository.js:2640 @e62014b12c (1/1 lignes présentes) |
| 28a6954611 AV-14 : PSA, supprimer puis restaurer une commande livrée ne crée plus de stock fantôme | AU 39 | src/modules/verwaltung/repository.js:3318 @e62014b12c (3/3 lignes présentes) |
| e8d96cafd1 AV-15 : maIdVonName, un nom porté par deux fiches ne désigne personne | AU 39 | src/modules/verwaltung/medizinUrteil.js:36 @e62014b12c (2/2 lignes présentes) |
| 3623537e03 AV-09 : Kosten, les boutons ✎ et 🗑 de ligne passent sous la garde | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:2401 @e62014b12c (2/2 lignes présentes) |
| 61ebd73344 AV-10 : MaDokumente, « Funktionen ✎ bearbeiten » et son Speichern passent sous la garde | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:1230 @e62014b12c (2/2 lignes présentes) |
| 9ec255c97c AV-12 : le board ✓ refuse un mois clos, derrière l'interrupteur verwaltung:av12_board_monat_zu (AUS) | PAS EN PROD | 15/15 lignes absentes de la prod et du 39, dans src/modules/bestaetigung/befehle.js, src/modules/bestaetigung/boardMonatZu.js |
| c56327852b AV-17 : une Schulung ne traverse plus un mois clos, derrière l'interrupteur verwaltung:av17_schulung_monat_zu (AUS) | AU 39 | src/modules/verwaltung/repository.js:1869 @e62014b12c (17/17 lignes présentes) |
| 49d33c49de AV-02 : Bestandsschutz, une pièce renouvelée sans contrôle redevient « à vérifier » (interrupteur verwaltung:av02_bestandsschutz_erneuerung, AUS) | PAS EN PROD | 1/9 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 1c2b0ed2cc AD-2 : un report échu le 01.04 reste perdu au changement d'année | AU 39 | src/modules/verwaltung/components/VerwaltungBereich.jsx:2117 @e62014b12c (17/17 lignes présentes) |
| 85772f5042 AD-3 : le verrou « mois clos » de uebertragVerfallAufheben porte sur le mois de la déchéance | AU 39 | src/modules/verwaltung/repository.js:218 @e62014b12c (2/2 lignes présentes) |

### coord/lohn-mineurs@14af4c53ce

Ordres qui la citent (derniers) : qipd, tzbb, q1zn. Commits hors prod et hors 39 : 15. Sans fonction (bancs, notes, outils) : 3.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 60ca2097b4 lohn-mineurs : Wartezeit EFZG aussi pour le Krank du chantier (une borne, krankInWartezeit) ; m1 Urlaubsanspruch du contrat au prorata § 5 BUrlG | PAS EN PROD | 28/28 lignes absentes de la prod et du 39, dans src/lib/vertrag.js, src/modules/lohn/buero.js, src/modules/verwaltung/components/VerwaltungBereich.jsx |
| 2bc36b97b1 lohn-mineurs : m2 fiche Büro sans contrat sur la clé vollzeit_168 ; m3/m12 Fixgehalt — les jours NON payés se retirent | PAS EN PROD | 30/31 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js |
| 23f14545ac lohn-mineurs : m6 ÜZ par jour (moteur, Lohn-Monat, Nachweis, Statistik) ; m11 deux Grundlohn, deux lignes ; m8 banc de garde | PAS EN PROD | 37/37 lignes absentes de la prod et du 39, dans src/lib/geld.js, src/lib/lohn.js, src/modules/lohn/grundlohnVersionen.js, src/modules/lohn/logic.js… |
| dd5a73f621 lohn-mineurs : vertragVerlauf des contrats changés avant le correctif, reconstruit du journal vertragsart_geaendert | PAS EN PROD | 42/42 lignes absentes de la prod et du 39, dans src/modules/lohn/vertragVerlaufNachtrag.js |
| a70fe8c027 lohn-mineurs : PDF Büro et Verlauf-PDF joués (pdfjs) sur les cas du lot | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/lohn/nachweisPdf.js |
| 5fe8029ffe lohn-mineurs : m6 — bulletin PDF et liste par personne d'App.jsx sur le Vorlauf ÜZ du jour (jeton A 20261107T071426Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| cbc91f9541 lohn-mineurs : L-D7 — state:lohnfreigabe sans le Brutto libéré hors lohn.betraege_lesen (fuite née de L-M8) ; TABLEAU | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/lib/kvEigen.js, supabase/migrations/20261107155100_lohn_mineurs_lohnfreigabe_ohne_brutto.sql |
| 09a68a27b0 lohn-mineurs : Wortlaut n°560 repris de lohn-ouverts (copie de contenu) ; m8 — cloches de paie au seul profil Lohn (+ master) | PAS EN PROD | 9/10 lignes absentes de la prod et du 39, dans src/modules/abschluss/components/MonatsAbschluss.jsx, src/modules/abschluss/repository.js, src/modules/lohn/buero.js, src/modules/lohn/klaerung.js… |
| 8d7e613a60 lohn-mineurs : mineurs C.rel-lohn — M5 garde week-end (banc), S2 nuit au jour de début (banc témoin), S3 chevauchement signalé au Prüfassistent | PAS EN PROD | 13/13 lignes absentes de la prod et du 39, dans src/modules/lohn/pruefassistent.js |
| f3743f40b6 lohn-mineurs : C.aud-lohn n°1 — Stundenzettel au taux explicite par fonction : une ligne Grundlohn par taux (écran + PDF) ; e2b : 4e réécriture admise nommée ; | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/components/NachweisTab.jsx, src/modules/lohn/grundlohnVersionen.js |
| 86a7d7c3d1 lohn-mineurs : C.aud-lohn n°5 — Feiertag dans un Unbezahlt retiré du Fixgehalt (EFZG §2 Lohnausfallprinzip), base lun.–ven. Feiertage compris ; n°4 — BueroTab d | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/components/BueroTab.jsx |
| f29f3b101c lohn-mineurs : C.aud-lohn n°2 — « Lohn ≈ » du Wochenplan au jour civil (jeton A 20261107T080620Z, L11197-11198) ; VERDICT C.rel-lohn T1 — r35-g1 garde écran = P | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |

### a/mod-tutorial-1111@aa7ba1d191

Ordres qui la citent (derniers) : wlem, w3ks. Commits hors prod et hors 39 : 15. Sans fonction (bancs, notes, outils) : 5.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 1b32f8622e mod-tutorial 8 : les chapitres « Kompass » et « Assistent » montrent de nouveau ce qu'ils expliquent (25 chapitres) | AU 39 | src/lib/tutorial/kapitel/gemeinsam.js:30 @e62014b12c (35/36 lignes présentes) |
| a1bda1fa28 mod-tutorial 9 : l'élément expliqué revient à l'écran quand la page l'en a sorti | AU 39 | src/modules/tutorial-integriert/SeitenFuehrung.jsx:284 @e62014b12c (5/5 lignes présentes) |
| 2066ca3ab7 mod-tutorial 10 : les neuf chapitres du Mitarbeiter décrivent l'app d'aujourd'hui | AU 39 | src/lib/tutorial/kapitel/mitarbeiter.js:26 @e62014b12c (40/40 lignes présentes) |
| 129f20027f mod-tutorial 11 : les chapitres du LN-Management ouvrent d'abord le Bereich où vit le Postfach | AU 39 | src/lib/tutorial/kapitel/lnb.js:24 @e62014b12c (16/16 lignes présentes) |
| c37d840a2e mod-tutorial 12 : les chapitres Kraftstoff « Belege » et « Konten » ouvrent d'abord leur Bereich | AU 39 | src/lib/tutorial/kapitel/kraftstoff.js:34 @e62014b12c (6/6 lignes présentes) |
| 87341d61ce mod-tutorial 13 : les chapitres Material ouvrent d'abord leur Bereich, et ne montrent plus de halo sur des tableaux absents | AU 39 | src/lib/tutorial/kapitel/material.js:51 @e62014b12c (13/13 lignes présentes) |
| e590cf3d46 mod-tutorial 14 : les chapitres Fahrgemeinschaft passent par les Bereiche d'aujourd'hui et disent ce qu'un Vorschlag absent ne peut montrer | AU 39 | src/lib/tutorial/kapitel/fahrgemeinschaft.js:26 @e62014b12c (23/23 lignes présentes) |
| 3973675225 mod-tutorial 15 : le lecteur déplie une carte repliée quand il montre le geste, voit un volet fermé ancré, et laisse à chaque étape sa patience entière | AU 39 | src/modules/tutorial/TutorialSpieler.jsx:88 @e62014b12c (12/13 lignes présentes) |
| 75eab2892c mod-tutorial 16 : les chapitres Unterkunft déplient « Fakten und Entscheidung » et ne montrent plus de halo sur une décision déjà prise | AU 39 | src/lib/tutorial/kapitel/unterkunft.js:42 @e62014b12c (17/17 lignes présentes) |
| 895b36a264 mod-tutorial 18 : les chapitres de la Geschäftsführung ouvrent l'écran « Berichte » d'aujourd'hui et ne cherchent plus « Vertagen » / « Ablehnen » dans le cockp | AU 39 | src/lib/tutorial/kapitel/chefin.js:36 @e62014b12c (9/9 lignes présentes) |

### m3/t36-w2-37-1113-wip@26cc4ec7c2

Ordres qui la citent (derniers) : icbv, r0ve, 96lp. Commits hors prod et hors 39 : 14. Sans fonction (bancs, notes, outils) : 10.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3fcdbc5d37 T36 W1 (train 37, jeton M1 05:30Z) : SpeicherView sort d'App.jsx vers src/modules/dateien/SpeicherView.jsx, corps octet pour octet (E1) ; App.jsx l.14839 = impo | PAS EN PROD | 104/104 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/modules/dateien/SpeicherView.jsx |
| 2130512f81 T36 W1 : variante B (décision M3 06:19Z) — App.jsx l.14840 réexporte aussi lnFreigabeDateien, qualisMitDatei, wirdVomCacheGeleert (imports que seul le module li | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| 0ea37941b9 T36 W1 · AUDIT3 A3-app-T6-03 : « Alle empfangenen Uploads löschen » ne perd plus rien en silence — aide pure src/modules/dateien/speicherAlle.js (arrêt au 1er é | PAS EN PROD | 18/18 lignes absentes de la prod et du 39, dans src/modules/dateien/SpeicherView.jsx, src/modules/dateien/speicherAlle.js |
| cd6e27a91b T36 W2 (train 37, jeton M1 07:21Z) : MonatView sort d'App.jsx vers src/modules/statistik/MonatView.jsx, corps octet pour octet (E1) ; App.jsx l.12527 = import d | PAS EN PROD | 111/111 lignes absentes de la prod et du 39, dans src/legacy/App.jsx, src/modules/statistik/MonatView.jsx |

### m3/audit-ma-1111@a608311bd3

Ordres qui la citent (derniers) : xwn0, yiy4, 3ylb. Commits hors prod et hors 39 : 14. Sans fonction (bancs, notes, outils) : 14.


### m3/lohnein-t1-40-1114@6295d9404d

Ordres qui la citent (derniers) : kinu, o449, ilfs. Commits hors prod et hors 39 : 13. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3459bf2f30 gf38 L1-L2 : Kontrolle je Abteilung (logique pure, Ampel, décisions par Abteilung, tuiles QM/Unterkunft/Koordination) — non monté, interrupteur gf:profil_v2 AUS | PAS EN PROD | 57/57 lignes absentes de la prod et du 39, dans src/modules/koordination/gfKontrolle.js |
| 3bc8e25b69 gf38 L2-L4 : Aufgabenblick + Kontrolle je Abteilung (GfCockpit : kachelDaten + 2 case sous gf:profil_v2 AUS, jeton M1 …e98w), fiche docs/schalter/gf-profil-v2.m | PAS EN PROD | 87/87 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/gfKontrolle.js |
| fac4b88736 gf38 L5 (WIP, 7 bancs d'inventaire rouges — décision demandée) : state:gfleitlinien + schreiben.leitlinien [master, chefin] (migration 20261113432570, numéro A. | PAS EN PROD | 133/133 lignes absentes de la prod et du 39, dans src/lib/roles.js, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/components/GfLeitlinien.jsx, src/modules/koordination/gfKontrolle.js… |
| b14f48c429 gf38 L5 : leitlinien après le commentaire R3.5.1 de dossier (retouche M1) ; 4 inventaires de domaines + leitlinien 58→59 avec raison (OUI M1 …z2sf) ; sim5 prouv | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/roles.js |
| 1c3dd1e60b gf38 L1-L4 : rouges de la passe 4 bis — classes ancre sans style retirées (data-anker reste), lignes épinglées de GfCockpit remises (lv-lose), ANKER-APP-A-POSER | PAS EN PROD | 4/5 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| 1959180d31 gf38 L5 : rouges de la passe 4 bis — JosanWahl au lieu du select natif, motif du bouton désactivé, clé dans ZUSATZ_BACKUP_KEYS (démo et sauvegarde), libellé gf_ | PAS EN PROD | 18/19 lignes absentes de la prod et du 39, dans src/lib/backup.js, src/lib/echtzeitKarte.js, src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx… |
| e9965d7a5f gf38 L5 : migration 20261113432620 — ligne app_state_lese_rest ('state:gfleitlinien','*') pour AUS-06 (numéro A.mig …da2a, décision ba-24 …v29v) ; banc RLS ⑦ so | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432620_gf38_leitlinien_lese_rest.sql |
| dd8a57159c gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln n'ont pas de style (relecture visuelle, M3 17:10Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| f9eca0b9f5 gf38 L5 : GfLeitlinien — champs en .inp (plus d'aspect natif), marges 16 px, champ Schwelle 64 px, priorité en lecture enveloppée (pas de texte nu) — relecture | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfLeitlinien.jsx |
| 5839139f7c gf38 L5 : backup.js — state:gfleitlinien repliée sur la ligne existante de state:dokumentation_regeln (relecture M2.s-lib37 …sg6j : 0 ligne en plus, 2306 lignes | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |
| 31ba7fbe59 anciens 39 · A3 : au téléphone, le Bereich ouvert est ramené dans le cadre de la rangée (ModulBereiche, comme .ln-reiter) ; banc a3-bereich-aktiv-im-rahmen roug | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/gemeinsam/ModulBereiche.jsx |
| 6295d9404d lohnein T1 : Lohn › Einstellungen « zusätzlicher Lohn » — katalog (24 lignes T1), versions datées append-only, Verlauf, Vorschau, droit lohn.einstellungen_pfleg | PAS EN PROD | 262/262 lignes absentes de la prod et du 39, dans src/modules/lohn/components/LohnBereich.jsx, src/modules/lohn/einstellungen/LohnEinstellungen.jsx, src/modules/lohn/einstellungen/katalog.js, src/modules/lohn/einstellungen/regel.js… |

### a/u-app3-t34t45-1112@343e98cd34

Ordres qui la citent (derniers) : degz, ybk7, 98tt. Commits hors prod et hors 39 : 13. Sans fonction (bancs, notes, outils) : 9.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 670966bc74 T34 : tableau de bord métier (Lohn, Verwaltung, LN, Material) en module, lecture seule, derrière read_from["cockpit:metier"] AUS ; banc chiffres = sources | EN PROD | src/modules/cockpitMetier/CockpitMetier.jsx:15 @86cba9abef (93/93 lignes ajoutées présentes) |
| 9aada7bb80 T45 : page de lecture « entreprise vivante » + responsabilités (GF, Admin), module kennzahlenSchirm, chiffres = fonction ; interrupteur proposé read_from["audit | EN PROD | src/modules/kennzahlenSchirm/KennzahlenSchirm.jsx:15 @86cba9abef (75/77 lignes ajoutées présentes) |
| 939cfcec1c T34/T45 part App : imports l.225, CockpitMetier sous la Lage (l.5697), KennzahlenSchirm sous l'Audit-Mappe (l.5712) — remplacements seuls, derrière cockpit:meti | EN PROD | src/legacy/App.jsx:5697 @86cba9abef (2/2 lignes ajoutées présentes) |
| d39ff0aa8f T45 : droit de la page lu par istAdmin (sonder.vollzugriff, role_permissions) au lieu d'un nom de rôle ; faute-m3/ déplacé sous docs/ | EN PROD | src/modules/kennzahlenSchirm/logik.js:25 @86cba9abef (1/1 lignes ajoutées présentes) |

### a/train39b-1113@536a7f2678

Ordres qui la citent (derniers) : kuot, t8ai, o449. Commits hors prod et hors 39 : 12. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3459bf2f30 gf38 L1-L2 : Kontrolle je Abteilung (logique pure, Ampel, décisions par Abteilung, tuiles QM/Unterkunft/Koordination) — non monté, interrupteur gf:profil_v2 AUS | PAS EN PROD | 57/57 lignes absentes de la prod et du 39, dans src/modules/koordination/gfKontrolle.js |
| 3bc8e25b69 gf38 L2-L4 : Aufgabenblick + Kontrolle je Abteilung (GfCockpit : kachelDaten + 2 case sous gf:profil_v2 AUS, jeton M1 …e98w), fiche docs/schalter/gf-profil-v2.m | PAS EN PROD | 87/87 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/gfKontrolle.js |
| fac4b88736 gf38 L5 (WIP, 7 bancs d'inventaire rouges — décision demandée) : state:gfleitlinien + schreiben.leitlinien [master, chefin] (migration 20261113432570, numéro A. | PAS EN PROD | 133/133 lignes absentes de la prod et du 39, dans src/lib/roles.js, src/modules/koordination/components/GfKontrolle.jsx, src/modules/koordination/components/GfLeitlinien.jsx, src/modules/koordination/gfKontrolle.js… |
| b14f48c429 gf38 L5 : leitlinien après le commentaire R3.5.1 de dossier (retouche M1) ; 4 inventaires de domaines + leitlinien 58→59 avec raison (OUI M1 …z2sf) ; sim5 prouv | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/roles.js |
| 1c3dd1e60b gf38 L1-L4 : rouges de la passe 4 bis — classes ancre sans style retirées (data-anker reste), lignes épinglées de GfCockpit remises (lv-lose), ANKER-APP-A-POSER | PAS EN PROD | 4/5 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| 1959180d31 gf38 L5 : rouges de la passe 4 bis — JosanWahl au lieu du select natif, motif du bouton désactivé, clé dans ZUSATZ_BACKUP_KEYS (démo et sauvegarde), libellé gf_ | PAS EN PROD | 18/19 lignes absentes de la prod et du 39, dans src/lib/backup.js, src/lib/echtzeitKarte.js, src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfCockpit.jsx… |
| e9965d7a5f gf38 L5 : migration 20261113432620 — ligne app_state_lese_rest ('state:gfleitlinien','*') pour AUS-06 (numéro A.mig …da2a, décision ba-24 …v29v) ; banc RLS ⑦ so | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432620_gf38_leitlinien_lese_rest.sql |
| dd8a57159c gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln n'ont pas de style (relecture visuelle, M3 17:10Z) | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfAufgabenblick.jsx, src/modules/koordination/components/GfKontrolle.jsx |
| f9eca0b9f5 gf38 L5 : GfLeitlinien — champs en .inp (plus d'aspect natif), marges 16 px, champ Schwelle 64 px, priorité en lecture enveloppée (pas de texte nu) — relecture | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/modules/koordination/components/GfLeitlinien.jsx |
| 5839139f7c gf38 L5 : backup.js — state:gfleitlinien repliée sur la ligne existante de state:dokumentation_regeln (relecture M2.s-lib37 …sg6j : 0 ligne en plus, 2306 lignes | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/backup.js |
| 31ba7fbe59 anciens 39 · A3 : au téléphone, le Bereich ouvert est ramené dans le cadre de la rangée (ModulBereiche, comme .ln-reiter) ; banc a3-bereich-aktiv-im-rahmen roug | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/gemeinsam/ModulBereiche.jsx |

### a/l-perf-1111@3fadf21efd

Ordres qui la citent (derniers) : fkso, lxei, wwpk. Commits hors prod et hors 39 : 12. Sans fonction (bancs, notes, outils) : 8.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 402e01dfec l-perf : C1 (HUELLE_DAZU : ZentraleBand + DispoTeamLeiste) et P100-06 (chunkFehler.js#chunkFehlerArt) | EN PROD | src/lib/chunkFehler.js:86 @86cba9abef (3/3 lignes ajoutées présentes) |
| 441b10654d l-perf : C1b (kraftstoffVorladen : le repos n'est plus forcé) et l'URL demandée au relevé | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/lib/kraftstoffVorladen.js |
| c96aae8678 l-perf : C4 (la veille de version quitte le démarrage) et C2 (attribution par module) | PAS EN PROD | 9/10 lignes absentes de la prod et du 39, dans src/lib/imLeerlauf.js, src/main.jsx |
| 0bbd3ed3d4 l-perf : C4 — une VEILLE ne doit jamais être perdue (nachDemLaden garde la frist) | PAS EN PROD | 7/7 lignes absentes de la prod et du 39, dans src/lib/imLeerlauf.js, src/main.jsx |

### m3/fix-verw-2-reste-39-1113@f2213a7a23

Ordres qui la citent (derniers) : 644h, k9s8, yzop. Commits hors prod et hors 39 : 9. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 870115ebb7 AV-19 : la pièce retirée garde le motif et l'auteur (geloeschtVon/geloeschtGrund), la corbeille les montre | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/repository.js |
| 08c53d3c13 AV-20 : une seconde livraison PSA se signale (schonGeliefert), pas de second upsert, l'écran ne dit plus « gebucht » | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/repository.js |
| 98f5c50fcb AV-23 : la cloche d'échéance J-7 (et moins) passe en « hoch », J-30 reste « wichtig » | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/verwaltung/repository.js |
| 8d539a1ea8 AV-22 : une pièce Pflicht passée à « geprueft » sonne chez l'Einsatzleitung et le Lohn (freigabeMelden.js, sans nom de type) | PAS EN PROD | 14/14 lignes absentes de la prod et du 39, dans src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/freigabeMelden.js, src/modules/verwaltung/repository.js |
| b26b80ffc8 AV-08 : le nom masqué d'un type médical n'est plus réécrit (medizinOriginal.js : typMitStufe et dokumentTypSpeichern reprennent le vrai nom) | PAS EN PROD | 12/12 lignes absentes de la prod et du 39, dans src/modules/verwaltung/medizinOriginal.js, src/modules/verwaltung/medizinSicht.js, src/modules/verwaltung/plansperreFunktion.js, src/modules/verwaltung/repository.js |
| 2b2652fcf2 AV-16 (côté module) : la porte reste fermée au Teamleiter ; prédicat darfMitarbeiterEntfernen = la porte, pour le bouton « × » (A.u-app1) | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/verwaltung/mitarbeiterEntfernenDarf.js |
| 561f6b8012 AV-23 : priorité J-7 posée au point d'envoi du lot (ablaufPrioritaet.js), pour ne pas heurter les lignes de M1.ba-06 | PAS EN PROD | 11/13 lignes absentes de la prod et du 39, dans src/modules/verwaltung/ablaufPrioritaet.js, src/modules/verwaltung/repository.js |
| 7fc9c626d5 39 fix-verw-2 reste : 2 rouges neufs du 4 bis levés (perf-wp1, n471 ④), remplacés sur la même ligne | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/verwaltung/components/VerwaltungBereich.jsx, src/modules/verwaltung/repository.js |

### m1/ba-07-gf-1111@54d60e0245

Ordres qui la citent (derniers) : bhtc. Commits hors prod et hors 39 : 8. Sans fonction (bancs, notes, outils) : 4.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 802379d55b ba-07 F1 : Meine Aufgaben — pas de seconde boîte vide sous une liste vide, le texte du détail ne dit plus « links » (détail sous la liste sous 1020 px) | PAS EN PROD | 2/4 lignes absentes de la prod et du 39, dans src/modules/todo/components/AufgabePanel.jsx |
| ea7e2392f7 ba-07 F2 : Josan-Assistent — l'exemple du champ n'est plus « Was fehlt für meine Schicht? » pour un profil sans Schicht (Statistiker, bureau) | PAS EN PROD | 6/6 lignes absentes de la prod et du 39, dans src/modules/assistent/components/AssistentFrage.jsx |
| fe645237d0 ba-07 F4 : Kosten-Inventar — la cellule « Status » n'est plus vide (« ✓ Standard » au standard, « angepasst » sans droit d'écrire) | PAS EN PROD | 8/8 lignes absentes de la prod et du 39, dans src/modules/statistik/components/KostenInventar.jsx |
| 19941acb90 ba-07 F2 : platzhalterFrageId dans son propre fichier (eslint react-refresh) | EN PROD | src/modules/assistent/platzhalter.js:7 @86cba9abef (4/4 lignes ajoutées présentes) |

### m3/ln-ordre-w5-1112@a2d1512533

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 7. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 52be23d0c5 LN-ORDRE W2 (refusion sur phase 2 LN @361c6f4f88) sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr), entrée « Nach Tag », « Vor | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (48/49 lignes ajoutées présentes) |
| 0e10269cac LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SYNC 19:14Z …87cw) ; commit à part | EN PROD | src/styles/lnModul.js:30 @86cba9abef (4/4 lignes ajoutées présentes) |
| c6bf3ec98b LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |
| aadf1f73f9 LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach — ouvre la ligne complète du dossier (ses gestes, mêmes d | EN PROD | src/modules/ln/components/LnEingangTafel.jsx:30 @86cba9abef (14/14 lignes ajoutées présentes) |
| 55f6ffcf59 LN-ORDRE W6 (EN ATTENTE : zone réservée M2 + jeton src/styles sur les wagons dessous) sous AN ln:ordre_entscheid_ln : Annehmen/Korrektur/Archivieren du LN-Postf | EN PROD | src/modules/ln/lnOrdre.js:78 @86cba9abef (11/12 lignes ajoutées présentes) |
| 8d0ff47a55 LN-ORDRE W5 sous AN ln:ordre_unterschrift : un seul verbe « Zur Unterschrift senden » pour les deux boutons qui libèrent (LN-Postfach, Dokument-Schirm) ; état « | EN PROD | src/modules/dateien/components/DokumentAnsicht.jsx:1104 @86cba9abef (9/9 lignes ajoutées présentes) |
| e9de79d0e9 ln-ordre W6: l'ecran lit aussi "ein" (meme cle que la porte serveur umlauf-natur 2); fiche | EN PROD | src/modules/ln/lnOrdre.js:86 @86cba9abef (1/1 lignes ajoutées présentes) |

### m3/ln-ordre-w6-2-1112@e9de79d0e9

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 6. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 52be23d0c5 LN-ORDRE W2 (refusion sur phase 2 LN @361c6f4f88) sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr), entrée « Nach Tag », « Vor | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (48/49 lignes ajoutées présentes) |
| 0e10269cac LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SYNC 19:14Z …87cw) ; commit à part | EN PROD | src/styles/lnModul.js:30 @86cba9abef (4/4 lignes ajoutées présentes) |
| c6bf3ec98b LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |
| aadf1f73f9 LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach — ouvre la ligne complète du dossier (ses gestes, mêmes d | EN PROD | src/modules/ln/components/LnEingangTafel.jsx:30 @86cba9abef (14/14 lignes ajoutées présentes) |
| 55f6ffcf59 LN-ORDRE W6 (EN ATTENTE : zone réservée M2 + jeton src/styles sur les wagons dessous) sous AN ln:ordre_entscheid_ln : Annehmen/Korrektur/Archivieren du LN-Postf | EN PROD | src/modules/ln/lnOrdre.js:78 @86cba9abef (11/12 lignes ajoutées présentes) |
| e9de79d0e9 ln-ordre W6: l'ecran lit aussi "ein" (meme cle que la porte serveur umlauf-natur 2); fiche | EN PROD | src/modules/ln/lnOrdre.js:86 @86cba9abef (1/1 lignes ajoutées présentes) |

### a/d8-1114@0c43792ded

Ordres qui la citent (derniers) : w3u6, u63u, ik7w. Commits hors prod et hors 39 : 6. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 5c0e3da0be D8 étape 3 ① (20261113433070) : schicht_version_sync, schicht_storno_benachrichtigen, presence_genehmigt_pruefen sans zuweisungen sous read_from[d8:ohne_zuweisu | PAS EN PROD | 69/69 lignes absentes de la prod et du 39, dans supabase/migrations/20261113433070_d8_e1_schichten_presence_ohne_zuweisungen.sql |
| 756bec20c9 D8 étape 3 ③ (20261113433080) : push_nicht_stoeren_lage sans zuweisungen sous read_from[d8:ohne_zuweisungen] (AUS = aujourd'hui), garde d'ordre après 433070 ; b | PAS EN PROD | 34/34 lignes absentes de la prod et du 39, dans supabase/migrations/20261113433080_d8_e3_push_nicht_stoeren_ohne_zuweisungen.sql |
| cf6516177c D8 étape 6 : 433090 zuweisungen à l'arrêt pour les clients sous AUS (garde trg_000_d8_zu, interrupteur d8:zuweisungen_zu), banc + manifeste + ETAT-CIBLE | PAS EN PROD | 27/27 lignes absentes de la prod et du 39, dans supabase/migrations/20261113433090_d8_e6_zuweisungen_zu.sql |
| a383298640 433090 v2 : la garde laisse passer les écritures induites (pg_trigger_depth() > 1 : trg_50, cascade FK) — relecture s-droits37 ; banc ④ + mutant | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans supabase/migrations/20261113433090_d8_e6_zuweisungen_zu.sql |
| 0c43792ded D8 décision 4 : 433100 buero_tag_nicht_doppelt et 433110 ArbZG serveur relus sur schicht_zeilen.gemeldet_mitarbeiter_id, chacun sous son interrupteur AUS (d8:bu | PAS EN PROD | 116/116 lignes absentes de la prod et du 39, dans supabase/migrations/20261113433100_d8_buero_tag_schicht_zeilen.sql, supabase/migrations/20261113433110_d8_arbzg_schicht_zeilen.sql |

### m1/ba-20-t48-v2-1113@5eb5aae7b2

Ordres qui la citent (derniers) : wjzq. Commits hors prod et hors 39 : 5. Sans fonction (bancs, notes, outils) : 2.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 4a6ef0f6c4 T48 v2 : revert du revert 933279faf5 — le wagon T48 (Bautagebuch, migration 20261112418470, FAUTE-BTB-01) revient tel quel | PAS EN PROD | 264/627 lignes absentes de la prod et du 39, dans src/modules/bautagebuch/components/BautagebuchEintrag.jsx, supabase/migrations/20261112418470_t48_bautagebuch_eintrag.sql |
| e1b1bc61b9 T48 v2 : Bautagebuch — la liste « Art der Behinderung » passe par JosanWahl (Wortlaut 459), plus de <select> natif dans BautagebuchEintrag.jsx | AU 39 | src/modules/bautagebuch/components/BautagebuchEintrag.jsx:135 @e62014b12c (1/1 lignes présentes) |
| 78b28cefdb T48 v2 : migration renumérotée 20261112418470 → 20261113432260 (numéro d'A.mig …p1rb), git mv, corps intact | PAS EN PROD | 263/263 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432260_t48_bautagebuch_eintrag.sql |

### a/u-app1-f-1111@806a725da7

Ordres qui la citent (derniers) : kb0a. Commits hors prod et hors 39 : 5. Sans fonction (bancs, notes, outils) : 2.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 76948cd779 L-PERF-C2 ① : huit semeurs de démo (dateien, verwaltung, unterkunft, fahrgemeinschaft, buero, statistik, lohn, koordination) se chargent à la demande ; demoSpae | PAS EN PROD | 10/10 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| 3634482de5 L-PERF-C2 ② : Plan, Stunden (maDesign2) et SchichtDetail passent par faul() comme leurs voisins — hors du morceau de démarrage | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |
| 79c161dd4d u-app1-f : P095-F3 sans clé dupliquée (même remplacement que h aacb213850, no-dupe-keys rouge eslint en prod) | EN PROD | src/legacy/App.jsx:13614 @86cba9abef (1/1 lignes ajoutées présentes) |

### m3/t46-1112@a56d1a588f

Ordres qui la citent (derniers) : 0z6x, yxls, ckqk. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 2.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| bb7ddfba48 T46 : l'anneau par module et l'invitation de la premiere fois, derriere un interrupteur ETEINT | PAS EN PROD | 45/68 lignes absentes de la prod et du 39, dans src/modules/tutorial/TutorialEinladung.jsx, src/modules/tutorial/phase2.js |
| a250765dce T46 : l'interrupteur et l'invitation vivent dans tutorial-integriert, le dossier de la phase 2 | EN PROD | src/modules/tutorial-integriert/TutorialEinladung.jsx:25 @86cba9abef (45/45 lignes ajoutées présentes) |

### m3/ln-ordre-w3-2-1112@aadf1f73f9

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 52be23d0c5 LN-ORDRE W2 (refusion sur phase 2 LN @361c6f4f88) sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr), entrée « Nach Tag », « Vor | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (48/49 lignes ajoutées présentes) |
| 0e10269cac LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SYNC 19:14Z …87cw) ; commit à part | EN PROD | src/styles/lnModul.js:30 @86cba9abef (4/4 lignes ajoutées présentes) |
| c6bf3ec98b LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |
| aadf1f73f9 LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach — ouvre la ligne complète du dossier (ses gestes, mêmes d | EN PROD | src/modules/ln/components/LnEingangTafel.jsx:30 @86cba9abef (14/14 lignes ajoutées présentes) |

### m3/d15-rendu-39-1113@b8085ba7d7

Ordres qui la citent (derniers) : t2cj, r1zt, 30e4. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 3.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 88a4769295 D15 rendu nav37b : onglet actif des droits = classe « on » du .seg (la pastille suit le contenu) ; intro « Einzelne Personen » à 0.9em comme les textes voisins | PAS EN PROD | 2/2 lignes absentes de la prod et du 39, dans src/modules/rechte/RechteJeKonto.jsx, src/modules/rechte/RechteMatrix.jsx |

### m2/s-koord-d3-39-1113@d1daac97e4

Ordres qui la citent (derniers) : 1qpl. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 5b5c6d0fff D3 (39) R3 koord / T1 : défait le revert cbe1cb245d en UNE migration 20261113432920 (corps final 135400, numéro A.mig vyqf) sous la clé AUS koordination:aufgabe | PAS EN PROD | 97/97 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432920_t1_koord_aufgaben_garde.sql |
| 6376bb932d D3 (39) v2 option A : T1 derrière la porte C15 e18_01 (koord_t1_urteil), clé read_from retirée ; bancs t1* sur la porte | PAS EN PROD | 64/64 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432920_t1_koord_aufgaben_garde.sql |
| 333749d670 D3 (39) : rechteKatalog.js — SERVER_GEPRUEFT_WENN_SCHARF.e18_01 (koordination_ueber, pruefung_aufheben), ligne remplacée (285 = 285) ; c15-e21 vert, ciblés 49/4 | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/lib/rechteKatalog.js |

### m1/ba-13-t06-37-1113@94e6a0b13a

Ordres qui la citent (derniers) : ohoj. Commits hors prod et hors 39 : 4. Sans fonction (bancs, notes, outils) : 2.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| d2638c85e5 t06 : migration 20261112418450 → 20261113432320 (numéro A.mig, corps inchangé, md5 8c131fc3) | EN PROD | supabase/migrations/20261113432320_t06_urlaub_aenderung_garde.sql:27 @86cba9abef (137/137 lignes ajoutées présentes) |
| 26d9e14cb8 t06 : MaUrlaubAenderung — Von/Bis par DatumFeld au lieu d'un input date nu (agenten-datumfeld ③ vert ; même onChange, min, max) | EN PROD | src/modules/abwesenheit/components/MaUrlaubAenderung.jsx:59 @86cba9abef (2/2 lignes ajoutées présentes) |

### m4/r-paie-ld7-39-1113@11e86fb780

Ordres qui la citent (derniers) : ofh0. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 2.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| ce0966f5ff L-D7 v2 (20261113433000, numéro A.mig) : droit lohn.freigabe_brutto_lesen donné à tous les porteurs de lohn.select à la pose (forme AUS), lesematrix + eigen_spe | PAS EN PROD | 25/25 lignes absentes de la prod et du 39, dans src/lib/kvEigen.js, supabase/migrations/20261113433000_ld7_lohnfreigabe_brutto_recht.sql |

### m3/t31-t32-reste-38-1113@133a11abf9

Ordres qui la citent (derniers) : fcxp. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 07e9b202e8 T31 reste : interrupteur ui:barrierefrei (AUS = {} partout) — aide gemeinsam/barrierefrei.js (bezug : étiquette ↔ champ ; klickZeile : ligne au clavier) ; 19 ét | PAS EN PROD | 56/56 lignes absentes de la prod et du 39, dans src/modules/antraege/components/SonstigeAntraegeBereich.jsx, src/modules/fuhrpark/components/FuhrparkBereich.jsx, src/modules/gemeinsam/barrierefrei.js, src/modules/kraftstoff/components/KraftstoffAnfrage.jsx… |
| 9f65592ed8 T31 reste (MaPlan, wagon monté) : les 2 fenêtres du MA-Plan et leurs « × » sous ui:barrierefrei (fenster/schliessen ; src/lib/dialogFokus.js repris à l'identiqu | PAS EN PROD | 31/45 lignes absentes de la prod et du 39, dans src/lib/dialogFokus.js, src/modules/fuhrpark/suche/FuhrparkSuche.jsx, src/modules/gemeinsam/barrierefrei.js, src/modules/ma/MaPlan.jsx |
| 671f854bd3 T31 reste : MaPlan remis à l'état base — t36/e1-maplan-gleicher-text épingle la fonction octet pour octet (rouge neuf évité, épingle intacte) ; fenster/schliess | EN PROD | src/modules/ma/MaPlan.jsx:762 @86cba9abef (14/14 lignes ajoutées présentes) |

### m3/ln-ordre-w1-2-1112@c6bf3ec98b

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 52be23d0c5 LN-ORDRE W2 (refusion sur phase 2 LN @361c6f4f88) sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr), entrée « Nach Tag », « Vor | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (48/49 lignes ajoutées présentes) |
| 0e10269cac LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SYNC 19:14Z …87cw) ; commit à part | EN PROD | src/styles/lnModul.js:30 @86cba9abef (4/4 lignes ajoutées présentes) |
| c6bf3ec98b LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis » quittent l'écran, LnKopf dit aussi « ohne RE » ; band | EN PROD | src/modules/ln/components/LnKopf.jsx:20 @86cba9abef (13/14 lignes ajoutées présentes) |

### m2/fix-plansperre-client-2-1111@b7cd07dc23

Ordres qui la citent (derniers) : w6iu. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 58a3476f36 Plansperre client : le refus nicht_planbar dit en allemand, jamais rejoué | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/data/repositories/planung.js, src/modules/papierkorb/logic.js |
| b7cd07dc23 Plansperre client 2 : drapeau local sous interrupteur, refus nicht_planbar de la voie KV reconnu | PAS EN PROD | 25/25 lignes absentes de la prod et du 39, dans src/data/repositories/planung.js, src/supabase.js |

### m1/ba-ordres-1111@b4d51820ec

Ordres qui la citent (derniers) : 0vnu. Commits hors prod et hors 39 : 3. Sans fonction (bancs, notes, outils) : 3.


### m3/r2-purge-38-1113@e29b453286

Ordres qui la citent (derniers) : d6zw, s3qh, kuot. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| b909d071fb T38/R16 · R2 : la rétention S2 ne casse plus la chaîne — sceau « purge » (migration 20261113432380) | PAS EN PROD | 126/126 lignes absentes de la prod et du 39, dans supabase/migrations/20261113432380_t38r16_s2_purge_siegel.sql |
| e29b453286 R2 purge (39) : migration renumérotée 432790 → 433130 (A.mig …mtww, numéro inscrit ; corps inchangé md5 cbbaebe6) ; clé du manifeste renommée, vergleich 0 ; ban | PAS EN PROD | 126/126 lignes absentes de la prod et du 39, dans supabase/migrations/20261113433130_t38r16_s2_purge_siegel.sql |

### m3/ln-ordre-w2-2-1112@0e10269cac

Ordres qui la citent (derniers) : —. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 52be23d0c5 LN-ORDRE W2 (refusion sur phase 2 LN @361c6f4f88) sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr), entrée « Nach Tag », « Vor | EN PROD | src/modules/ln/components/LnBereiche.jsx:12 @86cba9abef (48/49 lignes ajoutées présentes) |
| 0e10269cac LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SYNC 19:14Z …87cw) ; commit à part | EN PROD | src/styles/lnModul.js:30 @86cba9abef (4/4 lignes ajoutées présentes) |

### m3/design-stamm5-39-1113@568eb9e620

Ordres qui la citent (derniers) : 6gyk, 034v. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 1e3993190c design-stamm-5 : StammdatenSchirm — 2 fontSize:13 → var(--fs-md), 3 champs Kraftstoff en lecture par ZahlFeld (virgule) ; dispense T36 levée dans design.schrift | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/stammdaten/StammdatenSchirm.jsx |

### m2/lohn-entscheide-1111@f430fb0cae

Ordres qui la citent (derniers) : hjo0. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 38ee7bc655 m2 zéro lohn-lib : le refus Büro « 07:00–07:00 » nomme sa cause ; Fronleichnam 2026 prouvé par la liste réglable | PAS EN PROD | 6/7 lignes absentes de la prod et du 39, dans src/modules/lohn/buero.js, src/modules/lohn/bueroPlausi.js |
| f430fb0cae m2 lohn-entscheide : décisions Lohn du propriétaire (A–G), chacune derrière son interrupteur AUS | PAS EN PROD | 79/80 lignes absentes de la prod et du 39, dans src/lib/echtzeitKarte.js, src/lib/lnAbgleich.js, src/lib/lnOptimierung.js, src/lib/lohn.js… |

### m2/design-stamm5-refus-1112@743ee530fd

Ordres qui la citent (derniers) : eoo2, 6gyk. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 1e3993190c design-stamm-5 : StammdatenSchirm — 2 fontSize:13 → var(--fs-md), 3 champs Kraftstoff en lecture par ZahlFeld (virgule) ; dispense T36 levée dans design.schrift | PAS EN PROD | 5/5 lignes absentes de la prod et du 39, dans src/modules/stammdaten/StammdatenSchirm.jsx |

### m1/ba-01-edge-version-1112@4344852522

Ordres qui la citent (derniers) : u6rp. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| f72f57f28f ba-01 edge 1: FUNKTION_VERSION montée (admin-accounts v17, notify v13, backfill v2 — après AUS-02..05) + registre d'empreintes et banc | PAS EN PROD | 35/35 lignes absentes de la prod et du 39, dans supabase/functions/FUNKTION_VERSIONEN.json, supabase/functions/admin-accounts/index.ts, supabase/functions/backfill/index.ts, supabase/functions/notify/index.ts |

### a/perf-plan-2-verlauf-1111@78bc3693bc

Ordres qui la citent (derniers) : k6j3. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 78bc3693bc perf-plan-2 · verlaufTabelle.js : une lecture de domaine se sert de la lecture entière déjà en vol (non tronquée, même bis, von antérieur, sans ref) — un seul v | PAS EN PROD | 9/9 lignes absentes de la prod et du 39, dans src/lib/verlaufTabelle.js |

### a/chef-uniques-magold-1111@7bbb5a99e1

Ordres qui la citent (derniers) : 7ebz. Commits hors prod et hors 39 : 2. Sans fonction (bancs, notes, outils) : 1.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 7bbb5a99e1 ma-gold (M3.chef-css) : src/styles/ma-app.js:738 sous-titre du bouton or « QR-Code scannen » sans opacity:.75 (3,62 -> 5,32:1 de jour), generateur palette-zu-mo | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/styles/ma-app.js |

### m3/wip-b5-kuerzung-1113@3e4916fc11

Ordres qui la citent (derniers) : ktg1, 71t8. Commits hors prod et hors 39 : 1. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 3e4916fc11 hotfix B5 (préparé, non posé) : lohn:urlaub_kuerzung_ausblenden (AUS) — sous AN, le Lohn-Monat ne montre plus la réduction au prorata du droit à l'Urlaub | PAS EN PROD | 3/3 lignes absentes de la prod et du 39, dans src/modules/lohn/abwesenheitHinweise.js, src/modules/lohn/components/AbwesenheitHinweise.jsx |

### m3/t50-38-voie-i-1113@6e517939a5

Ordres qui la citent (derniers) : 58gp. Commits hors prod et hors 39 : 1. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| b998ac95aa T50 (38) voie (i), commit separe : kraftstoffRepository.chatZuruecknehmen sous interrupteur AUS (kraftstoff:chat_zuruecknehmen), fiche et banc | PAS EN PROD | 24/27 lignes absentes de la prod et du 39, dans src/modules/kraftstoff/chatZuruecknehmen.js, src/modules/kraftstoff/repository.js |

### m3/t45-37-1113@e7ad8b75dc

Ordres qui la citent (derniers) : 2ewz, 4ele. Commits hors prod et hors 39 : 1. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| e7ad8b75dc T45 (train 37) : import STATIQUE de KennzahlenSchirm à la l.699 (remplacement, jeton …medl) au lieu de faul() — aucun fichier de plus sous assets/ (borne 140, k | PAS EN PROD | 1/1 lignes absentes de la prod et du 39, dans src/legacy/App.jsx |

### m3/css-ma-1111@ff23b4da2d

Ordres qui la citent (derniers) : 7ifm, n1aa, qloh. Commits hors prod et hors 39 : 1. Sans fonction (bancs, notes, outils) : 1.


### m2/fix-nach-versand-client-1111@6578e2aa0a

Ordres qui la citent (derniers) : w6iu. Commits hors prod et hors 39 : 1. Sans fonction (bancs, notes, outils) : 0.

| fonction (commit et message) | verdict | preuve |
|---|---|---|
| 6578e2aa0a Schicht nach dem Versand : sous "an", le client juge comme le serveur | PAS EN PROD | 11/11 lignes absentes de la prod et du 39, dans src/modules/bestaetigung/befehle.js, src/modules/einsatzsteuerung/nachVersandStreng.js, src/modules/einsatzsteuerung/planSenden.js, src/modules/maDesign2/plan/Plan.jsx |
