# Ce que le socle a posé depuis ma base — et les portes que cela touche

**Mesuré le 15.10.2026, par LECTURE SEULE de l'arbre du socle** (`origin/v2-socle` = `2e0f72388`,
train 90), contre ma base `d18c3cc11` (entrée au socle au train 89). Instrument :
`_outils/prises-neuves-du-socle.mjs`, dont l'en-tête dit comment il se lance en deux temps et ce qu'il
ne dit pas.

## Le chiffre, et sa limite dans la même phrase

**27 composants d'app changés · 145 prises NEUVES (`data-anker`/`data-testid`) · 85 portes touchées par
l'une d'elles · dont 55 portes NON écrites qui ont encore des fautes, 323 fautes en tout.**
Une seule prise a DISPARU de ma base (`verwaltung.schulung`, `VerwaltungBereich.jsx`) — à relire avant
d'écrire quoi que ce soit qui la citerait.

**CE N'EST PAS « 55 PORTES LIBÉRÉES », et je ne l'écrirai pas comme ça.** Le rapprochement se fait par le
DREHBUCH : une prise dont le nom est celui du segment d'un geste (`lnb-ablehnen`, `material-verlust-melden`)
touche la porte de ce geste. Mais la prise peut nommer le **parcours** — un onglet, un écran — et non le
bouton qui écrit. Ma propre mesure du 14.10 donne l'ordre de grandeur honnête : « l'ancre existe » n'a
jamais voulu dire « la porte est libre », **une porte sur trois seulement l'était**. Donc : ~18 portes
réellement levées serait une attente raisonnable, 55 est le PLAFOND, et chaque ligne se relit à la source.

## Ce qui me bloque pour aller au bout, et ce n'est pas la mesure

Pour ÉCRIRE ces gabarits il faut que ma branche porte le socle : le juge contrôle les ancres contre
l'arbre d'app du dépôt, donc un gabarit qui cite une prise absente de MA base est compté en faute chez
moi. **La reprise du socle dans ma branche (`git merge origin/v2-socle`) est refusée par le
classificateur de permissions de cette session** (motif « Modify Shared Resources »), alors que la
lecture passe. Je n'ai pas contourné : j'ai mesuré ce qui se mesure en lecture, et je m'arrête là. Rien
n'est écrit à l'aveugle.

## Les 55 portes, par poids

