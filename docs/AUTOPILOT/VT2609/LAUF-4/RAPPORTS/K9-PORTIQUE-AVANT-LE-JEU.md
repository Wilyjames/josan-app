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

---

# §7 · LES FAMILLES CHARGÉES, LES FAMILLES NOMMÉES, ET LA DIFFÉRENCE DANS LES DEUX SENS

Mesuré le 15.10.2026 au soir, **tête `l4c-k9` après fusion du socle `46ff9699e`** (merge
`59705cd70`), catalogue lu par `katalogLesen()`, gestes lus par `liesDrehbuch()`, lots BE lus
par `import`. Données : `K9-FAMILLES-CHARGEES-ET-NOMMEES.json` (il porte son arbre en tête).

## 7.1 · D'ABORD LA CORRECTION QUI CHANGE LE SENS DE LA QUESTION

La question posée mélange **deux registres qui n'ont aucun rapport** :

| | ce que c'est | qui le charge | clef |
|---|---|---|---|
| `scripts/v10/lauf4/ecran/rezepte/<f>.json` | **les familles de gabarits** — mon catalogue | `katalogLesen()`, le joueur d'écran du LAUF 4 | `familie` |
| `scripts/v10/schirm/proben/be/<lot>.mjs` | **les lots du bloc BE** — les 469 fonctions du document d'Abbildung | `rz-be-<profil>.schirm.mjs`, joué par `be-lauf.mjs` | **une ANCRE**, pas une famille |

**Le compte 136 est un compte de MON catalogue, pas des `be/*.mjs`.** Il vient de la page de
CET (14.10 12:10, « Catalogue 136 familles »), mesuré sur son arbre de travail du 14 ; le même
dossier porte **126** fichiers sur `v2-socle` à `de53839ce` (14.10 12:06), **144** à
`b450252e0` (15.10 07:26) et **158** à `46ff9699e`. Un numéro sans son arbre n'est pas une
mesure.

Et un nom de forme `be/<lot>.mjs` **ne peut pas être une famille de mon catalogue, jamais** :
`pruefeRezept` (`rezepte.mjs:52`) exige `/^[a-z0-9][a-z0-9_-]{0,60}$/i`, qui refuse le `/` et
le `.`. Mesure : `pruefeRezept({familie:"be/mitarbeiter-1.mjs", …})` rend
`["familie invalide : be/mitarbeiter-1.mjs"]`. Ces 53 noms ne sont donc **pas des gabarits
manquants** ; ce sont des **citations**, et c'est le §7.4 qui le prouve.

## 7.2 · LES DEUX LISTES ET LA DIFFÉRENCE, AVEC LEUR DÉNOMINATEUR

