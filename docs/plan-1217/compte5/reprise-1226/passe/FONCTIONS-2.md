# FONCTIONS-2

Écrit le 26.12.2026, à partir de 12:20. Fenêtre ouverte par COORD le 24.12. à 10:37. Depuis le 24.12. à 13:24, mon travail est **la voix de Wily** : le micro, ce qui est entendu, ce qui est dit. Tous les ordres reçus, mot pour mot et dans l'ordre : `../outils/FONCTIONS-2/ORDRES-RECUS.md`.

**En une phrase pour le successeur :** tout mon travail est en ligne avec le train 66, sauf UN lot fini, `4715f9ee3f0a917fc2afb6ed16b3dd10e0be6a3c`, à qui il manque seulement la grande série d'essais (partie 3).

## 1. Qui je suis : mission et ordres, dans l'ordre
1. 24.12., 10:37 (COORD, sur ordre du Chef) : trouver chaque fonction sans écran, la remettre à sa place du 22.12., corriger le CSS. « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. Tu ne fais pas un rapport, tu corriges. »
2. 24.12., 13:19 (Chef) : « la reconnaissance meme de la voix n est thrs pas effective..poser des questions vocalement est tjrs limité..tt le smart et josan assistant doit etre programmer a fond ». Je ne fais plus que la voix.
3. 24.12., 16:21 (Chef) : l'assistant s'appelle Wily et « Il doiz avoir la voix d un homme ».
4. 24.12., 21:39 (Chef) : Wily comprend tout le vocabulaire et tous les ordres.
5. 25.12., nuit (Chef) : « il entend pas bien les questions ». Sa phrase « Wer arbeitet morgen? » était arrivée « Am morgen arbeite ».
6. 25.12., matin (COORD) : écrans revenus comme avant (Kraftstoff, Dokumente, Verwaltung, Kunden, Einstellungen), puis la semaine qui change chaque onglet. Mot du Chef : « On pouvait changer les dates pour voir les changements dans chaque module ».
7. 25.12., 17:02 et 17:06 (Chef) : « Willy est encore très médiocre, surtout la conversation avec le micro. […] Il doit déjà être prêt. » et « Willy c'est un homme, c'est pas une femme. […] La conversation n'est pas fluide. […] Ce qui est écrit sur l'écran, c'est 1000 fois différent de ce que je dis. »
8. 25.12., 18:41 (Chef) : « La voix peut sortir de la maison je n ai rien interdit ». L'écoute au serveur est permise.
9. 26.12. (COORD) : accents forts, bruit de chantier, phrases neuves, phrase hors sujet, voix de la ville par le serveur, liste de 90 à 250 phrases, « Stimmt das? ».
10. 26.12., 11:48 (Chef) : tout s'arrête, passation.

## 2. Fait et EN PRODUCTION
Vérifié le 26.12. : chaque sha ci-dessous est contenu dans `origin/c2/zug66-1226` (ccdc2727b50), en ligne depuis 11:36. Aucune migration de ma part.

