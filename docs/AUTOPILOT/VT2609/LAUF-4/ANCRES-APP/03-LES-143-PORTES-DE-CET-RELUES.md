# LAUF 4 · ANC1 — LES 143 PORTES « ANCRE À POSER » DE CET, RELUES SUR L'ARBRE DU JOUR

**MODÈLE : claude-opus-5.** Mesuré le 15.10.2026, `TZ=Europe/Berlin`, sur `l4c-anc1`
après le train des 20 ancres. Table source : `REPARTITION-DES-TROIS.md` de `l4c-cet`
(`79d48db43`). **Rien dans ce document n'est estimé : chaque ligne sort de
`ankerPruefen()` exécuté sur `src/` d'aujourd'hui.** Les outils sont donnés en fin de page
et se rejouent.

## 1. LE CHIFFRE : 28 DES 143 PORTES N'ONT RIEN À POSER

La consigne de la coordinatrice était explicite — « ANCRE À POSER veut dire PAS D'ANCRE À
CE NOM : LIS LA SOURCE AVANT DE CONCLURE, jamais INJOUABLE », et elle disait que le piège
l'avait eue **deux fois** dans la journée.

**Il l'avait eue 28 fois.**

| les 143 lignes « ancre à poser », relues sur l'arbre du jour | portes | fautes |
|---|---:|---:|
| **l'ancre nommée EXISTE déjà** — rien à poser | **28** | **92** |
| elle est vraiment absente | 115 | 345 |

Les 28 vivent dans `NkRegister.jsx` (4), `LeitstandBelege.jsx` (4),
`VerwaltungBereich.jsx` (3), `MaChatSchichten.jsx` (5 portes pour une seule ancre),
`LeitstandRueckzahlungen.jsx`, `LnManagementView.jsx`, `App.jsx` (2) — et **10 sont les
miennes, posées le jour même** (`chefin-bericht-wiederherstellen` 6 f,
`teamleiter-ziel-pruefung` 5 f, `teamleiter-aufgabe-kommentare` 4 f,
`teamleiter-aufgabe-organisation` 3 f, `chefin-organisation-zuruecknehmen` 3 f,
`teamleiter-ziel-loeschen` 3 f, `chefin-bericht-archivieren` 3 f,
`teamleiter-aufgabe-loeschen` 2 f). **Un relevé vieux d'un train suffit à inventer 92
fautes qui n'existent plus.**

## 2. LES 115 VRAIMENT ABSENTES : AUCUNE N'EST DANS MES FICHIERS

| les 115, par fichier de pose nommé par une table de lecteur | portes | fautes |
|---|---:|---:|
| dans **mes** fichiers | **0** | **0** |
| dans le fichier d'un autre lot | 51 | 147 |
| **aucune table ne nomme de fichier** | **64** | **198** |

Les 64 sans fichier sont le vrai trou : **personne ne sait où les poser**, et le commentaire
de la maison le dit déjà (`kontrollen.mjs:468`, à propos du champ `torOrt`) — « sans ce
champ, qui doit la chercher paie la même recherche à chaque fois ». **Je l'ai payée une
fois pour tout le monde**, en localisant chaque porte par l'appel de sa méthode dans les
`.jsx` :

| les 64 | portes | fautes |
|---|---:|---:|
| site de rendu **trouvé** | 62 | 189 |
| aucun appel `.méthode(` dans un `.jsx` | 2 | 9 |

Les deux introuvables, à lire à la main : `projekteRepository.nachtragStatus`
(`pm-nachtrag-circuit`, 5 f) et `lnRepository.entfernen` (`mitarbeiter-ln`, 4 f).

## 3. CE QUE LA RELECTURE A TROUVÉ CHEZ MOI : 18 PORTES QUE PERSONNE NE SITUAIT

En croisant les sites trouvés avec mes fichiers : **18 portes / 58 fautes** tombent chez
moi sans qu'aucune table ne l'ait dit. Et là, la lecture de la source renverse le verdict
de la table **douze fois sur dix-huit** :

### ⚠ DOUZE PORTES SONT DÉJÀ ANCRÉES — SOUS UN AUTRE NOM QUE CELUI DE LEUR CARTE

