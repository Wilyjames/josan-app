# SMART-2

Écrit le 26.12.2026 vers 12:30 (heure de Berlin). Fenêtre ZWILLING-SMART-2. Tout est poussé.

| | Branche | Tête (sha complet) |
|---|---|---|
| App, tout mon travail | `c4/zwilling-smart-2-1224` | `453e4b6eadbff5cfd01b274fc45558bf30ae4b4b` |
| À moitié fait | aucune branche : rien n'est resté à moitié écrit | |

**Le plus court chemin pour prendre mon travail** : réunir `453e4b6eadb` dans `c4/stadt-kontrolle-pm-1224` de LOTS-VILLE, tête `6323843515f7a30fc47fb4950d776828ffde3ef8`. Cette tête contient déjà le train 66 et mes lots 75 à 78. Vérifié avec `git merge-tree` : aucun conflit.

## 1. Qui je suis : mission, ordres reçus
**Mission** (T2 de `planspiel-direkt-1223/prets/SMART-ZWILLING-TIEF-1224.md`) : avant chaque geste, l'app dit ce qu'il provoque et propose la meilleure solution, avec un bouton qui la prend et un lien qui ouvre le cas dans la ville. Ensuite sont venus : le dossier commun entre Smart et la ville, la bande « Live », tout Smart et tout Wily dans Team, le même nombre d'heures pour chaque profil, et la vérification de tous les écrans. COORD seul met en ligne, pose les migrations et allume les clés.

**Le Chef** : la liste mot pour mot est dans la partie 14.

**COORD, dernier travail, 26.12., 10:01** : « passe chaque écran de Smart et du Zwilling à 390 et 1440, clair et sombre, avec chaque profil ; cherche seulement textes coupés, contours coupés, éléments qui se touchent, chiffres qui se contredisent. Répare, photos sur le bus. » C'est le lot 79.

**COORD, 26.12., 12:15** : arrêt immédiat, écrire ce passé. Et : Smart, Team et Wily doivent prendre la fonction `eineLage` de SMART-3.

## 2. Fait et EN PRODUCTION
Source : COORD écrit que le train 64 contient mon lot 74 et que le train 66 est en ligne. J'ai vérifié dans git que `d6783d25bfa` (lot 74), `c88c798bfe2` (lot 69) et `15f7d9c5d6a` (lot 68) sont dans `be458bc4b7d` (train 66). Les clés sont lues dans `outils/COORD/karte-66.tsv`. Je n'ai pas ouvert la production moi-même.

| Lots | Effet pour la personne | Dernier sha | Clé (état dans la carte 66) | Migration |
|---|---|---|---|---|
| 1 à 31 | Avant « Genehmigen », « Absagen », « Tauschen », un changement de véhicule, de lit, de matériel : une ligne dit ce qui s'ouvre et qui remplace ; un appui règle | contenus dans d177218ceae | `zwilling:folgen_vor_geste_1224`, `zwilling:loest_alles_1224`, allumées | aucune de moi |
| 32 à 46 | Le même dossier dans Smart et dans la ville ; résultat relu, « geprüft », « Rückgängig » ; Bestätigungen, Planungsfälle, LN | d4765071749 | `zwilling:dossier_1225`, allumée | aucune de moi |
| 47 à 54 | « + Mitarbeiter » nomme la bonne personne ; Schicht déjà commencée : qui est libre pour le reste | 1746002a8e2 | les mêmes | aucune |
| 58 | Plus aucun verrou « seule l'Einsatzleitung planifie » dans Smart (ordre du Chef) | 1746002a8e2 | aucune | aucune |
| 59 à 68 | Bande « Live » : chaque action, qui, quoi, avant et après, « Letzte 5 Stunden », film | 15f7d9c5d6a | `zwilling:live_1225`, allumée | 20261224022400 |
| 61, 63 | « Beste Lösung für alle » pourvoit vraiment toutes les Schichten ; une personne au Nachweis périmé laisse sa place | f6d8f9fa051 | `zwilling:loest_alles_1224` | aucune |
| 67 | Smart répond pour le jour, la nuit ou la fonction demandés | b2240708782 | aucune | aucune |
| 69 | « Plan senden » : le meilleur plan pour chaque semaine à venir | c88c798bfe2 | `planung:bester_plan_woche_1225` : **absente de la carte 66, donc éteinte ou inconnue là : à vérifier** | aucune |
| 70, 71, 73 | Tout Smart et tout Wily dans « Frag Wily » de Team ; « ja » n'exécute plus une chose cachée | 0f3247f6ad7 | `team:wily_alles_1226`, allumée | aucune |
| 72, 74 | « Bester Plan » donne le même nombre à la Geschäftsführung, à l'Einsatzleitung et au Fuhrpark | d6783d25bfa | `planung:plan_ungeprueft_1226`, allumée | aucune |

