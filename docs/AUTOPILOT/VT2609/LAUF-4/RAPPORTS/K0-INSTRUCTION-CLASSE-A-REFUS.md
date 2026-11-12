# K0 · instruction de la famille classe A « le banc rend REFUS, l'erwartet attend ok »

Ordre de le propriétaire relayé par la fenêtre coordinatrice (mobilisation totale) : instruire, sans toucher ni au Drehbuch ni à l'app, la famille des écarts classe A où le banc obtient un refus alors que l'erwartet du Drehbuch (relu via l'oracle) attend « ok ». K3 relève le compte sur les 28 `VERGLEICH-<jour>.json`, K2 joue le banc en parallèle ; ce rapport instruit, il ne corrige pas.

Base : fusion de `origin/v2-socle` à `3b96d032b` (commit `3b96d032b` sur `lauf4-phase-a`, sans conflit).

## Un écart de compte, mesuré honnêtement

La fenêtre coordinatrice annonce 232 cas. Mesuré directement sur les 28 `VERGLEICH-<jour>.json` à la tête `3b96d032b` (`klasse: "A"`, `banc.ergebnis: "refus"`, `orakel.ergebnis: "ok"`) : 134 cas, pas 232. Le relevé de K3 porte sans doute sur un état antérieur de la branche (le socle avance de plusieurs lots par heure tout au long de ce LAUF) ; je rapporte ce que j'ai mesuré à l'instant de la fusion ci-dessus, pas un chiffre qu'on m'a donné. Les deux autres formes proches, par comparaison : 13 cas où c'est l'inverse (`banc: ok`, `orakel: refus`) et 218 cas où le banc n'a simplement pas joué le geste (`fehlt: banc`) ; aucun des deux ne rentre dans la famille demandée.

## La table {groupe, verdict, à qui}

| # | Groupe | Effectif | Verdict | À qui |
|---|---|---|---|---|
| 1 | Portes sans traduction utilisable : le banc retombe sur l'appel générique à un seul objet (`modus: "objet"`), qui ne correspond ni à la forme attendue par la porte réelle (signature à plusieurs arguments positionnels, ou champ nommé autrement) | 120 | l'essai est mal monté | K2 (table `AUFRUFER`, `scripts/v10/lauf4/banc/aufrufer.mjs`) |
| 2 | `materialRepository.rueckgabeEinreichen` : « Rückgabemenge ist höher als die noch zugeordnete Menge » en cascade d'une Ausgabe jamais jouée | 6 | l'essai est mal monté (ordonnancement des chaînes) | K2, et une question de classification pour K3 |
| 3 | `materialRepository.bewegungBuchen` (ausgabe-qr) : le geste écrit `art: "ausgabe"`, l'adaptateur et la porte lisent `typ` | 2 | l'erwartet du Drehbuch est faux (faute de frappe de champ) | lot du jour 2026-12-03 |
| 4 | `durchfuehrungRepository.setzen` (ausfall M13) : le geste écrit `grund: "Ausfall"`, la porte veut `grundId` (un code du catalogue, pas un texte libre) | 1 | l'erwartet du Drehbuch est faux (faute de frappe de champ) | lot du jour 2026-12-05 |
| 5 | `bueroRepository.monatSchliessen` : fermeture de novembre 2026 redemandée le 06.12, déjà faite avec succès le 03.12 | 1 | l'erwartet du Drehbuch est faux (doublon entre jours) | lots des jours 2026-12-03 et 2026-12-06 |
| 6 | `koordinationRepository.todoStatus` (aufgabe-pruefen, woche3) : l'acteur qui vérifie la tâche n'est pas celui qui l'a donnée | 2 | l'erwartet du Drehbuch est faux (continuité d'acteur non assurée) | lot du jour 2026-12-10 (woche3) |
| 7 | `materialRepository.bewegungBuchen` et `kraftstoffRepository` : gestes synthétiques `woche3`, sans aucune ligne de Drehbuch écrite, l'adaptateur reçoit un objet incomplet que son propre générateur a construit | 2 | l'essai est mal monté (le générateur woche3, pas un Drehbuch à corriger) | K2 |

Total instruit : 134/134.

## Groupe 1, le gros de la famille (120/134, 89,6 %)

### Ce qui a d'abord semblé vrai, et qui ne l'était pas

Dans `scripts/v10/lauf4/banc/aufrufer.mjs`, `argumenteBauen` (l.1087-1102) construit l'appel de trois façons : `eingabe.aufruf` explicite, un adaptateur nommé de la table `AUFRUFER`, ou à défaut le mode générique (l.1102) qui passe l'eingabe résolue comme UNIQUE argument objet. `spieler.mjs:214` écrit ensuite `objekt: built.objekt || null` dans la preuve : le mode générique ne rend jamais de champ `objekt`, donc la preuve affiche `null` pour ces 120 cas. J'ai d'abord lu ce `null` comme « le banc n'a rien construit » ; faux, et vérifié faux : l'argument réel envoyé à la porte N'EST PAS null, c'est l'eingabe elle-même, résolue. Le `null` de la preuve n'est qu'un défaut d'affichage du mode générique, pas l'état de l'appel.

### La preuve directe, trois cas lus jusqu'à la porte

**`lohnRepository.konditionenSetzen`** (4 cas). La porte lit `{ kondition, akteur, drole }` (`src/modules/lohn/repository.js:788`), et `konditionFehler` (`src/modules/lohn/konditionen.js:149`) refuse si `kondition.mitarbeiterId` manque. Les trois eingabe lues (`{"mitarbeiter": "M08 Léa Martin", ...}`, `{"maId": "m03", ...}`, `{"kondition": {"mitarbeiter": "Nadia Schäfer (P-VT2609-M16)", ...}, "drole": "lohn"}`) nomment chacune l'employé sans ambiguïté pour un lecteur humain, mais aucune ne porte la clé `mitarbeiterId` que la porte exige, et aucune n'a la forme `{kondition: {...}, akteur, drole}` complète. Aucun adaptateur `AUFRUFER["lohnRepository.konditionenSetzen"]` n'existe : le mode générique envoie l'eingabe telle quelle, la porte ne retrouve jamais `mitarbeiterId`, et refuse, à chaque fois, pour une raison qui n'a rien à voir avec l'intention du Drehbuch.

**`unterkunftRepository.belegen`** (et `zahlungErfassen`, 2 cas de la catégorie « crash »). La porte prend TROIS arguments positionnels : `belegen(id, { maId, name, von, bis, bett }, akteur)` (`src/modules/unterkunft/repository.js:253`). Le mode générique n'envoie qu'UN argument. `id` reçoit tout l'objet, le deuxième paramètre n'existe pas : `undefined`, et sa déstructuration jette `Cannot destructure property 'maId' of 'undefined'`. Ce n'est pas un défaut de robustesse de l'app (un appelant réel, l'écran, construit toujours ses trois arguments) : c'est l'arité de l'appel qui est fausse, uniquement au banc.

**`klaerungRepository.antworten`** (famille DROITS_ROLE). La porte prend `antworten(id, antwort, akteur)` (`src/modules/ln/klaerung.js:106`). Même défaut d'arité : `akteur` n'arrive jamais à la porte, qui lit alors un rôle absent et refuse par « Keine Berechtigung » ; ce n'est pas un vrai refus de rôle, l'acteur du Drehbuch (`profil: "lnb"`) est parfaitement légitime, c'est l'appel qui ne le lui transmet jamais.

Les trois lectures couvrent les trois formes observées dans ce groupe (champ mal nommé dans un objet à une seule entrée, arité positionnelle non respectée, acteur perdu) ; 67 portes distinctes sont touchées (dont 23 cas sans aucune ligne de Drehbuch écrite, des gestes `woche3`/`stoerung` engendrés par le banc lui-même). Dans les deux cas, le mécanisme garantit le refus quel que soit ce que le Drehbuch demande : tant qu'aucun adaptateur (ou qu'aucune résolution par signature, `argumenteNachSignatur`, l.1097-1100) ne couvre ces portes, leur classe A restera rouge, sans rapport avec la justesse de l'erwartet.

Je n'ai pas vérifié individuellement les 120 cas (hors les trois lus en profondeur) : le mécanisme suffit à garantir le refus, donc je ne peux pas dire s'il existe, SOUS CE mécanisme, un deuxième défaut réel qui ne se verra qu'une fois l'adaptateur posé. C'est pour cela que le verdict est « l'essai est mal monté », pas « rien à voir ici » : une fois l'adaptateur posé pour chaque porte, certains de ces 120 cas pourraient révéler un vrai désaccord entre le Drehbuch et l'app, ou un vrai défaut d'app, à instruire une seconde fois.

## Groupe 2 : la Rückgabe qui suit une Ausgabe jamais jouée (6 cas)

Chaque cas (M06-be-set, M11-atws-set, M03-funkgeraet, M09-funkgeraet, M14-warnmittel, B03-funk-M11) a son eingabe juste (maId, article, menge cohérente), et son adaptateur (`aufrufer.mjs:946`) fonctionne : `menge: eingabe.menge` passe sans perte. Mais la porte réelle refuse « Rückgabemenge ist höher als die noch zugeordnete Menge » parce que la Menge ZUGEORDNÉE au monde du banc est nulle : vérifié pour chacun des cinq cas nommés individuellement, leur geste d'Ausgabe précédent (par exemple `2026-11-26|material|ausgabe-qr|be-M06#v3` pour M06) porte `"stand": "OFFEN", "motif": "pas de ligne au banc : le geste n'a pas été joué au banc"`. Le monde n'a jamais reçu l'article qu'on lui demande ensuite de reprendre : le refus est exact ÉTANT DONNÉ l'état du monde, pas un défaut de logique. C'est l'ordonnancement du banc qui n'a pas joué les deux moitiés de la chaîne dans l'ordre (ou n'a pas joué l'Ausgabe du tout) : à K2. Une question annexe pour K3 : classer en « A » (logique de l'app en cause) une Rückgabe dont l'Ausgabe est simplement absente du banc masque la vraie cause ; une classe à part (cascade d'un OFFEN amont) rendrait ce groupe immédiat à lire, sans qu'on ait à remonter la chaîne à la main comme ici.

## Groupes 3 à 6 : les vrais désaccords du Drehbuch, trouvés derrière un adaptateur qui, lui, fonctionne

Ces quatre groupes sont passés par un adaptateur nommé (`modus: "adaptateur"`, `objekt` non vide dans la preuve) : la traduction banc-vers-porte n'est pas en cause, ce qui laisse voir un vrai écart du côté du Drehbuch.

**Groupe 3** (2 cas, `M02-absperrmaterial` et `M14-warnmittel`, tous deux du 2026-12-03) : le geste écrit `"art": "ausgabe"`, mais l'adaptateur (`aufrufer.mjs:624`) et la porte réelle (`src/modules/material/repository.js:699`) lisent `typ`. Comparé à un geste voisin qui réussit (`be-M06#v3`, `"typ": "ausgabe"`) : la convention du jour est `typ`, ces deux lignes seules écrivent `art`. Faute de frappe de champ, isolée à ces deux lignes du 03.12.

**Groupe 4** (1 cas, `einsatzleiter|ausfall|M13#v3`, 2026-12-05) : le geste écrit `"grund": "Ausfall"` (texte libre), la porte veut `grundId` (un code du catalogue : comparé à un geste voisin qui réussit, `"grundId": "nicht_erschienen"`). L'adaptateur (`aufrufer.mjs:523`) lit fidèlement `eingabe.grundId`, qui n'existe pas ici. Faute de frappe de champ (et de forme : un texte libre au lieu d'un code), isolée à cette ligne du 05.12.

**Groupe 5** (1 cas, `master|bueromonat-schliessen|2026-11#v3`, 2026-12-06) : trois lignes du Drehbuch demandent de fermer novembre 2026 (26.11, 03.12, 06.12). La fermeture du 03.12 réussit (vérifié : `klasse: "A"`, `banc.ergebnis: "ok"`) ; celle du 06.12 redemande la même fermeture, déjà faite, et la porte refuse à bon droit (« bereits geschlossen »). Doublon entre deux jours du Drehbuch, pas un défaut de porte.

**Groupe 6** (2 cas, `teamleiter|aufgabe-pruefen|M16-verwaltung#woche3` et `M16-lohn#woche3`, 2026-12-10) : la porte refuse « Nur wer die Aufgabe gegeben hat, kann sie prüfen ». L'eingabe nomme l'acteur par son rôle générique (`"wer": "Teamleiter"`), pas par la personne précise qui a créé la tâche : la continuité d'acteur entre la création de la tâche et sa vérification n'est pas assurée par ce geste `woche3`.

## Groupe 7 : deux gestes sans aucune ligne de Drehbuch, l'adaptateur reçoit un objet que son propre générateur a bâti incomplet

`2026-12-10|material|ausgabe-funk-abbau|B03-M11#woche3` et `2026-12-14|mitarbeiter|kraftstoff-anfrage|B08-M10#woche3` n'existent dans aucun fichier sous `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/` (recherché par id exact dans les six variantes `.v3`, `.stoerung`, `.deckung`, `.kontrolle`, `.woche3`, `.regression` des sept jours concernés). Pourtant leur preuve au banc porte `"quelle": "woche3"` et un `aufruf.objekt` non vide mais incomplet (`{"maId": "m10", "grund": null}` pour la demande carburant ; pas de champ destinataire/motif pour l'abandon de matériel). Ces deux gestes sont engendrés par le banc lui-même pour la semaine 3, sans ligne Drehbuch écrite à corriger : rien à nommer à un lot de jour, la main est au générateur `woche3` du banc, donc à K2.

## Ce que ce rapport ne fait pas

Aucun fichier sous `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/` n'a été modifié, aucun fichier sous `src/` n'a été touché. Seul ce rapport est ajouté au dépôt.