Ce n'est **pas** « ancre à poser ». C'est **une carte de contrôle qui nomme un nom que
l'app n'emploie pas**, alors que le geste porte une prise parfaitement bonne :

| porte | l'ancre que la carte NOMME | ce que l'app porte VRAIMENT sur cet élément |
|---|---|---|
| `materialRepository.rueckgabeNeuEntscheiden` | `material-rueckgabe-decision-changer` | `material.material.rueckgabe-neu-entscheiden` (l.1138) |
| `materialRepository.bewegungLoeschen` | `material-journal-supprimer-ligne` | `material.material.bewegung-loeschen` (l.1506) |
| `materialRepository.bewegungenLeeren` | `material-journal-supprimer-ligne` | `chefin-material-admin` (l.1202) |
| `materialRepository.fehlschlagVerbuchen` | `material-nicht-angekommen` | `material.material.fehlschlag-verbuchen` (l.1335) |
| `materialRepository.fehlschlagAufheben` | `material-fehlschlag-aufheben` | `material.material.fehlschlag-aufheben` (l.1399) |
| `materialRepository.bewegungMengeKorrigieren` | `material-menge-korrigieren` | `material.material.bewegung-menge-korrigieren` (l.1484) |
| `materialRepository.stornoAufheben` | `material-storno-aufheben` | `material.material.storno-aufheben` (l.1487) |
| `koordinationRepository.berichtLoeschen` | `chefin-bericht-loeschen` | `koordination.koordination.bericht-loeschen` (GfCockpit l.934) |
| `dateienRepository.fotoHinzufuegen` | `einsatzleiter-postfach-foto` | `bau-postfach.foto-datei` (l.528) |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | `lnb-tankbeleg` | `kraftstoff-postfach-datei` (l.511, posée ce jour) |
| `sonstigeAntraegeRepository.abzugStornieren` | `lohn-abzuege-vorschuss-storno` | `lohn-abzuege.storno-bestaetigen` (l.580) |
| `koordinationRepository.todoOrganisation` | `einsatzleiter-todos-meine-aufgaben` | `todo.koordination.todo-organisation` (TodoEcke l.591) |

**ET DEUX DE CES CARTES SE TROMPENT DEUX FOIS** : `bewegungLoeschen` (supprimer UNE ligne)
et `bewegungenLeeren` (réinitialiser TOUT le dashboard) sont **deux gestes différents** et
leurs cartes nomment **la même ancre**, `material-journal-supprimer-ligne` — qui ne
correspond ni à l'une ni à l'autre. Un gabarit écrit sur ce nom raterait les deux, et
celui de `bewegungenLeeren` **cliquerait la suppression d'une ligne en croyant vider le
journal**.

**Ces douze ne se réparent pas dans l'app : elles se réparent dans le champ `anker` des
cartes (`scripts/v10/lauf4/kontrollen.mjs`), qui est le fichier de K7.** Je ne l'écris pas.
Coût estimé : douze valeurs de champ, contre douze ancres inutiles dans `src/` qui
auraient doublé le vocabulaire sans rendre un seul geste plus jouable.

### QUATRE SONT DE VRAIES POSES, ET JE LES AI FAITES

| porte | élément, vraiment nu | ancre posée (le nom de sa carte) |
|---|---|---|
| `lnManagementRepository.dateiLoeschen` | `🗑 LN entfernen`, BaustellenPostfach l.1175 | `lnb-datei-loeschen` |
| `rechnungRepository.aufheben` | `🗑 Rechnungs-Zuordnung entfernen`, l.1242 | `lnb-rechnung-manuel-zeitraum-anr` |
| `sonstigeAntraegeRepository.vorschussAbziehen` | les **deux** boutons `✂ am 15. abgezogen` (l.514 pleine, l.536 partielle) | `lohn-abzuege-vorschuss` + `data-wert="voll"` / `"teil"` |
| `materialRepository.ausgabeStornieren` | le `↩ Storno` **du Journal**, l.1421 — le jumeau de l'Übersicht (l.1011) est ancré, celui-ci non, et la carte dit « Übersicht **/ Journal** » | `material-storno-position` |

