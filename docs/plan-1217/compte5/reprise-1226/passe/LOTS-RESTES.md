# LOTS-RESTES
Écrit le 26.12.2026, après l'ordre d'arrêt du Chef (11:48).

## 1. Qui je suis
Fenêtre ouverte par COORD pour finir les lots restés en route : Leistungsnachweise, démarrage de l'app, rouges des trains, listes générées, accidents, puis réunion des lots de Wily.

Ordres du Chef reçus par COORD, mot pour mot :
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- L'assistant s'appelle Wily dans tout ce qui est neuf ; l'app et la maison restent Josan. L'app est en allemand seulement (résumé, pas sa phrase).
- 26.12., 11:48 : « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. »

Ordres de COORD, dans l'ordre du 26.12. :
1. Chercher les lots oubliés (`compte4/reprise-1224/OUBLIES-1226.md`).
2. Prendre les causes restantes de d034b20f720 : « hört um 12 auf », « wieder rein, war raus » et leurs voisines, avec des phrases neuves de contrôle.
3. Contrôler la tête du 64 (S5, 9b46c9364cf).
4. Réunir pour le 65 : MA-1, mes causes, K7, Z2, SMART-1.
5. Jouer la grande série Wily sur la tête du 65 et envoyer un petit sha de réparations avec le delta de migration 20261226010800.
6. Arrêt.

## 2. Fait et publié
« Dans le 64 » veut dire : contenu dans 633c099b7fe, vérifié par git. COORD a écrit que le train 64 est en production. Je n'ai pas regardé la production moi-même.

| sha | effet pour la personne | clé / migration |
|---|---|---|
| c9f52a0930b, 166c3cb5102 | démarrage plus léger, dates brutes et carte « Zwilling » réparées | docs/schalter/start-differenz-1224.md |
| fe7f964ba5c, 1d094269dde | rouges des trains 44 à 53, onglets des Leistungsnachweise revenus | aucune clé neuve |
| a77995d471e | une personne du bureau avec compte actif et fiche déclare et relit SES accidents ; plus de refus 403 en ouvrant l'app | migration 20261226010000 (posée, dit par COORD) |

Le détail des lots du 24 et du 25.12. est dans `compte4/reprise-1224/LOTS-RESTES.md`.

Dans le 66 (be458bc4b7d, branche c2/zug66-1226), vérifié par git : ma réunion de524b6a2f1. Je ne sais pas si le 66 est en production, ni si la migration 20261226010800 est posée : non vérifié. Elle contient :
- « Dario hört um 12 auf » n'ouvre plus « Person entfernen » mais la nouvelle heure de fin ; « … wieder rein, war raus » remet la Schicht au lieu de retirer la personne.
- « komm nicht aus dem Bett » devient une Krankmeldung avec les bons jours.
- « Max zieht um, nee, er ist neu eingezogen » n'ouvre plus un déménagement ; un oiseau sur le toit n'est plus une alerte.
- Migration 20261226010800 avec son retour : une ligne de catalogue, sans clé ni fonction. Le pas « Roh: Zusagen Folgen » s'appelle « Zusagen auf den neuen Platz übernehmen ».

## 3. Fait, PAS encore en ligne
Branche **c4/restes-65-1226**, sha **290d35dc3c11de7b8de4fdc622537d5ab27151b8**, base 3cb4b551cd9 (tête du 65). Aucune clé neuve, aucune migration de plus que 010800.

Ce qui n'est PAS dans le 66 :
- MA-3 90f642626e59b1c2c4c24c2ce847ac7557c9819a, réuni (conflits réglés à la main).
- b68cb1a5d4c : 30 fichiers lus et inscrits au registre de lecture ; écritures neuves classées en D1 et D2 ; le leser du Bautagebuch cite la vraie liste du droit serveur `baustellen.write` (son écran garde sa liste plus étroite) ; « Erfass den Artikel Winterjacke für die Schutzausrüstung » s'appelle « Winterjacke ».
- 290d35dc3c1 : délai de l'essai smart1-sinn-1225 passé de 240 à 480 s.

Essais :
- Grande série, FINIE, sur **de524b6a2f1** (pas sur 290d35dc3c1) : 1 477 fichiers demandés et rendus, 24 796 verts, **10 rouges**. Cinq du registre de lecture et de D1/D2, un droit `baustellen.write`, un nom d'article, un Lookbehind (`alsVorschlag1226.js`, corrigé par 3cb4b551cd9), plan-satz-1225 (vert après la réunion, cause non cherchée), smart1-sinn-1225 (délai).
- Les dix ont été rejoués après réparation et sont verts ; smart1-sinn seul en 517 s, avant le changement du délai. Liste : `outils/LOTS-RESTES/serie-x65-rouges-de524b.txt`.
- Sur 290d35dc3c1 : 163 phrases rejouées, même résultat qu'avant, 152 sur 163 comme attendu ; les 11 autres sont lues une par une, aucune n'ouvre de carte dangereuse.
- La grande série n'a PAS été rejouée sur 290d35dc3c1, et cette tête n'a PAS été construite. Dernière construction bonne : 23241b65ecd.

## 4. À MOITIÉ FAIT
Rien dans le code : pas de branche « halb », tout est commis et poussé. Une réunion locale abandonnée (e03501350d0) n'est pas poussée, exprès : le train 63 l'a remplacée.

