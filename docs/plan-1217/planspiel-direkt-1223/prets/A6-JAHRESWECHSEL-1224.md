# Jahreswechsel des Urlaubs et deux ordres de Wily (A6, 24.12.2026)

Branche `c4/josan-urlaub-31-1224`, base `c4/zug30-stand-1805`, avec 8a760bd463e. Aucune migration, aucune clé neuve.

## « Jahreswechsel buchen » pour le 31.12. : oui, avec cette branche en ligne
App montée, horloge au 02.01.2027, clés de la production (`CLES-PROD-1800.json`), 12 comptes inventés, attentes calculées à la main : 12 sur 12. Une deuxième ouverture ne change rien.

| Cas | Übertrag | Rest 2027 |
|---|---|---|
| Demi-journées : 28 − 10,5 | 17,5 | 45,5 |
| Départ le 31.08.2026 | 13 | 13 |
| Départ le 30.09.2026, droit saisi à la main | 8 | 8 |
| Départ le 31.03.2027 | 4 | 10 |
| Entrée le 01.07.2026 | 8 | 32 |
| Entrée le 01.07.2026, droit saisi à la main | 8 | 32 |
| Ancien report 5, dont 3 pris avant le 01.04. | 19 | 43 |
| Congé à cheval sur le 31.12. (5 jours en janvier) | 14 | 37 |
| Deux jours pris en trop | 0 | 24 |
| Malade avec AU pendant deux jours de congé | 21 | 45 |
| Temps partiel à partir du 01.01.2027 | 18 | 30 |
| Compte déjà en 2027 | 3 | 26 |

## La faute trouvée
Une personne partie en 2026 recevait un droit entier neuf en 2027 (24 jours). **Sans cette branche, ne pas cliquer sur « Jahreswechsel buchen » s'il reste une personne partie dans la liste.** Corrigé dans `urlaubAnteilig.js` et `urlaubJahresregeln.js`. Un compte déjà passé en 2027 avec un droit laissé vide s'affiche juste de lui-même.

## À savoir
Deux jours pris en trop en 2026 ne sont pas retirés de 2027 : le report s'arrête à 0. C'est la décision notée le 23.12. ; pour les retirer, on tape le report négatif à la main.

## Les ordres, exécutés après « Ja » : 28 sur 28 au banc (17 questions, 11 ordres)
- « Trag eine Krankmeldung für … ein, vom … bis … »
- « Trag Urlaub für … ein, vom … bis … », et sans verbe : « Urlaub für … vom … bis … »
- « Bereite die Genehmigung eines Urlaubs vor » : montre la demande la plus ancienne et l'accorde après « Ja ». Avant, l'écran s'ouvrait seulement.
- Sans nom ni dates, Wily demande ce qui manque.

## Rejouer
`KARTE=… BANK_TMP=… node scripts/planspiel-abnahme-1222/jahreswechsel-1224.mjs`
`KARTE=… BANK_TMP=… node scripts/smart-fragen-1223/personal-wahr-1224.mjs`

## Rouges déjà sur zug30-stand-1805 (19, les mêmes noms, pas de cette branche)
- src/__tests__/audit-knopf-ohne-grund.test.js > Audit — un bouton qui refuse doit dire pourquoi (S38) > aucun bouton ne refuse pour une règle ou un état sans le dire
- src/__tests__/c2-cycles/cycles-scenes-1219.test.js > C2-GARDE-CYCLES · ② graphe statique : cycles, portes, appels au chargement > chaque cycle atteint est nommé (propriétaire) ; a
- src/__tests__/c2-cycles/cycles-scenes-1219.test.js > C2-GARDE-CYCLES · ② graphe statique : cycles, portes, appels au chargement > les portes des cycles connus ne changent pas (une p
- src/__tests__/c2-inventar-outils-1219.test.js > I154l (C) — relevé statique des outils de docs/ et tests/ > --check vert, 44 lignes de table, 0 accès de paie
- src/__tests__/c2-inventar-outils-1219.test.js > I154l (C) — relevé statique des outils de docs/ et tests/ > contre-épreuve : un relevé altéré rougit --check
- src/__tests__/c3-dossier-audit-3-1219/dossier-audit-3-1219.test.jsx > ③ gardes > DossierSchirm.jsx, DispoChatFaeden.jsx (garde ma-chat-sprache-ui ⑥) et les fichiers épinglés into
- src/__tests__/c3-dossier-audit-3-1219/dossier-audit-3-1219.test.jsx > ③ gardes > KommTeam.jsx : même nombre de lignes que 96a863913d, chaque ligne changée porte la clé
- src/__tests__/css-seitenweit-1223/css-seitenweit.test.js > CSS : aucune règle ne vise toute la page > toutes les sources : rien hors de la liste fermée, et la liste est encore vraie
- src/__tests__/eventlog-direkt-garde.test.js > garde : tout fichier de scripts/ qui nomme le journal est fermé ou lecteur listé > la liste est EXACTE dans les deux sens : chaque fichi
- src/__tests__/fix-gros1-1208/lohn-schirm.test.jsx > AUS · l'écran rendu est celui d'avant, octet pour octet > md5 des six rendus = la base
- src/__tests__/lauf4/kontrollen.test.js > LAUF 4 · les essais du Gate Sweep (Wortlaut 541) > ⑦ chaque motif cité se lit à sa ligne de source
- src/__tests__/profils-1111/verw-c-sondes.rouge.test.js [ src/__tests__/profils-1111/verw-c-sondes.rouge.test.js ]
- src/__tests__/q9-textes-garde-1213.test.jsx > ① aucun message technique brut à l'écran > dans tout src (hors paie) : aucun
- src/__tests__/q9-textes-garde-1213.test.jsx > ② aucune taille de police hors de l'échelle --fs-* (rem, pt, raccourci font:) > dans tout src (hors paie) : aucune
- src/__tests__/start-ma-leicht-1223/start-ma-leicht.test.js > le démarrage du Mitarbeiter ne tire pas le bureau > la réserve hors ligne du Service Worker : sans le bureau, et elle att
- src/__tests__/w4/q-seed-patch02-ohne-prod-wirkung.test.js > PATCH 02 (NACH_W4 lot J) — sans effet en prod > ② le bloc W4 tiré du code est byte-égal à la migration posée 2026102
- src/__tests__/w4/q-seed-patch02-ohne-prod-wirkung.test.js > PATCH 02 (NACH_W4 lot J) — sans effet en prod > ④ le bloc W4 du code est le même avec ou sans le patch
- src/lib/__tests__/neu-unten-1221.test.jsx > ④ le montage > App.jsx et les fichiers épinglés : non touchés
- src/lib/__tests__/titel-normal-ma-1222.test.js > ③ les hôtes contre h90 > MaKopfTor.jsx : l'import et la feuille après KopfSlotPlatz
- src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js > W4 — die Rückfall-Listen des Codes sind der Standard des Katalogs > lohn.select in modules/assistent/wissen/fragen-quelle
