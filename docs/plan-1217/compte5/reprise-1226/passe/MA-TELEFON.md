# MA-TELEFON

Écrit le 26.12.2026, après l'ordre d'arrêt de 11:48. Raccourcis : **R** = `docs/plan-1217/compte4/reprise-1224/`, **F** = `docs/plan-1217/planspiel-direkt-1223/`, **D** = `docs/plan-1217/compte5/reprise-1226/`.

## 1. Qui je suis

Je suis le regard du téléphone. Au début (24.12.) : tout ce que le Mitarbeiter fait au téléphone. Depuis le 24.12., 15:45 : chaque écran neuf ou changé, bureau compris, jugé en image à 360 et 390, clair et sombre, avant que sa clé s'allume. Depuis le 25.12. au soir, j'ai aussi joué les essais des trains 56 à 58, puis réparé les essais rouges anciens.

Je n'ai reçu directement du Chef qu'un mot : « Execute » (24.12.). Tout le reste est venu par COORD. Les ordres mot pour mot sont en partie 14.

## 2. Fait et EN PRODUCTION

J'ai vérifié par git que chaque sha de ce tableau est contenu dans le train 66 (`be458bc4b7d`). Que le train 66 est en production depuis 11:36, c'est COORD qui l'écrit dans R`DEMANDES-CHEF-1225.md` ; je n'ai pas regardé la production moi-même. L'état des clés vient des messages de COORD.

| Quoi, pour la personne | sha | Clé ou migration |
|---|---|---|
| App du Mitarbeiter : boutons finaux visibles clavier ouvert, nuit à l'heure de Berlin, trois chemins du Lohn, « AU » | c3714b929c7, 882382f54e7, 7249823611a (trains 5 à 15) | aucune |
| Huit écrans du bureau refaits au téléphone, Wily et son micro, « Drei Pläne », Kraftstoff, Zeiterfassung, Kompass, « Rücklauf », profils, Wochenplan | f20d38b26cf, 1d46a88b613, 4f85e6e706f, 7916e6bfd57, 46e5189eb42, d07e34bfc02, 1b0d6870bc0 (trains 28 à 36) | aucune |
| Lohn-Monat au téléphone : un vrai tableau, nom, heures et montant visibles à 360 | 560f5f0bf1c (train 40) | aucune |
| Chaque chose qui attend le Mitarbeiter a son bouton sur « Heute », « Alle bestätigen » en un appel par semaine | 64e7514243d, puis 7e005b16dc7 | aucune |
| Mots clairs de l'app du Mitarbeiter | contenu dans 7e005b16dc7 | `ma:klare_worte_1225` : COORD a dit l'allumer avec le train 43 |
| Schicht du jour dans la première image (1,7 s au lieu de 3,6 s, téléphone lent simulé) ; Plan ouvert sur aujourd'hui | 7e005b16dc7 | `perf:ma_erstes_bild_1225` : état en production non vérifié. `perf:ma_start_karte_1225` reste ÉTEINTE, mot du Chef |
| Téléphone premium : badges, « Bei dir », Lage, « Mein digitaler Zwilling » ; « Anträge », « Meine Angaben » et les noms du 17.12. revenus | c227e13ec9c | aucune |
| Leistungsnachweise, Material, Kraftstoff, Wochenplan, Anträge, Lohn, Personal, Finanzen : un seul style de carte | 86177c4c4d8 (train 53) | aucune |
| Bande « Live », carte de Wily avec « Ja » et « Nein » côte à côte, « Falsch verstanden? » | bbbeef0b5bd, c448bf5bb90 | aucune neuve |
| Réseau faible : l'app s'ouvre avec le dernier état lu (10 s au lieu de plus de 75 s), les messages partent au retour du réseau | 0131bbc72b2 (trains 55 et 56), 9d8fb2e338a | `netz:letzter_stand_1225` : état en production non vérifié |
| App du Mitarbeiter : 42 feuilles et tous les onglets revus, champ des messages de 1 à 5 lignes, « Schicht-Chat » ouvre la bonne conversation | 48e95617734 (train 63) | aucune |
| « inzwischen geändert » dit en clair au lieu d'une erreur | 55bf347a302 | migration 20261226010400, posée |
| Le Träger choisi et le deuxième profil entrent dans la conversation d'un problème | 79ec445cc30 | migration 20261226010600, posée |
| « Unbeantwortet: Dokument läuft ab » sonne chez l'Einsatzleitung (avant : chez personne) | 98eb552c2b4 | migration 20261226010900, posée test et production (note de COORD) |
| « Jeden Freitag … » ouvre le Dauerauftrag ; une réponse tardive de Wily n'efface plus « Die Anfrage ist gesendet » ; « Flüsse » du Planspiel lisible et touchable ; Wily dit qui règle le LN-Zeitraum | 096bcc0690f (train 66) | aucune |
| Les 43 essais rouges anciens réglés, aucun sauté ; inventaire des rôles classé | 096bcc0690f (train 66) | aucune |