## 3. Fait, PAS encore en ligne
Tout est dans `453e4b6eadbff5cfd01b274fc45558bf30ae4b4b`. Base commune avec le train 66 : `3a4dd1614bf`. Aucune migration, aucune clé nouvelle.

**Lots 75 à 78** (déjà réunis chez LOTS-VILLE, 6323843515f)
- 75, `127493f50a9` : les Ersatzpläne et les suites d'un geste calculent avec les mêmes Nachweise que « Bester Plan ».
- 76, `5862dc668ed` : la page du Zwilling aussi. Mesuré pour le Fuhrpark, « Ohne Verwaltung » : 247,5 Std. avant, 405 après, comme la Chefin.
- 77, `2a28c453758` : la phrase « Medizinische Nachweise sind hier nicht geprüft. Es können mehr Stunden offen sein. » ; la Machbarkeit lit le même état ; la nuit du serveur trouve les mêmes trois Ersatzpläne que la Chefin.
- 78, `19d62decbf4` : « Das entscheidet: … » au téléphone à gauche, sur sa ligne ; `paket2-1222` réparé.
- Clé : `planung:plan_ungeprueft_1226`. **À poser avec eux : les fonctions serveur `zwilling-nacht` et `zwilling-ersatz`.** SMART-3 a changé les mêmes paquets : après la réunion, les régénérer (partie 7) et suivre sa règle : d'abord au TEST, sept jours « fertig ».
- Essais : 77 : 2 105 verts, 0 rouge. 78 : 571 verts, 0 rouge.

**Lot 79** (`453e4b6eadb`, avec `26909706606`), **sans clé** : ce sont des défauts.
1. **Grave : dans Wily (Team, « Heute », Daueraufträge), toucher « Uhrzeit » couvrait tout l'écran.** Cause : la remise à zéro des styles de Team (`src/styles/team-kollision.js`) touchait `.inp`, donc aussi les champs d'heure et de date, qui perdaient `position:relative`. Les champs de date et d'heure des autres formulaires de Team portent la même classe : ils changent aussi. Je n'ai regardé que Wily.
2. « Bei dir liegt 1 Sache. Sie ist dringend. » au-dessus de deux lignes (Unterkunft). Maintenant : « … Dazu 1 weiterer Punkt, dringend. » Seulement quand la phrase compte moins de cinq choses.
3. « Wo fehlen noch Stunden? » recevait la liste des chantiers. Maintenant : « 12 Ist-Zeiten fehlen von 4 Personen … ». La semaine demandée est respectée.
4. LN : « 11 warten auf deine Prüfung, 4 davon aus dieser Woche » (juste au-dessus : « 4 zu prüfen »).
5. Le contour d'un champ dans toute question (« Begründung ») n'est plus coupé ; « Als erledigt quittiert » ne colle plus au bord.
6. Wily « Heute » : boutons sur une même ligne droite, cartes et textes séparés, exemples sur deux lignes aérés, un thème sans bouton reste lisible à 390.
- Essais : 6 162 verts et 1 rouge avant la fin du lot (411 fichiers). Le rouge était l'ancien texte LN ; il est adapté. **Après les derniers changements, seulement 8 fichiers rejoués : 79 verts. La grande série n'a pas été rejouée sur 453e4b6eadb.**
- Photos : `outils/SMART-2/images-79/`.