| Lot (sha) | Clé | Effet pour la personne |
|---|---|---|
| 0c1836e237a | aucune | « Benachrichtigungen aufs Handy holen » (le QR) a de nouveau un écran |
| 7f9f00cbd69, ed0e357146e | josan:stimme_geraet_1224 | le micro écoute sur l'appareil (Vosk, 47 Mo, une fois), plus chez Google |
| 8314192ca97, d91e0d1d502 | josan:wily_stimme_1224 | voix d'homme de Wily (Thorsten, Piper), calculée sur l'appareil |
| 9fc21f06531 | josan:stimme_zweit_1224 | plus de coupure à 20 s ; second avis Whisper small sur ordinateur |
| 02710be5079, 98c6499a721, 8650d0307b9 | josan:stimme_haus_1224 | seconde écoute avec les phrases et noms de la maison ; ordres longs |
| c844346127b | josan:stimme_sprachen_1224 | le Mitarbeiter parle en français, anglais, turc, polonais, roumain |
| ea9317fa3c2, 71f5db4ae36, afe3ef35668 | josan:stimme_akzent_1225 | accents ; « Meinst du …? » avec deux boutons |
| 7e7799106c4, 0932d44bd06 | tagesbericht:diktat_geraet_1225 | dictée du Tagesbericht sur l'appareil, mots peu sûrs soulignés |
| d0092451b20 | chat:diktat_geraet_1225 | « Diktieren » dans le chat |
| ec1fa9d0093, puis 1cce288451a | zwilling:stadt_stimme_1225 (allumée le 26.12.) | parler à Wily dans la ville ; le serveur écoute d'abord, rien à charger avant |
| a42290ad9d5, 4a1d548e1b5 | aucune | Kraftstoff : onglets visibles ; listes jusqu'à 30 lignes entières au téléphone ; la semaine se choisit dans l'onglet |
| 3828b0275d1, 1fc5cafefb9 | aucune | Statistik, « In diesen Kosten fehlt » : le montant saisi compte tout de suite |
| 4e88849f065 | stammdaten:aufbewahrung_1225 | Stammdaten, en bas : durées de conservation, en lecture |
| c3795b2af1a | gf:kachel_fuhrpark_ganz_1225 | la tuile Fuhrpark compte tout l'argent des véhicules |
| ed78297b9d9 | josan:stimme_bereit_1225 | plus aucun bouton ni pourcentage de téléchargement : tout arrive en arrière-plan |
| 826eeb12374 | josan:nur_mann_1225, josan:gespraech_fluss_1225 | jamais une voix de femme ; conversation à tour de rôle avec un seul appui |
| 7281021c02a, ec937dc84a1 | josan:ohr_server_1225 | écoute au serveur (fonction `wily-hoeren`, Cloudflare Whisper turbo), noms corrigés sur l'appareil |
| ab05a125fdb, c1cbbc8670a | les mêmes | phrases courantes avec accent fort ; fin de phrase trouvée dans un bruit continu |
| acbd0a6af6b | josan:zwilling_eins_1223 | une phrase sans rapport avec le travail n'ouvre plus de carte |

État des clés `stammdaten:aufbewahrung_1225`, `gf:kachel_fuhrpark_ganz_1225` et `planung:plan_ersetzt_ungelesen_1225` (c7d40b3aa70) en production : non vérifié par moi, livrées éteintes, à allumer.

## 3. Fait, PAS encore en ligne
**`4715f9ee3f0a917fc2afb6ed16b3dd10e0be6a3c`**, branche `c4/fonctions-2-sicher-1226`, réunie avec `origin/c2/zug66-1226`. Clé : aucune neuve (josan:ohr_server_1225 et josan:stimme_akzent_1225, déjà allumées). Migration : aucune. **Fonction serveur à reposer : `wily-hoeren`** (version « 2026-12-26.1 »), au test puis en production. L'app et la fonction peuvent partir dans n'importe quel ordre.

Ce qui change :
- Le texte d'aide envoyé au modèle contient 14 phrases courtes du chantier. Aucun nom.
- Le serveur rend sa confiance (`guete`, la moyenne de `avg_logprob`). Sous −1, le texte est jeté : c'est deviné.
- App du Mitarbeiter : « Ich habe gehört: „…“ Stimmt das? », deux boutons, à la place d'une carte « Nachricht » avec un texte peu sûr (`src/modules/assistent/voll1224/stimmtDas1226.js`).
- Dans le bruit, l'appareil n'impose plus une phrase dont il n'est que presque sûr.
- La liste courte passe de 86 à 231 phrases, app du Mitarbeiter seulement (`src/lib/stimme/kernSatz1226.js`).

Mesuré dans l'app construite, voix artificielles, serveur simulé avec les textes du même modèle Whisper turbo. « Avant » = train 65. « Après » = ce lot avant la réunion avec le 66 et avant deux petits ajouts (la même phrase trois fois de suite est jetée ; le serveur vide lui-même un texte sous −1).

