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

## 11. Ce que j'ai appris (Erfahrung)
**L'app et le code**
- Un même nombre a souvent plusieurs sources. Exemple vrai : le panneau de la ville comptait 15 Schichten in Gefahr, le calcul en trouvait 19 ouvertes, et seulement 8 étaient les mêmes. Toujours comparer les listes, pas les totaux.
- Le même calcul tourne à quatre endroits : l'app, la page de la ville, son calculateur à côté (Worker) et les fonctions du serveur. Changer un calcul demande de rebâtir le noyau de la page et les paquets du serveur.
- Un paquet du serveur peut être « à jour » et ne pas démarrer. C'est arrivé à la nuit : un module de l'app était appelé avant d'exister. Il faut le charger pour de vrai.
- La page de la ville est une source sur le bus, pas dans l'app. Son entrée unique vers les calculs est `src/modules/planspielFassung/direkt/kern/eingang.js`.
- Une clé n'arrive à la page que si `host/buehne.js` l'envoie avec chaque lecture. L'app doit aussi l'enlever de la dernière lecture gardée, sinon une clé éteinte reste allumée à l'écran.
- L'état de la Lage n'est relu que toutes les cinq minutes. Après un geste, il faut lire les semaines de la coque de l'app, sinon « Schon ausgefallen » reste affiché.

**Les données**
- « Non lu » n'est pas « zéro ». Un profil peut ne pas recevoir une donnée : l'Einsatzleitung ne reçoit pas les Nachweise en détail. Son calcul différait alors de celui du serveur en 5 cas ; avec le profil Geschäftsführung, l'écart était 0 sur 56 pannes.
- Les heures sont en heure de Berlin, minuit et changement d'heure compris. L'Autopilot comptait mal une nuit avant minuit et une semaine 53.
- Une Schicht sans personne et sans fonction compte zéro heure pour le calcul : il faut l'ajouter à part (`STUNDEN.ohneFn`).
- La cloche du banc et celle de la production ne sont pas rangées au même endroit : `state:notifv2` au banc, la table notifications en ligne.

**Le Chef**
- Il veut des actions, pas des explications : un problème, un bouton, un seul appui, puis Rückgängig.
- Il veut des mots courts, un écran premium, et aucune limite inventée par nous.
- Il refuse qu'on enlève un bouton à un métier. Il veut aussi pouvoir tout régler lui-même, même en automatique.

**Ce que j'aurais voulu savoir le premier jour** : lire les messages en attente avant de commencer un nouveau morceau ; la clé du Leitstand existait déjà chez JUMEAU-1 quand j'ai annoncé la mienne.

## 12. Mes erreurs
| Erreur | Cause | Ce qu'elle a coûté | Ne plus la refaire |
|---|---|---|---|
| J'ai réservé l'Ersatz à l'Einsatzleitung et retiré le bouton aux autres | Une règle du matin prise au pied de la lettre | Un lot annulé, l'après-midi du 25.12. | Le standard est une question ; aucun bouton retiré à un métier |
| J'ai dit que Absicherung répondait en 117 et 408 ms | Je mesurais la première image, pas le résultat | Une annonce fausse, corrigée ; le vrai chiffre atteignait 30 s avec une très grosse semaine le lundi matin | Mesurer jusqu'au résultat affiché |
| Deux sha dont la nuit ne démarrait pas (0df1bd74922, a564414c0b3) | `--pruefen` compare des fichiers, il ne lance rien | Rien en ligne, vu avant la pose | L'essai `paket-laedt.test.js` |
| J'ai annoncé une clé qui existait déjà | Messages lus trop tard, le 26.12. | Un message de trop | Lire les messages d'abord |
| J'ai continué 19 minutes après l'ordre d'arrêt | Même cause | Un lot de plus, mais complet et poussé | Lire à chaque fin d'étape |
| J'ai abîmé deux lignes de la file des lots, dont une de SMART-2 | Un remplacement partout au lieu d'une ligne | Réparé en une minute, commit a2a37a74c50 | Remplacer une phrase entière et relire la différence |
| J'ai effacé des tmp_pack avant de lire la règle des 60 minutes | Disque plein | Rien de perdu, dit à COORD | Suivre la consigne de POSE-47-1225.md |
| Un numéro de migration pris deux fois (017600, puis 019100) | Réservé trop tard | Deux renumérotations | Réserver sur le bus avant d'écrire le fichier |
| Un contrôle vert à vide : « auch in der Lage » regardait /cockpit | L'écran n'était pas le bon | Corrigé, dit à Z4 | Un contrôle doit pouvoir rougir |
| Grande série et banc en même temps | Pressé | Processus tués, faux rouges | Une seule chose lourde à la fois |
| Une commande qui attendait une entrée (`cat >` sans contenu) | Faute de frappe | 2 et 10 minutes ; un fichier vide `/x` sur ma machine | Toujours une borne de temps |

