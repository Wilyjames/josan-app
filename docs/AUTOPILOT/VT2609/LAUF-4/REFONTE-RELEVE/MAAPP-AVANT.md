# Relevé AVANT — domaine MAAPP (révision 40211a70b)

Référence avant la refonte de l'interface (canvas v32) pour l'app du Mitarbeiter (onglets heute, plan, stunden, chat, material, antr, profil) : vérifier qu'aucune ancre n'est retirée ni renommée et que les recettes d'écran rejouent ensuite. Relevé fait uniquement par `git show` / `git archive 40211a70b` ; le JSON compagnon `MAAPP-AVANT.json` porte le détail (ligne, élément, garde, attributs, instances, chevauchements).

## Comptes

- Sites d'ancre relevés : **237** (223 noms distincts ; 221 statiques, 16 dynamiques à gabarit ; 38 instances concrètes connues des gabarits)
- Par art : data-anker 186, prop:anker 32, data-testid 19
- Par onglet : ma-tab:heute 120, ma-tab:plan 34, ma-tab:antr 19, ma-tab:profil 13, ma-tab:chat 13, ma-tab:heute › ma-dokument 11, ma-tab:stunden 9, ma 8, ma-tab:antr › sonstige 4, ma-tab:plan / ma-tab:profil 3, ma-tab:antr › Kraftstoff 2, ma-tab:material 1
- Ancres aussi présentes dans un autre relevé (COQUE, DISPO, FUHRPARK, KOMMUNIKATION, LN, LOHN) : 51
- Recettes d'écran du domaine (`scripts/v10/lauf4/ecran/rezepte/*.json`) : **27**, dont **26** `alleVorhanden: true` ; 6 sans ancre (CSS/texte seuls)
- Lectures du Drehbuch du domaine : **2441** sur 13622 (143 ancres distinctes) ; 1797 visent une ancre présente ; 1044 une ancre relevée ici
- Ancres citées mais absentes à 40211a70b : **62** (918 citations)

## Périmètre

**app** : src/legacy/App.jsx 3270-3295 (montage <MA> : screen==='ma' / viewAsMa) ; src/legacy/App.jsx 19510-22131 : MaGrosseWarnung, MA (header.mahead, nav.tabbar, .macontent, Heute), MaUnterkunftPanel, MaFahrgemeinschaftPanel, MaFahrzeugPanel, MaPlan, MaStunden, MaChat, MaAntraege, MaProfil, FirstLogin, AntragModal ; src/legacy/App.jsx 22497-22520 : maUnbestaetigteKarten, maSichtbareKarten, MaBestZaehler

