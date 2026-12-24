# COORD2 · tout mon passé · 24.12.2026

Deux vies, une seule suite :
- **Jusqu'au 24.12. 07:56 : COORD2 du compte 2.** Tout est dans `../../passation-coord2/` : `02-PASSE.md` (l'histoire), `01-ORDRES-CHEF.md` (ses 380 messages, mot pour mot), `03` et `04` (état et prévu ce matin-là), `07-FENETRES.md` (les fenêtres d'avant), `09-CE-QU-ON-NE-SAIT-PAS.md`. Je ne le recopie pas, il faut le lire.
- **Du 24.12. 07:53 à l'arrêt : COORD2 du compte 4**, cette page. Les mots exacts, message par message : `JOURNAL-COORD2.md`, à côté.

## 1. Ma mission
Le Chef, à moi : « c est oi le coordinateur general de ce compte ». Fusionner, mettre en ligne, poser les migrations, allumer et éteindre les clés, rendre compte au Chef. COORD4 dirige les fenêtres.

Ses ordres dans ma fenêtre, dans l'ordre (tous dans le journal) :
1. Prouver que la passation est lue en entier ; les mises en ligne continuent pendant ce temps ; ne rien inventer.
2. « Si c'est que tu vois que c'est une bonne décision, tu tranches selon tes recommandations. Mais je t'interdis de te créer des règles. »
3. « Corrige urgemment ce qui te paraît faux. Si tu as assez de sources qui te disent que c'est faux ou d'arguments. »
4. « Remets exactement le plan assistant complet comme c'était avant. » (avec les lignes d'Optimierung)
5. « Relance tous les agents que j'ai arrêtés. » (réponse : aucun n'était arrêté, deux commandes chez moi, refaites)
6. 10:01 : tout arrêter, pousser, un seul prompt pour l'autre compte. 10:12 : y mettre le passé complet de toutes les fenêtres, le mien compris.

## 2. Tout ce que j'ai fait
### Mises en ligne (la production était h108, b57acb64781)
| Production | Lot | Ce que le Chef voit | Version |
|---|---|---|---|
| ~08:09 | h109 | Planungsassistent ouvert, en haut | 5377c162bdf |
| 08:18 | h111 | longues listes, ombre du bas sans animation | 9b842e391e9 |
| 08:23 | h110 | onglet « Vorbereitete LN der Projekte » | d486095fc0f |
| 08:29 | h120 | Tankbeleg : « Zuschneiden » et Prüfung | 8d1c9e63159 |
| 08:34 | h123 | Lage : tout visible sans clic (devenue trop longue, voir h173) | bb5f7a5bef5 |
| 08:42 | h124 | Entscheidungen : recherche, filtres, boutons en haut | c2a7bf47348 |
| 08:48 | h112b | Team, Baustellen-Postfach | aeadb438519 |
| 08:51 | h136 | carte des LN de projet (1 sur 4 seulement, voir h139) | adf43bbb2b4 |
| 09:00 | h137 | LN-Postfach en hauteur entière | e6c08ed7f9b |
| 09:07 | h128 | Fuhrpark : bouton en haut (**erreur**, voir h168) | 8dbe1412619 |
| 09:11 | h139 | les quatre LN d'Offenbach sur une carte ; vu à l'écran, 4 sur 4 | 26e20f8439e |
| 09:20 | h129 | Kraftstoff : la bande rouge dit les noms | c86d304fe36 |
| 09:26 | h151 | LN : l'heure écrite dans « Bearbeiten » compte | fc109d2b8fa |
| 09:32 | h157 | « An Lexoffice senden » toujours visible ; vu à l'écran | 375269eeb08 |
| 09:38 | h152 | onglets du Planungsassistent, 44 px ; vu à l'écran | ea76396e8d4 |
| 09:45 | h156 | SAP-Nr. et Share-ID sur la feuille de la Schicht | 24770a4dcf7 |
| 09:51 | h172 | « → Wochenplan » sur la carte des LN | 7fdd89b51ca |
| 09:57 | h173 | Lage, longueur du 22.12. | c7f0b8fb76b |
| 10:04 | h176 | paie, code seul, clés éteintes | 2cb1d990d49 |
| refusé 10:06 | h168 | Fuhrpark : bouton de nouveau sous la liste. TEST seulement | 5d337c8940a |

