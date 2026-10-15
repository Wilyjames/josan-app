# K9 · LE PORTIQUE, AVANT LE PREMIER NAVIGATEUR

**Ce que mon juge dit des 7 283 gestes du Drehbuch AVANT d'ouvrir une session**, dans les deux
modes, par cause, et **à qui chaque cause appartient**. Mesuré le 15.10.2026 sur la tête
`62adf5903` (branche `l4c-k9`), socle `b450252e0`. Aucun navigateur, aucune base, aucun
staging : on ne lit ici que mes propres gardes, dans leur ordre (`ecran/spielen.mjs`).

Pourquoi ce relevé : la cible est « 0 FAIL partout ». Un FAIL ne se corrige pas en le
retirant du tableau — et un BLOCKED n'est pas un FAIL effacé, c'est un geste qui n'a pas joué.
Avant de demander à qui que ce soit de corriger quoi que ce soit, il faut savoir **combien de
gestes n'atteindront même pas l'écran, pour quelle raison, et de quelle main**.

## 1. Le portique, en jeu réel et à blanc

| cause | jeu réel | à blanc | à qui |
| --- | --- | --- | --- |
| **passe le portique**, pas trouvés | **1 925** | **3 185** | — |
| **passe le portique**, geste sans porte : il joue par ses lecteurs | **1 435** | **1 435** | — |
| SKIP · une note `ecran.spielbar:false` l'écarte | 1 390 | 1 390 | lot du Drehbuch (dont **5 gestes dont la note est PÉRIMÉE**, confirmés au code — voir ma page au 16h40) |
| BLOCKED · aucune recette d'écran pour la porte | **2 393** | 1 133 | auteur des gabarits (CET) |
| BLOCKED · exige des valeurs que le geste ne porte pas | 130 | 130 | lot du Drehbuch (la clef manque dans `eingabe`) |
| BLOCKED · pas non résolus (un chemin cité ne se lit pas) | 10 | 10 | auteur du gabarit **ou** lot du Drehbuch (voir §4) |

**Lecture.** En jeu réel, **3 360 gestes** passent le portique et **2 533** s'arrêtent avant
l'écran. À blanc, **4 620** passent : l'écart de 1 260 est exactement le nombre de gestes qui
se traversent « par ancres seules » (`trockenSchritte`) parce qu'ils déclarent des ancres sans
dire les pas — à blanc on vérifie que ces ancres sont là, en jeu réel **un clic ne se devine
pas**.