**Dérive zéro** : `BaustellenPostfach.jsx` 1480→1480, `LohnabzuegeTab.jsx` 628→628,
`MaterialVerfolgung.jsx` 1616→1616. **3 229/3 229 verts**, `npm run build` passe.

Les deux restantes (`tankbelegAufheben`, `tankbelegDateiLoeschen`, `lnb-tankbeleg`) partagent
leur nom avec `tankbelegMehrfachZuordnen`, déjà ancré : **une seule ancre pour trois portes**,
donc rien de plus à poser — c'est la carte qui doit distinguer les trois gestes.

## 4. UNE FAUTE D'INSTRUMENT, À MOI, ET CE QU'ELLE APPREND

Mon premier crible automatique a rendu **« NU » pour onze portes qui étaient ancrées**. Son
défaut : il remontait de l'appel `.méthode(` à la balise JSX la plus proche, alors que dans
cette maison l'appel vit presque toujours dans un **handler local** (`const journalLoeschen
= async () => { … mat.bewegungLoeschen(…) }`) et le bouton ne nomme que le handler. Le
crible rendait `balise l.null` et je l'ai lu comme « nu ».

**Le crible juste fait deux pas** : ① de l'appel, remonter à la déclaration `const X =` qui
l'enferme ; ② chercher les balises dont `onClick`/`onChange` nomme `X`. C'est
`_outils/porte-deja-ancree.mjs`. **Un crible qui confond « je n'ai pas trouvé » avec « il
n'y a rien » fabrique exactement les fausses accusations que ce lot passe sa journée à
démonter** — y compris quand c'est moi qui l'écris.

## 5. LA REMISE : OÙ VIVENT LES 44 PORTES DES AUTRES LOTS

44 portes / 131 fautes, réparties sur 31 fichiers, chacune avec le nom que sa carte cite.
**Nul besoin de refaire la recherche** — la table est ci-dessous.

### `src/legacy/App.jsx` — 7 porte(s), 22 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `verwaltungRepository.mitarbeiterEntfernt` | 5 | `verwaltung-stamm-mitarbeiter-entfernen` | `stamm` |
| `lnManagementRepository.tankbelegZuordnen` | 4 | `lnb-tankbeleg` | `ln` |
| `chatRepository.bloeckeVerschieben` | 4 | `einsatzleiter-plan-kasten-dupliquer` | `plan` |
| `bestaetigungRepository.bloeckeVerschieben` | 4 | `einsatzleiter-plan-kasten-dupliquer` | `plan` |
| `unterkunftZahlungRepository.erfassen` | 2 | `unterkunft-zahlung-erfassen-legacy` | `unterkunft` |
| `kraftstoffRepository.ablehnen` | 2 | `kraftstoff-ablehnen` | `fuel` |
| `kraftstoffRepository.annehmen` | 1 | `kraftstoff-annehmen` | `fuel` |

### `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx` — 7 porte(s), 21 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `fahrgemeinschaftenRepository.durchgefuehrtSetzen` | 4 | `fg-durchgefuehrt` | `fahrgemeinschaft` |
| `unterkunftRepository.aendern` | 4 | `unterkunft-aendern` | `unterkunft` |
| `fahrgemeinschaftenRepository.statusSetzen` | 4 | `fg-problem-melden-vorschlaege` | `fahrgemeinschaft` |
| `dateienRepository.statusSetzen` | 4 | `verwaltung-datencenter-pruefen` | `datencenter` |
| `fahrgemeinschaftenRepository.aendern` | 3 | `fg-treffpunkt-aendern` | `fahrgemeinschaft` |
| `fahrgemeinschaftenRepository.bestaetigungAufheben` | 1 | `fg-bestaetigung-aufheben` | `fahrgemeinschaft` |
| `fahrgemeinschaftenRepository.ablehnungAufheben` | 1 | `fg-ablehnung-aufheben` | `fahrgemeinschaft` |

### `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` — 6 porte(s), 16 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `unterkunftRepository.aendern` | 4 | `unterkunft-aendern` | `unterkunft` |
| `unterkunftRepository.anlegen` | 3 | `unterkunft-anlegen` | `unterkunft` |
| `unterkunftRepository.loeschen` | 3 | `unterkunft-loeschen` | `unterkunft` |
| `fahrgemeinschaftenRepository.aendern` | 3 | `fg-treffpunkt-aendern` | `fahrgemeinschaft` |
| `bueroRepository.loeschen` | 2 | `lohn-buero-corbeille` | `lohnauto` |
| `bueroRepository.wiederherstellen` | 1 | `lohn-buero-corbeille` | `lohnauto` |

### `src/modules/anschlaege/components/SchwarzesBrett.jsx` — 5 porte(s), 16 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `unterkunftRepository.aendern` | 4 | `unterkunft-aendern` | `unterkunft` |
| `kraftstoffRepository.erinnern` | 4 | `kraftstoff-erinnern` | `fuel` |
| `unterkunftRepository.loeschen` | 3 | `unterkunft-loeschen` | `unterkunft` |
| `fahrgemeinschaftenRepository.aendern` | 3 | `fg-treffpunkt-aendern` | `fahrgemeinschaft` |
| `bueroRepository.loeschen` | 2 | `lohn-buero-corbeille` | `lohnauto` |

### `src/modules/ln/components/LnManagementView.jsx` — 5 porte(s), 16 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `lnManagementRepository.tankbelegZuordnungVerwerfen` | 4 | `lnb-tankbeleg` | `ln` |
| `lnManagementRepository.tankbelegZuordnen` | 4 | `lnb-tankbeleg` | `ln` |
| `lnManagementRepository.akzeptieren` | 3 | `lnb-akzeptieren` | `ln` |
| `lnManagementRepository.tankbelegZuordnungFreigeben` | 3 | `lnb-tankbeleg` | `ln` |
| `kraftstoffRepository.ablehnen` | 2 | `kraftstoff-ablehnen` | `fuel` |

### `src/modules/ln/components/LnPostfach.jsx` — 4 porte(s), 13 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `lnPostfachRepository.prioritaetSetzen` | 4 | `lnp-r8` | `ln` |
| `lnManagementRepository.akzeptieren` | 3 | `lnb-akzeptieren` | `ln` |
| `lnPostfachRepository.kwSchliessen` | 3 | `lnp-r5` | `ln` |
| `kettenRepository.freigeben` | 3 | `kette.schritt-bestaetigung_anfordern` | `plan` |

### `src/modules/einsatzsteuerung/components/SaatPanel.jsx` — 4 porte(s), 11 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `unterkunftRepository.anlegen` | 3 | `unterkunft-anlegen` | `unterkunft` |
| `unterkunftRepository.belegen` | 3 | `unterkunft-einquartieren` | `unterkunft` |
| `unterkunftRepository.loeschen` | 3 | `unterkunft-loeschen` | `unterkunft` |
| `bueroRepository.loeschen` | 2 | `lohn-buero-corbeille` | `lohnauto` |

### `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` — 3 porte(s), 10 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `unterkunftRepository.aendern` | 4 | `unterkunft-aendern` | `unterkunft` |
| `unterkunftRepository.anlegen` | 3 | `unterkunft-anlegen` | `unterkunft` |
| `fahrgemeinschaftenRepository.aendern` | 3 | `fg-treffpunkt-aendern` | `fahrgemeinschaft` |

### `src/modules/fuhrpark/components/FuhrparkBereich.jsx` — 3 porte(s), 8 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `unterkunftRepository.loeschen` | 3 | `unterkunft-loeschen` | `unterkunft` |
| `fuhrparkRepository.protokollWiderrufen` | 3 | `fuhrpark-protokoll-widerrufen` | `fzprotokoll` |
| `bueroRepository.loeschen` | 2 | `lohn-buero-corbeille` | `lohnauto` |

### `src/modules/ketten/components/ErsatzKetteHost.jsx` — 3 porte(s), 8 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kettenRepository.freigeben` | 3 | `kette.schritt-bestaetigung_anfordern` | `plan` |
| `kettenRepository.schrittZurueckziehen` | 3 | `kette.schritt-bestaetigung_anfordern` | `plan` |
| `kettenRepository.schrittAusfuehren` | 2 | `kette.schritt-bestaetigung_anfordern` | `plan` |