## 4. À MOITIÉ FAIT
Aucun code n'est resté à moitié. La vérification des écrans l'est un peu :
- Les 15 profils ont été **mesurés** à 390 et 1440, et photographiés en clair et sombre. J'ai **regardé** les photos à 390 de tous sauf Einsatzleitung, Fuhrpark et master, et à 1440 celles de chefin, verwaltung, unterkunft, lnb, teamleiter, material, qm et projektmanager. Les photos ne sont pas toutes sur le bus.
- Après réparation, seuls chefin, unterkunft, verwaltung, lnb, lohn et projektmanager ont été remesurés, avant les tout derniers styles. Le champ d'heure et les thèmes ont été revus à l'écran avec la version finale (unterkunft).
- Pas suivant exact : réunir comme en haut de cette page, construire, relancer `pruef-schirme.mjs` pour les 15 profils, regarder les photos.

## 5. À FAIRE ENSUITE, dans l'ordre
1. **`eineLage` partout.** Smart, Team et Wily doivent prendre la fonction `eineLage` de SMART-3 (`src/modules/planspielFassung/leitstand/instrumente1226.js`, app `ab68ac2010db82e3a7c9abf9df4edecfeed1116e`), sinon ils comptent encore 15 Schichten in Gefahr au lieu de 26. Fin : la page, Smart, Team et Wily donnent le même nombre pour chaque profil, mesuré dans l'app construite, clé `zwilling:leitstand_1226` allumée ; clé éteinte, rien ne change. Non commencé.
2. **« 225 Std. blieben offen » dans Smart, « Danach ist nichts mehr offen » et « 0 Std. » dans la ville** (Empfehlung). LOTS-VILLE demande quelle période Smart utilise. Réponse lue dans le code : `besterPlanRechnen` (`src/modules/einsatzsteuerung/besterPlan/rechnen.js`) appelle `vorschlagen(EIN)` pour **la semaine en cours**, ou `vorschlagenFuer(EIN, montag)` pour une autre semaine. Non vérifié : si les Schichten déjà commencées ou passées de cette semaine sont dans les 225. À mesurer d'abord. Fin : même nombre, ou chaque phrase nomme sa période.
   Pour LOTS-VILLE, la phrase entière de Smart : « 3 Personen könnten einspringen, 1 Fahrzeug würde wechseln, 2 Betten nötig. 225 Std. blieben offen. » Elle est écrite par `src/modules/wilyPlattform1224/daten/smartPlan.js`, fonction `rest` (`minutenOffen`, `stunden.offen`). Photos des défauts de la ville avec le profil chefin : `outils/SMART-2/images-79/ville-*.webp`.