| Cas | avant | après |
|---|---|---|
| 24 phrases du chantier, bruit 5 dB, accent français et polonais, téléphone prêt (48) | 30 justes, 15 bon bouton, 1 à côté, 2 pas compris, 0 faux | 38 justes, 6 bon bouton, 4 pas compris, 0 faux |
| les mêmes, téléphone neuf, serveur seul (48) | 18 justes, 18 bouton, 3 à côté, 9 faux | 31 justes, 7 bouton, 2 « Stimmt das? », 2 à côté, 5 pas compris, 1 faux |
| 24 phrases NEUVES, 7 voix (168) | 89 justes, 10 bouton, 36 à côté, 25 pas compris, 8 faux dont 3 cartes « Nachricht » | 86 justes, 9 bouton, 1 « Stimmt das? », 35 à côté, 33 pas compris, 4 faux dont 0 carte « Nachricht » |
| 60 questions du bureau, texte du serveur seul | 40 | 39 |

Donc : grand progrès sur les phrases du chantier dans le bruit, **aucun progrès sur les phrases neuves**, seulement moins de fautes. Les 24 phrases du chantier ont servi au réglage. Après la réunion, quatre sons rejoués dans l'app construite : tous comme prévu.

Essais : stimme-geraet, lib/stimme et ohr-server-1225 verts (202) avant la réunion ; stimme-geraet, wily-privat-1226, ma-stimme-1224 et smart-assistent-1223 verts (224) après. **Pas jouée : la grande série.** Rouges connus sans mon travail (vérifiés sur le train 63d seul) : tagesbericht `app-kopplung`, `erfassungs-stand`, `train11` ; zwillingRegler `band-handeln-1213`, `modul-band-1213`, `modul-verhalten-f5b-app-1213`.

**Conflit à prévoir** avec `c4/zug67-halb-1148`, un seul fichier, `src/modules/assistent/unterwegs.js`, deux endroits : garder la version du 67, ajouter `import { stimmtDas } from "./voll1224/stimmtDas1226.js";` après l'import de `privatAntwort`, et écrire `const p = stimmtDas(txt(roh), r) || privatAntwort(txt(roh), r);`. Puis refaire `node scripts/smart-assistent-1223/komplemente.mjs`.

Image : `docs/plan-1217/compte4/captures/fonctions-2/stimmt-das-1226.jpg`.

## 4. À MOITIÉ FAIT
Aucun code à moitié fait : il n'y a donc pas de commit « NICHT FERTIG ». Le pas exact qui manque est la grande série du lot de la partie 3. Une première grande série (sur 1cce288451a) a été arrêtée sans résultat final, parce que je mesurais la voix en même temps et que la mémoire manquait. Elle montrait des rouges dans des fichiers que je n'ai pas tous comparés au train : non vérifié. Le train 65 a été contrôlé et posé ensuite par COORD.

## 5. À FAIRE ENSUITE, dans l'ordre
1. Réunir 4715f9ee3f0 dans le train 67, passer la grande série, reposer `wily-hoeren`. Fini quand : aucun rouge de plus que le train seul, fonction posée (sans clé : 401).
2. Lire les lignes « wily-hoeren » du journal dès qu'une vraie personne parle (secondes, neurones, statut, jamais le texte). Fini quand : on connaît le vrai délai et le taux d'erreur. **Aucune vraie voix n'a encore été vue.**
3. Les phrases neuves avec accent fort : 86 justes sur 168. Une liste plus longue n'aide pas (partie 6). Pistes non essayées : l'aide du serveur tournée selon le profil ; plusieurs hypothèses du modèle. Fini quand : mesure sur des phrases jamais vues, chiffres bruts.
4. « Meinst du …? » avec deux mauvais boutons : 35 fois sur 168. Fini quand : moitié moins, sans perdre de phrase juste.
5. L'accent arabe fort (voix « w ») : 3 justes sur 24.
6. La troisième phrase dans la ville (« Was ist heute wichtig? ») : mon banc n'a pas vu la réponse, au moment où la page de la ville se renouvelait. La page attend pendant l'écoute ; l'instant juste après n'est pas vérifié. Fini quand : dix questions de suite répondues.
7. Un essai avec un vrai téléphone Android, un iPhone installé et une vraie personne.