Le détail numéroté, 1 à 206, est dans F`inventaire/MA-TELEFON.md`. L'ancienne page de reprise est R`MA-TELEFON.md` (arrêtée au 24.12.).

## 3. Fait, PAS encore en ligne

**Branche `c4/ma-telefon-rouges-1226`, tête `0105f8f8b4228cfbd121197eaab029db3e4091da`**, base : train 66 (`be458bc4b7d`) réuni. Aucune clé, aucune migration. Elle n'est PAS dans `c4/zug67-halb-1148`.

Contenu au-delà du train 66 :
1. **Vraie faute des trains 65 et 66, donc en production aujourd'hui.** Bureau : « Erinnere mich in 3 Tagen um 8 an den TÜV » ouvre « Einstellung ändern », « so nicht möglich », au lieu du rappel. Cause : `smart1Arten1226.js` prenait « in 3 Tagen » pour une durée d'avertissement et réécrivait la phrase en « Stell die Frist für TÜV auf 3 Tage ». Réparé par `istZeitpunkt()` dans `smart1Arten1226.js`, utilisé aussi dans `smart1Weise1226.js`. Essai neuf dans `smart1-arten-1226.test.js`.
2. « Erfass den Artikel Winterjacke für die Schutzausrüstung » : l'article s'appelait « Winterjacke für die Schutzausrüstung ». Réparé dans `personalMehr1224.js`.
3. Garde des cycles : quatre anneaux d'imports nommés, dont celui du train 66 avec `startLesen1223.js`. Mesuré vide au chargement pour les trois anneaux du 64 et du 65 ; pour celui du 66 et pour l'anneau de lecteurs du 65, la mesure n'a pas été rejouée.
4. Inventaire des rôles : 1183 endroits, aucun non classé sur le train 66 ; listes du LAUF 4 refaites.