2 bis. **La vérité du Leitstand, ordre de COORD du 26.12., 11:36, non commencé** : le même chiffre dans l'instrument, la carte, le panneau, Smart, Team et Wily ; l'effet NET (trajet, repos, qualification, heure d'arrivée : « 40 Std. retten » avec « machbar 0 Std. » dessous est une faute) ; par profil, d'abord ce qu'il peut décider. D'abord un tableau des écarts, puis les réparations. Les corrections vont dans `instrumente1226.js`, pas à côté. La clé existe déjà (JUMEAU-1, app f4c063d754b) : ne pas la recréer.
   - JUMEAU-3 offre `lageSatz`, `entscheiden`, `wirkungWort` (net) et `fristWort` dans `src/modules/planspielFassung/leitstand/leitstand1226.js` (app 3abcaf628e4) : Smart, Team et Wily peuvent les appeler.
   - Écart trouvé par JUMEAU-3, à vérifier : pour un lit manquant, la raison dit « 2 Personen brauchen ein Bett », la conséquence (`UEBER.folge`, liste `f.lt`) en comptait 3.
3. Réunir les lots 75 à 79 et poser (partie 3), puis rejouer la grande série en morceaux.
4. Revoir à l'écran les autres formulaires de Team avec date ou heure : Aufgabe « Fällig am / Uhrzeit », Erinnerung, « Richtige Uhrzeit » dans les Anfragen. Fin : clair et sombre, 390 et 1440, champ touché, rien ne couvre l'écran.
5. Dimension « Zwilling » des sept (`SMART-7-DRINGEND-1226.md`), et « Vérité : mêmes chiffres partout, effet net, par profil » dans `ZWILLING-LEITSTAND-1226.md` : c'est ma part, rien d'écrit encore au-delà des lots 72 à 79.
6. Pour LOTS-VILLE, envoyé à midi : coins blancs en haut de la feuille du Verlauf à 390 ; textes coupés (« An fällige Aufgabe erinnert … », « Der Führerschein eines F… ») ; « rechnet … » coupé dans Erfahrung à 390 ; pastilles qui couvrent des noms de quartiers à 1440 ; boutons « Änderungen ansehen » et le chiffre trop proches ; un « Heute » mesuré coupé, peut-être invisible. Nouveau depuis : « 5 Konten laufen nach der eingestellten Regel » coupé de 16 px (zwilling à 1440, lohn).
7. Une aide de l'app nommée « Zusagen nachziehen » manque dans le catalogue des Abläufe (JUMEAU-2).
8. « Ziel → Plan » (SMART-4) : question ouverte, une personne au certificat médical périmé peut-elle encore y être placée ? Mesuré : avec ou sans ces documents, mêmes plans.

## 6. Décisions et raisons ; ce qui ne marche pas
- **Medizin** (COORD) : aucun droit changé, ni plus ni moins. La page du Zwilling garde 382,5 pour le Fuhrpark parce que `planspiel:alles_lesen_1223` le lui donne déjà ; Smart garde 225 et dit que le médical n'est pas vérifié.
- Première explication fausse du 157,5 : j'avais écrit que le Fuhrpark n'avait pas le droit de lire les documents. En vrai le serveur les envoie, l'app les retenait. Corrigé au lot 74.
- « Seule l'Einsatzleitung planifie » : écrit (lots 54 à 57), puis **retiré** (lot 58) sur l'ordre du Chef de 14:56. Ne pas reprendre `62153c0c3a4` ni `93fd86e1876`.
- Une deuxième Schicht créée pour le reste d'une journée : refusé par la mesure (deux LN, heures comptées deux fois). On nomme la personne libre et on donne une Aufgabe.
- Nachweise « 1 abgelaufen » (Nach Thema) et « 2 schon abgelaufen » (Unterhaltung) : pas une faute. Le premier compte ce qui touche une Schicht prévue, le second tout.
- « für die Geschäftsführung » mesuré coupé à 390 : voulu, la place manque et la suite du titre se cache proprement.

## 7. Pièges
- **Jamais Vitest et l'application construite en même temps** : la mémoire (16 Go) manque et le noyau tue des processus. Vitest avec `--maxWorkers=2`.
- **Jamais construire pendant qu'un banc tourne** : le dossier `dist` est commun.
- `npx vitest run` avec une liste de fichiers vide lance toute la suite.
- Un fichier neuf non suivi par git n'entre pas dans l'empreinte du banc : il montre l'ancienne version. `git add -N` le fichier, ou `appBauen({neu:true})`.
- `console.log` dans un essai ne s'affiche pas : écrire dans un fichier.
- Dans une sortie de banc, ne pas filtrer avec `grep -v bank` : l'adresse des fichiers contient « bank » et la bonne ligne disparaît (ça m'est arrivé).
- La phrase sur le médical n'apparaît au banc que si une session chefin a été ouverte avant (elle crée les types de documents). Même chose pour certains cas d'Unterkunft : le nombre passe de 1 à 2.
- `src/legacy/App.jsx` garde 22 520 lignes et `src/supabase.js` 1 236 ; chaque ligne changée est déclarée dans sa liste fermée. Pas de `(?<!` dans l'app.
- Après tout changement lu par la nuit : `for f in scripts/zwilling-*-buendel-1224.mjs; do node $f; done`, puis `node scripts/smart-assistent-1223/komplemente.mjs --pruefen`.
- Clé neuve : fiche dans `docs/schalter/`, puis `node scripts/zwilling-fichen-index.mjs`.
- Mes lots contre le train 66 seul : 4 conflits (`FolgenVorGeste.jsx`, `Sofort.jsx`, et les deux paquets `rechner.gen.js`). Garder les deux côtés : `alsVorschlag(…)` du train **et** la ligne `ungeprueft` ; puis régénérer les paquets. Déjà fait chez LOTS-VILLE.
- Rouges connus, pas de moi : `p057-lohn-kommunikation` (tué par la mémoire, non joué), `dossier-audit-3-1219`, `modul-verhalten-f5b-app-1213` selon le train.