**Ordre de COORD du 26.12., 11:09, PAS FAIT (lu seulement à 12:24, après l'arrêt). À faire juste après le point 1.** « Le Chef demande si le micro est vraiment réglé : il manque la preuve avec le VRAI serveur. Joue au TEST (jamais en production, compte de test, voix fabriquée, 200 demandes/jour partagées : reste sous 40) : 1) 20 phrases de voix homme/femme, calme et bruit de chantier, accents, par wily-hoeren de TEST ; mots justes, temps de réponse ; 2) la phrase « Was ist heute wichtig? » pendant le renouvellement de la page de la ville : la réponse ne doit pas se perdre ; 3) quota vide (429) : l'appareil prend le relais et le dit. Donne les chiffres bruts et répare la cause. »
Les sons se refont avec `synthG.py` et `laut2.py`. Fini quand : les trois points ont des chiffres bruts du vrai serveur de test.

## 6. Décisions et raisons ; ce qui ne marche pas
- **Le serveur seul est moins bon que l'appareil en voix claire** (27 justes sur 60 contre environ 53). Donc : l'appareil d'abord s'il est sûr, le serveur ensuite, les deux jugés ensemble (`fernSatz1225.js`).
- **Whisper small sur l'appareil en premier** : 1 phrase juste sur 30 avec accent (5 avec les mots de la maison), 4 à 5 secondes par phrase. Écarté.
- **La grande oreille de 142 Mo** (6c7919b430b, clé josan:stimme_ohr_1225) : ne pas poser. « elle ne se télécharge jamais sans que la personne le demande » (COORD).
- **Dire « allemand » au serveur** est nécessaire : sans cela, 33 phrases sur 60 avec accent français revenaient en français.
- **La longue liste (231) utilisée comme la courte fait du mal** : 89 → 70 justes sur les phrases neuves, « Ich mache Feierabend » devenait « Ich habe Feierabend? ». Elle ne parle donc que si rien d'autre ne va, et seulement comme phrase entière.
- **L'ordre des phrases dans l'aide du serveur compte** : la dernière attire le plus. Avec « Ich bin krank » à la fin, « Ich brauche neue Handschuhe » devenait « Ich bin krank ». Elle est donc au début.
- **L'aide rend le bruit bavard** : sur du bruit seul, le modèle écrit « Ich bin krank ». D'où le rejet sous −1 (0 phrase juste perdue sur 98) et le rejet d'une phrase répétée trois fois.
- **Aucun nom ne part au serveur** ; les noms sont corrigés ensuite sur l'appareil.
- **La liste du Mitarbeiter ne sert pas au bureau** : « wo arbeite ich heute » y sonne comme « wo arbeitet Enno heute ».

## 7. Pièges
- Pas de `(?<=` ni `(?<!` dans `src` : casse les vieux iPhones. Essai : `src/lib/assistent/__tests__/kein-lookbehind-1225.test.js`.
- `AssistentFrage.jsx` : après chaque changement, `node scripts/smart-assistent-1223/komplemente.mjs`. Après une fiche : `node scripts/zwilling-fichen-index.mjs` et `node scripts/messung-schalter-manifest.mjs`.
- Voix, construction de l'app et essais en même temps : lenteurs, faux rouges, mémoire pleine. Un seul à la fois.
- La grande série dure plus d'une heure. `src/__tests__/lauf4/liens*` prend 9 minutes seul et était déjà rouge. `smart1-sinn-1225` dure 12 minutes.
- Banc de voix : il lisait parfois encore la réponse précédente et comptait un faux. `bma8.mjs` attend 0,9 s ; rejouer seul tout « faux » (`nach.py`) avant de le croire.
- Après « leeren », la première réponse d'un téléphone neuf peut être décalée d'une phrase : le banc attend 9 s après le premier appui (`OHNE=1`).
- Une phrase « sue » donne de beaux nombres : 147 sur 168 pour les phrases réglées, 67 pour des neuves le même jour.
- La fermeture de Wily dans la ville : le bouton `.wpl-lade-zu`, sinon le banc ne peut pas toucher le micro suivant.
- `git branch -r --contains` prend une minute par sha ici ; `git rev-list <branche>` puis `grep` est immédiat.

## 8. Outils (dans `docs/plan-1217/compte5/reprise-1226/outils/FONCTIONS-2/`)
Les scripts portent en dur `S=/tmp/claude-0/s/242106313833/scratchpad` : remplacer par le dossier neuf ; `$S/wg` est l'arbre de travail, `$S/voix` ce dossier. `LISEZMOI.md` dit comment tout remonter.

| Fichier | À quoi il sert | Commande |
|---|---|---|
| `bauen.mjs` | construire l'app pour le banc (environ 100 secondes) | `BANK_TMP=$S/bo22 node bauen.mjs <arbre> $S/bo22/dist` (effacer d'abord `$S/bo22/dist.stand`) |
| `synthG.py` | fabriquer les 7 voix avec accent | `python3 synthG.py textes/neu24.txt wavN3` |
| `laut2.py`, `nurlaerm.py` | bruit de chantier, voix rapide ; bruit seul | `python3 laut2.py` |
| `hilfe.py`, `hilfe.json` | Whisper turbo local AVEC texte d'aide et confiance | `WD=wavN3 N=24 SZ=neu24.txt python3 hilfe.py h3.json akwbpqr -` |
| `ma8.sh`, `bma8.mjs` | dire les phrases au micro de l'app du Mitarbeiter, 390 | `TXJ=<textes serveur> WAVS=<dossier wav> bash ma8.sh <nom> <arbre> <dist> a000.wav,a001.wav` ; `OHNE=1` = téléphone neuf ; `BILD=<préfixe>` = images |
| `p6.py`, `nach.py`, `lpq.py` | compter juste, bouton, faux ; liste à rejouer ; seuil de confiance | `python3 p6.py T3 neu24.txt C1 C2` |
| `bank-stadt2.mjs`, `lauf-stadt.sh` | parler à Wily dans la ville, 390 et 1440 ; compte les fichiers de modèle chargés | `bash lauf-stadt.sh` ; `WAHL=geraet` ou `spaeter`, `TOT=1` = serveur en panne |
| `mesures-1226/` | tous les résultats bruts du 26.12. | KA, OA, NA = avant ; KC, OC, C1, C2 = après |
| `textes/kernziel.txt` | chaque phrase de la longue liste et la réponse de Wily | à lire |