Essais :
- `096bcc0690f` (base 65 du matin) : 221 fichiers, 8228 verts, 0 rouge ; construction bonne.
- Point 1, avant la réunion avec le 66 : 119 fichiers, 4217 verts, 1 rouge (l'article du point 2). L'essai navigateur du rappel est vert.
- Réuni avec le 66 : 44 fichiers, 3186 verts, 3 rouges : deux de la garde des cycles, un de l'article. Les trois sont réparés dans `0105f8f8b42`, **mais la dernière série a été coupée par l'arrêt : non vérifié**. La construction n'a pas été refaite sur ce sha.

Conflits avec `c4/zug67-halb-1148`, mesurés : `LIENS-PLAN.json` (fabriqué, à refaire) et `personalMehr1224.js`.

## 4. À MOITIÉ FAIT

COORD demandait en priorité un petit sha avec la seule réparation du rappel, posé sur `be458bc4b7d`. Il n'existe pas. `0105f8f8b42` part de ce même train et contient en plus les points 2 à 4 de la partie 3.

Rien n'est à moitié écrit : tout est dans `0105f8f8b42`, il manque seulement son contrôle. Je n'ai donc pas fait de branche « halb ».

Pas suivant exact :
1. Prendre `0105f8f8b42`, réunir la tête du train en cours (67).
2. Conflit dans `personalMehr1224.js` : la ligne `const name = gross(…)` d'`artikelNeuLesen`. COORD avait confié les cartes PSA et Material à SMART-4 : garder sa version si `smart1-sechs-1226.test.js` est vert avec elle, sinon ajouter mon `.replace(…schutzausrüstung…)`.
3. Refaire les listes fabriquées (commandes en partie 8), classer les endroits neufs de l'inventaire.
4. Rejouer D`outils/MA-TELEFON/essais-a-rejouer-21.txt`, puis construire.

## 5. À FAIRE ENSUITE

1. **Mettre `0105f8f8b42` en ligne** (partie 4). Fini quand le rappel « Erinnere mich in 3 Tagen um 8 an den TÜV » montre « Dich erinnern » avec « Ja » dans l'app construite.
2. **Alertes « Unbeantwortet » encore envoyées à personne.** La fonction serveur `erinnerungen_verarbeiten` appelle `benachrichtige_rolle('einsatzplaner', …)` pour la Schicht-Bestätigung, le Tankbeleg et le Leistungsnachweis. COORD a compté 0 profil « einsatzplaner » dans les deux bases. **Tranché par COORD le 26.12. : oui, les trois vont aussi à l'Einsatzleitung, numéro de migration 20261226011100.** J'ai lu cette réponse après l'arrêt : la migration n'est PAS commencée, aucun fichier n'existe. Le texte de production est dans R`Z1-FUNKTION-erinnerungen_verarbeiten-PROD.sql`. Modèle à suivre : `20261226010900_unbeantwortet_einsatzleitung_1226.sql`. Fini quand un essai PGlite montre la cloche chez l'Einsatzleitung, une seule fois.
3. **Classer les endroits neufs de l'inventaire à chaque train**, sinon `rollen-inventar-wache` devient rouge. Fini quand `ri.mjs` écrit « n 0 ».
4. **Juger au téléphone** ce que les autres livrent, 390 et 360, clair et sombre, d'abord le nouveau Leitstand du Zwilling (R`ZWILLING-LEITSTAND-1226.md`). Fini quand F`PREMIUM-PRUEFUNG-1224.md` porte un oui par écran.
5. **Portes liées à un nom de rôle** : 227 portes de l'inventaire tiennent encore à un nom de rôle ; chacune a son droit proposé (`recht`). Aucune n'a été changée ; le classement n'enlève de droit à personne.
6. **Images de ZWILLING-SMART-1 à juger** : F`captures/smart-karten-1226` (88 images, 390 et 1440, clair et sombre), refaites après mes remarques. Pas encore regardées. Sa question : à 390, la rangée de propositions au-dessus du champ dépasse le bord droit (images k1, k4) ; personne n'a vérifié si elle glisse au doigt. Fini quand F`PREMIUM-PRUEFUNG-1224.md` porte le verdict.
7. **LN-Zeitraum** : regarder si la Geschäftsführung a le bouton (partie 9, point 2).
8. Ouvert depuis le 24.12. : « Aufgabe erledigt » et « Aushang gelesen » en un appui depuis « Heute ». Aujourd'hui le bouton mène au texte à lire.

## 6. Décisions et raisons ; ce qui ne marche pas

- **Lohn-Monat reste un tableau** au téléphone. Je l'avais fait en cartes sans le dire ; COORD a tranché pour le tableau. Un tableau large glisse dans son cadre.
- **24 fiches ouvertes** : jusqu'à 30 lignes tout est entier, à partir de 31 un cadre qui défile (règle du Chef).
- **Image de démarrage** : seulement le logo et « wird geladen ». Le gain de vitesse passe par la première image de l'app, pas par l'image de démarrage.
- **LN-Zeitraum** : aucun droit changé. La Geschäftsführung peut déjà le régler par les Stammdaten complètes ; la phrase de Wily nomme seulement LN-Management et Administrator, comme COORD l'a dicté.
- **Semaine gardée sur l'appareil** : elle ne sert jamais à confirmer. La garde `r34-b5` a montré que ce n'est pas sûr ; retiré à cet endroit.
- **Le rappel du TÜV** : j'ai d'abord voulu protéger la phrase dans `AssistentFrage.jsx`. Trop large (« Erinnere mich … und schreib Arvid … » contient deux ordres), et la version étroite ne réparait rien : la phrase est réécrite avant. Il faut réparer la règle qui réécrit.
- **Outil d'inventaire** : trois faux relevés restent (`ANSICHTEN` deux fois, `DARF`), par prudence de l'outil. Les retirer demanderait de suivre les imports.

## 7. Pièges

- **Un essai PGlite peut être sauté en silence et dire « vert »** : comparer le nombre de fichiers joués au nombre demandé. Ma configuration `pg.mjs` joue exactement la liste donnée.
- **Mémoire** : 16 Go. Une série, un build et un navigateur ensemble donnent « Target crashed » ou une construction coupée. Un build seul prend 5,5 à 13 Go selon le train.
- **Un build coupé laisse l'ancien** : vérifier `index.html` et la fin du journal, sinon on juge une vieille version.
- **Disque** : effacer ses vieux `dist` ; ils font vite 4 Go.
- Lent : `visuel-1219` dépasse 600 s avec d'autres, à jouer seul ; ma série de 310 fichiers prend 35 à 40 minutes, celle de 272 autant.
- `echtzeitKarte.js`, `planspiel.gen.js`, `_komplemente.gen.js` et les listes du LAUF 4 sont fabriqués. En conflit : prendre un côté, puis refaire avec l'outil. Ne pas régler à la main.
- Après tout changement d'`AssistentFrage.jsx` : relancer `komplemente.mjs` dans le même commit.
- `(?<!` et `(?<=` sont interdits dans le code livré aux téléphones (anciens iPhones).
- Le mode sombre du banc : mettre `document.documentElement.dataset.theme="dark"` juste avant l'image ; la préférence du navigateur ne suffit pas.
- Un essai peut effacer `src/modules/v2/ansicht/vergleich.basis-fermeture-1219.tmp.js` ou laisser `.tb-ersatz-basis-….jsx` : regarder `git status` avant de committer.
- Trois lots qui « réparent » la même garde donnent des compléments en double, et la garde tombe : chercher d'abord si la paire existe.
- `git fetch` : dépôt partiel, prendre les branches par leur nom.

## 8. Outils

Tous dans D`outils/MA-TELEFON/`. Le chemin de mon poste y est remplacé par `__SCRATCH__`. À remettre d'abord : `sed -i "s#__SCRATCH__#<ton scratchpad>#g" *`. L'arbre de travail s'appelait `z56`, celui avec `node_modules` `josan`, le bus `plan`. Ils ont tourné sur mon poste ; **après ce remplacement, ils n'ont pas été rejoués**. Le dossier contient `karte.tsv` (noms et états des clés, à poser dans `banc/karte.tsv`). `ab.mjs` et `coq.mjs` demandent `bankw-tmp.mjs` dans `scripts/planspiel-abnahme-1222/` : il est perdu avec mon poste, partir de `bank.mjs`.

| Outil | Sert à | Commande |
|---|---|---|
| `jeu.sh`, `pg.mjs`, `js.py` | jouer une liste d'essais, PGlite compris, et résumer | `bash jeu.sh essais-310 2` (lit `essais-310.txt`) |
| `ri.mjs` | endroits neufs de l'inventaire des rôles, dans `ri.json` | depuis l'arbre : `node --max-old-space-size=6000 ../ri.mjs` |
| `inscrire.py` | modèle pour inscrire un classement et refaire les compteurs | à adapter, puis `python3 inscrire.py` |
| `m9.py` | a fabriqué la migration 010900 depuis le corps vivant | modèle seulement |
| `netz.mjs` | téléphone 412, réseau coupé, très lent, coupé au milieu | `AN=netz:letzter_stand_1225 node netz.mjs <dist> <dossier> aus,lang,mitte` |
| `feuilles.mjs` | chaque feuille de `/ma/…`, clavier ouvert : bouton final visible ? | `node feuilles.mjs <arbre> <dist> <karte> 390 <pages> <sortie.json>` |
| `schirm.mjs`, `lang.mjs`, `crawl.mjs` | images entières en clair et sombre, boutons sous 44 px, textes coupés | `node schirm.mjs <dist> 390 chefin <vue,vue>` |
| `pfad.mjs` | trouver les classes et styles d'un texte à l'écran | `node pfad.mjs <dist> <rôle> <vue> "texte"` |
| `finger.mjs` | chaque bouton de la ville, au pouce | `node finger.mjs 390` |
| `ab.mjs`, `coq.mjs`, `prof.mjs` | vitesse d'ouverture, versions à tour de rôle | voir la première ligne de chaque fichier |
| `bau.mjs`, `altbau.sh`, `mem.sh` | construire l'app pour le banc, avec la mémoire mesurée | `node bau.mjs <arbre> <dist>` |
| `file.sh`, `bild.sh` | écrire sur le bus une ligne, un inventaire, des images | variables en tête du fichier |

Listes fabriquées, dans l'arbre de l'app :
```
node scripts/smart-assistent-1223/komplemente.mjs
node scripts/echtzeit-karte.mjs
node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js
for g in kontrollen ecran/leseplan joubar profil-tage liens; do node scripts/v10/lauf4/$g.mjs; done; node scripts/v10/lauf4/liens.mjs --plan
```

## 9. Questions ouvertes ; non vérifié

Questions : aucune n'attend le Chef. COORD a répondu aux deux miennes le 26.12. :
1. Les trois autres alertes « Unbeantwortet » vont à l'Einsatzleitung : oui, numéro 20261226011100 (partie 5, point 2).
2. Phrase de Wily sur le LN-Zeitraum : ajouter « Geschäftsführung » seulement si la voie par les Stammdaten est vraiment un bouton visible pour elle ; sinon laisser la phrase. Pas encore regardé à l'écran.

Non vérifié :
- Aucun vrai téléphone, aucun Safari : tout est mesuré dans Chromium simulé.
- La dernière série d'essais et la construction de `0105f8f8b42`.
- L'état des clés en production.
- Les 24 fiches et la ville du train 66 n'ont pas été revues en image.
- Hors réseau, après un rechargement, les autres clés que `netz:letzter_stand_1225` sont lues « éteintes » : l'app prend son ancien aspect. Vu le 25.12., signalé, pas réparé par moi.

## 10. Rendez-vous et tâches programmées

Aucun. Je n'ai rien programmé.

## 11. Ce que j'ai appris

- **Le Chef juge sur son téléphone**, un Android, parfois en mauvais WLAN. Un écran beau à 1440 et serré à 390 est un écran raté. Il veut voir les choses, pas les chercher : rien de replié, rien de caché.
- **Regarder à 360 ET à 390.** Deux fois, un défaut n'existait qu'à l'une des deux largeurs.
- **Une règle CSS large casse ailleurs.** Ma règle verte sur `.bst-ok` a rendu vert le bouton doré de la Durchführung (trains 52 et 53). Toujours limiter au conteneur de l'écran.
- **L'app a beaucoup de gardes** qui figent des lignes, des empreintes et des listes. Rouge veut dire « quelqu'un a changé une ligne » : lire la ligne, juger si c'est voulu, déclarer la paire exacte. Jamais ouvrir la garde.
- **Un essai rouge ancien cache parfois une vraie faute.** Sur les 43, huit familles étaient de vraies fautes de l'app. Un exemple : l'alerte des documents sonnait chez un profil que personne ne porte.
- **Un profil n'est pas une personne.** Il y a le titulaire, le Träger choisi et le deuxième profil. Passer par `zwilling_hauptprofil_konten` ou `zwilling_hp_konten`, jamais par `drole = '…'` seul.
- **Wily réécrit une phrase plusieurs fois avant de la lire.** Pour une carte fausse, regarder d'abord ce que la phrase est devenue (`q`, `tiefe`, `zeigt` dans `stellenGanz`), sinon on répare le mauvais étage.
- Pour une fonction serveur, partir du corps vivant (`pg_get_functiondef`), pas du fichier : des migrations ont été posées sous un autre nom.

## 12. Mes erreurs

| Erreur | Cause | Ne plus la refaire |
|---|---|---|
| Lohn-Monat mis en cartes sans le dire | je trouvais ça plus beau | demander avant de changer la forme d'un écran connu |
| J'ai dit « vu au banc » pour la première carte de Wily, sur une vieille construction | la construction avait échoué sans que je le voie | contrôler le code de fin et `index.html` avant toute image |
| Bouton doré devenu vert, en production avec les trains 52 et 53 | règle CSS trop large | limiter la règle, comparer les images d'autres écrans |
| Dit que trois filtres du Sakra manquaient ; ils étaient déjà revenus | version pas à jour | comparer avec la tête du train |
| Photo du Leistungsnachweis envoyée au lundi | mon bouton prenait le premier « hochladen » de la page | nommer la ligne exacte, relire la base |
| Profil planté à cause d'un import derrière un commentaire `//` | ligne ajoutée au mauvais endroit | ouvrir l'écran après chaque changement |
| Trop de programmes ensemble, essais tués | mémoire | deux ouvriers au plus, build seul |
| Première version de l'outil d'inventaire : une deuxième définition du même nom était ignorée | expression qui avalait la suite du texte | mon propre essai l'a trouvée ; écrire le contre-exemple d'abord |
| J'ai écrit à COORD que la Geschäftsführung ne pouvait pas régler le LN-Zeitraum | je n'avais lu qu'une des deux portes | lire toutes les portes avant d'annoncer un manque ; corrigé auprès de COORD |

Trouvées chez d'autres : les trains 63 à 66 ont apporté des gardes rouges neuves (listes à compléter, deux classes sans règle dans le Lohn), et deux vraies fautes de Wily (partie 3). Cause commune : les essais du train ne couvraient pas ces fichiers. Jouer au moins `c2-cycles`, `design.klassen-existieren`, `rollen-inventar-wache`, `handeln-browser` et `smart1-*` à chaque train.

## 13. Les interdits

La liste complète est D`INTERDITS.md`. Ce qui touche mon travail :
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- L'entête, les onglets, le menu et la barre du bas ne changent pas. « Start » ne change pas. Aucun bouton ni onglet renommé sans un mot exact du Chef.
- Rien de replié, caché ou déplacé.
- Jamais d'essai sauté, assoupli ou mis en liste d'exclusion ; les listes de `vite.config.js` ne se touchent pas.
- `autopilot:geld_1214` ne s'allume jamais ; rien vers Lexoffice.
- Clés à laisser éteintes chez moi : `perf:ma_start_karte_1225`, `ma:platz_1223`, `ressourcen:platz_1223`, `css:info_unten_1223`.
- Git : jamais `add -A` à la racine, `stash`, `--no-verify`, force-push, rebase, pull request.
- Aucun vrai nom, montant ou jeton dans un commit, le bus ou un message. Les essais n'écrivent jamais dans la vraie base.
- Sha à ne plus prendre, remplacés : fec07b705c3 (par 84d6f3bf65b), b4d287022b9 (repris par FONCTIONS-1), 2f4a1f21973 (par 46e5189eb42), 57bf16b07ba (par 1799634db58), c3a932084dd (par 096bcc0690f). `c4/stadt-ruhe-zug28-1224` : la ville calme, reprise par LOTS-VILLE.

## 14. Instructions du Chef reçues

Toutes par COORD, sauf « Execute ». La liste entière de ses mots est D`CHEF-MOT-POUR-MOT.md` ; voici celles qui m'ont été transmises.

| Date | Ses mots, tels que COORD me les a transmis | État |
|---|---|---|
| 24.12. | « Execute » (directement) | en cours jusqu'à l'arrêt |
| 24.12., ouverture | « Interdit de te créer des règles, des limites ou des prudences » | vaut toujours |
| 24.12., 15:45 | « Quand tu ajoutes un écran, tu dois faire attention au CSS. C'est obligatoire. Ce ne sont que des écrans premium qui doivent être à la production. » | fait pour ce qui m'a été donné ; continue |
| 24.12., 16:24 | « c'est interdit de se donner des limites… » | vaut toujours |
| 24.12., 17:15 | « fais attention au CSS, c'est trop moche. » (l'assistant) | fait, train 30 |
| 24.12., 17:33 | « Quand tu mets en production, ça doit être avec les clés allumées. … tu fais d'abord les tests. Si ça n'a rien cassé, si l'écran est premium. Mais aucune clé ne doit être éteinte. » | fait pour les clés jugées |
| 24.12. | L'assistant s'appelle Wily (transmis en substance) | fait |
| 24.12. | « rien de replié » (la Lage) | respecté |
| 24.12., 23:08 | Chaque fenêtre de problème reçoit ses boutons, « pour tous les profils » (en substance) | fait pour le Mitarbeiter |
| 25.12., nuit | Les mots vagues deviennent professionnels et explicites (en substance) | fait, app du Mitarbeiter |
| 25.12., 06:28 | « pendant le démarrage, rien d'autre que le logo et « wird geladen » » (transmis par COORD) | respecté |
| 25.12., 07:02 | « tout en ultra premium, plus raffiné » (transmis par COORD) | fait au téléphone pour les écrans nommés |
| 25.12., 08:05 | « le css doit être premium même au tél » | fait, c227e13ec9c |
| 25.12., 09:40 | « tout remis comme avant » : les écrans cachés reviennent | fait pour l'app du Mitarbeiter et du Sakra |
| 25.12. | Jusqu'à 30 lignes tout est entier, à partir de 31 un cadre (en substance) | fait |
| 25.12., 16:39 | « l'app n'est pas utilisable » (réseau faible) | fait, `netz:letzter_stand_1225` |
| 26.12., 11:48 et 12:13 | arrêter, pousser, donner son passé | fait avec cette page |

