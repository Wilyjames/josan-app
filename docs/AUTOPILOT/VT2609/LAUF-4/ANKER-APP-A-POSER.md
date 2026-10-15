# LAUF 4 · LES ANCRES D’APP À POSER — LES TROIS LOTS, GROUPÉES PAR FICHIER SOURCE

**Ce fichier est une EXTRACTION, pas une source.** Il est engendré depuis les trois tables
vérifiées par `node scripts/v10/lauf4/leser-anker-poser.mjs`. Il remplace
`ANKER-APP-A-POSER-K7.md`, qui ne couvrait qu’un lot sur trois.

| table | tête de la mesure | noms | citations |
|---|---|---|---|
| `ANKER-LECTEUR-K7` (woche3 + stoerung) | `30855b13d` | 88 | 416 |
| `ANKER-LECTEUR-KONTROLLE` (kontrolle) | `30855b13d` | 264 | 3 263 |
| `ANKER-LECTEUR-V3` (v3) | `30855b13d` | 602 | 3 472 |

Verdict : `node scripts/v10/lauf4/leser-anker.mjs --pruefen` (puis `--lots kontrolle`, `--lots v3`),
**au code de sortie nu**.

**C’est une LISTE DE PROPOSITIONS À SIGNER.** Rien n’est posé : ni dans `src/`, ni dans le
Drehbuch, ni dans `kontrollen.mjs`.

## La forme d’une ancre neuve (schéma K16)

`data-anker` reste **STABLE**, et l’identité voyage **À CÔTÉ** :

```jsx
<li data-anker="antrag" data-id={a.id}>      {/* oui */}
<li data-anker={"antrag." + a.id}>           {/* non */}
```

Une ancre cuite change de valeur à chaque donnée : aucun lecteur ne peut l’écrire d’avance, et
le relevé ne peut en nommer que le préfixe. L’identité dans un attribut voisin se vise avec
l’ancre (`[data-anker="antrag"][data-id="…"]`), ce que `selektorVon` accepte déjà.

**L’existant gagne là où il est, il ne s’étend pas.** Mesuré sur `src/` hors bancs, à la tête ci-dessus :

| forme | lignes |
|---|---|
| `data-anker="…"` littéral | 2 152 |
| dont au schéma K16 (`data-id` à côté) | 33 |
| `data-anker={… + …}` **cuite** | 199 |
| `data-testid={… + …}` **cuite** | 51 |

La forme cuite existe donc déjà — `SonstigeAntraegeBereich.jsx:164` en est l’exemple cité par la
coordination. Elle n’est pas à défaire dans cette fenêtre ; elle n’est pas non plus à recopier
dans une pose neuve.

## Le compte

| | |
|---|---|
| lignes dans les trois tables | 954 |
| noms distincts | 728 |
| dont cités dans plus d’un lot | 194 |
| **ancres d’app à poser** | **378 noms, 4 726 citations** |
| dont sur un écran que le Drehbuch ne déclare pas sans écran | **4 484** |
| sur | 53 fichiers, **108 endroits** |

Un nom cité dans deux lots est **une seule pose**. Les 378 noms à poser ne font que
**108 endroits** : c’est le volume réel de la fenêtre, pas le nombre de lignes.

## `hoch474-*` n’est pas une ancre : c’est l’id d’une recette (69 nom(s) dans ce tas)

Mesuré (CET, 15.10) : **3** occurrences dans `src/` hors bancs, **les trois en commentaire**
(deux écrivent le mot « recette ») ; **77** fois comme `"id"` dans `src/diagnose/*.json` ;
**zéro** `data-anker=`/`data-testid=`. C’est l’ID d’une **recette** de l’écran P5
(`scripts/v10/register-schirme-p5.mjs`), pas un attribut du DOM — ne le cherchez pas comme tel.
Chaque nom `hoch474-*` de ce document **partage déjà** la pose de l’écran qu’il vise (sa ligne
dans ① ou ② ci-dessous le dit), jamais une pose à lui tout seul.

## À trancher d’abord : 2 nom(s) à **deux verdicts**

Le même nom est jugé différemment selon le lot où il est lu. Ce n’est pas une faute de table :
c’est que la question se pose **par citation** et non par nom. Rien n’est tranché ici.

| nom | verdicts |
|---|---|
| `material-mitarbeiter-entfernt` | KONTROLLE : **ohne-schirm** (8 cit.) · V3 : **ancre-a-poser** (2 cit.) |
| `master-personalakte-trennen` | KONTROLLE : **ohne-schirm** (7 cit.) · V3 : **ancre-a-poser** (1 cit.) |

## Les noms que l’app fixait et ne rendait pas : POSÉS

Il n’en reste aucun. Les dix que `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:876-888`) et
`REF_TABELLEN` (`src/modules/todo/aufgabe.js:102-120`) nommaient sans qu’aucun composant les
rende sont posés dans `src/` par la fenêtre « Ancres d’app ».

## ① D’abord : les 7 composants **partagés** — 7 poses pour 35 noms

Un composant qui a son propre fichier et qui est rendu depuis plusieurs endroits : **la pose y est
une seule ligne**, et c’est précisément là que l’identité doit voyager à côté de l’ancre, sinon la
même prise désigne tous ses appels à la fois. Les appels sont comptés dans `src/` hors bancs.

| composant | appels | dont **identité cuite** dans la prise | noms couverts | citations |
|---|---|---|---|---|
| `src/modules/verwaltung/components/RueckwegKnopf.jsx` | 11 | 10 | 8 | 135 |
| `src/modules/kraftstoff/components/RevisionKnopf.jsx` | 5 | 0 | 5 | 43 |
| `src/modules/todo/components/AufgabeSchirm.jsx` | 2 | 0 | 1 | 1 |
| `src/modules/dateien/components/BaustellenPostfach.jsx` | 2 | 0 | 5 | 311 |
| `src/modules/material/components/MaterialVerfolgung.jsx` | 2 | 0 | 10 | 52 |
| `src/modules/abschluss/components/MonatsAbschluss.jsx` | 2 | 0 | 3 | 19 |
| `src/modules/verlauf/components/VerlaufView.jsx` | 2 | 0 | 3 | 537 |

### `RueckwegKnopf` — 11 appel(s), 8 nom(s), 135 citation(s)

**10 de ses 11 appels cuisent déjà l’identité dans la prise.** C’est la forme que
le schéma K16 écarte : la pose consiste à sortir l’identité de l’ancre, pas à en ajouter une seconde.

| nom cité | cit. | lots |
|---|---|---|
| `verwaltung-psa-artikel` | 23 | KONTROLLE, V3 |
| `verwaltung-dokumenttyp-loeschen-retour` | 22 | KONTROLLE, V3 |
| `verwaltung-psa-livraison` | 19 | KONTROLLE, V3 |
| `verwaltung-psa-bestellung-loeschen-retour` | 17 | KONTROLLE, V3 |
| `verwaltung-dokument-entfernen-retour` | 16 | KONTROLLE, V3 |
| `verwaltung-schulung-loeschen-retour` | 16 | KONTROLLE |
| `verwaltung-kosten-loeschen-retour` | 14 | KONTROLLE |
| `verwaltung-verfall-aufheben` | 8 | KONTROLLE |

Appels :

- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1316` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1334` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1548` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1761`
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1986` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2257` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2709` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2737` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2761` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:840` — **identité cuite dans la prise**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:849` — **identité cuite dans la prise**

Ce qu’il faut pouvoir lire : un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}` du bouton, PUIS `anker="verwaltung-psa-artikel"` a l'appel « « ＋ PSA-Artikel » et sa corbeille » (src/modules/verwaltung/components/VerwaltungBereich.jsx:2737)

### `RevisionKnopf` — 5 appel(s), 5 nom(s), 43 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `kraftstoff-belegverlust-zuruecknehmen` | 9 | KONTROLLE, V3 |
| `kraftstoff-rueckzahlung-wieder-oeffnen` | 9 | KONTROLLE, V3 |
| `kraftstoff-tankbeleg-papierkorb` | 9 | KONTROLLE, V3 |
| `kraftstoff-buchung-zuruecknehmen` | 8 | KONTROLLE |
| `kraftstoff-pruefung-wieder-oeffnen` | 8 | KONTROLLE |

Appels :

- `src/modules/kraftstoff/components/LeitstandBelege.jsx:290`
- `src/modules/kraftstoff/components/LeitstandBelege.jsx:307`
- `src/modules/kraftstoff/components/LeitstandBelege.jsx:355`
- `src/modules/kraftstoff/components/LeitstandBelege.jsx:439`
- `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:227`

Ce qu’il faut pouvoir lire : un prop `anker` rendu en `data-anker={anker}` sur le bouton de RevisionKnopf, PUIS `anker="kraftstoff-belegverlust-zuruecknehmen"` a l'appel « Belegverlust zurücknehmen » (src/modules/kraftstoff/components/LeitstandBelege.jsx:291)

### `AufgabeSchirm` — 2 appel(s), 1 nom(s), 1 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `hoch474-todos` | 1 | V3 |

Appels :

- `src/legacy/App.jsx:6142`
- `src/lib/profil-laden.js:56`

