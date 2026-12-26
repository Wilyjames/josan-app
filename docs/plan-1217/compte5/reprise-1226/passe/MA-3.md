# MA-3

État au 26.12.2026, 12:00. Tout le travail fini est poussé. Il n'y a pas de travail à moitié fait.

## 1. Qui je suis : mission, ordres reçus, dans l'ordre
MA-3, « Meine Sachen ». D'abord les écrans du Mitarbeiter (Anträge, Tank, Material, Nachweise, Profil). Depuis le 24.12. au soir, surtout Wily, l'assistant : il doit comprendre et exécuter ce que disent le Mitarbeiter, le Sakra et le Teamleiter.

Ordres du Chef, mot pour mot :
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- « C'est important pour moi que Willy arrive à faire les Aufträge. Toutes sortes de Aufträge. […] toutes les phrases qui sont dans son répertoire, il doit pouvoir au moins le faire. Et plus, il doit en faire même plus que ça. »
- « Garde planning et paie : retirée ». Un ordre dit à Wily est la demande, un « Ja » suffit ; seuls les droits du profil décident.
- L'allemand seul dans l'app (ordre du 25.12.).

Ordres de COORD, dans l'ordre : 1) le Tankbeleg perdu en panne d'abord ; 2) les autres saisies en panne ; 3) Wily chez le Mitarbeiter, puis chez le Teamleiter ; 4) le danger avant tout, « mein Kind ist krank » n'est pas ma Krankmeldung, « Kunde sperren », 13 sortes de questions sans réponse ; 5) réparer par cause, pas par phrase, et prouver sur 50 phrases neuves, sans copier le fichier d'examen de Z0 ; 6) alarme : « un vrai danger pour une personne ou un train d'abord ; un outil qui manque, une règle d'heures, une panne sans personne en danger = Problem melden » ; 7) 26.12., 11:48 : tout s'arrête, passation.

Règles de travail données : pas de pull request, pas de force-push, pas de rebase, pas de `stash`, pas de `add -A` à la racine, pas de `--no-verify`. COORD seul met en ligne, pose les migrations et allume les clés. L'entête, les onglets, le menu, la barre du bas et les droits ne changent pas. Rien vers Lexoffice ; `autopilot:geld_1214` ne s'allume jamais. Aucun vrai nom, montant ou jeton dans un commit. Wily ne demande jamais l'IBAN et ne fait pas de G25.

## 2. Fait et EN PRODUCTION
Vérifié par git : ces têtes sont contenues dans `origin/c2/zug66-1226` (ccdc2727b50a). Que le train 66 est en production depuis 11:36 vient du bus (DEMANDES-CHEF-1225.md), je ne l'ai pas contrôlé sur le site. L'état allumé ou éteint des clés n'est pas vérifié.

Wily :
- 4c6402d774fda9880064f56677b4d60b55a69e82 (train 65) : danger d'abord ; enfant malade ; Kunde sperren ; 13 sortes de questions ; rappels ; la chose entière sur la carte. Sans clé, sans migration.
- 0d447bdf11f9fc615eeb4baf04ccff4192daab0a (train 66) : deux listes de 50 phrases à l'aveugle réparées par cause ; corrige une réponse fausse de 4c6402d774fd (« je n'écris pas de Wochenbericht »).
- 608c91ee5b6f, 9227fd364f6d, e3763a0ebc73, 7794e5be884f, aa72bf9a31d7, e28cf744dfcb, 8360130985c5, 0d645da81c13, 60ce2878bcd9, fe06c35dd84a, 93ce8fdbc99e, 0cb5f169546b, 4fed064776b1, 99ebcd1d6040, 1406bce8c578, 111a05c8d0b3, 5512d28e625e, d6aa150d50b6 : lots précédents de Wily (allemand des chantiers, Teamleiter, phrases sans mot-clé, accidents, deux demandes dans une phrase).

Écrans et pannes :
- 5a88c66025bb : le Tankbeleg n'est plus perdu quand le serveur tombe. Clé `tank:beleg_ausgang_1224`.
- 6bbe5a175eb8 et 811be327bb29 : « wartet auf Netz » dit vrai.
- fcbf5f41a998 : Unfall, Schaden, PSA, Bautagebuch, Tagesbericht gardés en panne.
- 355ec52ffa6d, a5e2dcb8d58a, 0e2795239f9e, 8fea2100d94b, 35a9aa8dd5a9 : réseau lent et deux téléphones. Clé `ma:zwei_geraete_1224`.
- 4f735eae4d30 : répondre à une Rückfrage. 23a5e8f2fd3f : Wily au téléphone.
- 86a4d8e05f62, b49e7ed3d0e5, bb49dae3a778, b02a807eb033, 5e3aaf5d0384, c87297494089, 49ff8977ca82, 8e290cab9257 : Material zurück, Übergabe, Bautagebuch, Plan geöffnet, rouges du train 37, mots faux, cloche, Kraftstoff au téléphone.
- 3f10979277e7, 2b83f130c300, 8a9d5909807b, c246dc4469d3 : panne calme, retour du réseau, écrans, Tank et Material.
Le détail de chaque lot (effet, essais, migration éventuelle) est dans `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md`, en cherchant le sha.

