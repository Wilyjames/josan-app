# LAUF 4 · LES ANCRES D’APP À POSER — LES TROIS LOTS, GROUPÉES PAR FICHIER SOURCE

**Ce fichier est une EXTRACTION, pas une source.** Il est engendré depuis les trois tables
vérifiées par `node scripts/v10/lauf4/leser-anker-poser.mjs`. Il remplace
`ANKER-APP-A-POSER-K7.md`, qui ne couvrait qu’un lot sur trois.

| table | tête de la mesure | noms | citations |
|---|---|---|---|
| `ANKER-LECTEUR-K7` (woche3 + stoerung) | `30855b13d` | 16 | 51 |
| `ANKER-LECTEUR-KONTROLLE` (kontrolle) | `30855b13d` | 86 | 776 |
| `ANKER-LECTEUR-V3` (v3) | `30855b13d` | 195 | 1 096 |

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
| `data-anker="…"` littéral | 2 897 |
| dont au schéma K16 (`data-id` à côté) | 120 |
| `data-anker={… + …}` **cuite** | 227 |
| `data-testid={… + …}` **cuite** | 55 |

La forme cuite existe donc déjà — `SonstigeAntraegeBereich.jsx:164` en est l’exemple cité par la
coordination. Elle n’est pas à défaire dans cette fenêtre ; elle n’est pas non plus à recopier
dans une pose neuve.

## Le compte

| | |
|---|---|
| lignes dans les trois tables | 297 |
| noms distincts | 245 |
| dont cités dans plus d’un lot | 49 |
| **ancres d’app à poser** | **114 noms, 772 citations** |
| dont sur un écran que le Drehbuch ne déclare pas sans écran | **771** |
| sur | 25 fichiers, **51 endroits** |

Un nom cité dans deux lots est **une seule pose**. Les 114 noms à poser ne font que
**51 endroits** : c’est le volume réel de la fenêtre, pas le nombre de lignes.

## `hoch474-*` n’est pas une ancre : c’est l’id d’une recette (47 nom(s) dans ce tas)

Mesuré (CET, 15.10) : **3** occurrences dans `src/` hors bancs, **les trois en commentaire**
(deux écrivent le mot « recette ») ; **77** fois comme `"id"` dans `src/diagnose/*.json` ;
**zéro** `data-anker=`/`data-testid=`. C’est l’ID d’une **recette** de l’écran P5
(`scripts/v10/register-schirme-p5.mjs`), pas un attribut du DOM — ne le cherchez pas comme tel.
Chaque nom `hoch474-*` de ce document **partage déjà** la pose de l’écran qu’il vise (sa ligne
dans ① ou ② ci-dessous le dit), jamais une pose à lui tout seul.

## Les noms que l’app fixait et ne rendait pas : POSÉS

Il n’en reste aucun. Les dix que `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:876-888`) et
`REF_TABELLEN` (`src/modules/todo/aufgabe.js:102-120`) nommaient sans qu’aucun composant les
rende sont posés dans `src/` par la fenêtre « Ancres d’app ».

## ① D’abord : les 3 composants **partagés** — 3 poses pour 6 noms

Un composant qui a son propre fichier et qui est rendu depuis plusieurs endroits : **la pose y est
une seule ligne**, et c’est précisément là que l’identité doit voyager à côté de l’ancre, sinon la
même prise désigne tous ses appels à la fois. Les appels sont comptés dans `src/` hors bancs.

| composant | appels | dont **identité cuite** dans la prise | noms couverts | citations |
|---|---|---|---|---|
| `src/modules/todo/components/AufgabeSchirm.jsx` | 2 | 0 | 1 | 1 |
| `src/modules/dateien/components/BaustellenPostfach.jsx` | 2 | 0 | 2 | 42 |
| `src/modules/diagnose/components/DiagnoseView.jsx` | 2 | 0 | 3 | 8 |

### `AufgabeSchirm` — 2 appel(s), 1 nom(s), 1 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `hoch474-todos` | 1 | V3 |

Appels :

- `src/legacy/App.jsx:6122`
- `src/lib/profil-laden.js:56`