## 9. Questions ouvertes et choses non vérifiées
- Au Chef : la durée de conservation par catégorie (Stammdaten › Aufbewahrungsfristen) n'est fixée nulle part.
- Ma question « est-ce que j'agrandis cette liste ? » est **close** : COORD a dit oui le 26.12., c'est fait (231), et cela n'aide pas les phrases neuves.
- Non vérifié : vraie voix, vrai Cloudflare avec du son réel, vrai téléphone, iPhone, beauté de la voix à l'oreille, quota réel, coût exact avec un texte d'aide plus long.
- Que Cloudflare rende bien `avg_logprob` : écrit dans sa documentation, pas vu dans une vraie réponse. S'il manque, tout marche comme avant, sans le rejet : regarder alors le bruit de près.
- **Le micro avec le vrai serveur, en clair.** Prouvé : la fonction `wily-hoeren` est posée au test et en production et refuse sans clé (401), dit par COORD. **Pas prouvé :** qu'une phrase dite revient juste du vrai Cloudflare, en combien de temps, et ce que la personne voit quand le quota est vide. Tous mes chiffres viennent du même modèle joué au banc, avec un serveur simulé. On ne peut donc pas encore dire au Chef que le micro est réglé.

## 10. Rendez-vous et tâches programmées
Aucun. Je n'ai rien programmé et plus aucun de mes programmes ne tourne.

## 11. Ce que j'ai appris (Erfahrung)
- Le chemin d'une phrase dite : `stimmeGeraet.js` (micro, Vosk, fin de phrase) → `hausHoeren` (réécoute avec les phrases de la maison, puis la liste courte) → `ohrServer.js` (serveur) → `fernSatz1225.js` (juge les deux) → `AssistentFrage.jsx` (`stellen`) → `namenDavor.js` → `unterwegs.js` → la carte. Chercher la faute d'abord dans le premier maillon faux.
- Le même texte ne passe pas pareil au bureau (`kontext.drole` rempli) et chez le Mitarbeiter (`drole` vide). Sans noms = app du Mitarbeiter.
- Une phrase courte se perd dans une grande liste. Le même son écouté avec peu de phrases permises est bien mieux reconnu.
- Mieux vaut deux boutons qu'une carte fausse, et mieux vaut « pas compris » que deux mauvais boutons.
- Le Chef parle avec un accent français, au bureau, avec un réseau parfois faible. C'est ce cas-là qu'il faut jouer d'abord.
- Le Chef juge ce qu'il voit : un téléchargement, une voix de femme ou un texte absurde pèsent plus qu'un pourcentage.