Dénominateur : **7 283 gestes** sur les 28 jours, dont **1 915 nomment une famille**
(5 368 n'en nomment aucune), **319 familles nommées distinctes**.

| | compte | gestes concernés |
|---|---|---|
| familles **CHARGÉES** (`rezepte/*.json`, 158 fichiers, 0 faute de catalogue) | **158** | — |
| familles **NOMMÉES** par au moins un geste | **319** | 1 915 |
| **nommées ET chargées** | **2** | 7 |
| **NOMMÉES ET NON CHARGÉES** | **317** | **1 908** |
| **CHARGÉES ET JAMAIS NOMMÉES** | **156** | — |

Les deux seules qui se rencontrent : `durchfuehrung-setzen-nicht-durchgefuehrt` (6 gestes) et
`rz-dok-lohn-senden` (1).

**Les 317 par forme :**

| forme | familles | gestes | peut-elle être une famille légale ? |
|---|---|---|---|
| `be/<lot>.mjs` | **53** | **858** | **non** (`pruefeRezept` la refuse) |
| `rz-<recette de la maison>` | 33 | 627 | oui, mais c'est le nom d'une recette du LAUF 3 |
| autre `*.mjs` | 27 | 152 | **non** (même refus) |
| nom nu | 204 | 271 | oui |

Les plus grosses : `rz-ma-schicht` 231 · `be/mitarbeiter-1.mjs` 96 · `be/mitarbeiter-2.mjs` 89 ·
`rz-el-schicht` 77 · `rz-el-durchfuehrung` 77 · `be/kraftstoff-1.mjs` 72.

## 7.3 · « CHARGÉES ET JAMAIS NOMMÉES = DU POIDS MORT » : MESURÉ, C'EST FAUX, ET LE POIDS MORT VAUT ZÉRO

Un gabarit s'apparie **par la porte** quand aucun nom ne le réclame (`rezepte.mjs:144`). J'ai
donc demandé à `rezeptFuerGeste` quelle famille il **CHOISIT**, geste par geste, sur les 7 283 :

- **158 familles sur 158 sont choisies au moins une fois.**
- **1 par le nom seulement**, **156 par la porte seulement**, **1 par les deux voies**.
- les 156 jamais nommées servent **1 219 gestes** par la porte.
- **poids mort mesuré : 0.** Aucune famille chargée n'est inutile.

Autrement dit : dans ce catalogue, « jamais nommée » est l'état **NORMAL** d'un gabarit qui
travaille. Ce n'est pas du poids mort, c'est la voie par la porte.

## 7.4 · LA QUESTION QUI DÉCIDE : ÉCHOUER OU ÉCARTER ? — **NI L'UN NI L'AUTRE, DANS 1 171 CAS SUR 1 908**

Le juge ne réclame une recette **que** `si (g.tor !== null && !schritte)`
(`pruefen.mjs:175-179`). Un nom inconnu, à lui seul, ne décide donc de rien. Classement des
**1 908** gestes qui nomment une famille non chargée :

| | `be/<lot>.mjs` (858) | autre nom (1 050) |
|---|---|---|
| **A** déjà écarté par son auteur (`ecran.spielbar:false`, pour une autre cause écrite) | 680 | 49 |
| **B** le geste porte ses **PROPRES** pas — le nom est inerte | 92 | 812 |
| **C** lecture (`tor: null`) — aucune recette requise | 76 | 123 |
| **F** essai interdit avec son ancre d'action | 10 | 58 |
| **D** **BLOCKED « aucune recette »** | **0** | **6** |
| **E** fautif pour une autre cause | 0 | 2 |

**Réponse : ÉCARTER, et six fois seulement.** Les 6 sont des BLOCKED de cause `rezept`, déjà
dedans mes 2 393 « sans recette » — **mon compte est juste, rien à y ajouter**. Et le chiffre
qui tue l'hypothèse inverse : **zéro FAIL** vient de cette cause chez mon juge. Les 858 noms
`be/` n'en produisent pas un seul : 680 sont écartés par leur auteur, 178 sont jouables.

**Le seul coût réel du nom, et il est mesuré :** un nom inconnu **coupe aussi la voie de la
porte** (`rezepte.mjs:138`, `if (familie) return null;`). Sur les 1 908, le nom coupe une voie
de porte **530 fois** ; mais seulement **75** deviendraient jouables si on la rendait (6 de
forme `be/`, 69 autres) — les 455 autres tomberaient dans « exige des valeurs » ou sont déjà
écartés. **Les 75 sont dans le JSON, un par un.** Ce n'est pas une note que je lève : c'est une
décision de la coordination, et elle a un chiffre.

## 7.5 · LE REGISTRE BE, MESURÉ POUR LUI-MÊME : AUCUN TROU

| | mesure |
|---|---|
| lots `be/*.mjs` sur disque (hors `_`) | **53** |
| lots importés par une recette `rz-be-<profil>` | **53** (0 orphelin) |
| aides `be/_*.mjs` | 7, les 7 importées par un lot |
| recettes `rz-be-*.schirm.mjs` | 15 |
| ancres `GESTE` exportées | **469** — le compte du document d'Abbildung |
| semoirs `SAAT` | 28 |
| noms `be/<lot>.mjs` cités par un geste | **53** |
| **cités sans fichier sur le disque** | **0** |
| gestes `be/` portant `rezept.anker` | **858 / 858** |
| **dont l'ancre est une CLEF `GESTE`/`SAAT` du lot nommé** | **858 / 858** |

C'est la preuve que ces 53 noms sont des **citations exactes**, pas des familles manquantes :
chaque geste dit « l'acte métier de cette ancre est écrit **là**, à **cette clef** », et il dit
vrai 858 fois sur 858. Et du côté du bloc BE, une ancre sans fonction rend elle aussi
**BLOCKED** (`be-montieren.mjs`, « aucune recette pour l'ancre … ») : jamais un FAIL. Les deux
registres répondent donc la même chose à la question, chacun chez lui.

## 7.6 · CE QUE CETTE MESURE NE DIT PAS

· **Le banc n'est pas mon juge.** Ce qu'un nom inconnu fait au joueur du banc
(`scripts/v10/lauf4/banc/spieler.mjs`) appartient à **K2**. Je dis ce que fait le MIEN, et je
ne compte pas pour lui.
· **Je n'ai écrit aucune famille**, ni levé aucune note : la borne est tenue. Rien n'a été joué
contre le staging.
· `src/` : **0 fichier modifié** (la fusion du socle en apporte, elle n'est pas de moi).

---

# §8 · LES 75, UN PAR UN — ET « UNE CITATION FAUSSE » NE VAUT QUE POUR 29

La coordination a tranché le 15.10 au soir : **la garde `rezepte.mjs:138` reste**, on ne rend
pas la voie de la porte, et ce sont les 75 gestes qui se corrigent chez leur auteur. Elle
demande le détail, avec pour chacun le nom cité et la famille qui conviendrait. Le voici — et
la mesure corrige **la raison** qu'elle donne, pas sa décision.

**LA DÉCISION EST BONNE, ET MON CHIFFRE LA SOUTIENT.** 530 coupes pour 75 déblocages : retirer
la garde ferait jouer 530 gestes par un gabarit qu'ils n'ont pas demandé. Je ne la touche pas.

**MAIS « LES 75 ONT UNE CITATION FAUSSE » EST FAUX POUR 46 D'ENTRE EUX.** J'ai cherché le nom
cité **sur le disque**, et non dans mon seul catalogue :

| | compte | source | ce que le nom cité désigne |
|---|---|---|---|
| **classe 1 · CITATION VRAIE** | **46** | `v3` (46/46) | un fichier qui **EXISTE** : 40 recettes `rz-*.schirm.mjs` de la maison, 6 lots `be/<lot>.mjs` dont l'ancre est bien une clef `GESTE`/`SAAT` |
| **classe 2 · CITATION MORTE** | **29** | `woche3` 23, `stoerung` 6 | **rien** sur le disque — et **27 sur 29** portent dans `familie` un **segment de leur propre `id`**, **24 sur 29** avec `anker: []` |

**LA CAUSE DE LA CLASSE 1, NOMMÉE À SA LIGNE : `outils/K5/gen.mjs:543`**
`rezept: { ...(rez ? { familie: rez.replace(/^scripts\/v10\/schirm\/proben\//, "") } : {}), anker: [anker] }`
Le générateur de K5 écrit dans `rezept.familie` le **CHEMIN de la recette de la maison** où vit
l'acte métier. Ce n'est pas une erreur de frappe, c'est un **autre métier du même champ** :
`familie` sert à la fois de « quelle famille de gabarits de K9 » (ce que ma garde lit) et de
« où vit la recette de la maison » (ce que K5 écrit). **Les 46 ne sont pas à corriger : le champ
est à trancher**, et c'est pour ça que les 53 noms `be/` sont exacts 858 fois sur 858 (§7.5).
Trois sorties possibles, et le choix n'est pas à moi : un champ à part (`rezept.quelle` /
`rezept.hausrezept`), ou `familie` réservée à mon catalogue, ou la garde qui ignore un nom
**qui a la forme d'un chemin** — cette dernière étant la seule qui ne touche aucune donnée.

**LA CLASSE 2 EST LA SEULE OÙ « CORRIGER LA CITATION » A UN SENS, ET ELLE EST MÉCANIQUE.**
`familie: "mitfahrt-absagen"` sur le geste `2026-12-06|mitarbeiter|mitfahrt-absagen|…` ne cite
rien : c'est le **genre** du geste, déjà porté par son `id`. Il n'y a pas de nom juste à mettre
à la place — **il faut retirer `rezept.familie`**, et la voie de la porte rend alors le gabarit
nommé dans la dernière colonne. 29 lignes de donnée, aucune décision de mécanisme.

### Les 29 de la classe 2 — `rezept.familie` à RETIRER (le nom est le genre du geste)

| jour | source | id du geste | nom écrit dans `familie` | `anker` | porte du geste | gabarit que la porte donne |
|---|---|---|---|---|---|---|
| 2026-12-06 | stoerung | `2026-12-06\|mitarbeiter\|mitfahrt-absagen\|B05-M02#stoerung` | `mitfahrt-absagen` | — | `fahrgemeinschaftenRepository.mitfahrtAbsagen` | `tor-fahrgemeinschaftenRepository-mitfahrtAbsagen` |
| 2026-12-08 | stoerung | `2026-12-08\|lnb\|rechnung-doppelklick\|RE-9003-N1#stoerung` | `rechnung-doppelklick` | — | `rechnungRepository.zeitraumZuordnen` | `tor-rechnungRepository-zeitraumZuordnen` |
| 2026-12-08 | stoerung | `2026-12-08\|lnb\|rechnung-november-reklick\|RE-9003#stoerung` | `rechnung-november-reklick` | — | `rechnungRepository.zeitraumZuordnen` | `tor-rechnungRepository-zeitraumZuordnen` |
| 2026-12-10 | woche3 | `2026-12-10\|gf\|ziel-dezember\|B08#woche3` | `ziel-dezember` | — | `koordinationRepository.zielSpeichern` | `tor-koordinationRepository-zielSpeichern` |
| 2026-12-10 | woche3 | `2026-12-10\|gf\|ziel-dezember\|M16#woche3` | `ziel-dezember` | — | `koordinationRepository.zielSpeichern` | `tor-koordinationRepository-zielSpeichern` |
| 2026-12-10 | woche3 | `2026-12-10\|gf\|ziele-dezember\|2026-12#woche3` | `ziele-dezember` | — | `koordinationRepository.zielSpeichern` | `tor-koordinationRepository-zielSpeichern` |
| 2026-12-10 | woche3 | `2026-12-10\|lohn\|konditionen-setzen\|M16#woche3` | `konditionen-setzen` | — | `lohnRepository.konditionenSetzen` | `rz-lohn-kondition-setzen` |
| 2026-12-10 | woche3 | `2026-12-10\|mitarbeiter\|vorschuss-antrag\|M09#woche3` | `vorschuss-antrag` | — | `sonstigeAntraegeRepository.antragStellen` | `tor-sonstigeAntraegeRepository-antragStellen` |
| 2026-12-10 | woche3 | `2026-12-10\|mitarbeiter\|vorschuss-zweiter\|M09#woche3` | `vorschuss-zweiter` | `mitarbeiter-vorschuss` | `sonstigeAntraegeRepository.antragStellen` | `tor-sonstigeAntraegeRepository-antragStellen` |
| 2026-12-10 | woche3 | `2026-12-10\|projektmanager\|katalog-preis\|IGO-150#woche3` | `katalog-preis` | — | `projekteRepository.katalogSetzen` | `tor-projekteRepository-katalogSetzen` |
| 2026-12-10 | woche3 | `2026-12-10\|projektmanager\|katalog-preis\|IGO-175#woche3` | `katalog-preis` | — | `projekteRepository.katalogSetzen` | `tor-projekteRepository-katalogSetzen` |
| 2026-12-10 | woche3 | `2026-12-10\|projektmanager\|katalog-preis\|IGO-200#woche3` | `katalog-preis` | — | `projekteRepository.katalogSetzen` | `tor-projekteRepository-katalogSetzen` |
| 2026-12-11 | woche3 | `2026-12-11\|einsatzleiter\|bericht\|B03-abschluss#woche3` | `bericht` | — | `koordinationRepository.berichtSpeichern` | `tor-koordinationRepository-berichtSpeichern` |
| 2026-12-11 | woche3 | `2026-12-11\|einsatzleiter\|qm-freigabe-refus\|kontrollbogen#woche3` | `qm-freigabe-refus` | `kontrolle.freigabe` | `qmFreigabeRepository.freigabeZurueckziehen` | `tor-qmFreigabeRepository-freigabeZurueckziehen` |
| 2026-12-11 | woche3 | `2026-12-11\|fahrgemeinschaft\|analyse\|B08-2027-01-04#woche3` | `analyse` | — | `fgVorschlagRepository.speichern` | `tor-fgVorschlagRepository-speichern` |
| 2026-12-11 | woche3 | `2026-12-11\|qm\|qm-freigabe\|B03-abnahme#woche3` | `qm-freigabe` | — | `qmFreigabeRepository.freigabeErteilen` | `tor-qmFreigabeRepository-freigabeErteilen` |
| 2026-12-12 | woche3 | `2026-12-12\|einsatzleiter\|praesenz\|KW01-2027-B08#woche3` | `praesenz` | — | `planungRepository.praesenzSetzen` | `tor-planungRepository-praesenzSetzen` |
| 2026-12-12 | stoerung | `2026-12-12\|mitarbeiter\|panne-melden\|KA-VT2603-M11#stoerung` | `panne-melden` | — | `fuhrparkRepository.panneMelden` | `tor-fuhrparkRepository-panneMelden` |
| 2026-12-14 | woche3 | `2026-12-14\|fahrgemeinschaft\|analyse\|B08-2027-01-05#woche3` | `analyse` | — | `fgVorschlagRepository.speichern` | `tor-fgVorschlagRepository-speichern` |
| 2026-12-14 | woche3 | `2026-12-14\|gf\|aushang\|jahresende#woche3` | `aushang` | — | `anschlaegeRepository.erstellen` | `tor-anschlaegeRepository-erstellen` |
| 2026-12-14 | woche3 | `2026-12-14\|lnb\|sakra-kanal\|B08-KW01-2027#woche3` | `sakra-kanal` | — | `kanalRepository.senden` | `tor-kanalRepository-senden` |
| 2026-12-14 | stoerung | `2026-12-14\|lnb\|zeitraum-refus-wiederholt\|RE-9003#stoerung` | `schlussrechnung-refus-wiederholt` | `lnb-rechnung-abgleich` | `rechnungRepository.zeitraumZuordnen` | `tor-rechnungRepository-zeitraumZuordnen` |
| 2026-12-14 | stoerung | `2026-12-14\|lnb\|zeitraum-refus\|RE-9003#stoerung` | `schlussrechnung-refus` | `lnb-rechnung-abgleich` | `rechnungRepository.zeitraumZuordnen` | `tor-rechnungRepository-zeitraumZuordnen` |
| 2026-12-15 | woche3 | `2026-12-15\|lnb\|sakra-kanal\|B08#woche3` | `sakra-kanal` | — | `kanalRepository.senden` | `tor-kanalRepository-senden` |
| 2026-12-15 | woche3 | `2026-12-15\|lohn\|klaerung-anlegen\|M09-2026-12-14#woche3` | `klaerung-anlegen` | — | `lohnKlaerungRepository.anlegen` | `tor-lohnKlaerungRepository-anlegen` |
| 2026-12-16 | woche3 | `2026-12-16\|fahrgemeinschaft\|analyse\|B08-2027-01-07#woche3` | `analyse` | — | `fgVorschlagRepository.speichern` | `tor-fgVorschlagRepository-speichern` |
| 2026-12-16 | woche3 | `2026-12-16\|lnb\|sakra-kanal\|B08-M09#woche3` | `sakra-kanal` | — | `kanalRepository.senden` | `tor-kanalRepository-senden` |
| 2026-12-16 | woche3 | `2026-12-16\|master\|monat-oeffnen\|2026-10-befund#woche3` | `monat-oeffnen` | `master-mois-reouvrir` | `abschlussRepository.oeffnen` | `rz-abschluss-oeffnen` |
| 2026-12-16 | woche3 | `2026-12-16\|master\|monat-schliessen\|2026-10-befund#woche3` | `monat-schliessen` | — | `abschlussRepository.schliessen` | `rz-abschluss-schliessen` |

### Les 46 de la classe 1 — citations VRAIES, regroupées par nom cité

| nom cité dans `familie` | le fichier qui existe | gestes | gabarit que la porte donnerait |
|---|---|---|---|
| `rz-ma-fahrgemeinschaft` | `scripts/v10/schirm/proben/rz-ma-fahrgemeinschaft.schirm.mjs` | 39 | `tor-fahrgemeinschaftenRepository-empfangBestaetigen` |
| `be/mitarbeiter-3.mjs` | `scripts/v10/schirm/proben/be/mitarbeiter-3.mjs` | 5 | `tor-sonstigeAntraegeRepository-antragStellen` |
| `be/master-4.mjs` | `scripts/v10/schirm/proben/be/master-4.mjs` | 1 | `rz-verwaltung-personalakte-trennen` |
| `rz-lohn-monatsabschluss` | `scripts/v10/schirm/proben/rz-lohn-monatsabschluss.schirm.mjs` | 1 | `rz-abschluss-schliessen` |

**CE QUE JE N'AI PAS FAIT.** Je n'ai touché aucun jour : `woche3` et `stoerung` ne sont pas à
moi, et `outils/K5/gen.mjs` est à K5. Je n'ai écrit aucune famille, levé aucune note, rien joué
contre le staging. Données ligne par ligne (avec le verdict de citation, le `tor`, l'`anker` et
la famille que la porte donnerait) : `RAPPORTS/K9-LES-75-CITATIONS.json`, qui porte son arbre
en tête.

---

# §9 · LA TROISIÈME SORTIE, ÉCRITE — ET UNE CORRECTION SUR MON PROPRE CHIFFRE DES 75

Décision de la coordination du 15.10 au soir : la garde reste, mais elle ne doit plus couper
sur ce que le **même module** déclare ne pas pouvoir être une famille. Écrit dans mon
instrument, avec son témoin contraire. Arbre : tête `l4c-k9`, socle `46ff9699e`.

## 9.1 · D'ABORD LA CORRECTION, PARCE QUE LA COORDINATION A CITÉ CE CHIFFRE

**J'ai écrit « 75 deviendraient jouables ». Le mot était faux ; le chiffre, lui, tient.** Les 75
sont les gestes qui **gagneraient une recette UTILISABLE** si la garde tombait entièrement.
**Ils n'étaient pas comptés fautifs pour autant** : mon juge ne réclame une recette que si
`tor !== null && !schritte` (`pruefen.mjs:175`), donc la plupart des 75 étaient **déjà dans les
jouables**. Mesure : la table du juge ne bouge pas d'une ligne avec ou sans ma correction —
**4 290 jouables, 1 030 « aucune recette », identiques avant et après**. Ce qui change est ce
que le **JOUEUR** peut faire, pas ce que le juge compte. L'arbitrage de la coordination n'est
pas atteint (il l'est même plus nettement : 530 substitutions silencieuses contre **6** gestes
réellement débloqués), mais le mot juste est « gagneraient une recette », jamais « deviendraient
jouables ». Les deux chiffres sont au §9.3.

## 9.2 · CE QUI EST ÉCRIT : UNE SEULE DÉFINITION DU MOT « FAMILLE »

`scripts/v10/lauf4/ecran/rezepte.mjs` — la forme vivait **écrite à la main dans
`pruefeRezept` seulement**, et `rezeptFuerGeste` coupait sur « familie nommée » **sans la
consulter**. Deux fonctions du même fichier lisaient la même chaîne avec deux définitions du
mot. Ce n'est pas une tolérance ajoutée, c'est une **incohérence retirée** :

| | avant | après |
|---|---|---|
| la forme d'un nom de famille | une regex littérale dans `pruefeRezept` | **`FAMILIEN_FORM` + `istFamilienName()`**, exportées, lues par les **trois** fonctions |
| `rezeptFuerGeste`, nom inconnu | `if (familie) return null;` | `if (familie && istFamilienName(familie)) return null;` |
| `rezeptFehlt`, nom en forme de chemin | « la famille « be/x.mjs » n'est pas au catalogue » + « écrire `rezepte/be/x.mjs.json` » (un fichier **illisible par construction**) | « n'a pas la forme d'une famille : lu comme la **CITATION** de la recette de la maison — la recherche est passée par la porte », et la voie de la porte est expliquée |

**LE TÉMOIN CONTRAIRE EST LA MOITIÉ DU TRAVAIL**, et il est dans le banc (`ecran-rezepte.test.js`
⑩, cinq volets) : un nom qui a la **forme** d'une famille et qui n'existe pas **coupe
toujours** (`rz-ma-fahrgemeinschaft`, `famille-qui-nexiste-pas` → `null`), une famille connue
sert toujours **par son nom**, un chemin cité sur un geste **sans porte** ou sur une porte à
**deux** gabarits ne donne rien, et le refus nommé ne réclame plus un fichier impossible.
Sans ce volet, la correction désarmerait la garde que la coordination vient de refuser de
retirer.

## 9.3 · L'EFFET, MESURÉ DES DEUX CÔTÉS (même tête, catalogue à 158, 7 283 gestes)

| | avant | après |
|---|---|---|
| gestes à qui `schritteFuer` donne des pas | 2 291 | **2 463** (+172, **0 perdu**, 0 ligne changée) |
| dont pas **UTILISABLES** (aucune valeur manquante) | 2 147 | **2 184** (+37) |
| dont **non déjà écartés par leur auteur** | — | **6** |
| gestes servis par `rezeptFuerGeste` | 1 232 | 1 496 (+264 : 251 `be/<lot>.mjs`, 13 autre `*.mjs`) |
| **le juge : jouables** | **4 290** | **4 290 — inchangé** |
| **le juge : « aucune recette »** | **1 030** | **1 030 — inchangé** |

**Les 135 qui arrivent avec des valeurs manquantes ne deviennent pas verts** : leur refus passe
de « aucune recette » à « ce gabarit exige des valeurs que le geste ne porte pas », ce qui
**nomme ce qui manque** au lieu de réclamer un fichier. C'est un gain de précision du refus, et
il faut le dire ainsi.

**Les 6 vraiment débloqués**, un par un : `vorschuss-antrag` M01 et M14 (26.11), M04 et M07
(27.11), M12 (30.11) citant `be/mitarbeiter-3.mjs` → `tor-sonstigeAntraegeRepository-antragStellen` ;
`master-personalakte-trennen` (28.11) citant `be/master-4.mjs` → `rz-verwaltung-personalakte-trennen`.

## 9.4 · LE BANC, ET LE ROUGE QUI N'EST PAS LE MIEN

`ecran-rezepte` · `ecran-schritte` · `ecran-befehle` · `ecran-spieler` · `banc-jourjeu` ·
`k16-partage-jouables` : **90 verts, 0 rouge** (EXIT=0 sur les six). `joubar.test.js ④` est
**rouge, et il l'était avant moi** : contre-mesure faite en remisant mes deux fichiers, **même
rouge, mêmes deux clefs (`tage`, `synthese`)** — c'est la péremption de
`JOUBAR-TABELLE.json`, que la page de CET note depuis le 14.10, et l'artefact n'est pas à moi.

## 9.5 · LA DETTE QUE CETTE SORTIE NE PAIE PAS, ÉCRITE DANS LE CODE

Le champ `rezept.familie` porte toujours **deux métiers** : « quelle famille de gabarits »
(ma garde) et « où vit la recette de la maison » (`outils/K5/gen.mjs:543`, qui y écrit le
chemin). La forme du chemin fait office de discriminant **parce que les deux métiers ont par
chance des formes disjointes** : `pruefeRezept` refuse le `/` et le `.`. **Le jour où une
recette de la maison s'appellera sans `/` ni `.mjs`, le discriminant se retrompera.** C'est
écrit dans le commentaire de `FAMILIEN_FORM`, à l'endroit où quelqu'un le lira avant de toucher
la forme, et la séparation durable (`rezept.hausrezept` / `rezept.quelle`) est une décision de
schéma qui ne m'appartient pas.

---

# §10 · LA PÉREMPTION DU THERMOMÈTRE, MESURÉE SANS ÊTRE POSÉE — ET LE TRAIN LA COUVRE DÉJÀ

La coordination a raison de ne pas me laisser régénérer `JOUBAR-TABELLE.json` : dix lots le
citent, et un artefact fabriqué appartient au poseur. **Je l'ai donc régénéré DANS MON BAC À
SABLE** (`joubar.mjs --ziel <hors dépôt> --still`, EXIT=0) et comparé au fichier posé, sans
toucher au dépôt — `git status` vide avant comme après, `docs/` intact.

## 10.1 · CE QUI EST PÉRIMÉ, EXACTEMENT

| | artefact posé (`gemessenAm` 15.10 10:05 UTC) | régénéré au bac (15.10 14:00 UTC) |
|---|---|---|
| `tage` | — | **DIFFÉRENT sur 2 jours / 28** |
| `synthese.spielbar` | **4 288** | **4 290** |
| `synthese.fehlerhaft` | **1 605** | **1 603** |
| `rezepte` | — | **identique** |
| `schemaSonstige` | — | **identique** |

Les deux jours : **2026-11-26** (jouables 417 → 418, fautifs 308 → 307) et **2026-11-30**
(307 → 308, 198 → 197). Total `gesamt` inchangé sur les deux. La péremption vaut donc
**+2 jouables**, et rien d'autre : ni un jour perdu, ni une faute de schéma, ni le catalogue.

## 10.2 · ET CE +2 N'EST PAS LE MIEN — PROUVÉ, PAS AFFIRMÉ

J'ai repris la version d'avant ma correction (`git checkout c760a06f3 -- ecran/rezepte.mjs`),
régénéré au bac, puis restauré (`git checkout HEAD --`, `git status` vide) :

| | jouables | fautifs |
|---|---|---|
| artefact posé (10:05) | 4 288 | 1 605 |
| maintenant, **SANS** ma correction | **4 290** | **1 603** |
| maintenant, **AVEC** ma correction | **4 290** | **1 603** |

**Le +2 est déjà là sans moi** : il vient de ce qui est entré au socle depuis 10:05, pas de la
garde. C'est la deuxième fois ce soir que ma correction mesure zéro sur la table du juge, et
c'est cohérent : elle change ce que le JOUEUR peut faire, pas ce que le juge compte (§9.3).

## 10.3 · LA RÉGÉNÉRATION EST DÉTERMINISTE : LE ROUGE EST UNE COMMANDE, PAS UN DÉFAUT

Deux passages successifs au bac rendent **`tage`, `synthese`, `rezepte` et `schemaSonstige`
identiques** ; seul `gemessenAm` diffère, et le ④ ne le compare pas (il compare ces quatre
clefs-là). Donc `node scripts/v10/lauf4/joubar.mjs` **rend le ④ vert**, et le rouge du banc est
bien une péremption d'artefact, pas une mesure instable.

## 10.4 · ET LE TRAIN LE COUVRE DÉJÀ — LU DANS SON ORDRE, PAS SUPPOSÉ

`.claude/skills/lauf4-train/SKILL.md` : **l'étape 4 de la chaîne lance `joubar.mjs`** et la
liste des artefacts « qu'aucun lot ne doit poser » nomme `JOUBAR-TABELLE.json` ; **l'étape 6**
est le banc, et sa liste explicite ne contient **pas** `joubar.test.js`
(`ecran-schirmnamen`, `kontrollen`, `kontrollen-motif`, `liens`, `ecran-befehle`,
`invarianten-register`, `code-anker-register`, les quatre `leser-anker*`, plus
`gate-sweep.test.js` et « les bancs des lots »).

**Donc l'ordre du train régénère l'artefact AVANT de jouer le banc, et le train ne joue pas ce
banc-là de lui-même.** Le rouge ne peut l'atteindre que par un seul chemin : qu'un lot ait
poussé `joubar.test.js` comme l'un de « ses bancs » **et** que l'étape 4 ait été sautée. La
règle que la coordination veut inscrire (« on ne joue pas un banc dont l'artefact n'a pas été
refait dans le même passage ») est donc **déjà la lettre de l'étape 4** ; ce qui manque, au
plus, est de le dire dans l'étape 6 pour les bancs des lots. Je le nomme, je ne l'écris pas :
le fichier du train n'est pas à moi.


---

# §11 · LA FAMILLE `rolle`/`drole` DE D1 : MON PÉRIMÈTRE NE PEUT PAS L'HÉBERGER, ET C'EST STRUCTUREL

Socle `bc1a2bbbe` fusionné d'abord (cette mesure lit du code d'app). Le défaut que D1 balaie :
un banc qui pose l'acteur dans le champ que `torWache` ne lit pas. La ligne qui fait le faux
vert est `src/lib/torwache.js:69` — **`if (!drole) return null;`**, « hors session : rien à
juger ». Un acteur posé sans `drole` rend donc la garde MUETTE, et la porte paraît innocente
sans avoir été essayée.

## 11.1 · MON CHEMIN D'ÉCRAN : AUCUN ACTEUR CONSTRUIT, DONC AUCUN CHAMP À MANQUER

**`setVerlaufAkteur` n'apparaît pas une seule fois dans `scripts/v10/lauf4/ecran/` (0
occurrence).** Mon joueur ne fabrique pas l'acteur : il **se connecte**, et c'est l'app qui pose
sa session (`src/legacy/App.jsx`). La seule mention d'un `drole` chez moi est
`ecran/konten.mjs:45`, qui s'en sert pour choisir **l'adresse mail du compte** avec lequel
ouvrir la session — jamais pour décrire un acteur. Un geste d'écran ne porte pas son rôle dans
un champ : **il le porte par sa session**, et c'est ce qui le rend immune à cette famille.