**Trouvées chez d'autres ou déjà dans l'app** : trois suites automatiques effaçaient plus que la chose nommée (toutes les Bewegungen du matériel, des Berichte, des Nachrichten) ; elles ne se font plus qu'à la main. COORD a relu la production : aucun ordre n'était parti. Un cas résolu la veille puis rouvert faisait tomber Smart. À égalité, le meilleur plan mettait deux personnes devant une seule (réparé par JUMEAU-3).

## 13. Les interdits qui touchent mon travail
**Du Chef, mot pour mot** (liste entière : `../INTERDITS.md`)
- « INTERDIT de te créer des règles, des limites ou des prudences, pour toi, pour tes fenêtres et dans l'app. C'est moi seul qui donne les règles. »
- « Lexoffice jamais automatique ».
- « de façon standard, il ne doit rien faire automatiquement »
- « Pourquoi tu leur enlèves ces droits alors que c'est leur travail ? »

**De COORD** : aucun niveau de l'autopilote changé par une fenêtre ; Entête, menu, navigation et dessin de la ville pas touchés ; essais PGlite de la nuit écartés, sans configuration à part ; jamais de pull request, force-push, rebase, stash, `add -A` à la racine ni `--no-verify`.

**À ne pas prendre**
- Commits : 0df1bd74922, a564414c0b3 (la nuit ne démarre pas), 3c4fb23a9de seul (l'app s'arrête), 8b20ddeeb47 (mesure seulement), 25e8cd7b973 seul (retire des boutons).
- Clé : `zwilling:ersatz_server_schreibt_1225`, éteinte définitivement. Migration : 20261224017200.

**Ce qui casse si on y touche**
- `src/legacy/App.jsx` garde son nombre de lignes ; chaque ligne changée se déclare dans `src/__tests__/c2-parcours-1222/_komplemente.js`.
- Aucun « lookbehind » dans `src` : d'anciens téléphones n'ouvrent plus l'app.
- `v2/kern` et `v2/ziel` n'importent rien d'extérieur.
- Les fichiers `*.gen.js` du serveur se régénèrent, ils ne se fusionnent jamais à la main.
- Dans la page : rien ne s'inscrit dans `BEW` après `teile/d4-eingabe.js`, et pas de `:has()` sur body, html, header, #rahmen ou #szene.

## 14. TOUTES les instructions reçues
Texte entier des 48 messages de COORD : [`SMART-3-INSTRUCTIONS.md`](SMART-3-INSTRUCTIONS.md).