## 12. Mes erreurs
- **Mesurer sur les phrases du réglage.** Cause : elles étaient sous la main. Coût : j'ai cru à 147 sur 168, c'était 67 sur des neuves. Remède : écrire les phrases neuves avant, ne rien régler dessus.
- **Élargir la liste sans mesurer d'abord sur du neuf.** Coût : une version qui faisait moins bien ; vue à temps, avant de livrer.
- **Croire le banc.** Des « faux » étaient la réponse précédente. Remède : rejouer seul.
- **Tout lancer en même temps.** Coût : la grande série tuée faute de mémoire, à refaire.
- **Avoir compté sur l'oreille du serveur sans la langue.** Le serveur écrivait en français ; corrigé en urgence (7281021c02a).
- **Regex avec `(?<!`** : casse les vieux iPhones. Remède : jouer l'essai `kein-lookbehind-1225` avant de livrer.
- **Trouvé chez d'autres :** la liste des noms partait au serveur au début (retirée par COORD le 25.12. à 18:48).

## 13. Les interdits qui touchent mon travail
- Chef : « Willy c'est un homme, c'est pas une femme. » Jamais une voix de femme, même en secours : sinon aucun son.
- Chef : « Normalement je ne devrais pas avoir besoin de télécharger quelque chose. Il doit déjà être prêt. » Aucun bouton ni pourcentage de téléchargement.
- Chef : « La voix peut sortir de la maison je n ai rien interdit. » Seul le son sort ; aucune liste de noms (décision de COORD, écrite dans INTERDITS.md) ; rien n'est gardé ni écrit dans un journal.
- Ordre de départ : « Ne touche ni à l'entête, ni aux onglets, ni au menu, ni à la barre du bas, ni aux droits. »
- Lexoffice : regarder seulement, jamais « An Lexoffice senden », jamais lire ni écrire sa clé. `autopilot:geld_1214` jamais.
- Ne pas remettre au bureau la règle retirée de `schirm1225.css` (COORD). Les cartes du Zwilling restent en bas.
- À ne pas prendre : 6c7919b430b (142 Mo), ff7b273f9fa et 76c8901e6cc (remplacés). 670c2d7b365 (le modèle Vosk) est déjà dans le train 66.
- Une page de la ville passe par LOTS-VILLE, jamais directement dans l'app (`c4/fonctions-2-stadt-stimme-seite-1225`).

## 14. Les instructions du Chef reçues, et leur état
| Date | Mot pour mot | État |
|---|---|---|
| 24.12., 13:19 | « la reconnaissance meme de la voix n est thrs pas effective..poser des questions vocalement est tjrs limité..tt le smart et josan assistant doit etre programmer a fond » | faite pour le moteur ; la compréhension avec accent fort est en cours |
| 24.12., 16:21 | « Il doiz avoir la voix d un homme » | faite |
| 24.12., 16:24 | « c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. […] » | suivie |
| 24.12., 17:15 | « fais attention au CSS » | suivie |
| 24.12., 21:39 | Wily comprend tout le vocabulaire et tous les ordres (transmis en résumé) | en cours, avec les autres fenêtres |
| 25.12., nuit | « il entend pas bien les questions » | nettement mieux au banc ; pas prouvé avec sa voix |
| 25.12., matin | « On pouvait changer les dates pour voir les changements dans chaque module » | faite pour mes modules |
| 25.12., 17:02 | « Willy est encore très médiocre, surtout la conversation avec le micro. Il ne comprend presque rien. Avant de pouvoir lui parler, il faut d'abord télécharger des choses. Normalement je ne devrais pas avoir besoin de télécharger quelque chose. Il doit déjà être prêt. » | téléchargement : faite ; compréhension : en cours |
| 25.12., 17:06 | « Willy c'est un homme, c'est pas une femme. Parfois il y a la voix de femme. […] La conversation n'est pas fluide. […] Ce qui est écrit sur l'écran, c'est 1000 fois différent de ce que je dis. » | voix et conversation : faites ; texte : en cours, le lot de la partie 3 l'améliore |
| 25.12., 18:41 | « La voix peut sortir de la maison je n ai rien interdit » | faite |
| 26.12. | toutes les clés finies allumées ; « pas de téléchargement avant » (transmis par COORD) | faite pour la ville |
| 26.12., 11:48 et 12:13 | s'arrêter, pousser, écrire le passé, le présent et le futur | faite avec ce fichier |