**ET AUCUNE DES 2 533 N'EST DE MON INSTRUMENT.** C'est le seul point que ce relevé prouve sur
moi : après les réparations du 15.10 (l'ancre non résolue des essais interdits, le témoin de
portée, l'OK éteint, le `null` écrit dans un champ), il ne reste au portique que des manques
d'ENTRÉE — un gabarit à écrire, une valeur à porter dans le geste, un chemin cité qui n'existe
pas. Ce n'est pas une bonne nouvelle en soi : c'est seulement la fin de ma part du travail
AVANT le jeu. Le jeu, lui, en trouvera d'autres, et PASS écran = 0 reste l'état normal de la
préparation.

## 2. Les portes sans recette d'écran — 374 portes, 2 393 gestes

Dont **197 portes / 1 133 gestes qui ne se traversent PAS MÊME à blanc** : ces gestes ne
déclarent aucune ancre, donc il n'y a rien à vérifier avant d'écrire leurs pas. Les 177 autres
portes se traversent à blanc par leurs ancres : leur recette manque, mais le balisage est là.

| porte | gestes bloqués en jeu réel | dont bloqués à blanc aussi |
| --- | --- | --- |
| `nichtkonformitaetenRepository.schliessen` | 20 | 0 |
| `bueroRepository.bearbeiten` | 17 | 7 |
| `kraftstoffRepository.ablehnen` | 17 | 7 |
| `kraftstoffRepository.lohnabzugAblehnen` | 17 | 0 |
| `nichtkonformitaetenRepository.bewerten` | 17 | 0 |
| `funktionenRepository.funktionenBestaetigen` | 15 | 0 |
| `klaerungRepository.abschliessen` | 15 | 0 |
| `lohnExportRepository.hinterlegen` | 15 | 0 |
| `verwaltungRepository.einsatzFreigabeEntscheiden` | 15 | 0 |
| `entscheidungRepository.statusSetzen` | 14 | 6 |
| `lehrenRepository.lehreSchliessen` | 14 | 0 |
| `lnManagementRepository.tankbelegZuordnen` | 14 | 6 |
| `planungRepository.writeWeekZusammengefuehrt` | 14 | 7 |
| `entscheidungRepository.korrigieren` | 13 | 6 |
| `koordinationRepository.zielLoeschen` | 13 | 5 |
| `materialRepository.ausgabeStornieren` | 13 | 6 |
| `notationRepository.bewertungHinzufuegen` | 13 | 6 |
| `planungRepository.writeWeek` | 13 | 8 |
| `chatRepository.nachrichtBearbeiten` | 12 | 0 |
| `sonstigeAntraegeRepository.abzugStornieren` | 12 | 6 |
| `anschlaegeRepository.aendern` | 11 | 7 |
| `dateienRepository.baustelleArchivieren` | 11 | 6 |
| `lohnRepository.freigeben` | 11 | 0 |
| `verwaltungRepository.mitarbeiterEntfernt` | 11 | 11 |
| `planungRepository.writeIndex` | 10 | 6 |

(Les 349 portes suivantes sont dans le registre de CET, `scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`, qui est son fichier et non le mien.)

## 3. « Exige des valeurs » — 130 gestes, 32 couples porte → valeurs

Le gabarit est le bon, le geste ne porte pas ce qu'il exige. **La clef est ABSENTE** : depuis le
15.10 à 16h00, un `null` ÉCRIT dans un champ n'est plus compté comme une absence (c'est une
décision de l'auteur : « ce champ doit finir vide »), donc tout ce qui reste ici est un oubli
véritable.

| gestes | porte → ce qui manque |
| --- | --- |
| 11 | dokumentAblage.archivieren → id,grund |
| 10 | fuhrparkRepository.einstellungenSpeichern → verbrauchAuto,verbrauchBus |
| 10 | lohnKlaerungRepository.anlegen → monat,name,schicht,grund,frist |
| 9 | abschlussRepository.oeffnen → monat,grund |
| 9 | bestaetigungRepository.antwort → snap |
| 8 | auditMappeRepository.anlegen → titel |
| 8 | verlaufRepository.richtigstellen → original,grund,richtig |
| 7 | durchfuehrungRepository.alleDurchgefuehrt → tag |
| 7 | fahrgemeinschaftenRepository.ablehnen → daten,grund |
| 7 | koordinationRepository.berichtAlsGelesen → id |
| 7 | planungRepository.planKonfliktWahlSetzen → wahl |
| 6 | lnAnfrageRepository.anfordern → tag,titel |
| 6 | unterkunftEntscheidungRegelnRepository.parameterSetzen → patch |
| 6 | zeitbefundRepository.abrechnungNachtragen → person,ort,minuten,kategorie,text,grund |
| 2 | verwaltungRepository.kostenWiederherstellen → bezeichnung |
| 1 | bestaetigungRepository.wocheBestaetigen → tag |
| 1 | dokumentAblage.papierLnAnlegen → herkunft,datei |
| 1 | dokumentAblage.versionAnlegen → grund |
| 1 | fahrgemeinschaftRepository.anlegen → zielOrt |
| 1 | fuhrparkRepository.ereignisLoeschen → id,grund |
| 1 | fuhrparkRepository.ereignisSpeichern → fahrzeugId,typ,datum,kosten,beschreibung |
| 1 | fuhrparkRepository.fahrzeugAnfrageStellen → grund |
| 1 | fuhrparkRepository.kfzKostenLoeschen → id,grund |
| 1 | fuhrparkRepository.kfzKostenSpeichern → art,fahrzeugId,bezeichnung,betrag,datum |
| 1 | fuhrparkRepository.kfzKostenSpeichern → fahrzeugId,bezeichnung |
| 1 | fuhrparkRepository.panneMelden → beschreibung |
| 1 | materialRepository.nichtErhaltenMelden → artikelId |
| 1 | planungRepository.praesenzSetzen → kasten |
| 1 | rueckRepository.erinnern → tag |
| 1 | sonstigeAntraegeRepository.antragStellen → betrag,grund |
| 1 | verwaltungRepository.dokumentTypLoeschen → name |
| 1 | zeitbefundRepository.melden → person,status |

## 4. « Pas non résolus » — 10 gestes, 8 formes

Le gabarit cite un **sous-chemin** (`$eingabe.patch.margeGruen`) que le geste ne porte pas,
alors qu'il porte la racine (`patch`). Mon garde `fehlendeWerte` ne vérifie que la RACINE, et
la résolution, elle, veut le chemin entier : le refus arrive donc un cran plus tard, mais
**avant tout navigateur** (`spielen.mjs:747`, avant l'ouverture de session) et **avec le chemin
entier dans son motif** — plus précis que « exige des valeurs : patch ». **Je n'ai donc rien
réparé ici** : mesuré, les deux chemins rendent le même statut (BLOCKED, cause `rezept`,
classe I) et le second nomme mieux. Changer le garde ne déplacerait que le mot.

| gestes | porte → chemin cité qui ne se lit pas |
| --- | --- |
| 2 | auditMappeRepository.gleisSetzen → ${eingabe.posten.0.name} |
| 2 | auditMappeRepository.umfangSetzen → ${eingabe.auswahl.zeitraum.von} |
| 1 | lohnRepository.konfigSetzen → $eingabe.vorher.ausfallBezahltZuschlaege |
| 1 | lohnRepository.vmaRegelSetzen → $eingabe.regel.modus |
| 1 | unterkunftEntscheidungRegelnRepository.parameterSetzen → $eingabe.patch.kandidatAbKm |
| 1 | unterkunftRegelnRepository.setzen → $eingabe.patch.warnAuslastung |
| 1 | wirtschaftRegelnRepository.setzen → $eingabe.patch.margeGruen |
| 1 | wirtschaftRegelnRepository.setzen → $eingabe.patch.margeOrange |

**À regarder ensemble :** `unterkunftEntscheidungRegelnRepository.parameterSetzen` est dans les
DEUX listes — 6 gestes sans `patch` du tout (§3) et 1 avec `patch` mais sans
`patch.kandidatAbKm` (§4). C'est le même manque vu à deux profondeurs, et il se corrige d'une
seule main.

## 5. LES 259 GESTES BLOQUÉS FAUTE DE VALEURS SE COMPLÈTENT TOUS PAR RECOPIE

Mesure du 15.10 au soir, sur les deux populations qui s'arrêtent au portique faute de valeurs :

| population | gestes | un geste de la MÊME PORTE porte déjà toutes les clefs manquantes |
| --- | --- | --- |
| essais interdits bloqués par « pas non résolus » (§4 du 18h00 de ma page) | 129 | **129** — aucun manquant |
| gestes « exige des valeurs » (§3 ci-dessus) | 130 | **130** — aucun manquant |

**259 gestes, et pas un seul dont la valeur n'existe nulle part dans la fenêtre.** Le geste
donneur est presque toujours le `passage` ou le `ohne-g0` de la même porte : celui qui fait
l'acte autorisé porte déjà ce qu'il faut écrire, et la variante refusée ne l'a pas reçu.

**Attention en lisant la colonne du donneur : son `id` ne dit pas sa porte.** Le donneur de
`dokumentAblage.archivieren` s'appelle `…|dokumentAblage.entwurfAnlegen#kontrolle` parce que son
id raconte le RÜCKWEG (il défait un brouillon en l'archivant) ; son `tor` est bien
`dokumentAblage.archivieren`. L'appariement est fait sur `tor`, jamais sur le nom.

**Et la nuance qui décide de la valeur du refus** : recopier une valeur, c'est faire désigner un
OBJET RÉEL à l'essai interdit. C'est juste, mais si l'objet appartient au périmètre d'un autre
acteur, le refus obtenu peut être un refus d'OBJET et non de DROIT. Recopier depuis un geste de
la même porte ET du même périmètre d'objet quand c'en est un ; sinon dire dans le geste quel
refus on attend.

| gestes | porte | ce qui manque | un donneur de la même porte |
| --- | --- | --- | --- |
| 11 | `dokumentAblage.archivieren` | `id,grund` | `2026-11-27\|lnb\|rueckweg\|dokumentAblage.entwurfAnlegen#kontrolle` |
| 10 | `fuhrparkRepository.einstellungenSpeichern` | `verbrauchAuto,verbrauchBus` | `2026-11-30\|fuhrpark\|passage\|fuhrparkRepository.einstellungenSpeichern#kontrolle` |
| 10 | `lohnKlaerungRepository.anlegen` | `monat,name,schicht,grund,frist` | `2026-11-29\|lohn\|ohne-g0\|lohnKlaerungRepository.anlegen#kontrolle` |
| 9 | `abschlussRepository.oeffnen` | `monat,grund` | `2026-11-26\|master\|funktion\|master-mois-reouvrir#v3` |
| 9 | `bestaetigungRepository.antwort` | `snap` | `2026-11-26\|mitarbeiter\|passage\|bestaetigungRepository.antwort#kontrolle` |
| 8 | `auditMappeRepository.anlegen` | `titel` | `2026-12-09\|qm\|passage\|auditMappeRepository.anlegen#kontrolle` |
| 8 | `verlaufRepository.richtigstellen` | `original,grund,richtig` | `2026-11-29\|teamleiter\|passage\|verlaufRepository.richtigstellen#kontrolle` |
| 7 | `fahrgemeinschaftenRepository.ablehnen` | `daten,grund` | `2026-11-26\|fahrgemeinschaft\|passage\|fahrgemeinschaftenRepository.ablehnen#kontrolle` |
| 7 | `planungRepository.planKonfliktWahlSetzen` | `wahl` | `2026-11-26\|einsatzleiter\|ohne-g0\|planungRepository.planKonfliktWahlSetzen#kontrolle` |
| 7 | `koordinationRepository.berichtAlsGelesen` | `id` | `2026-11-26\|teamleiter\|passage\|koordinationRepository.berichtAlsGelesen#kontrolle` |
| 7 | `durchfuehrungRepository.alleDurchgefuehrt` | `tag` | `2026-11-29\|einsatzleiter\|passage\|durchfuehrungRepository.alleDurchgefuehrt#kontrolle` |
| 6 | `zeitbefundRepository.abrechnungNachtragen` | `person,ort,minuten,kategorie,text,grund` | `2026-12-04\|gf\|ohne-g0\|zeitbefundRepository.abrechnungNachtragen#kontrolle` |
| 6 | `lnAnfrageRepository.anfordern` | `tag,titel` | `2026-11-29\|lnb\|passage\|lnAnfrageRepository.anfordern#kontrolle` |
| 6 | `unterkunftEntscheidungRegelnRepository.parameterSetzen` | `patch` | `2026-11-30\|unterkunft\|passage\|unterkunftEntscheidungRegelnRepository.parameterSetzen#kontrolle` |
| 2 | `verwaltungRepository.kostenWiederherstellen` | `bezeichnung` | `2026-11-27\|verwaltung\|ohne-g0\|verwaltungRepository.kostenWiederherstellen#kontrolle` |
| 1 | `zeitbefundRepository.melden` | `person,status` | `2026-11-26\|mitarbeiter\|passage\|zeitbefundRepository.melden#kontrolle` |
| 1 | `verwaltungRepository.dokumentTypLoeschen` | `name` | `2026-11-26\|verwaltung\|ohne-grund\|verwaltungRepository.dokumentTypLoeschen#kontrolle` |
| 1 | `rueckRepository.erinnern` | `tag` | `2026-11-29\|einsatzleiter\|passage\|rueckRepository.erinnern#kontrolle` |
| 1 | `fahrgemeinschaftRepository.anlegen` | `zielOrt` | `2026-11-29\|fahrgemeinschaft\|passage\|fahrgemeinschaftRepository.anlegen#kontrolle` |
| 1 | `dokumentAblage.versionAnlegen` | `grund` | `2026-11-27\|mitarbeiter\|rueckweg\|dokumentAblage.unterschreiben#kontrolle` |
| 1 | `fuhrparkRepository.panneMelden` | `beschreibung` | `2026-11-27\|mitarbeiter\|passage\|fuhrparkRepository.panneMelden#kontrolle` |
| 1 | `fuhrparkRepository.ereignisSpeichern` | `fahrzeugId,typ,datum,kosten,beschreibung` | `2026-11-28\|fuhrpark\|passage\|fuhrparkRepository.ereignisSpeichern#kontrolle` |
| 1 | `fuhrparkRepository.fahrzeugAnfrageStellen` | `grund` | `2026-11-27\|mitarbeiter\|ohne-g0\|fuhrparkRepository.fahrzeugAnfrageStellen#kontrolle` |
| 1 | `fuhrparkRepository.ereignisLoeschen` | `id,grund` | `2026-11-28\|fuhrpark\|ohne-grund\|fuhrparkRepository.ereignisLoeschen#kontrolle` |
| 1 | `fuhrparkRepository.kfzKostenSpeichern` | `art,fahrzeugId,bezeichnung,betrag,datum` | `2026-11-29\|fuhrpark\|passage\|fuhrparkRepository.kfzKostenSpeichern#kontrolle` |
| 1 | `fuhrparkRepository.kfzKostenSpeichern` | `fahrzeugId,bezeichnung` | `2026-11-29\|fuhrpark\|passage\|fuhrparkRepository.kfzKostenSpeichern#kontrolle` |
| 1 | `fuhrparkRepository.kfzKostenLoeschen` | `id,grund` | `2026-11-29\|fuhrpark\|ohne-grund\|fuhrparkRepository.kfzKostenLoeschen#kontrolle` |
| 1 | `dokumentAblage.papierLnAnlegen` | `herkunft,datei` | `2026-11-28\|lnb\|passage\|dokumentAblage.papierLnAnlegen#kontrolle` |
| 1 | `materialRepository.nichtErhaltenMelden` | `artikelId` | `2026-11-26\|mitarbeiter\|passage\|materialRepository.nichtErhaltenMelden#kontrolle` |
| 1 | `planungRepository.praesenzSetzen` | `kasten` | `2026-11-26\|einsatzleiter\|passage\|planungRepository.praesenzSetzen#kontrolle` |
| 1 | `bestaetigungRepository.wocheBestaetigen` | `tag` | `2026-11-26\|mitarbeiter\|passage\|bestaetigungRepository.wocheBestaetigen#kontrolle` |
| 1 | `sonstigeAntraegeRepository.antragStellen` | `betrag,grund` | `2026-11-26\|mitarbeiter\|ohne-g0\|sonstigeAntraegeRepository.antragStellen#kontrolle` |

## 6. LA CORRESPONDANCE DES 129, ESSAI PAR ESSAI (demande de COORD, 15.10 au soir)

Fichier de données : **`K9-ESSAIS-INTERDITS-SANS-VALEURS.json`**, 129 lignes, écrit par la
mesure et non à la main. Chaque ligne porte : l'essai interdit, sa porte, son profil, les
chemins qui manquent **séparés en ANCRE et VALEUR**, la source retenue (même `tor`, portant tous
les chemins), le nombre de sources possibles, le verdict de périmètre, les objets hors périmètre
nommés, et si le refus attendu est déjà écrit dans le geste.

| ce que la mesure dit | gestes |
| --- | --- |
| essais interdits sans valeurs | **129** |
| **refus attendu DÉJÀ écrit dans le geste** (`erwartet.motif`) | **129 — tous** |
| il manque une valeur D'ANCRE (donc un objet à désigner) | 74 |
| il ne manque que des valeurs de champ (le périmètre ne se pose pas) | 55 |
| une source du MÊME PÉRIMÈTRE d'objet existe | **73** |
| aucune source du même périmètre | **56** |
| hors périmètre **et** sans refus attendu écrit | **0** |

**Donc rien n'est à écrire à la main pour le motif** : les 129 portent déjà leur refus attendu.
C'est la bonne nouvelle, et elle a une conséquence qui l'est moins.

**POURQUOI LES 56 SONT UN RISQUE ET PAS UNE NUANCE.** Mon juge confronte le refus VU au refus
ATTENDU (`uiUrteil`, verbot.mjs:347) : quand le motif lu ne contient pas le motif attendu, il
rend `meldung-anders`, et `verbotVerdikt` (:367) en fait un **FAIL classe B — « refus avec un
autre motif »**. Si le poseur recopie un objet hors du périmètre de l'acteur, l'app refusera
très probablement **pour l'objet** (« cette ligne n'est pas à vous ») et non pour le droit : le
motif ne collera pas, et **mon instrument rendra un FAIL contre l'app pour une faute du geste.**
C'est exactement la classe de fausse accusation que j'ai passé la journée à retirer. La
condition de périmètre n'est donc pas une question de qualité de preuve : **c'est ce qui empêche
de fabriquer 56 FAIL.**

Les portes concernées : `bestaetigungRepository.antwort` (9), `verlaufRepository.richtigstellen`
(8), `fahrgemeinschaftenRepository.ablehnen` (7), `dokumentAblage.archivieren` (7),
`zeitbefundRepository.abrechnungNachtragen` (6), `planungRepository.planKonfliktWahlSetzen` (6),
`koordinationRepository.berichtAlsGelesen` (6), `lnAnfrageRepository.anfordern` (4),
`abschlussRepository.oeffnen` (3).

**DEUX ISSUES pour chacune des 56**, et le poseur choisit par cas, pas en gros :
1. donner à l'essai un objet **du périmètre de son acteur** (le JSON nomme l'objet fautif, p. ex.
   `daten.baustelle=VT2609-B03 Karlsruhe` pour un essai du profil `unterkunft`) ;
2. ou garder l'objet et **écrire le refus réellement attendu** dans `erwartet.motif` — un refus
   d'objet est une mesure légitime, à condition de dire qu'on le mesure.

**LA LIMITE DE MA MESURE, dite franchement.** « Même périmètre » est un PROXY : je réponds à
« ce profil porte-t-il cette valeur d'objet dans l'un de SES gestes, quelque part dans la
fenêtre ? ». Un profil peut parfaitement VOIR un objet sans qu'aucun de ses gestes le nomme :
les **56 sont donc un majorant** des cas risqués, pas une certitude. Dans l'autre sens, le
proxy ne se trompe pas : un profil qui porte la valeur la voit. Seul le jeu tranchera les
intermédiaires, et c'est pour ça que les deux issues ci-dessus sont des décisions de poseur et
non de mesureur.

## Ce que ce relevé NE dit pas

· **Il ne dit rien des PASS.** Un geste qui passe le portique n'est pas un geste qui réussit :
  il est seulement autorisé à essayer. La colonne PASS écran ne se remplit que par le JEU.
· **Il ne compte aucun FAIL.** Les FAIL se mesurent au rejeu, sur la machine de Wilfrid
  (phase F). Les 137 essais interdits qui remplissent déjà un champ de boîte, par exemple, ne
  diront leur verdict qu'au jeu — je ne confirme pas les 87.
· **Il ne juge pas les 1 390 notes.** J'en ai confirmé 5 gestes périmés au code ; les lever est
  au lot du Drehbuch, pas à moi.

Reproduire : `node` sur les deux outils de mesure cités dans ma page au 15.10 (ils ne lisent
que le Drehbuch, le catalogue des gabarits et le code ; ils n'écrivent rien).