### `src/modules/unterkunft/components/UnterkunftHaeuser.jsx` — 3 porte(s), 7 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kettenRepository.freigeben` | 3 | `kette.schritt-bestaetigung_anfordern` | `plan` |
| `unterkunftRepository.zahlungErfassen` | 2 | `unterkunft-zahlung-erfassen-legacy` | `unterkunft` |
| `unterkunftZahlungRepository.erfassen` | 2 | `unterkunft-zahlung-erfassen-legacy` | `unterkunft` |

### `src/modules/lohn/components/BueroTab.jsx` — 3 porte(s), 7 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `bueroRepository.bearbeiten` | 3 | `lohn-buero-bearbeiten` | `lohnauto` |
| `bueroRepository.pruefungAufheben` | 3 | `lohn-buero-pruefung-aufheben` | `lohnauto` |
| `bueroRepository.wiederherstellen` | 1 | `lohn-buero-corbeille` | `lohnauto` |

### `src/modules/kraftstoff/components/KraftstoffAnfrage.jsx` — 3 porte(s), 7 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kraftstoffRepository.tuevAbweisen` | 3 | `mitarbeiter-kraftstoff-anfrage` | `ma` |
| `lnRepository.einreichen` | 2 | `mitarbeiter-ln` | `ma` |
| `kraftstoffRepository.einreichen` | 2 | `mitarbeiter-kraftstoff-anfrage` | `ma` |

