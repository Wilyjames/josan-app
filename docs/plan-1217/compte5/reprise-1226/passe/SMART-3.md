# SMART-3

Écrit le 26.12.2026 vers 12:20. Fenêtre ZWILLING-SMART-3. Tout est poussé. Les heures sont celles de Berlin.

| | Branche | Tête (sha complet) |
|---|---|---|
| App | `c4/zwilling-smart-3b-1224` | `ab68ac2010db82e3a7c9abf9df4edecfeed1116e` |
| Page | `c4/smart3-leitstand-1226` | `976249545c7fe4e43effd99078f44993585a6842` |
| À moitié fait | `c4/smart3-halb-1226` | `8b20ddeeb4770fc394470334ff40f4190cb711c9` |

## 1. Qui je suis : mission, ordres
**Mission** : le calcul du Zwilling : Ersatzpläne de la nuit, Ersatz immédiat, preuve après l'appui, réglages, et quatre des neuf moteurs (Absicherung, Mehrkosten, Autopilot, Erfahrung). COORD seul met en ligne, pose les migrations et allume les clés.

**Le Chef, dans cette fenêtre, mot pour mot :**
1. « execute »
2. Il a recopié ma liste d'essais rouges et de choses pas faites, et a écrit : « coŕrige tt »

**Le Chef, transmis par COORD, dans l'ordre :**
- 24.12., 23:08 : chaque problème du Zwilling se règle avec un bouton (texte : `compte4/reprise-1224/ZWILLING-LOEST-1224.md`).
- 25.12. : « ok fait le concept » (`DOSSIER-SMART-1225.md`). Ma part : la preuve après l'appui. « eingetragen / gesendet / zugesagt / geprüft » séparés ; un problème qui revient rouvre le dossier ; une lecture ratée n'est jamais une réussite.
- 25.12., 09:17 : le réglage du Zwilling à 100 %, tout relié (`REGLER-100-1225.md`).
- 25.12., 14:52 à 14:56 : « Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. Et il faut laisser aussi la possibilité de pouvoir les paramétrer dans tous les modes, même automatique. […] de façon standard, il ne doit rien faire automatiquement. » et « Pourquoi tu leur enlèves ces droits alors que c'est leur travail ? »
- 25.12., 15:30 : « Il faut optimiser tous les 9 moteurs, ultra performants, ultra précis, juste. » But donné par COORD : première réponse sous 200 ms au bureau, sous 500 ms au téléphone.
- 26.12., 11:35 : le Zwilling devient un vrai poste de pilotage (`ZWILLING-LEITSTAND-1226.md`). À moi C et G : les neuf instruments, l'âge du chiffre, ce qui manque.
- 26.12., 11:48 : tout s'arrête, passation.

**COORD, à respecter** : un appui règle, sans étape en plus ; tous les boutons d'un dossier ; rien d'automatique vers un client ni vers Lexoffice ; aucun niveau changé par une fenêtre ; essais PGlite de `zwilling-nacht-1224` : écartés, dire « pas joués ».

## 2. Fait et EN PRODUCTION
Source : COORD m'a écrit le 26.12. vers 03:24 « tes lots sont en ligne » (jusqu'au train 61) ; les clés sont dans `outils/*/karte-66.tsv`. Je n'ai pas relu la production moi-même.

| Effet pour la personne | Dernier sha | Clé (allumée) | Migration |
|---|---|---|---|
| Ersatzpläne prêts pour demain et pour les six jours suivants | c571cac634f, da4fb700741 | zwilling:nacht_probe_1224, zwilling:nacht_woche_1224, zwilling:nacht_server_1224 | 20261224015900, 017700 |
| « Schon ausgefallen » et « Ersatz jetzt entscheiden » : le bouton dit qui et l'inscrit, deux autres noms à côté, Rückgängig | f27fbd6aec3 | zwilling:schon_ausgefallen_1224, zwilling:ersatz_stufe_1224, zwilling:ersatz_server_1224 | 20261224013500, 016200 |
| Compte rendu de ce que le Zwilling a fait seul | 033529f5762 | zwilling:autopilot_bericht_1224 | aucune |
| Véhicule sans date de TÜV plus proposé | 9ebbaf9d2d0 | fix:fahrzeug_ohne_tuev_datum_1224 | aucune |
| Preuve après l'appui, « Zuletzt gelöst », « Wieder offen », le Zwilling retient le choix habituel | f6091ecea7b | zwilling:dossier_1225 | 20261224017300, 017600, 017800 |
| « Angekündigt » avec « Einspruch », « LN anfordern », un Konflikt disparu se ferme | 802bfc855ad | zwilling:angekuendigt_1225, vernetzung:ln_anfordern_1225, vernetzung:konflikt_weg_1225 | 20261224018000, 018100 |
| Une valeur réglée agit tout de suite sur tous les appareils | 802bfc855ad | zwilling:einstellung_sofort_1225 | 20261224019300 |
| Quatre moteurs contrôlés contre un calcul à part, fautes réparées | 5100330018e | aucune | 20261224021300 |