| fautes | porte | prise(s) neuve(s) | composant |
|---|---|---|---|
| **9** | `lnManagementRepository.boxZuordnungAufheben` | `lnb-box-zuordnung-aufheben` | `LnManagementView.jsx` |
| **8** | `lnManagementRepository.akzeptanzZuruecknehmen` | `lnb-akzeptanz-zurueck` | `LnManagementView.jsx` |
| **8** | `projekteRepository.nachtragStatus` | `chefin-nachtrag` | `ProjekteBereich.jsx` |
| **7** | `fgProblemRepository.geklaert` | `fg-problem-klaeren` | `FgProbleme.jsx` |
| **7** | `fgProblemRepository.wiederOeffnen` | `fg-problem-wieder-oeffnen` | `FgProbleme.jsx` |
| **7** | `fuhrparkRepository.fahrzeugAnfrageErledigen` | `fuhrpark-anfrage-beantworten` | `FuhrparkBereich.jsx` |
| **7** | `fuhrparkRepository.fahrzeugDokumentLoeschen` | `fuhrpark-postfach-loeschen` | `FuhrparkBereich.jsx` |
| **7** | `fuhrparkRepository.panneStatusSetzen` | `fuhrpark-panne-erledigt, fuhrpark-panne-schaetzen, fuhrpark-panne-leitung` | `FuhrparkBereich.jsx` |
| **7** | `klaerungRepository.abschliessen` | `lnb-klaerung-reponse-cloture` | `LnManagementView.jsx` |
| **7** | `kraftstoffRepository.tankbelegDirektLoeschen` | `kraftstoff-postfach-entfernen` | `BaustellenPostfach.jsx` |
| **7** | `materialRepository.transferBuchen` | `material-transferieren` | `MaterialVerfolgung.jsx` |
| **7** | `planungRepository.writeWeekZusammengefuehrt` | `einsatzleiter-plan-material-auto, plan` | `App.jsx` |
| **7** | `verwaltungRepository.einsatzFreigabeEntscheiden` | `einsatzleiter-freigabe-decider` | `AbwesenheitenView.jsx` |
| **7** | `wirtschaftRegelnRepository.zuruecksetzen` | `statistiker-wirtschaftsregeln-reset` | `WirtschaftCockpit.jsx` |
| **6** | `datencenterRepository.unterlageAnfordern` | `verwaltung-datencenter-anfordern` | `DokumentPruefDialog.jsx` |
| **6** | `fahrgemeinschaftRepository.fahrerAusgefallen` | `einsatzleiter-fg-fahrer-fehlt` | `FgProbleme.jsx` |
| **6** | `fuhrparkRepository.fuehrerscheinSetzen` | `fuhrpark-fuehrerschein-datenbank` | `FuhrparkBereich.jsx` |
| **6** | `fuhrparkRepository.loeschen` | `fuhrpark-fahrzeug-loeschen` | `FuhrparkBereich.jsx` |
| **6** | `fuhrparkRepository.versicherungLoeschen` | `fuhrpark-versicherung-loeschen` | `FuhrparkBereich.jsx` |
| **6** | `fuhrparkRepository.versicherungSpeichern` | `fuhrpark-versicherung-anlegen` | `FuhrparkBereich.jsx` |
| **6** | `fuhrparkRepository.zuordnen` | `fuhrpark-zuordnen-sofort` | `FuhrparkBereich.jsx` |
| **6** | `fuhrparkRepository.zuordnungPeriodeBearbeiten` | `fuhrpark-periode-bearbeiten` | `FuhrparkBereich.jsx` |
| **6** | `fuhrparkRepository.zuordnungPeriodeLoeschen` | `fuhrpark-periode-loeschen` | `FuhrparkBereich.jsx` |
| **6** | `fuhrparkRepository.zuordnungPeriodeSpeichern` | `fuhrpark-zuordnen-periode` | `FuhrparkBereich.jsx` |
| **6** | `klaerungRepository.antworten` | `einsatzleiter-durch-klaerung-ln` | `DurchfuehrungBoard.jsx` |
| **6** | `materialRepository.ausgabeStornieren` | `chefin-material-admin` | `MaterialVerfolgung.jsx` |
| **6** | `materialRepository.qrEinzelKategorieSetzen` | `material-etiketten-qr-einzel` | `MaterialVerfolgung.jsx` |
| **6** | `materialRepository.rueckgabeEntscheiden` | `material-rueckgabe-freigeben, material-rueckgabe-ablehnen` | `MaterialVerfolgung.jsx` |
| **6** | `materialRepository.verlustBuchen` | `material-verlust-melden, material-schaden-melden` | `MaterialVerfolgung.jsx` |
| **6** | `materialRepository.vorschlagEntscheiden` | `material-vorschlaege-radar` | `MaterialVorschlaege.jsx` |
| **6** | `notationRepository.bewertungLoeschen` | `chefin-note-korrektur` | `StellungnahmeBereich.jsx` |
| **6** | `notationRepository.schuldEntscheiden` | `chefin-schuldfrage` | `StellungnahmeBereich.jsx` |
| **6** | `projekteRepository.aendern` | `pm-projekt-bearbeiten, pm-baustellen-uebernehmen` | `ProjekteBereich.jsx` |
| **6** | `sonstigeAntraegeRepository.checkinBuchen` | `mitarbeiter-checkin` | `MaSonstigeAntraege.jsx` |
| **6** | `sonstigeAntraegeRepository.tauschKollegeAntwort` | `mitarbeiter-tausch-antwort` | `MaSonstigeAntraege.jsx` |
| **6** | `verwaltungRepository.einsatzFreigabeZurueckziehen` | `einsatzleiter-freigabe-zuruecknehmen, chefin-einsatzfreigabe-zurueck` | `AbwesenheitenView.jsx` |
| **5** | `anschlaegeRepository.alsGelesen` | `mitarbeiter-schwarzes-brett` | `MaAnschlaege.jsx` |
| **5** | `fuhrparkRepository.fahrzeugDokumentAnlegen` | `fuhrpark-postfach-hochladen, fuhrpark-protokoll-papier-hochladen, fuhrpark-adac-postfach` | `FuhrparkBereich.jsx` |
| **5** | `fuhrparkRepository.protokollAnlegen` | `fuhrpark-protokoll-unterschreiben` | `FuhrparkBereich.jsx` |
| **5** | `fuhrparkRepository.speichern` | `fuhrpark-fahrzeug-anlegen, fuhrpark-adac-bearbeiten` | `FuhrparkBereich.jsx` |
| **5** | `koordinationRepository.zielRueckmelden` | `einsatzleiter-todos-ziele-bericht` | `TodoEcke.jsx` |
| **5** | `kraftstoffRepository.tankbelegDirektAnlegen` | `kraftstoff-postfach-hochladen` | `BaustellenPostfach.jsx` |
| **5** | `ln.sakraAnschreiben` | `lnb-sakra-anschreiben` | `LnManagementView.jsx` |
| **5** | `lnManagementRepository.boxManuellZuordnen` | `lnb-box-manuell` | `LnManagementView.jsx` |
| **5** | `lnManagementRepository.lnHochladen` | `lnb-ln-hochladen` | `LnManagementView.jsx` |
| **5** | `lnManagementRepository.zeitraumAlleZuordnen` | `lnb-zeitraum-multi` | `LnManagementView.jsx` |
| **5** | `lohnKlaerungRepository.antworten` | `einsatzleiter-durch-klaerung-lohn` | `DurchfuehrungBoard.jsx` |
| **5** | `materialRepository.bewegungBuchen` | `material-sammel-rueckgabe, material-ausgeben-direkt` | `MaterialVerfolgung.jsx` |
| **5** | `verwaltungRepository.dokumentSpeichern` | `verwaltung-medizinisch-hochladen` | `VerwaltungBereich.jsx` |
| **5** | `verwaltungRepository.medizinischOeffnen` | `verwaltung-medizinisch-oeffnen` | `VerwaltungBereich.jsx` |
| **5** | `verwaltungRepository.psaBestellungSpeichern` | `verwaltung-psa-bestellung-anlegen` | `VerwaltungBereich.jsx` |
| **5** | `verwaltungRepository.schulungSpeichern` | `verwaltung-schulung-anlegen` | `VerwaltungBereich.jsx` |
| **4** | `durchfuehrungRepository.setzen` | `chefin-durchfuehrung, einsatzleiter-durch-zuruecknehmen` | `DurchfuehrungBoard.jsx` |
| **4** | `zeitbefundRepository.istSetzen` | `mitarbeiter-ist-zeit` | `App.jsx` |
| **1** | `lohnRepository.freigabeZuruecknehmen` | `chefin-lohn-freigabe-zurueck` | `LohnBereich.jsx` |

## Les 21 portes déjà écrites que ces prises touchent aussi

Elles ne sont pas un gain, mais une **relecture à faire** : si une de mes recettes vise aujourd'hui un
libellé allemand là où une prise existe désormais, le gabarit doit passer à la prise — c'est la dette de
langue que j'ai mesurée ce matin (77 des 156 gabarits visent un texte littéral). À reprendre dans le même
passage, une fois la branche sur le train.

Tête de ce relevé : `79ad93190`.