## 8. Outils
Liste et usage : `outils/SMART-2/LIES-MICH.md`. Le principal, depuis la racine du dépôt :
```
export BANK_TMP=<dossier> KARTE_X=<carte.tsv> DIST=<dossier>/dist
node -e 'import("./scripts/planspiel-abnahme-1222/bank.mjs").then((m)=>{m.appBauen({neu:true});process.exit(0)})'     # environ 2 minutes
node scripts/wily-team-1226/pruef-schirme.mjs --karte <carte.tsv> --dist <dossier>/dist --aus <sortie> --profile chefin,lnb --breite 390,1440 --an "<clés séparées par des virgules>"
```
Environ deux minutes par profil et par largeur. Le lancer en arrière-plan, trois profils par processus.

## 9. Questions ouvertes au Chef ; ce qui n'est pas vérifié
- Aucune question au Chef.
- Non vérifié : la production ; la grande série sur 453e4b6eadb ; les autres formulaires de Team après la réparation du champ ; les bancs anciens de `outils/SMART-2/banc/` ; la charge réelle de « Live » avec beaucoup de personnes ; le signal « Live » par le vrai Realtime (au banc, il est relayé).

## 10. Rendez-vous et tâches programmées
Aucune tâche programmée à recréer.

## 11. Ce que j'ai appris
- Le Chef regarde l'écran de son téléphone, pas le code. Une case blanche, deux nombres différents ou un bouton qui ne finit pas le travail comptent plus que dix essais verts.
- Un problème doit se régler d'un appui, là où il se voit, puis dire « geprüft » après relecture et offrir « Rückgängig ».
- Deux écrans qui se contredisent ont presque toujours deux lecteurs différents de la même donnée. La réparation est un seul lecteur (`nachweise1226.js`, `planLeser1225.js`, bientôt `eineLage`), pas un texte corrigé.
- Un nombre plus petit chez un profil vient souvent d'une source non lue, pas d'un droit. Il faut comparer l'entrée du calcul, pas le résultat.
- L'app garde des semaines en mémoire qui peuvent être vieilles hors du Wochenplan : relire avant d'agir.
- Beaucoup de choses demandées existent déjà, éteintes. Chercher d'abord, programmer après.

## 12. Mes erreurs
| Erreur | Cause | Coût | Pour ne plus la refaire |
|---|---|---|---|
| Boutons retirés à des métiers (54 à 57) | travail poussé avant d'avoir lu un ordre plus neuf | quatre lots refaits | lire les messages et le bus juste avant de publier |
| Une personne de trop au plan (lot 34, trouvé par Z4) | la place avait été prise entre le calcul et l'appui | réparation urgente (lot 36) | relire l'état au moment de l'appui |
| « Live » : un profil ne voyait pas ses propres gestes (lot 60) | un objet pris pour un nom | un lot à ne pas allumer seul | jouer avec deux profils |
| Mauvaise cause écrite pour les 157,5 Std. | conclusion sans mesurer l'entrée | correction au bus et à COORD | mesurer avant d'écrire une cause |
| Un essai rouge poussé (68224b677a4) | seulement les essais du module joués | un lot de plus | jouer aussi les essais de `src/__tests__` qui citent le fichier |
| `rm -rf` d'un dossier suivi par git | outil provisoire rangé dans un dossier du dépôt | restauré avant le commit | outils provisoires hors du dépôt |
| Banc tué plusieurs fois | essais et navigateur en même temps | des heures | un seul gros programme à la fois |
| Le contour « 4 px » noté comme petit défaut | chiffre lu sans regarder l'écran | presque manqué un défaut grave | toujours ouvrir la photo |

Trouvées chez d'autres : le train 46 à `cb49e72b391` cassait chaque écran (déjà réparé par COORD) ; le train 45 ne se construisait pas (`alltag1224.js`).

## 13. Les interdits
La liste commune est dans `INTERDITS.md`. Ce qui touche mon travail :
- On n'enlève à personne les droits de son travail. Chef : « Pourquoi tu leur enlèves ces droits alors que c'est leur travail ? »
- Rien d'automatique d'origine ; Lexoffice jamais automatique ; salaire et santé gardent leurs protections.
- Entête, menu, navigation : pas touchés. Aucune règle ni limite inventée.
- « validé » : le Chef seul l'écrit.
- Ne pas prendre : `62153c0c3a4`, `93fd86e1876`, `52b598618c0` (ils contiennent des verrous retirés depuis). Prendre seulement ma tête.
- Ne pas mettre une page générée de `public/planspiel-fassung/` à la main : elle vient de LOTS-VILLE.