### Clés changées
- `planung:kasten_fluss_1121` retirée, 08:00 (test et production) : plus de défilement dans le Kasten.
- `seite:ein_block_1224` retirée, production 08:10:23. `css:info_unten_1223` retirée, production 08:13:42 : elle envoyait les lignes d'Optimierung sous le tableau.
- `ma:platz_1223` et `ressourcen:platz_1223` retirées, production 09:21. Elles venaient de sa phrase du 23.12., 19:40 ; son ordre de ce matin est plus récent.
- `zeitbefund:abrechnung_trotz_abwesenheit_1224` et `zeitbefund:abrechnung_folgt_schicht_1224` : « an » en TEST seulement, 09:58.
### Migrations posées
- 20261224001100, 001200, 001400, 001500, 001600, 001900 (SRV2) : test puis production, 08:29 à 08:30 ; réponses comparées avant et après, identiques, deux lectures 4 à 10 fois plus rapides.
- 20261224003100 : TEST seulement ; en production juste avant h127.
### Lu en production, nombres seulement
Paie, Urlaub, Kraftstoff, noms doubles, Lexoffice, LN d'Offenbach : résultats dans `../COORD2.md`, « Lu en production ».
### Outils faits
`lots-band3.sh` (la chaîne), `probe.sh` (réunir toute la file à blanc), `merge1.sh` (fichiers calculés), `sql.sh` (réessaie sur 502), `pose.sh` (contrôle réessayé 6 fois), `pruef/*.mjs` (écrans du test).

## 3. Ce que j'étais en train de faire à 10:01
- h176 partait en production, h168 en test ; la chaîne devait enchaîner sur h182 (285419308ed), puis la file.
- J'attendais les « bon » de Z5 et d'ABNAHME-2 pour allumer les deux clés de paie. **Plus valable tel quel** : pas avant `lohn:krank_tag_antwort_1224`.
- J'attendais la tête refaite de CSS-BUERO (bureau sans boîtes) pour la faire passer devant : arrivée depuis, 155e0d809b7, pas encore essayée.
- J'attendais le petit lot de S5 (trois blocs tout en bas) : pas commencé chez S5.
- Réunion à blanc de toute la file : `coord2/probe-reihe-0953`, tête d9b351047a9. Z5 l'a bâtie ; 400 fichiers d'essais sur 6004 joués, aucun rouge.

## 4. Ce que je comptais faire ensuite, dans l'ordre
1. h168, puis h182, puis la file de `outils-coord2/lots/reihe.txt`, un lot à la fois, environ 6 minutes chacun.
2. Dès que c'est prouvé, devant tout : 6bb58787d4c (« Übernehmen » pour les LN d'Offenbach), la tête de CSS-BUERO, le lot de S5.
3. h115 puis h132 (Wochenplan complet comme le 22.12.).
4. h127 avec sa migration 003100 ; h167 avec `fix:urlaub_nachholen_1224` ; h135 avec `stammdaten:wie_vorher_1224`, après revérification.
5. Paie : trois « bon », `lohn:krank_tag_antwort_1224`, puis les deux clés ensemble ; lot 2 avant le 31.12. ; `lohn:krank_tag_antwort_1224` avant la clôture de janvier.
6. Après chaque lot : faire regarder le vrai écran à 1440 et 360 par qui a le compte test, corriger, dire l'heure au Chef.
7. Faire recompter RECETTE jusqu'à 0 écart avec le 22.12. (731 ce matin, 267 avec la file).
8. Corriger l'étiquette « Lieferant (Tankstelle) in Lexoffice » selon sa réponse.
9. **Lundi 28.12., 08:00** : regarder le premier envoi du serveur de mail (04-PREVU.md). Chaque matin à 06:41 : rapport de nuit de l'autopilote.
10. Écrire les fichiers des migrations posées sans fichier (liste ci-dessous, question 1) dans la version.

## 5. Ce que j'ai appris
- **Toujours regarder comment c'était le 22.12. avant de bouger quelque chose.** Mes deux fautes viennent de là : Planungsassistent remis sans les lignes d'Optimierung ; bouton du Fuhrpark monté en haut alors qu'il était sous la liste.
- **Comparer le sha posé avec le dernier commit de la branche** : h136 n'avait que 1 LN sur 4, la bonne version était le commit suivant.
- **Voir l'écran avec les vraies données** : la base de test n'a aucun LN de projet ; « vert en test » ne prouvait rien là.
- **Mesurer la longueur** quand on ouvre tout : la Lage est passée à 58 écrans de téléphone avant h173.
- `api.supabase.com` en 502 (08:59) arrête le contrôle, pas l'app. Le contrôle réessaie maintenant.
- Cloudflare code 971 (10:06) : trop de demandes. Attendre le temps donné, ne pas lancer `wrangler` pour regarder.
- Une chaîne en arrière-plan s'arrête à sa limite de temps (08:36, 40 minutes) : lancer avec 2 heures.
- La suite d'essais entière sur la machine qui pose fait croire « App startet nicht ».
- Conflits habituels : `css-kritisch-1221.gen.json` (refaire avec `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`), `listenBox1224.js`, l'entête d'`infoUnten1223.jsx`. Chercher les marqueurs de conflit avant chaque commit.
- **`autopilot:geld_1214` : ne jamais allumer.** Les 15 Tankbelege partiraient seuls à Lexoffice au passage suivant.
- LN d'Offenbach : faits le 11.12. ; « 00: 00 - 08:00 » avec un espace, illisible avant `hotfix:uhrzeit_lesen_1215` (15.12.). Les heures du plan sont bonnes ; seuls les LN gardent l'ancien manque.
- Lexoffice : la clé est là depuis le 02.12., valeur jamais lue ; 5 envoyés, 15 attendent, dont 2 déjà zugeschnitten.