Commencé, pas fait : réunir MA-1 **fb6948d48119720a56ec5e2d764d45f6d705a3b7** (c4/wily-trainiert-1225). Essai à blanc contre 290d35dc3c1 : conflits dans `katalog-wily-1224.json` et `unterwegs.js` au moins (sortie coupée après ceux-là). MA-1 annonce aussi `AssistentFrage.jsx`, près de `const gp =` : garder `mL`, `mv`, `gp = mv || (!dauerKlar && trainiertAn(…)) || maDarunter(…)`, et `maGanz` avant le partage en deux.

## 5. À FAIRE ENSUITE
1. Réunir 290d35dc3c1 avec la tête publiée la plus neuve. Fini quand `git merge-base --is-ancestor` le dit.
2. Réunir MA-1 fb6948d4811. Fini quand les 163 phrases ne montrent aucune carte dangereuse.
3. Refaire le catalogue (`WILY_KATALOG=bauen`, essai katalog-liste-1224), puis `node scripts/register-vor-zug.mjs`. Fini à rc 0 et lecture « Tout est lu et inscrit. »
4. Construire, puis rejouer la grande série sur le sha exact. Fini quand demandés = rendus et 0 rouge.
5. Funktionscode 275 de Mühlberg : attend une main humaine.
6. Relire `OUBLIES-1226.md` : il date du 26.12., 05:40, une partie est réunie depuis.

## 6. Décisions et raisons
- Danger : la lecture de MA-3 passe avant tout autre lecteur (ordre de COORD). « offener Schacht ungesichert » est donc une alerte avec la carte « Problem » derrière ; j'ai changé l'attente de l'essai privat.test.js pour cela.
- Maison et Mietvertrag : la réponse d'A4 (unt-f20) a remplacé celle de MA-1 (unt-f7, unt-f15).
- « fertig zum Abrechnen » : la direction reçoit ln-f12 ; le Projektmanager n'y a pas droit et reçoit nb-f17.
- Trop large et refait : ma première règle « wieder rein » prenait aussi les papiers et les Schulungen ; ma règle de maladie prenait l'enfant malade pour la personne.
- Un pas neuf au catalogue ne réécrit jamais 20261216400000 (en production) : il passe par un delta.

## 7. Pièges
- `node scripts/adapt-jumeau-1216/katalog-sql.mjs` RÉÉCRIT la migration 20261216400000, même avec `--help`. La remettre avec `git checkout`.
- `nachtragen.mjs` derrière un tube est coupé : écrire sa sortie dans un fichier.
- vitest met à part un fichier qui n'a pas démarré : comparer demandés et rendus (voll.sh le fait).
- Jamais d'essai ni de build pendant un inventaire ou register-vor-zug.
- Durées ici (4 cœurs, 16 Go) : grande série environ 50 min ; registres quelques minutes ; smart1-sinn-1225 presque 9 min seul.
- Essais qui construisent l'app, toujours seuls : p057-lohn-kommunikation, stille-sicht-1224, c2-garde-hotes, start-ma-leicht, l2-ma-schlank-prod-an, ma-weg-direkt.
- Ne pas lancer d1-zusammenfuehren.mjs : D1.json a des ajouts à la main. Inscrire dans D1.json et dans d1-teile.
- Conflits de listes générées : prendre la version du train, puis refaire les registres.
- Une regex avec `(?<!` ou `(?<=` empêche un vieil iPhone de charger l'app.

## 8. Outils (`compte5/reprise-1226/outils/LOTS-RESTES/`)
Les chemins /home/user/vor0 et le scratchpad sont écrits en dur : les changer d'abord.
- `voll.sh <nom> <filtres…>` : série, demandés contre rendus, rouges. `rote.py <nom>` : le message de chaque rouge.
- `gef.sh <phrases> <résultat>` : joue `alle.txt` (163 phrases inventées, `profil|carte attendue|phrase`). Copier avant `_tmpgefahr.test.js` dans `src/__tests__/wily-1224/`, l'enlever après. Dernier résultat : `phrases-resultat-290d35.txt`.
- `_tmptempo.test.js` (variables EIN et AUS) : temps par phrase. Médiane 66 ms sur a934c2bc734, 196 ms sur le 64 (`tempo-par-phrase.txt`).
- `od.py` : pendant une réunion, les différences mot à mot de chaque conflit.
- `_au1226.mjs` : banc « Arbeitsunfall melden », à mettre dans `scripts/planspiel-abnahme-1222/`, app construite ; `BANK_TMP=<dossier> TZ=Europe/Berlin node … spiel`. Il lit une carte des clés `prod.tsv`, non poussée.
- `baue.sh <arbre>` : construction pour le banc. `n26.py` : déjà joué, sert de modèle, ne pas relancer.

## 9. Questions ouvertes et choses non vérifiées
- Aucune question au Chef de ma part.
- Non vérifié : construction et grande série sur 290d35dc3c1 ; état de la production après le 64 ; pose de 20261226010800 ; profils-1111/verw-c-sondes.rouge, jamais joué (demande SONDES_DIST).
- Non poussé : une variante locale de `woche.mjs`, car elle porte de vrais lieux et numéros de projet ; les photos et le monde du banc, qui se refont.

## 10. Rendez-vous et tâches programmées
Aucun que je connaisse. Je n'ai pas relu la liste des tâches programmées du compte.
