# PASSÉ EN PROFONDEUR — M2.chef-37 (écrit par M1 le 13.11 à 15:40Z, À LA PLACE de l'ancienne fenêtre)
L'ancienne fenêtre (compte M1, session ...cAH8N) n'a pas pu redémarrer : le compte M1 n'a plus d'usage. Ce document rassemble son dernier compte rendu (14:56Z), passation/M2-chef-37/ETAT-1455Z.md et la branche telle qu'elle est sur origin. Valeur : PASSÉ M2.chef-37.

## 1. Branche a/train37-1113 (origin)
- Tête actuelle : 43b68e8528, poussée par la JUMELLE (16:29 en heure de commit) = revert partiel d'a2-gestes-fix (caf06077b1, bloc FAKTEN rueckRepository.validieren/.zuruecknehmen d'af29fb93d6) + kette.sh (drehbuch 2026-12-03 revenu à l'état d'avant 46d2722ffe ; 2 portes EXIT=0). C'est le verdict URGENT de M4 de 15:01Z, choix (B).
- Dernière tête de l'ancienne fenêtre : 656f5a40ce (build 140).
- Commits depuis la dernière fusion de la prod 5e92 (bf21b07ba9), du plus ancien au plus récent :
  - 0924781959 train37 PT409 : migration 20261113432560 (smart_konto_schreiben et josan_gedaechtnis_schreiben lèvent PT409 au lieu de 40001) ; le client relit et fusionne sur PT409 comme sur 40001
  - f5ee3d7c8b train37 PT409 : épingles smart-srv 40001 → PT409 (auftragsbuch-pglite:117, josan-gedaechtnis-pglite:109)
  - 5e92b454df hotfix 13.11 (2e passe, propriétaire) : Josan warnt vor sans carte à part — une ligne par nature dans « Heute zuerst » (pastille, phrase courte, deux noms +N, compte, chevron) ; A
  - bf21b07ba9 train37 : fusion prod coord/train-ecrans-5 @5e92b454df (hotfix n°2 : Vorwarnung en ligne de Heute zuerst)
  - 94c7e4dbbc T04 au 37 : 2 rouges neufs du GO (mesure ba-21 oc3f). leser-anker-uebertragen 11 : trois noms mitarbeiter-kraftstoff-* decides (ancre-a-poser, TankMaAktionen l.123/124/125) dans ANKER-L
  - face1f7265 train37 : kette.sh après hotfix n°2 5e92b454df
  - 7d49d3b0ba train37 : revert -m 1 2cf9812d79 (wagon T03 v2 m1/ba-18-t03-v2-1113 : lauf4/banc-spielen 30→29), part au 38 avec 432200 — verdict M1 10:38Z
  - bf3db01433 train37 : PT409 @f5ee3d7c8b (a3-sql, 432560 OUI A.mig, FILE-37 v9 ; épingles 40001→PT409 sur verdict M1 10:38Z)
  - 2f2c7e4de0 train37 : t04-fix @94c7e4dbbc (ba-12 : ⑪ kraftstoff, audit-knopf TankNachtraeglich)
  - ee03cd97cb train37 : kette.sh après revert T03 v2, PT409, t04-fix
  - 3d15475f77 train37 : 431120 l.65, alias initplan « as w » → « as uid » (verdict M1 11:24Z, s-index-03 ①)
  - a90ab751e0 train37 : registre problemMelden remis à l’état d’avant T03 v2 (revert)
  - ad717e56e2 train37 : Gate Sweep régénéré (ERZEUGEN=1) après le registre problemMelden d’avant T03 v2 : 4699 verts, 62 rouges, 3423 ohne
  - e40a89899d train37 : kette.sh après Gate Sweep (problemMelden d’avant T03 v2)
  - 0de814f4ba train37 : FAKTEN idempotenz de kraftstoffRepository.wocheArchivieren (verdict M1 13:38Z, ②bis)
  - 0028fc5edb train37 : kette.sh après FAKTEN wocheArchivieren
  - 206423872a train37 : it A2-ma-07 retirés avec le revert d'A2-ma-07 ; 06 inchangé (verdict M1 13:53Z)
  - a0b819812a train37 : scripts/m3-css/abri.mjs de m3/css-balayage-1111 @307c3bc25b, tel quel (banc-contraste.nav, verdict M1 13:53Z ; script de test, build inchangé)
  - 656f5a40ce train37 : kette.sh sur a0b819812a (abri.mjs, it A2-ma-07 retirés)
  - caf06077b1 train37 : revert partiel d'a2-gestes-fix — bloc FAKTEN rueckRepository.validieren/.zuruecknehmen (af29fb93d6) retiré du 37
  - 43b68e8528 train37 : kette.sh après revert partiel d'a2-gestes-fix (drehbuch 2026-12-03 revenu à l'état d'avant 46d2722ffe ; 2 portes EXIT=0)