`zwilling:ersatz_server_schreibt_1225` et la migration 20261224017200 restent éteintes et non posées, définitivement.

## 3. Fait, PAS encore en ligne
**A. App `289b399bab416fe5ec1c848dbf644d6040d47638`** (contenue dans ab68ac2010d et dans `c4/stadt-kontrolle-pm-1224` de LOTS-VILLE), base : train 66 `be458bc4b7d`. Aucune clé, aucune migration. Contient : Absicherung environ cinq fois plus rapide avec le même résultat ; la nuit du serveur qui démarre de nouveau, avec les prix connus ; « Vorschlag » avant le Ja (JUMEAU-3).
- À poser avec elle : fonctions `zwilling-nacht` et `zwilling-ersatz`, et la page 8331ccb7552e29b508e8b4d3ab08e2f61337f185 ou plus neuve. D'abord au TEST : la table zwilling_nacht_lauf doit montrer 7 « fertig ».
- Ne jamais poser 0df1bd74922 ni a564414c0b3 : leur nuit ne démarre pas.
- Mesuré dans l'app montée, premier appui sur Absicherung : bureau 1 120 à 1 559 ms avant, 78 à 125 ms après ; téléphone (processeur freiné quatre fois) 289 à 461 ms avant, 202 à 376 ms après.
- Essais : grande série jouée sur 48ba8b01909 (l'étape juste avant), 18 morceaux sur 24 : 93 569 verts, 79 rouges. Les 40 fichiers rouges rejoués sur le train 66 et sur 289b399bab4 : 23 essais rouges des deux côtés, les mêmes. Donc aucun rouge venu de mon lot dans ce qui a été joué. **Six morceaux n'ont jamais été joués.** Liste : `outils/SMART-3/rouges-connus-289b399bab4.txt` (beaucoup demandent d'anciennes branches absentes d'un clone court).

**B. Leitstand, C et G.** App ab68ac2010d, page 976249545c7 (partie de la base commune bba7a2ce63b). Clé `zwilling:leitstand_1226`, éteinte, livrée par JUMEAU-1 (f4c063d754b, déjà réunie). Aucune migration.
- Module pur : `src/modules/planspielFassung/leitstand/instrumente1226.js`, donné à la page par `direkt/kern/eingang.js`. Page : `seite/leit-instrumente.js`, `seite/stil-zz9-zzy-leit-instrumente.css`, et de petites prises dans `motoren-vorn.js`, `motoren-klar.js`, `ueberblick.js`.
- Chaque instrument : valeur, unité, sens en cinq mots, gut / achten / handeln par un seuil écrit et justifié, « seit gestern », liste exacte, manque avec son geste, âge. La hauteur du bandeau ne change pas.
- **Faute de fond trouvée** (données d'essai) : le panneau comptait 15 Schichten in Gefahr, le calcul 19 offen, avec 8 en commun ; 9 Schichten ouvertes passaient pour « sicher ». La fonction `eineLage` réunit les deux listes : 26 in Gefahr, 27 ohne Zusage, 49 sicher, total 102. Seulement avec la clé.
- L'app livrait 30 Vorgänge au plus ; elle en livre jusqu'à 200 (`direkt/teile/motoren.js`). Ce point n'est pas derrière la clé.
- Essais : module 18 sur 18 ; `abnahme/test-95-instrumente.mjs` 72 sur 72 à 1440 et à 390 ; clé éteinte, tests 09, 64, 77 à 1440 et 76, 77, 93 à 390 verts ; 17 profils ouverts sans erreur ni montant interdit ; app, dossiers leitstand, host et direkt : 1 540 verts, 1 rouge (`oeffnen.test.js`, vert seul, 7 sur 7). La série entière de la page n'est pas jouée.
- Images : `compte4/reprise-1224/bilder-leitstand-1226/`.

## 4. À MOITIÉ FAIT
**La deuxième partie des données arrive parfois tard au téléphone.** Avec une semaine cinq fois plus grande et le processeur freiné quatre fois, la page dit « Wird gelesen » 25 à 40 s au lieu de 9 s environ. Pareil sans mes changements. Pas vu avec une semaine normale.
- Branche `c4/smart3-halb-1226`, commit 8b20ddeeb47 (« NICHT FERTIG »). Seulement une mesure : la console dit `[teil]` avec la durée de chaque Teil et le temps passé dans les pauses. **Ne jamais la prendre dans un train.**
- Mon idée, **non vérifiée** : `inScheiben` (`direkt/kontext.js`) rend la main toutes les 12 ms ; sur un téléphone lent, chaque pause attend peut-être une image entière de la ville.
- Pas suivant : bâtir cette branche (`outils/SMART-3/pausen-bau.mjs`), lancer `scripts/motoren-1225/erstklick.mjs --breite 390 --viele 5` avec `uhr.mjs`, lire la part des pauses. Si elle domine : morceaux plus longs quand une pause coûte cher, puis mesurer que les images de la ville restent fluides.

## 5. À FAIRE ENSUITE, dans l'ordre
1. **Réunir le Leitstand.** Attention, deux noms pour la même chose : JUMEAU-1 a posé `LEIT.an` et `html.leit`, JUMEAU-3 `LST.an` et `leitstand/leitstand1226.js` (app 3abcaf628e4, branche c4/jumeau3-leitstand-1226). Garder un seul drapeau. Mes textes de délai viennent de `ZIELP.wann` ; JUMEAU-3 propose `fristWort`, `wirkungWort`, `stdWort`, `tagWort` : prendre une seule façon. Rebâtir kern.js avec l'app réunie, sinon les instruments ne s'affichent pas. Fin : clé éteinte, page inchangée ; clé allumée, test-95 vert aux deux tailles.
2. **La même `eineLage` dans Smart, Team et Wily** (SMART-2). Fin : même nombre de Schichten in Gefahr partout.
3. Jouer la série entière de la page sur la page réunie, puis les six morceaux manquants de la série de l'app.
4. Poser 289b399bab4 (point 3 A), TEST puis production.
5. Finir le point 4.
6. Autopilot : livrer la liste des Aufträge qui attendent un Ja (aujourd'hui seulement leur nombre, 119 dans les données d'essai). Fin : la liste a autant de lignes que le nombre.
7. Ersatz au niveau 4 réglé exprès : jouer au banc un jour dont le lendemain a une Schicht (`uhr.mjs` fixe l'heure). Aujourd'hui, seulement un essai de calcul le couvre.
8. Relire à l'écran Rechnung, Lohn et Nachweis après l'appui ; `konflikt_weg` dans l'app montée ; le texte « Lohn bleibt immer bei dir. » (`motor/autonomie.js`), peut-être périmé depuis la règle du 25.12., 14:55.

## 6. Décisions et raisons ; ce qui ne marche pas
- Seuils des instruments : seulement des règles qui existaient (horizons de la Vorschau, délai de la dernière Abfahrt, limite de coût de la personne, Zusage). Absicherung ne dit jamais « handeln » : personne n'est encore tombé.
- « Seit gestern » vient de l'appareil et du profil : nombre et mesure, jamais un montant ni un nom. Rien n'apparaît le premier jour.
- Un moteur qui calcule, n'est pas lu ou n'est pas autorisé n'a ni valeur ni « gut ».
- Vitesse : un deuxième calculateur a d'abord ralenti Machbarkeit. Remède : la semaine envoyée dès son arrivée, et une pause de 100 ms (JUMEAU-3) avant qu'il parte.
- J'avais enlevé des boutons à d'autres métiers pour l'Ersatz : le Chef l'a refusé, c'est annulé. Ne pas recommencer.

## 7. Pièges
- Ne lance jamais vitest et Chromium lourds en même temps : le noyau tue des processus (16 Go). `oeffnen.test.js` rougit sous charge et passe seul.
- `npx vitest -t ""` lance toute la suite. La grande série dépasse deux heures : la jouer en morceaux (`shards.sh`).
- Après tout changement d'un calcul lu par la nuit : `node scripts/zwilling-nacht-buendel-1224.mjs` et `node scripts/zwilling-ersatz-buendel-1224.mjs`. `--pruefen` vert ne prouve pas que le paquet démarre : `src/__tests__/zwilling-nacht-1224/paket-laedt.test.js` le prouve.
- Un clone court rend rouges les essais qui cherchent `reprise/pose-1218-n-essai` (bestand1219).
- Le test 91 (film) rougit sous charge ; au calme il est vert, 22 sur 22 aux deux tailles.
- La page n'a pas de thème clair.
- Deux migrations ont porté le numéro 017600 : la petite table commune « geprüft » est 017800.

## 8. Outils
`outils/SMART-3/LIES-MICH.md` : chaque outil avec sa commande. Fiches : `docs/schalter/zwilling-*-1224.md`, `-1225.md`, `-1226.md` dans l'app. Tableau des moteurs : `planspiel-direkt-1223/prets/MOTEURS-PREUVE-1225.md`.

## 9. Questions ouvertes ; non vérifié
- Aucune question au Chef.
- Non vérifié : vrai téléphone ; vitesse de la nuit sur le vrai serveur ; Leitstand dans l'app montée (je l'ai essayé dans la page directe, avec des données d'essai) ; combien de Schichten la nouvelle lage change avec les vraies données ; essais PGlite de la nuit : pas joués.

## 10. Rendez-vous et tâches programmées
Aucun.
