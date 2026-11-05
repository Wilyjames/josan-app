# Relevé AVANT — domaine KOORDINATION (révision 40211a70b)

Référence avant la refonte de l'interface (canvas v32) pour la Koordination (Berichte, Todos, Ziele, Entscheidungen, Klärungen, Nachfassen, GF-Cockpit ; vues cockpit, koord, todosall, ziele, ueberwachung, gfcockpit, berichte, entscheidungen, todos) : vérifier qu'aucune ancre n'est retirée ni renommée et que les recettes d'écran rejouent ensuite. Relevé fait uniquement par `git show` / `git archive 40211a70b` ; le JSON compagnon `KOORDINATION-AVANT.json` porte le détail (ligne, élément, garde, attributs, instances, chevauchements).

## Comptes

- Sites d'ancre relevés : **181** (173 noms distincts ; 165 statiques, 16 dynamiques à gabarit ; 78 instances concrètes connues des gabarits)
- Par art : data-anker 143, data-testid 12, abgeleitet 21, prop:anker 5
- Par écran : todos 42, berichte / koord › bericht-leser 40, gfcockpit › Kompass 29, koord / todosall / ziele / ueberwachung 24, gfcockpit / berichte / entscheidungen 23, berichte / koord / todos 11, gfcockpit / koord / ueberwachung 6, cockpit 3, entscheidungen 2, Nachfassen 1
- Ancres aussi présentes dans un autre relevé (autres *-AVANT.json du dossier) : 28
- Recettes d'écran du domaine (`scripts/v10/lauf4/ecran/rezepte/*.json`) : **9**, dont **9** `alleVorhanden: true` ; 3 sans ancre (CSS/texte seuls)
- Lectures du Drehbuch du domaine : **711** sur 13622 (81 ancres distinctes) ; 526 visent une ancre présente ; 448 une ancre relevée ici
- Ancres citées mais absentes à 40211a70b : **36** (291 citations)

## Périmètre

**app** : src/legacy/App.jsx 5577 : <KoordinationWaechter/> monté dans la coque Dispo ; src/legacy/App.jsx 5719 : view==='cockpit' → <Cockpit> (STEUERUNG › Cockpit) ; src/legacy/App.jsx 6073-6128 : ['koord','todosall','ziele','ueberwachung'] → <TeamleiterBereich> ; ['gfcockpit','berichte','entscheidungen'] → <GfCockpit> ; view==='todos' → <AufgabeSchirm> + <TodoEcke> ; src/legacy/App.jsx 6223-6468 : function Cockpit (data-anker cockpit, einsatzleiter-cockpit-accueil, cockpit.ist-quelle)