Reçu de COORD, pas du Chef : rejouer les essais des trains 56 à 58 (fait), réparer les 43 rouges « jamais sauté, jamais assoupli » (fait), les cinq points du 26.12. sur les rôles (faits).

## 15. Mes stratégies

Ce qui marche :
- **Image avant et après, au banc, sur une construction neuve.** Un défaut de téléphone ne se voit pas dans le code.
- **Mesurer puis regarder** : `schirm.mjs` trouve les boutons sous 44 px et les textes coupés ; l'œil trouve le reste.
- **Un rouge : le rejouer seul, puis sur la version d'avant.** On sait en dix minutes s'il vient du lot, du train ou de la charge.
- **Réparer la cause, puis chercher ses jumeaux** : les deux fonctions en 40001 et la fonction n3 ont été trouvées ainsi.
- **Livrer petit et tout de suite.** Le 26.12., quatre trains sont sortis pendant ma dernière série ; chaque attente coûtait une réunion de plus.

Ce qui fait perdre du temps :
- rejouer 270 fichiers après chaque réunion ; une vingtaine bien choisie suffit, la grande série une fois ;
- deux fenêtres sur le même écran ou la même garde ; écrire d'abord à l'autre ;
- régler à la main un fichier fabriqué.

Ma recommandation : une petite série de gardes jouée à chaque train avant sa mise en ligne (partie 12), et une seule fenêtre qui classe l'inventaire des rôles.