### `src/modules/verwaltung/components/VerwaltungBereich.jsx` — 2 porte(s), 7 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `verwaltungRepository.dokumentTypPflichtUmschalten` | 4 | `verwaltung-dokumenttyp-pflicht` | `dokumente` |
| `verwaltungRepository.dokumentSpeichern` | 3 | `verwaltung-dokument-hinzufuegen` | `dokumente` |

### `src/modules/statistik/components/WirtschaftCockpit.jsx` — 2 porte(s), 7 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kontrolleRepository.setzen` | 4 | `teamleiter-praesenz-kontrolle` | `durchfuehrung` |
| `entscheidungRepository.korrigieren` | 3 | `statistiker-entscheidung-korrigieren` | `rentab` |

### `src/modules/projekte/components/MachbarkeitPanel.jsx` — 2 porte(s), 6 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `projekteRepository.varianteVerwerfen` | 4 | `machbarkeit.verwerfen-0` | `projekte` |
| `projekteRepository.varianteAnnehmen` | 2 | `machbarkeit.annehmen-0` | `projekte` |

### `src/modules/phasec/PhaseCSchirme.jsx` — 2 porte(s), 6 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `entscheidungRepository.korrigieren` | 3 | `statistiker-entscheidung-korrigieren` | `rentab` |
| `kettenRepository.freigeben` | 3 | `kette.schritt-bestaetigung_anfordern` | `plan` |

### `src/modules/unterkunft/components/UnterkunftVertraege.jsx` — 2 porte(s), 5 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `entscheidungRepository.korrigieren` | 3 | `statistiker-entscheidung-korrigieren` | `rentab` |
| `unterkunftZahlungRepository.erfassen` | 2 | `unterkunft-zahlung-erfassen-legacy` | `unterkunft` |

### `src/modules/audit/components/AuditMappe.jsx` — 2 porte(s), 4 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `unterkunftRepository.anlegen` | 3 | `unterkunft-anlegen` | `unterkunft` |
| `bueroRepository.wiederherstellen` | 1 | `lohn-buero-corbeille` | `lohnauto` |

### `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` — 1 porte(s), 4 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kraftstoffRepository.erinnern` | 4 | `kraftstoff-erinnern` | `fuel` |

### `src/modules/kraftstoff/components/LeitstandBelege.jsx` — 1 porte(s), 4 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kraftstoffRepository.erinnern` | 4 | `kraftstoff-erinnern` | `fuel` |

### `src/modules/projekte/components/ProjekteBereich.jsx` — 1 porte(s), 4 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `projekteRepository.nachtragErfassen` | 4 | `pm-nachtrag-candidat` | `projekte` |