## 15. Mes stratégies
- **Ce qui marche :** partir d'une vraie phrase ratée ; regarder les trois textes (appareil, serveur, décision) ; corriger un seul maillon ; rejouer dans l'app construite, pas seulement en essai ; avant et après sur les mêmes sons ; puis des phrases neuves.
- **Aller vite :** `hilfe.py` juge un texte d'aide en 10 secondes par phrase, sans construire l'app. Construire et jouer seulement les bonnes idées.
- **Ce qui fait perdre du temps :** la grande série à chaque petit pas ; plusieurs mesures à la fois ; allonger des listes de phrases.
- **Ma recommandation :** poser le lot de la partie 3, puis faire parler le Chef dix minutes à Wily et lire le journal. Dix vraies phrases vaudront plus que mille phrases fabriquées. Ensuite seulement, continuer le réglage.

## 16. État le 26.12., 15:00
**Poussé**
| Branche | sha | État |
|---|---|---|
| `c4/fonctions-2-echt-1226` | 2a09f5a25a2d7553c3021d6b1fc5259ca6730d3a | contient 5066799f4a2 ; app construite et jouée (2 questions à 1440, serveur plein à 390, serveur simulé) ; suite entière en cours, pas encore verte ; après le 67 |
| `c4/fonctions-2-ville-voix-1226` | 06a3ba1655863bcfbb05bcf2dc4e5cf1a639f616 | page de la ville, chez LOTS-VILLE ; jouée sur une page corrigée à la main, pas sur une page construite depuis les sources |
| `c4/fonctions-2-meintest-1226` | 823fc0085458b39a323f89c3c6182b6c081e40be | outil de compte seulement (`VORN=1`), rien pour l'app |

**Fait** : micro avec le vrai serveur (40 demandes, `FONCTIONS-2-MIKRO-1226.md`) ; accent, pistes A à D (`FONCTIONS-2-AKZENT-1226.md`) ; dix phrases pour le Chef (`CHEF-PARLE-A-WILY-1226.md`).

**En cours** : suite entière par paquets de 120 fichiers ; 20 phrases neuves du Mitarbeiter en 6 voix, hors serveur.

**Reste**
1. Comparer les rouges de la suite à la base, puis sha à S5 et COORD.
2. « Meintest du … ? » : rien au bureau ; chez le Mitarbeiter, décider après les phrases neuves, avec et sans `josan:wily_leser_vorn_1226`.
3. Régler sur les vraies phrases du Chef. Aucune demande de ma part au serveur TEST aujourd'hui : elles sont pour lui.

**Pièges**
- La suite fait 14 903 fichiers. Avec un `--shard=i/16`, on ne voit rien avancer ; jouer par listes.
- La mémoire de la machine a manqué une fois avec la suite et un autre essai en même temps.
- La mesure de la partie C comptait aussi les phrases que l'app comprend déjà. Toujours comparer à ce que l'app répond.

## 17. État le 26.12., 17:15
| Lot | sha | État |
|---|---|---|
| Accident, 112 d'abord | e011abb450c4fdbe825845858b2f075d5ad0fb86 (`c4/fonctions-2-unfall-1226`) | vert, donné à LOTS-RESTES pour le 67b |
| Micro | 2a09f5a25a2d7553c3021d6b1fc5259ca6730d3a | vert (1 545 voisins), donné à S5 |
| Accent, `josan:ohr_leser_1226` éteinte | tête de `c4/fonctions-2-ohr-leser-1226` (contient les deux autres) | vert, joué dans l'app, donné à S5 |
| Page de la ville | 06a3ba1655863bcfbb05bcf2dc4e5cf1a639f616 | chez LOTS-VILLE |