## 14. Les instructions du Chef, avec leur état
Reçues par COORD, sauf les dernières. Les phrases entre « » sont telles qu'elles m'ont été transmises.
| Date | Instruction | État |
|---|---|---|
| 24.12., 15:47 | « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. On peut faire plus que ça. » | en cours, lots 1 à 79 |
| 24.12., 16:05 | « le Zwilling dirige, et il est partout » (résumé de COORD) | fait pour les gestes ci-dessus, continue avec le Leitstand |
| 24.12., 16:24 | « Les seules règles sont celles que le Chef a données lui-même. » (résumé de COORD) | respecté |
| 24.12., 23:08 | Chaque problème du Zwilling se règle avec un bouton (`ZWILLING-LOEST-1224.md`) | fait pour ma part |
| 25.12., 01:48 | « ok fait le concept », puis « le concept tu l'améliores » (`DOSSIER-SMART-1225.md`) | fait pour ma part, en ligne |
| 25.12., 13:18 | seuls l'Einsatzleitung et l'Administrator planifient (résumé de COORD) | fait puis **annulé** par la ligne suivante |
| 25.12., 14:56 | « Pourquoi tu leur enlèves ces droits alors que c'est leur travail ? » (texte d'origine dans `INTERDITS.md`, partie 1) | fait, lot 58 |
| 25.12., 16:17 | « L'animation doit correspondre à ce qui se passe en temps réel dans toute l'application » | fait pour la bande « Live » et le journal |
| 25.12., 22:30 | « Dans le jumeau, comme tout est en live et que rien ne se passe, tout semble être immobile. Je pense qu'on doit pouvoir également voir ce qui s'est passé les 5 dernières heures. » | fait, lot 68 |
| 26.12., 03:16 | « Tout ce que Smart et Willy peuvent faire, il faut également l'intégrer dans Team. » | fait au bureau, lots 70 à 73 |
| 26.12., 07:37 | « es muss sich besser sehen, dass es ein Vorschlag ist » | fait par d'autres fenêtres ; gardé dans ma réunion |
| 26.12., 11:19 | « Les 7 dimensions du smart doivent etre optmisées urgemment » (lu dans le passé de COORD) | pas commencé chez moi |
| 26.12., 11:30 | « le zwilling doit devenir un veritable poste de pilotage » (lu dans le passé de COORD) | pas commencé chez moi : point 1 de la partie 5 |
| 26.12., 11:48 | Tout arrêter, pousser, écrire son passé | fait avec cette page |

Écrit directement dans cette fenêtre : « Execute », puis « continu ».

## 15. Mes stratégies
**Ce qui marche**
- Ouvrir l'app construite avec un monde inventé, appuyer vraiment, relire la base, puis « Rückgängig » et relire encore.
- Comparer le même écran chez trois profils : c'est là que les nombres faux se voient.
- Mesurer tous les écrans par programme, puis regarder les photos sur une seule feuille. Le programme trouve les coupures, l'œil trouve les phrases fausses.
- Quand un essai est rouge, le jouer sur le train sans mon travail avant de chercher chez moi.
- Petits lots, un sha, une ligne au bus.

**Ce qui fait perdre du temps** : attendre la grande série après chaque petit lot ; plusieurs programmes lourds ensemble ; réparer un texte au lieu du lecteur ; réunir trop tard avec le train.

**Ma recommandation** : d'abord réunir 453e4b6eadb dans la branche de LOTS-VILLE, puis `eineLage` dans Smart, Team et Wily, puis les 225 heures. Après cela seulement, embellir.

## État du 26.12., 15:15 (nouvelle fenêtre SMART-2)
**Fait et poussé**
- Lot 79 réuni et vert : `c82b5daad6ae38e77d23dbe2cd7ffa1fc5f61345` (`c4/smart-2-lot79-vereint-1226`), ligne « À poser » écrite.
- `eineLage` dans Smart, Team et Wily : `f1726c40e6687e92a1a0623a3f6e0f08eaeb1b9e` (`c4/smart-2-einelage-1226`), **à poser** avec la page 6018792f813 de SMART-3. Base : LOTS-VILLE 6323843515f et SMART-3 ab68ac2010d. Mesures : `../ECARTS-EINELAGE-1226.md`.
- Le point 2 de la partie 5 (225 Std.) est réglé dedans : Smart comptait les Schichten déjà finies.