## 11.2 · ET L'ESSAI PAR LA BASE NON PLUS : IL N'Y A PAS D'ACTEUR DANS CE CHEMIN

La moitié « base » d'un essai interdit (`eingabe.basis`, `ecran/verbot.mjs`) part en REST ou RPC
avec le **jeton de la session réelle**, lu dans la page (`ecran/spielen.mjs:477-484`, le
`sb-…-auth-token` du `localStorage`). **`torWache` est une garde de client** (52 fichiers de
`src/` l'importent) et n'est pas du tout dans ce chemin : ce que cet essai mesure est le refus du
SERVEUR. Il n'y a donc aucun objet acteur à mal remplir, ni ici ni au §11.1.

**Conséquence utile pour D1 : mes 7 283 gestes sortent de son espace de recherche**, et ce n'est
pas un avis — c'est 0 occurrence d'un côté et un jeton de session de l'autre.

## 11.3 · ET L'INSTRUMENT QUI, LUI, CONSTRUIT L'ACTEUR EST CORRECT — MESURÉ, PAS SUPPOSÉ

`scripts/v10/lauf4/banc/akteure.mjs` (K2) fabrique bien l'acteur de session, et il le fait
**juste** : `{ name, rolle: a.rolle, drole: a.drole }` (ligne 53), avec `rolle: drole` pour un
profil de bureau et `rolle: "mitarbeiter"`/`drole: "mitarbeiter"` pour un homme — mot pour mot
`App.jsx:1314-1316`, que son en-tête cite. **Les deux champs y sont.** Ce n'est pas mon lot, et
je le dis parce qu'une famille de faux verts qu'on ouvre fait regarder tout le monde de travers.

## 11.4 · CE QUE JE NE MESURE PAS, ET POURQUOI JE M'ARRÊTE ICI

`setVerlaufAkteur` est appelé **511 fois** dans `src/` et `scripts/`, dont 136 avec un `drole`
sur la même ligne. **Ce 374 n'est PAS un compte du défaut**, et le publier comme tel serait la
faute d'unité que nous venons de nommer : un appel sans `drole` n'est un faux vert que si
l'essai qui suit **conclut quelque chose d'une porte**. Beaucoup ne concluent rien (journal,
session d'un Mitarbeiter, appel sur plusieurs lignes). Ce jugement, un par un, est celui de
**D1** ; je rends la ligne du défaut, les deux chemins de mon périmètre, et le dénombrement
brut comme borne supérieure, pas comme mesure.

---

# §12 · L'IDENTITÉ À CÔTÉ DE L'ANCRE : CE QUE MON CATALOGUE ATTEND VRAIMENT — ET LES 29, PRÉDITS

Deux questions de la coordination, deux mesures. Socle `bc1a2bbbe`.

## 12.1 · « SI TU AS ÉCRIT AUTRE CHOSE QUE `data-id` QUELQUE PART, DIS-LE-MOI » — OUI, SEPT FOIS, ET C'EST L'APP QUI LES PORTE

Mon instrument **n'attend aucun nom par lui-même** : il joue le sélecteur que le gabarit écrit.
Les seuls noms câblés dans `ecran/` sont `data-anker`, `data-testid` et `id` (résolution
d'ancre, `_hauswahl.mjs`), `data-geste` (alias d'ancre, `seite.mjs:71-76`), et
`data-typ`/`data-status`/`data-zustand` **lus comme un ÉTAT, pas comme une identité**
(`seite.mjs:270`). `data-id` n'apparaît chez moi que dans deux commentaires d'exemple.

Ce qui compte donc, c'est ce que **les 158 gabarits** jouent. Balayés un par un, en séparant
les pas (joués) du reste (`anmerkung`, noté) :

| attribut JOUÉ dans `schritte` | gabarits | fichiers de `src/` qui le portent |
|---|---|---|
| `data-anker` | 66 | 335 |
| `data-testid` | 16 | 80 |
| **`data-id`** | **9** | 39 |
| `data-verwaltung-key` · `data-fuhrpark-key` · `data-koordination-key` · `data-notation-key` | 3 · 2 · 2 · 1 | 1 · 3 · 3 · 1 |
| `data-anummer` · `data-dokument` · `data-baustelle` · `data-entscheidung` · `data-glied` · `data-falte` · `data-artikel` · `data-massnahme` · `data-nk` · `data-geste` | 1 à 2 chacun | 1 à 8 chacun |

**AUCUN ORPHELIN PARMI LES ATTRIBUTS JOUÉS : les 17 noms sont portés par au moins un fichier de
`src/`.** Mes gabarits suivent donc l'app ligne par ligne, et c'est pour ça qu'ils fonctionnent
— mais **9 gabarits seulement jouent `data-id`, et sept noms d'identité AUTRES sont joués parce
que l'app les porte**. La convention « c'est `data-id` » est donc un vœu, pas l'état de l'app.

**ET QUATRE ORPHELINS EXISTENT, MAIS AUCUN N'EST JOUÉ** : `data-posten-key`, `data-key`,
`data-periode`, `data-nr` — zéro fichier de `src/` les porte, et tous les quatre vivent dans un
`anmerkung` comme **DEMANDE D'APP** écrite à la main (« CE QU'IL FAUT, ET C'EST UNE DEMANDE
D'APP : `data-posten-key={p.id}` sur le `<li>` d'`AuditMappe.jsx:138` »). Ce ne sont pas des
sélecteurs morts ; c'est le contraire — des demandes qui attendent. **Mais trois d'entre elles
demandent un nom QUI N'EST PAS `data-id`** : si elles sont honorées telles quelles, elles
ajoutent trois noms de plus à la liste, et le compteur de K16 ne les verra pas.

## 12.2 · CE QUE LE COMPTEUR DE K16 NE VOIT PAS, CHIFFRÉ

`leser-anker-poser.mjs:269` compte une ligne comme K16 quand elle porte `data-anker="…"`
**et** `data-id=`. Balayage de `src/` (`.js`, `.jsx`), définition donnée pour qu'on puisse la
comparer et non la confondre — j'appelle « identité sous un autre nom » un attribut
`data-*` dont le nom finit par `key`, `nr`, `nummer` ou `id` :

| | lignes |
|---|---|
| lignes portant un `data-anker="…"` littéral | **3 073** |
| dont `data-id=` sur la même ligne (**ce que K16 compte**) | **118** |
| dont une identité **sous un autre nom**, sans `data-id` (**manquées**) | **29** |

> **⚠ CES TROIS CHIFFRES SONT PRIS SUR UN JEU DE FICHIERS PLUS LARGE QUE CELUI DE
> L'INSTRUMENT** — ils comptent `src/__tests__/`, que `quellenBaum` exclut. Sur le jeu de
> l'instrument, les mêmes trois valent **2 313 · 110 · 24**. Le §13 refait le compte avec sa
> définition en trois composantes, et réconcilie avec D2.

Les sept noms manqués : `data-ln-management-key` 7 · `data-koordination-key` 7 ·
`data-buero-key` 5 · `data-fuhrpark-key` 5 · `data-material-key` 2 · `data-verwaltung-key` 2 ·
`data-anummer` 1. **Le compte de K16 est donc une borne inférieure de 118 sur 147**, sous ma
définition. Le classement (laquelle de ces lignes a besoin d'une identité lisible) est à K16 et
à D2 ; je rends le chiffre et la définition, pas le verdict.

## 12.3 · LES 29 CITATIONS MORTES, PRÉDITES AVANT QUE K4 POSE

Simulation **en mémoire** (le `rezept.familie` retiré sur chaque geste, les fichiers de jour
jamais touchés), les 29 retrouvés **29/29** par leur `id` :

| | avant | après le retrait |
|---|---|---|
| **le juge : jouables** | **29 / 29** | **29 / 29 — aucun mouvement** |
| gestes à qui `schritteFuer` donne des pas | 25 | **29** (+4) |
| dont pas utilisables (aucune valeur manquante) | — | **29 / 29** |

**L'attente de la coordination est confirmée, et par la mesure : zéro mouvement au juge.** La
raison est précise : **25 des 29 portent DÉJÀ leurs propres pas** (`quelle: "geste"` avant comme
après), donc le retrait ne change rien du tout pour eux — pas même la source de leurs pas.
**Seuls 4 gagnent des pas**, tous par la porte :

| geste | gabarit que la porte donne |
|---|---|
| `2026-12-10\|mitarbeiter\|vorschuss-zweiter\|M09#woche3` | `tor-sonstigeAntraegeRepository-antragStellen` |
| `2026-12-11\|einsatzleiter\|qm-freigabe-refus\|kontrollbogen#woche3` | `tor-qmFreigabeRepository-freigabeZurueckziehen` |
| `2026-12-14\|lnb\|zeitraum-refus\|RE-9003#stoerung` | `tor-rechnungRepository-zeitraumZuordnen` |
| `2026-12-14\|lnb\|zeitraum-refus-wiederholt\|RE-9003#stoerung` | `tor-rechnungRepository-zeitraumZuordnen` |

**Donc le retrait est sûr et son gain est 4, pas 29** — et c'est encore une unité à ne pas
confondre : 29 lignes de donnée à corriger, 4 gestes qui y gagnent une recette, 0 mouvement au
thermomètre. Je remesurerai sur l'arbre réel quand K4 aura posé ; si ma prédiction et la mesure
divergent, c'est que le retrait n'a pas été fait comme simulé, et ça se verra ligne par ligne.

---

# §13 · LE MÊME COMPTE, UNE SEULE DÉFINITION — ET MON 3 073 NE CONTREDIT PAS LE 2 192 DE D2

Demande de la coordination : « le même compte, sur `bc1a2bbbe`, avec UNE définition écrite en
tête — et si les chiffres restent différents, c'est la définition qui diffère et il faudra la
nommer, pas le monde. » **Les chiffres ne diffèrent plus une fois les trois composantes dites,
et ce n'était ni le monde ni le prédicat : c'était l'ARBRE et le JEU DE FICHIERS.**

## 13.1 · LA DÉFINITION, EN TÊTE, EN TROIS COMPOSANTES

Un compte d'ancres n'est utilisable que si les trois sont écrites :

1. **L'ARBRE** — ici `bc1a2bbbe` (15.10 15:59). Mon `src/` n'en diffère que par quatre fichiers
   de `src/__tests__/lauf4/` (mes bancs), que la composante 2 exclut : **mon compte est donc
   celui du socle, à l'identique.**
2. **LE JEU DE FICHIERS** — `quellenBaum()` (`leser-anker-poser.mjs:107`) : les `.js`/`.jsx` de
   `src/`, **`__tests__/` et `node_modules/` EXCLUS** → **810 fichiers**. (Mon balayage de 02h00
   prenait tout `src/` : **3 141 fichiers**. C'est là qu'était l'essentiel de l'écart.)
3. **LE PRÉDICAT** — trois, distincts et nommés :
   · `literal` : la ligne contient **`data-anker="`** (c'est ce que compte `formMessung`) ;
   · `k16` : la même ligne porte **en plus `data-id=`** ;
   · `autre nom` (le mien) : la même ligne porte une identité sous un autre nom, c'est-à-dire un
     `data-*` dont le nom finit par **`key`, `nr`, `nummer` ou `id`**, et **pas** de `data-id=`.

## 13.2 · LE COMPTE, SUR `bc1a2bbbe`, DANS LE JEU DE L'INSTRUMENT

| | valeur |
|---|---|
| fichiers lus | **810** |
| `literal` | **2 313** |
| `k16` (ce que compte `leser-anker-poser.mjs:269`) | **110** |
| identité **sous un autre nom** (manquée par le compteur) | **24** |
| `gebackenAnker` (ancre cuite, le défaut que l'instrument compte à part) | **199** |

**Donc le 110 de K16 est une borne inférieure de 134** sur ce jeu — et non « 118 de 147 » comme
je l'ai écrit au §12 : ces trois-là comptaient `__tests__`. **Je corrige mon propre chiffre
avant qu'il voyage**, et la correction est de la même famille que celle de D2 : un prédicat juste
sur un périmètre non dit.

## 13.3 · LA RÉCONCILIATION AVEC D2, FAITE DANS LES DEUX SENS

**J'ai fait tourner l'instrument de D2 (`formMessung`) sur MON arbre, et mon prédicat sur SON
jeu de fichiers.** Les deux se recouvrent exactement :

| sur `bc1a2bbbe` | mon prédicat | `formMessung` (D2) |
|---|---|---|
| jeu de l'instrument (810 fichiers) | literal **2 313** · k16 **110** | literal **2 313** · k16 **110** |
| tout `src/` (3 141 fichiers) | literal **3 073** · k16 **118** | literal **3 077** · k16 **118** |

**Les prédicats sont IDENTIQUES**, à **quatre lignes près** sur le jeu large : `formMessung`
compte la seule présence de la sous-chaîne `data-anker="`, là où j'exigeais le guillemet de
fermeture **sur la même ligne** — quatre lignes de `src/` ouvrent l'attribut et le ferment à la
ligne suivante. **C'est le troisième cas de « deux prédicats voisins » de la soirée, et il vaut
4, pas 881.**

**ET L'ÉCART RESTANT EST L'ARBRE, MESURÉ ET NON DÉDUIT.** Le compteur, passé sur les têtes :

| arbre | literal | k16 |
|---|---|---|
| `de53839ce` (14.10 12:06) | 2 090 | 35 |
| **`origin/l4c-d2` (`8443aa488`)** | **2 192** | **48** |
| `b450252e0` · `c81e37c9b` · `8d25a78a9` · `46ff9699e` · **`bc1a2bbbe`** | 2 313 | 110 |

**Le 2 192 / 48 de D2 se reproduit EXACTEMENT sur sa branche**, dont la base commune avec le
socle est `12d5b06e7` (15.10 05:35) — dix heures et plusieurs trains en arrière. **Donc D2 n'a
pas tort et je n'ai pas raison : nous avons mesuré deux arbres.** Les 121 lignes et les 62
`data-id` d'écart sont des poses faites dans la journée, pas une divergence de méthode. Et la
règle du poseur tient telle quelle : **deux mesures sur deux têtes ne se réconcilient pas, elles
se refont** — ici, refaite, elle rend le même nombre des deux côtés.

## 13.4 · ET LES QUATRE DEMANDES D'APP, POUR CET

La coordination tranche : les quatre demandes se réécrivent en `data-id`, et le sélecteur du
gabarit suit **dans le même passage**. Les quatre, nommés pour que personne ne les cherche —
**je signale, je ne réécris pas** (le catalogue est à CET) :

| gabarit | champ | ce qu'il demande aujourd'hui |
|---|---|---|
| `tor-auditMappeRepository-gleisSetzen.json` | `anmerkung` | `data-posten-key={p.id}` sur le `<li>` d'`AuditMappe.jsx:138` |
| `tor-lohnkostenRepository-hinterlegen.json` | `anmerkung` | `data-periode={periodenKey(anker, periode)}` sur le `<b class="tnum">` (:216) |
| `tor-statistikRepository-rechnungZeitraumZuruecksetzen.json` | `anmerkung` | une identité sur le `<tr>` nu (:813 rend `r.nr` en clair), nommée `data-nr` |
| `tor-lnManagementRepository-neuZuordnen.json` | `anmerkung` | une clé DOM sur `.ln-card` (`LnManagementView.jsx:490-570`), nommée `data-key` |

Aucun des quatre n'est **joué** : ce sont des notes, et leur sélecteur n'existe pas encore —
d'où « une ancre et son sélecteur naissent ensemble ».