**À décider par COORD et le Chef** : donner les noms du plan au serveur comme aide (partie G).
**Reste** : régler sur les vraies phrases du Chef ; `nova-3` un jour où le TEST a des demandes libres.
**Piège** : `c4/fonctions-2-meintest-1226` est remplacée, ne pas la prendre.

## 18. État le 26.12., 19:00
| Lot | sha | État |
|---|---|---|
| **Le seul à prendre** : `c4/fonctions-2-alt-iphone-stadt-1226` | 70902bb68d862591390d486472ec379a2d2e1c57 | contient micro, accident, accent, vieux iPhone, ville, noms ; donné à S5 pour le 70 |
| Vieux iPhone | 53dab6bc431af900c98987ece4684570e43ef91e | avant iOS 16.4 le bouton micro manquait ; le serveur écoute seul, en allemand |
| Vieux iPhone, ville | 8d77036c7068bf6ee42bb99a5437150d40d15314 | côté app seulement, la page ne change pas |
| Noms rapprochés sur l'appareil, sous `josan:ohr_leser_1226` | 70902bb68d8 | 60 sons : 27 → 33 (39 avec les noms au serveur, interdit) ; 80 sons neufs : 38 → 44 |

Contrôle du 69 réuni (c5e6bd7248b), part 2/3 : 56 fichiers, 2 707 verts, 0 rouge.
**Pas couvert sur un vieil iPhone** : les autres langues, le micro du Chat et la dictée du Tagesbericht : ils ont besoin du moteur de l'appareil.
**Pas prouvé** : un vrai vieil iPhone, une vraie voix.
**Outils** (`outils/FONCTIONS-2/echt-1226/`) : `bma9.mjs` avec `ALT=1` et `bank-stadt4.mjs` avec `ALT=1` imitent un vieil iPhone ; `nam.test.js.txt` compte les noms ; `laerm4.py` mesure le bruit.

## 19. État le 26.12., 20:00 : bruit et phrases vides
**`c4/fonctions-2-laerm-1226` = c05616d6f464dbeb896966c98b3f31d77a0df682** : 70902bb68d8 + 2 commits. Aucune clé neuve, aucune migration. **Fonction serveur à reposer : `wily-hoeren`** (« 2026-12-26.2 »), au TEST puis en production ; app et fonction dans n'importe quel ordre.

| Question | Réponse mesurée (voix fabriquées, même modèle, hors serveur) |
|---|---|
| Nettoyer le son avant l'envoi ? | Non : 74 sons, trois façons, aucun gain. Pas construit |
| Fin de phrase dans le bruit (48) | accent polonais : attente 5,5 → 3,9 s et 5,6 → 4,2 s, demandes 4,0 → 2,9 et 3,9 → 3,1 ; phrases sans fin nette 3 → 1 |
| Pourquoi 32 vides sur 140 ? | Ni durée (3,18 s contre 3,17), ni niveau (0,085 contre 0,090), ni début (0,24 s partout) : le modèle recopie l'aide |
| Deuxième écoute sans l'aide | 17 des 32 ont un texte ; 12 bonne réponse ou bon bouton, 3 mauvaise lecture, 2 à côté ou pas compris |
| En tout sur les 140, avec `josan:ohr_leser_1226` | 77 → 89 (65 sans la clé et sans la deuxième écoute) |
| Bruit seul (18 sons) | aucun ne devient une phrase |

**À savoir** : la deuxième écoute a été mesurée avec un modèle local plus simple que le vrai serveur ; le nombre de phrases vides y sera différent. À revoir au TEST après la pose.
**Reste** : régler sur les vraies phrases du Chef ; `nova-3` un jour où le TEST a des demandes libres.

### 19 bis. Correction : vrai serveur du TEST, 20 sons
Le gain « 32 → 15 vides, 77 → 89 » vient du modèle local et **n'est pas confirmé** au vrai serveur : 9 des 12 sons « vides » y rendent un texte dès la première écoute, 1 reste vide, 2 en 504. La deuxième écoute a servi une fois, sans résultat. 8 claires : 7 justes, 1 en 504. `wily-hoeren` « 2026-12-26.2 » n'est donc pas à poser en production sans nouvelle mesure (ancienne contre nouvelle, autre heure). Données : `echt-v2.json`, `echt-v2b.json`.