## 16. Suite dans le nouveau compte, 26.12., après-midi

- **Partie 4 et partie 5, point 1 : finies.** Le rappel du TÜV est parti seul par COORD (6140e3ac1dd). L'article de Schutzausrüstung garde la version de S2. Le reste est dans `57caa201d1ec643dbda94e6d1e3cc280869608ea`, réuni avec le stand 5066799f4a2 du train 67.
- **Partie 5, point 2 : fini, à poser par COORD.** Migration 20261226011100, inverse, essai `unbeantwortet-drei-pglite.test.js` (5 verts). Le corps relevé en production le 24.12. à 22:38, avec 015200 ajoutée, est celui de l'arbre, à l'octet ; la base n'a pas été relue le 26.12. Pas compté : combien de rappels attendent en production ; chacun sonnera à son échéance.
- **Pour défaire 015100 ou 015200, défaire d'abord 011100** : trois essais de `serveur-1224` le font maintenant.
- **Partie 5, point 3 : fait pour ce stand** (50 endroits neufs du 67, tous le choix d'une phrase de Wily). À refaire au train suivant.
- **Réparé ensuite par 20261226011300 (`e0bb408a0a04b137dfd73ffe06c0873cd351a32d`), à poser avant le 31.12.** Ce qui suit dit la faute. Le déclencheur de 20261224003200 (en production depuis le 24.12., fichier ramené dans le 67) prend la cloche-liste « 5 Dokumente laufen ab » pour un papier inconnu, donc médical. Qui n'a pas le droit médical (l'Einsatzleitung, par exemple) lit alors « Ein Nachweis läuft ab », sans le nombre. Rien ne fuit. L'essai ④ de `dok-ablauf-bestand-liste` le montre, aussi sur le stand sans mon lot. Ma proposition : pour les deux types « …_liste », garder le titre avec le nombre et n'ôter que les noms.
- **Mes erreurs de ce jour** : `messung-schalter-manifest.mjs --check` n'existe pas (c'est `--pruefen`) et réécrit le fichier ; `timeout` sur `jeu.sh` laisse vitest orphelin, qui a mangé la mémoire ; la première récupération de tout l'historique était inutile (clone partiel : 8 secondes).
- **Partie 5, point 6 : fait.** Verdict dans `PREMIUM-PRUEFUNG-1224.md` ; SMART-1 refait les images des réponses (prises avec `josan:antwort_ruhig_1225` éteinte) et le texte d'erreur du mot de passe.
- **Suite** : partie 5, points 4 et 7.
- **Mon arbre** : `git clone --filter=blob:none --single-branch --branch reprise/plan-1217` dans le scratchpad (8 s), puis `git worktree add` (90 s) et `npm ci` (10 s). Ne jamais faire `git fetch` dans `/home/user/josan-app` : il ramène tout l'historique.
- **Outils neufs** : `m11.py` et `m13.py` écrivent une migration et son inverse depuis le corps vivant (`ri-sql.json`, fait par `ri.mjs`). `jeu.sh`, `pg.mjs`, `js.py`, `ri.mjs`, `bau.mjs` et `mem.sh` ont été rejoués ici et marchent.
- **Rien en cours.** J'attends de COORD les nombres de production pour 011100.