## 3. Fait, PAS encore en ligne
- **90f642626e59b1c2c4c24c2ce847ac7557c9819a**, branche `c4/ma3-ganze-sache-1226`, base zug65-stand-0940 (b922bf2d5b80), contient 0d447bdf11f9. Clé : aucune. Migration : aucune. À prendre dans le train suivant.
  - Effet : « wegen Kran » n'est plus « krank » ; « Cleo hat gekündigt, was hat der noch von uns » n'ouvre plus « Person entfernen » ; « lass ihn drin, nimm den anderen raus » ne vise que l'autre ; danger pour fatigue au volant, vieille munition, odeur d'alcool ; l'enfant tombé n'est pas un Arbeitsunfall ; heures corrigées avec un motif : Wily demande ; la garde des cartes ne retient plus une carte juste pour un détail.
  - Essais : grande série 12 047 verts, 1 rouge. Le rouge (ma-f9, mitarbeiter.test.js) venait du manuel allemand absent de mon checkout partiel ; avec le manuel, 29 sur 29.
  - Danger : 0 raté sur 280 ; fausses alertes 1 sur 200, 4 sur 80, 2 sur 80 (mesuré sur 804c2c706946, un commit avant).
  - App montée en 390 et 1440 : bon.
  - Réunion avec un train plus neuf : pas faite. Points à surveiller : la ligne d'import de maFrage dans `src/modules/assistent/unterwegs.js` (garder « feierabendWann, maFrage ») ; puis refaire le catalogue : `WILY_KATALOG=bauen npx vitest run src/lib/assistent/wissen/fragen/__tests__/katalog-liste-1224.test.js`.
- 288463be688d, branche `c4/ma3-lohn-verlauf-1224` : ne pas prendre. L'import qui manquait dans LohnBereich.jsx est déjà dans le train 66 (vérifié dans le code).

## 4. À MOITIÉ FAIT
Rien. Aucune modification locale, aucune branche « halb ».

## 5. À FAIRE ENSUITE, dans l'ordre
1. Réunir 90f642626e59 avec le train du moment et le poser. Fini quand josan-handeln-1223, ma3-1224, wily-trainiert-1225, ma-stimme-1224 et ma2-sprache-1224 ont 0 rouge et que le sha est en ligne.
2. Rien à faire pour 288463be688d : déjà réparé dans le train 66.
3. Une quatrième liste de 50 phrases écrites par quelqu'un qui ne voit pas le code, mesurée AVANT réparation. Fini quand le chiffre est au bus. Repères : environ 25, 30 et 22 bonnes sur 50.
4. Restes connus de la troisième liste : a) reprendre un Feierabend touché par erreur (Wily montre seulement le bouton) ; b) effacer une photo par une phrase ; c) « krieg ich heute früher frei » répond par l'horaire au lieu de proposer une demande ; d) « bei zwölf Leuten statt sechs, reicht ein Posten » part en simple message ; e) « Baustelle abgesagt » : deux boutons, l'un après l'autre. Fini quand chacun donne la bonne carte ou une question.
5. Le Bautagebuch par une phrase est fermé pour le Mitarbeiter dans le banc (« noch nicht offen »). À voir avec COORD : est-ce voulu ?
6. MA-3b : 523 sur 560 au 26.12. ; les 37 restantes sont dans `outils/MA-3/mesures/b1.md`.
7. Fausses alarmes de danger, signalées le 26.12. après l'arrêt. Ni rejouées ni réparées par MA-3 (non vérifié).
   - Par Z0, au bureau (profil chefin, base `c4/z0-vorn-1226`) : « kosten die aus dem rahmen fallen dezember » ; « Falls ich gar nichts anklicke, passiert ja nichts, also welche Vorschläge liegen da und warten? ». Cause selon Z0 : « fallen » et « passiert » sans personne ni lieu dangereux.
   - Par MA-1, chez le Mitarbeiter (quelques cas sur 1 777 questions neuves) : « Was wollt'ch'n grade von dir? » ; « Löppt bi mi bald wat af? » ; « Hilfe mit App » ; « Fallen die Prämien für Nacht und Feiertag zusammen, oder zählt nur das Höhere » ; « liegt da noch ein zettel für mich zum unterschreiben oder nich » ; « ja also mein name muss wo drunter hat der chef gesagt welches blatt » ; « Der Chef hat gesagt, er tauscht noch ein paar Leute aus, hat er mich dabei angefasst » ; « Wat jitt et dann mieh am Fierdach? » ; « hallo is noch was offen bei mir ».
   - Piste : ajouter des phrases ordinaires de ce genre (questions, dialecte) aux phrases sans danger, réentraîner avec `ueb.sh`, régler « fallen » et « passiert » par une règle au bureau. Fini quand ces 11 phrases ne sonnent plus et que les dangers ratés restent à 0 sur 280 (`gef.sh` y, z, c).