**module** : src/modules/koordination/** (hors __tests__) : BerichtChips, BerichtEingang, BerichtLeser, EntscheidungsSicht, Entscheidungsfeld, GfCockpit, KoordinationWaechter, MeineZiele, TeamleiterBereich + logique ; src/modules/todo/** (hors __tests__) : AufgabeSchirm, AufgabePanel, TodoEcke, Kalender + logique (BEFEHLE, AUFGABE_FILTER) ; src/modules/audit/{nachfassen.js,nachfassenRepository.js,components/NachfassMarke.jsx} (Nachfassen) ; src/lib/entscheidungen.js (règles de la file Entscheidungen, aucun rendu ; fournit les valeurs de vorschau.betroffen.${e.regel}) ; src/components/Kompass.jsx (rendu dans gfcockpit, GfCockpit.jsx:502 ; aussi monté par smart/Lage.jsx:297)

**horsPerimetre** : composants montés sur ces vues mais relevés par leur domaine : NotificationBell (schale-glocke*, COQUE/KOMMUNIKATION), DossierSchirm/JosanBand (smart : dossier.*, josan-*), DispoTeamLeiste/DispoTeamKopf (DISPO), KraftstoffAbweichungen (FUHRPARK), JosanWahl/DatumFeld/DateiLink (communs, sans ancre propre hors ${data-anker}.blatt) ; QmUebersicht (qm.nachfassen.knopf) et unterkunft.uebersicht.nachfassen : Nachfassen d'autres domaines (QM, Unterkunft) ; WirtschaftCockpit (statistik, entscheidung.status-weiter)

**Modules nommés absents** : src/modules/klaerung, src/modules/entscheidung, src/modules/nachfassen, src/modules/cockpit n'existent pas à 40211a70b : Entscheidungen = GfCockpit/Entscheidungsfeld + lib/entscheidungen.js ; Nachfassen = audit/nachfassen* + NachfassMarke ; Cockpit = Cockpit d'App.jsx + GfCockpit ; Klärungen : aucun écran Klärung dans koordination/todo (les Klärungen vivent dans lohn/KlaerungTab, ln/klaerung — relevés LOHN/LN).

**Règle d'existence** : présente à 40211a70b = nom relevé dans le périmètre (y compris instances connues des gabarits et des props anker/ankerBasis/D4_ANKER), ou nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() sur un git archive de 40211a70b:src (3345 noms), ou gabarit dynamique de src (préfixe ≥4), ou préfixe de concaténation codeAnker, ou résolution ANKER-RESOLUTION-LAUF3.json, ou id="…" de src (littéral ou gabarit aufg-eingabe-${b.id}, ef-grund-/ef-rolle-${id}), ou valeur data-geste connue (aufschieben). Une lecture du Drehbuch écrite en sélecteur ([data-anker="X"][data-…]) est ramenée à X.

**Règle de domaine** : lecture/recette du domaine = ancre relevée dans le périmètre (nom ou gabarit), OU schirm dont la tête (avant ›) est cockpit|koord|todosall|ziele|ueberwachung|gfcockpit|berichte|entscheidungen|todos|bericht-leser, OU nom ^(koordination.|todo.|aufgabe-panel|bericht-|meine-berichte|teamleiter-(koord|ueberwachung|ziel|aufgabe|berichte|eskalation-aufgabe)|chefin-(digest|kacheln|bericht|aufgabe|ziel)|einsatzleiter-(todos|cockpit)|gf.|kompass-|nachfassen.|cockpit|vorschau.betroffen|hoch474-<vue du domaine>|<vue du domaine>)

**Garde** : bedingung = garde de rendu calculée par AST (@babel/parser) : &&, ||, ?:, if/return anticipé, case, .map ; heuristique, à relire au fichier:ligne

### Fichiers

| Fichier | Écran | Ancres |
|---|---|---|
| `src/legacy/App.jsx` 5577-5577 | (toutes vues Dispo) KoordinationWaechter monté dans la coque | |
| `src/legacy/App.jsx` 5719-5719 | cockpit (montage view==='cockpit') | |
| `src/legacy/App.jsx` 6073-6128 | koord\|todosall\|ziele\|ueberwachung → TeamleiterBereich ; gfcockpit\|berichte\|entscheidungen → GfCockpit ; todos → AufgabeSchirm + TodoEcke | |
| `src/legacy/App.jsx` 6223-6468 | cockpit (Cockpit, STEUERUNG › Cockpit) | |
| `src/legacy/App.jsx` (total) | | 3 |
| `src/modules/koordination/components/BerichtChips.jsx` | berichte / koord / todos (chips d'un Bericht) | 1 |
| `src/modules/koordination/components/BerichtEingang.jsx` | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | 10 |
| `src/modules/koordination/components/BerichtLeser.jsx` | berichte / koord › bericht-leser | 40 |
| `src/modules/koordination/components/EntscheidungsSicht.jsx` | gfcockpit / koord / ueberwachung (EntscheidungsSicht) | 6 |
| `src/modules/koordination/components/Entscheidungsfeld.jsx` | entscheidungen (Entscheidungsfeld) | 2 |
| `src/modules/koordination/components/GfCockpit.jsx` | gfcockpit / berichte / entscheidungen (GfCockpit) | 23 |
| `src/modules/koordination/components/KoordinationWaechter.jsx` | coque (veille, aucun rendu visible) | 0 |
| `src/modules/koordination/components/MeineZiele.jsx` | todos (MeineZiele) | 0 |
| `src/modules/koordination/components/TeamleiterBereich.jsx` | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | 24 |
| `src/modules/koordination/hooks.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/koordination/index.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/koordination/logic.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/koordination/repository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/koordination/sichten.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/todo/aufgabe.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/todo/components/AufgabePanel.jsx` | todos (AufgabePanel) | 32 |
| `src/modules/todo/components/AufgabeSchirm.jsx` | todos (AufgabeSchirm) | 0 |
| `src/modules/todo/components/Kalender.jsx` | todos / todosall (Kalender) | 0 |
| `src/modules/todo/components/TodoEcke.jsx` | todos (TodoEcke) | 10 |
| `src/modules/todo/hooks.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/todo/index.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/todo/logic.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/todo/repository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/audit/nachfassen.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/audit/nachfassenRepository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/audit/components/NachfassMarke.jsx` | Nachfassen (marque nachgefasst, montée par kraftstoff LeitstandAnfragen) | 1 |
| `src/lib/entscheidungen.js` | logique (.js, aucun rendu) | 0 |
| `src/components/Kompass.jsx` | gfcockpit › Kompass (aussi monté par smart/Lage) | 29 |

## Ancres

| Ancre | Fichier:ligne | Écran | Art | Dyn. | Garde | Aussi dans |
|---|---|---|---|---|---|---|
| `cockpit` | App.jsx:6341 | cockpit (Cockpit, STEUERUNG › Cockpit) | data-anker |  |  |  |
| `einsatzleiter-cockpit-accueil` | App.jsx:6362 | cockpit (Cockpit, STEUERUNG › Cockpit) | data-anker |  |  |  |
| `cockpit.ist-quelle` | App.jsx:6430 | cockpit (Cockpit, STEUERUNG › Cockpit) | data-anker |  | istOffen.length>0&&rechtOderStandard("sonder.ist_bestaetigen",drole\|\|"",["master","chefin… |  |
| `bericht-status` | BerichtChips.jsx:41 | berichte / koord / todos (chips d'un Bericht) | data-testid |  | status |  |
| `bericht-filter` | BerichtEingang.jsx:54 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  |  |  |
| `bericht-zaehler` | BerichtEingang.jsx:58 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  | zaehler |  |
| `bericht-f-status` | BerichtEingang.jsx:66 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  |  |  |
| `bericht-f-abteilung` | BerichtEingang.jsx:74 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  |  |  |
| `bericht-f-sort` | BerichtEingang.jsx:80 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  |  |  |
| `bericht-f-suche` | BerichtEingang.jsx:88 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  |  |  |
| `bericht-gelesen` | BerichtEingang.jsx:103 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  | !(!txt) |  |
| `bericht-setz-${s}` → bericht-setz-gelesen, bericht-setz-in_bearbeitung, bericht-setz-erledigt | BerichtEingang.jsx:112 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid | oui | !(!onStatus) && je Element von BERICHT_STATUS.filter((s) => s !== aktuell && s !== "neu") |  |
| `bericht-anlagen` | BerichtEingang.jsx:133 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-testid |  | !(!alle.length) |  |
| `bericht-anlage-entfernen` | BerichtEingang.jsx:140 | berichte / koord / todos (Bericht-Eingang : filtres, gelesen, statut, Anlagen) | data-anker |  | !(!alle.length) && je Element von alle && onEntfernen |  |
| `${anker}` → bericht-leser-lesehistorie, bericht-leser-bearbeitung | BerichtLeser.jsx:123 | berichte / koord › bericht-leser | data-anker | oui |  |  |
| `${anker}-luecke` → bericht-leser-lesehistorie-luecke, bericht-leser-bearbeitung-luecke | BerichtLeser.jsx:126 | berichte / koord › bericht-leser | data-anker | oui | !daten.vollstaendig |  |
| `bericht-leser` | BerichtLeser.jsx:208 | berichte / koord › bericht-leser | data-anker |  | !b \|\| !b.id |  |
| `bericht-leser-leer` | BerichtLeser.jsx:209 | berichte / koord › bericht-leser | data-anker |  | !b \|\| !b.id |  |
| `bericht-leser` | BerichtLeser.jsx:358 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-kopf` | BerichtLeser.jsx:364 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-gelesen` | BerichtLeser.jsx:371 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-bearbeitet` | BerichtLeser.jsx:374 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-schliessen` | BerichtLeser.jsx:382 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && onSchliessen |  |
| `bericht-leser-fakten` | BerichtLeser.jsx:389 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-baustelle` | BerichtLeser.jsx:397 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-schicht` | BerichtLeser.jsx:400 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-text` | BerichtLeser.jsx:405 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-kennzahlen` | BerichtLeser.jsx:412 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && kennzahlen.length > 0 |  |
| `bericht-leser-anlagen` | BerichtLeser.jsx:430 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-anlage` | BerichtLeser.jsx:437 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && !(!anlagen.length) && je Element von anlagen |  |
| `bericht-leser-anlage-nachgereicht` | BerichtLeser.jsx:441 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && !(!anlagen.length) && je Element von anlagen && a.nachgereicht |  |
| `bericht-leser-anlage-entfernen` | BerichtLeser.jsx:451 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && !(!anlagen.length) && je Element von anlagen && onAnlageEntfernen |  |
| `bericht-leser-anlage-neu` | BerichtLeser.jsx:473 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-anlage-waehlen` | BerichtLeser.jsx:476 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-anlage-entwurf` | BerichtLeser.jsx:492 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && entwurf.length > 0 |  |
| `bericht-leser-anlage-verwerfen` | BerichtLeser.jsx:498 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && entwurf.length > 0 && je Element von entwurf |  |
| `bericht-leser-anlage-senden` | BerichtLeser.jsx:506 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-aufgabe` | BerichtLeser.jsx:521 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-aufgabe-unbekannt` | BerichtLeser.jsx:525 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && verknuepft === null |  |
| `bericht-leser-aufgabe-zeile` | BerichtLeser.jsx:532 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && !(verknuepft === null) && !(verknuepft.length === 0) && je Element von … |  |
| `bericht-leser-aufgabe-neu` | BerichtLeser.jsx:538 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-aufgabe-wahl` | BerichtLeser.jsx:544 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-aufgabe-wahl.blatt` | BerichtLeser.jsx:544 | berichte / koord › bericht-leser | abgeleitet |  | !(!b \|\| !b.id) |  |
| `bericht-leser-aufgabe-verweis` | BerichtLeser.jsx:556 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-lesehistorie` | BerichtLeser.jsx:565 | berichte / koord › bericht-leser | prop:anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-lesehistorie-luecke` | BerichtLeser.jsx:565 | berichte / koord › bericht-leser | abgeleitet |  | !(!b \|\| !b.id) |  |
| `bericht-leser-bearbeitung` | BerichtLeser.jsx:568 | berichte / koord › bericht-leser | prop:anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-bearbeitung-luecke` | BerichtLeser.jsx:568 | berichte / koord › bericht-leser | abgeleitet |  | !(!b \|\| !b.id) |  |
| `bericht-leser-accuse` | BerichtLeser.jsx:576 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && berichtGelesenText(b, tt, rolleName) |  |
| `bericht-leser-fehler` | BerichtLeser.jsx:580 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) && fehler |  |
| `bericht-leser-befehle` | BerichtLeser.jsx:584 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-status-${s}` → bericht-leser-status-gelesen, bericht-leser-status-in_bearbeitung, bericht-leser-status-erledigt | BerichtLeser.jsx:587 | berichte / koord › bericht-leser | data-anker | oui | !(!b \|\| !b.id) && je Element von BERICHT_STATUS.filter((s) => s !== "neu" && s !== roh) |  |
| `bericht-leser-status` | BerichtLeser.jsx:595 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `bericht-leser-breite` | BerichtLeser.jsx:601 | berichte / koord › bericht-leser | data-anker |  | !(!b \|\| !b.id) |  |
| `${ankerBasis}-fakt` → chefin-digest-fakt, teamleiter-koord-cockpit-fakt, teamleiter-ueberwachung-abteilungen-fakten-fakt | EntscheidungsSicht.jsx:108 | gfcockpit / koord / ueberwachung (EntscheidungsSicht) | data-anker | oui | ankerBasis |  |
| `${ankerBasis}-oeffnen` → chefin-digest-oeffnen, teamleiter-koord-cockpit-oeffnen, teamleiter-ueberwachung-abteilungen-fakten-oeffnen | EntscheidungsSicht.jsx:123 | gfcockpit / koord / ueberwachung (EntscheidungsSicht) | data-anker | oui | ankerBasis |  |
| `${ankerBasis}-ungelesen` → chefin-digest-ungelesen, teamleiter-koord-cockpit-ungelesen, teamleiter-ueberwachung-abteilungen-fakten-ungelesen | EntscheidungsSicht.jsx:198 | gfcockpit / koord / ueberwachung (EntscheidungsSicht) | data-anker | oui | !gelesen && ankerBasis |  |
| `${ankerBasis}-leer` → chefin-digest-leer, teamleiter-koord-cockpit-leer, teamleiter-ueberwachung-abteilungen-fakten-leer | EntscheidungsSicht.jsx:211 | gfcockpit / koord / ueberwachung (EntscheidungsSicht) | data-anker | oui | !(!gelesen) && fakten.length === 0 && ankerBasis |  |
| `${ankerBasis}-liste` → chefin-digest-liste, teamleiter-koord-cockpit-liste, teamleiter-ueberwachung-abteilungen-fakten-liste | EntscheidungsSicht.jsx:223 | gfcockpit / koord / ueberwachung (EntscheidungsSicht) | data-anker | oui | !(!gelesen) && !(fakten.length === 0) && ankerBasis |  |
| `${ankerBasis}-stumm` → chefin-digest-stumm, teamleiter-koord-cockpit-stumm, teamleiter-ueberwachung-abteilungen-fakten-stumm | EntscheidungsSicht.jsx:240 | gfcockpit / koord / ueberwachung (EntscheidungsSicht) | data-anker | oui | !(!gelesen) && stummListe.length && ankerBasis |  |
| `vorschau.betroffen.${e.regel}` → vorschau.betroffen.abwesenheit_offen, vorschau.betroffen.aufgabe_blockiert, vorschau.betroffen.aufgabe_ueberfaellig, vorschau.betroffen.beleg_fehlt, vorschau.betroffen.bericht_kritisch, vorschau.betroffen.dokument_auffaelligkeit, vorschau.betroffen.einweisung_fehlt, vorschau.betroffen.fahrt_nach_planaenderung, vorschau.betroffen.fahrzeug_tuev_laeuft_ab, vorschau.betroffen.fuehrerschein_laeuft_ab, vorschau.betroffen.kontrolle_offen, vorschau.betroffen.kraftstoff_offen, vorschau.betroffen.ln_abgelehnt, vorschau.betroffen.ln_fehlt, vorschau.betroffen.ln_freigabe_ohne_empfaenger, vorschau.betroffen.ln_korrektur_angefordert, vorschau.betroffen.ln_ruecklauf_zu_pruefen, vorschau.betroffen.ln_scan_ohne_zuordnung, vorschau.betroffen.ln_unterschrift_fehlt, vorschau.betroffen.ln_zuordnung_abweichung, vorschau.betroffen.lohn_abrechnung_ungesehen, vorschau.betroffen.lohn_ist_abweichung, vorschau.betroffen.ma_nicht_planbar, vorschau.betroffen.material_nicht_bereit, vorschau.betroffen.material_rueckgabe_ueberfaellig, vorschau.betroffen.monat_nicht_abschliessbar, vorschau.betroffen.nachweis_laeuft_ab, vorschau.betroffen.nk_frist_ueberschritten, vorschau.betroffen.nk_wirksamkeit_offen, vorschau.betroffen.pflicht_vor_einsatz, vorschau.betroffen.schicht_problem, vorschau.betroffen.schicht_unbestaetigt, vorschau.betroffen.unterkunft_fehlt | Entscheidungsfeld.jsx:288 | entscheidungen (Entscheidungsfeld) | data-anker | oui | Array.isArray(e.betroffen) && e.betroffen.length |  |
| `entscheidungen.dossier` | Entscheidungsfeld.jsx:423 | entscheidungen (Entscheidungsfeld) | data-anker |  | typeof onDossier === "function" |  |
| `gf.aufgabe` | GfCockpit.jsx:386 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `gf.aufgabe-neu` | GfCockpit.jsx:390 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | !f |  |
| `gf.aufgabe-zuweisen` | GfCockpit.jsx:413 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | f |  |
| `kompass-gfcockpit` | GfCockpit.jsx:500 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `gf.gesamtlage` | GfCockpit.jsx:507 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `koordination.gf.geld-nicht-gemessen` | GfCockpit.jsx:514 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | geldStumm |  |
| `chefin-digest` | GfCockpit.jsx:543 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `chefin-digest-zuerst` | GfCockpit.jsx:555 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `chefin-digest-ungelesen` | GfCockpit.jsx:594 | gfcockpit / berichte / entscheidungen (GfCockpit) | abgeleitet |  |  |  |
| `chefin-digest-leer` | GfCockpit.jsx:594 | gfcockpit / berichte / entscheidungen (GfCockpit) | abgeleitet |  |  |  |
| `chefin-digest-liste` | GfCockpit.jsx:594 | gfcockpit / berichte / entscheidungen (GfCockpit) | abgeleitet |  |  |  |
| `chefin-digest-stumm` | GfCockpit.jsx:594 | gfcockpit / berichte / entscheidungen (GfCockpit) | abgeleitet |  |  |  |
| `chefin-digest-fakt` | GfCockpit.jsx:594 | gfcockpit / berichte / entscheidungen (GfCockpit) | abgeleitet |  |  |  |
| `chefin-digest-oeffnen` | GfCockpit.jsx:594 | gfcockpit / berichte / entscheidungen (GfCockpit) | abgeleitet |  |  |  |
| `chefin-digest-ausserhalb` | GfCockpit.jsx:604 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | digest.ausserhalb.length |  |
| `chefin-kacheln` | GfCockpit.jsx:626 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `gf.abteilungen` | GfCockpit.jsx:628 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `gf.ma-dashboard` | GfCockpit.jsx:683 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  |  |  |
| `gf-bericht-leser` | GfCockpit.jsx:898 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | offen |  |
| `gf.berichte` | GfCockpit.jsx:920 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | !(offen) |  |
| `chefin-bericht-lesen` | GfCockpit.jsx:930 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | !(offen) && je Element von [...letzte.entries()] |  |
| `gf.bericht-lesen` | GfCockpit.jsx:938 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | !(offen) && je Element von [...letzte.entries()] |  |
| `koordination.koordination.bericht-loeschen` | GfCockpit.jsx:995 | gfcockpit / berichte / entscheidungen (GfCockpit) | data-anker |  | !(offen) && je Element von liste |  |
| `koordination.koordination.bericht-als-gelesen` | TeamleiterBereich.jsx:333 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | !(offen) && je Element von zeigen |  |
| `koordination.koordination.bericht-status-setzen` | TeamleiterBereich.jsx:335 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | !(offen) && je Element von zeigen |  |
| `koordination.koordination.bericht-als-gelesen` | TeamleiterBereich.jsx:366 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | !(offen) && archivOffen && je Element von archiv |  |
| `teamleiter-koord-cockpit` | TeamleiterBereich.jsx:456 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  |  |  |
| `teamleiter-koord-cockpit-alle` | TeamleiterBereich.jsx:462 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | istErreichbar("entscheidungen") |  |
| `teamleiter-koord-cockpit-ungelesen` | TeamleiterBereich.jsx:484 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  |  |  |
| `teamleiter-koord-cockpit-leer` | TeamleiterBereich.jsx:484 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  |  |  |
| `teamleiter-koord-cockpit-liste` | TeamleiterBereich.jsx:484 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  |  |  |
| `teamleiter-koord-cockpit-stumm` | TeamleiterBereich.jsx:484 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  |  |  |
| `teamleiter-koord-cockpit-fakt` | TeamleiterBereich.jsx:484 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  |  |  |
| `teamleiter-koord-cockpit-oeffnen` | TeamleiterBereich.jsx:484 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  |  |  |
| `koordination.koordination.todo-pruefung-aufheben` | TeamleiterBereich.jsx:870 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | t.status === "geprueft" && pruefungOffen |  |
| `koordination.koordination.todo-nachricht` | TeamleiterBereich.jsx:913 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | msgOpen |  |
| `teamleiter-aufgabe-statut` | TeamleiterBereich.jsx:1006 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  |  |  |
| `teamleiter-ueberwachung-abteilungen` | TeamleiterBereich.jsx:1595 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  |  |  |
| `teamleiter-ueberwachung-abteilungen-filter` | TeamleiterBereich.jsx:1643 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | zeilen.length > 0 && je Element von zeilen && abt.gelesen |  |
| `teamleiter-ueberwachung-abteilungen-fakten` | TeamleiterBereich.jsx:1666 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  | gewaehlt |  |
| `teamleiter-ueberwachung-abteilungen-fakten-ungelesen` | TeamleiterBereich.jsx:1683 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  | gewaehlt |  |
| `teamleiter-ueberwachung-abteilungen-fakten-leer` | TeamleiterBereich.jsx:1683 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  | gewaehlt |  |
| `teamleiter-ueberwachung-abteilungen-fakten-liste` | TeamleiterBereich.jsx:1683 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  | gewaehlt |  |
| `teamleiter-ueberwachung-abteilungen-fakten-stumm` | TeamleiterBereich.jsx:1683 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  | gewaehlt |  |
| `teamleiter-ueberwachung-abteilungen-fakten-fakt` | TeamleiterBereich.jsx:1683 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  | gewaehlt |  |
| `teamleiter-ueberwachung-abteilungen-fakten-oeffnen` | TeamleiterBereich.jsx:1683 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | abgeleitet |  | gewaehlt |  |
| `teamleiter-ueberwachung-zugewiesen` | TeamleiterBereich.jsx:1693 | koord / todosall / ziele / ueberwachung (TeamleiterBereich) | data-anker |  |  |  |
| `aufgabe-panel-status` | AufgabePanel.jsx:77 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-zeile` | AufgabePanel.jsx:92 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-detail` | AufgabePanel.jsx:148 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-schliessen` | AufgabePanel.jsx:157 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-beschreibung` | AufgabePanel.jsx:174 | todos (AufgabePanel) | data-anker |  | clean(t.beschreibung) |  |
| `aufgabe-panel-quelle` | AufgabePanel.jsx:181 | todos (AufgabePanel) | data-anker |  | quelle |  |
| `aufgabe-panel-quelle-oeffnen` | AufgabePanel.jsx:190 | todos (AufgabePanel) | data-anker |  | quelle && quelle.ziel && typeof onGoto === "function" |  |
| `aufgabe-panel-anlagen` | AufgabePanel.jsx:202 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-abhaengigkeit` | AufgabePanel.jsx:213 | todos (AufgabePanel) | data-anker |  | abh |  |
| `aufgabe-panel-blockgrund` | AufgabePanel.jsx:223 | todos (AufgabePanel) | data-anker |  | clean(t.blockGrund) |  |
| `aufgabe-panel-nachbesserung` | AufgabePanel.jsx:229 | todos (AufgabePanel) | data-anker |  | clean(t.nachbesserung) |  |
| `aufgabe-panel-nachweis-wert` | AufgabePanel.jsx:235 | todos (AufgabePanel) | data-anker |  | clean(t.nachweis) |  |
| `aufgabe-panel-nachweis-wert` | AufgabePanel.jsx:240 | todos (AufgabePanel) | data-anker |  | !(clean(t.nachweis)) && nachweisPflichtig(t) |  |
| `aufgabe-panel-abgeschlossen` | AufgabePanel.jsx:251 | todos (AufgabePanel) | data-anker |  | zu && !darfWieder |  |
| `aufgabe-panel-befehle` | AufgabePanel.jsx:254 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-wiederoeffnen` | AufgabePanel.jsx:256 | todos (AufgabePanel) | data-anker |  | darfWieder |  |
| `${b.anker}` → aufgabe-panel-zuweisen, aufgabe-panel-starten, aufgabe-panel-blockieren, aufgabe-panel-erledigen, aufgabe-panel-zurueckgeben, aufgabe-panel-pruefen | AufgabePanel.jsx:274 | todos (AufgabePanel) | data-anker | oui | !zu && je Element von BEFEHLE |  |
| `aufgabe-panel-zuweisen-form` | AufgabePanel.jsx:293 | todos (AufgabePanel) | data-anker |  | offen && !(!b) && b.id === "zuweisen" |  |
| `aufgabe-panel-zuweisen-bestaetigen` | AufgabePanel.jsx:303 | todos (AufgabePanel) | data-anker |  | offen && !(!b) && b.id === "zuweisen" |  |
| `aufgabe-panel-eingabe` | AufgabePanel.jsx:320 | todos (AufgabePanel) | data-anker |  | offen && !(b.id === "zuweisen") && !(!b) |  |
| `aufgabe-panel-bestaetigen` | AufgabePanel.jsx:338 | todos (AufgabePanel) | data-anker |  | offen && !(b.id === "zuweisen") && !(!b) |  |
| `aufgabe-panel-verlauf` | AufgabePanel.jsx:360 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel` | AufgabePanel.jsx:506 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-kopf` | AufgabePanel.jsx:507 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-suche` | AufgabePanel.jsx:515 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-filter` | AufgabePanel.jsx:528 | todos (AufgabePanel) | data-anker |  |  |  |
| `aufgabe-panel-filter-${f.id}` → aufgabe-panel-filter-meine, aufgabe-panel-filter-ueberfaellig, aufgabe-panel-filter-blockiert, aufgabe-panel-filter-zu_pruefen | AufgabePanel.jsx:535 | todos (AufgabePanel) | data-anker | oui | je Element von AUFGABE_FILTER && f.art === "schalter" |  |
| `aufgabe-panel-filter-${f.id}` → aufgabe-panel-filter-baustelle, aufgabe-panel-filter-verantwortlich | AufgabePanel.jsx:548 | todos (AufgabePanel) | data-anker | oui | je Element von AUFGABE_FILTER && !(f.art === "schalter") |  |
| `aufgabe-panel-fehler` | AufgabePanel.jsx:562 | todos (AufgabePanel) | data-anker |  | fehler |  |
| `aufgabe-panel-leer` | AufgabePanel.jsx:567 | todos (AufgabePanel) | data-anker |  | todos === null |  |
| `aufgabe-panel-liste` | AufgabePanel.jsx:574 | todos (AufgabePanel) | data-anker |  | !(todos === null) |  |
| `aufgabe-panel-leer` | AufgabePanel.jsx:584 | todos (AufgabePanel) | data-anker |  | !(todos === null) && !(sichtbar.length) |  |
| `einsatzleiter-todos-ziele-bericht` | TodoEcke.jsx:153 | todos (TodoEcke) | data-anker |  |  |  |
| `meine-berichte` | TodoEcke.jsx:165 | todos (TodoEcke) | data-testid |  | !f && !!meine.length |  |
| `bericht-form-baustelle` | TodoEcke.jsx:267 | todos (TodoEcke) | data-anker |  |  |  |
| `bericht-form-schicht` | TodoEcke.jsx:270 | todos (TodoEcke) | data-anker |  |  |  |
| `bericht-anlage-waehlen` | TodoEcke.jsx:295 | todos (TodoEcke) | data-testid |  |  |  |
| `todo.koordination.todo-nachricht` | TodoEcke.jsx:415 | todos (TodoEcke) | data-anker |  |  |  |
| `todo.koordination.todo-nachricht-senden` | TodoEcke.jsx:418 | todos (TodoEcke) | data-anker |  |  |  |
| `todo.koordination.todo-organisation-frist` | TodoEcke.jsx:639 | todos (TodoEcke) | data-anker |  | zugewiesen && t.organisationStatus !== "akzeptiert" && (t.status === "offen" \|\| t.status … |  |
| `todo.koordination.todo-organisation` | TodoEcke.jsx:640 | todos (TodoEcke) | data-anker |  | zugewiesen && t.organisationStatus !== "akzeptiert" && (t.status === "offen" \|\| t.status … |  |
| `todo.koordination.todo-loeschen` | TodoEcke.jsx:670 | todos (TodoEcke) | data-anker |  | t.quelle === "selbst" |  |
| `${anker}` → nachfassen.marke, kraftstoff.anfrage.nachgefasst | NachfassMarke.jsx:40 | Nachfassen (marque nachgefasst, montée par kraftstoff LeitstandAnfragen) | data-anker | oui | !(!eintrag \|\| !eintrag.ts) |  |
| `${anker}` → kompass-ohne-verantwortlichen, kompass-ohne-frist, kompass-ohne-abschluss | Kompass.jsx:36 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker | oui |  |  |
| `kompass-aufgabe` | Kompass.jsx:48 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  |  | ASSISTENZ |
| `kompass-aufgabe-anzahl` | Kompass.jsx:54 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | a.anzahl != null && a.anzahl > 1 | ASSISTENZ |
| `kompass-aufgabe-namen` | Kompass.jsx:65 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | namen.length | ASSISTENZ |
| `kompass-aufgabe-verantwortlich` | Kompass.jsx:71 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  |  | ASSISTENZ |
| `kompass-ohne-verantwortlichen` | Kompass.jsx:73 | gfcockpit › Kompass (aussi monté par smart/Lage) | prop:anker |  | a.verantwortlichFehlt | ASSISTENZ |
| `kompass-aufgabe-frist` | Kompass.jsx:77 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  |  | ASSISTENZ |
| `kompass-ohne-frist` | Kompass.jsx:79 | gfcockpit › Kompass (aussi monté par smart/Lage) | prop:anker |  | a.fristFehlt | ASSISTENZ |
| `kompass-aufgabe-abschluss` | Kompass.jsx:83 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  |  | ASSISTENZ |
| `kompass-ohne-abschluss` | Kompass.jsx:85 | gfcockpit › Kompass (aussi monté par smart/Lage) | prop:anker |  | a.abschlussFehlt | ASSISTENZ |
| `kompass-aufgabe-vertagt` | Kompass.jsx:92 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | vertagt | ASSISTENZ |
| `kompass-aufgabe-abgelehnt` | Kompass.jsx:98 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | letzterRefus | ASSISTENZ |
| `kompass-aufgabe-ablehnungen` | Kompass.jsx:102 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | letzterRefus && refus && refus.length > 1 | ASSISTENZ |
| `kompass-aufgabe-oeffnen` | Kompass.jsx:108 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | typeof onGehZu === "function" | ASSISTENZ |
| `kompass-aufgabe-vertagen` | Kompass.jsx:114 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | typeof onVertagen === "function" | ASSISTENZ |
| `kompass-aufgabe-ablehnen` | Kompass.jsx:119 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | typeof onAblehnen === "function" | ASSISTENZ |
| `kompass` | Kompass.jsx:137 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !kompass \|\| kompass.gelesen !== true | ASSISTENZ |
| `kompass-ungelesen` | Kompass.jsx:139 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !kompass \|\| kompass.gelesen !== true | ASSISTENZ |
| `kompass` | Kompass.jsx:149 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) | ASSISTENZ |
| `kompass-anzahl` | Kompass.jsx:153 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && aufgaben.length | ASSISTENZ |
| `kompass-luecken` | Kompass.jsx:160 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && kompass.ohneVerantwortlichen > 0 \|\| kompass.oh… | ASSISTENZ |
| `kompass-luecken-verantwortlich` | Kompass.jsx:162 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && kompass.ohneVerantwortlichen > 0 \|\| kompass.oh… | ASSISTENZ |
| `kompass-luecken-frist` | Kompass.jsx:167 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && kompass.ohneVerantwortlichen > 0 \|\| kompass.oh… | ASSISTENZ |
| `kompass-liste` | Kompass.jsx:175 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && aufgaben.length | ASSISTENZ |
| `kompass-leer` | Kompass.jsx:180 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && !(aufgaben.length) | ASSISTENZ |
| `kompass-vertagt-box` | Kompass.jsx:186 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && vertagt.length | ASSISTENZ |
| `kompass-stumm` | Kompass.jsx:201 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && stumm.length | ASSISTENZ |
| `kompass-stumm-punkt` | Kompass.jsx:204 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && stumm.length && je Element von stumm | ASSISTENZ |
| `kompass-aufschuebe-stumm` | Kompass.jsx:212 | gfcockpit › Kompass (aussi monté par smart/Lage) | data-anker |  | !(!kompass \|\| kompass.gelesen !== true) && kompass.aufschuebeGelesen === false | ASSISTENZ |

## Ancres id (sélecteur #id)

| id | Fichier:ligne | Élément |
|---|---|---|
| `blr-datei` | BerichtLeser.jsx:482 | <input type=file> (Anlage wählen, bericht-leser) |
| `ef-grund-${eintrag.id}` | Entscheidungsfeld.jsx:153 | <textarea> Grund (Entscheidungsfeld) |
| `ef-rolle-${eintrag.id}` | Entscheidungsfeld.jsx:197 | <JosanWahl> Rolle (Entscheidungsfeld) |
| `aufg-ziel` | AufgabePanel.jsx:295 | <JosanWahl> Ziel-Abteilung (aufgabe-panel-zuweisen-form) |
| `aufg-eingabe-${b.id}` | AufgabePanel.jsx:326 | <textarea\|input> Eingabe d'une commande (aufgabe-panel-eingabe) |

## Recettes d'écran

| Recette | Écran | Ancres (absentes en gras) | Tout présent |
|---|---|---|---|
| `tor-koordinationRepository-berichtAlsGelesen` | koord | `koordination.koordination.bericht-als-gelesen` | oui |
| `tor-koordinationRepository-berichtLoeschen` | berichte | `koordination.koordination.bericht-loeschen` | oui |
| `tor-koordinationRepository-berichtSpeichern` | todos | `bericht-form-baustelle` | oui |
| `tor-koordinationRepository-berichtStatusSetzen` | koord | `bericht-setz-${eingabe.status}` | oui |
| `tor-koordinationRepository-entscheidungSchliessen` | entscheidungen | (CSS/texte seuls) | oui |
| `tor-koordinationRepository-entscheidungVertagen` | entscheidungen | `entscheidungen.dossier`, `dossier.geste`, `aufschieben`, `dossier.bestaetigung`, `dossier.ja` | oui |
| `tor-koordinationRepository-todoSpeichern` | todosall | (CSS/texte seuls) | oui |
| `tor-koordinationRepository-todoStatus` | todos | `aufgabe-panel-zeile`, `aufgabe-panel-erledigen`, `aufgabe-panel-bestaetigen` | oui |
| `tor-koordinationRepository-zielSpeichern` | ziele | (CSS/texte seuls) | oui |

## Drehbuch — lectures par ancre (top 40 sur 81)

| Ancre | Lectures | Présente | Relevée ici | Comment |
|---|---|---|---|---|
| `einsatzleiter-cockpit-accueil` | 170 | oui | oui | releve |
| `todo.koordination.todo-organisation` | 33 | oui | oui | releve |
| `schale-glocke` | 31 | oui |  | code src/modules/notifications/components/NotificationBell.jsx:235 |
| `dossier.tor` | 28 | oui |  | code src/legacy/App.jsx:5652 |
| `einsatzleiter-todos-ziele-bericht` | 24 | oui | oui | releve |
| `todos` | 23 | **non** |  |  |
| `teamleiter-ueberwachung-zugewiesen` | 18 | oui | oui | releve |
| `bericht-leser` | 16 | oui | oui | releve |
| `chefin-bericht-lesen` | 16 | oui | oui | releve |
| `chefin-digest` | 15 | oui | oui | releve |
| `aufgabe-panel-status` | 13 | oui | oui | releve |
| `teamleiter-ueberwachung-abteilungen` | 13 | oui | oui | releve |
| `teamleiter-ziel-pruefung` | 13 | **non** |  |  |
| `entscheidungen` | 12 | **non** |  |  |
| `teamleiter-koord-cockpit` | 12 | oui | oui | releve |
| `aufgabe-panel-zeile` | 11 | oui | oui | releve |
| `aufgabe-panel-liste` | 10 | oui | oui | releve |
| `koordination.koordination.todo-pruefung-aufheben` | 10 | oui | oui | releve |
| `schale-glocke-panel` | 10 | oui |  | code src/modules/notifications/components/NotificationBell.jsx:287 |
| `chefin-bericht-archivieren` | 9 | **non** |  |  |
| `koordination.koordination.bericht-als-gelesen` | 9 | oui | oui | releve |
| `teamleiter-aufgabe-organisation` | 9 | **non** |  |  |
| `chefin-aufgabe-pruefen` | 8 | **non** |  |  |
| `chefin-bericht-wiederherstellen` | 8 | **non** |  |  |
| `chefin-ziel-pruefen` | 8 | **non** |  |  |
| `koordination.koordination.todo-nachricht` | 8 | oui | oui | releve |
| `teamleiter-aufgabe-organisation-zurueck` | 8 | **non** |  |  |
| `teamleiter-aufgabe-pruefung` | 8 | **non** |  |  |
| `bericht-leser-status-in_bearbeitung` | 7 | oui | oui | releve |
| `cockpit` | 7 | oui | oui | releve |
| `gf.gesamtlage` | 7 | oui | oui | releve |
| `hoch474-berichte` | 7 | **non** |  |  |
| `koordination.koordination.bericht-loeschen` | 7 | oui | oui | releve |
| `teamleiter-aufgabe-loeschen` | 7 | **non** |  |  |
| `teamleiter-aufgabe-statut` | 7 | oui | oui | releve |
| `teamleiter-ziel-anlegen` | 7 | **non** |  |  |
| `teamleiter-ziel-loeschen` | 7 | **non** |  |  |
| `bericht-leser-anlage-senden` | 6 | oui | oui | releve |
| `gf.ma-dashboard` | 6 | oui | oui | releve |
| `teamleiter-aufgabe-zuweisen` | 6 | **non** |  |  |

## Absentes à 40211a70b

| Ancre | Citations | Cité par | Écrans | Remarque |
|---|---|---|---|---|
| `todos` | 23 | drehbuch.lesen 23 | todos 23 |  |
| `teamleiter-ziel-loeschen` | 22 | drehbuch.lesen 7, drehbuch.rezept 15 | ziele 7 |  |
| `teamleiter-aufgabe-zuweisen` | 20 | drehbuch.lesen 6, drehbuch.rezept 14 | todosall 6 |  |
| `teamleiter-ziel-pruefung` | 20 | drehbuch.lesen 13, drehbuch.rezept 7 | ziele 13 |  |
| `teamleiter-ziel-anlegen` | 17 | drehbuch.lesen 7, drehbuch.rezept 10 | ziele 7 |  |
| `chefin-bericht-archivieren` | 16 | drehbuch.lesen 9, drehbuch.rezept 7 | berichte 9 |  |
| `teamleiter-aufgabe-organisation` | 16 | drehbuch.lesen 9, drehbuch.rezept 7 | ueberwachung 9 |  |
| `teamleiter-aufgabe-organisation-zurueck` | 16 | drehbuch.lesen 8, drehbuch.rezept 8 | ueberwachung 8 |  |
| `chefin-bericht-wiederherstellen` | 15 | drehbuch.lesen 8, drehbuch.rezept 7 | berichte 8 |  |
| `teamleiter-aufgabe-loeschen` | 14 | drehbuch.lesen 7, drehbuch.rezept 7 | todosall 7 |  |
| `entscheidungen` | 12 | drehbuch.lesen 12 | entscheidungen 12 |  |
| `teamleiter-aufgabe-pruefung` | 12 | drehbuch.lesen 8, drehbuch.rezept 4 | todosall 8 |  |
| `chefin-ziel-pruefen` | 10 | drehbuch.lesen 8, drehbuch.rezept 2 | ziele 8 |  |
| `chefin-aufgabe-pruefen` | 9 | drehbuch.lesen 8, drehbuch.rezept 1 | todosall 8 |  |
| `hoch474-berichte` | 8 | drehbuch.lesen 7, drehbuch.rezept 1 | berichte 6, telefon-hochformat-474 1 |  |
| `teamleiter-berichte-archiv` | 8 | drehbuch.lesen 4, drehbuch.rezept 4 | berichte 3, koord 1 |  |
| `hoch474-entscheidungen` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | entscheidungen 3, telefon-hochformat-474 1 |  |
| `hoch474-gfcockpit` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | gfcockpit 3, telefon-hochformat-474 1 |  |
| `hoch474-koord` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | koord 3, telefon-hochformat-474 1 |  |
| `hoch474-todosall` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | todosall 3, telefon-hochformat-474 1 |  |
| `hoch474-ziele` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | ziele 3, telefon-hochformat-474 1 |  |
| `berichte` | 3 | drehbuch.lesen 3 | berichte 3 |  |
| `chefin-rentab-defizit` | 3 | drehbuch.lesen 2, drehbuch.rezept 1 | entscheidungen 2 |  |
| `todosall` | 3 | drehbuch.lesen 3 | todosall 3 |  |
| `einsatzleiter-cockpit-ist-zeiten` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | cockpit 1 |  |
| `hoch474-todos` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | telefon-hochformat-474 1 |  |
| `hoch474-ueberwachung` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | telefon-hochformat-474 1 |  |
| `koord` | 2 | drehbuch.lesen 2 | koord 2 |  |
| `teamleiter-eskalation-aufgabe-fallige` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | koord 1 |  |
| `ueberwachung` | 2 | drehbuch.lesen 2 | ueberwachung 2 |  |
| `ziele` | 2 | drehbuch.lesen 2 | ziele 2 |  |
| `bl-r2` | 1 | drehbuch.lesen 1 | bericht-leser 1 |  |
| `button.btn-prim.uk-btn` | 1 | drehbuch.rezept 1 |  | forme non-ancre (route, attribut ou sélecteur CSS) citée comme ancre |
| `chefin-ma-ansicht` | 1 | drehbuch.lesen 1 | gfcockpit 1 |  |
| `gfcockpit` | 1 | drehbuch.lesen 1 | gfcockpit 1 |  |
| `teamleiter-ziel-verdict-manuel` | 1 | drehbuch.rezept 1 |  |  |

Les absentes se répartissent en : noms de vue cités comme ancre (`todos`, `entscheidungen`, `berichte`, `todosall`, `koord`, `ueberwachung`, `ziele`, `gfcockpit` : une vue n'a pas de `data-anker` de ce nom) ; captures `hoch474-*` (format téléphone, aucun `data-anker`) ; ancres du registre de campagne VT2609 jamais posées dans le DOM (`teamleiter-ziel-*`, `teamleiter-aufgabe-*`, `chefin-bericht-archivieren/-wiederherstellen`, `chefin-ziel-pruefen`, `chefin-aufgabe-pruefen`, `teamleiter-berichte-archiv`, …) ; un sélecteur CSS. Aucune des 9 recettes d'écran du domaine n'en dépend : toutes sont `alleVorhanden: true`.