**Reste, dans l'ordre**
1. Série large, rouges comparés à 6323843515f, puis la ligne « À poser » et LOT à COORD.
2. Page : passer `{ sonntag: RECHNER.stand().sonntag }` à `KERN.eineLage` (demandé à SMART-3), puis `kern.js` à rebâtir.
3. Vrais formulaires de Team avec date et heure (script prêt), « vérité du Leitstand » (effet net, par profil), Dimension « Zwilling », « Zusagen nachziehen » dans le catalogue, « Ziel → Plan ».
4. `direkt/teile/zahlen.js` calcule encore sans les Nachweise. Il ne sert qu'à l'épreuve, pas à l'écran.

**Pièges neufs**
- Un clone `--filter=blob:none` : un essai qui lance `git blame` ou `git log` sur App.jsx télécharge tout l'historique (8 Go). `c2-regles-ecran-app-1219` ne se joue donc pas ici.
- Wily lit la ville de deux façons : par le moteur de la ville s'il est prêt (nombre entier), sinon seul. Le serveur n'ouvre « alles lesen » qu'au moteur : ne pas copier son en-tête dans la lecture de Wily.
- Au banc, `faketime` met tout (ville comprise) au mercredi ; l'horloge de Playwright seule n'atteint pas le moteur de la ville.

## État du 26.12., 18:00
**Fait et poussé** : `f29db6718a05a9d5edc29ba1203eef341c0e5693` (`c4/smart-2-instrumente-1226`), ligne « À poser » écrite. Fristen, Mehrkosten, Erfahrung et Autopilot : ville = Wily chez les 15 profils. La ville dit 12, comme Wily. `direkt/teile/zahlen.js` calcule maintenant avec les Nachweise.
**Comment** : `josan/werte1226.js` prend les faits comme la page, `instrumente1226.js` donne la phrase. L'essai fait tourner le code servi par la page à côté : si la page change KOSTEN, ANFAHRT ou VORAUSK, il devient rouge, et il faut suivre dans `werte1226.js`.
**Reste** : formulaires « Check-in korrigieren » et « Schulung » (il faut un message dans le Postfach du banc) ; effet net et priorité par profil du Leitstand ; Dimension « Zwilling » ; « Zusagen nachziehen » au catalogue ; « Ziel → Plan » ; Autopilot 0 puis 8 au tout début du banc, cause pas cherchée.

## État du 26.12., 18:50
**Fait et poussé** : `56fd7ecd76ee7cac1e43b4c8d2f0098302ce1909` (`c4/smart-2-netto-1226`), ligne « À poser » écrite. L'effet net est le même dans la ville, Smart, Team et Wily.
**Comment** : `einsatzsteuerung/besterPlan/anfahrt1226.js` (`planNachAnfahrt`) passe après le moteur, avant `planAbJetzt`. Les distances viennent de `preiseLesen.js#wegeLesen`, sans aucun montant, donc pour chaque profil. L'essai `anfahrt-1226.test.js` fait tourner ANFAHRT de la page à côté : si la page change sa règle, il devient rouge.
**Tableau** : `ECARTS-LEITSTAND-1226.md`. Restent des écarts dans la page (JUMEAU-1) : deux montants à la fois dans « Mehrkosten », lit dans « So machen », ordre « Jetzt entscheiden » de la Fahrgemeinschaft et du Teamleiter.
**Pièges** : `GIT_NO_LAZY_FETCH=1` devant vitest dans un clone sans blobs, sinon des essais téléchargent des Go et remplissent le disque. Ne jamais lancer deux vitest à la fois : la mémoire est pleine.
**Reste** : Dimension « Zwilling » (critères de SMART-7) ; formulaires « Check-in korrigieren » et « Schulung » ; « Zusagen nachziehen » au catalogue ; « Ziel → Plan » ; l'écart des lits de JUMEAU-3.