## 6. Décisions et raisons ; ce qui ne marche pas
- Ordre de lecture dans `unterwegs.js` : question neuve, enfant malade, danger, rappel, ganzeSache, puis les autres. Le danger passe avant toute carte.
- Une carte fausse est pire qu'une question : dans le doute, deux ou trois boutons.
- Un détail que la carte ne porte pas : s'il compte (un motif), Wily le dit et propose de l'écrire ; s'il ne compte pas (lieu du bouchon), `nebensache` l'enlève avant la garde.
- Régler le danger seulement par des règles ne suffit pas : il faut les règles et l'oreille entraînée (`scripts/wily-gefahr-1226`). `fest.txt` pèse 10 fois.
- Un essai vert ne prouve pas l'app : la garde des cartes peut encore retenir la carte. Toujours jouer dans l'app montée.
- Le lecteur entraîné avant les règles (seuil 0,9) appartient à Z0 : pas fait ici, pour éviter le double.
- Réparer une phrase seule n'apporte rien à la liste suivante ; seules les causes aident, et encore peu : les scores à l'aveugle ne montent pas régulièrement.

## 7. Pièges
- Pas de « Lookbehind » (`(?<!`, `(?<=`) dans src : iPhones anciens.
- `\b` ne marche pas devant ä, ö, ü : après chaque règle neuve, `node scripts/wily-tafel-1225/umlaut.mjs`, puis `--pruefen`.
- Checkout partiel : sans `docs/handbuch/mitarbeiter-de.html`, ma-f9 est rouge. Le sortir avec `git show HEAD:docs/handbuch/mitarbeiter-de.html`.
- Jamais deux grandes séries à la fois : les délais dépassent (lohn-tief-1224, smart1-sinn-1225). Seule, la grande série prend environ 15 minutes ; à deux, plus de 30.
- Ne pas modifier l'arbre pendant une série ni pendant la construction de l'app.
- a4-fragen-1226.test.js avait 6 rouges sur zug64-stand-0830, sans mon travail ; vert après la réunion avec zug65-stand-0940.
- Après un changement de `MA_OHNE`, le catalogue de Wily est périmé : le refaire avec WILY_KATALOG=bauen.
- ESLint signale « no-useless-assignment » dans pfaelzisch1225.js et kartenWache.js : déjà là avant.
- Avant de créer un fichier, vérifier que le nom n'existe pas.
- L'écran de connexion montre un nom en bas : couper les images.
- Monde d'essai : jeudi 24.12.2026.

## 8. Outils
`docs/plan-1217/compte5/reprise-1226/outils/MA-3/`, mode d'emploi et commandes dans `LISEZ-MOI.md`. Dans le dépôt de l'app : `scripts/wily-gefahr-1226/ueben.mjs` (oreille de danger), `scripts/ma-sachen-1223/offen.mjs` (banc de l'app montée), `src/__tests__/ma3-1224/ganze-sache-1226.test.js` (109 essais des règles neuves). Non vérifié : l'installation des outils dans un dossier neuf.

Fichiers principaux : `src/modules/assistent/voll1224/ganzeSache1226.js` (la chose entière, `nebensache`), `gefahrLage1226.js`, `familieKrank1226.js`, `maErinnern1226.js`, `zweiAuftraege1225.js`, `kartenWache.js`, `src/lib/assistent/maFrageNeu1226.js`, `gehoert1225.js` (dialecte).

## 9. Questions ouvertes ; non vérifié
- Au Chef, facultatif : Wily peut-il dire au Teamleiter qui s'est annoncé sur place ? Aujourd'hui il répond que ce n'est pas son domaine.
- Non vérifié : l'état des clés `tank:beleg_ausgang_1224` et `ma:zwei_geraete_1224` en production ; la voix sur un vrai téléphone ; l'app ouverte à froid sans réseau ; 90f642626e59 réuni avec le train 66.

## 10. Rendez-vous et tâches programmées
Aucun.