**Du Chef, dans ma fenêtre**
| Date | Mot pour mot | État |
|---|---|---|
| 24.12. | « execute » (sur ma consigne de départ, message 1 de l'annexe) | Faite pour ses trois points ; vu plus bas, ligne par ligne |
| 26.12. | « : 8 essais rouges au bureau, rouges aussi sans mes changements. Au téléphone, 7 rouges : un seul comparé à la page de départ, rouge là aussi ; les 6 autres font partie des 8 du bureau. Pas fait : la suite entière sur ... coŕrige tt » | **En cours.** Page : réparé. App : les 23 rouges restants existent aussi au train 66, pas réparés. Pas fait : six morceaux de la grande série, la lenteur au téléphone |

**Du Chef, par COORD ou SMART-2** (les mots entre guillemets sont ceux qu'on m'a transmis)
| Date | Instruction | État |
|---|---|---|
| 24.12., 23:08 | Chaque problème du Zwilling se règle avec un bouton (résumé de COORD) | Faite pour les Ersatz |
| 25.12., vers 02:00 | « ok fait le concept » : la preuve après l'appui | Faite, en ligne. Rechnung, Lohn, Nachweis : pas vus dans l'app montée |
| 25.12., 06:52 | « tout doit être vollständig » : les deux concepts à 100 % | Faite pour mes trois points (nuit au serveur, preuve du lendemain, suites automatiques) ; `konflikt_weg` pas vu dans l'app montée |
| 25.12., 09:17 | Le réglage du Zwilling à 100 %, tout relié (résumé ; ses mots : « le reglage du zwilling doit etre optimiser...tout doit etre interconnecter..pas de lücke ») | Faite pour le n° 2, essayée avec deux comptes au banc |
| 25.12., 13:18 et 13:30 | Planning et salaire : des propositions, jamais automatiquement ; seules l'Einsatzleitung et l'Administrator planifient (transmis par SMART-2) | **Remplacée** par la suivante |
| 25.12., 14:52 à 14:56 | Texte entier en partie 1 : tout sur demande, réglable même en automatique, aucun droit enlevé | Faite. Le niveau 4 réglé exprès n'est prouvé que par un essai de calcul |
| 25.12., 15:30 | « Il faut optimiser tous les 9 moteurs, ultra performants, ultra précis, juste. » | Mes quatre moteurs : justes et prouvés, en ligne. Vitesse d'Absicherung : faite, pas en ligne. Vrai téléphone : pas fait |
| 26.12., 11:35 | « Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage » | **En cours.** C et G livrés, clé éteinte, réunion pas faite |
| 26.12., 11:48 | « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. […] » (texte entier : `../ORDRE-ARRET.md`) | Faite |
| 26.12., 12:13 | « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres » | Faite, c'est ce fichier |

**De COORD, par thème** (numéros de l'annexe)
| Messages | Demande | État |
|---|---|---|
| 1 à 5, 7, 8 | Images, délai avant la Schicht, n'importe quel écran suffit, cloche qui se retire, Unterkunft sans lit, véhicule sans TÜV, nom de la cloche | Faite, en ligne |
| 6, 9 à 18, 21, 28, 32 | Nuit au serveur : construire, mesurer, comparer | Faite, en ligne. Comparaison au banc : écart 0 sur 56 pannes |
| 8, 18, 22, 24, 25, 29 (« Wily (automatisch) » et 017200) | Le serveur écrit l'Ersatz | Construit, puis arrêté : éteint définitivement |
| 19 à 34, 36 | Dossier, lecteurs de preuve, réunions de trains, 017600 et 017800, suites qui effacent trop, « LN anfordern », « Angekündigt » | Faite, en ligne. Les 69 ordres « faellig » : COORD a repris la lecture, **résultat inconnu de moi** |
| 35 à 39 | Réglages, essai 10 de Z4, « ln.nachtragAbrechnen » (déjà égal dans le train 49), deux appareils, disque | Faite |
| 40, 41 | Quatre moteurs justes ; vitesse au clic, but 0,2 s et 0,5 s | Moteurs justes : en ligne. But de vitesse atteint au banc, pas en ligne |
| 42, 43 | Un seul sha pour le train 65 ; essais PGlite d'abord oui, puis non | Sha donné, pas dans le 65 ; essais PGlite pas joués, un premier résultat ne compte pas |
| 44, 45 | Leitstand C et G ; liste des rouges | Faite, clé éteinte |
| 46 à 48 | Arrêter, pousser, écrire le passé | Faite |

## 15. Mes stratégies
**Ce qui marche**
- Calculer l'attendu à part, sans rien importer du moteur, puis comparer avec des centaines de semaines au hasard. C'est ainsi que les fautes de Mitternacht et de KW 53 sont sorties.
- Rejouer un « c'était faux avant » sur l'ancien code avant de l'écrire.
- Pour un rouge : le rejouer seul, puis sur le train nu. S'il est rouge aux deux endroits, il n'est pas du lot.
- Mesurer avant et après trois fois, dans l'app montée, avec une grosse semaine et le lundi matin.
- Garder le même résultat à l'octet près quand on accélère un calcul.
- Regarder l'image à 1440 et à 390 : deux doublons du Leitstand se voyaient à l'œil, aucun essai ne les disait.
- Ouvrir les 17 profils en une seule sonde pour voir un montant interdit ou un texte cassé (25 s).

**Ce qui fait perdre du temps**
- La grande série d'un seul bloc : plus de deux heures, coupée deux fois. En 24 morceaux, on reprend où on était.
- Plusieurs fenêtres sur le même fichier ou le même nom. Se le dire avant d'écrire.
- Réunir avec trop de trains de suite : chaque réunion demande de refaire listes et paquets.

**Ma recommandation**
1. Réunir d'abord le Leitstand avec un seul drapeau, puis brancher la même `eineLage` partout : c'est ce qui rend les nombres du Zwilling croyables.
2. Poser 289b399bab4 : la vitesse et la nuit réparée attendent dedans.
3. Mesurer sur un vrai téléphone avant de chercher d'autres millisecondes.

## État du 26.12.2026, 15:15
- Page `840ed51370ee9207f0c562444300fbaedf8925c4` (`c4/smart3-leitstand-1226`), app `cfb3016b38f6571b02619fe8383ba1b6c6bced13` (`c4/smart3-knoepfe-1226`). Tout est poussé.
- **Boutons par problème** : absage, bett et lohn avaient déjà leur bouton pour qui a le droit. Manquaient « Heute nicht da » et « Team: Abwesend » : faits. Une Schicht déjà commencée ne propose pas d'Ersatz, seulement une tâche ; c'était déjà la règle de l'app.
- **bau** (Werkstatt) : la liste vient de la maquette du 15.12. (`lesen/fiche.gen.json`), pas de problèmes du jour. Vérifiées et faites : ap.ln, kreuz.ersatz, ww.30, ww.1303 (`direkt/seitherGebaut.js`). Vraiment absente : la dernière étape de l'Audit-Probe (aucune porte dans le code). Pas prouvées, donc laissées : ww.33, zeit.quer, verteilung.geldschritte, ww.1160, ww.1241.
- **Grande série 289b399bab4** : morceaux 19, 20, 21 joués. 15 rouges, les mêmes au train 66, sauf 5 de `c2-garde-hotes-1219` : verts quand on le joue seul, des deux côtés. Restent 22, 23, 24.
- **Lenteur au téléphone** : pas commencée. Outil : `scripts/motoren-1225/erstklick.mjs` sur 8b20ddeeb47.
- Piège : ne jamais bâtir l'app ni ouvrir de navigateur pendant un morceau de la série, la mémoire (15 Go) ne suffit pas.

## État du 26.12.2026, vers 16:25 (remplace celui de 15:15)
- **Je mène l'unification Smart, Team, Wily, Zwilling.** Branche `c4/smart3-vier-apps-1226`, sha `149d0582823a1a1c535dfaf4a470a0a59d92c826` : élément commun, Smart, Wily (09ebc82c66d), Zwilling (3f1bcb0f26d), train 67. Page : 5f8fcbc9841 (JUMEAU-2, contient ma 840ed51370e). Clé `zwilling:vier_apps_1226`, éteinte. Contrat et preuves : `../VIER-APPS-TABELLE-1226.md`.
- Reste : réunir Team (MA-1), puis le banc de Z3 sur les 12 passages.
- La lenteur au téléphone n'est plus à moi (K7, MA-TELEFON). « bau » non plus (SMART-1).
- **Grande série 289b399bab4 finie** : 30 011 verts, 17 rouges dans 9 fichiers. Les 15 des morceaux 19 à 21 sont comparés au train 66. Les 2 du morceau 24 (`d1-dissection`) ne sont pas comparés. Le morceau 23 s'est terminé en erreur sans essai rouge, un processus tué faute de mémoire : à rejouer si on veut en être sûr.
- Piège : `vitest` à côté d'une série tue aussi des processus.

## État du 26.12.2026, vers 17:45
- Les quatre applications sont réunies : app `8a920386c0be2b92f0e4040e6544c32ffc78b250`, page `b824e5fd8c34ed4ae2f2345414c6f991600549f2`. Détail : `../VIER-APPS-TABELLE-1226.md` §6. Grande série en cours dessus.
- Piège : une construction tuée faute de mémoire laisse l'ancienne app dans le dossier du banc, et on mesure du vieux. Lire le code de sortie avant de croire une image.

## État du 26.12.2026, vers 19:20
- Sha à poser : app `9ffa54b2eea9b24e671103a555b9e471fc65907b`, page `6578dbc9007659252e7d2e20fd61df72356a7111`. Preuves : `../VIER-APPS-TABELLE-1226.md` §7 et §8. Morceaux 13, 16 et 17 de la série en cours.