Ce qu’il faut pouvoir lire : l'ELEMENT RACINE de l'ecran « todos », avec le nom de la vue lui-meme (`data-anker="todos"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja

### `BaustellenPostfach` — 2 appel(s), 5 nom(s), 311 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `objekt` | 265 (dont **30** sur écran) | KONTROLLE |
| `postfach` | 27 | KONTROLLE |
| `kraftstoff-postfach-entfernen` | 8 | KONTROLLE |
| `kraftstoff-postfach-hochladen` | 7 | KONTROLLE, V3 |
| `hoch474-postfach` | 4 | V3 |

Appels :

- `src/legacy/App.jsx:12079`
- `src/legacy/App.jsx:5955`

Ce qu’il faut pouvoir lire : la piece archivee d'une Baustelle supprimee (son entree dans state:dateien_archiv, avec entfallenGrund), et les trois poses soeurs nommees au motif : la reclamation refermee (LnManagementView), les echeances du plan engendre (UnterkunftVertraege), l'Antrag en corbeille (SonstigeAntraegeBereich)

### `MaterialVerfolgung` — 2 appel(s), 10 nom(s), 52 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `material-verlust-melden` | 11 | KONTROLLE, V3 |
| `material-ausgeben-direkt` | 10 | KONTROLLE, V3 |
| `material-transferieren` | 9 | KONTROLLE, V3 |
| `material-etiketten-qr-einzel` | 8 | KONTROLLE, V3 |
| `material-qr-scannen` | 6 | V3 |
| `material-rueckgabe-ablehnen` | 3 | V3 |
| `material-mitarbeiter-entfernt` | 2 | V3 |
| `chefin-material-admin` | 1 | V3 |
| `material-sammel-rueckgabe` | 1 | V3 |
| `material-schaden-melden` | 1 | V3 |

Appels :

- `src/legacy/App.jsx:15301`
- `src/legacy/App.jsx:15645`

Ce qu’il faut pouvoir lire : le bouton « ✖ Verlust » du journal, et son voisin « Schaden » (l.1503) — les deux seuls boutons nus d'une rangee dont les cinq autres sont ancres

### `MonatsAbschluss` — 2 appel(s), 3 nom(s), 19 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `master-mois-reouvrir` | 12 | K7, KONTROLLE |
| `lohn-abschluss-oeffnen` | 5 | K7, V3 |
| `chefin-monat-oeffnen` | 2 | V3 |

Appels :

- `src/legacy/App.jsx:12557`
- `src/modules/lohn/components/LohnBereich.jsx:1113`

Ce qu’il faut pouvoir lire : le bouton de reouverture ET la ligne d'etat du mois (offen / geschlossen) qui l'accompagne

### `VerlaufView` — 2 appel(s), 3 nom(s), 537 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `verlauf-zeile` | 527 | KONTROLLE |
| `teamleiter-verlauf-richtigstellen` | 6 | KONTROLLE |
| `hoch474-verlauf` | 4 | V3 |

Appels :

- `src/legacy/App.jsx:5968`
- `src/legacy/App.jsx:6050`

Ce qu’il faut pouvoir lire : la ligne du journal (`<div key={e.id} className="vlf-e">`), avec le code d'action lisible a cote (`data-aktion={e.aktion}`) : sans lui l'ancre ne distingue aucune des 476 valeurs lues

## ② Ensuite : les 81 **racines d’écran** à nommer — 38 poses

Ces noms n’affirment pas qu’un élément est là : ils affirment que **l’écran est affiché**. La
surface est donc l’élément racine de l’écran, portant le nom de la vue lui-même
(`data-anker="plan"`), comme `BilanzSchirm.jsx:39` et les 16 écrans P5 le font déjà. Désigner à la
place une ancre quelconque de l’écran serait un **faux couvert** — la faute de `note_navg` au LAUF 3.

Les 81 noms ne font que **38 poses** : plusieurs recettes visent le même écran.

| fichier · composant | noms | citations | noms cités |
|---|---|---|---|
| `src/legacy/App.jsx` · PlanEdit | 4 | 90 | `plan` (84)<br>`hoch474-plan` (4)<br>`hoch474-wochenplan-reihe` (1)<br>`hoch474-wochenplan-woche` (1) |
| `src/modules/notation/components/StellungnahmeBereich.jsx` · StellungnahmeBereich | 1 | 58 | `notation` (58) |
| `src/modules/dokumentation/components/DokumentationBereich.jsx` · DokumentationBereich | 2 | 38 | `dokumentation` (37)<br>`hoch474-dokumentation` (1) |
| `src/modules/statistik/components/StatistikBereich.jsx` · StatistikBereich | 5 | 36 | `rentab` (14)<br>`hoch474-rentab` (10)<br>`hoch474-defizit` (4)<br>`hoch474-statkosten` (4)<br>`hoch474-statzuord` (4) |
| `src/modules/unterkunft/components/UnterkunftBereich.jsx` · UnterkunftBereich | 2 | 32 | `unterkunft` (28)<br>`hoch474-unterkunft` (4) |
| `src/modules/dateien/components/BaustellenPostfach.jsx` · BaustellenPostfach | 2 | 31 | `postfach` (27)<br>`hoch474-postfach` (4) |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` · VerwaltungBereich | 7 | 28 | `urlaubverw` (13)<br>`hoch474-dokumente` (4)<br>`hoch474-medizinisch` (4)<br>`hoch474-urlaubverw` (4)<br>`hoch474-bestaetigungen` (1)<br>`hoch474-kosten` (1)<br>`hoch474-psakleidung` (1) |
| `src/legacy/App.jsx` · MaterialView | 2 | 26 | `material` (22)<br>`hoch474-material` (4) |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx` · FuhrparkBereich | 11 | 25 | `hoch474-fzkosten` (4)<br>`hoch474-fzliste` (4)<br>`hoch474-fzprotokoll` (4)<br>`hoch474-fzzuord` (4)<br>`hoch474-fzfahrten` (3)<br>`hoch474-fzadac` (1)<br>`hoch474-fzereignis` (1)<br>`hoch474-fzfuehrerschein` (1)<br>`hoch474-fzpostfach` (1)<br>`hoch474-fzversicherung` (1)<br>`hoch474-fzwartung` (1) |
| `src/legacy/App.jsx` · MA | 7 | 21 | `hoch474-ma-stunden` (5)<br>`hoch474-ma-antr` (4)<br>`hoch474-ma-heute` (4)<br>`hoch474-ma-plan` (4)<br>`hoch474-ma-profil` (2)<br>`hoch474-ma-chat` (1)<br>`hoch474-ma-material` (1) |
| `src/modules/chat/components/DispoChatFaeden.jsx` · DispoChatFaeden | 2 | 21 | `msgs` (20)<br>`hoch474-msgs` (1) |
| `src/modules/datencenter/components/DatencenterView.jsx` · DatencenterView | 2 | 18 | `datencenter` (14)<br>`hoch474-datencenter` (4) |
| `src/modules/koordination/components/TeamleiterBereich.jsx` · TeamleiterBereich | 4 | 13 | `hoch474-koord` (4)<br>`hoch474-todosall` (4)<br>`hoch474-ziele` (4)<br>`hoch474-ueberwachung` (1) |
| `src/legacy/App.jsx` · KraftstoffFuelView | 2 | 11 | `fuel` (7)<br>`hoch474-fuel` (4) |
| `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` · FahrgemeinschaftBereich | 2 | 11 | `fahrgemeinschaft` (7)<br>`hoch474-fahrgemeinschaft` (4) |
| `src/modules/lohn/components/LohnBereich.jsx` · LohnBereich | 2 | 11 | `lohnauto` (7)<br>`hoch474-lohnauto` (4) |
| `src/legacy/App.jsx` · WeekPicker | 2 | 5 | `hoch474-durchfuehrung` (4)<br>`hoch474-wa` (1) |
| `src/legacy/App.jsx` · Cockpit | 1 | 4 | `hoch474-cockpit` (4) |
| `src/legacy/App.jsx` · LohnMonatView | 1 | 4 | `hoch474-lohnmonat` (4) |
| `src/legacy/App.jsx` · LohnSaetzeView | 1 | 4 | `hoch474-loehne` (4) |
| `src/legacy/App.jsx` · LohnView | 1 | 4 | `hoch474-lohn` (4) |
| `src/legacy/App.jsx` · MatVerfolgungStandalone | 1 | 4 | `hoch474-matverfolgung` (4) |
| `src/legacy/App.jsx` · SpeicherView | 1 | 4 | `hoch474-speicher` (4) |
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` · UnbestaetigtBoard | 1 | 4 | `hoch474-unbest` (4) |
| `src/modules/diagnose/components/DiagnoseView.jsx` · DiagnoseView | 1 | 4 | `hoch474-diagnose` (4) |
| `src/modules/ln/components/LnManagementView.jsx` · LnManagementView | 1 | 4 | `hoch474-ln` (4) |
| `src/modules/projekte/components/ProjekteBereich.jsx` · ProjekteBereich | 1 | 4 | `hoch474-projekte` (4) |
| `src/modules/verlauf/components/VerlaufView.jsx` · VerlaufView | 1 | 4 | `hoch474-verlauf` (4) |
| `src/legacy/App.jsx` · QuartalView | 2 | 3 | `einsatzleiter-quartal-bilanz-lecture` (2)<br>`hoch474-quartal` (1) |
| `src/legacy/App.jsx` · ShowroomView | 1 | 2 | `hoch474-showroom` (2) |
| `src/legacy/App.jsx` · Antraege | 1 | 1 | `hoch474-antr` (1) |
| `src/legacy/App.jsx` · Bilanz | 1 | 1 | `hoch474-bilanz` (1) |
| `src/legacy/App.jsx` · FinanzenView | 1 | 1 | `hoch474-finanzen` (1) |
| `src/legacy/App.jsx` · KontoView | 1 | 1 | `hoch474-konto` (1) |
| `src/legacy/App.jsx` · MonatView | 1 | 1 | `hoch474-monat` (1) |
| `src/legacy/App.jsx` · Stammdaten | 1 | 1 | `hoch474-stamm` (1) |
| `src/modules/abwesenheit/components/AbwesenheitenView.jsx` · AbwesenheitenView | 1 | 1 | `hoch474-abwesenheiten` (1) |
| `src/modules/todo/components/AufgabeSchirm.jsx` · AufgabeSchirm | 1 | 1 | `hoch474-todos` (1) |

## ③ Puis : toutes les poses, par fichier source

La liste est **complète** : les poses déjà vues en ① et ② y reparaissent, marquées, pour qu’un
fichier ouvert une fois le soit pour tout ce qu’il porte.

### `src/legacy/App.jsx` — 93 ancre(s), 968 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `einsatzleiter-cockpit-accueil` | 170 | K7, V3 | Cockpit | le bloc « Heute im Einsatz » avec son compte, et le bloc Warnungen avec son etat vide |
| `mitarbeiter-fahrgemeinschaft` | 139 | K7, KONTROLLE, V3 | MaFahrgemeinschaftPanel (20088+) | la ligne d'etat du covoiturage du jour (Fahrer / Mitfahrer / aucune Fahrt) et l'heure de rendez-vous |
| `plan` ② | 84 | KONTROLLE | PlanEdit (6931-12217) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `mitarbeiter-stunden` | 70 | K7, V3 | MaStunden (21098-21261) | la cellule d'heures d'un jour, le total du mois, et la ligne Urlaubskonto avec son solde |
| `teamleiter-antrag-urlaub` | 45 | K7, KONTROLLE, V3 | Antraege (13049-13534) | la carte d'un Urlaub / Krankmeldung, avec son etat et ses dates |
| `antr` | 43 | K7, KONTROLLE | Antraege (13049-13534) | le bloc des absences de la semaine |
| `einsatzleiter-plan-material-auto` | 28 | V3 | PlanEdit (10470+) | LA COLONNE « mit Auto » : `<span className="wchip slate">🚗 {autos}/{team.length} mit Auto</span>` (l.10470), nue. La fiche nomme DEUX choses — le materiel pose et cette colonne — et LE MATERIEL EST ANCRE DE BOUT EN BOUT (`wochenplan.material`, `.zeile`, `.name`, `.menge`, `.einheit`, `.box`, `.status`, `.standort`, `.loeschen`, `.hinzufuegen`, l.10897-10948) tandis que la colonne ne l'est pas : resoudre vers la table du materiel serait un faux couvert, le lecteur ne pourrait pas designer la colonne |
| `pm-aushang-suivi` | 23 | K7, KONTROLLE, V3 | MsgsView | la carte d'un Aushang avec son compteur « n gelesen » et ses gestes |
| `material` ② | 22 | KONTROLLE | MaterialView (15312-15850) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="material"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `einsatzleiter-antr-urlaub-voir` | 21 | K7, V3 | Antraege (13049-13534) | la carte d'un Urlaub en lecture (sans bouton de decision) et la ligne d'absence |
| `einsatzleiter-antr-krank-decider` | 17 | K7, V3 | Antraege (13049-13534) | la carte d'une Krankmeldung et son compte de Schichten touchees |
| `mitarbeiter-fahrzeug` | 17 | K7, V3 | MaProfil (21439+) | la carte « Mein Fahrzeug » : immatriculation, periode d'attribution, etat (uebernommen / Panne / kein Fahrzeug) |
| `mitarbeiter-unterkunft` | 16 | K7, KONTROLLE, V3 | MaProfil / bloc Meine Unterkunft | la carte du logement : nom, adresse, periode, etat (beendet) |
| `mitarbeiter-lohnabrechnung` | 11 | K7, V3 | MaProfil (21439+) | la ligne d'un bulletin depose (mois, montant, lien de telechargement) |
| `einsatzleiter-msgs-envoyer` | 10 | K7, V3 | MsgsView | le fil d'un destinataire et la ligne d'un message envoye |
| `statistiker-finanzen-rechnung` | 10 | K7, V3 | FinanzenView | la ligne d'un Kasten avec sa Rechnungs-Nr. et son montant |
| `einsatzleiter-wa-rueckmeldung` | 9 | K7, KONTROLLE, V3 | WhatsAppExport | la ligne d'une personne dans la liste WhatsApp, son etat et les gestes relancer / bestaetigt / retirer |
| `teamleiter-schwarzes-brett` | 9 | K7, V3 | MsgsView | la carte d'un Aushang publie et son compteur de lectures |
| `fuhrpark-anfrage-ma` | 8 | KONTROLLE | App (20335+) | le bouton « 🙋 Fahrzeug anfragen » du cote Mitarbeiter (Mein Fahrzeug) |
| `master-einladen` | 8 | V3 | Stammdaten (17958+) | le bouton « Einladen » de Team & Rollen (l.17958, et l'etat « einladbar » l.18690) |
| `einsatzleiter-antr-au-fehlt` | 7 | V3 | MA (21418+) | l'etat « AU manquante encore visible » des Antraege : le dossier reste ouvert tant que l'arret de travail n'est pas depose, et rien ne nomme cet etat. Les trois boutons voisins sont nus eux aussi (l.21406-21419) |
| `einsatzleiter-plan-kasten-nommer` | 7 | KONTROLLE | App (9884+) | le nommage du chantier et de son adresse dans un Baustellenkasten — la rangee de commandes du Kasten est tres ancree (`kasten.duplizieren`, `.zeile-loeschen`, `.baustelle-loeschen`, `.werkzeug`, `.soll`, l.9884-9940), mais les CHAMPS de titre et d'adresse ne le sont pas |
| `einsatzleiter-plan-kasten-poser` | 7 | KONTROLLE, V3 | App (9884+) | la pose d'un nouveau Baustellenkasten dans la semaine, au meme endroit que la rangee de commandes ancree du Kasten |
| `fuel` ② | 7 | KONTROLLE | KraftstoffFuelView (14884-15022) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="fuel"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `fuhrpark-panne-melden-ma` | 7 | KONTROLLE | App (20284+) | le bouton « ⚠ Panne melden » du cote Mitarbeiter |
| `material-artikel-anlegen` | 7 | KONTROLLE, V3 | MaterialView (15441+) | la creation d'une fiche d'inventaire (« Artikel gespeichert ») dans Bestand & Radar — les trois volets du Material sont ancres (`mat-volet-woche`, `-bestand`, `-verbrauch`, l.15509-15517), aucune commande ne l'est |
| `material-artikel-supprimer` | 7 | KONTROLLE | MaterialView (15467+) | la suppression d'un article de l'inventaire (« Artikel wirklich aus dem Inventar entfernen? ») et son motif obligatoire |
| `master-sperrregel` | 6 | KONTROLLE | App (18273+) | la regle de blocage de la planification (« Sperrregel für die Planung ändern? ») dans les Stammdaten › Nachweise |
| `mitarbeiter-sakra-team` | 6 | KONTROLLE | App (20865+) | le geste « ⭐ Team melden (Sakra) » de l'onglet Plan du Mitarbeiter |
| `hoch474-ma-stunden` ② | 5 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-stunden », avec le nom de la vue lui-meme (`data-anker="ma-stunden"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `unterkunft-msgs` | 5 | K7, V3 | MsgsView | le fil d'un sujet Unterkunft et sa ligne de message |
| `hoch474-cockpit` ② | 4 | V3 | Cockpit (6361+) | l'ELEMENT RACINE de l'ecran « cockpit », avec le nom de la vue lui-meme (`data-anker="cockpit"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-durchfuehrung` ② | 4 | V3 | WeekPicker (3428+) | l'ELEMENT RACINE de l'ecran « durchfuehrung », avec le nom de la vue lui-meme (`data-anker="durchfuehrung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fuel` ② | 4 | V3 | KraftstoffFuelView (14940+) | l'ELEMENT RACINE de l'ecran « fuel », avec le nom de la vue lui-meme (`data-anker="fuel"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-loehne` ② | 4 | V3 | LohnSaetzeView (14147+) | l'ELEMENT RACINE de l'ecran « loehne », avec le nom de la vue lui-meme (`data-anker="loehne"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-lohn` ② | 4 | V3 | LohnView (13785+) | l'ELEMENT RACINE de l'ecran « lohn », avec le nom de la vue lui-meme (`data-anker="lohn"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-lohnmonat` ② | 4 | V3 | LohnMonatView (16556+) | l'ELEMENT RACINE de l'ecran « lohnmonat », avec le nom de la vue lui-meme (`data-anker="lohnmonat"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-antr` ② | 4 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-antr », avec le nom de la vue lui-meme (`data-anker="ma-antr"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-heute` ② | 4 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-heute », avec le nom de la vue lui-meme (`data-anker="ma-heute"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-plan` ② | 4 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-plan », avec le nom de la vue lui-meme (`data-anker="ma-plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-material` ② | 4 | V3 | MaterialView (15506+) | l'ELEMENT RACINE de l'ecran « material », avec le nom de la vue lui-meme (`data-anker="material"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-matverfolgung` ② | 4 | V3 | MatVerfolgungStandalone | l'ELEMENT RACINE de l'ecran « matverfolgung », avec le nom de la vue lui-meme (`data-anker="matverfolgung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-plan` ② | 4 | V3 | PlanEdit (9800+) | l'ELEMENT RACINE de l'ecran « plan », avec le nom de la vue lui-meme (`data-anker="plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-speicher` ② | 4 | V3 | SpeicherView (14831+) | l'ELEMENT RACINE de l'ecran « speicher », avec le nom de la vue lui-meme (`data-anker="speicher"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `kraftstoff-whatsapp-bericht` | 4 | V3 | KraftstoffFuelView (15187+) | les deux boutons de rapport WhatsApp — « 📲 Bericht » hebdomadaire (l.15187) et « WhatsApp Monats-Bericht » (l.15195) — avec leur « Kopieren » (l.15196) |
| `master-schreibrecht-case` | 4 | V3 | Stammdaten (18333+) | la case a cocher d'un Schreibrecht (l.18333) |
| `mitarbeiter-ist-zeit` | 4 | V3 | MA (20994+) | la saisie de l'Ist-Zeit cote homme — « von », « bis » et son « speichern » (l.20994-20996) — et sa correction apres cloture, qui demande un motif (l.20482-20491) |
| `mitarbeiter-nachweise` | 4 | K7, V3 | MaProfil (21439+) | la liste des Nachweise du salarie et leur etat |
| `mitarbeiter-psa` | 4 | V3 | MA (21013+) | la case « PSA vollständig — hiermit bestätigt » (l.21013), sous le bandeau « 🦺 PSA & Kleidung » (l.21010) |
| `fuhrpark-qr-selfservice-ma` | 3 | V3 | MA (21076+) | le self-service QR du cote homme — « Übernahme / Rückgabe » sans le Fuhrpark, a cote du « Leistungsnachweis hochladen » (l.21076) |
| `kraftstoff-auswertung-berechnen` | 3 | V3 | KraftstoffFuelView (15186+) | le bouton « berechnen » / « ↻ neu » de la table hebdomadaire de l'Auswertung |
| `mitarbeiter-hors-ligne` | 3 | V3 | MA (19445+) | la file d'attente hors ligne (« la file qui ne perd rien ») : le shell `MA` ancre son bandeau et sa barre d'onglets, et rien ne nomme l'etat de la file |
| `mitarbeiter-tausch` | 3 | V3 | MA (21419+) | le « 🔄 Schicht-Tausch beantragen », voisin immediat du Sonstiger Antrag |
| `verwaltung-stamm-nouveau-mitarbeiter` | 3 | V3 | Stammdaten (19201+) | l'entree d'un nouvel homme aux Stammdaten — le tableau « Name / Startpunkt / … » (l.19201) et sa ligne de creation |
| `einsatzleiter-brett-publier` | 2 | K7, V3 | MsgsView | le formulaire de publication d'un Anschlag et la ligne publiee |
| `einsatzleiter-quartal-bilanz-lecture` ② | 2 | V3 | QuartalView (12609+) | la lecture de la Wochen-Übersicht et de la Wochenbilanz (huit blocs sur neuf) — `QuartalView` (l.12609) ne porte aucune ancre sur son element racine |
| `hoch474-ma-profil` ② | 2 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-profil », avec le nom de la vue lui-meme (`data-anker="ma-profil"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-showroom` ② | 2 | V3 | ShowroomView (18108+) | l'ELEMENT RACINE de l'ecran « showroom », avec le nom de la vue lui-meme (`data-anker="showroom"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `lohn-suche-globale` | 2 | K7, V3 | MsgsView / recherche globale | le champ de recherche globale et la ligne de resultat |
| `material-kaskade-storno` | 2 | V3 | MaterialView (15523+) | le bandeau « 🚨 MATERIAL-AUSGANG ANNULLIERT » de la cascade (rendu deux fois, l.15523 et l.15817) : le lecteur lit l'annonce, qui n'a aucune ancre |
| `mitarbeiter-connexion` | 2 | V3 | MA (3377+) | l'ecran de depart, connexion et langue (le selecteur `lang-sel`, l.3377) |
| `mitarbeiter-meine-daten` | 2 | V3 | Stammdaten (19220+) | le « Startpunkt » (adresse) et le telephone de la fiche personnelle (l.19201-19220) |
| `mitarbeiter-sonstige` | 2 | V3 | MA (21418+) | le « 📝 Sonstiger Antrag » |
| `statistiker-mitteilungen` | 2 | K7, V3 | MsgsView | l'onglet d'un sujet de Mitteilungen et sa ligne de refus |
| `statistiker-socle-lecture` | 2 | V3 | PlanEdit (9932+) | la lecture seule du socle (Wochenplan, Baustellen-Postfach, Datencenter) : le bandeau d'outils `kasten.werkzeug` (l.9932) EST ancre, mais rien ne nomme l'etat « lecture seule » que le lecteur veut constater |
| `adm-konten-rechte` | 1 | V3 | Stammdaten (18333+) | (pas de fiche) les droits de compte, au meme endroit que la case de Schreibrecht (l.18333) |
| `einsatzleiter-cockpit-ist-zeiten` | 1 | V3 | CockpitView (6457+) | la confirmation des Ist-Zeiten hors tournee (« Ist-Zeiten bestätigen? », l.6457) |
| `hoch474-antr` ② | 1 | V3 | Antraege (13402+) | l'ELEMENT RACINE de l'ecran « antr », avec le nom de la vue lui-meme (`data-anker="antr"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-bilanz` ② | 1 | V3 | Bilanz (12239+) | l'ELEMENT RACINE de l'ecran « bilanz », avec le nom de la vue lui-meme (`data-anker="bilanz"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-finanzen` ② | 1 | V3 | FinanzenView (17160+) | l'ELEMENT RACINE de l'ecran « finanzen », avec le nom de la vue lui-meme (`data-anker="finanzen"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-konto` ② | 1 | V3 | KontoView (17868+) | l'ELEMENT RACINE de l'ecran « konto », avec le nom de la vue lui-meme (`data-anker="konto"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-chat` ② | 1 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-chat », avec le nom de la vue lui-meme (`data-anker="ma-chat"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-material` ② | 1 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-material », avec le nom de la vue lui-meme (`data-anker="ma-material"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-monat` ② | 1 | V3 | MonatView (12466+) | l'ELEMENT RACINE de l'ecran « monat », avec le nom de la vue lui-meme (`data-anker="monat"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-quartal` ② | 1 | V3 | QuartalView (12609+) | l'ELEMENT RACINE de l'ecran « quartal », avec le nom de la vue lui-meme (`data-anker="quartal"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-stamm` ② | 1 | V3 | Stammdaten (18828+) | l'ELEMENT RACINE de l'ecran « stamm », avec le nom de la vue lui-meme (`data-anker="stamm"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-wa` ② | 1 | V3 | WeekPicker (3428+) | l'ELEMENT RACINE de l'ecran « wa », avec le nom de la vue lui-meme (`data-anker="wa"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-wochenplan-reihe` ② | 1 | V3 | PlanEdit (9800+) | l'ELEMENT RACINE de l'ecran « plan », avec le nom de la vue lui-meme (`data-anker="plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja — LA MEME POSE que `plan` et `hoch474-plan` |
| `hoch474-wochenplan-woche` ② | 1 | V3 | PlanEdit (9800+) | l'ELEMENT RACINE de l'ecran « plan », avec le nom de la vue lui-meme (`data-anker="plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja — LA MEME POSE que `plan` et `hoch474-plan` |
| `kraftstoff-parametres` | 1 | V3 | KraftstoffFuelView (15209+) | les parametres de l'Auswertung — « Monats-Budget € » (l.15209) et les adresses |
| `lohn-verlauf-exports` | 1 | K7 | LohnView (13733-13827) | le bloc Mitarbeiter-Verlauf et ses trois boutons d'export |
| `material-bedarf-historie` | 1 | V3 | MaterialView (15589+) | le bouton « 📋 Bedarf aus der Historie » (la prevision proposee) et les « alle übernehmen » / « übernehmen » qui le suivent (l.15606-15618) |
| `material-message-equipe-jour` | 1 | V3 | MatTeamMsg (15249+) | le message au jour a l'equipe — le composant `MatTeamMsg` (defini l.15249, rendu l.15617) ne porte aucune ancre |
| `material-woche-position-editer` | 1 | V3 | MaterialView (15583+) | l'edition d'une position de la semaine et son « Position löschen » (« Die Zeile … », l.15583) |
| `mitarbeiter-erstlogin` | 1 | V3 | MA (3377+) | le premier demarrage (assistant de bienvenue), au meme endroit que la connexion |
| `mitarbeiter-gespraech` | 1 | V3 | MA (21406+) | le « 💬 Gespräch anfragen » des Anträge |
| `mitarbeiter-neue-version` | 1 | V3 | MA (3377+) | l'annonce d'une nouvelle version (mise a jour sans geste, service worker) — rien ne la nomme |
| `mitarbeiter-notfall` | 1 | V3 | MA (21061+) | le bloc Notfall du cote homme — « Kein GPS verfügbar » (l.21061) accompagne les trois gestes (112, appeler la GF, envoyer la position) |
| `mitarbeiter-sans-fiche` | 1 | V3 | MA (19445+) | l'etat « Kein Mitarbeiter-Datensatz » d'un compte sans fiche |
| `mitarbeiter-sprache-notfall` | 1 | V3 | MA (21061+) | la langue, l'anniversaire et le contact d'urgence du profil, dans le meme bloc que le Notfall (l.21061) |
| `mitarbeiter-wecker` | 1 | V3 | MA (20635+) | le chargement du reveil (.ics) et le rappel du navigateur (« 🔔 Erinnerung aktiv — solange App offen ») |
| `nav-fav-zeile` | 1 | V3 | null (6222+) | la ligne des favoris du menu, sur le modele de la barre mobile voisine (`data-anker="mobbar"` plus `data-anker={"mobbar-"+id}` par bouton) |
| `teamleiter-plan-kasten` | 1 | V3 | PlanEdit (9884+) | la pose d'un Kasten par le Teamleiter — meme surface que pour l'Einsatzleiter, et le droit est rarement exerce ; la rangee de commandes est ancree, la POSE d'un nouveau Kasten ne l'est pas |

### `src/modules/verlauf/components/VerlaufView.jsx` — 3 ancre(s), 537 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `verlauf-zeile` ① | 527 | KONTROLLE | VerlaufView (530-531) | la ligne du journal (`<div key={e.id} className="vlf-e">`), avec le code d'action lisible a cote (`data-aktion={e.aktion}`) : sans lui l'ancre ne distingue aucune des 476 valeurs lues |
| `teamleiter-verlauf-richtigstellen` ① | 6 | KONTROLLE | VerlaufView (643+) | le bouton « ✎ Diese Eintragung richtigstellen » (l.643) et le panneau qu'il ouvre — « Was war falsch? (Pflicht) » (l.625), « Was ist richtig? » et « Korrektur eintragen » (l.633-636). MEME FICHIER QUE LA PLUS GROSSE POSE DU LOT (`verlauf-zeile`, l.530) : l'ecran ancre ses filtres et sa recherche, et aucun des gestes qui ECRIVENT |
| `hoch474-verlauf` ① ② | 4 | V3 | VerlaufView (155+) | l'ELEMENT RACINE de l'ecran « verlauf », avec le nom de la vue lui-meme (`data-anker="verlauf"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/statistik/components/StatistikBereich.jsx` — 22 ancre(s), 416 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `statistiker-vorschlag-entscheiden` | 91 | K7, KONTROLLE, V3 | vue statzuord (1872-1896) | la carte d'un Vorschlag de Kosten-Zuordnung, avec son etat |
| `statistiker-rentab-analysieren` | 80 | K7, V3 | RentabilitaetTab (905-1280) | une ancre par LIGNE de chantier (porteuse du Kuerzel et de l'Erloes) et une sur le bouton Analysieren/Details |
| `chefin-rentab-defizit` | 45 | K7, V3 | RentabilitaetTab (905-1280) | la ligne de chantier et ses cellules Erloes / Stunden / Satz |
| `statistiker-remontees` | 28 | K7, V3 | KostenTab (1281-1871) | la ligne d'une remontee d'abteilung, avec sa source et son montant |
| `chefin-kosten-zuordnung` | 26 | K7, V3 | vue statzuord (1872-1896) | la ligne de repartition d'un poste de cout |
| `pm-rentabilitaet` | 26 | K7, V3 | RentabilitaetTab (905-1280) | la ligne de chantier de la table de rentabilite |
| `statistiker-leistungszeitraum` | 15 | K7, KONTROLLE, V3 | RentabilitaetTab (905-1280) | le champ Leistungszeitraum d'une Rechnung et la ligne de refus |
| `rentab` ② | 14 | KONTROLLE | StatistikBereich (1-1915) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="rentab"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `statistiker-kostenmodell-aendern` | 12 | KONTROLLE, V3 | StatistikBereich (834+) | le bouton « Übernehmen » / « Änderung übernehmen » du panneau du haut de la Kosten-Zuordnung (l.834-840) |
| `hoch474-rentab` ② | 10 | V3 | StatistikBereich (205+) | l'ELEMENT RACINE de l'ecran « rentab », avec le nom de la vue lui-meme (`data-anker="rentab"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `statistiker-eigene-kosten-erfassen` | 8 | KONTROLLE, V3 | StatistikBereich (1560+) | le couple « Bearbeiten » / saisie d'une ligne de Eigene Kosten (l.1560) |
| `statistiker-eigene-kosten-wiederherstellen` | 8 | KONTROLLE, V3 | StatistikBereich (1598+) | le bouton « Wiederherstellen » de la corbeille des Eigene Kosten |
| `statistiker-kostenmodell-standard` | 8 | KONTROLLE, V3 | StatistikBereich (841+) | le bouton « zurücksetzen » du meme panneau, qui remet la categorie au standard |
| `statistiker-alle-zuruecksetzen` | 7 | KONTROLLE | StatistikBereich (579+) | le bouton « Alle Zuordnungen zurücksetzen » |
| `statistiker-eigene-kosten-loeschen` | 7 | KONTROLLE | StatistikBereich (1561+) | le bouton « Löschen » d'une ligne de Eigene Kosten (vers la corbeille) |
| `statistiker-masse-ablehnen` | 7 | KONTROLLE | StatistikBereich (539+) | les deux boutons de refus en masse — « Alle ablehnen → pauschal » (l.539) et « Auswahl ablehnen → pauschal » (l.546) |
| `statistiker-leistungszeitraum-reset` | 6 | KONTROLLE | StatistikBereich (649+) | le bouton « Zurücksetzen » d'un Leistungszeitraum de Rechnung, a cote de « Vorschlag annehmen » (l.644) et « Ablehnen → pauschal » (l.647), tous trois nus |
| `hoch474-defizit` ② | 4 | V3 | StatistikBereich (205+) | l'ELEMENT RACINE de l'ecran « defizit », avec le nom de la vue lui-meme (`data-anker="defizit"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-statkosten` ② | 4 | V3 | StatistikBereich (205+) | l'ELEMENT RACINE de l'ecran « statkosten », avec le nom de la vue lui-meme (`data-anker="statkosten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-statzuord` ② | 4 | V3 | StatistikBereich (205+) | l'ELEMENT RACINE de l'ecran « statzuord », avec le nom de la vue lui-meme (`data-anker="statzuord"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `statistiker-periode` | 4 | K7, V3 | KostenTab (1281-1871) | le selecteur de periode de l'onglet Kosten |
| `statistiker-rentab-export` | 2 | V3 | StatistikBereich (990+) | les exports de la Rentabilität (PDF/Excel Premium, CSV, DATEV) — `StatistikBereich.jsx` n'ancre que trois etats, aucun geste |

### `src/modules/dateien/components/BaustellenPostfach.jsx` — 5 ancre(s), 311 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `objekt` ① | 265 (dont **30** sur écran) | KONTROLLE | BaustellenPostfach | la piece archivee d'une Baustelle supprimee (son entree dans state:dateien_archiv, avec entfallenGrund), et les trois poses soeurs nommees au motif : la reclamation refermee (LnManagementView), les echeances du plan engendre (UnterkunftVertraege), l'Antrag en corbeille (SonstigeAntraegeBereich) |
| `postfach` ① ② | 27 | KONTROLLE | BaustellenPostfach (1-1481) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="postfach"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `kraftstoff-postfach-entfernen` ① | 8 | KONTROLLE | BaustellenPostfach (1274+) | le bouton « Tankbeleg entfernen » — son equivalent pour la PHOTO est ancre (`bau-postfach.foto-entfernen.`, l.1326), celui du Tankbeleg non, pas plus que « LN entfernen » (l.1175) ni « Rechnungs-Zuordnung entfernen » (l.1242) |
| `kraftstoff-postfach-hochladen` ① | 7 | KONTROLLE, V3 | BaustellenPostfach (509+) | le depot d'un Tankbeleg : sa note explicative (l.505) et son « Tankbeleg hochladen » (l.509) |
| `hoch474-postfach` ① ② | 4 | V3 | BaustellenPostfach (95+) | l'ELEMENT RACINE de l'ecran « postfach », avec le nom de la vue lui-meme (`data-anker="postfach"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/fuhrpark/components/FuhrparkBereich.jsx` — 39 ancre(s), 275 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `fuhrpark-kfzkosten-erfassen` | 46 | K7, KONTROLLE, V3 | onglet Kfz-Kosten | la ligne d'un poste de cout (vehicule, libelle, montant, date) et le bouton d'ajout |
| `fuhrpark-zuordnen-sofort` | 15 | KONTROLLE, V3 | FuhrparkBereich (818+) | le champ « Aktueller Fahrer (sofort …) » de l'affectation immediate, et la « Neue Periode (von–bis) » qui le suit (l.828) |
| `fuhrpark-fahrten` | 14 | K7, V3 | onglet Fahrten | la ligne d'un trajet et le compteur de la periode choisie |
| `fuhrpark-panne-leitung` | 12 | K7, KONTROLLE, V3 | onglet Ereignisse | le bouton « Rechnung an die Leitung » et l'etat an_leitung |
| `fuhrpark-zuordnen-periode` | 12 | K7, KONTROLLE, V3 | onglet Zuordnung | la ligne d'une periode d'attribution (vehicule, conducteur, du-au, chantier) |
| `fuhrpark-ereignis-anlegen` | 11 | K7, KONTROLLE, V3 | onglet Ereignisse | la carte d'un evenement (type, vehicule, etat) et le bouton de creation |
| `fuhrpark-fuehrerschein-datenbank` | 11 | K7, KONTROLLE | onglet Fuehrerschein | la ligne d'un permis avec son echeance et son etat |
| `fuhrpark-protokoll-unterschreiben` | 11 | KONTROLLE, V3 | FuhrparkBereich (1237+) | le bouton « Protokoll unterschreiben » et son « Papier-Protokoll hochladen » (l.1238) ; le meme couple est rendu une seconde fois l.1373-1376. La section porte `fp.protokoll-unterschrift` (l.1148) — un nom de COLONNE, pas de geste |
| `fuhrpark-postfach-oeffnen` | 10 | K7, V3 | onglet Fahrzeugpostfach | la ligne d'une piece recue et son bouton d'ouverture |
| `fuhrpark-anfrage-beantworten` | 9 | KONTROLLE, V3 | FuhrparkBereich (1206+) | le bouton « Beantworten » d'une Fahrzeug-Anfrage de Mitarbeiter (la section est ancree, `fp.anfragen` l.1183 ; la commande ne l'est pas) |
| `fuhrpark-versicherung-anlegen` | 9 | KONTROLLE, V3 | FuhrparkBereich (1884+) | les champs d'une Versicherung — « Versicherungsnummer », « Von », « Bis », « Beitrag (€) » (l.1884) — et le bouton qui les enregistre |
| `fuhrpark-fahrzeug-anlegen` | 8 | KONTROLLE, V3 | FuhrparkBereich (469+) | le bouton « Fahrzeug hinzufügen » (l.469) et le formulaire qu'il ouvre — « Bezeichnung (z. B. VW Caddy) », « Fahrzeugtyp », « TÜV bis », « Hat ADAC-Schutz », « Notiz » (l.303-338), tous nus |
| `fuhrpark-fahrzeug-loeschen` | 8 | KONTROLLE, V3 | FuhrparkBereich (211+) | le bouton « Löschen » de la carte d'un vehicule — son voisin « Bearbeiten » (l.210) EST ancre (`fp.fahrzeug-bearbeiten`), lui non |
| `fuhrpark-kfzkosten-loeschen` | 8 | K7, KONTROLLE | onglet Kfz-Kosten | le bouton de suppression d'une position de cout |
| `fuhrpark-periode-bearbeiten` | 8 | K7, KONTROLLE | onglet Zuordnung / Historie | la ligne d'historique d'une periode et le refus de modification |
| `fuhrpark-panne-schaetzen` | 7 | K7, V3 | onglet Ereignisse | le montant estime d'une panne et son etat geschaetzt |
| `fuhrpark-periode-loeschen` | 7 | KONTROLLE | FuhrparkBereich (869+) | le bouton « löschen » d'une periode d'affectation, et son voisin « bearbeiten » (l.868) — le « Periode speichern » du meme bloc EST ancre (`fuhrpark.fuhrpark.zuordnung-periode-speichern`, l.843), le retrait non |
| `fuhrpark-postfach-hochladen` | 7 | KONTROLLE | FuhrparkBereich (1060+) | le bouton « Dokument hochladen » du Fahrzeugpostfach |
| `fuhrpark-postfach-loeschen` | 7 | KONTROLLE | FuhrparkBereich (1088+) | le bouton de retrait d'une piece du Fahrzeugpostfach, nu comme son voisin de televersement |
| `fuhrpark-verbrauch-einstellungen` | 7 | KONTROLLE | FuhrparkBereich (124+) | les champs de consommation (« Bus l/100 km », l.124) et leur « Verbrauch speichern » (l.139) |
| `fuhrpark-versicherung-loeschen` | 7 | KONTROLLE | FuhrparkBereich (1896+) | le retrait d'une ligne d'assurance, dans le tableau « Fahrzeug / Versicherungsnummer / Zeitraum / Beitrag » |
| `fuhrpark-panne-erledigt` | 6 | K7, V3 | onglet Ereignisse | l'etat d'un evenement (gemeldet / geschaetzt / erledigt / an_leitung) sur sa carte |
| `hoch474-fzkosten` ② | 4 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzkosten », avec le nom de la vue lui-meme (`data-anker="fzkosten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzliste` ② | 4 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzliste », avec le nom de la vue lui-meme (`data-anker="fzliste"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzprotokoll` ② | 4 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzprotokoll », avec le nom de la vue lui-meme (`data-anker="fzprotokoll"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzzuord` ② | 4 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzzuord », avec le nom de la vue lui-meme (`data-anker="fzzuord"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `fuhrpark-tuev-waechter` | 3 | V3 | FuhrparkBereich (1444+) | les cloches automatiques du TÜV : les deux sections SONT ancrees (`fp.tuev-faellig` l.1444, `fp.tuev-alle` l.1472) mais rien ne nomme la CLOCHE elle-meme, qui est ce que le lecteur attend |
| `hoch474-fzfahrten` ② | 3 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzfahrten », avec le nom de la vue lui-meme (`data-anker="fzfahrten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `fuhrpark-adac-postfach` | 2 | V3 | FuhrparkBereich (1339+) | le bouton « 📮 ADAC-Ausweis hochladen » |
| `fuhrpark-welches-fahrzeug` | 2 | V3 | FuhrparkBereich (587+) | le bloc « WELCHES FAHRZEUG » (la recommandation) — les sections voisines sont ancrees (`fp.fahrzeuge` l.465, `fp.uebergabe` l.1212), celle-ci non |
| `fuhrpark-adac-bearbeiten` | 1 | V3 | FuhrparkBereich (1338+) | le bouton « ✎ Bearbeiten » de l'ADAC, voisin immediat du depot |
| `fuhrpark-protokoll-papier-hochladen` | 1 | V3 | FuhrparkBereich (1238+) | le bouton « 📥 Papier-Protokoll hochladen » (rendu deux fois, l.1238 et l.1376) |
| `fuhrpark-qr-drucken` | 1 | V3 | FuhrparkBereich (1241+) | le « 🖨 Fahrzeug-QR drucken » du bloc de scan (l.1241, rendu a nouveau l.1379) |
| `hoch474-fzadac` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzadac », avec le nom de la vue lui-meme (`data-anker="fzadac"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzereignis` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzereignis », avec le nom de la vue lui-meme (`data-anker="fzereignis"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzfuehrerschein` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzfuehrerschein », avec le nom de la vue lui-meme (`data-anker="fzfuehrerschein"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzpostfach` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzpostfach », avec le nom de la vue lui-meme (`data-anker="fzpostfach"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzversicherung` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzversicherung », avec le nom de la vue lui-meme (`data-anker="fzversicherung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzwartung` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzwartung », avec le nom de la vue lui-meme (`data-anker="fzwartung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/ln/components/LnManagementView.jsx` — 18 ancre(s), 141 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `teamleiter-sakra-kanal` | 18 | K7, KONTROLLE, V3 | LnManagementView / Sakra-Kanal | le fil du Sakra-Kanal, la ligne d'un message et son etat lu / non lu |
| `lnb-sakra-kanal` | 12 | K7, KONTROLLE, V3 | LnManagementView / Sakra-Kanal | l'annonce epinglee et la ligne d'un message de groupe |
| `lnb-ln-anfordern` | 11 | KONTROLLE, V3 | LnManagementView (870+) | le bouton « Erneut erinnern / LN anfordern » (reclamation formelle, avec suivi ; le meme bouton est rendu une seconde fois l.887) |
| `lnb-box-akzeptieren` | 10 | KONTROLLE, V3 | LnManagementView (880+) | le bouton « Vorschlag akzeptieren » (le Leistungszeitraum propose pour une Baustellenbox) |
| `lnb-klaerung-reponse-cloture` | 10 | KONTROLLE, V3 | LnManagementView (712+) | le champ « Finale Entscheidung … » et le bouton « Korrigieren » (l.727) qui clot le fil de Klaerung |
| `lnb-ablehnen` | 8 | KONTROLLE | LnManagementView (567+) | le bouton « ✕ Ablehnen » de la carte de prüfung, et le panneau de motif + note qu'il ouvre (l.656-667) |
| `lnb-akzeptanz-zurueck` | 8 | KONTROLLE | LnManagementView (599+) | le bouton « Entscheidung zurücknehmen » (l'acceptation retiree) |
| `lnb-box-manuell` | 8 | KONTROLLE, V3 | LnManagementView (881+) | le bouton « Manuell zuordnen » et les champs « Von » / « Nur im Einsatzzeitraum » du panneau qu'il ouvre (l.910) |
| `lnb-box-zuordnung-aufheben` | 8 | KONTROLLE | LnManagementView (1015+) | le bouton « ↩ Zeitraum-Zuordnung aufheben » et le panneau de confirmation qu'il ouvre (l.1021) |
| `lnb-klaerung-fragen` | 8 | KONTROLLE, V3 | LnManagementView (615+) | le bouton « Einsatzleitung fragen » et le champ « Grund (Pflicht) » de la question (l.623) |
| `lnb-ln-hochladen` | 8 | KONTROLLE, V3 | LnManagementView (872+) | le bouton « LN selbst hochladen » (la troisieme source, le LN-Manager televerse lui-meme ; rendu une seconde fois l.884) |
| `lnb-als-erhalten` | 7 | KONTROLLE | LnManagementView (582+) | le bouton « per WhatsApp erhalten ✓ », la troisieme source de reception |
| `lnb-box-neu-zuordnen` | 7 | KONTROLLE | LnManagementView (570+) | le bouton « Neu zuordnen » (reassignation d'une Baustellenbox a une AUTRE box) et le panneau « Verschieben » qu'il ouvre (l.685) |
| `lnb-zeitraum-multi` | 7 | KONTROLLE | LnManagementView (882+) | le bouton « Zeitraum auf alle Baustellen » (un LN sur PLUSIEURS chantiers) et « Auf alle anwenden » (l.971) |
| `lnb-sakra-anschreiben` | 5 | KONTROLLE | LnManagementView (576+) | le bouton « Team anschreiben / Sakra anschreiben », et le texte standard « LN fehlt — bitte hochladen. » qu'il propose (l.755) |
| `hoch474-ln` ② | 4 | V3 | LnManagementView (80+) | l'ELEMENT RACINE de l'ecran « ln », avec le nom de la vue lui-meme (`data-anker="ln"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `lnb-ouvrir-avant-decider` | 1 | V3 | LnManagementView (550+) | le bouton « Nachweis ansehen » (l.550) — il faut ouvrir le fichier AVANT de pouvoir trancher, et c'est ce que dit le titre du bouton ancre voisin (`ln.ln-management.akzeptieren`, « zuerst öffnen », l.564) : l'app connait la regle, elle ne nomme pas le geste qui la satisfait |
| `lnb-sakra-qualitaet` | 1 | V3 | LnManagementView (576+) | la qualite du Sakra (taux de rejet) — le bloc du canal Sakra, dont le bouton « Team anschreiben / Sakra anschreiben » est nu (l.576) |

### `src/modules/verwaltung/components/RueckwegKnopf.jsx` — 8 ancre(s), 135 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `verwaltung-psa-artikel` ① | 23 | KONTROLLE, V3 | RueckwegKnopf (70-74) | un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}` du bouton, PUIS `anker="verwaltung-psa-artikel"` a l'appel « « ＋ PSA-Artikel » et sa corbeille » (src/modules/verwaltung/components/VerwaltungBereich.jsx:2737) |
| `verwaltung-dokumenttyp-loeschen-retour` ① | 22 | KONTROLLE, V3 | RueckwegKnopf (70-74) | un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}` du bouton, PUIS `anker="verwaltung-dokumenttyp-loeschen-retour"` a l'appel « 🗑 supprimer et ↩ rendre un Dokumenttyp » (src/modules/verwaltung/components/VerwaltungBereich.jsx:840) |
| `verwaltung-psa-livraison` ① | 19 | KONTROLLE, V3 | RueckwegKnopf (70-74) | un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}` du bouton, PUIS `anker="verwaltung-psa-livraison"` a l'appel « « ✓ Buchen » et « ↩ zurücknehmen » — la livraison » (src/modules/verwaltung/components/VerwaltungBereich.jsx:2709) |
| `verwaltung-psa-bestellung-loeschen-retour` ① | 17 | KONTROLLE, V3 | RueckwegKnopf (70-74) | un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}` du bouton, PUIS `anker="verwaltung-psa-bestellung-loeschen-retour"` a l'appel « 🗑 entfernen et ↩ wiederherstellen la Bestellung » (src/modules/verwaltung/components/VerwaltungBereich.jsx:2761) |
| `verwaltung-dokument-entfernen-retour` ① | 16 | KONTROLLE, V3 | RueckwegKnopf (70-74) | un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}` du bouton, PUIS `anker="verwaltung-dokument-entfernen-retour"` a l'appel « 🗑 retirer et ↩ rendre un document » (src/modules/verwaltung/components/VerwaltungBereich.jsx:1316) |
| `verwaltung-schulung-loeschen-retour` ① | 16 | KONTROLLE | RueckwegKnopf (70-74) | un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}` du bouton, PUIS `anker="verwaltung-schulung-loeschen-retour"` a l'appel « Schulungen — 🗑 supprimer et ↩ rendre » (src/modules/verwaltung/components/VerwaltungBereich.jsx:1548) |
| `verwaltung-kosten-loeschen-retour` ① | 14 | KONTROLLE | RueckwegKnopf (70-74) | un prop `anker` rendu en `data-anker={anker}` a cote du `data-testid={testId}`, PUIS `anker="verwaltung-kosten-loeschen-retour"` a l'appel « Kostenposition wiederherstellen » (src/modules/verwaltung/components/VerwaltungBereich.jsx:2257) |
| `verwaltung-verfall-aufheben` ① | 8 | KONTROLLE | RueckwegKnopf (70+) | le retour « ↩ Verfall aufheben » d'un Übertrag de conges, rendu par `<RueckwegKnopf testId={"verfall-zurueck-" + …}>` (VerwaltungBereich.jsx:1986) : MEME CAS QUE LES SIX AUTRES — une ancre clee par la ligne, pas un nom de geste. Un prop `anker` stable dans le composant sert ce nom comme les six autres |

### `src/modules/verwaltung/components/VerwaltungBereich.jsx` — 17 ancre(s), 129 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `verwaltung-schulung-anlegen` | 31 | K7, KONTROLLE, V3 | onglet Schulungen | la ligne d'une Schulung creee : intitule, date, participants |
| `verwaltung-radare-dokumente` | 27 (dont **21** sur écran) | K7, KONTROLLE, V3 | onglet Dokumente / les deux radars | le radar « nicht planbar » et le radar « laeuft demnaechst ab », chacun avec sa ligne de personne |
| `urlaubverw` ② | 13 | KONTROLLE | VerwaltungBereich (1-2886) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="urlaubverw"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `verwaltung-funktionen` | 10 | KONTROLLE, V3 | VerwaltungBereich (1113+) | le bouton « bearbeiten » des Funktionen de l'Unterlagenkasten et le « Speichern » du panneau (l.1118) — le formulaire de TYPE a son ancre de fonctions (`dokumenttyp-funktion-`, l.724, une ancre construite par fonction), celui du KASTEN n'en a pas |
| `verwaltung-kosten-erfassen` | 10 | KONTROLLE, V3 | VerwaltungBereich (2117+) | le formulaire d'une Kostenposition — « Bezeichnung », « Betrag (€) », « Datum », « Verteilung » (l.2138-2142) — et son « Speichern » (l.2180) |
| `verwaltung-medizinisch-oeffnen` | 8 | KONTROLLE, V3 | VerwaltungBereich (2426+) | le bouton « 🔓 Öffnen (protokolliert) » des Unterlagen medicales |
| `verwaltung-psa-bestellung-anlegen` | 7 | KONTROLLE, V3 | VerwaltungBereich (2761+) | le bouton « ＋ » de commande PSA. Toute la section PSA & Kleidung est nue : seul le bouton de retour de chaque ligne porte un `data-testid` CLEE PAR LA LIGNE (`psa-bestellung-zurueck-<id>`, via RueckwegKnopf) |
| `hoch474-dokumente` ② | 4 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « dokumente », avec le nom de la vue lui-meme (`data-anker="dokumente"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-medizinisch` ② | 4 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « medizinisch », avec le nom de la vue lui-meme (`data-anker="medizinisch"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-schulungen` | 4 | V3 | onglet Schulungen | l'etat vide « keine Unterweisung » de la liste |
| `hoch474-urlaubverw` ② | 4 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « urlaubverw », avec le nom de la vue lui-meme (`data-anker="urlaubverw"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `verwaltung-medizinisch-hochladen` | 2 | V3 | VerwaltungBereich (2426+) | le « ＋ Hochladen » des Unterlagen medicales, a cote du « 🔓 Öffnen (protokolliert) » (l.2426) qui est nu lui aussi |
| `chefin-bestaetigung-stellvertretend` | 1 | V3 | VerwaltungBereich (2426+) | la reponse « stellvertretend » (a la place d'un autre) dans les Bestätigungen — l'ecran resout vers `VerwaltungBereich.jsx` et rien n'y nomme ce geste |
| `hoch474-bestaetigungen` ② | 1 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « bestaetigungen », avec le nom de la vue lui-meme (`data-anker="bestaetigungen"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-kosten` ② | 1 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « kosten », avec le nom de la vue lui-meme (`data-anker="kosten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-psakleidung` ② | 1 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « psakleidung », avec le nom de la vue lui-meme (`data-anker="psakleidung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `master-personalakte-trennen` | 1 | V3 | VerwaltungBereich (2426+) | l'etat des Unterlagen medicales apres une separation de Personalakte, a cote du « 🔓 Öffnen (protokolliert) » nu |

### `src/modules/chat/components/MaChatSchichten.jsx` — 2 ancre(s), 120 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `mitarbeiter-chat-schicht` | 93 | K7, KONTROLLE, V3 | MaChatSchichten | la ligne d'un message de groupe ou prive, avec auteur et heure |
| `mitarbeiter-chat-dispo` | 27 | K7, V3 | MaChatSchichten | la ligne d'un message du fil (auteur, heure, texte) ; la carte de fil, elle, peut se contenter de `.chat-abt-karte` |

### `src/modules/lohn/components/BueroTab.jsx` — 4 ancre(s), 105 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `lohn-buero-pruefen` | 48 | KONTROLLE, V3 | BueroTab (829+) | LE « VALIDER TOUT LE MOIS » : la fiche nomme DEUX gestes — valider une ligne (`pruefen`) et valider le mois (`monatPruefen`) — et seul le premier est ancre (`lohn.buero.pruefen`, l.649). Le bouton « Alle Einträge des Monats validieren » (l.829) est nu : resoudre ce nom vers l'ancre de la ligne serait un faux couvert, le lecteur ne pourrait pas designer le mois |
| `lohn-buero-eintragen` | 25 | KONTROLLE, V3 | BueroTab (574+) | le formulaire de saisie d'une heure — « bis », « oder Std. », « Notiz » et son « Erfassen » (l.574-586) |
| `lohn-buero-abschluss` | 18 | KONTROLLE, V3 | BueroTab (800+) | le bouton « Monat wieder öffnen » (l.800) et la ligne « Monat wieder geöffnet » qui le suit (l.810) : la fermeture et la reouverture du mois, avec sa photo et son DATEV Büro |
| `lohn-buero-konditionen` | 14 | KONTROLLE | BueroTab (499+) | LE FORMULAIRE DE CONDITION : « Soll/Tag », « Soll/Woche », « Soll/Monat », « Zahlungskonditionen », « Notiz » et son « Speichern » (l.499-513), tous nus. Seul le RETRAIT est ancre (`buero-kondition-entfernen`, l.518) : on peut enlever une condition sans pouvoir designer celle qu'on regle |

### `src/modules/antraege/components/MaSonstigeAntraege.jsx` — 2 ancre(s), 104 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `mitarbeiter-checkin` | 94 | K7, KONTROLLE, V3 | MaSonstigeAntraege | le bouton de check-in et l'heure pointee |
| `mitarbeiter-tausch-antwort` | 10 | KONTROLLE, V3 | MaSonstigeAntraege (232+) | la reponse a une demande de Tausch d'un collegue |

### `src/modules/koordination/components/TeamleiterBereich.jsx` — 17 ancre(s), 100 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `teamleiter-ziel-pruefung` | 13 | K7, KONTROLLE, V3 | ZieleTab (1228+) | la ligne d'un Ziel, sa Rueckmeldung et les gestes Abschliessen / Unzureichend |
| `chefin-aufgabe-pruefen` | 8 | K7, V3 | AlleAufgaben (880+) | la ligne d'une tache dans la vue « Alle Aufgaben » et ses gestes Abschliessen / Unzureichend |
| `chefin-ziel-pruefen` | 8 | V3 | TeamleiterBereich (1191+) | les boutons qui TRANCHENT un Ziel — « Abschließen » (l.1191), « Unzureichend » (l.1192) et les trois etats « erreicht / verfehlt / offen » (l.1194-1196) — tous nus, comme « Ziel anlegen » (l.1285) et « Löschen » (l.1203). 8 citations |
| `teamleiter-aufgabe-kommentare` | 8 | KONTROLLE, V3 | TeamleiterBereich (833+) | le bouton « 💬 Kommentare » qui ouvre le fil d'une tache — LE CHAMP du fil EST ancre (`koordination.koordination.todo-nachricht`, l.864), le bouton qui l'ouvre ne l'est pas : le lecteur peut ecrire sans pouvoir ouvrir |
| `teamleiter-aufgabe-organisation` | 8 | KONTROLLE, V3 | TeamleiterBereich (1342+) | le bouton « ↺ Organisation » d'acceptation d'une organisation de tache |
| `teamleiter-aufgabe-pruefung` | 8 | K7, V3 | AlleAufgaben (880+) | les deux gestes de verification d'une tache et l'etat resultant |
| `chefin-organisation-zuruecknehmen` | 7 | KONTROLLE | TeamleiterBereich (1342+) | LE MEME BOUTON, dans l'autre sens : retirer l'organisation d'une tache. Une seule pose sert les deux noms si l'ancre porte le sens, comme `data-wert` le fait a StellungnahmeBereich.jsx:377 |
| `teamleiter-aufgabe-loeschen` | 7 | KONTROLLE | TeamleiterBereich (852+) | le bouton de suppression d'une tache (`aufgabeLoeschenMitFrage`), nu entre deux voisins ancres — l'aufhebung de l'Endabnahme (l.821) et le champ du fil (l.864) |
| `teamleiter-ziel-anlegen` | 7 | KONTROLLE, V3 | TeamleiterBereich (1285+) | le bouton « ＋ Ziel anlegen » |
| `teamleiter-ziel-loeschen` | 7 | KONTROLLE | TeamleiterBereich (1285+) | le bouton « 🗑 Ziel löschen » de la meme liste de Ziele, nu comme son voisin de creation |
| `hoch474-koord` ② | 4 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « koord », avec le nom de la vue lui-meme (`data-anker="koord"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-todosall` ② | 4 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « todosall », avec le nom de la vue lui-meme (`data-anker="todosall"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ziele` ② | 4 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « ziele », avec le nom de la vue lui-meme (`data-anker="ziele"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `teamleiter-berichte-archiv` | 4 | V3 | TeamleiterBereich (322+) | l'archivage et la restauration d'un rapport cote Teamleiter — la LECTURE est ancree (`koordination.koordination.bericht-als-gelesen` l.320) et le STATUT aussi (`.bericht-status-setzen` l.322), l'archivage non ; cote GF c'est le meme manque (GfCockpit.jsx:933) |
| `hoch474-ueberwachung` ② | 1 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « ueberwachung », avec le nom de la vue lui-meme (`data-anker="ueberwachung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `teamleiter-aufgabe-organisation-zurueck` | 1 | V3 | TeamleiterBereich (1342+) | le retrait d'une organisation de tache — MEME BOUTON que `teamleiter-aufgabe-organisation` et `chefin-organisation-zuruecknehmen` du lot `kontrolle` : trois noms de fiche pour un seul endroit, et une seule pose si l'ancre porte le sens |
| `teamleiter-eskalation-aufgabe-fallige` | 1 | V3 | TeamleiterBereich (1342+) | l'escalade automatique d'une tache apres 24 h sans reponse. CE NOM EST AU REGISTRE `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:885`) et la fenetre d'ancres en a pose DIX de cette famille au train 65 — celui-ci N'EN FAIT PAS PARTIE : il reste cite par le registre et rendu nulle part. C'est le onzieme du meme defaut, et je le signale a ce titre |

### `src/modules/verwaltung/components/BestaetigungenTab.jsx` — 1 ancre(s), 94 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `verwaltung-bestaetigungen` | 94 | K7, V3 | BestaetigungenTab | la ligne « wer hat fuer wen bestaetigt » : personne, nombre de Schichten, source, procuration |

### `src/modules/lohn/components/LohnBereich.jsx` — 11 ancre(s), 90 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `lohn-absenzen-lohn` | 15 | K7, V3 | onglet Lohn automatisch | la ligne d'une absence avec son traitement (paye / non paye) selon la Vertragsart |
| `lohn-klaerung-geklaert` | 14 | K7, KONTROLLE, V3 | onglet Lohn automatisch / bloc Klaerung | le geste « geklaert » et l'etat resultant |
| `einsatzleiter-lohn-suivi-lecture` | 13 | K7, V3 | onglet Lohn automatisch / table Baustelle | la ligne d'un homme en lecture Einsatzleiter (heures, chantier), SANS le taux |
| `lohn-klaerung-anlegen` | 11 | K7, KONTROLLE, V3 | onglet Lohn automatisch / bloc Klaerung | le bouton « Klaerung erforderlich » et la carte du cas cree |
| `lohn-klaerung-freigeben` | 9 | K7, KONTROLLE, V3 | onglet Lohn automatisch / bloc Klaerung | le geste « fuer Lohn freigegeben » et le compte d'Anfragen restantes |
| `lohn-klaerung-fragen` | 8 | K7, KONTROLLE | onglet Lohn automatisch / bloc Klaerung | le geste « Frage an die Einsatzleitung » et l'etat « Frage gesendet » |
| `lohn-konfig-auto` | 7 | KONTROLLE | LohnBereich (2002+) | LE BLOC DE REGLAGE DU LOHN AUTOMATIQUE (v2) : les Zuschläge (« Aktiv », « Bezeichnung », « Prozent », « Typ », « Nacht (Zeitfenster) », « Feiertage », l.2024-2043), la « Lohnart » (l.2069) et les paliers de pause (« ab Std. », « Pause (Min.) », « + Stufe hinzufügen », l.2136-2148), tous nus. Seule la regle VMA au milieu est ancree (`lohn.vma.satz`, `.schwelle`, `.speichern`, l.2096-2118) |
| `lohnauto` ② | 7 | KONTROLLE | LohnBereich (1-2342) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="lohnauto"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-lohnauto` ② | 4 | V3 | LohnBereich (259+) | l'ELEMENT RACINE de l'ecran « lohnauto », avec le nom de la vue lui-meme (`data-anker="lohnauto"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `chefin-lohn-freigabe-zurueck` | 1 | V3 | LohnBereich (689+) | la reprise d'une Lohn-Freigabe (« Lohn-Freigabe … », l.689) |
| `lohn-zuschlag-saetze` | 1 | V3 | LohnBereich (2033+) | les taux de Zuschlag (regles + Lohnart DATEV) — « Bezeichnung », « Prozent », « Typ », « Nacht (Zeitfenster) », « Feiertage » (l.2033-2043) et la « Lohnart » (l.2069), tous nus ; seule la regle VMA voisine est ancree (l.2096-2118) |

### `src/modules/notation/components/StellungnahmeBereich.jsx` — 5 ancre(s), 88 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `notation` ② | 58 | KONTROLLE | StellungnahmeBereich (1-949) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="notation"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `chefin-schuldfrage` | 12 | KONTROLLE, V3 | StellungnahmeBereich (341+) | le bouton qui ouvre la question de faute — le geste QUI TRANCHE est ancre deux lignes plus bas (`notation.notation.schuld-entscheiden` avec `data-wert="verschuldet"` / `"kein_verschulden"`, l.377-379), celui qui l'OUVRE ne l'est pas |
| `chefin-note-korrektur` | 9 | KONTROLLE, V3 | StellungnahmeBereich (467+) | la correction manuelle d'une note — le voisin `notation.notation.bewertung-loeschen` (l.467) est ancre, la correction d'un point ne l'est pas |
| `hoch474-notation` | 7 | K7, V3 | StellungnahmeBereich | la ligne d'une personne notee, `<div key={m.id} className={...} data-notation-key={m.id}>` (ligne 831) : ajouter `data-anker="notation.notation-ligne" data-id={m.id}` a cote du `data-notation-key` existant (forme K16), pour nommer l'element qui porte le nom et les points lus par la fiche. |
| `einsatzleiter-plan-stellungnahme-banner` | 2 | V3 | StellungnahmeBereich (71+) | le bandeau « Stellungnahme ouverte » du Kasten : le fichier ancre ses GESTES (`notation.notation.schuld-entscheiden` l.377, `.stellungnahme-antworten` l.405, `.bewertung-loeschen` l.467) et pas son bandeau |

### `src/modules/kraftstoff/components/LeitstandBelege.jsx` — 4 ancre(s), 83 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-tankbeleg-pruefen` | 51 | KONTROLLE, V3 | LeitstandBelege (165+) | LE BLOC DE PRUEFUNG ENTIER (l.165-178) : la fiche en nomme trois branches — « Eingabe behalten », « OCR übernehmen », « Korrigieren » — et SEULE LA PREMIERE est ancree (`kraftstoff.beleg-uebernehmen`, l.165). Resoudre vers elle serait un faux couvert : le lecteur qui demande la Pruefung ne pourrait designer ni l'OCR (l.169) ni la correction (l.173) |
| `kraftstoff-lohnabzug-vorschlagen` | 16 | KONTROLLE, V3 | LeitstandBelege (529+) | le bouton « 💶 Vom Lohn abziehen » (« An die Lohnbuchhaltung gemeldet » une fois fait) |
| `kraftstoff-belegverlust` | 9 | KONTROLLE, V3 | LeitstandBelege (321+) | le bouton « 🚫 Beleg verloren » et le « Verlust erfassen » du panneau qu'il ouvre (l.329) |
| `kraftstoff-aufrechnung` | 7 | KONTROLLE | LeitstandBelege (510+) | la case « Aufrechnung freigeschaltet », cochee par le Mitarbeiter |

### `src/modules/fahrgemeinschaft/components/FgProbleme.jsx` — 3 ancre(s), 80 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `einsatzleiter-fg-fahrer-fehlt` | 61 | K7, KONTROLLE, V3 | FgProbleme | la ligne d'un probleme « Fahrer fehlt » et l'etat vide |
| `fg-problem-klaeren` | 11 | KONTROLLE, V3 | FgProbleme (72+) | le bouton « klären » d'un probleme — `FgProbleme.jsx` ne porte AUCUNE ancre |
| `fg-problem-wieder-oeffnen` | 8 | KONTROLLE, V3 | FgProbleme (97+) | le bouton de reouverture (« Der Fall ist doch nicht erledigt — er kommt zurück in die Liste ») — meme fichier, aucune ancre |

### `src/modules/diagnose/components/DiagnoseView.jsx` — 16 ancre(s), 79 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `master-backup-mois-reouvert` | 9 | KONTROLLE, V3 | DiagnoseView (1285+) | le bouton « Stand vor letztem Reset wiederherstellen » (rendu deux fois, l.1285 et l.1287) et le « Backup herunterladen » qui le precede (l.1281) |
| `master-baustellen-waisen` | 9 | K7, KONTROLLE, V3 | ADMINISTRATOR-WERKZEUGE (1402+) | le bouton « Verwaiste Baustellendaten loeschen » et le compte de donnees orphelines |
| `master-warnungen-bereiche` | 9 | K7, V3 | Sec « WARNUNGEN ALLER BEREICHE » (1104+) | ajouter la prop `anker` a ce `Sec`, comme ses voisines en portent une |
| `master-dashboards-zuruecksetzen` | 8 | KONTROLLE, V3 | DiagnoseView (1401+) | le bouton « Alle Dashboards zurücksetzen », premier des trois boutons rouges du bloc d'administration |
| `master-demo-globale-off` | 8 | KONTROLLE, V3 | DiagnoseView (1013+) | LE MEME BOUTON que `master-demo-globale-on` : « Demo AUSSCHALTEN » quand la demo est allumee. Une seule pose sert les deux noms, et c'est le libelle qui dit le sens |
| `master-protokolle-leeren` | 8 | KONTROLLE, V3 | DiagnoseView (1403+) | le bouton « Nur Protokolle leeren » du bloc d'administration (`mat-admin-danger`), voisin de « Alle Dashboards zurücksetzen » (l.1401) et « Verwaiste Baustellendaten löschen » (l.1402) ; il existe aussi un « Journal leeren » plus haut (l.1082) |
| `master-demo-globale-on` | 7 | KONTROLLE, V3 | DiagnoseView (1013+) | la bascule « Demo einschalten » / « Demo AUSSCHALTEN » — un seul bouton pour les deux sens |
| `master-lupe-sentinelle` | 5 | K7, V3 | SYSTEM-LUPE / Sentinelle | la liste des Konstate de la Sentinelle et son etat vide |
| `hoch474-diagnose` ② | 4 | V3 | DiagnoseView (148+) | l'ELEMENT RACINE de l'ecran « diagnose », avec le nom de la vue lui-meme (`data-anker="diagnose"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `gate-sweep` | 2 | V3 | DiagnoseView (1060+) | le « neu prüfen » du Gate Sweep (l.1060) — le nom n'a pas de fiche et il est lu sur `diagnose` ; c'est la relance de la passe de portes |
| `master-backup-rueckgaengig` | 2 | V3 | DiagnoseView (1285+) | le bouton « Stand vor letztem Reset wiederherstellen » (rendu deux fois, l.1285 et l.1287) |
| `master-lese-umschalter` | 2 | V3 | DiagnoseView (1167+) | le bouton « Lese-Umschalter (Team) anzeigen » (bascule KV/Tables) |
| `master-lupe-datei` | 2 | V3 | DiagnoseView (1212+) | la System-Lupe, volet « KV » / « Tables » (l.1212-1215) : l'integrite des fichiers |
| `master-lupe-warteschlange` | 2 | V3 | DiagnoseView (1158+) | la file d'attente de la System-Lupe (« Befülle Tables … », « Tables aus KV befüllen (Phase 1+2) ») |
| `master-backup-restaurer` | 1 | V3 | DiagnoseView (1281+) | le bouton « Backup herunterladen » / la restauration depuis un fichier |
| `master-v2-rollen` | 1 | V3 | DiagnoseView (1171+) | « v2-Rollen simulieren » (l.1171) et « v2-Rollen jetzt setzen » (l.1174) |

### `src/modules/material/components/MaterialVerfolgung.jsx` — 11 ancre(s), 65 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `material-rueckgabe-freigeben` | 13 | K7, KONTROLLE, V3 | MaterialVerfolgung / Pruefung | la ligne d'une restitution en attente, son etat et le bouton « Freigeben » |
| `material-verlust-melden` ① | 11 | KONTROLLE, V3 | MaterialVerfolgung (1501+) | le bouton « ✖ Verlust » du journal, et son voisin « Schaden » (l.1503) — les deux seuls boutons nus d'une rangee dont les cinq autres sont ancres |
| `material-ausgeben-direkt` ① | 10 | KONTROLLE, V3 | MaterialVerfolgung (1576+) | les boutons « Ausgeben » / « Zurücknehmen » de la liste ARTIKEL IM LAGER (la sortie directe vers un chantier) |
| `material-transferieren` ① | 9 | KONTROLLE, V3 | MaterialVerfolgung (1016+) | le bouton « ⇄ Transferieren » (« Auf eine andere Baustelle transferieren », rendu deux fois, l.1016 et l.1172) et le formulaire de transfert qu'il ouvre — « Ziel-Baustelle (Pflicht) », « Empfänger (Pflicht) », « Grund des Transfers » (l.891-915), tous nus |
| `material-etiketten-qr-einzel` ① | 8 | KONTROLLE, V3 | MaterialVerfolgung (1538+) | le bouton « 🖨 Etiketten drucken » (l.1538) et « Etiketten auf einmal drucken » / les codes individuels par categorie (l.1587) |
| `material-qr-scannen` ① | 6 | V3 | MaterialVerfolgung (767+) | le bouton « Scannen » du Material-QR (camera ou saisie manuelle du code), et le champ qui le suit (l.769) |
| `material-rueckgabe-ablehnen` ① | 3 | V3 | MaterialVerfolgung (1101+) | le refus d'une Rückgabe soumise — « Warum wird die Rückgabe abgelehnt? » et son « Ablehnung senden » (l.1101-1104). Le geste INVERSE est ancre (`material.material.rueckgabe-neu-entscheiden`, l.1142) : on peut democratiquement se dedire, pas refuser |
| `material-mitarbeiter-entfernt` ① | 2 | V3 | MaterialVerfolgung (1501+) | la ligne du journal qui porte l'effet d'un Austritt sur le materiel encore sorti, a cote de « Verlust » et « Schaden » (l.1501-1503), nus tous les deux |
| `chefin-material-admin` ① | 1 | V3 | MaterialVerfolgung (1202+) | les outils d'administration — « Material-Dashboard zurücksetzen » (l.1202) et « Nur geplante Ausgaben » (l.1197) |
| `material-sammel-rueckgabe` ① | 1 | V3 | MaterialVerfolgung (933+) | la Sammel-Rückgabe de la vue d'ensemble — « Alles zurückbuchen » / « Zurückbuchen — mit den Ausnahmen » (l.933) |
| `material-schaden-melden` ① | 1 | V3 | MaterialVerfolgung (1503+) | le bouton « 💥 Schaden » du journal, voisin nu de « Verlust » (l.1501) |

### `src/modules/material/components/MaterialMaBereich.jsx` — 6 ancre(s), 59 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `mitarbeiter-material-uebergabe` | 30 | KONTROLLE, V3 | MaterialMaBereich (290+) | la confirmation de remise sur le chantier : « Ja, alles erhalten » (l.290), « Nur teilweise … » (l.299) et le couple « Angenommen / Abgelehnt (geht zurück) » (l.239). Le SCAN est ancre (`ma-material-scan`, l.183), la remise qu'il ouvre ne l'est pas |
| `material-ma-mein-verlauf` | 13 | K7, V3 | MaterialMaBereich | la ligne de « Mein Verlauf » : article, quantite encore detenue, etat de la restitution |
| `mitarbeiter-material-zurueck` | 7 | KONTROLLE | MaterialMaBereich (221+) | le retour au depot : les champs « Zustand », « Besonderheiten », « Mängel beschreiben (Pflicht) » et le temoin « Foto/Dokument angehängt ✓ » (l.221-226), dont la fiche dit que la photo est obligatoire |
| `material-ma-uebergabe-bestaetigen` | 4 | V3 | MaterialMaBereich (290+) | la confirmation de remise sur le chantier : « Ja, alles erhalten » (l.290), « Nur teilweise … » (l.299) et le couple « Angenommen / Abgelehnt (geht zurück) » (l.239) |
| `material-ma-rueckgabe-einreichen` | 3 | V3 | MaterialMaBereich (413+) | le bouton « ↩ Ins Lager zurückbringen » de la liste « Noch bei mir », et le panneau d'etat qu'il ouvre (« Zustand bei Rückgabe », « Foto des zurückgegebenen Materials », l.610-616) |
| `material-ma-mitnehmen` | 2 | V3 | MaterialMaBereich (566+) | le bouton « ➡ Mitnehmen (auf die Baustelle) » et les champs qu'il demande — « Menge », « Zustand bei Mitnahme », « Dokumentation / Notiz » (l.582-588) |

### `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` — 7 ancre(s), 58 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `fg-einsteigen` | 13 | K7, KONTROLLE | onglet Fahrten (308+) | la liste des passagers d'une Fahrt et le geste « Einsteigen » |
| `fg-fahrt-anlegen` | 13 | K7, KONTROLLE | onglet Fahrten (308+) | la ligne d'une Fahrt (date, vehicule, conducteur) et le bouton « + Fahrt anlegen » |
| `fg-fahrt-wiederherstellen` | 8 | K7, KONTROLLE | onglet Fahrten / Papierkorb (495+) | le bloc Papierkorb, ses lignes et le bouton « Wiederherstellen » |
| `fahrgemeinschaft` ② | 7 | KONTROLLE | FahrgemeinschaftBereich (1-579) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="fahrgemeinschaft"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `fg-fahrt-loeschen` | 7 | KONTROLLE | FahrgemeinschaftBereich (397+) | le bouton de suppression d'une Fahrt et sa confirmation « Fahrt wirklich löschen? ». Les cinq ancres du fichier nomment les ONGLETS (`fg.reiter-*`, l.264-269), aucune ne nomme une commande |
| `fg-aussteigen` | 6 | KONTROLLE | FahrgemeinschaftBereich (385+) | le bouton « aussteigen » de la liste des Mitfahrer (son pendant « Einsteigen » est nu lui aussi, l.375) |
| `hoch474-fahrgemeinschaft` ② | 4 | V3 | FahrgemeinschaftBereich (258+) | l'ELEMENT RACINE de l'ecran « fahrgemeinschaft », avec le nom de la vue lui-meme (`data-anker="fahrgemeinschaft"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/projekte/components/ProjekteBereich.jsx` — 6 ancre(s), 45 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `chefin-nachtrag` | 14 | V3 | ProjekteBereich (982+) | LE GESTE QUI TRANCHE un Nachtrag — « genehmigen / ablehnen ». Le CIRCUIT est ancre de bout en bout (`projekte.nachtrag-kandidaten`, `.nachtrag-erfassen`, `.nachtraege`, `.nachtrag-pdf`, `.nachtrag-status`), mais AUCUNE de ces cinq ancres ne nomme la decision elle-meme : on peut suivre le Nachtrag et pas le trancher. 14 citations |
| `pm-projekt-bearbeiten` | 12 | KONTROLLE, V3 | ProjekteBereich (607+) | la correction d'un projet : le champ « Kunde wählen/tippen … » (l.607) et les champs du Projekt-Kopf. Le catalogue de prix voisin EST ancre (`projekte.preiskatalog.`, l.627, une ancre construite par poste) ; le reste du bandeau ne l'est pas |
| `pm-projekt-anlegen` | 7 | KONTROLLE | ProjekteBereich (437+) | le bouton « Neues Projekt » (l.437), les champs du formulaire — « Kunde », « Projekt-Nr. », « A-Nummern », « Share-ID (FWD) », « SAP-Nr. », « von », « bis », « Budget (€, vom Kunden) » (l.444-455) — et son « Anlegen » (l.464) |
| `pm-projekt-loeschen` | 7 | KONTROLLE | ProjekteBereich (665+) | le bouton « Löschen » du bandeau de projet, a cote du « PDF » (l.650) — et deux lignes avant `projekte.zurueck` (l.668), qui est ancre |
| `hoch474-projekte` ② | 4 | V3 | ProjekteBereich (71+) | l'ELEMENT RACINE de l'ecran « projekte », avec le nom de la vue lui-meme (`data-anker="projekte"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `pm-baustellen-uebernehmen` | 1 | V3 | ProjekteBereich (758+) | le rattachement des numeros de chantier a un projet — la SECTION est ancree (`projekte.baustellen`, l.758), le geste qui reprend les Baustellen ne l'est pas |

### `src/modules/unterkunft/components/UnterkunftVertraege.jsx` — 6 ancre(s), 44 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `unterkunft-vertrag-anlegen` | 8 | KONTROLLE, V3 | UnterkunftVertraege (343+) | le bouton « Anlegen » du formulaire de contrat, et les champs qu'il valide (« von / bis », « Miete €/Monat », « Nebenkosten », « Kaution », « Zyklus », « Kündigungsfrist », l.327-337) |
| `unterkunft-vertrag-beenden` | 8 | KONTROLLE | UnterkunftVertraege (300+) | le bouton « ⏹ Vertrag beenden » |
| `unterkunft-faelligkeit-loeschen` | 7 | KONTROLLE | UnterkunftVertraege (288+) | le bouton « 🗑 löschen » d'une Fälligkeit (« Diese Fälligkeit wurde versehentlich angelegt ») |
| `unterkunft-regeln` | 7 | KONTROLLE | UnterkunftVertraege (367+) | le bouton « Regeln ändern », le champ « Vertragswarnung Tage vorher » (l.377) et le « Speichern » du panneau (l.384) |
| `unterkunft-vertrag-wieder-oeffnen` | 7 | KONTROLLE | UnterkunftVertraege (306+) | le bouton « ↺ Vertrag wieder öffnen » (« Der Vertrag wurde irrtümlich beendet — die Miete läuft weiter ») |
| `unterkunft-zahlung-korrigieren` | 7 | KONTROLLE | UnterkunftVertraege (283+) | le bouton de correction du montant paye (« Der eingetragene Ist-Betrag war falsch — Soll und Verlauf bleiben ») |

### `src/modules/kraftstoff/components/RevisionKnopf.jsx` — 5 ancre(s), 43 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-belegverlust-zuruecknehmen` ① | 9 | KONTROLLE, V3 | RevisionKnopf (21-48) | un prop `anker` rendu en `data-anker={anker}` sur le bouton de RevisionKnopf, PUIS `anker="kraftstoff-belegverlust-zuruecknehmen"` a l'appel « Belegverlust zurücknehmen » (src/modules/kraftstoff/components/LeitstandBelege.jsx:291) |
| `kraftstoff-rueckzahlung-wieder-oeffnen` ① | 9 | KONTROLLE, V3 | RevisionKnopf (21-48) | un prop `anker` rendu en `data-anker={anker}` sur le bouton de RevisionKnopf, PUIS `anker="kraftstoff-rueckzahlung-wieder-oeffnen"` a l'appel « Rückzahlung wieder öffnen » (src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:228) |
| `kraftstoff-tankbeleg-papierkorb` ① | 9 | KONTROLLE, V3 | RevisionKnopf (21-48) | un prop `anker` rendu en `data-anker={anker}` sur le bouton de RevisionKnopf, PUIS `anker="kraftstoff-tankbeleg-papierkorb"` a l'appel « Tankbeleg wiederherstellen » (src/modules/kraftstoff/components/LeitstandBelege.jsx:440) |
| `kraftstoff-buchung-zuruecknehmen` ① | 8 | KONTROLLE | RevisionKnopf (21-48) | un prop `anker` rendu en `data-anker={anker}` sur le bouton de RevisionKnopf, PUIS `anker="kraftstoff-buchung-zuruecknehmen"` a l'appel « Buchung zurücknehmen » (src/modules/kraftstoff/components/LeitstandBelege.jsx:308) |
| `kraftstoff-pruefung-wieder-oeffnen` ① | 8 | KONTROLLE | RevisionKnopf (21-48) | un prop `anker` rendu en `data-anker={anker}` sur le bouton de RevisionKnopf, PUIS `anker="kraftstoff-pruefung-wieder-oeffnen"` a l'appel « Prüfung wieder öffnen » (src/modules/kraftstoff/components/LeitstandBelege.jsx:356) |

### `src/modules/statistik/components/WirtschaftCockpit.jsx` — 6 ancre(s), 39 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `statistiker-entscheidung-vorschlagen` | 11 | KONTROLLE, V3 | WirtschaftCockpit (711+) | le bouton « + Entscheidung vorschlagen » |
| `statistiker-wirtschaftsregeln-reset` | 8 | KONTROLLE | WirtschaftCockpit (433+) | le bouton « Auf Standard zurücksetzen » des regles economiques, voisin immediat du « Regeln ändern » |
| `teamleiter-entscheidung-umsetzen` | 8 | KONTROLLE | WirtschaftCockpit (711+) | la mise en oeuvre d'une Entscheidung, a cote de « + Entscheidung vorschlagen » (l.711) et de « Messung korrigieren » (l.767) — MAIS LE GESTE LUI-MEME N'EXISTE PAS ENCORE DANS L'ECRAN : a confirmer avant de poser |
| `statistiker-wirtschaftsregeln-aendern` | 7 | KONTROLLE | WirtschaftCockpit (432+) | le bouton « Regeln ändern » et les champs du panneau — « Orange ab Marge (%) », « Qualitäts-Schwelle (%) », « Verwaltungs-Methode » (l.438-444) — plus son « Speichern » (l.459) |
| `statistiker-simulation` | 3 | V3 | WirtschaftCockpit (432+) | la Simulation du Wirtschafts-Cockpit (§L, « ändert nie die echten Zahlen ») : le panneau de regles l'encadre (l.432-459) et rien n'y est ancre |
| `statistiker-alarme` | 2 | V3 | WirtschaftCockpit (711+) | la lecture et l'ouverture d'une alarme — `alarmOeffnen` (l.308) fait defiler la ligne du Pilotage ; le bouton qui la declenche n'a pas d'ancre |

### `src/modules/unterkunft/components/UnterkunftBereich.jsx` — 3 ancre(s), 39 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `unterkunft` ② | 28 | KONTROLLE | UnterkunftBereich (1-363) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="unterkunft"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `einsatzleiter-uk-vertraege` | 7 | K7, V3 | onglet Vertraege | la ligne d'echeance d'un contrat : logement, mois, montant, etat de paiement |
| `hoch474-unterkunft` ② | 4 | V3 | UnterkunftBereich | l'ELEMENT RACINE de l'ecran « unterkunft », avec le nom de la vue lui-meme (`data-anker="unterkunft"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` — 4 ancre(s), 38 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `teamleiter-unbest-board` | 16 | K7, V3 | UnbestaetigtBoard | la ligne d'une personne et le compteur « n offen » de la semaine |
| `einsatzleiter-unbest-erinnern` | 9 | K7, KONTROLLE, V3 | UnbestaetigtBoard | le bouton « Alle erinnern » et la confirmation de relance |
| `einsatzleiter-unbest-rueckmeldung-erfassen` | 9 | KONTROLLE, V3 | UnbestaetigtBoard (552+) | le bouton « Rückmeldung erfassen » et son champ « Grund — Pflicht bei nachträglicher Erfassung » (l.582) ; les quatre boutons qui DECIDENT de cette Rückmeldung sont ancres (l.673-717), celui qui la SAISIT ne l'est pas |
| `hoch474-unbest` ② | 4 | V3 | UnbestaetigtBoard (443+) | l'ELEMENT RACINE de l'ecran « unbest », avec le nom de la vue lui-meme (`data-anker="unbest"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/dokumentation/components/DokumentationBereich.jsx` — 2 ancre(s), 38 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `dokumentation` ② | 37 | KONTROLLE | DokumentationBereich (1-571) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="dokumentation"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-dokumentation` ② | 1 | V3 | DokumentationBereich (47+) | l'ELEMENT RACINE de l'ecran « dokumentation », avec le nom de la vue lui-meme (`data-anker="dokumentation"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/lohn/components/NachweisTab.jsx` — 2 ancre(s), 38 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `lohn-nachweis-buero-baustelle` | 21 | V3 | NachweisTab (309+) | LES DEUX DOCUMENTS INDEPENDANTS du Nachweis (Baustelle et Büro) : `NachweisTab.jsx` porte UNE seule ancre, le champ des taux (`lohn-nachweis-azk`, l.309), et rien ne distingue les deux documents que le lecteur compare. 21 citations |
| `lohn-nachweis-pdf` | 17 | K7, KONTROLLE, V3 | NachweisTab | le bouton de generation du Stundenzettel (PDF Vorlage) et l'etat du document remis |

### `src/modules/anschlaege/components/MaAnschlaege.jsx` — 1 ancre(s), 32 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `mitarbeiter-schwarzes-brett` | 32 | K7, KONTROLLE, V3 | MaAnschlaege | la carte d'un Anschlag, son etat de lecture, et le bouton « gelesen & verstanden » |

### `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx` — 4 ancre(s), 30 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `einsatzleiter-durch-klaerung-lohn` | 15 | K7, KONTROLLE, V3 | DurchfuehrungBoard / Klaerungen | la carte d'une Klaerung du Lohnbuero, sa question, sa reponse et son etat |
| `einsatzleiter-durch-klaerung-ln` | 12 | K7, KONTROLLE, V3 | DurchfuehrungBoard / Klaerungen | la carte d'une Klaerung du LN-Management et son etat |
| `einsatzleiter-durch-zuruecknehmen` | 2 | V3 | DurchfuehrungBoard (263+) | le geste « Feststellung zurücknehmen » : les deux sens du constat sont ancres (`df.durchgefuehrt` l.530, `df.nicht-durchgefuehrt` l.538), SA REPRISE ne l'est pas |
| `chefin-durchfuehrung` | 1 | V3 | DurchfuehrungBoard (263+) | la correction du constat d'une Schicht par la GF — MEME ENDROIT que `einsatzleiter-durch-zuruecknehmen` : une seule pose sert les deux noms de fiche |

### `src/modules/unterkunft/components/UnterkunftHaeuser.jsx` — 4 ancre(s), 29 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `unterkunft-auszieht-heute` | 8 | KONTROLLE, V3 | UnterkunftHaeuser (516+) | le bouton « ↩ auszieht heute » / « Freigegeben ✓ » de la ligne de Belegung |
| `unterkunft-auszug-zuruecknehmen` | 7 | KONTROLLE | UnterkunftHaeuser (523+) | le bouton « ↺ Auszug zurücknehmen » (« Der Auszug war ein Irrtum — die Belegung läuft weiter ») |
| `unterkunft-belegung-datum` | 7 | KONTROLLE | UnterkunftHaeuser (683+) | les deux champs « von » / « bis » du panneau de Belegung, par lesquels un sejour se deplace |
| `unterkunft-zahlung-loeschen-legacy` | 7 | KONTROLLE | UnterkunftHaeuser (565+) | le bouton « × » de suppression d'une Zahlung, et le motif obligatoire qu'il demande (« Zahlung löschen — Grund ist Pflicht ») |

### `src/modules/abwesenheit/components/AbwesenheitenView.jsx` — 4 ancre(s), 25 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `einsatzleiter-freigabe-decider` | 14 | KONTROLLE, V3 | AbwesenheitenView (229-232) | les deux boutons de decision de l'Einsatz-Freigabe (« Freigeben » / « Ablehnen ») et leur champ de motif (l.225) |
| `einsatzleiter-freigabe-zuruecknehmen` | 8 | KONTROLLE, V3 | AbwesenheitenView (278+) | le bouton « ↩ Entscheidung zurücknehmen » de l'Einsatz-Freigabe |
| `chefin-einsatzfreigabe-zurueck` | 2 | V3 | AbwesenheitenView (278+) | le bouton « ↩ Entscheidung zurücknehmen » de l'Einsatz-Freigabe — MEME POSE que `einsatzleiter-freigabe-zuruecknehmen` du lot `kontrolle`, et `AbwesenheitenView.jsx` ne porte toujours aucun `data-anker` |
| `hoch474-abwesenheiten` ② | 1 | V3 | AbwesenheitenView (43+) | l'ELEMENT RACINE de l'ecran « abwesenheiten », avec le nom de la vue lui-meme (`data-anker="abwesenheiten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx` — 3 ancre(s), 25 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-nicht-zurueckgezahlt` | 9 | KONTROLLE, V3 | LeitstandRueckzahlungen (196+) | le bouton « ✗ Nicht zurückgezahlt → fehlendes Geld » |
| `kraftstoff-rueckzahlung-erledigen` | 9 | KONTROLLE, V3 | LeitstandRueckzahlungen (193+) | les deux boutons de solde, « ✓ Zurückgezahlt » (l.193) et « ⚖ Mit Lohn aufgerechnet » (l.194) — la fiche les nomme ensemble |
| `kraftstoff-rueckzahlung-anfordern` | 7 | KONTROLLE | LeitstandRueckzahlungen (116+) | le bouton « ↩ Rückzahlung anfordern » |

### `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` — 3 ancre(s), 22 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `unterkunft-zuordnung-beenden` | 8 | KONTROLLE | UnterkunftZuordnungen (226+) | le bouton « ⏹ beenden » d'une Zuordnung |
| `unterkunft-zuordnung-anlegen` | 7 | KONTROLLE | UnterkunftZuordnungen (294+) | le bouton « Anlegen » du formulaire de Zuordnung, et ses champs « von / bis (leer = offen) » (l.283) et « tatsächlich untergebracht » (l.291) |
| `unterkunft-zuordnung-wieder-oeffnen` | 7 | KONTROLLE | UnterkunftZuordnungen (260+) | le bouton « ↺ wieder öffnen » d'une Zuordnung beendete : un `data-anker` stable a cote du `data-testid={"zuordnung-wieder-" + z.id}` deja present |

### `src/modules/chat/components/DispoChatFaeden.jsx` — 2 ancre(s), 21 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `msgs` ② | 20 | KONTROLLE | DispoChatFaeden (1-393) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="msgs"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-msgs` ② | 1 | V3 | DispoChatFaeden (105+) | l'ELEMENT RACINE de l'ecran « msgs », avec le nom de la vue lui-meme (`data-anker="msgs"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/lohn/components/KlaerungTab.jsx` — 2 ancre(s), 21 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `lohn-klaerung-verwerfen` | 14 | KONTROLLE | KlaerungTab (445+) | le bouton « Fall verwerfen » (l.445), sa confirmation « Fall verworfen » (l.455) et le « Fall wieder öffnen » qui le reprend (l.482) — la corbeille de la Klaerung, dans un fichier qui ne porte AUCUN `data-anker` |
| `lohn-klaerung-freigabe-zurueck` | 7 | KONTROLLE | KlaerungTab (512+) | le bouton « Entscheidung zurücknehmen » qui reprend une liberation (« für Lohn freigegeben » → « geklärt »), et sa confirmation (l.521) |

### `src/modules/abschluss/components/MonatsAbschluss.jsx` — 3 ancre(s), 19 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `master-mois-reouvrir` ① | 12 | K7, KONTROLLE | MonatsAbschluss (220+) | le bouton de reouverture ET la ligne d'etat du mois (offen / geschlossen) qui l'accompagne |
| `lohn-abschluss-oeffnen` ① | 5 | K7, V3 | MonatsAbschluss (220+) | le bouton « Monat wieder oeffnen », son motif obligatoire et le point de restauration |
| `chefin-monat-oeffnen` ① | 2 | V3 | MonatsAbschluss (313+) | la REOUVERTURE du mois : la fermeture est ancree deux fois (`lohn-abschluss-schliessen` l.313, `lohn-abschluss-erzwungen` l.315), le retour ne l'est pas — c'est la meme pose que `master-mois-reouvrir` du lot `kontrolle`, et la meme question de Drehbuch l'accompagne (le lecteur nomme `lohnmonat`, l'ecran qui rend est `monat` ou `lohnauto`) |

### `src/modules/datencenter/components/DatencenterView.jsx` — 2 ancre(s), 18 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `datencenter` ② | 14 | KONTROLLE | DatencenterView (1-807) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="datencenter"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-datencenter` ② | 4 | V3 | DatencenterView (65+) | l'ELEMENT RACINE de l'ecran « datencenter », avec le nom de la vue lui-meme (`data-anker="datencenter"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/koordination/components/GfCockpit.jsx` — 3 ancre(s), 18 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `chefin-bericht-archivieren` | 9 | KONTROLLE, V3 | GfCockpit (933+) | le bouton « 🗂 Archivieren » d'un rapport — il est rendu juste AVANT le « 🗑 » qui, lui, est ancre (l.934), et le commentaire du fichier (l.931) explique qu'il vient avant lui a dessein |
| `chefin-bericht-wiederherstellen` | 8 | KONTROLLE, V3 | GfCockpit (970+) | le bouton de restauration d'un rapport archive (« Bericht wiederherstellen? », l.814) |
| `chefin-ma-ansicht` | 1 | V3 | GfCockpit (634+) | la Mitarbeiter-Ansicht (« regarder par les yeux d'un salarie ») — la SECTION est ancree (`gf.ma-dashboard`, l.634), la bascule de regard non |

### `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` — 3 ancre(s), 18 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-wieder-oeffnen` | 9 | KONTROLLE, V3 | LeitstandAnfragen (392+) | le bouton « ↩ Entscheidung zurücknehmen » qui rouvre un refus, et le « Wieder öffnen » du panneau de motif (l.410) |
| `kraftstoff-freigabe-korrigieren` | 8 | KONTROLLE | LeitstandAnfragen (395+) | le bouton « ✎ Korrigieren » d'une Anfrage deja freigegeben, et les champs « Betrag € » / « Grund (Pflicht) » du panneau (l.401) |
| `chefin-fuel-annehmen` | 1 | V3 | LeitstandAnfragen (441+) | le bouton « Annehmen » d'une Anfrage — IL EST ANCRE (`kraftstoff.anfrage.annehmen`), mais le lecteur de CE lot le lit sous le nom de la CHEFIN alors que la fiche de `kontrolle` le lit sous `kraftstoff-annehmen` : meme bouton, deux noms de fiche. Je le range a poser plutot que de resoudre deux fiches vers une seule ancre sans que la passerelle soit signee |

### `src/modules/lohn/components/LohnabzuegeTab.jsx` — 2 ancre(s), 16 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `lohn-abzuege-kraftstoff-storno` | 15 | KONTROLLE, V3 | LohnabzuegeTab (164+) | le bouton « Entscheidung zurücknehmen » d'une retenue carburant confirmee et son panneau « Grund ist Pflicht / Zurücknehmen » (l.171-173). Le storno du VORSCHUSS, lui, est ancre (`lohn-abzuege.storno-*`, l.567-577) : deux stornos cote a cote, un seul nomme |
| `chefin-lohn-abzuege` | 1 | V3 | LohnabzuegeTab (139+) | l'inscription d'une retenue — « Abzug bestätigen » (l.139) et « Ablehnen » (l.141), nus ; seul le storno du Vorschuss est ancre dans ce fichier (l.567-577) |

### `src/modules/material/components/MaterialVorschlaege.jsx` — 1 ancre(s), 14 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `material-vorschlaege-radar` | 14 | KONTROLLE, V3 | MaterialVorschlaege (138+) | les boutons « Übernehmen » (l.138), « Ablehnen » (l.160) et « Ablehnen & korrigieren » (l.156) d'un Vorschlag du radar — `MaterialVorschlaege.jsx` ne porte AUCUNE ancre sur ses commandes |

### `src/modules/bestaetigung/components/GanzeWocheLeiste.jsx` — 1 ancre(s), 12 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `mitarbeiter-ganze-woche` | 12 | K7, KONTROLLE, V3 | GanzeWocheLeiste | la barre « ganze Woche », son compte de Schichten restantes et son bouton |

### `src/modules/anschlaege/components/SchwarzesBrett.jsx` — 1 ancre(s), 9 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `pm-aushang-veroeffentlichen` | 9 | KONTROLLE, V3 | SchwarzesBrett (266+) | le bouton « Veröffentlichen » d'un Aushang du Schwarzes Brett |

### `src/modules/datencenter/components/DokumentPruefDialog.jsx` — 1 ancre(s), 7 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `verwaltung-datencenter-anfordern` | 7 | KONTROLLE | DokumentPruefDialog (146+) | le bouton « 📨 Dokument anfordern » — SEUL bouton nu d'un dialogue dont les quatre autres commandes sont ancrees (`pruef-gueltig` l.118, `pruef-status` l.124, `pruef-notiz` l.131, `pruef-speichern` l.147) |

### `src/modules/fahrgemeinschaft/components/FgStatistik.jsx` — 1 ancre(s), 7 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `fg-regeln` | 7 | KONTROLLE | FgStatistik (170+) | le bouton « Regeln ändern » et les sept champs du panneau qu'il ouvre — « Umweg-Grenze (km) », « Start-Distanz max. », « Verbrauch (L/100 km) », « Kraftstoffpreis (€/L) », « Mindest-Mitfahrer », « Dienstwagen zuerst » — plus son « Speichern » (l.175-204). `FgStatistik.jsx` ne porte aucune ancre |

### `src/modules/material/components/MaterialLageVerbrauch.jsx` — 2 ancre(s), 6 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `material-lage-cout-pour-rien` | 5 | K7, V3 | MaterialLageVerbrauch | le bloc des pertes et immobilisations, avec son total |
| `material-lage-reutilisation` | 1 | V3 | MaterialLageVerbrauch (1+) | le bloc « Vor dem Neu-Ausgeben » de Lage & Analyse (la reutilisation de ce qui est deja dehors). NOTE : ce fichier porte DEJA une derive connue de ma table — `material-lage-cout-pour-rien` l'y pose et l'ecran `lage` ne le rend pas dans son arbre ; la meme question se posera pour celui-ci, et elle est de Drehbuch |

### `src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx` — 1 ancre(s), 5 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `fg-nicht-optimiert` | 5 | K7, V3 | FgNichtOptimiert | la ligne d'un doublon / voiture vide / conflit Kraftstoff |

### `src/modules/kraftstoff/components/LeitstandZuordnung.jsx` — 3 ancre(s), 5 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-zuordnung-manuell` | 3 | V3 | LeitstandZuordnung (111+) | le bouton « 🛠 Zuordnen » qui rattache un Tankbeleg a une Baustelle, et sa note explicative (l.105) |
| `kraftstoff-zuordnung-aufheben` | 1 | V3 | LeitstandZuordnung (157+) | le bouton « ✕ Zuordnung aufheben » |
| `kraftstoff-zuordnung-auto` | 1 | V3 | LeitstandZuordnung (148+) | « 🔗 Vorschlag übernehmen » (l.148) et « Alle automatischen Vorschläge übernehmen » (l.196) |

### `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx` — 1 ancre(s), 4 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-abweichungen` | 4 | K7, V3 | Leitstand / Bericht | le bloc des ecarts Vorschlag vs gesendet, la ligne d'un conflit et l'etat « kein Konflikt » |

### `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `jg-root` | 1 (dont **0** sur écran) | V3 | null | l'ecran « anmeldung » doit d'abord etre inventorie (aucun composant au registre, aucun dispatch) ; la pose de `jg-root` suivra |

### `src/modules/todo/components/AufgabeSchirm.jsx` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-todos` ① ② | 1 | V3 | AufgabeSchirm | l'ELEMENT RACINE de l'ecran « todos », avec le nom de la vue lui-meme (`data-anker="todos"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

## ④ Les trois paquets, DISJOINTS — pour ANC1, ANC2, ANC3

**Un fichier entier dans un seul paquet, jamais deux lots sur le même fichier** (§3 du
lancement). Ce qui s'équilibre entre les trois est le nombre **D'ENDROITS**, pas les
citations : `VerlaufView.jsx` est un seul endroit pour 537 citations de Drehbuch, et le
monolithe en porte 30 à lui seul sur un total qui en fait 108 — compter en citations aurait
chargé un paquet sans raison de pose. ANC1 s'ouvre par les deux composants partagés
(`RueckwegKnopf`, une **reprise** — sortir l'identité cuite — et `RevisionKnopf`, une pose
neuve) puis par les deux portes de Bericht dont le `data-id` se lève sur la rangée, décision
② du 14.10 (`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`). Le reste se range par un
glouton déterministe : le fichier le plus lourd d'abord, toujours au paquet le plus léger.

| paquet | fichiers | endroits | noms | citations |
|---|---|---|---|---|
| **ANC1** | 25 | 36 | 134 | 2 315 |
| **ANC2** | 7 | 36 | 105 | 1 044 |
| **ANC3** | 21 | 36 | 139 | 1 367 |

### ANC1 — 25 fichier(s), 36 endroit(s), 2 315 citation(s)

Le détail de chaque fichier (noms cités, composant, ce qu'il faut pouvoir lire) est à la
section ③ ci-dessus.

| fichier | endroits | citations |
|---|---|---|
| `src/modules/verwaltung/components/RueckwegKnopf.jsx` | 1 | 135 |
| `src/modules/kraftstoff/components/RevisionKnopf.jsx` | 1 | 43 |
| `src/modules/koordination/components/TeamleiterBereich.jsx` | 3 | 100 |
| `src/modules/koordination/components/GfCockpit.jsx` | 1 | 18 |
| `src/modules/statistik/components/StatistikBereich.jsx` | 4 | 416 |
| `src/modules/diagnose/components/DiagnoseView.jsx` | 4 | 79 |
| `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` | 3 | 58 |
| `src/modules/unterkunft/components/UnterkunftBereich.jsx` | 2 | 39 |
| `src/modules/verlauf/components/VerlaufView.jsx` | 1 | 537 |
| `src/modules/dateien/components/BaustellenPostfach.jsx` | 1 | 311 |
| `src/modules/lohn/components/BueroTab.jsx` | 1 | 105 |
| `src/modules/verwaltung/components/BestaetigungenTab.jsx` | 1 | 94 |
| `src/modules/kraftstoff/components/LeitstandBelege.jsx` | 1 | 83 |
| `src/modules/material/components/MaterialMaBereich.jsx` | 1 | 59 |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx` | 1 | 44 |
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` | 1 | 38 |
| `src/modules/lohn/components/NachweisTab.jsx` | 1 | 38 |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx` | 1 | 29 |
| `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx` | 1 | 25 |
| `src/modules/lohn/components/KlaerungTab.jsx` | 1 | 21 |
| `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` | 1 | 18 |
| `src/modules/bestaetigung/components/GanzeWocheLeiste.jsx` | 1 | 12 |
| `src/modules/fahrgemeinschaft/components/FgStatistik.jsx` | 1 | 7 |
| `src/modules/kraftstoff/components/LeitstandZuordnung.jsx` | 1 | 5 |
| `src/modules/todo/components/AufgabeSchirm.jsx` | 1 | 1 |

### ANC2 — 7 fichier(s), 36 endroit(s), 1 044 citation(s)

Le détail de chaque fichier (noms cités, composant, ce qu'il faut pouvoir lire) est à la
section ③ ci-dessus.

| fichier | endroits | citations |
|---|---|---|
| `src/legacy/App.jsx` | 30 | 968 |
| `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` | 1 | 22 |
| `src/modules/abschluss/components/MonatsAbschluss.jsx` | 1 | 19 |
| `src/modules/lohn/components/LohnabzuegeTab.jsx` | 1 | 16 |
| `src/modules/anschlaege/components/SchwarzesBrett.jsx` | 1 | 9 |
| `src/modules/material/components/MaterialLageVerbrauch.jsx` | 1 | 6 |
| `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx` | 1 | 4 |

### ANC3 — 21 fichier(s), 36 endroit(s), 1 367 citation(s)

Le détail de chaque fichier (noms cités, composant, ce qu'il faut pouvoir lire) est à la
section ③ ci-dessus.

| fichier | endroits | citations |
|---|---|---|
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx` | 8 | 275 |
| `src/modules/lohn/components/LohnBereich.jsx` | 4 | 90 |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | 3 | 129 |
| `src/modules/ln/components/LnManagementView.jsx` | 2 | 141 |
| `src/modules/material/components/MaterialVerfolgung.jsx` | 2 | 65 |
| `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx` | 2 | 30 |
| `src/modules/chat/components/MaChatSchichten.jsx` | 1 | 120 |
| `src/modules/antraege/components/MaSonstigeAntraege.jsx` | 1 | 104 |
| `src/modules/notation/components/StellungnahmeBereich.jsx` | 1 | 88 |
| `src/modules/fahrgemeinschaft/components/FgProbleme.jsx` | 1 | 80 |
| `src/modules/projekte/components/ProjekteBereich.jsx` | 1 | 45 |
| `src/modules/statistik/components/WirtschaftCockpit.jsx` | 1 | 39 |
| `src/modules/dokumentation/components/DokumentationBereich.jsx` | 1 | 38 |
| `src/modules/anschlaege/components/MaAnschlaege.jsx` | 1 | 32 |
| `src/modules/abwesenheit/components/AbwesenheitenView.jsx` | 1 | 25 |
| `src/modules/chat/components/DispoChatFaeden.jsx` | 1 | 21 |
| `src/modules/datencenter/components/DatencenterView.jsx` | 1 | 18 |
| `src/modules/material/components/MaterialVorschlaege.jsx` | 1 | 14 |
| `src/modules/datencenter/components/DokumentPruefDialog.jsx` | 1 | 7 |
| `src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx` | 1 | 5 |
| `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json` | 1 | 1 |