### `src/modules/einsatzsteuerung/components/DistanzKorrektur.jsx` — 1 porte(s), 4 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kontrolleRepository.setzen` | 4 | `teamleiter-praesenz-kontrolle` | `durchfuehrung` |

### `src/modules/fahrgemeinschaft/components/FgStatistik.jsx` — 1 porte(s), 4 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kontrolleRepository.setzen` | 4 | `teamleiter-praesenz-kontrolle` | `durchfuehrung` |

### `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx` — 1 porte(s), 4 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `kontrolleRepository.setzen` | 4 | `teamleiter-praesenz-kontrolle` | `durchfuehrung` |

### `src/modules/antraege/components/SonstigeAntraegeBereich.jsx` — 1 porte(s), 3 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `sonstigeAntraegeRepository.antragBearbeiten` | 3 | `chefin-vorschuss` | `antr` |

### `src/modules/chat/components/MaChatSchichten.jsx` — 1 porte(s), 3 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `bueroRepository.bearbeiten` | 3 | `lohn-buero-bearbeiten` | `lohnauto` |

### `src/modules/zeitbefund/components/Zeiterfassung.jsx` — 1 porte(s), 3 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `entscheidungRepository.korrigieren` | 3 | `statistiker-entscheidung-korrigieren` | `rentab` |

### `src/modules/audit/components/MaAbweichungMelden.jsx` — 1 porte(s), 2 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `unterkunftZahlungRepository.erfassen` | 2 | `unterkunft-zahlung-erfassen-legacy` | `unterkunft` |

### `src/modules/statistik/components/Wirtschaft.jsx` — 1 porte(s), 2 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `befundRepository.befundAnlegen` | 2 | `wi-r2` | `defizit` |

### `src/modules/datencenter/components/DatencenterView.jsx` — 1 porte(s), 1 faute(s) au compte de CET

| porte | fautes | ancre nommée par la carte | vue |
|---|---:|---|---|
| `bueroRepository.wiederherstellen` | 1 | `lohn-buero-corbeille` | `lohnauto` |

### Les 2 que même l’appel de la méthode ne situe pas

| porte | fautes | ancre nommée |
|---|---:|---|
| `lnRepository.entfernen` | 4 | `mitarbeiter-ln` |
| `projekteRepository.nachtragStatus` | 5 | `pm-nachtrag-circuit` |

---

## 6. CE QUE L'OUTIL NE SAIT PAS, ET IL LE DIT AU LIEU DE LE COMBLER

`_outils/porte-deja-ancree.mjs` lit la balise **en texte**, en accumulant les lignes
jusqu'au premier `>`. Or **une flèche de fonction porte un `>`** : `onClick={async()=>{`
ferme la lecture avant le corps. Donc une porte dont l'appel vit dans un `onClick`
**multiligne en ligne** rend **« AUCUNE BALISE »** et non « NU ».

Mesuré sur un cas réel : `materialRepository.ausgabeStornieren` — balise l.1421, appel
l.1471, et l'outil ne les relie pas. **C'est voulu** : « aucune balise » veut dire
**VA LIRE**, jamais « rien à poser » ni « à poser ». Les trois verdicts de l'outil sont
donc `DEJA ANCREE`, `A POSER`, et deux aveux — `AUCUNE BALISE` et `AUCUN SITE`. Le jour où
ce cas se compte, il faudra un analyseur JSX et non un balayage de texte ; ce jour-là le
dire coûtera moins cher que de l'avoir deviné.

## 7. LES OUTILS, ET COMMENT LES REJOUER

```
# une porte, ou plusieurs : deja ancree, a poser, ou « va lire »
TZ=Europe/Berlin node docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-APP/_outils/porte-deja-ancree.mjs \
    materialRepository.bewegungLoeschen koordinationRepository.berichtLoeschen

# une porte dans un fichier precis
TZ=Europe/Berlin node docs/.../porte-deja-ancree.mjs --fichier \
    src/modules/material/components/MaterialVerfolgung.jsx ausgabeStornieren
```

Il ne lit que `src/`, n'écrit rien, et rend ses propres conclusions.