## 6. Décisions
- Prises par moi : les clés ci-dessus ; Fuhrpark à sa place ; Kosten et Lohn-Monat pas bloqués par leur longueur ; paie posée clés éteintes.
- Refusées : 20261224003200 sans le mot du Chef ; 001300, 001700, 001800 ; bbe13972203 (retiré par S2) ; 91dc750c0a2 ; envoyer quoi que ce soit à Lexoffice.

## 7. Questions
**Au Chef, sans réponse :**
1. Lieferant dans Lexoffice : nom du Mitarbeiter (conseillé, étiquette corrigée) ou Tankstelle ? Sur les 12 déjà là-bas, 5 portent le même nom, 7 un autre.
2. Cloche : cacher la personne et le nom du papier médical à qui n'a pas ce droit (migration 003200) ? Conseil : laisser comme c'est tant qu'il n'a pas décidé.

**À l'ancien COORD2, avec ses réponses** (texte entier : `../../passation-coord2/QUESTIONS.md`) :
| Question | Réponse |
|---|---|
| 17 migrations en base sans fichier dans l'app ? | Pas voulu, un oubli. Tous les textes sont retrouvés ; la plupart sont dans c4/h98-prod-gleich-1224. **Reste à faire : les remettre dans la version.** |
| `fix:adressen_server_1224` allumée ? | Oui, à raison, avec 20261224000500 |
| La tâche d'argent toutes les 15 minutes envoie-t-elle ? | Non, tant que `autopilot:geld_1214` est « aus » |
| La purge des notifications lues efface-t-elle ? | Non, sa clé n'existe pas |
| Quelles anciennes fenêtres sont ouvertes ? | Aucune, les 24 sont archivées |
| 20261224001700 touche-t-elle aux droits ? | D'après son en-tête non, pas joué ; elle attend le mot du Chef |
| `lohn:krank_tag_antwort_1224` ? | L'allumer dès que Z4 a relu, avant la clôture de janvier |
| Offenbach : perdus ? où ? | Rien de perdu, 4 LN en base ; rangés trop loin (Archiv → Postfach → Projekte) |
| Regards en production | tous répondus, dernier à 09:40 |

**Encore ouvert, sans réponse de personne :**
- Kaiserlei : 6 lignes au LN, 7 personnes au plan ; la Schicht 20:00 à 06:00 « Offenbach » semble manquer.
- Deux LN archivés comptés sous Kaiserlei : viennent-ils bien du site « Offenbach » ? Pas prouvé.
- Planungsassistent fermé au téléphone : le Chef le veut-il ouvert aussi là ? À comparer avec le 22.12. avant de demander.
- Urlaub et Schicht le même jour : payé deux fois ? À mesurer (A6, ABNAHME-2).

## 8. Qui attend quoi
- De moi : COORD4 et toutes les fenêtres attendent la pose de leurs lots, avec l'heure dans « Posés ».
- J'attends : LOTS-RESTES (preuve de 6bb58787d4c), CSS-BUERO (essais), S5 (lot du bas de la Lage), A6 + ABNAHME-2 + Z5 (« bon » de la paie), Z1 (6 rouges d'e312c99f89b), Z3 (h147), MA-1 (h180), S2 (h135), CSS-TELEFON (h163).

## 9. Ce qui reste seulement ailleurs
- **Le regard sur la vraie production connectée** : je n'ai pas de compte test. L'ancien COORD2 l'a ; il écrit dans QUESTIONS.md. Outils : `passation-coord2/outils/handy/prod-*.mjs`. Dans le nouveau compte, le Chef doit redonner ce compte test s'il veut ces regards.
- Le PDF de `fichiers-chef/` : j'ai lu son texte, pas ses images. Les quelque 200 outils : pas tous lus.
- Mes journaux complets de pose restent sur ma machine ; l'essentiel est dans `outils-coord2/lots/band.txt`.