**module** : src/modules/ma/** (hors __tests__) ; src/ma/{MaSchlank.jsx,maSchale.js} (schlanke Schale) ; src/components/{MaDokument,MaSchichtInfo,MaSearch,SakraMappe}.jsx ; src/modules/*/components/Ma*.jsx : anschlaege/MaAnschlaege, antraege/MaSonstigeAntraege, audit/MaAbweichungMelden, audit/MaNkErklaerungen, chat/MaChatSchichten, notation/MaStellungnahme, unterkunft/MaUnterkunftKommend ; src/modules/material/components/MaterialMaBereich.jsx (onglet material) ; src/modules/kraftstoff/components/KraftstoffBereich.jsx (ma-tab:antr › Kraftstoff, monté seulement par MaAntraege App.jsx:21494) ; src/modules/smart/components/LageMitarbeiter.jsx (Heute) ; aucun src/modules/*/components/Mitarbeiter*.jsx à 40211a70b

**horsPerimetre** : composants montés dans l'app MA mais relevés par leur domaine : SchichtBestaetigung/GanzeWocheLeiste/Zeiterfassung (DISPO), sous-composants kraftstoff/fahrgemeinschaft/fuhrpark (FUHRPARK), NotificationBell/PushOptIn/JosanBand/JosanKnopf/SitzungsWache/TutorialAnstoss (COQUE/KOMMUNIKATION), SakraLnBereich/UnterwegsLeiste/DokumentAnsicht (LN), AssistentFrage (assistent), sous-composants material/* hors MaterialMaBereich (matériel Dispo) ; MaViewSwitch App.jsx:3639 (côté Dispo, 0 ancre)

**Règle d'existence** : présente à 40211a70b = nom relevé dans le périmètre (y compris instances connues des gabarits ma-tab-${id}, ma-anwesenheit-${s} et valeurs passées en prop anker aux composants locaux Leer/Stumm/Abschnitt/Zeile), ou nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() sur un git archive de 40211a70b:src (3345 noms), ou gabarit dynamique de src (préfixe ≥4), ou préfixe de concaténation codeAnker, ou résolution ANKER-RESOLUTION-LAUF3.json, ou id="…" littéral de src (recette qui vise un id) ; un nom avec ${eingabe…} est présent si son préfixe littéral prolonge une ancre/gabarit. Une lecture du Drehbuch écrite en sélecteur ([data-anker="X"][data-…]) est ramenée à X.

**Règle de domaine** : lecture/recette du domaine = ancre relevée dans le périmètre (nom ou gabarit), OU schirm dont la tête est ma / ma:* / ma-tab:* / ma/* / ma-heute|ma-plan|ma-stunden|ma-antr|ma-dokument|ma-abweichung|sakra-mappe|kraftstoff-meine-woche, OU nom ^(ma-|ma.|ma:|mitarbeiter-|sakra-mappe|lage-ma|heute.|antrag-|antr-|stundenkonto-|mc-ln-)

**Garde** : bedingung = garde de rendu calculée par AST (@babel/parser) : &&, ||, ?:, if/return anticipé, case, .map ; heuristique, à relire au fichier:ligne

### Fichiers

| Fichier | Écran | Ancres |
|---|---|---|
| `src/legacy/App.jsx` 3270-3295 | ma (Montage <MA> : screen==='ma' / viewAsMa) | |
| `src/legacy/App.jsx` 19510-19529 | ma-tab:heute / ma-tab:plan (MaGrosseWarnung) | |
| `src/legacy/App.jsx` 19530-20086 | ma (Rahmen MA : mahead, tabbar, macontent, heute, Suche, Modals) | |
| `src/legacy/App.jsx` 20087-20183 | ma-tab:profil (MaUnterkunftPanel) | |
| `src/legacy/App.jsx` 20184-20338 | ma-tab:profil (MaFahrgemeinschaftPanel) | |
| `src/legacy/App.jsx` 20339-20491 | ma-tab:profil (MaFahrzeugPanel, hors garde d'onglet) | |
| `src/legacy/App.jsx` 20492-21220 | ma-tab:plan (MaPlan) | |
| `src/legacy/App.jsx` 21221-21384 | ma-tab:stunden (MaStunden) | |
| `src/legacy/App.jsx` 21385-21466 | ma-tab:chat (MaChat) | |
| `src/legacy/App.jsx` 21467-21561 | ma-tab:antr (MaAntraege) | |
| `src/legacy/App.jsx` 21562-21868 | ma-tab:profil (MaProfil) | |
| `src/legacy/App.jsx` 21869-21910 | ma (FirstLogin, premier démarrage) | |
| `src/legacy/App.jsx` 21911-22131 | ma-tab:antr (AntragModal) | |
| `src/legacy/App.jsx` 22497-22520 | ma-tab:plan (MaBestZaehler) | |
| `src/legacy/App.jsx` (total) | | 52 |
| `src/ma/MaSchlank.jsx` | ma (schlanke Schale vor App, Reiter) | 3 |
| `src/ma/maSchale.js` | logique (.js, aucun rendu) | 0 |
| `src/components/MaDokument.jsx` | ma-tab:heute › ma-dokument | 11 |
| `src/components/MaSchichtInfo.jsx` | ma-tab:plan (Schichtkarte) | 6 |
| `src/components/MaSearch.jsx` | ma (Suche, Overlay) | 0 |
| `src/components/SakraMappe.jsx` | ma-tab:heute (Sakra-Mappe) | 76 |
| `src/modules/anschlaege/components/MaAnschlaege.jsx` | ma-tab:chat (Schwarzes Brett) | 1 |
| `src/modules/antraege/components/MaSonstigeAntraege.jsx` | ma-tab:antr › sonstige | 4 |
| `src/modules/audit/components/MaAbweichungMelden.jsx` | ma-tab:heute (Abweichung melden) | 17 |
| `src/modules/audit/components/MaNkErklaerungen.jsx` | ma-tab:antr (NK-Erklärungen) | 7 |
| `src/modules/chat/components/MaChatSchichten.jsx` | ma-tab:chat (Schicht-/Abteilungsfäden) | 12 |
| `src/modules/notation/components/MaStellungnahme.jsx` | ma-tab:antr (Stellungnahme) | 0 |
| `src/modules/unterkunft/components/MaUnterkunftKommend.jsx` | ma-tab:plan / ma-tab:profil (Unterkunft) | 3 |
| `src/modules/material/components/MaterialMaBereich.jsx` | ma-tab:material | 1 |
| `src/modules/kraftstoff/components/KraftstoffBereich.jsx` | ma-tab:antr › Kraftstoff | 2 |
| `src/modules/smart/components/LageMitarbeiter.jsx` | ma-tab:heute (Lage des Mitarbeiters) | 24 |
| `src/modules/ma/MeineUnterschriften.jsx` | ma-tab:profil (Meine Unterschriften) | 3 |
| `src/modules/ma/lnZiel.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/ma/maPlanLogik.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/ma/maPlanSchirm.jsx` | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | 11 |
| `src/modules/ma/maVers.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/ma/maWocheKalender.jsx` | ma-tab:plan (Wochenkalender) | 4 |
| `src/modules/ma/meineUnterschriften.js` | logique (.js, aucun rendu) | 0 |

## Ancres

| Ancre | Fichier:ligne | Écran | Art | Dyn. | Garde | Aussi dans |
|---|---|---|---|---|---|---|
| `ma-gruss` | App.jsx:19794 | ma (header.mahead) | data-anker |  |  | COQUE |
| `ma-tutorial` | App.jsx:19798 | ma (header.mahead) | data-anker |  |  | COQUE |
| `ma-tabbar` | App.jsx:19914 | ma (nav.tabbar) | data-anker |  |  | COQUE |
| `ma-tab-${id}` → ma-tab-heute, ma-tab-plan, ma-tab-stunden, ma-tab-chat, ma-tab-material, ma-tab-antr, ma-tab-profil | App.jsx:19916 | ma (nav.tabbar) | data-anker | oui | je Element von [["heute",tt("Heute"),I.check],["plan",tt("Plan"),I.plan],["stunden",tt("S… |  |
| `lage-ma.tor` | App.jsx:19961 | ma-tab:heute (MA, App.jsx) | data-anker |  | tab==="heute"&&!maDokId |  |
| `heute.abweichung.tor` | App.jsx:19991 | ma-tab:heute (MA, App.jsx) | data-anker |  | tab==="heute"&&!maDokId |  |
| `ma-dokument-tor` | App.jsx:19999 | ma-tab:heute (MA, App.jsx) | data-anker |  | tab==="heute"&&maDokId | LN |
| `josan-band-ende` | App.jsx:20058 | ma (pied de .macontent, tous onglets) | data-anker |  | !maDokId | COQUE |
| `ma-unterkunft-problem` | App.jsx:20149 | ma-tab:profil (MaUnterkunftPanel) | data-anker |  |  |  |
| `mitarbeiter-fahrgemeinschaft` | App.jsx:20217 | ma-tab:profil (MaFahrgemeinschaftPanel) | prop:anker |  |  |  |
| `ma-fg-abgesprungen` | App.jsx:20272 | ma-tab:profil (MaFahrgemeinschaftPanel) | data-anker |  | !(fgQ.isLoading) && meine.length && je Element von meine && !!abgesprungen.length |  |
| `fuhrpark-qr-selfservice-ma` | App.jsx:20428 | ma-tab:profil (MaFahrzeugPanel, hors garde d'onglet) | prop:anker |  | sichtbar |  |
| `ma-fz-tuev` | App.jsx:20438 | ma-tab:profil (MaFahrzeugPanel, hors garde d'onglet) | data-anker |  | sichtbar && !(fp.fehler) && !(fp.laedt) && meins && c |  |
| `ma-fz-adac` | App.jsx:20438 | ma-tab:profil (MaFahrzeugPanel, hors garde d'onglet) | data-anker |  | sichtbar && !(fp.fehler) && !(fp.laedt) && meins && maAdacText(meins,dateLabel) |  |
| `ma-sakra-zeit` | App.jsx:20797 | ma-tab:plan (MaPlan) | data-anker |  | sakraHeute |  |
| `ma-plan-naechste` | App.jsx:20850 | ma-tab:plan (MaPlan) | data-anker |  | next |  |
| `ma-plan-keine-naechste` | App.jsx:20860 | ma-tab:plan (MaPlan) | data-anker |  | !next |  |
| `ma-plan-karte-details` | App.jsx:20903 | ma-tab:plan (MaPlan) | data-anker |  | week && je Element von DAYS && !(!list.length&&!a) && je Element von list |  |
| `ma-anwesenheit-${s}` → ma-anwesenheit-unterwegs, ma-anwesenheit-vorort, ma-anwesenheit-feierabend | App.jsx:20956 | ma-tab:plan (MaPlan) | data-anker | oui | week && je Element von DAYS && !(!list.length&&!a) && je Element von list && isToday&&!ab… |  |
| `mc-ln-nachweis` | App.jsx:21044 | ma-tab:plan (MaPlan) | data-testid |  | week && je Element von DAYS && !(!list.length&&!a) && je Element von list && !(!darfLn\|\|!… |  |
| `ma-ln-monat-zu` | App.jsx:21081 | ma-tab:plan (MaPlan) | data-anker |  | week && je Element von DAYS && !(!list.length&&!a) && je Element von list && !(!darfLn\|\|!… | LN |
| `mc-ln-ist` | App.jsx:21092 | ma-tab:plan (MaPlan) | data-testid |  | week && je Element von DAYS && !(!list.length&&!a) && je Element von list && dd&&dd<=new … |  |
| `ma-ist-abgerechnet` | App.jsx:21095 | ma-tab:plan (MaPlan) | data-anker |  | week && je Element von DAYS && !(!list.length&&!a) && je Element von list && dd&&dd<=new … |  |
| `mitarbeiter-ist-zeit` | App.jsx:21103 | ma-tab:plan (MaPlan) | data-anker |  | week && je Element von DAYS && !(!list.length&&!a) && je Element von list && dd&&dd<=new … |  |
| `mitarbeiter-psa` | App.jsx:21126 | ma-tab:plan (MaPlan) | data-anker |  | week && je Element von DAYS && !(!list.length&&!a) && je Element von list && open[ok+"p"] |  |
| `cbar-plan-sperre` | App.jsx:21167 | ma-tab:plan (MaPlan) | data-testid |  | week && !(best.alleGruen) && !(!eins.some(e=>e.wirk.zaehlt\|\|e.unbestaetigt)) && best.fael… |  |
| `mitarbeiter-notfall` | App.jsx:21173 | ma-tab:plan (MaPlan) | data-anker |  |  |  |
| `mitarbeiter-stunden` | App.jsx:21257 | ma-tab:stunden (MaStunden) | data-anker |  |  |  |
| `ma-stunden-kopf` | App.jsx:21259 | ma-tab:stunden (MaStunden) | data-anker |  |  |  |
| `ma-stunden-geplant` | App.jsx:21261 | ma-tab:stunden (MaStunden) | data-testid |  | mPlan>0 |  |
| `ma-stunden-gesamt` | App.jsx:21261 | ma-tab:stunden (MaStunden) | data-testid |  |  |  |
| `ma-stunden-tag-geplant` | App.jsx:21268 | ma-tab:stunden (MaStunden) | data-testid |  | seg==="tag" && je Element von proPlan |  |
| `ma-stunden-tag-zeile` | App.jsx:21269 | ma-tab:stunden (MaStunden) | data-testid |  | seg==="tag" && proTag.length && je Element von proTag |  |
| `stundenkonto-vertrag-fehlt` | App.jsx:21347 | ma-tab:stunden (MaStunden) | data-testid |  | sk.fehlt |  |
| `stundenkonto-label` | App.jsx:21374 | ma-tab:stunden (MaStunden) | data-testid |  |  |  |
| `stundenkonto-gutschrift` | App.jsx:21374 | ma-tab:stunden (MaStunden) | data-testid |  | gs.minuten>0 |  |
| `ma-antrag-kraftstoff` | App.jsx:21510 | ma-tab:antr (MaAntraege) | data-anker |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `antrag-urlaub` | App.jsx:21517 | ma-tab:antr (MaAntraege) | data-testid |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `ma-antrag-urlaub` | App.jsx:21517 | ma-tab:antr (MaAntraege) | data-anker |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `antrag-krank` | App.jsx:21518 | ma-tab:antr (MaAntraege) | data-testid |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `antrag-gespraech` | App.jsx:21519 | ma-tab:antr (MaAntraege) | data-testid |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `mitarbeiter-gespraech` | App.jsx:21519 | ma-tab:antr (MaAntraege) | data-anker |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `antrag-sonstige` | App.jsx:21524 | ma-tab:antr (MaAntraege) | data-testid |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `mitarbeiter-sonstige` | App.jsx:21525 | ma-tab:antr (MaAntraege) | data-anker |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `mitarbeiter-tausch` | App.jsx:21526 | ma-tab:antr (MaAntraege) | data-anker |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `antr-ln-anfragen` | App.jsx:21531 | ma-tab:antr (MaAntraege) | data-testid |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `antr-meine` | App.jsx:21543 | ma-tab:antr (MaAntraege) | data-testid |  | !(["tausch","vorschuss","checkin"].includes(bereich)) && !(bereich==="ln") && !(bereich==… | PERSONAL |
| `ma-verfuegbarkeit` | App.jsx:21838 | ma-tab:profil (MaProfil) | data-anker |  | !(!me) |  |
| `ma-profil.benachrichtigungen` | App.jsx:21852 | ma-tab:profil (MaProfil) | prop:anker |  | !(!me) && !viewAs | KOMMUNIKATION |
| `ma-profil.profilwahl` | App.jsx:21855 | ma-tab:profil (MaProfil) | prop:anker |  | !(!me) && !viewAs&&typeof onProfilwahl==="function" |  |
| `ma-profilwahl` | App.jsx:21857 | ma-tab:profil (MaProfil) | data-anker |  | !(!me) && !viewAs&&typeof onProfilwahl==="function" |  |
| `sonstige-text` | App.jsx:22052 | ma-tab:antr (AntragModal) | data-testid |  | typ==="sonstige" | PERSONAL |
| `ma-schlank` | MaSchlank.jsx:63 | ma (schlanke Schale vor App, Reiter) | data-anker |  | !(voll) |  |
| `ma-tabbar` | MaSchlank.jsx:65 | ma (schlanke Schale vor App, Reiter) | data-anker |  | !(voll) | COQUE |
| `ma-tab-${id}` → ma-tab-heute, ma-tab-plan, ma-tab-stunden, ma-tab-chat, ma-tab-material, ma-tab-antr, ma-tab-profil | MaSchlank.jsx:67 | ma (schlanke Schale vor App, Reiter) | data-anker | oui | !(voll) && je Element von MA_REITER |  |
| `ma-dokument` | MaDokument.jsx:71 | ma-tab:heute › ma-dokument | data-anker |  |  | LN |
| `${anker}` → ma-dokument-ohne-vorlage, ma-dokument-ungelesen, ma-dokument-weg | MaDokument.jsx:72 | ma-tab:heute › ma-dokument | data-anker | oui |  | DISPO |
| `ma-dokument-zurueck` | MaDokument.jsx:77 | ma-tab:heute › ma-dokument | data-anker |  | typeof onSchliessen === "function" | LN |
| `ma-dokument` | MaDokument.jsx:215 | ma-tab:heute › ma-dokument | data-anker |  | kunde | LN |
| `ma-dokument-ungelesen` | MaDokument.jsx:273 | ma-tab:heute › ma-dokument | prop:anker |  | !(kunde) && alle === null |  |
| `ma-dokument-weg` | MaDokument.jsx:278 | ma-tab:heute › ma-dokument | prop:anker |  | !(alle === null) && !(kunde) && !dokument |  |
| `ma-dokument-ohne-vorlage` | MaDokument.jsx:283 | ma-tab:heute › ma-dokument | prop:anker |  | !(!dokument) && !(alle === null) && !(kunde) && !gabarit |  |
| `ma-dokument` | MaDokument.jsx:470 | ma-tab:heute › ma-dokument | data-anker |  | !(!gabarit) && !(!dokument) && !(alle === null) && !(kunde) | LN |
| `ma-dokument-ohne-netz` | MaDokument.jsx:475 | ma-tab:heute › ma-dokument | data-anker |  | !(!gabarit) && !(!dokument) && !(alle === null) && !(kunde) && quelle === "geraet" | LN |
| `ma-dokument-unterwegs` | MaDokument.jsx:480 | ma-tab:heute › ma-dokument | data-anker |  | !(!gabarit) && !(!dokument) && !(alle === null) && !(kunde) && eigeneGesten.length > 0 | LN |
| `ma-dokument-unterwegs-geste` | MaDokument.jsx:482 | ma-tab:heute › ma-dokument | data-anker |  | !(!gabarit) && !(!dokument) && !(alle === null) && !(kunde) && eigeneGesten.length > 0 &&… | LN |
| `ma-schicht-adresse` | MaSchichtInfo.jsx:45 | ma-tab:plan (Schichtkarte) | data-anker |  | !(!m \|\| m.ausfall) && m.addr |  |
| `ma-schicht-sap` | MaSchichtInfo.jsx:53 | ma-tab:plan (Schichtkarte) | data-anker |  | !(!m \|\| m.ausfall) && m.sap |  |
| `ma-schicht-share` | MaSchichtInfo.jsx:54 | ma-tab:plan (Schichtkarte) | data-anker |  | !(!m \|\| m.ausfall) && m.shareId |  |
| `ma-schicht-team` | MaSchichtInfo.jsx:58 | ma-tab:plan (Schichtkarte) | data-anker |  | !(!m \|\| m.ausfall) && m.team.length > 0 |  |
| `ma-schicht-fahrzeug` | MaSchichtInfo.jsx:67 | ma-tab:plan (Schichtkarte) | data-anker |  | !(!m \|\| m.ausfall) |  |
| `ma-schicht-material` | MaSchichtInfo.jsx:76 | ma-tab:plan (Schichtkarte) | data-anker |  | !(!m \|\| m.ausfall) && m.material.length > 0 |  |
| `${anker}` → sakra-mappe-chat, sakra-mappe-chat-stumm, sakra-mappe-checkliste, sakra-mappe-checkliste-stumm, sakra-mappe-dokumente, sakra-mappe-dokumente-stumm, sakra-mappe-eigentum, sakra-mappe-eigentum-stumm, sakra-mappe-einweisung, sakra-mappe-einweisung-stumm, sakra-mappe-hinweise, sakra-mappe-hinweise-stumm, sakra-mappe-kontakte, sakra-mappe-kontakte-stumm, sakra-mappe-kopfpunkte-stumm, sakra-mappe-material, sakra-mappe-material-beimir-stumm, sakra-mappe-material-eigentum-stumm, sakra-mappe-material-erwartet-stumm, sakra-mappe-material-stumm, sakra-mappe-nachweis, sakra-mappe-nachweis-stumm, sakra-mappe-ungelesen | SakraMappe.jsx:44 | ma-tab:heute (Sakra-Mappe) | data-anker | oui |  | DISPO |
| `${anker}` → sakra-mappe-chat, sakra-mappe-chat-stumm, sakra-mappe-checkliste, sakra-mappe-checkliste-stumm, sakra-mappe-dokumente, sakra-mappe-dokumente-stumm, sakra-mappe-eigentum, sakra-mappe-eigentum-stumm, sakra-mappe-einweisung, sakra-mappe-einweisung-stumm, sakra-mappe-hinweise, sakra-mappe-hinweise-stumm, sakra-mappe-kontakte, sakra-mappe-kontakte-stumm, sakra-mappe-kopfpunkte-stumm, sakra-mappe-material, sakra-mappe-material-beimir-stumm, sakra-mappe-material-eigentum-stumm, sakra-mappe-material-erwartet-stumm, sakra-mappe-material-stumm, sakra-mappe-nachweis, sakra-mappe-nachweis-stumm, sakra-mappe-ungelesen | SakraMappe.jsx:53 | ma-tab:heute (Sakra-Mappe) | data-anker | oui |  | DISPO |
| `sakra-mappe-kopfpunkte-stumm` | SakraMappe.jsx:77 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !kopf \|\| kopf.gelesen !== true |  |
| `sakra-mappe-kopfpunkte-leer` | SakraMappe.jsx:81 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!kopf \|\| kopf.gelesen !== true) && !kopf.punkte.length && !kopf.stumm.length |  |
| `sakra-mappe-kopfpunkte` | SakraMappe.jsx:87 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!kopf.punkte.length && !kopf.stumm.length) && !(!kopf \|\| kopf.gelesen !== true) |  |
| `sakra-mappe-kopfpunkte-anzahl` | SakraMappe.jsx:91 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!kopf.punkte.length && !kopf.stumm.length) && !(!kopf \|\| kopf.gelesen !== true) && kopf… |  |
| `sakra-mappe-kopfpunkt` | SakraMappe.jsx:97 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!kopf.punkte.length && !kopf.stumm.length) && !(!kopf \|\| kopf.gelesen !== true) && kopf… |  |
| `sakra-mappe-kopfpunkte-ungemessen` | SakraMappe.jsx:108 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!kopf.punkte.length && !kopf.stumm.length) && !(!kopf \|\| kopf.gelesen !== true) && kopf… |  |
| `sakra-mappe-unterwegs-tor` | SakraMappe.jsx:138 | ma-tab:heute (Sakra-Mappe) | data-anker |  |  |  |
| `sakra-mappe-zur-unterschrift` | SakraMappe.jsx:164 | ma-tab:heute (Sakra-Mappe) | data-anker |  | zu && zu.gemessen && zu.liste.length |  |
| `sakra-mappe-zu-anzahl` | SakraMappe.jsx:166 | ma-tab:heute (Sakra-Mappe) | data-anker |  | zu && zu.gemessen && zu.liste.length && zuOffen |  |
| `sakra-mappe-zu-dokument` | SakraMappe.jsx:170 | ma-tab:heute (Sakra-Mappe) | data-anker |  | zu && zu.gemessen && zu.liste.length && je Element von zu.liste |  |
| `sakra-mappe-zu-wartet` | SakraMappe.jsx:189 | ma-tab:heute (Sakra-Mappe) | data-anker |  | zu && zu.gemessen && zu.liste.length && je Element von zu.liste && d.art === ZU_ART.WARTET |  |
| `sakra-mappe-zu-kenntnis` | SakraMappe.jsx:194 | ma-tab:heute (Sakra-Mappe) | data-anker |  | zu && zu.gemessen && zu.liste.length && je Element von zu.liste && d.art === ZU_ART.KENNT… |  |
| `sakra-mappe-zu-oeffnen` | SakraMappe.jsx:200 | ma-tab:heute (Sakra-Mappe) | data-anker |  | zu && zu.gemessen && zu.liste.length && je Element von zu.liste && onDokument |  |
| `sakra-mappe` | SakraMappe.jsx:217 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !mappe \|\| mappe.gemessen !== true |  |
| `sakra-mappe-kopf` | SakraMappe.jsx:218 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !mappe \|\| mappe.gemessen !== true |  |
| `sakra-mappe-ungelesen` | SakraMappe.jsx:222 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !mappe \|\| mappe.gemessen !== true |  |
| `sakra-mappe` | SakraMappe.jsx:233 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) |  |
| `sakra-mappe-kopf` | SakraMappe.jsx:234 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) |  |
| `sakra-mappe-datum` | SakraMappe.jsx:236 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) |  |
| `sakra-mappe-frei` | SakraMappe.jsx:246 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && !mappe.schichten.length |  |
| `sakra-mappe-schicht` | SakraMappe.jsx:255 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-schicht-kopf` | SakraMappe.jsx:258 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-zeit` | SakraMappe.jsx:260 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-fakten` | SakraMappe.jsx:269 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-treffpunkt` | SakraMappe.jsx:270 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-funktion` | SakraMappe.jsx:271 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-kunde` | SakraMappe.jsx:273 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-anr` | SakraMappe.jsx:274 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten |  |
| `sakra-mappe-kontakte` | SakraMappe.jsx:282 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.kontakte.geme… |  |
| `sakra-mappe-kontakt` | SakraMappe.jsx:286 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.kontakte.geme… |  |
| `sakra-mappe-kontakte-leer` | SakraMappe.jsx:294 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.kontakte.geme… |  |
| `sakra-mappe-kontakte-stumm` | SakraMappe.jsx:297 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.kontakte.ge… |  |
| `sakra-mappe-hinweise` | SakraMappe.jsx:301 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.hinweise.geme… |  |
| `sakra-mappe-hinweis` | SakraMappe.jsx:306 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.hinweise.geme… |  |
| `sakra-mappe-hinweise-leer` | SakraMappe.jsx:313 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.hinweise.geme… |  |
| `sakra-mappe-hinweise-stumm` | SakraMappe.jsx:316 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.hinweise.ge… |  |
| `sakra-mappe-eigentum` | SakraMappe.jsx:320 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.eigentum.geme… |  |
| `sakra-mappe-eigentum-feld` | SakraMappe.jsx:323 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.eigentum.geme… |  |
| `sakra-mappe-eigentum-stumm` | SakraMappe.jsx:330 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.eigentum.ge… |  |
| `sakra-mappe-einweisung` | SakraMappe.jsx:334 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.einweisung.ge… |  |
| `sakra-mappe-einweisung-stand` | SakraMappe.jsx:337 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.einweisung.ge… |  |
| `sakra-mappe-einweisung-leer` | SakraMappe.jsx:342 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.einweisung.ge… |  |
| `sakra-mappe-einweisung-stumm` | SakraMappe.jsx:345 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.einweisung.… |  |
| `sakra-mappe-checkliste` | SakraMappe.jsx:349 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.checkliste.ge… |  |
| `sakra-mappe-checkliste-leer` | SakraMappe.jsx:355 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.checkliste.ge… |  |
| `sakra-mappe-checkliste-punkt` | SakraMappe.jsx:360 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.checkliste.ge… |  |
| `sakra-mappe-checkliste-vollstaendig` | SakraMappe.jsx:363 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.checkliste.ge… |  |
| `sakra-mappe-checkliste-oeffnen` | SakraMappe.jsx:367 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.checkliste.ge… |  |
| `sakra-mappe-checkliste-stumm` | SakraMappe.jsx:373 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.checkliste.… |  |
| `sakra-mappe-nachweis` | SakraMappe.jsx:377 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.nachweis.geme… |  |
| `sakra-mappe-nachweis-stand` | SakraMappe.jsx:378 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.nachweis.geme… |  |
| `sakra-mappe-nachweis-oeffnen` | SakraMappe.jsx:384 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.nachweis.geme… |  |
| `sakra-mappe-nachweis-stumm` | SakraMappe.jsx:389 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.nachweis.ge… |  |
| `sakra-mappe-dokumente` | SakraMappe.jsx:403 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.dokumente && … |  |
| `sakra-mappe-dokument` | SakraMappe.jsx:408 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.dokumente && … |  |
| `sakra-mappe-dokument-oeffnen` | SakraMappe.jsx:430 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.dokumente && … |  |
| `sakra-mappe-dokumente-leer` | SakraMappe.jsx:439 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.dokumente && … |  |
| `sakra-mappe-dokumente-stumm` | SakraMappe.jsx:442 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.dokumente &… |  |
| `sakra-mappe-material` | SakraMappe.jsx:446 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-erwartet-stumm` | SakraMappe.jsx:453 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-erwartet` | SakraMappe.jsx:455 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-posten` | SakraMappe.jsx:457 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-nicht-erhalten` | SakraMappe.jsx:465 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-erwartet` | SakraMappe.jsx:483 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-eigentum` | SakraMappe.jsx:489 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-eigentum-stumm` | SakraMappe.jsx:494 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-beimir-stumm` | SakraMappe.jsx:496 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-beimir` | SakraMappe.jsx:497 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-oeffnen` | SakraMappe.jsx:502 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.material.geme… |  |
| `sakra-mappe-material-stumm` | SakraMappe.jsx:506 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.material.ge… |  |
| `sakra-mappe-chat` | SakraMappe.jsx:510 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.chat.gemessen |  |
| `sakra-mappe-chat-oeffnen` | SakraMappe.jsx:512 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && s.chat.gemessen |  |
| `sakra-mappe-chat-stumm` | SakraMappe.jsx:517 | ma-tab:heute (Sakra-Mappe) | prop:anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && !(s.chat.gemess… |  |
| `sakra-mappe-stumm-zeile` | SakraMappe.jsx:524 | ma-tab:heute (Sakra-Mappe) | data-anker |  | !(!mappe \|\| mappe.gemessen !== true) && je Element von mappe.schichten && stumm.length > 0 |  |
| `mitarbeiter-schwarzes-brett` | MaAnschlaege.jsx:83 | ma-tab:chat (Schwarzes Brett) | data-anker |  | !(an.liste.length === 0) && je Element von an.liste | KOMMUNIKATION |
| `mitarbeiter-checkin` | MaSonstigeAntraege.jsx:57 | ma-tab:antr › sonstige | data-anker |  | !(!schichten.length) && je Element von schichten | PERSONAL |
| `antrag-senden` | MaSonstigeAntraege.jsx:259 | ma-tab:antr › sonstige | data-testid |  |  | PERSONAL |
| `antrag-absage` | MaSonstigeAntraege.jsx:272 | ma-tab:antr › sonstige | data-testid |  | absage | PERSONAL |
| `mitarbeiter-tausch-antwort` | MaSonstigeAntraege.jsx:408 | ma-tab:antr › sonstige | data-anker |  | !(!me) && ansicht === "tausch" && anMich.length > 0 && je Element von anMich | PERSONAL |
| `ma.abweichung` | MaAbweichungMelden.jsx:154 | ma-tab:heute (Abweichung melden) | data-anker |  |  |  |
| `ma.abweichung.zahl` | MaAbweichungMelden.jsx:157 | ma-tab:heute (Abweichung melden) | data-anker |  |  |  |
| `ma.abweichung.oeffnen` | MaAbweichungMelden.jsx:164 | ma-tab:heute (Abweichung melden) | data-anker |  | !offen |  |
| `ma.abweichung.panel` | MaAbweichungMelden.jsx:169 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) |  |
| `ma.abweichung.was` | MaAbweichungMelden.jsx:170 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) |  |
| `ma.abweichung.wo` | MaAbweichungMelden.jsx:176 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) |  |
| `ma.abweichung.wo-quelle` | MaAbweichungMelden.jsx:187 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) && vorschlag && ort === null |  |
| `ma.abweichung.wann` | MaAbweichungMelden.jsx:192 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) |  |
| `ma.abweichung.text` | MaAbweichungMelden.jsx:197 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) |  |
| `ma.abweichung.foto` | MaAbweichungMelden.jsx:205 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) && typeof onFoto === "function" |  |
| `ma.abweichung.abbrechen` | MaAbweichungMelden.jsx:215 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) |  |
| `ma.abweichung.senden` | MaAbweichungMelden.jsx:217 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!offen) |  |
| `ma.abweichung.meine` | MaAbweichungMelden.jsx:226 | ma-tab:heute (Abweichung melden) | data-anker |  |  |  |
| `ma.abweichung.ungelesen` | MaAbweichungMelden.jsx:228 | ma-tab:heute (Abweichung melden) | data-anker |  | !gelesen |  |
| `ma.abweichung.keine` | MaAbweichungMelden.jsx:230 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!gelesen) && meine.length === 0 |  |
| `ma.abweichung.fall` | MaAbweichungMelden.jsx:233 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!gelesen) && !(meine.length === 0) && je Element von meine |  |
| `ma.abweichung.stand` | MaAbweichungMelden.jsx:236 | ma-tab:heute (Abweichung melden) | data-anker |  | !(!gelesen) && !(meine.length === 0) && je Element von meine |  |
| `ma.nk-erklaerungen-ungelesen` | MaNkErklaerungen.jsx:44 | ma-tab:antr (NK-Erklärungen) | data-anker |  | q.isError |  |
| `ma.nk-erklaerungen` | MaNkErklaerungen.jsx:66 | ma-tab:antr (NK-Erklärungen) | data-anker |  | !(!Array.isArray(liste) \|\| !liste.length) && !(q.isError) |  |
| `ma.nk-erklaerung-refus` | MaNkErklaerungen.jsx:69 | ma-tab:antr (NK-Erklärungen) | data-anker |  | !(!Array.isArray(liste) \|\| !liste.length) && !(q.isError) && refus |  |
| `ma.nk-erklaerung` | MaNkErklaerungen.jsx:71 | ma-tab:antr (NK-Erklärungen) | data-anker |  | !(!Array.isArray(liste) \|\| !liste.length) && !(q.isError) && je Element von liste |  |
| `ma.nk-erklaerung-gegeben` | MaNkErklaerungen.jsx:75 | ma-tab:antr (NK-Erklärungen) | data-anker |  | !(!Array.isArray(liste) \|\| !liste.length) && !(q.isError) && je Element von liste && x.an… |  |
| `ma.nk-erklaerung-text` | MaNkErklaerungen.jsx:78 | ma-tab:antr (NK-Erklärungen) | data-anker |  | !(!Array.isArray(liste) \|\| !liste.length) && !(q.isError) && je Element von liste && !(x.… |  |
| `ma.nk-erklaerung-senden` | MaNkErklaerungen.jsx:81 | ma-tab:antr (NK-Erklärungen) | data-anker |  | !(!Array.isArray(liste) \|\| !liste.length) && !(q.isError) && je Element von liste && !(x.… |  |
| `ma-chat-oeffnen-fehler` | MaChatSchichten.jsx:201 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker |  | !(aktiv) && !!oeffnenFehler | KOMMUNIKATION |
| `ma-chat.fil.${f.konvId}` | MaChatSchichten.jsx:212 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | !(aktiv) && je Element von abtAktiv | KOMMUNIKATION |
| `ma-chat.fil.${f.konvId}` | MaChatSchichten.jsx:233 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | !(aktiv) && abtArchiv.length > 0 && je Element von abtArchiv | KOMMUNIKATION |
| `ma-chat.fil.${s.id}` | MaChatSchichten.jsx:260 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | !(aktiv) && !(schichten.length === 0) && je Element von schichten | KOMMUNIKATION |
| `mitarbeiter-chat-dispo` | MaChatSchichten.jsx:464 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker |  | art === "abteilung" | KOMMUNIKATION |
| `mitarbeiter-chat-schicht` | MaChatSchichten.jsx:464 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker |  | !(art === "abteilung") | KOMMUNIKATION |
| `ma-chat.lesung-zuruecknehmen` | MaChatSchichten.jsx:481 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker |  | !nurLesen && michId | KOMMUNIKATION |
| `ma-chat.nachricht.${m.id}` | MaChatSchichten.jsx:532 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | konv.list.length && je Element von konv.list | KOMMUNIKATION |
| `ma-chat.nachricht-bearbeiten.${m.id}` | MaChatSchichten.jsx:548 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | konv.list.length && je Element von konv.list && korrigierbar && bearbeite !== m.id | KOMMUNIKATION |
| `ma-chat.nachricht-zurueckziehen.${m.id}` | MaChatSchichten.jsx:550 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | konv.list.length && je Element von konv.list && korrigierbar && bearbeite !== m.id | KOMMUNIKATION |
| `ma-chat.nachricht-text.${m.id}` | MaChatSchichten.jsx:564 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | konv.list.length && je Element von konv.list && korrigierbar && bearbeite === m.id | KOMMUNIKATION |
| `ma-chat.nachricht-speichern.${m.id}` | MaChatSchichten.jsx:568 | ma-tab:chat (Schicht-/Abteilungsfäden) | data-anker | oui | konv.list.length && je Element von konv.list && korrigierbar && bearbeite === m.id | KOMMUNIKATION |
| `ma-schicht-unterkunft` | MaUnterkunftKommend.jsx:26 | ma-tab:plan / ma-tab:profil (Unterkunft) | data-anker |  | !(!uh) && !(!datum) |  |
| `ma-unterkunft-kommend` | MaUnterkunftKommend.jsx:43 | ma-tab:plan / ma-tab:profil (Unterkunft) | data-anker |  | !(!liste.length) |  |
| `ma-unterkunft-kommend.eintrag` | MaUnterkunftKommend.jsx:46 | ma-tab:plan / ma-tab:profil (Unterkunft) | data-anker |  | !(!liste.length) && je Element von liste |  |
| `ma-material-scan` | MaterialMaBereich.jsx:201 | ma-tab:material | data-anker |  |  |  |
| `kraftstoff.meine-anfragen` | KraftstoffBereich.jsx:28 | ma-tab:antr › Kraftstoff | data-anker |  |  | FUHRPARK |
| `kraftstoff.neue-anfrage` | KraftstoffBereich.jsx:29 | ma-tab:antr › Kraftstoff | data-anker |  |  | FUHRPARK |
| `lage-ma-horizont` | LageMitarbeiter.jsx:49 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  |  |  |
| `lage-ma-offen` | LageMitarbeiter.jsx:59 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(h.stand === LAGE_STAND.NICHT_GELESEN) && !(h.stand === LAGE_STAND.LEER) && h.kompass.ge… |  |
| `lage-ma-punkt` | LageMitarbeiter.jsx:71 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(h.stand === LAGE_STAND.NICHT_GELESEN) && !(h.stand === LAGE_STAND.LEER) && h.kompass.pu… |  |
| `lage-ma-nachweis` | LageMitarbeiter.jsx:82 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(h.stand === LAGE_STAND.NICHT_GELESEN) && !(h.stand === LAGE_STAND.LEER) && h.nachweise.… |  |
| `start.ma.countdown` | LageMitarbeiter.jsx:150 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | n && cd |  |
| `start.ma` | LageMitarbeiter.jsx:170 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  |  |  |
| `start.ma.kw` | LageMitarbeiter.jsx:173 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | startKw(zeit) |  |
| `start.ma.stand` | LageMitarbeiter.jsx:176 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  |  |  |
| `start.ma.naechste` | LageMitarbeiter.jsx:181 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | planGelesen && typeof onPlan === "function" |  |
| `start.ma.naechste` | LageMitarbeiter.jsx:182 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | planGelesen && !(typeof onPlan === "function") |  |
| `start.ma.heute` | LageMitarbeiter.jsx:183 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | planGelesen |  |
| `start.ma.tun` | LageMitarbeiter.jsx:201 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | planGelesen && tun.length && je Element von tun |  |
| `start.ma.alles` | LageMitarbeiter.jsx:207 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | planGelesen && !(tun.length) |  |
| `start.ma.ohne-plan` | LageMitarbeiter.jsx:212 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(planGelesen) |  |
| `start.ma.woche` | LageMitarbeiter.jsx:214 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | woche |  |
| `start.ma.woche.zahl` | LageMitarbeiter.jsx:217 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | woche |  |
| `start.ma.tag` | LageMitarbeiter.jsx:223 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | woche && je Element von woche |  |
| `lage-ma` | LageMitarbeiter.jsx:246 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !lage |  |
| `lage-ma-stumm` | LageMitarbeiter.jsx:248 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !lage |  |
| `start.ma.mehr` | LageMitarbeiter.jsx:254 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(!lage) |  |
| `lage-ma` | LageMitarbeiter.jsx:256 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(!lage) |  |
| `lage-ma-dimension` | LageMitarbeiter.jsx:274 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(!lage) && je Element von lage.dimensionen.filter((d) => d.gemessen \|\| d.grund !== OHNE_… |  |
| `lage-ma-dimension-oeffnen` | LageMitarbeiter.jsx:277 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(!lage) && je Element von lage.dimensionen.filter((d) => d.gemessen \|\| d.grund !== OHNE_… |  |
| `lage-ma-grund` | LageMitarbeiter.jsx:297 | ma-tab:heute (Lage des Mitarbeiters) | data-anker |  | !(!lage) && je Element von [...je.entries()] |  |
| `ma-profil.meine-unterschriften` | MeineUnterschriften.jsx:18 | ma-tab:profil (Meine Unterschriften) | data-anker |  |  |  |
| `ma-profil.meine-unterschriften.zeile` | MeineUnterschriften.jsx:27 | ma-tab:profil (Meine Unterschriften) | data-anker |  | !(!r.gemessen) && !(!r.liste.length) && je Element von r.liste |  |
| `ma-profil.meine-unterschriften.oeffnen` | MeineUnterschriften.jsx:33 | ma-tab:profil (Meine Unterschriften) | data-anker |  | !(!r.gemessen) && !(!r.liste.length) && je Element von r.liste && z.oeffnen && onOeffnen |  |
| `ma-plan-treffpunkt` | maPlanSchirm.jsx:25 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker |  | !(!t.text && !t.url && !route) |  |
| `${anker}` → ma-plan-beleg-zeile, ma-plan-ln-zeile | maPlanSchirm.jsx:36 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker | oui | onClick | DISPO |
| `${anker}` → ma-plan-beleg-zeile, ma-plan-ln-zeile | maPlanSchirm.jsx:37 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker | oui | !(onClick) | DISPO |
| `ma-plan-ln-zeile` | maPlanSchirm.jsx:46 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | prop:anker |  | !(!lnFehlt.length && !belege.length) && f |  |
| `ma-plan-beleg-zeile` | maPlanSchirm.jsx:50 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | prop:anker |  | !(!lnFehlt.length && !belege.length) && belege.length |  |
| `ma-plan-erinnerungen` | maPlanSchirm.jsx:100 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker |  |  |  |
| `ma-plan.push` | maPlanSchirm.jsx:105 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker |  |  |  |
| `ma-plan-fahrzeug` | maPlanSchirm.jsx:109 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker |  | fahrzeugStart |  |
| `ma-plan-freie-tage` | maPlanSchirm.jsx:119 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker |  | !(!tage.length) |  |
| `ma-plan-wochenblick` | maPlanSchirm.jsx:138 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker |  | !(!tage.length) |  |
| `ma-plan-wochenblick-schicht` | maPlanSchirm.jsx:145 | ma-tab:plan (MaLnZeile, MaTreffpunkt, MaErinnerungen, MaFreieTage, MaIcon) | data-anker |  | !(!tage.length) && je Element von tage && t.schichten.length && je Element von t.schichten |  |
| `ma-woche-tag` | maWocheKalender.jsx:30 | ma-tab:plan (Wochenkalender) | data-anker |  |  |  |
| `ma-woche` | maWocheKalender.jsx:49 | ma-tab:plan (Wochenkalender) | data-anker |  | !(!tage.length) |  |
| `ma-woche-aktion` | maWocheKalender.jsx:56 | ma-tab:plan (Wochenkalender) | data-anker |  | !(!tage.length) && aktion |  |
| `ma-woche-cta` | maWocheKalender.jsx:62 | ma-tab:plan (Wochenkalender) | data-anker |  | !(!tage.length) && aktion && aktion.knopf |  |

## Recettes d'écran

| Recette | Écran | Ancres (absentes en gras) | Tout présent |
|---|---|---|---|
| `rz-ma-anwesenheit` | ma/plan | `ma-anwesenheit-${eingabe.status}` | oui |
| `rz-ma-kraftstoff-anfrage` | ma:antr | `ma-antrag-kraftstoff`, `kraftstoff.neue-anfrage`, `kraftstoff.schicht`, `kraftstoff.start-adresse`, `kraftstoff.ziel-adresse`, **`mitarbeiter-kraftstoff-anfrage`**, `mitarbeiter-kraftstoff-beleg` | NON |
| `tor-bestaetigungRepository-antwort` | ma:plan | `bestaetigung.ja` | oui |
| `tor-bestaetigungRepository-wocheBestaetigen` | ma:plan | (CSS/texte seuls) | oui |
| `tor-chatRepository-alsGelesen` | ma/chat | `ma-chat.fil.${eingabe.konvId}` | oui |
| `tor-chatRepository-lesungZuruecknehmen` | ma/chat | `ma-chat.fil.${eingabe.konvId}`, `ma-chat.lesung-zuruecknehmen` | oui |
| `tor-chatRepository-nachrichtBearbeiten` | ma/chat | `ma-chat.fil.${eingabe.konvId}`, `ma-chat.nachricht-bearbeiten.${eingabe.nachrichtId}`, `ma-chat.nachricht-text.${eingabe.nachrichtId}`, `ma-chat.nachricht-speichern.${eingabe.nachrichtId}` | oui |
| `tor-chatRepository-nachrichtZuruecknehmen` | ma/chat | `ma-chat.fil.${eingabe.konvId}`, `ma-chat.nachricht-zurueckziehen.${eingabe.nachrichtId}` | oui |
| `tor-chatRepository-senden` | ma/chat | `ma-chat.fil.${eingabe.konvId}` | oui |
| `tor-dokumentAblage-anManagerZurueck` | ma/heute | `sakra-mappe-dokument-oeffnen`, `dokument.zurueck-an-manager` | oui |
| `tor-dokumentAblage-geoeffnet` | ma/heute | `sakra-mappe-dokument-oeffnen`, `ma-dokument` | oui |
| `tor-dokumentAblage-unterschreiben` | ma/heute | `sakra-mappe-dokument-oeffnen`, `ma-dokument`, `dokument.unterschrift-zone`, `dokument.unterschrift-oeffnen`, `vorlage-unterschrift`, `dokument.unterschrift-speichern` | oui |
| `tor-durchfuehrungRepository-sakraMeldung` | ma:plan | (CSS/texte seuls) | oui |
| `tor-fahrgemeinschaftenRepository-empfangBestaetigen` | ma/profil | (CSS/texte seuls) | oui |
| `tor-fahrgemeinschaftenRepository-empfangZurueckziehen` | ma/profil | (CSS/texte seuls) | oui |
| `tor-fahrgemeinschaftenRepository-mitfahrtAbsagen` | ma/profil | (CSS/texte seuls) | oui |
| `tor-fuhrparkRepository-fahrzeugAnfrageStellen` | ma/profil | `ma-anfrage-grund` | oui |
| `tor-fuhrparkRepository-panneMelden` | ma/profil | (CSS/texte seuls) | oui |
| `tor-materialRepository-nichtErhaltenMelden` | ma/heute | `sakra-mappe-material-nicht-erhalten` | oui |
| `tor-nichtkonformitaetenRepository-erklaerungAbgeben` | ma:antr | `ma.nk-erklaerung`, `ma.nk-erklaerung-text`, `ma.nk-erklaerung-senden` | oui |
| `tor-notificationsRepository-ablehnungGrundKorrigieren` | ma | `schale-glocke-knopf`, `schale-glocke-panel`, `glocke.entscheidung-aendern`, `glocke.korrektur-grund`, `glocke.ablehnung-grund-korrigieren` | oui |
| `tor-notificationsRepository-erinnern` | ma | `schale-glocke-knopf`, `schale-glocke-panel` | oui |
| `tor-sonstigeAntraegeRepository-antragStellen` | ma/antr | `antrag-senden` | oui |
| `tor-sonstigeAntraegeRepository-checkinBuchen` | ma:antr | `mitarbeiter-checkin` | oui |
| `tor-sonstigeAntraegeRepository-tauschKollegeAntwort` | ma:antr | `mitarbeiter-tausch-antwort` | oui |
| `tor-unterkunft-problemMelden` | ma/profil | `ma-unterkunft-problem` | oui |
| `tor-zeitbefundRepository-melden` | ma/heute | `ma-sakra-zeit`, `ze-filter-person`, `ze-praesenz-wahl` | oui |

## Drehbuch — lectures par ancre (top 40 sur 143)

| Ancre | Lectures | Présente | Relevée ici | Comment |
|---|---|---|---|---|
| `wochenplan.zeile` | 206 | oui |  | code src/legacy/App.jsx:6790 |
| `mitarbeiter-schicht-bestaetigen` | 204 | **non** |  |  |
| `mitarbeiter-fahrgemeinschaft` | 139 | oui | oui | releve |
| `schale-glocke` | 121 | oui |  | code src/modules/notifications/components/NotificationBell.jsx:235 |
| `ma-plan-naechste` | 101 | oui | oui | releve |
| `mitarbeiter-checkin` | 94 | oui | oui | releve |
| `mitarbeiter-chat-schicht` | 93 | oui | oui | releve |
| `bestaetigung.zeile` | 86 | oui |  | code src/modules/bestaetigung/components/SchichtBestaetigung.jsx:72 |
| `ma-anwesenheit-feierabend` | 85 | oui | oui | releve |
| `ma-anwesenheit-unterwegs` | 85 | oui | oui | releve |
| `ma-anwesenheit-vorort` | 85 | oui | oui | releve |
| `ma-anwesenheit-` | 78 | oui |  | code src/legacy/App.jsx:20956 |
| `kraftstoff.schicht-heute` | 77 | oui |  | code src/modules/kraftstoff/components/KraftstoffAnfrage.jsx:724 |
| `mitarbeiter-stunden` | 74 | oui | oui | releve |
| `mitarbeiter-kraftstoff-anfrage` | 68 | **non** |  |  |
| `kraftstoff.meine-anfragen` | 41 | oui | oui | releve |
| `mitarbeiter-krank` | 34 | **non** |  |  |
| `mitarbeiter-urlaub` | 33 | **non** |  |  |
| `mitarbeiter-vorschuss` | 33 | **non** |  |  |
| `mitarbeiter-schwarzes-brett` | 32 | oui | oui | releve |
| `mitarbeiter-kraftstoff-beleg` | 31 | oui |  | code src/modules/kraftstoff/components/MeineAnfragen.jsx:470 |
| `mitarbeiter-material-uebergabe` | 30 | **non** |  |  |
| `einsatzleiter-plan-material-auto` | 28 | oui |  | code src/legacy/App.jsx:10574 |
| `mitarbeiter-chat-dispo` | 27 | oui | oui | releve |
| `einsatzleiter-plan-equipe-affecter` | 26 | **non** |  |  |
| `material-rueckgabe-radar` | 23 | **non** |  |  |
| `fuhrpark-qr-selfservice-ma` | 20 | oui | oui | releve |
| `mitarbeiter-ln` | 17 | **non** |  |  |
| `mitarbeiter-unterkunft` | 17 | **non** |  |  |
| `material-nachbestell-radar` | 16 | **non** |  |  |
| `einsatzleiter-antr-krank-decider` | 15 | oui |  | code src/legacy/App.jsx:13556 |
| `ma-antrag-urlaub` | 15 | oui | oui | releve |
| `schale-glocke-panel` | 14 | oui |  | code src/modules/notifications/components/NotificationBell.jsx:287 |
| `ma-dokument` | 13 | oui | oui | releve |
| `material-ma-mein-verlauf` | 13 | **non** |  |  |
| `ma-woche-cta` | 12 | oui | oui | releve |
| `ma-stunden-kopf` | 11 | oui | oui | releve |
| `mitarbeiter-lohnabrechnung` | 11 | **non** |  |  |
| `plan.fg-indikator` | 11 | oui |  | code src/modules/fahrgemeinschaft/components/FgSchichtIndikator.jsx:33 |
| `teamleiter-antrag-urlaub` | 11 | oui |  | code src/legacy/App.jsx:13534 |

## Absentes à 40211a70b

| Ancre | Citations | Cité par | Écrans | Remarque |
|---|---|---|---|---|
| `mitarbeiter-schicht-bestaetigen` | 304 | drehbuch.lesen 204, drehbuch.rezept 100 | ma-tab:plan 196, ma:plan 8 |  |
| `mitarbeiter-kraftstoff-anfrage` | 85 | drehbuch.lesen 68, drehbuch.rezept 16, rezept:rz-ma-kraftstoff-anfrage 1 | ma-tab:heute 42, ma:antr 13, ma-tab:antr 13 |  |
| `mitarbeiter-urlaub` | 60 | drehbuch.lesen 33, drehbuch.rezept 27 | ma-tab:antr 19, antr (KOMMUNIKATION › Anträge) 14 |  |
| `mitarbeiter-krank` | 59 | drehbuch.lesen 34, drehbuch.rezept 25 | ma-tab:antr 30, antr (KOMMUNIKATION › Anträge) 4 |  |
| `mitarbeiter-vorschuss` | 54 | drehbuch.lesen 33, drehbuch.rezept 21 | ma:antr 17, ma-tab:antr 16 |  |
| `mitarbeiter-material-uebergabe` | 38 | drehbuch.lesen 30, drehbuch.rezept 8 | ma-tab:material 22, ma:material 8 |  |
| `mitarbeiter-ln` | 33 | drehbuch.lesen 17, drehbuch.rezept 16 | ma:plan 14, ma-tab:plan 2, ma-tab:antr 1 |  |
| `einsatzleiter-plan-equipe-affecter` | 26 | drehbuch.lesen 26 | ma-tab:plan 26 |  |
| `material-rueckgabe-radar` | 23 | drehbuch.lesen 23 | ma-tab:material 23 |  |
| `mitarbeiter-unterkunft` | 18 | drehbuch.lesen 17, drehbuch.rezept 1 | ma:profil 11, ma-tab:profil 6 |  |
| `fuhrpark-anfrage-ma` | 16 | drehbuch.lesen 8, drehbuch.rezept 8 | ma:profil 8 |  |
| `material-nachbestell-radar` | 16 | drehbuch.lesen 16 | ma-tab:material 16 |  |
| `mitarbeiter-material-zurueck` | 15 | drehbuch.lesen 7, drehbuch.rezept 8 | ma:material 7 |  |
| `fuhrpark-panne-melden-ma` | 14 | drehbuch.lesen 7, drehbuch.rezept 7 | ma:profil 7 |  |
| `mitarbeiter-sakra-team` | 14 | drehbuch.lesen 6, drehbuch.rezept 8 | ma:plan 6 |  |
| `material-ma-mein-verlauf` | 13 | drehbuch.lesen 13 | ma-tab:material 8, ma:material 5 |  |
| `mitarbeiter-lohnabrechnung` | 12 | drehbuch.lesen 11, drehbuch.rezept 1 | ma-tab:profil 6, ma:profil 5 |  |
| `chefin-vorschuss` | 9 | drehbuch.lesen 9 | ma-tab:antr 9 |  |
| `einsatzleiter-plan-semaine-naviguer` | 7 | drehbuch.lesen 7 | ma-tab:plan 7 |  |
| `einsatzleiter-antr-au-fehlt` | 5 | drehbuch.lesen 5 | ma-tab:antr 5 |  |
| `einsatzleiter-plan-fuhrpark-lecture` | 5 | drehbuch.lesen 5 | ma-tab:plan 5 |  |
| `material-ma-uebergabe-bestaetigen` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | ma-tab:material 4 |  |
| `mitarbeiter-cloche` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | ma-tab:heute 4 |  |
| `mitarbeiter-nachweise` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | ma-tab:profil 3, ma:profil 1 |  |
| `hoch474-ma-antr` | 4 | drehbuch.lesen 4 | ma-antr 3, ma-tab:antr 1 |  |
| `hoch474-ma-plan` | 4 | drehbuch.lesen 4 | ma-plan 3, ma-tab:plan 1 |  |
| `kfv-mein-zahlen` | 4 | drehbuch.lesen 4 | kraftstoff-meine-woche 4 |  |
| `material-lage-bestandslage` | 4 | drehbuch.lesen 4 | ma-tab:material 4 |  |
| `material-ma-rueckgabe-einreichen` | 4 | drehbuch.lesen 3, drehbuch.rezept 1 | ma-tab:material 3 |  |
| `mitarbeiter-hors-ligne` | 4 | drehbuch.lesen 3, drehbuch.rezept 1 | ma/heute › ma 3 |  |
| `material-ma-mitnehmen` | 3 | drehbuch.lesen 2, drehbuch.rezept 1 | ma-tab:material 2 |  |
| `material-verlauf-filtrable` | 3 | drehbuch.lesen 3 | ma-tab:material 3 |  |
| `mitarbeiter-connexion` | 3 | drehbuch.lesen 2, drehbuch.rezept 1 | ma/heute › ma 2 |  |
| `mitarbeiter-meine-daten` | 3 | drehbuch.lesen 2, drehbuch.rezept 1 | ma-tab:profil 2 |  |
| `mitarbeiter-push` | 3 | drehbuch.rezept 3 |  |  |
| `data-uw-stand` | 2 | drehbuch.lesen 2 | ma:profil 2 | forme non-ancre (route, attribut ou sélecteur CSS) citée comme ancre |
| `einsatzleiter-plan-kasten-poser` | 2 | drehbuch.lesen 2 | ma-tab:plan 2 |  |
| `ma/antr` | 2 | drehbuch.lesen 2 | ma/antr 2 | forme non-ancre (route, attribut ou sélecteur CSS) citée comme ancre |
| `material-kaskade-storno` | 2 | drehbuch.lesen 2 | ma-tab:material 2 |  |
| `material-nicht-angekommen` | 2 | drehbuch.rezept 2 |  |  |
| `material-woche-position-editer` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | ma-tab:material 1 |  |
| `mitarbeiter-erstlogin` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | ma/heute › ma 1 |  |
| `mitarbeiter-neue-version` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | ma/heute › ma 1 |  |
| `mitarbeiter-sans-fiche` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | ma/heute › ma 1 |  |
| `mitarbeiter-sprache-notfall` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | ma-tab:profil 1 |  |
| `mitarbeiter-verfuegbarkeit` | 2 | drehbuch.rezept 2 |  |  |
| `button.kf-beleg-send` | 1 | drehbuch.rezept 1 |  | forme non-ancre (route, attribut ou sélecteur CSS) citée comme ancre |
| `einsatzleiter-plan-schicht-supprimer` | 1 | drehbuch.lesen 1 | ma-tab:plan 1 |  |
| `einsatzleiter-plan-stellungnahme-banner` | 1 | drehbuch.lesen 1 | ma-tab:plan 1 |  |
| `fg-problem-melden-vorschlaege` | 1 | drehbuch.rezept 1 |  |  |
| `hoch474-ma-material` | 1 | drehbuch.lesen 1 | ma-tab:material 1 |  |
| `master-backup-herunterladen` | 1 | drehbuch.rezept 1 |  |  |
| `material-artikel-anlegen` | 1 | drehbuch.lesen 1 | ma-tab:material 1 |  |
| `material-bedarf-historie` | 1 | drehbuch.lesen 1 | ma-tab:material 1 |  |
| `material-message-equipe-jour` | 1 | drehbuch.lesen 1 | ma-tab:material 1 |  |
| `menue-r1` | 1 | drehbuch.lesen 1 | ma:heute › menue 1 |  |
| `mitarbeiter-foto` | 1 | drehbuch.rezept 1 |  |  |
| `mitarbeiter-kann-nicht` | 1 | drehbuch.rezept 1 |  |  |
| `mitarbeiter-passwort` | 1 | drehbuch.rezept 1 |  |  |
| `mitarbeiter-problem-melden` | 1 | drehbuch.rezept 1 |  |  |
| `statistiker-socle-lecture` | 1 | drehbuch.lesen 1 | ma-tab:plan 1 |  |
| `uw-r6` | 1 | drehbuch.lesen 1 | ma-tab:heute 1 |  |

La plupart des absentes `mitarbeiter-*` sont des noms de fonctions du catalogue `src/diagnose/abbildung-seiten.json` (clés de page, pas des `data-anker` du DOM) que le Drehbuch cite comme ancres ; seule `mitarbeiter-kraftstoff-anfrage` fait échouer une recette d'écran (`rz-ma-kraftstoff-anfrage`).