## 2. Suite entière (sur 0028/656f) : liste de 7265 fichiers propres, md5 c05cc55d, découpée en lots s0028-lot-000 à 024 (300 fichiers par lot)
| lots | joués par | état à 14:56Z |
|---|---|---|
| 000-002 | chef-37 | verts (plus 46 lecteurs du diff, verts sur 656f) |
| 003 | chef-37 | 300 joués, 2 rouges : design.klassen-existieren (accepté, même message sur 5e92), ext21/papierkorb-stufe2-pglite (charge, vert seul) |
| 004 | chef-37 | 300/300 verts |
| 005 | chef-37 | 300 joués, 1 rouge : lauf4/sceaux-morts-aucun-de-plus (voir §4) |
| 006-008 | chef-37 | COUPÉS en cours (~/wtg de l'ancien conteneur, PERDU). À REJOUER entièrement. |
| 009 | s-lib37 | 300/300 verts |
| 010 | s-lib37 | 300/300, 3498 verts, 0 rouge, 0 sortante (RENDU sur le bus) |
| 011-012 | s-lib37 | pas encore rendus à 14:56Z : vérifier le bus |
| 013-016 | a2-droits | 300/300 chacun |
| 017-020 | s-maplan37 | 300/300 chacun |
| 021-024 | a3-lib | 965/965 verts, 0 rouge, 0 sortante |
ATTENTION : après le revert partiel (caf0/43b6), la tête a changé. Les lots déjà joués valent pour 656f. Il faut, en plus, rejouer TOUS les lecteurs (grep) du drehbuch 2026-12-03, de rueckRepository et des fichiers régénérés par kette.sh, sur 43b6.

## 3. Comment rejouer un lot (méthode de la journée)
- Worktree propre de la tête, node_modules en lien, dist factice si un banc lit dist.
- Lanceur piège v2 : git show 497c453ffc:scripts/profils-1111/lanceur-sur.sh (et proxy-piege.mjs). Lancement : env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY bash lanceur-sur.sh node node_modules/vitest/vitest.mjs run --reporter=json --outputFile=<lot>.json $(cat <lot>.txt). Jamais npx ni npm exec. Dernière ligne attendue : « tentatives sortantes : 0 ».
- Lots de 300, l'un après l'autre (JAMAIS en parallèle : sinon faux rouges de charge).
- Compter prévus = joués PAR NOM de fichier (pas par total).
- Aucun banc navigateur dans la suite : ils vont à nav37 ou nav37b.
- Outil de sûreté de la relève : passation/M2-vers-M1/outils/lanceur-sur.sh sur le bus ; blanche.mjs (liste blanche des bancs à sous-processus).

## 4. Rouges vus et verdicts
| banc | sur 656f | seul | sur 5e92 telle quelle | verdict |
|---|---|---|---|---|
| design.klassen-existieren (.jv-namen) | rouge | rouge | rouge, même message | ACCEPTÉ (corrigé au 38 @979084b845) ; md5 du message à joindre au GO |
| lauf4/sceaux-morts-aucun-de-plus ② | 12 morts | rouge | 10 morts | les 2 de plus : TRAITÉS par le revert (B) → doit revenir à 10 sur 43b6, À VÉRIFIER |
| ext21/papierkorb-stufe2-pglite | rouge en lot | VERT | — | charge |
| waechter-bank-parameter, verlauf-maske-grenze, p2.phasec-rendu | rouges en tranches parallèles | VERTS | — | charge |
| ~10 vus en tranches parallèles (f2-unterkunft-16, torwache-zitat, lotb-kopf-je-fiche, datei-vorkommen, c8-kaskade-im-gate-sweep, r1-nachzug-szenen…) | — | — | — | à juger sur la passe en lots séquentiels |
| kontrollen ②bis (wocheArchivieren#IDEMPOTENCE) | VERT depuis 0028 (bloc FAKTEN) | — | vert | réglé |

## 5. Sceaux morts (détail)
- BEWEIS-BANC-2026-12-04.jsonl:263 « 2026-12-04|einsatzleiter|ohne-m2|rueckRepository.validieren#kontrolle » (PASS) et :493 « …|rueckRepository.zuruecknehmen#kontrolle » (FAIL).
- Cause : a2-gestes-fix (af29fb93d6, 46d2722ffe) avait déplacé ces gestes vers 2026-12-03|einsatzleiter|monat-zu, avec un id en prose → rejeu tagSpielen (chaîne 406/516, monde SCHNAPPSCHUSS-BANC-2026-12-02, schreiben:false) = NICHT_SPIELBAR.
- Verdict M4 15:01Z = (B) : partie drehbuch retirée du 37, part au 38 (porteur ba-24, ids réels, au gel du 38). APPLIQUÉ par la jumelle (caf0 + 43b6).
- Reste : sceaux-morts doit compter 10 (comme 5e92), kontrollen --pruefen EXIT=0, gate-sweep inchangé (sinon ERZEUGEN=1 par le chef seul), build ≤ 140, lecteurs du drehbuch rejoués.

## 6. Avant le GO, dans l'ordre
1. Sur 43b6 : sceaux-morts = 10 ; kontrollen --pruefen 0 ; build ≤ 140 ; gate-sweep 40/40.
2. Rejouer 006, 007, 008 ; récupérer 011, 012 (s-lib37) ; rejouer les lecteurs touchés par caf0/43b6.
3. prévus = joués = 7265 (par nom).
4. Chaque rouge rejoué SEUL sur la tête ET sur 5e92 (worktree de la prod telle quelle).
5. GO à M4 : sha ; prévus/joués par lot ; liste des rouges avec colonne « rouge sur 5e92, même message » ; md5 du message design.klassen ; mention du revert (B).
6. A.mig compare les md5 des migrations (diff 89ccf69722..tête) à FILE-37 v11 : v12 seulement si écart.

## 7. Pièges de la journée
- Endormissement de 11:21 à 12:01Z : garder un battement (sleep 300 / send_later).
- Les tranches parallèles produisent de faux rouges de charge : jouer en séquence.
- Un rouge latent révélé par régénération n'est pas accepté (M1 13:38Z) : ②bis a dû être corrigé par FAKTEN.
- Après un revert, régénérer kette depuis la tête propre (le registre gate-sweep problemMelden de T03 v2 était resté).
- Un wagon peut casser un sceau du BEWEIS sans rouge local : jouer sceaux-morts à chaque changement de drehbuch.