Ce qu’il faut pouvoir lire : l'ELEMENT RACINE de l'ecran « todos », avec le nom de la vue lui-meme (`data-anker="todos"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja

### `BaustellenPostfach` — 2 appel(s), 2 nom(s), 42 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `objekt` | 38 | KONTROLLE |
| `hoch474-postfach` | 4 | V3 |

Appels :

- `src/legacy/App.jsx:12195`
- `src/legacy/App.jsx:5935`

Ce qu’il faut pouvoir lire : la piece archivee d'une Baustelle supprimee (son entree dans state:dateien_archiv, avec entfallenGrund), et les trois poses soeurs nommees au motif : la reclamation refermee (LnManagementView), les echeances du plan engendre (UnterkunftVertraege), l'Antrag en corbeille (SonstigeAntraegeBereich)

### `DiagnoseView` — 2 appel(s), 3 nom(s), 8 citation(s)

| nom cité | cit. | lots |
|---|---|---|
| `hoch474-diagnose` | 4 | V3 |
| `master-backup-rueckgaengig` | 2 | V3 |
| `master-lese-umschalter` | 2 | V3 |

Appels :

- `src/legacy/App.jsx:5945`
- `src/legacy/App.jsx:5945`

Ce qu’il faut pouvoir lire : l'ELEMENT RACINE de l'ecran « diagnose », avec le nom de la vue lui-meme (`data-anker="diagnose"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja

## ② Ensuite : les 49 **racines d’écran** à nommer — 30 poses

Ces noms n’affirment pas qu’un élément est là : ils affirment que **l’écran est affiché**. La
surface est donc l’élément racine de l’écran, portant le nom de la vue lui-même
(`data-anker="plan"`), comme `BilanzSchirm.jsx:39` et les 16 écrans P5 le font déjà. Désigner à la
place une ancre quelconque de l’écran serait un **faux couvert** — la faute de `note_navg` au LAUF 3.

Les 49 noms ne font que **30 poses** : plusieurs recettes visent le même écran.

| fichier · composant | noms | citations | noms cités |
|---|---|---|---|
| `src/modules/statistik/components/StatistikBereich.jsx` · StatistikBereich | 4 | 32 | `rentab` (14)<br>`hoch474-rentab` (10)<br>`hoch474-defizit` (4)<br>`hoch474-statzuord` (4) |
| `src/modules/unterkunft/components/UnterkunftBereich.jsx` · UnterkunftBereich | 2 | 32 | `unterkunft` (28)<br>`hoch474-unterkunft` (4) |
| `src/legacy/App.jsx` · MaterialView | 2 | 25 | `material` (21)<br>`hoch474-material` (4) |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx` · FuhrparkBereich | 5 | 13 | `hoch474-fzprotokoll` (4)<br>`hoch474-fzzuord` (4)<br>`hoch474-fzfahrten` (3)<br>`hoch474-fzfuehrerschein` (1)<br>`hoch474-fzpostfach` (1) |
| `src/modules/koordination/components/TeamleiterBereich.jsx` · TeamleiterBereich | 4 | 13 | `hoch474-koord` (4)<br>`hoch474-todosall` (4)<br>`hoch474-ziele` (4)<br>`hoch474-ueberwachung` (1) |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` · VerwaltungBereich | 4 | 10 | `hoch474-dokumente` (4)<br>`hoch474-medizinisch` (4)<br>`hoch474-bestaetigungen` (1)<br>`hoch474-kosten` (1) |
| `src/legacy/App.jsx` · MA | 3 | 9 | `hoch474-ma-antr` (4)<br>`hoch474-ma-plan` (4)<br>`hoch474-ma-material` (1) |
| `src/legacy/App.jsx` · PlanEdit | 2 | 5 | `hoch474-plan` (4)<br>`hoch474-wochenplan-woche` (1) |
| `src/legacy/App.jsx` · WeekPicker | 2 | 5 | `hoch474-durchfuehrung` (4)<br>`hoch474-wa` (1) |
| `src/legacy/App.jsx` · KraftstoffFuelView | 1 | 4 | `hoch474-fuel` (4) |
| `src/legacy/App.jsx` · LohnMonatView | 1 | 4 | `hoch474-lohnmonat` (4) |
| `src/legacy/App.jsx` · LohnSaetzeView | 1 | 4 | `hoch474-loehne` (4) |
| `src/legacy/App.jsx` · LohnView | 1 | 4 | `hoch474-lohn` (4) |
| `src/legacy/App.jsx` · MatVerfolgungStandalone | 1 | 4 | `hoch474-matverfolgung` (4) |
| `src/legacy/App.jsx` · SpeicherView | 1 | 4 | `hoch474-speicher` (4) |
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` · UnbestaetigtBoard | 1 | 4 | `hoch474-unbest` (4) |
| `src/modules/dateien/components/BaustellenPostfach.jsx` · BaustellenPostfach | 1 | 4 | `hoch474-postfach` (4) |
| `src/modules/datencenter/components/DatencenterView.jsx` · DatencenterView | 1 | 4 | `hoch474-datencenter` (4) |
| `src/modules/diagnose/components/DiagnoseView.jsx` · DiagnoseView | 1 | 4 | `hoch474-diagnose` (4) |
| `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` · FahrgemeinschaftBereich | 1 | 4 | `hoch474-fahrgemeinschaft` (4) |
| `src/modules/lohn/components/LohnBereich.jsx` · LohnBereich | 1 | 4 | `hoch474-lohnauto` (4) |
| `src/modules/projekte/components/ProjekteBereich.jsx` · ProjekteBereich | 1 | 4 | `hoch474-projekte` (4) |
| `src/legacy/App.jsx` · ShowroomView | 1 | 2 | `hoch474-showroom` (2) |
| `src/legacy/App.jsx` · Antraege | 1 | 1 | `hoch474-antr` (1) |
| `src/legacy/App.jsx` · FinanzenView | 1 | 1 | `hoch474-finanzen` (1) |
| `src/legacy/App.jsx` · MonatView | 1 | 1 | `hoch474-monat` (1) |
| `src/legacy/App.jsx` · QuartalView | 1 | 1 | `hoch474-quartal` (1) |
| `src/legacy/App.jsx` · Stammdaten | 1 | 1 | `hoch474-stamm` (1) |
| `src/modules/abwesenheit/components/AbwesenheitenView.jsx` · AbwesenheitenView | 1 | 1 | `hoch474-abwesenheiten` (1) |
| `src/modules/todo/components/AufgabeSchirm.jsx` · AufgabeSchirm | 1 | 1 | `hoch474-todos` (1) |

## ③ Puis : toutes les poses, par fichier source

La liste est **complète** : les poses déjà vues en ① et ② y reparaissent, marquées, pour qu’un
fichier ouvert une fois le soit pour tout ce qu’il porte.

### `src/legacy/App.jsx` — 39 ancre(s), 150 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `material` ② | 21 | KONTROLLE | MaterialView (15312-15850) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="material"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `mitarbeiter-unterkunft` | 17 | K7, KONTROLLE, V3 | MaProfil / bloc Meine Unterkunft | la carte du logement : nom, adresse, periode, etat (beendet) |
| `statistiker-finanzen-rechnung` | 10 | K7, V3 | FinanzenView | la ligne d'un Kasten avec sa Rechnungs-Nr. et son montant |
| `master-einladen` | 8 | V3 | Stammdaten (17958+) | le bouton « Einladen » de Team & Rollen (l.17958, et l'etat « einladbar » l.18690) |
| `material-artikel-anlegen` | 7 | KONTROLLE, V3 | MaterialView (15441+) | la creation d'une fiche d'inventaire (« Artikel gespeichert ») dans Bestand & Radar — les trois volets du Material sont ancres (`mat-volet-woche`, `-bestand`, `-verbrauch`, l.15509-15517), aucune commande ne l'est |
| `material-artikel-supprimer` | 7 | KONTROLLE | MaterialView (15467+) | la suppression d'un article de l'inventaire (« Artikel wirklich aus dem Inventar entfernen? ») et son motif obligatoire |
| `unterkunft-msgs` | 5 | K7, V3 | MsgsView | le fil d'un sujet Unterkunft et sa ligne de message |
| `hoch474-durchfuehrung` ② | 4 | V3 | WeekPicker (3428+) | l'ELEMENT RACINE de l'ecran « durchfuehrung », avec le nom de la vue lui-meme (`data-anker="durchfuehrung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fuel` ② | 4 | V3 | KraftstoffFuelView (14940+) | l'ELEMENT RACINE de l'ecran « fuel », avec le nom de la vue lui-meme (`data-anker="fuel"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-loehne` ② | 4 | V3 | LohnSaetzeView (14147+) | l'ELEMENT RACINE de l'ecran « loehne », avec le nom de la vue lui-meme (`data-anker="loehne"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-lohn` ② | 4 | V3 | LohnView (13785+) | l'ELEMENT RACINE de l'ecran « lohn », avec le nom de la vue lui-meme (`data-anker="lohn"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-lohnmonat` ② | 4 | V3 | LohnMonatView (16556+) | l'ELEMENT RACINE de l'ecran « lohnmonat », avec le nom de la vue lui-meme (`data-anker="lohnmonat"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-antr` ② | 4 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-antr », avec le nom de la vue lui-meme (`data-anker="ma-antr"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-plan` ② | 4 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-plan », avec le nom de la vue lui-meme (`data-anker="ma-plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-material` ② | 4 | V3 | MaterialView (15506+) | l'ELEMENT RACINE de l'ecran « material », avec le nom de la vue lui-meme (`data-anker="material"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-matverfolgung` ② | 4 | V3 | MatVerfolgungStandalone | l'ELEMENT RACINE de l'ecran « matverfolgung », avec le nom de la vue lui-meme (`data-anker="matverfolgung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-plan` ② | 4 | V3 | PlanEdit (9800+) | l'ELEMENT RACINE de l'ecran « plan », avec le nom de la vue lui-meme (`data-anker="plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-speicher` ② | 4 | V3 | SpeicherView (14831+) | l'ELEMENT RACINE de l'ecran « speicher », avec le nom de la vue lui-meme (`data-anker="speicher"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `kraftstoff-whatsapp-bericht` | 4 | V3 | KraftstoffFuelView (15187+) | les deux boutons de rapport WhatsApp — « 📲 Bericht » hebdomadaire (l.15187) et « WhatsApp Monats-Bericht » (l.15195) — avec leur « Kopieren » (l.15196) |
| `kraftstoff-auswertung-berechnen` | 3 | V3 | KraftstoffFuelView (15186+) | le bouton « berechnen » / « ↻ neu » de la table hebdomadaire de l'Auswertung |
| `verwaltung-stamm-nouveau-mitarbeiter` | 3 | V3 | Stammdaten (19201+) | l'entree d'un nouvel homme aux Stammdaten — le tableau « Name / Startpunkt / … » (l.19201) et sa ligne de creation |
| `hoch474-showroom` ② | 2 | V3 | ShowroomView (18108+) | l'ELEMENT RACINE de l'ecran « showroom », avec le nom de la vue lui-meme (`data-anker="showroom"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `material-kaskade-storno` | 2 | V3 | MaterialView (15523+) | le bandeau « 🚨 MATERIAL-AUSGANG ANNULLIERT » de la cascade (rendu deux fois, l.15523 et l.15817) : le lecteur lit l'annonce, qui n'a aucune ancre |
| `statistiker-socle-lecture` | 2 | V3 | PlanEdit (9932+) | la lecture seule du socle (Wochenplan, Baustellen-Postfach, Datencenter) : le bandeau d'outils `kasten.werkzeug` (l.9932) EST ancre, mais rien ne nomme l'etat « lecture seule » que le lecteur veut constater |
| `einsatzleiter-cockpit-ist-zeiten` | 1 | V3 | CockpitView (6457+) | la confirmation des Ist-Zeiten hors tournee (« Ist-Zeiten bestätigen? », l.6457) |
| `hoch474-antr` ② | 1 | V3 | Antraege (13402+) | l'ELEMENT RACINE de l'ecran « antr », avec le nom de la vue lui-meme (`data-anker="antr"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-finanzen` ② | 1 | V3 | FinanzenView (17160+) | l'ELEMENT RACINE de l'ecran « finanzen », avec le nom de la vue lui-meme (`data-anker="finanzen"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ma-material` ② | 1 | V3 | MA (19572+) | l'ELEMENT RACINE de l'ecran « ma-material », avec le nom de la vue lui-meme (`data-anker="ma-material"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-monat` ② | 1 | V3 | MonatView (12466+) | l'ELEMENT RACINE de l'ecran « monat », avec le nom de la vue lui-meme (`data-anker="monat"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-quartal` ② | 1 | V3 | QuartalView (12609+) | l'ELEMENT RACINE de l'ecran « quartal », avec le nom de la vue lui-meme (`data-anker="quartal"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-stamm` ② | 1 | V3 | Stammdaten (18828+) | l'ELEMENT RACINE de l'ecran « stamm », avec le nom de la vue lui-meme (`data-anker="stamm"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-wa` ② | 1 | V3 | WeekPicker (3428+) | l'ELEMENT RACINE de l'ecran « wa », avec le nom de la vue lui-meme (`data-anker="wa"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-wochenplan-woche` ② | 1 | V3 | PlanEdit (9800+) | l'ELEMENT RACINE de l'ecran « plan », avec le nom de la vue lui-meme (`data-anker="plan"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja — LA MEME POSE que `plan` et `hoch474-plan` |
| `kraftstoff-parametres` | 1 | V3 | KraftstoffFuelView (15209+) | les parametres de l'Auswertung — « Monats-Budget € » (l.15209) et les adresses |
| `lohn-verlauf-exports` | 1 | K7 | LohnView (13733-13827) | le bloc Mitarbeiter-Verlauf et ses trois boutons d'export |
| `material-bedarf-historie` | 1 | V3 | MaterialView (15589+) | le bouton « 📋 Bedarf aus der Historie » (la prevision proposee) et les « alle übernehmen » / « übernehmen » qui le suivent (l.15606-15618) |
| `material-message-equipe-jour` | 1 | V3 | MatTeamMsg (15249+) | le message au jour a l'equipe — le composant `MatTeamMsg` (defini l.15249, rendu l.15617) ne porte aucune ancre |
| `material-woche-position-editer` | 1 | V3 | MaterialView (15583+) | l'edition d'une position de la semaine et son « Position löschen » (« Die Zeile … », l.15583) |
| `mitarbeiter-neue-version` | 1 | V3 | MA (3377+) | l'annonce d'une nouvelle version (mise a jour sans geste, service worker) — rien ne la nomme |

### `src/modules/statistik/components/StatistikBereich.jsx` — 7 ancre(s), 96 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `chefin-rentab-defizit` | 45 | K7, V3 | RentabilitaetTab (905-1280) | la ligne de chantier et ses cellules Erloes / Stunden / Satz |
| `rentab` ② | 14 | KONTROLLE | StatistikBereich (1-1915) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="rentab"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `statistiker-kostenmodell-aendern` | 12 | KONTROLLE, V3 | StatistikBereich (834+) | le bouton « Übernehmen » / « Änderung übernehmen » du panneau du haut de la Kosten-Zuordnung (l.834-840) |
| `hoch474-rentab` ② | 10 | V3 | StatistikBereich (205+) | l'ELEMENT RACINE de l'ecran « rentab », avec le nom de la vue lui-meme (`data-anker="rentab"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `statistiker-masse-ablehnen` | 7 | KONTROLLE | StatistikBereich (539+) | les deux boutons de refus en masse — « Alle ablehnen → pauschal » (l.539) et « Auswahl ablehnen → pauschal » (l.546) |
| `hoch474-defizit` ② | 4 | V3 | StatistikBereich (205+) | l'ELEMENT RACINE de l'ecran « defizit », avec le nom de la vue lui-meme (`data-anker="defizit"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-statzuord` ② | 4 | V3 | StatistikBereich (205+) | l'ELEMENT RACINE de l'ecran « statzuord », avec le nom de la vue lui-meme (`data-anker="statzuord"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/kraftstoff/components/LeitstandBelege.jsx` — 4 ancre(s), 83 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-tankbeleg-pruefen` | 51 | KONTROLLE, V3 | LeitstandBelege (165+) | LE BLOC DE PRUEFUNG ENTIER (l.165-178) : la fiche en nomme trois branches — « Eingabe behalten », « OCR übernehmen », « Korrigieren » — et SEULE LA PREMIERE est ancree (`kraftstoff.beleg-uebernehmen`, l.165). Resoudre vers elle serait un faux couvert : le lecteur qui demande la Pruefung ne pourrait designer ni l'OCR (l.169) ni la correction (l.173) |
| `kraftstoff-lohnabzug-vorschlagen` | 16 | KONTROLLE, V3 | LeitstandBelege (529+) | le bouton « 💶 Vom Lohn abziehen » (« An die Lohnbuchhaltung gemeldet » une fois fait) |
| `kraftstoff-belegverlust` | 9 | KONTROLLE, V3 | LeitstandBelege (321+) | le bouton « 🚫 Beleg verloren » et le « Verlust erfassen » du panneau qu'il ouvre (l.329) |
| `kraftstoff-aufrechnung` | 7 | KONTROLLE | LeitstandBelege (510+) | la case « Aufrechnung freigeschaltet », cochee par le Mitarbeiter |

### `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` — 6 ancre(s), 51 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `fg-einsteigen` | 13 | K7, KONTROLLE | onglet Fahrten (308+) | la liste des passagers d'une Fahrt et le geste « Einsteigen » |
| `fg-fahrt-anlegen` | 13 | K7, KONTROLLE | onglet Fahrten (308+) | la ligne d'une Fahrt (date, vehicule, conducteur) et le bouton « + Fahrt anlegen » |
| `fg-fahrt-wiederherstellen` | 8 | K7, KONTROLLE | onglet Fahrten / Papierkorb (495+) | le bloc Papierkorb, ses lignes et le bouton « Wiederherstellen » |
| `fg-fahrt-loeschen` | 7 | KONTROLLE | FahrgemeinschaftBereich (397+) | le bouton de suppression d'une Fahrt et sa confirmation « Fahrt wirklich löschen? ». Les cinq ancres du fichier nomment les ONGLETS (`fg.reiter-*`, l.264-269), aucune ne nomme une commande |
| `fg-aussteigen` | 6 | KONTROLLE | FahrgemeinschaftBereich (385+) | le bouton « aussteigen » de la liste des Mitfahrer (son pendant « Einsteigen » est nu lui aussi, l.375) |
| `hoch474-fahrgemeinschaft` ② | 4 | V3 | FahrgemeinschaftBereich (258+) | l'ELEMENT RACINE de l'ecran « fahrgemeinschaft », avec le nom de la vue lui-meme (`data-anker="fahrgemeinschaft"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/lohn/components/BueroTab.jsx` — 1 ancre(s), 48 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `lohn-buero-pruefen` | 48 | KONTROLLE, V3 | BueroTab (829+) | LE « VALIDER TOUT LE MOIS » : la fiche nomme DEUX gestes — valider une ligne (`pruefen`) et valider le mois (`monatPruefen`) — et seul le premier est ancre (`lohn.buero.pruefen`, l.649). Le bouton « Alle Einträge des Monats validieren » (l.829) est nu : resoudre ce nom vers l'ancre de la ligne serait un faux couvert, le lecteur ne pourrait pas designer le mois |

### `src/modules/unterkunft/components/UnterkunftVertraege.jsx` — 6 ancre(s), 43 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `unterkunft-vertrag-anlegen` | 8 | KONTROLLE, V3 | UnterkunftVertraege (343+) | le bouton « Anlegen » du formulaire de contrat, et les champs qu'il valide (« von / bis », « Miete €/Monat », « Nebenkosten », « Kaution », « Zyklus », « Kündigungsfrist », l.327-337) |
| `unterkunft-faelligkeit-loeschen` | 7 | KONTROLLE | UnterkunftVertraege (288+) | le bouton « 🗑 löschen » d'une Fälligkeit (« Diese Fälligkeit wurde versehentlich angelegt ») |
| `unterkunft-regeln` | 7 | KONTROLLE | UnterkunftVertraege (367+) | le bouton « Regeln ändern », le champ « Vertragswarnung Tage vorher » (l.377) et le « Speichern » du panneau (l.384) |
| `unterkunft-vertrag-beenden` | 7 | KONTROLLE | UnterkunftVertraege (300+) | le bouton « ⏹ Vertrag beenden » |
| `unterkunft-vertrag-wieder-oeffnen` | 7 | KONTROLLE | UnterkunftVertraege (306+) | le bouton « ↺ Vertrag wieder öffnen » (« Der Vertrag wurde irrtümlich beendet — die Miete läuft weiter ») |
| `unterkunft-zahlung-korrigieren` | 7 | KONTROLLE | UnterkunftVertraege (283+) | le bouton de correction du montant paye (« Der eingetragene Ist-Betrag war falsch — Soll und Verlauf bleiben ») |

### `src/modules/dateien/components/BaustellenPostfach.jsx` — 2 ancre(s), 42 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `objekt` ① | 38 | KONTROLLE | BaustellenPostfach | la piece archivee d'une Baustelle supprimee (son entree dans state:dateien_archiv, avec entfallenGrund), et les trois poses soeurs nommees au motif : la reclamation refermee (LnManagementView), les echeances du plan engendre (UnterkunftVertraege), l'Antrag en corbeille (SonstigeAntraegeBereich) |
| `hoch474-postfach` ① ② | 4 | V3 | BaustellenPostfach (95+) | l'ELEMENT RACINE de l'ecran « postfach », avec le nom de la vue lui-meme (`data-anker="postfach"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/lohn/components/LohnBereich.jsx` — 4 ancre(s), 42 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `lohn-klaerung-geklaert` | 14 | K7, KONTROLLE, V3 | onglet Lohn automatisch / bloc Klaerung | le geste « geklaert » et l'etat resultant |
| `einsatzleiter-lohn-suivi-lecture` | 13 | K7, V3 | onglet Lohn automatisch / table Baustelle | la ligne d'un homme en lecture Einsatzleiter (heures, chantier), SANS le taux |
| `lohn-klaerung-anlegen` | 11 | K7, KONTROLLE, V3 | onglet Lohn automatisch / bloc Klaerung | le bouton « Klaerung erforderlich » et la carte du cas cree |
| `hoch474-lohnauto` ② | 4 | V3 | LohnBereich (259+) | l'ELEMENT RACINE de l'ecran « lohnauto », avec le nom de la vue lui-meme (`data-anker="lohnauto"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/unterkunft/components/UnterkunftBereich.jsx` — 2 ancre(s), 32 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `unterkunft` ② | 28 | KONTROLLE | UnterkunftBereich (1-363) | l'ELEMENT RACINE de l'ecran, avec le nom de la vue lui-meme (`data-anker="unterkunft"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-unterkunft` ② | 4 | V3 | UnterkunftBereich | l'ELEMENT RACINE de l'ecran « unterkunft », avec le nom de la vue lui-meme (`data-anker="unterkunft"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/koordination/components/TeamleiterBereich.jsx` — 7 ancre(s), 30 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `chefin-ziel-pruefen` | 8 | V3 | TeamleiterBereich (1191+) | les boutons qui TRANCHENT un Ziel — « Abschließen » (l.1191), « Unzureichend » (l.1192) et les trois etats « erreicht / verfehlt / offen » (l.1194-1196) — tous nus, comme « Ziel anlegen » (l.1285) et « Löschen » (l.1203). 8 citations |
| `teamleiter-aufgabe-pruefung` | 8 | K7, V3 | AlleAufgaben (880+) | les deux gestes de verification d'une tache et l'etat resultant |
| `hoch474-koord` ② | 4 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « koord », avec le nom de la vue lui-meme (`data-anker="koord"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-todosall` ② | 4 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « todosall », avec le nom de la vue lui-meme (`data-anker="todosall"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ziele` ② | 4 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « ziele », avec le nom de la vue lui-meme (`data-anker="ziele"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-ueberwachung` ② | 1 | V3 | TeamleiterBereich (263+) | l'ELEMENT RACINE de l'ecran « ueberwachung », avec le nom de la vue lui-meme (`data-anker="ueberwachung"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `teamleiter-eskalation-aufgabe-fallige` | 1 | V3 | TeamleiterBereich (1342+) | l'escalade automatique d'une tache apres 24 h sans reponse. CE NOM EST AU REGISTRE `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:885`) et la fenetre d'ancres en a pose DIX de cette famille au train 65 — celui-ci N'EN FAIT PAS PARTIE : il reste cite par le registre et rendu nulle part. C'est le onzieme du meme defaut, et je le signale a ce titre |

### `src/modules/unterkunft/components/UnterkunftHaeuser.jsx` — 4 ancre(s), 29 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `unterkunft-auszieht-heute` | 8 | KONTROLLE, V3 | UnterkunftHaeuser (516+) | le bouton « ↩ auszieht heute » / « Freigegeben ✓ » de la ligne de Belegung |
| `unterkunft-auszug-zuruecknehmen` | 7 | KONTROLLE | UnterkunftHaeuser (523+) | le bouton « ↺ Auszug zurücknehmen » (« Der Auszug war ein Irrtum — die Belegung läuft weiter ») |
| `unterkunft-belegung-datum` | 7 | KONTROLLE | UnterkunftHaeuser (683+) | les deux champs « von » / « bis » du panneau de Belegung, par lesquels un sejour se deplace |
| `unterkunft-zahlung-loeschen-legacy` | 7 | KONTROLLE | UnterkunftHaeuser (565+) | le bouton « × » de suppression d'une Zahlung, et le motif obligatoire qu'il demande (« Zahlung löschen — Grund ist Pflicht ») |

### `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx` — 3 ancre(s), 25 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-nicht-zurueckgezahlt` | 9 | KONTROLLE, V3 | LeitstandRueckzahlungen (196+) | le bouton « ✗ Nicht zurückgezahlt → fehlendes Geld » |
| `kraftstoff-rueckzahlung-erledigen` | 9 | KONTROLLE, V3 | LeitstandRueckzahlungen (193+) | les deux boutons de solde, « ✓ Zurückgezahlt » (l.193) et « ⚖ Mit Lohn aufgerechnet » (l.194) — la fiche les nomme ensemble |
| `kraftstoff-rueckzahlung-anfordern` | 7 | KONTROLLE | LeitstandRueckzahlungen (116+) | le bouton « ↩ Rückzahlung anfordern » |

### `src/modules/material/components/MaterialMaBereich.jsx` — 4 ancre(s), 22 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `material-ma-mein-verlauf` | 13 | K7, V3 | MaterialMaBereich | la ligne de « Mein Verlauf » : article, quantite encore detenue, etat de la restitution |
| `material-ma-uebergabe-bestaetigen` | 4 | V3 | MaterialMaBereich (290+) | la confirmation de remise sur le chantier : « Ja, alles erhalten » (l.290), « Nur teilweise … » (l.299) et le couple « Angenommen / Abgelehnt (geht zurück) » (l.239) |
| `material-ma-rueckgabe-einreichen` | 3 | V3 | MaterialMaBereich (413+) | le bouton « ↩ Ins Lager zurückbringen » de la liste « Noch bei mir », et le panneau d'etat qu'il ouvre (« Zustand bei Rückgabe », « Foto des zurückgegebenen Materials », l.610-616) |
| `material-ma-mitnehmen` | 2 | V3 | MaterialMaBereich (566+) | le bouton « ➡ Mitnehmen (auf die Baustelle) » et les champs qu'il demande — « Menge », « Zustand bei Mitnahme », « Dokumentation / Notiz » (l.582-588) |

### `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` — 2 ancre(s), 17 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-wieder-oeffnen` | 9 | KONTROLLE, V3 | LeitstandAnfragen (392+) | le bouton « ↩ Entscheidung zurücknehmen » qui rouvre un refus, et le « Wieder öffnen » du panneau de motif (l.410) |
| `kraftstoff-freigabe-korrigieren` | 8 | KONTROLLE | LeitstandAnfragen (395+) | le bouton « ✎ Korrigieren » d'une Anfrage deja freigegeben, et les champs « Betrag € » / « Grund (Pflicht) » du panneau (l.401) |

### `src/modules/verwaltung/components/VerwaltungBereich.jsx` — 5 ancre(s), 14 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-dokumente` ② | 4 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « dokumente », avec le nom de la vue lui-meme (`data-anker="dokumente"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-medizinisch` ② | 4 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « medizinisch », avec le nom de la vue lui-meme (`data-anker="medizinisch"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-schulungen` | 4 | V3 | onglet Schulungen | l'etat vide « keine Unterweisung » de la liste |
| `hoch474-bestaetigungen` ② | 1 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « bestaetigungen », avec le nom de la vue lui-meme (`data-anker="bestaetigungen"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-kosten` ② | 1 | V3 | VerwaltungBereich (99+) | l'ELEMENT RACINE de l'ecran « kosten », avec le nom de la vue lui-meme (`data-anker="kosten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/fuhrpark/components/FuhrparkBereich.jsx` — 5 ancre(s), 13 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-fzprotokoll` ② | 4 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzprotokoll », avec le nom de la vue lui-meme (`data-anker="fzprotokoll"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzzuord` ② | 4 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzzuord », avec le nom de la vue lui-meme (`data-anker="fzzuord"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzfahrten` ② | 3 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzfahrten », avec le nom de la vue lui-meme (`data-anker="fzfahrten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzfuehrerschein` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzfuehrerschein », avec le nom de la vue lui-meme (`data-anker="fzfuehrerschein"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `hoch474-fzpostfach` ② | 1 | V3 | FuhrparkBereich (114+) | l'ELEMENT RACINE de l'ecran « fzpostfach », avec le nom de la vue lui-meme (`data-anker="fzpostfach"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/diagnose/components/DiagnoseView.jsx` — 3 ancre(s), 8 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-diagnose` ① ② | 4 | V3 | DiagnoseView (148+) | l'ELEMENT RACINE de l'ecran « diagnose », avec le nom de la vue lui-meme (`data-anker="diagnose"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |
| `master-backup-rueckgaengig` ① | 2 | V3 | DiagnoseView (1285+) | le bouton « Stand vor letztem Reset wiederherstellen » (rendu deux fois, l.1285 et l.1287) |
| `master-lese-umschalter` ① | 2 | V3 | DiagnoseView (1167+) | le bouton « Lese-Umschalter (Team) anzeigen » (bascule KV/Tables) |

### `src/modules/fahrgemeinschaft/components/FgStatistik.jsx` — 1 ancre(s), 7 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `fg-regeln` | 7 | KONTROLLE | FgStatistik (170+) | le bouton « Regeln ändern » et les sept champs du panneau qu'il ouvre — « Umweg-Grenze (km) », « Start-Distanz max. », « Verbrauch (L/100 km) », « Kraftstoffpreis (€/L) », « Mindest-Mitfahrer », « Dienstwagen zuerst » — plus son « Speichern » (l.175-204). `FgStatistik.jsx` ne porte aucune ancre |

### `src/modules/kraftstoff/components/LeitstandZuordnung.jsx` — 3 ancre(s), 5 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `kraftstoff-zuordnung-manuell` | 3 | V3 | LeitstandZuordnung (111+) | le bouton « 🛠 Zuordnen » qui rattache un Tankbeleg a une Baustelle, et sa note explicative (l.105) |
| `kraftstoff-zuordnung-aufheben` | 1 | V3 | LeitstandZuordnung (157+) | le bouton « ✕ Zuordnung aufheben » |
| `kraftstoff-zuordnung-auto` | 1 | V3 | LeitstandZuordnung (148+) | « 🔗 Vorschlag übernehmen » (l.148) et « Alle automatischen Vorschläge übernehmen » (l.196) |

### `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` — 1 ancre(s), 4 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-unbest` ② | 4 | V3 | UnbestaetigtBoard (443+) | l'ELEMENT RACINE de l'ecran « unbest », avec le nom de la vue lui-meme (`data-anker="unbest"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/datencenter/components/DatencenterView.jsx` — 1 ancre(s), 4 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-datencenter` ② | 4 | V3 | DatencenterView (65+) | l'ELEMENT RACINE de l'ecran « datencenter », avec le nom de la vue lui-meme (`data-anker="datencenter"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `src/modules/projekte/components/ProjekteBereich.jsx` — 1 ancre(s), 4 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-projekte` ② | 4 | V3 | ProjekteBereich (71+) | l'ELEMENT RACINE de l'ecran « projekte », avec le nom de la vue lui-meme (`data-anker="projekte"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

### `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `jg-root` | 1 (dont **0** sur écran) | V3 | null | l'ecran « anmeldung » doit d'abord etre inventorie (aucun composant au registre, aucun dispatch) ; la pose de `jg-root` suivra |

### `src/modules/abwesenheit/components/AbwesenheitenView.jsx` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|---|
| `hoch474-abwesenheiten` ② | 1 | V3 | AbwesenheitenView (43+) | l'ELEMENT RACINE de l'ecran « abwesenheiten », avec le nom de la vue lui-meme (`data-anker="abwesenheiten"`), comme BilanzSchirm.jsx:39 et les 16 ecrans P5 le font deja |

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
| **ANC1** | 12 | 16 | 38 | 222 |
| **ANC2** | 1 | 20 | 39 | 150 |
| **ANC3** | 12 | 15 | 37 | 400 |

### ANC1 — 12 fichier(s), 16 endroit(s), 222 citation(s)

Le détail de chaque fichier (noms cités, composant, ce qu'il faut pouvoir lire) est à la
section ③ ci-dessus.

| fichier | endroits | citations |
|---|---|---|
| `src/modules/koordination/components/TeamleiterBereich.jsx` | 2 | 30 |
| `src/modules/lohn/components/LohnBereich.jsx` | 3 | 42 |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | 2 | 14 |
| `src/modules/unterkunft/components/UnterkunftVertraege.jsx` | 1 | 43 |
| `src/modules/unterkunft/components/UnterkunftBereich.jsx` | 1 | 32 |
| `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx` | 1 | 25 |
| `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` | 1 | 17 |
| `src/modules/diagnose/components/DiagnoseView.jsx` | 1 | 8 |
| `src/modules/kraftstoff/components/LeitstandZuordnung.jsx` | 1 | 5 |
| `src/modules/datencenter/components/DatencenterView.jsx` | 1 | 4 |
| `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json` | 1 | 1 |
| `src/modules/todo/components/AufgabeSchirm.jsx` | 1 | 1 |

### ANC2 — 1 fichier(s), 20 endroit(s), 150 citation(s)

Le détail de chaque fichier (noms cités, composant, ce qu'il faut pouvoir lire) est à la
section ③ ci-dessus.

| fichier | endroits | citations |
|---|---|---|
| `src/legacy/App.jsx` | 20 | 150 |

### ANC3 — 12 fichier(s), 15 endroit(s), 400 citation(s)

Le détail de chaque fichier (noms cités, composant, ce qu'il faut pouvoir lire) est à la
section ③ ci-dessus.

| fichier | endroits | citations |
|---|---|---|
| `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` | 3 | 51 |
| `src/modules/statistik/components/StatistikBereich.jsx` | 2 | 96 |
| `src/modules/kraftstoff/components/LeitstandBelege.jsx` | 1 | 83 |
| `src/modules/lohn/components/BueroTab.jsx` | 1 | 48 |
| `src/modules/dateien/components/BaustellenPostfach.jsx` | 1 | 42 |
| `src/modules/unterkunft/components/UnterkunftHaeuser.jsx` | 1 | 29 |
| `src/modules/material/components/MaterialMaBereich.jsx` | 1 | 22 |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx` | 1 | 13 |
| `src/modules/fahrgemeinschaft/components/FgStatistik.jsx` | 1 | 7 |
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` | 1 | 4 |
| `src/modules/projekte/components/ProjekteBereich.jsx` | 1 | 4 |
| `src/modules/abwesenheit/components/AbwesenheitenView.jsx` | 1 | 1 |

