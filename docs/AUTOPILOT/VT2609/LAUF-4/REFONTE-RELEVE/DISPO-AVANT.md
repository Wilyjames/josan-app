# Dispo / Planung — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `dispo` · source : `git show 40211a70b:…` / `git archive 40211a70b` uniquement (AST Babel). Données complètes : `DISPO-AVANT.json` (même dossier).

## Comptes

| Mesure | Nombre |
|---|---|
| Entrées d'ancre du périmètre (élément × nom) | 574 |
| Noms distincts | 560 |
| … `data-anker` littéraux/expressions | 494 |
| … `data-testid` | 11 |
| … posées par prop (`anker=` 15, `ankerName=` 21) | 36 |
| … dérivées d'un gabarit `${anker}…` (NamensWahl, BestaetigungsStand) | 33 |
| … dynamiques (gabarit) | 73 |
| Recettes d'écran du domaine | 24 |
| … toutes ancres présentes à 40211a70b | 21 |
| Lectures Drehbuch du domaine (sur 13622 au total) | 2189 (124 ancres distinctes) |
| … dont ancre présente | 2100 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 22 (118 citations) |

## Périmètre

- `src/modules/bestaetigung/absenz.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/befehle.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/components/BestaetigungsStand.jsx` — unbest — 4 entrée(s)
- `src/modules/bestaetigung/components/GanzeWocheLeiste.jsx` — ma-tab:plan (MaPlan, ganze Woche) — 0 entrée(s)
- `src/modules/bestaetigung/components/RueckzugHinweis.jsx` — ma-tab:plan (MaPlan, SchichtBestaetigung) — 0 entrée(s)
- `src/modules/bestaetigung/components/SchichtBestaetigung.jsx` — ma-tab:plan (MaPlan, Schicht-Bestätigung) — 6 entrée(s)
- `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` — unbest — 10 entrée(s)
- `src/modules/bestaetigung/hooks.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/index.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/logic.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/namenUmhaengen.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/repository.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/rueck.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/rueckzug.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/bestaetigung/versionierung.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/dispoteam/components/DispoTeamKopf.jsx` — dispo-team (bandeau des écrans dispo) — 1 entrée(s)
- `src/modules/dispoteam/components/DispoTeamLeiste.jsx` — dispo-team (bandeau des écrans dispo) — 2 entrée(s)
- `src/modules/dispoteam/components/DispoTeamPanel.jsx` — dispo-team (bandeau des écrans dispo) — 4 entrée(s)
- `src/modules/dispoteam/components/DtIcon.jsx` — dispo-team (bandeau des écrans dispo) — 0 entrée(s)
- `src/modules/dispoteam/components/TeamAvatar.jsx` — dispo-team (bandeau des écrans dispo) — 0 entrée(s)
- `src/modules/dispoteam/hooks.js` — dispo-team (bandeau des écrans dispo) — 0 entrée(s)
- `src/modules/dispoteam/logic.js` — dispo-team (bandeau des écrans dispo) — 0 entrée(s)
- `src/modules/dispoteam/nachrichtenRepository.js` — dispo-team (bandeau des écrans dispo) — 0 entrée(s)
- `src/modules/dispoteam/praesenzSpeicher.js` — dispo-team (bandeau des écrans dispo) — 0 entrée(s)
- `src/modules/dispoteam/repository.js` — dispo-team (bandeau des écrans dispo) — 0 entrée(s)
- `src/modules/durchfuehrung/abschluss.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/durchfuehrung/bestaetigenPruefung.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx` — durchfuehrung (Board) — 16 entrée(s)
- `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx` — durchfuehrung (Board) › Präsenz-Kontrolle ; aussi ln — 0 entrée(s)
- `src/modules/durchfuehrung/differenz.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/durchfuehrung/hooks.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/durchfuehrung/kontrolle.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/durchfuehrung/logic.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/durchfuehrung/repository.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/absenzZeilen.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/adressVorschlag.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/components/AdressenErfassen.jsx` — plan › Adressen erfassen — 0 entrée(s)
- `src/modules/einsatzsteuerung/components/AssistentPanel.jsx` — plan (Kasten) › Assistent — 41 entrée(s)
- `src/modules/einsatzsteuerung/components/BaremEditor.jsx` — plan › Barem — 0 entrée(s)
- `src/modules/einsatzsteuerung/components/BaustelleEigentum.jsx` — plan (Kasten, Eigentum) — 6 entrée(s)
- `src/modules/einsatzsteuerung/components/DispoFalten.jsx` — plan (Falten / Planungsassistent) — 5 entrée(s)
- `src/modules/einsatzsteuerung/components/DistanzKorrektur.jsx` — plan › Entfernungs-Matrix — 7 entrée(s)
- `src/modules/einsatzsteuerung/components/GeoLauf.jsx` — plan › Entfernungs-Matrix — 0 entrée(s)
- `src/modules/einsatzsteuerung/components/ImportVorschau.jsx` — import-vorschau (Excel-Import, App 3225) — 20 entrée(s)
- `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx` — plan › nachweis-panel › Kasten-Auftrag — 20 entrée(s)
- `src/modules/einsatzsteuerung/components/NachweisPanel.jsx` — plan › schicht-detail › nachweis-panel — 42 entrée(s)
- `src/modules/einsatzsteuerung/components/NamensWahl.jsx` — plan (Kasten, Namenswahl) — 12 entrée(s)
- `src/modules/einsatzsteuerung/components/PlanKonflikte.jsx` — plan (Konflikte) — 11 entrée(s)
- `src/modules/einsatzsteuerung/components/PlanPraesenz.jsx` — plan (Kasten, Präsenz) — 3 entrée(s)
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx` — plan › Planungsassistent (Plan senden) — 1 entrée(s)
- `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx` — plan › Planungsassistent — 63 entrée(s)
- `src/modules/einsatzsteuerung/components/PlanungsVergleich.jsx` — plan › Planungsassistent (Vergleich) — 13 entrée(s)
- `src/modules/einsatzsteuerung/components/SaatPanel.jsx` — plan › SAAT — 0 entrée(s)
- `src/modules/einsatzsteuerung/components/SchichtDetail.jsx` — plan › schicht-detail — 47 entrée(s)
- `src/modules/einsatzsteuerung/kastenAuftrag.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/logic.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/nachweisAnker.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/namen.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/namenKern.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/personen.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/planSenden.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/planStille.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/repository.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/saat.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/strecke-holen.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/useTelefonHoch.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/einsatzsteuerung/zusatz.js` — logique (.js, aucun rendu) — 0 entrée(s)
- `src/modules/zeitbefund/components/Zeiterfassung.jsx` — durchfuehrung › Zeiterfassung ; aussi ln / lohnmonat — 95 entrée(s)
- `src/modules/verwaltung/components/BestaetigungenTab.jsx` — bestaetigungen (Verwaltung) — 3 entrée(s)
- `src/legacy/App.jsx` : import-vorschau (Montage du modal Excel-Import, Dispo()) 3207-3234 ; plan (Montage PlanEdit) 5724-5731 ; unbest (Montage) 5744-5746 ; durchfuehrung (volets) 5758-5779 ; plan › Wochenboard (WochenboardGrid) 6484-6933 ; plan (PlanEdit) 6934-12333

Hors périmètre : src/legacy/App.jsx MaPlan 20492-21220 (écran MA ma-tab:plan ; il monte SchichtBestaetigung/GanzeWocheLeiste, relevés ici par leurs fichiers) ; src/modules/chat/components/DispoChatFaeden.jsx, DispoPosteingang.jsx (domaine Mitteilungen) ; src/modules/projekte/components/KontrolleVorbereiten.jsx & Baustellen-Checkliste (module projekte, ouverts depuis le plan) ; src/modules/ln/** (PraesenzKontrolle et Zeiterfassung y sont aussi montés) ; Menu/Schale de Dispo() (COQUE)

Aucun fichier src/modules/planung n'existe à 40211a70b : la planification vit dans src/modules/einsatzsteuerung + App.jsx PlanEdit/WochenboardGrid. Fichiers .js sans JSX du périmètre listés dans `dateien` (0 ancre rendue ; nachweisAnker.js gèle NACHWEIS_ANKER, noms rendus par NachweisPanel). `art` dit comment l'ancre est posée ; `abgeleitet` = nom concret produit par un gabarit `${anker}…` d'un composant avec le prop/défaut d'un appelant.

Règle de présence : présente à 40211a70b = nom relevé dans le périmètre (y compris les noms `abgeleitet` que codeAnker ne voit pas : NamensWahl `${anker}-feld|-liste|-zeile|-marke|-refus`, défauts `best-stand`/`namenswahl`), ou nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur un git archive de 40211a70b (3345 noms), ou gabarit dynamique du domaine, ou préfixe dynamique relevé (`…-`/`….`), ou résolution ANKER-RESOLUTION-LAUF3.json ; un nom cité avec ${eingabe…} est présent si son préfixe littéral (≥3 car.) prolonge une ancre/gabarit

Règle de domaine : lecture/recette du domaine = ancre relevée dans le périmètre (nom ou gabarit), OU schirm dont la tête est un des `schirme` (hors plan › kontrolle-vorbereiten / baustellen-checkliste = module projekte, hors ma-tab:plan = MA)

Attention : `code-anker.mjs#codeAnker()` ne voit pas les noms dérivés de NamensWahl (`k2-gemeldet-feld`, `k2-kunde-liste`…) ni les défauts `best-stand` / `namenswahl` : ils sont rendus par gabarit `${anker}-feld` et sont listés ici (art `abgeleitet`).

## Ancres par écran

### bestaetigungen (Verwaltung) (3)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `bestaetigungen-ma` | BestaetigungenTab.jsx:91 | data-testid | &lt;JosanWahl> &lt;option value="">{tt("— Mitarbeiter wählen —")}&lt;/option> {(… |  |  |
| `bestaetigungen-ungeprueft` | BestaetigungenTab.jsx:113 | data-testid | &lt;div> {tt("Version nicht geprüft")} — {tt("Der Plan dieser Woche … | ma && geladen · ungeprueft > 0 |  |
| `bestaetigungen-vertreten` | BestaetigungenTab.jsx:118 | data-testid | &lt;b> {vertreten.length} | ma && geladen |  |

### dispo-team (bandeau des écrans dispo) (7)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `dispoteam.kopf` | DispoTeamKopf.jsx:43 | data-anker | &lt;button> &lt;span className="dt-stapel">&lt;DtIcon name="team" groesse={20… |  | aria-label |
| `dispoteam.leiste` | DispoTeamLeiste.jsx:25 | data-anker | &lt;section> &lt;div className="dt-leiste-kopf"> &lt;span className="dt-ueber"… |  | aria-label |
| `dispoteam.leiste.${k.email \|\| k.kennung}` *(dyn.)* | DispoTeamLeiste.jsx:33 | data-anker | &lt;button> &lt;TeamAvatar email={k.email \|\| k.kennung} name={k.name} onli… | je Element von team.online |  |
| `dispoteam.kollege.${k.email \|\| k.kennung}` *(dyn.)* | DispoTeamPanel.jsx:29 | data-anker | &lt;button> &lt;TeamAvatar email={k.email \|\| k.kennung} name={k.name} onli… | disabled={!k.email} | aria-current |
| `dispoteam.nachricht.${m.id}` *(dyn.)* | DispoTeamPanel.jsx:69 | data-anker | &lt;div> &lt;div className={"dt-blase" + (empf ? " dt-empf" : "")}> {em… |  |  |
| `dispoteam.senden` | DispoTeamPanel.jsx:194 | data-anker | &lt;button> &lt;DtIcon name="senden" groesse={18} />&lt;span className="dt-se… | disabled={busy} | aria-label |
| `dispoteam.fenster` | DispoTeamPanel.jsx:219 | data-anker | &lt;div> &lt;div className="modal-h dt-panel-h"> &lt;span className="dt-pa… |  | role, aria-modal, aria-label |

### durchfuehrung (Board) (16)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `df.abschluss` | DurchfuehrungBoard.jsx:342 | data-anker | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("✔… |  |  |
| `df.abweichungen` | DurchfuehrungBoard.jsx:369 | data-anker | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("≠… | differenzen.length > 0 |  |
| `df.widersprueche` | DurchfuehrungBoard.jsx:401 | data-anker | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("⚠… | konflikte.length > 0 |  |
| `einsatzleiter-durch-klaerung-ln` | DurchfuehrungBoard.jsx:423 | data-anker | &lt;div> &lt;div className="fns">&lt;b>🚧 {k.baustelle \|\| `${k.ref.weekTag… | darf && offeneFragen.length > 0 · je Element von offeneFragen | data-id |
| `einsatzleiter-durch-klaerung-lohn` | DurchfuehrungBoard.jsx:452 | data-anker | &lt;div> &lt;div className="fns">&lt;b>{f.name}&lt;/b>{f.schicht ? &lt;> · 🚧 {f… | darf && lohnFragen.length > 0 · je Element von lohnFragen | data-id |
| `df.schichten` | DurchfuehrungBoard.jsx:474 | data-anker | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("✓… |  |  |
| `df.filter-offen` | DurchfuehrungBoard.jsx:478 | data-anker | &lt;button> {tt("Nur offene")} |  |  |
| `df.alle-bestaetigen` | DurchfuehrungBoard.jsx:501 | data-anker | &lt;button> {/* §5.2 : le compte annonce ce qui sera VRAIMENT fait — le… | darf && df.bilanz.offen > 0 · disabled={df.busy \|\| !machbareOffene.length} |  |
| `df-alle-hinweis` | DurchfuehrungBoard.jsx:507 | data-testid | &lt;span> {tt(machbareOffene.length ? "Nur die Ausnahmen danach einze… | darf && df.bilanz.offen > 0 |  |
| `df.zeile` | DurchfuehrungBoard.jsx:526 | data-anker | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">👤 {z.… | je Element von sichtbar |  |
| `df-unbestaetigt` | DurchfuehrungBoard.jsx:538 | data-testid | &lt;div> &lt;span className="fns">⚠ {tt("Schicht nicht bestätigt – Lohn… | je Element von sichtbar · z.unbestaetigt |  |
| `df.durchgefuehrt` | DurchfuehrungBoard.jsx:552 | data-anker | &lt;button> ✓ {tt("Durchgeführt")}{imAbschluss(z) ? " 🔒" : ""} | je Element von sichtbar · darf · z.status !== "durchgefuehrt" · disabled={df.busy} |  |
| `df.nicht-durchgefuehrt` | DurchfuehrungBoard.jsx:560 | data-anker | &lt;button> ✗ {tt("Nicht durchgeführt")} | je Element von sichtbar · darf · z.status !== "nicht_durchgefuehrt" · disabled={df.busy} |  |
| `einsatzleiter-durch-zuruecknehmen` | DurchfuehrungBoard.jsx:587 | data-anker | &lt;div> &lt;button className="linkbtn" data-anker="df.zuruecknehmen" d… | je Element von sichtbar · darf · z.status !== "offen" | data-id |
| `chefin-durchfuehrung` | DurchfuehrungBoard.jsx:588 | data-testid | &lt;button> ↩ {tt("Feststellung zurücknehmen")} | je Element von sichtbar · darf · z.status !== "offen" · disabled={df.busy} | (data-anker) |
| `df.zuruecknehmen` | DurchfuehrungBoard.jsx:588 | data-anker | &lt;button> ↩ {tt("Feststellung zurücknehmen")} | je Element von sichtbar · darf · z.status !== "offen" · disabled={df.busy} | (data-testid) |

### durchfuehrung (volets) (3)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `df-volet` | App.jsx:5759 | data-anker | &lt;div> &lt;button role="tab" aria-selected={dfVolet==="board"} data-a… | view==="durchfuehrung" · week | role, aria-label |
| `df-volet-board` | App.jsx:5761 | data-anker | &lt;button> ✅ {tt("Durchführungs-Board")} | view==="durchfuehrung" · week | role, aria-selected |
| `df-volet-zeit` | App.jsx:5764 | data-anker | &lt;button> 🕐 {tt("Zeiterfassung")} | view==="durchfuehrung" · week | role, aria-selected |

### durchfuehrung › Zeiterfassung ; aussi ln / lohnmonat (95)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `ze-schirm` | Zeiterfassung.jsx:807 | data-anker | &lt;div> &lt;header className="schirm-kopf ze-kopf" data-anker="ze-kopf… |  |  |
| `ze-kopf` | Zeiterfassung.jsx:808 | data-anker | &lt;header> &lt;div className="ze-kopf-t"> &lt;h2>{tt(regel.titel)}&lt;/h2> &lt;p c… |  |  |
| `ze-export-nachweis` | Zeiterfassung.jsx:814 | data-anker | &lt;button> {tt("An den Nachweis")} | nachweisKnopf · disabled={!!wo("nachweis") \|\| befunde == null} |  |
| `ze-export-lnw` | Zeiterfassung.jsx:819 | data-anker | &lt;button> {tt("An die LNW-Vorbereitung")} | disabled={!!wo("lnw") \|\| befunde == null} |  |
| `ze-abschluss` | Zeiterfassung.jsx:824 | data-anker | &lt;button> {tt("Monat abschließen")} | disabled={!!abschlussSperre} |  |
| `ze-wo` | Zeiterfassung.jsx:834 | data-anker | &lt;p> {ailleurs.map((t) => &lt;span key={t}>{tt(t)}&lt;/span>)} | ailleurs.length |  |
| `ze-abschluss-ungesehen` | Zeiterfassung.jsx:854 | data-anker | &lt;div> {ungesehen == null ? ( &lt;span className="ze-unbekannt" data-… | monat |  |
| `ze-abschluss-ungesehen-ungemessen` | Zeiterfassung.jsx:856 | data-anker | &lt;span> {tt("Noch nicht gemessen — offene Blicke sind nicht gezählt… | monat · ungesehen == null |  |
| `ze-abschluss-ungesehen-keine` | Zeiterfassung.jsx:859 | data-anker | &lt;span> {tt("Alle Abrechnungen sind angesehen")} | monat · !(ungesehen == null) · ungesehen.length === 0 |  |
| `ze-abschluss-ungesehen-zahl` | Zeiterfassung.jsx:862 | data-anker | &lt;span> {`${ungesehen.length} ${tt("Abrechnungen noch nicht von all… | monat · !(ungesehen == null) · !(ungesehen.length === 0) |  |
| `ze-abschluss-ungesehen-frei` | Zeiterfassung.jsx:864 | data-anker | &lt;span> {tt("Der Blick hält den Abschluss nicht auf.")} | monat · !(ungesehen == null) · !(ungesehen.length === 0) |  |
| `ze-abschluss-ungesehen-zeile` | Zeiterfassung.jsx:868 | data-anker | &lt;li> &lt;b>{u.person.name \|\| tt("ohne Namen")}&lt;/b> &lt;span className=… | monat · !(ungesehen == null) · !(ungesehen.length === 0) · je Element von ungesehen |  |
| `ze-abschluss-ungesehen-offen` | Zeiterfassung.jsx:872 | data-anker | &lt;span> {`${tt("Offen")}: ${u.offen.map((r) => tt(ROLLE_WORT[r] \|\| … | monat · !(ungesehen == null) · !(ungesehen.length === 0) · je Element von ungesehen |  |
| `ze-filter` | Zeiterfassung.jsx:884 | data-anker | &lt;div> {FILTER_MARKEN.map((f) => ( &lt;button key={f.id} type="button… |  | role, aria-label |
| `ze-filter-${f.id}` *(dyn.)* | Zeiterfassung.jsx:887 | data-anker | &lt;button> {tt(f.label)} &lt;span className="ze-f-z">{zahlen == null ? tt… | je Element von FILTER_MARKEN · disabled={zahlen == null} | aria-pressed |
| `ze-filter-baustelle` | Zeiterfassung.jsx:899 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Alle")}&lt;/option> {(werte ? werte.baus… |  |  |
| `ze-filter-person` | Zeiterfassung.jsx:907 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Alle")}&lt;/option> {(werte ? werte.pers… |  |  |
| `ze-filter-kanal` | Zeiterfassung.jsx:915 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Alle")}&lt;/option> {(werte ? werte.kana… |  |  |
| `ze-meldung` | Zeiterfassung.jsx:924 | data-anker | &lt;p> {meldung} | meldung | role |
| `ze-zusatz-fehlt` | Zeiterfassung.jsx:926 | data-anker | &lt;p> {tt("Die Herkunft der Werte konnte nicht gelesen werden — s… | zusatzFehlt |  |
| `ze-leer-sicht` | Zeiterfassung.jsx:935 | data-anker | &lt;div> {tt("Diese Ansicht zeigt nichts.")} &lt;span className="empty-… | hindernis |  |
| `ze-leer-ungemessen` | Zeiterfassung.jsx:940 | data-anker | &lt;div> {tt("Noch nicht gemessen.")} &lt;span className="empty-grund">… | !(hindernis) · zeilen == null |  |
| `ze-leer-filter` | Zeiterfassung.jsx:947 | data-anker | &lt;div> {tt("Keine Zeile in dieser Auswahl.")} &lt;span className="emp… | !(hindernis) · !(zeilen == null) · !zeilen.length |  |
| `ze-gitter` | Zeiterfassung.jsx:956 | data-anker | &lt;div> {(gruppen \|\| []).map((g) => ( &lt;section key={g.id} className… | !(hindernis) · !(zeilen == null) · !(!zeilen.length) |  |
| `ze-gruppe` | Zeiterfassung.jsx:958 | data-anker | &lt;section> &lt;div className="card-kopf ze-gruppe-kopf"> &lt;span className=… | !(hindernis) · !(zeilen == null) · !(!zeilen.length) · je Element von gruppen \|\| [] |  |
| `ze-kasten` | Zeiterfassung.jsx:973 | data-anker | &lt;div> &lt;div className="ze-kasten-kopf"> &lt;span className="ze-kasten… | !(hindernis) · !(zeilen == null) · !(!zeilen.length) · je Element von gruppen \|\| [] · je Element von g.kaesten |  |
| `ze-alle-anwesend` | Zeiterfassung.jsx:977 | data-anker | &lt;button> {tt("Alle anwesend")} | !(hindernis) · !(zeilen == null) · !(!zeilen.length) · je Element von gruppen \|\| [] · je Element von g.kaesten · disabled={!darf \|\| !k.kasten \|\| laeuft} |  |
| `ze-nach-plan` | Zeiterfassung.jsx:982 | data-anker | &lt;button> {tt("Planzeiten übernehmen")} | !(hindernis) · !(zeilen == null) · !(!zeilen.length) · je Element von gruppen \|\| [] · je Element von g.kaesten · disabled={!darf \|\| !k.kasten \|\| laeuft} |  |
| `ze-kasten-durchgefuehrt` | Zeiterfassung.jsx:987 | data-anker | &lt;button> {tt("Kasten durchgeführt")} | !(hindernis) · !(zeilen == null) · !(!zeilen.length) · je Element von gruppen \|\| [] · je Element von g.kaesten · disabled={!darf \|\| !k.kasten \|\| laeuft} |  |
| `ze-kopf-abrechnung` | Zeiterfassung.jsx:1006 | data-anker | &lt;th> {tt("Abrechnung (Lohn-Manager)")} | !(hindernis) · !(zeilen == null) · !(!zeilen.length) · je Element von gruppen \|\| [] · je Element von g.kaesten |  |
| `ze-unten` | Zeiterfassung.jsx:1050 | data-anker | &lt;div> &lt;button type="button" className="btn-ghost" data-anker="ze-… |  |  |
| `ze-abwesenheit` | Zeiterfassung.jsx:1051 | data-anker | &lt;button> {tt("Abwesenheit über einen Zeitraum")} | disabled={!darf \|\| laeuft} |  |
| `ze-ruecknahme` | Zeiterfassung.jsx:1055 | data-anker | &lt;button> {tt("Letzten Schritt zurücknehmen")} {ruecknahmen.length ? … | disabled={!darf \|\| !ruecknahmen.length \|\| laeuft} |  |
| `ze-zeile` | Zeiterfassung.jsx:1128 | data-anker | &lt;tr> &lt;th scope="row" className="ze-person" data-label={tt("Perso… |  |  |
| `ze-chip-abwesenheit` | Zeiterfassung.jsx:1132 | data-anker | &lt;span> {tt(z.abwesenheit.art \|\| "Abwesenheit")} | z.abwesenheit |  |
| `ze-doppelt-eingeteilt` | Zeiterfassung.jsx:1141 | data-anker | &lt;span> {tt("auch als")} {z.weitereFunktionen.join(", ")} | Array.isArray(z.weitereFunktionen) && z.weitereFunktionen.length |  |
| `ze-ist-gemeldet` | Zeiterfassung.jsx:1147 | data-anker | &lt;td> {zMeldung \|\| &lt;span className="ze-unbekannt">{tt("nicht geme… | sicht !== "sakra" | data-label |
| `ze-ist-von` | Zeiterfassung.jsx:1151 | data-anker | &lt;input> | disabled={!!sperrIst \|\| laeuft} | aria-label |
| `ze-ist-bis` | Zeiterfassung.jsx:1154 | data-anker | &lt;input> | disabled={!!sperrIst \|\| laeuft} | aria-label |
| `ze-ist-speichern` | Zeiterfassung.jsx:1156 | data-anker | &lt;button> {tt("Speichern")} | disabled={!!sperrIst \|\| laeuft \|\| (von === ((z.ist && z.ist.von) \|\| "") && bis === ((z.i… |  |
| `ze-ist-freigeben` | Zeiterfassung.jsx:1182 | data-anker | &lt;button> {frei ? "✓ " + tt("Freigegeben") : tt("Freigeben")} | onIstFreigeben · disabled={!!grund \|\| laeuft \|\| !!sperrGrund} |  |
| `ze-ist-geprueft` | Zeiterfassung.jsx:1189 | data-anker | &lt;span> {"✓ " + tt("geprüft")} | istGeprueft(z.ist) |  |
| `ze-ist-korrigiert` | Zeiterfassung.jsx:1189 | data-anker | &lt;span> {tt("korrigiert")} | zMeldung && zIst && zMeldung !== zIst |  |
| `ze-chip-abweichung` | Zeiterfassung.jsx:1194 | data-anker | &lt;span> {z.abweichung.text} | z.abweichung |  |
| `ze-chip-praesenz` | Zeiterfassung.jsx:1207 | data-anker | &lt;span> {tt(z.praesenz.wort)} |  |  |
| `ze-praesenz-wahl` | Zeiterfassung.jsx:1213 | data-anker | &lt;JosanWahl> {PRAESENZ_STATUS.map((s) => &lt;option key={s} value={s}>{tt(p… | disabled={!!sperrPraesenz \|\| laeuft} | aria-label |
| `ze-praesenz-grund` | Zeiterfassung.jsx:1225 | data-anker | &lt;input> | zeigtAbwesend && sicht !== "sakra" · disabled={!!sperrGrund \|\| laeuft} | aria-label |
| `ze-praesenz-grund-hinweis` | Zeiterfassung.jsx:1237 | data-anker | &lt;span> {tt("Grund eintragen — erst dann wird die Abwesenheit geset… | abwesendOffen && !clean(grund) |  |
| `ze-ohne-befund` | Zeiterfassung.jsx:1242 | data-anker | &lt;span> {tt("Abwesend ohne Grund ist kein Befund.")} | z.praesenz.status === "abwesend" && !clean(z.praesenz.grund) |  |
| `ze-kanal` | Zeiterfassung.jsx:1247 | data-anker | &lt;span> {tt(kanalWort(z.praesenz.kanal))} | z.praesenz.kanal |  |
| `ze-chip-durchfuehrung` | Zeiterfassung.jsx:1251 | data-anker | &lt;span> {tt(z.durchfuehrung.label)} |  |  |
| `ze-durch-wahl` | Zeiterfassung.jsx:1257 | data-anker | &lt;JosanWahl> {DURCH_STATUS.map((s) => &lt;option key={s} value={s}>{tt(durc… | disabled={!!sperrGrund \|\| laeuft} | aria-label |
| `ze-durch-grund` | Zeiterfassung.jsx:1265 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Grund wählen")}&lt;/option> {AUSFALL_GRU… | z.durchfuehrung.status === "nicht_durchgefuehrt" · disabled={!!sperrGrund \|\| laeuft} | aria-label |
| `ze-historie` | Zeiterfassung.jsx:1275 | data-anker | &lt;button> {tt("Verlauf")} |  |  |
| `ze-korrektur` | Zeiterfassung.jsx:1277 | data-anker | &lt;button> {tt("Korrektur")} | disabled={!darf \|\| laeuft} |  |
| `ze-klaerung` | Zeiterfassung.jsx:1280 | data-anker | &lt;button> {tt("Klärung")} {z.klaerungUnbekannt ? &lt;span className="ze-… | disabled={!onKlaerung \|\| !z.ort} |  |
| `ze-klaerung-n` | Zeiterfassung.jsx:1290 | data-anker | &lt;span> {z.klaerung.offen} | !(z.klaerungUnbekannt) · z.klaerung && z.klaerung.offen |  |
| `ze-chip-korrekturen` | Zeiterfassung.jsx:1294 | data-anker | &lt;span> {z.korrekturen.length} | z.korrekturen.length |  |
| `ze-detail` | Zeiterfassung.jsx:1303 | data-anker | &lt;div> &lt;span className="ze-detail-feld">{tt(feldWort(offeneSpalte)… | offeneSpalte |  |
| `ze-detail-quelle` | Zeiterfassung.jsx:1310 | data-anker | &lt;span> {tt(kanalWort(q.kanal))} {q.wer ? ` · ${q.wer}` : ""}{q.wan… | offeneSpalte · q && q.kanal |  |
| `ze-detail-ohne-quelle` | Zeiterfassung.jsx:1312 | data-anker | &lt;span> {tt("Dieser Wert trägt keine Herkunft.")} | offeneSpalte · !(q && q.kanal) |  |
| `ze-zelle-schliessen` | Zeiterfassung.jsx:1315 | data-anker | &lt;button> {tt("Schließen")} | offeneSpalte |  |
| `ze-abr-ungemessen` | Zeiterfassung.jsx:1407 | data-anker | &lt;span> {tt("nicht gemessen")} | !d |  |
| `ze-abr` | Zeiterfassung.jsx:1472 | data-anker | &lt;div> &lt;div className="ze-abr-paar"> &lt;span className="ze-abr-vor" … |  |  |
| `ze-abr-vorschlag` | Zeiterfassung.jsx:1474 | data-anker | &lt;span> &lt;span className="ze-abr-l">{tt("Vorschlag")}&lt;/span> {stunde… |  |  |
| `ze-abr-ohne-vorschlag` | Zeiterfassung.jsx:1477 | data-anker | &lt;span> {tt("nicht erfasst")} | stundenWort(vor.minuten, z.tag) === null |  |
| `ze-abr-wert` | Zeiterfassung.jsx:1484 | data-anker | &lt;span> &lt;span className="ze-abr-l">{tt("Abrechnung")}&lt;/span> {abr &… |  |  |
| `ze-abr-minuten` | Zeiterfassung.jsx:1487 | data-anker | &lt;b> {stundenWort(abr.minuten, z.tag)} | abr && abr.minuten != null |  |
| `ze-abr-offen` | Zeiterfassung.jsx:1488 | data-anker | &lt;span> {tt("noch nicht abgerechnet")} | !(abr && abr.minuten != null) |  |
| `ze-abr-abweichung` | Zeiterfassung.jsx:1494 | data-anker | &lt;div> &lt;span className={`wchip ${abw.minuten === 0 ? "slate" : "am… | abw |  |
| `ze-abr-euro` | Zeiterfassung.jsx:1506 | data-anker | &lt;span> {abw.euroCent == null ? &lt;span className="ze-unbekannt">{tt(… | abw · euroJePerson |  |
| `ze-abr-ohne-basis` | Zeiterfassung.jsx:1514 | data-anker | &lt;span> {tt("Das System kannte diesen Tag nicht.")} | abw · abw.vorschlagFehlt |  |
| `ze-abr-grund` | Zeiterfassung.jsx:1522 | data-anker | &lt;div> &lt;span className="wchip slate ze-chip">{tt(abr.label \|\| "Son… | abr |  |
| `ze-abr-beleg` | Zeiterfassung.jsx:1531 | data-anker | &lt;span> {clean(abr.beleg.name) \|\| tt("Beleg")} | abr · abr.beleg |  |
| `ze-abr-nachtrag-marke` | Zeiterfassung.jsx:1539 | data-anker | &lt;span> &lt;span className="wchip amber ze-chip">{tt("Nachtrag nach Mo… | abr · abr.nachtrag |  |
| `ze-abr-blick` | Zeiterfassung.jsx:1550 | data-anker | &lt;div> {BLICK_ROLLEN.map((r) => { const g = blick.gesehen.find((x)… | blick |  |
| `ze-abr-blick-${r}` *(dyn.)* | Zeiterfassung.jsx:1555 | data-anker | &lt;span> {tt(ROLLE_WORT[r])} | blick · je Element von BLICK_ROLLEN |  |
| `ze-abr-gesehen` | Zeiterfassung.jsx:1562 | data-anker | &lt;button> {tt("Gesehen")} | blick · disabled={!!blickSperre \|\| laeuft} |  |
| `ze-abr-form` | Zeiterfassung.jsx:1573 | data-anker | &lt;div> {offen === "nachtrag" ? ( &lt;p className="ze-abr-q ze-abr-for… | offen |  |
| `ze-abr-nachtrag-hinweis` | Zeiterfassung.jsx:1575 | data-anker | &lt;p> {tt("Der Monat bleibt geschlossen; der Nachtrag steht mit G… | offen · offen === "nachtrag" |  |
| `ze-abr-eingabe-minuten` | Zeiterfassung.jsx:1581 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | offen | aria-label |
| `ze-abr-eingabe-kategorie` | Zeiterfassung.jsx:1591 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Kategorie wählen")}&lt;/option> {ABRECHN… | offen | aria-label |
| `ze-abr-eingabe-text` | Zeiterfassung.jsx:1600 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | offen | aria-label |
| `ze-abr-eingabe-nachtrag-grund` | Zeiterfassung.jsx:1608 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | offen · offen === "nachtrag" | aria-label |
| `ze-abr-eingabe-beleg` | Zeiterfassung.jsx:1618 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Ohne Beleg")}&lt;/option> {(Array.isArra… | offen · disabled={!Array.isArray(belegListe) \|\| !belegListe.length} | aria-label |
| `ze-abr-speichern` | Zeiterfassung.jsx:1631 | data-anker | &lt;button> {offen === "nachtrag" ? tt("Nachtrag eintragen") : tt("Abre… | offen · disabled={!!formFehler \|\| laeuft} |  |
| `ze-abr-abbrechen` | Zeiterfassung.jsx:1635 | data-anker | &lt;button> {tt("Schließen")} | offen |  |
| `ze-abr-oeffnen` | Zeiterfassung.jsx:1641 | data-anker | &lt;button> {abr ? tt("Neu abrechnen") : tt("Stunden abrechnen")} | !(offen) · disabled={!!sperre \|\| laeuft} |  |
| `ze-abr-nachtrag` | Zeiterfassung.jsx:1647 | data-anker | &lt;button> {tt("Nachtrag")} | !(offen) · nachtragZeigen · disabled={laeuft} |  |
| `ze-abr-zurueck` | Zeiterfassung.jsx:1654 | data-anker | &lt;button> {tt("Zurücknehmen")} | !(offen) · abr · disabled={!!sperre \|\| laeuft} |  |
| `ze-historie-tafel` | Zeiterfassung.jsx:1676 | data-anker | &lt;aside> &lt;div className="card-kopf"> &lt;span>{tt("Verlauf dieser Zelle… |  | role, aria-label |
| `ze-historie-zu` | Zeiterfassung.jsx:1680 | data-anker | &lt;button> {tt("Schließen")} |  |  |
| `ze-klaerung-ungemessen` | Zeiterfassung.jsx:1719 | data-anker | &lt;p> {tt("Die Klärungen konnten nicht gelesen werden — nicht gem… | !(!h) · h.klaerungUnbekannt |  |
| `ze-klaerung-liste` | Zeiterfassung.jsx:1725 | data-anker | &lt;ul> {h.klaerung.fils.map((f) => ( &lt;li key={f.id}> &lt;span classNa… | !(!h) · !(h.klaerungUnbekannt) · !(!h.klaerung) · h.klaerung.fils.length |  |
| `ze-journal-ungemessen` | Zeiterfassung.jsx:1741 | data-anker | &lt;p> {tt("Das Journal konnte nicht gelesen werden — nicht gemess… | !(!h) · h.verlaufUnbekannt |  |

### import-vorschau (Excel-Import, App 3225) (21)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `plan.import-vorschau` | App.jsx:3207 | data-anker | &lt;div> &lt;div className="modal modal-weit">&lt;div className="modal-b">… | dispoVorschau |  |
| `import-vorschau` | ImportVorschau.jsx:164 | data-anker | &lt;section> &lt;header className="iv-kopf" data-anker="import-vorschau.kop… |  | aria-label |
| `import-vorschau.kopf` | ImportVorschau.jsx:165 | data-anker | &lt;header> &lt;h3>{tt("Import-Vorschau")}&lt;/h3> &lt;div className="iv-kopf-su… |  |  |
| `import-vorschau.fehler` | ImportVorschau.jsx:177 | data-anker | &lt;div> {String(fehler)} | gescheitert | role |
| `import-vorschau.laedt` | ImportVorschau.jsx:185 | data-anker | &lt;div> &lt;div className="hint">{tt("Die Datei wird gelesen …")}&lt;/div… | !gescheitert && laedt | role, aria-busy |
| `import-vorschau.ungelesen` | ImportVorschau.jsx:196 | data-anker | &lt;div> {tt("Noch keine Datei gelesen — hier steht nichts über die … | !gescheitert && !laedt && ungelesen |  |
| `import-vorschau.leer` | ImportVorschau.jsx:204 | data-anker | &lt;div> {tt("Nichts zu importieren — die gewählten Wochen enthalten… | !gescheitert && !laedt && !ungelesen && zeilen.length === 0 |  |
| `import-vorschau.summe` | ImportVorschau.jsx:219 | data-anker | &lt;div> &lt;table className="tbl iv-tbl"> &lt;thead> &lt;tr> &lt;th>{tt("Woche"… | zeilen.length > 0 |  |
| `import-vorschau.absenzen` | ImportVorschau.jsx:257 | data-anker | &lt;div> &lt;h4 className="iv-sek-h">{tt("Abwesenheiten aus der Mappe")… |  |  |
| `import-vorschau.absenz` | ImportVorschau.jsx:262 | data-anker | &lt;div> &lt;span className="wchip slate iv-adr">{a.woche}&lt;/span> &lt;span… | je Element von abs |  |
| `import-vorschau.unbekannt` | ImportVorschau.jsx:278 | data-anker | &lt;div> &lt;h4 className="iv-sek-h">{tt("Nicht erkannte Zellen")}&lt;/h4>… |  |  |
| `import-vorschau.unbekannt.leer` | ImportVorschau.jsx:281 | data-anker | &lt;div> {tt("Jede Zelle hat ein Ziel gefunden — hier bleibt nichts … | unbekannt.length === 0 && zeilen.length > 0 |  |
| `import-vorschau.unbekannt.zeile` | ImportVorschau.jsx:289 | data-anker | &lt;div> &lt;span className="wchip slate iv-adr">{z.wocheTag} · {z.adre… | je Element von unbekannt | data-zelle |
| `import-vorschau.unbekannt.ziel.${ziel}` *(dyn.)* | ImportVorschau.jsx:300 | data-anker | &lt;button> {tt(ZIEL_LABEL[ziel])} | je Element von unbekannt · je Element von IMPORT_ZIELE | aria-pressed |
| `import-vorschau.doppelt` | ImportVorschau.jsx:312 | data-anker | &lt;div> &lt;h4 className="iv-sek-h">{tt("Doppelte Zellen")}&lt;/h4> {dupl… |  |  |
| `import-vorschau.doppelt.leer` | ImportVorschau.jsx:315 | data-anker | &lt;div> {tt("Kein Doppel gefunden — erneutes Einlesen vervielfacht … | duplikate.length === 0 |  |
| `import-vorschau.doppelt.zeile` | ImportVorschau.jsx:321 | data-anker | &lt;div> &lt;span className="wchip slate iv-adr">{d.wocheTag} · {d.adre… | je Element von duplikate | data-zelle |
| `import-vorschau.fuss` | ImportVorschau.jsx:330 | data-anker | &lt;footer> {/* 29.09.2026, reprise B2 : le compte se rendait NU, colle… |  |  |
| `import-vorschau.fuss.warnung` | ImportVorschau.jsx:343 | data-anker | &lt;div> {grund} {offen.length > 0 && ( &lt;span className="wchip amber… | !bereit | role |
| `import-vorschau.fuss.bestaetigen` | ImportVorschau.jsx:353 | data-anker | &lt;button> {tt("Import bestätigen")} | disabled={!bereit} |  |
| `import-vorschau.fuss.abbrechen` | ImportVorschau.jsx:358 | data-anker | &lt;button> {tt("Abbrechen")} |  |  |

### ma-tab:plan (MaPlan, Schicht-Bestätigung) (6)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `bestaetigung.zeile` | SchichtBestaetigung.jsx:72 | data-anker | &lt;div> {st === "geaendert" && ( &lt;div className="bst-band"> &lt;b>⚠ {t… |  |  |
| `bestaetigung.uhrzeit-geaendert` | SchichtBestaetigung.jsx:93 | data-anker | &lt;div> &lt;b>🕒 {tt("Uhrzeit geändert")}&lt;/b> &lt;span className="bst-dif… | markeZeigen |  |
| `bestaetigung.ja` | SchichtBestaetigung.jsx:138 | data-anker | &lt;button> ✓ {tt(st === "geaendert" ? "Neu bestätigen" : "Bestätigen")} | !sperre && st !== "bestaetigt" · disabled={busy} |  |
| `bst-unsicher-zeile` | SchichtBestaetigung.jsx:147 | data-testid | &lt;button> ⏳ {tt("Noch unsicher")} | !sperre && st !== "pendeln" && !ablehnenOffen · disabled={busy} |  |
| `bst-sperre` | SchichtBestaetigung.jsx:150 | data-testid | &lt;span> &lt;svg className="bst-schloss" viewBox="0 0 24 24" width="16"… | sperre | data-sperre |
| `bestaetigung.nein` | SchichtBestaetigung.jsx:151 | data-anker | &lt;button> ✕ {tt("Ablehnen")} | !(sperre) · st !== "abgelehnt" · disabled={busy} |  |

### plan (Falten / Planungsassistent) (5)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `dispo.falte` | DispoFalten.jsx:29 | data-anker | &lt;details> &lt;summary className="dispo-falte-kopf" data-anker="dispo.fal… |  | data-falte |
| `dispo.falte.kopf` | DispoFalten.jsx:30 | data-anker | &lt;summary> &lt;span className="dispo-falte-titel">{titel}&lt;/span> {zahl !=… |  |  |
| `dispo.falte.zahl` | DispoFalten.jsx:32 | data-anker | &lt;span> {zahl} | zahl != null && zahl !== "" |  |
| `dispo.falte.koerper` | DispoFalten.jsx:35 | data-anker | &lt;div> {children} |  |  |
| `dispo.falten` | DispoFalten.jsx:58 | data-anker | &lt;div> {falten} |  |  |

### plan (Kasten) › Assistent (41)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `${anker}` *(dyn.)* | AssistentPanel.jsx:113 | data-anker | &lt;div> &lt;span className={"wchip " + ton} title={sperre ? tt("Von de… |  |  |
| `w4-assistent` | AssistentPanel.jsx:247 | data-anker | &lt;section> {/* ---------- EN-TETE : le jour, la Baustelle, l'etat du s… |  | aria-label |
| `w4-assistent-kopf` | AssistentPanel.jsx:250 | data-anker | &lt;header> &lt;div className="w4a-kopf-t"> &lt;h3 id="w4a-titel">🧠 {tt("Pla… |  |  |
| `w4-assistent-stil` | AssistentPanel.jsx:260 | data-anker | &lt;div> {stilText} | stilText |  |
| `w4-assistent-schliessen` | AssistentPanel.jsx:262 | data-anker | &lt;button> ✕ |  | aria-label |
| `w4-assistent-fakten` | AssistentPanel.jsx:269 | data-anker | &lt;div> {kopfExtra} | kopfExtra |  |
| `w4-assistent-filter` | AssistentPanel.jsx:271 | data-anker | &lt;div> &lt;button type="button" className={"chip-pick" + (funktion ? … |  | role, aria-label |
| `w4-filter-alle` | AssistentPanel.jsx:274 | data-anker | &lt;button> {tt("Alle")} |  | aria-pressed |
| `w4-filter-${code \|\| f}` *(dyn.)* | AssistentPanel.jsx:280 | data-anker | &lt;button> {funktionsKuerzel(code) \|\| String(f)} | je Element von (funktionen \|\| []).filter(Boolean) | aria-pressed |
| `w4-assistent-sektionen` | AssistentPanel.jsx:290 | data-anker | &lt;div> {[["vorschlaege", "Vorschläge", gezeigteVorschlaege.length]… |  | role |
| `w4-sektion-${id}` *(dyn.)* | AssistentPanel.jsx:301 | data-anker | &lt;button> {tt(wort)}{n == null ? "" : ` (${n})`} | je Element von [["vorschlaege", "Vorschläge", gezeigteVorschlaege.length], ["kandidaten", "Kan… | role, aria-selected |
| `w4-vorschlaege` | AssistentPanel.jsx:312 | data-anker | &lt;div> {!gezeigteVorschlaege.length && ( // `.empty` dit CE QUI ma… | sektion === "vorschlaege" |  |
| `w4-vorschlaege-leer` | AssistentPanel.jsx:318 | data-anker | &lt;div> {tt("Der Assistent hat für diesen Tag nichts vorzuschlagen.… | sektion === "vorschlaege" · !gezeigteVorschlaege.length |  |
| `w4-vorschlag-${v.schluessel}` *(dyn.)* | AssistentPanel.jsx:329 | data-anker | &lt;article> &lt;div className="w4a-karte-kopf"> &lt;span className={"wchip " … | sektion === "vorschlaege" · je Element von gezeigteVorschlaege |  |
| `w4-vorschlag-namen-${v.schluessel}` *(dyn.)* | AssistentPanel.jsx:339 | data-anker | &lt;div> {v.daten.namen.join(" · ")} | sektion === "vorschlaege" · je Element von gezeigteVorschlaege · v.daten && (v.daten.namen \|\| []).length |  |
| `w4-vorschlag-basis-${v.schluessel}` *(dyn.)* | AssistentPanel.jsx:343 | data-anker | &lt;div> &lt;span className="k">{tt("Grundlage")}&lt;/span> &lt;span classNam… | sektion === "vorschlaege" · je Element von gezeigteVorschlaege |  |
| `w4-vorschlag-refus-${v.schluessel}` *(dyn.)* | AssistentPanel.jsx:356 | data-anker | &lt;div> {refus} | sektion === "vorschlaege" · je Element von gezeigteVorschlaege · refus |  |
| `w4-vorschlag-uebernehmen-${v.schluessel}` *(dyn.)* | AssistentPanel.jsx:360 | data-anker | &lt;button> ✓ {tt("Übernehmen")} | sektion === "vorschlaege" · je Element von gezeigteVorschlaege · !warnung · disabled={!kann} |  |
| `w4-vorschlag-ablehnen-${v.schluessel}` *(dyn.)* | AssistentPanel.jsx:365 | data-anker | &lt;button> {tt("Nicht vorschlagen")} | sektion === "vorschlaege" · je Element von gezeigteVorschlaege · !warnung |  |
| `w4-kandidaten` | AssistentPanel.jsx:380 | data-anker | &lt;div> {/* Les ⛔ EN PREMIER : ceux que la porte ecarte, avec son m… | sektion === "kandidaten" |  |
| `w4-kandidaten-gesperrt` | AssistentPanel.jsx:384 | data-anker | &lt;div> &lt;div className="w4a-gruppe-t"> &lt;span className="wchip red">… | sektion === "kandidaten" · gesperrtePersonen.length > 0 |  |
| `w4-kandidat-gesperrt-${p.name}` *(dyn.)* | AssistentPanel.jsx:396 | data-anker | &lt;div> &lt;b className="w4a-kandidat-n">{p.name}&lt;/b> &lt;span className=… | sektion === "kandidaten" · gesperrtePersonen.length > 0 · je Element von gesperrteGezeigt |  |
| `w4-kandidaten-gesperrt-rest` | AssistentPanel.jsx:414 | data-anker | &lt;div> {gesperrteRest} {tt("weitere gesperrt — Gründe nach Motiv g… | sektion === "kandidaten" · gesperrtePersonen.length > 0 · gesperrteRest > 0 |  |
| `w4-kandidaten-ohne-grund` | AssistentPanel.jsx:419 | data-anker | &lt;div> {/* Le compte est A COTE de la cle, jamais dedans (regle S7… | sektion === "kandidaten" · gesperrtePersonen.length > 0 · gesperrt && gesperrt.ohneGrund > 0 |  |
| `w4-kandidaten-leer` | AssistentPanel.jsx:431 | data-anker | &lt;div> &lt;div className="empty-grund"> {gesperrtePersonen.length ? t… | sektion === "kandidaten" · !kandidaten.length |  |
| `w4-kandidat-${n}` *(dyn.)* | AssistentPanel.jsx:446 | data-anker | &lt;div> &lt;div className="w4a-kandidat-kopf"> &lt;b className="w4a-kandi… | sektion === "kandidaten" · je Element von kandidaten |  |
| `w4-kandidat-warum-${n}` *(dyn.)* | AssistentPanel.jsx:456 | data-anker | &lt;button> ⓘ {tt("Warum")} | sektion === "kandidaten" · je Element von kandidaten | aria-expanded |
| `w4-kandidat-einplanen-${n}` *(dyn.)* | AssistentPanel.jsx:461 | data-anker | &lt;button> ＋ {tt("einplanen")} | sektion === "kandidaten" · je Element von kandidaten · !lesen · disabled={!kann} |  |
| `w4-kandidat-gruende-${n}` *(dyn.)* | AssistentPanel.jsx:470 | data-anker | &lt;div> &lt;div className="w4a-gruende-kopf"> &lt;b>{tt("Warum dieser Vor… | sektion === "kandidaten" · je Element von kandidaten · auf && gruende |  |
| `w4-kandidat-grund-${n}-${i}` *(dyn.)* | AssistentPanel.jsx:476 | prop:anker → &lt;GrundZeile> | &lt;GrundZeile> | sektion === "kandidaten" · je Element von kandidaten · auf && gruende · je Element von gruende |  |
| `w4-warum` | AssistentPanel.jsx:490 | data-anker | &lt;div> {barem ? &lt;div className="w4a-barem" data-anker="w4-warum-ba… | sektion === "warum" |  |
| `w4-warum-barem` | AssistentPanel.jsx:491 | data-anker | &lt;div> {barem} | sektion === "warum" · barem |  |
| `w4-warum-${k.code}` *(dyn.)* | AssistentPanel.jsx:496 | data-anker | &lt;div> &lt;span className="w4a-warum-t">{k.text}&lt;/span> &lt;span classNa… | sektion === "warum" · je Element von uebersicht |  |
| `vorschau.bedarf` | AssistentPanel.jsx:522 | data-anker | &lt;div> {bedarf.rechnet ? &lt;div className="empty" data-anker="vorsch… | sektion === "bedarf" && bedarf |  |
| `vorschau.bedarf.rechnet` | AssistentPanel.jsx:523 | data-anker | &lt;div> {tt("Bedarf wird berechnet…")} | sektion === "bedarf" && bedarf · bedarf.rechnet | aria-busy |
| `vorschau.bedarf.ungelesen` | AssistentPanel.jsx:525 | data-anker | &lt;div> {tt("Nicht gelesen — diese Vorschau hat ihre Quellen nicht … | sektion === "bedarf" && bedarf · !(bedarf.rechnet) · !Array.isArray(bedarf.zeilen) |  |
| `vorschau.bedarf.leer` | AssistentPanel.jsx:534 | data-anker | &lt;div> {/* 16.10.2026 · BUGS-947 S121-7 — CET ETAT VIDE PARLAIT D'… | sektion === "bedarf" && bedarf · !(bedarf.rechnet) · !(!Array.isArray(bedarf.zeilen)) · !bedarf.zeilen.length |  |
| `vorschau.bedarf.zeile.${id}` *(dyn.)* | AssistentPanel.jsx:564 | data-anker | &lt;tr> &lt;td>{z.kw}&lt;/td> &lt;td> {z.funktionKurz} &lt;button type="button"… | sektion === "bedarf" && bedarf · !(bedarf.rechnet) · !(!Array.isArray(bedarf.zeilen)) · !(!bedarf.zeilen.length) · je Element von bedarf.zeilen |  |
| `vorschau.bedarf.warum.${id}` *(dyn.)* | AssistentPanel.jsx:569 | data-anker | &lt;button> ⓘ | sektion === "bedarf" && bedarf · !(bedarf.rechnet) · !(!Array.isArray(bedarf.zeilen)) · !(!bedarf.zeilen.length) · je Element von bedarf.zeilen | aria-expanded |
| `vorschau.bedarf.detail.${id}` *(dyn.)* | AssistentPanel.jsx:590 | data-anker | &lt;tr> &lt;td colSpan={5}> &lt;div className="w4a-gruende"> &lt;div classNa… | sektion === "bedarf" && bedarf · !(bedarf.rechnet) · !(!Array.isArray(bedarf.zeilen)) · !(!bedarf.zeilen.length) · je Element von bedarf.zeilen · auf |  |
| `vorschau.bedarf.schulung.${id}` *(dyn.)* | AssistentPanel.jsx:613 | data-anker | &lt;div> {z.schulung ? ( &lt;> {z.schulung.thema} · {z.schulung.bis} {z… | sektion === "bedarf" && bedarf · !(bedarf.rechnet) · !(!Array.isArray(bedarf.zeilen)) · !(!bedarf.zeilen.length) · je Element von bedarf.zeilen · auf |  |

### plan (Kasten, Eigentum) (6)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `baustelle-eigentum` | BaustelleEigentum.jsx:72 | data-anker | &lt;div> &lt;span className="bei-titel">{tt("Maßnahme")}&lt;/span> &lt;span t… |  |  |
| `baustelle-eigentum.stand` | BaustelleEigentum.jsx:76 | data-anker | &lt;span> {tt(WERT_TEXT[wert] \|\| WERT_TEXT.unbekannt)} |  |  |
| `baustelle-eigentum.wahl.${w}` *(dyn.)* | BaustelleEigentum.jsx:81 | data-anker | &lt;button> {tt(WERT_TEXT[w])} | !lesen · je Element von EIGENTUM_WERTE | aria-pressed |
| `baustelle-eigentum.firma` | BaustelleEigentum.jsx:87 | data-anker | &lt;span> {lesen ? &lt;span className="bei-wert">{(e && e.firma) \|\| tt("… | wert === EIGENTUM_WERT.FREMD |  |
| `baustelle-eigentum.folge` | BaustelleEigentum.jsx:95 | data-anker | &lt;span> {folge} | wert !== EIGENTUM_WERT.UNBEKANNT |  |
| `baustelle-eigentum.fehler` | BaustelleEigentum.jsx:97 | data-anker | &lt;div> {fehler} | fehler | role |

### plan (Kasten, Namenswahl) (12)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `${anker}` *(dyn.)* | NamensWahl.jsx:232 | data-anker | &lt;span> &lt;span className="nwahl-feld"> &lt;input ref={feldRef} classNam… |  | data-fremd |
| `namenswahl` | NamensWahl.jsx:232 | abgeleitet (Default anker="namenswahl") | &lt;span> &lt;span className="nwahl-feld"> &lt;input ref={feldRef} classNam… | anker non passé (défaut NamensWahl:69) | data-fremd |
| `${anker}-feld` *(dyn.)* | NamensWahl.jsx:238 | data-anker | &lt;input> | disabled={disabled} | role, aria-expanded, aria-controls, aria-autocomplete, aria-activedescendant, aria-invalid, aria-label |
| `namenswahl-feld` | NamensWahl.jsx:238 | abgeleitet (Default anker="namenswahl") | &lt;input> | anker non passé (défaut NamensWahl:69) · disabled={disabled} | role, aria-expanded, aria-controls, aria-autocomplete, aria-activedescendant, aria-invalid, aria-label |
| `${anker}-liste` *(dyn.)* | NamensWahl.jsx:276 | data-anker | &lt;ul> {liste.map((e, i) => ( &lt;li key={`${e.maId \|\| ""}\|${e.wert}`… | offen | role, aria-label |
| `namenswahl-liste` | NamensWahl.jsx:276 | abgeleitet (Default anker="namenswahl") | &lt;ul> {liste.map((e, i) => ( &lt;li key={`${e.maId \|\| ""}\|${e.wert}`… | anker non passé (défaut NamensWahl:69) · offen | role, aria-label |
| `${anker}-zeile` *(dyn.)* | NamensWahl.jsx:283 | data-anker | &lt;li> &lt;span className="nwahl-nam">{e.name \|\| e.wert}&lt;/span> {e.zu… | offen · je Element von liste | data-art, role, aria-selected |
| `namenswahl-zeile` | NamensWahl.jsx:283 | abgeleitet (Default anker="namenswahl") | &lt;li> &lt;span className="nwahl-nam">{e.name \|\| e.wert}&lt;/span> {e.zu… | anker non passé (défaut NamensWahl:69) · offen · je Element von liste | data-art, role, aria-selected |
| `${anker}-marke` *(dyn.)* | NamensWahl.jsx:300 | data-anker | &lt;span> {tt(e.hinweis \|\| "nicht für diese Funktion eingetragen")} | offen · je Element von liste · e.passt === false | data-grund |
| `namenswahl-marke` | NamensWahl.jsx:300 | abgeleitet (Default anker="namenswahl") | &lt;span> {tt(e.hinweis \|\| "nicht für diese Funktion eingetragen")} | anker non passé (défaut NamensWahl:69) · offen · je Element von liste · e.passt === false | data-grund |
| `${anker}-refus` *(dyn.)* | NamensWahl.jsx:313 | data-anker | &lt;span> {refusText} | refusText | role |
| `namenswahl-refus` | NamensWahl.jsx:313 | abgeleitet (Default anker="namenswahl") | &lt;span> {refusText} | anker non passé (défaut NamensWahl:69) · refusText | role |

### plan (Kasten, Präsenz) (3)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `plan-praesenz` | PlanPraesenz.jsx:53 | data-anker | &lt;span> {zeigen.map((e, i) => { const name = String(e.name \|\| "").t… |  | aria-label |
| `plan-praesenz-${i}` *(dyn.)* | PlanPraesenz.jsx:59 | data-anker | &lt;span> &lt;span aria-hidden="true" className="pp-punkt" /> &lt;span clas… | je Element von zeigen |  |
| `plan-praesenz-mehr` | PlanPraesenz.jsx:71 | data-anker | &lt;span> +{rest} | rest > 0 |  |

### plan (Konflikte) (11)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `plan-konflikte` | PlanKonflikte.jsx:132 | data-anker | &lt;section> &lt;header className="card-kopf pk-kopf" data-anker="plan-konf… |  | aria-label |
| `plan-konflikte-kopf` | PlanKonflikte.jsx:134 | data-anker | &lt;header> &lt;span className={"wchip " + (liste.length ? "amber" : "gree… |  |  |
| `plan-konflikte-pastille` | PlanKonflikte.jsx:135 | data-anker | &lt;span> {liste.length ? tt("Zu entscheiden") : tt("Alles zusammenge… |  |  |
| `plan-konflikte-leer` | PlanKonflikte.jsx:147 | data-anker | &lt;p> {tt("Kein offener Konflikt.")} &lt;span className="empty-grund… | !liste.length |  |
| `plan-konflikt-${i}` *(dyn.)* | PlanKonflikte.jsx:167 | data-anker | &lt;li> &lt;div className="pk-ort"> &lt;strong className="pk-feld">{feld}… | !(!liste.length) · je Element von liste |  |
| `plan-konflikt-${i}-meins` *(dyn.)* | PlanKonflikte.jsx:178 | data-anker | &lt;div> &lt;span className="pk-quelle">{tt("Deine Eingabe")}&lt;/span> &lt;s… | !(!liste.length) · je Element von liste |  |
| `plan-konflikt-${i}-nimm-meins` *(dyn.)* | PlanKonflikte.jsx:182 | data-anker | &lt;button> {tt("Meine behalten")} | !(!liste.length) · je Element von liste · disabled={gesperrt \|\| !!laeuft} |  |
| `plan-konflikt-${i}-server` *(dyn.)* | PlanKonflikte.jsx:189 | data-anker | &lt;div> &lt;span className="pk-quelle">{beschriftung}&lt;/span> &lt;span cla… | !(!liste.length) · je Element von liste |  |
| `plan-konflikt-${i}-nimm-server` *(dyn.)* | PlanKonflikte.jsx:193 | data-anker | &lt;button> {tt("Die andere behalten")} | !(!liste.length) · je Element von liste · disabled={gesperrt \|\| !!laeuft} |  |
| `plan-konflikte-fehler` | PlanKonflikte.jsx:210 | data-anker | &lt;p> {fehler} | fehler |  |
| `plan-konflikte-schliessen` | PlanKonflikte.jsx:214 | data-anker | &lt;button> {tt("Schließen")} | disabled={!onSchliessen \|\| !!laeuft \|\| !!liste.length} |  |

### plan (PlanEdit) (111)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `kasten-titel` | App.jsx:9892 | data-anker | &lt;StabilesFeld> |  |  |
| `k2-eigentum` | App.jsx:9907 | data-anker | &lt;span> &lt;BaustelleEigentum eigentum={b.eigentum\|\|null} nurLesen={zu… |  |  |
| `plan-praesenz-tuer` | App.jsx:9914 | data-anker | &lt;span> &lt;PlanPraesenz eintraege={planPraesenz} kasten={title}/> |  |  |
| `kasten.zwilling-fertig` | App.jsx:9975 | data-anker | &lt;button> ✓ {tt("Zwilling fertig")} | !nurLesen · zwillingBlase&&week&&zwillingBlase.tag===week.tag&&zwillingBlase.kaesten.includes(bi) |  |
| `kasten.zwilling` | App.jsx:9978 | data-anker | &lt;button> ⟳ {tt("Zwilling")} | !nurLesen · !(zwillingBlase&&week&&zwillingBlase.tag===week.tag&&zwillingBlase.kaesten.includes(bi)) |  |
| `kasten.duplizieren` | App.jsx:9982 | data-anker | &lt;button> {I.copy} | !nurLesen | data-id |
| `kasten.zeile-loeschen` | App.jsx:9986 | data-anker | &lt;button> {loeschtBi===bi?"⏳":"🗑 "+tt("Zeile")} | !nurLesen · disabled={loeschtBi===bi} |  |
| `kasten.baustelle-loeschen` | App.jsx:9989 | data-anker | &lt;button> {loeschtBi===bi?"⏳":"🗑 "+tt("Baustelle")} | !nurLesen · disabled={loeschtBi===bi} |  |
| `kasten.nur-lesen` | App.jsx:9992 | data-testid | &lt;span> {tt(NUR_LESEN_PLAN)} | nurLesen |  |
| `kasten-hinweis` | App.jsx:9994 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> |  |  |
| `kasten-adresse` | App.jsx:9998 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> |  |  |
| `kasten-adresse-unvollstaendig` | App.jsx:9998 | data-anker | &lt;span> ⚠ {tt(adresseHinweis(b.addr))} | adresseHinweis(b.addr) |  |
| `kasten-rechnr` | App.jsx:10001 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> |  |  |
| `kasten.tag` | App.jsx:10024 | data-anker | &lt;button> {ds} | je Element von DAYS_S | data-datum |
| `kasten.werkzeug` | App.jsx:10030 | data-anker | &lt;div> &lt;span className="k2-werkzeug-t">{tt("Schichten")}{SPUREN[cl… | !nurLesen | role, aria-label |
| `kasten.spur-${code}` *(dyn.)* | App.jsx:10034 | data-anker | &lt;button> ＋ {tt(SPUREN[code].kurz)} | !nurLesen · je Element von SPUR_CODES |  |
| `kasten.rund-um-die-uhr` | App.jsx:10036 | data-anker | &lt;button> ◷ {tt("Rund um die Uhr")} | !nurLesen |  |
| `kasten.soll` | App.jsx:10038 | data-anker | &lt;button> {tt("Soll")} | !nurLesen |  |
| `kasten.nur-tag` | App.jsx:10042 | data-anker | &lt;div> &lt;span>{tt("Nur dieser Tag")}: &lt;b>{tt(DAYS[kastenTag])}&lt;/b>&lt;… | kastenTag!=null&&openBi===bi&&act.includes(kastenTag) |  |
| `kasten.luecken` | App.jsx:10055 | data-anker | &lt;div> {lk.length>0&&&lt;b className="k2-luecken-t">⛔ {tt("UNVOLLSTÄN… | je Element von b.days |  |
| `kasten.tag-duplizieren` | App.jsx:10066 | data-anker | &lt;button> ⧉ {tt("Tag duplizieren")} | je Element von b.days · !nurLesen | aria-label |
| `kasten.tag-zwilling` | App.jsx:10071 | data-anker | &lt;button> ⟳ {tt("Zwilling")} | je Element von b.days · !nurLesen | aria-label |
| `kasten.tag-uebertragen` | App.jsx:10079 | data-anker | &lt;button> ⇄ {tt("Übertragen")}{n?&lt;span className="k2-ueb-n">{n}&lt;/span… | je Element von b.days · !nurLesen · disabled={!andere} | aria-label |
| `kasten-uhrzeit` | App.jsx:10236 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days |  |
| `k2-kunde` | App.jsx:10242 | prop:anker → &lt;NamensWahl> | &lt;NamensWahl> | je Element von b.days · disabled={nurLesen} |  |
| `k2-kunde-feld` | App.jsx:10242 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;input> | je Element von b.days · disabled={nurLesen} · disabled={disabled} | role, aria-expanded, aria-controls, aria-autocomplete, aria-activedescendant, aria-invalid, aria-label |
| `k2-kunde-liste` | App.jsx:10242 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;ul> {liste.map((e, i) => ( &lt;li key={`${e.maId \|\| ""}\|${e.wert}`… | je Element von b.days · disabled={nurLesen} · offen | role, aria-label |
| `k2-kunde-marke` | App.jsx:10242 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {tt(e.hinweis \|\| "nicht für diese Funktion eingetragen")} | je Element von b.days · disabled={nurLesen} · offen · je Element von liste · e.passt === false | data-grund |
| `k2-kunde-refus` | App.jsx:10242 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {refusText} | je Element von b.days · disabled={nurLesen} · refusText | role |
| `k2-kunde-zeile` | App.jsx:10242 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;li> &lt;span className="nwahl-nam">{e.name \|\| e.wert}&lt;/span> {e.zu… | je Element von b.days · disabled={nurLesen} · offen · je Element von liste | data-art, role, aria-selected |
| `kasten-anr` | App.jsx:10247 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days |  |
| `plan-assistent-knopf` | App.jsx:10269 | data-anker | &lt;button> 🧠 {tt("Assistent")}: {bf.kandidaten.length} {vsAnw.length?… | je Element von b.days |  |
| `kasten-pnr` | App.jsx:10282 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days |  |
| `kasten-shareid` | App.jsx:10285 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days |  |
| `kasten-sap` | App.jsx:10288 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days |  |
| `wochenplan.zelle.zusatz` | App.jsx:10328 | data-anker | &lt;div> &lt;span className="k2-ic">🗒&lt;/span> {zz.leer ?&lt;span className… | je Element von b.days |  |
| `wochenplan.zelle.zusatz.leer` | App.jsx:10331 | data-anker | &lt;span> {tt("Keine Zusatz-Angaben — Kontakte, Hinweise, Einweisung … | je Element von b.days · zz.leer |  |
| `wochenplan.zelle.zusatz.detail` | App.jsx:10340 | data-anker | &lt;button> {tt("Schicht-Details")} | je Element von b.days |  |
| `einsatzleiter-plan-material-auto` | App.jsx:10574 | data-anker | &lt;span> 🚗 {autos}/{besetzt} {tt("mit Auto")} | je Element von b.days · freiOpen[d] | data-tag |
| `kasten-treffpunkt` | App.jsx:10717 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days |  |
| `kasten-ansprechpartner` | App.jsx:10720 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days |  |
| `k2-funktion` | App.jsx:10785 | data-anker | &lt;select> &lt;option value="">{tt("— Funktion —")}&lt;/option>{[...new Set(… | je Element von b.days · je Element von b.pers | data-tag, data-kasten, data-zeile, data-ma, data-baustelle, data-unvollstaendig |
| `k2-gemeldet` | App.jsx:10824 | prop:anker → &lt;NamensWahl> | &lt;NamensWahl> | je Element von b.days · je Element von b.pers · disabled={nurLesen} |  |
| `k2-gemeldet-feld` | App.jsx:10824 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;input> | je Element von b.days · je Element von b.pers · disabled={nurLesen} · disabled={disabled} | role, aria-expanded, aria-controls, aria-autocomplete, aria-activedescendant, aria-invalid, aria-label |
| `k2-gemeldet-liste` | App.jsx:10824 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;ul> {liste.map((e, i) => ( &lt;li key={`${e.maId \|\| ""}\|${e.wert}`… | je Element von b.days · je Element von b.pers · disabled={nurLesen} · offen | role, aria-label |
| `k2-gemeldet-marke` | App.jsx:10824 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {tt(e.hinweis \|\| "nicht für diese Funktion eingetragen")} | je Element von b.days · je Element von b.pers · disabled={nurLesen} · offen · je Element von liste · e.passt === false | data-grund |
| `k2-gemeldet-refus` | App.jsx:10824 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {refusText} | je Element von b.days · je Element von b.pers · disabled={nurLesen} · refusText | role |
| `k2-gemeldet-zeile` | App.jsx:10824 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;li> &lt;span className="nwahl-nam">{e.name \|\| e.wert}&lt;/span> {e.zu… | je Element von b.days · je Element von b.pers · disabled={nurLesen} · offen · je Element von liste | data-art, role, aria-selected |
| `kasten.person-loeschen` | App.jsx:10832 | data-anker | &lt;button> 🗑 | je Element von b.days · je Element von b.pers · !nurLesen | data-kasten, data-zeile |
| `kasten.uhrzeit-geaendert` | App.jsx:10832 | data-anker | &lt;span> 🕒 &lt;s>{uzM.alt}&lt;/s> | je Element von b.days · je Element von b.pers · uzM |  |
| `k2-abgerechnet` | App.jsx:10834 | prop:anker → &lt;NamensWahl> | &lt;NamensWahl> | je Element von b.days · je Element von b.pers · disabled={nurLesen} |  |
| `k2-abgerechnet-feld` | App.jsx:10834 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;input> | je Element von b.days · je Element von b.pers · disabled={nurLesen} · disabled={disabled} | role, aria-expanded, aria-controls, aria-autocomplete, aria-activedescendant, aria-invalid, aria-label |
| `k2-abgerechnet-liste` | App.jsx:10834 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;ul> {liste.map((e, i) => ( &lt;li key={`${e.maId \|\| ""}\|${e.wert}`… | je Element von b.days · je Element von b.pers · disabled={nurLesen} · offen | role, aria-label |
| `k2-abgerechnet-marke` | App.jsx:10834 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {tt(e.hinweis \|\| "nicht für diese Funktion eingetragen")} | je Element von b.days · je Element von b.pers · disabled={nurLesen} · offen · je Element von liste · e.passt === false | data-grund |
| `k2-abgerechnet-refus` | App.jsx:10834 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {refusText} | je Element von b.days · je Element von b.pers · disabled={nurLesen} · refusText | role |
| `k2-abgerechnet-zeile` | App.jsx:10834 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;li> &lt;span className="nwahl-nam">{e.name \|\| e.wert}&lt;/span> {e.zu… | je Element von b.days · je Element von b.pers · disabled={nurLesen} · offen · je Element von liste | data-art, role, aria-selected |
| `kasten.sakra-abgesagt` | App.jsx:10845 | data-anker | &lt;span> ⚠ {tt("Sakra hat abgesagt")} | je Element von b.days · je Element von b.pers · sakraAbgesagtZeile(bi,pi,d) |  |
| `kette.oeffnen` | App.jsx:10845 | data-anker | &lt;button> 🔁 {tt("Ersatz vorbereiten")} | je Element von b.days · je Element von b.pers · a&&!nurLesen |  |
| `wochenplan.unterkunft-berechtigt` | App.jsx:10850 | data-anker | &lt;input> | je Element von b.days · je Element von b.pers · disabled={nurLesen} | data-tag, data-kasten, data-zeile, data-ma, data-baustelle, aria-label |
| `wochenplan.unterkunft-pruefen-block` | App.jsx:10927 | data-anker | &lt;span> &lt;span className={"wchip "+(sig.stufe==="hoch"?"red":"amber"… | je Element von b.days · je Element von b.pers |  |
| `wochenplan.unterkunft-pruefen` | App.jsx:10929 | data-anker | &lt;span> ⛽ {tt("Unterkunft prüfen")} | je Element von b.days · je Element von b.pers |  |
| `wochenplan.unterkunft-pruefen.grund` | App.jsx:10931 | data-anker | &lt;span> {sig.kurz} | je Element von b.days · je Element von b.pers · sig.kurz |  |
| `kasten.mitarbeiter-plus` | App.jsx:10947 | data-anker | &lt;button> + {tt("Mitarbeiter")} | je Element von b.days · !nurLesen | data-datum |
| `wochenplan.material` | App.jsx:11001 | data-anker | &lt;div> &lt;table className="k2-team k2-mat">&lt;thead>&lt;tr> {/* UPDATE 15… | je Element von b.days · rows.length |  |
| `wochenplan.material.zeile` | App.jsx:11017 | data-anker | &lt;tr> &lt;td data-anker="wochenplan.material.name">&lt;NamensWahl anker… | je Element von b.days · rows.length · je Element von rows |  |
| `k2-material` | App.jsx:11018 | prop:anker → &lt;NamensWahl> | &lt;NamensWahl> | je Element von b.days · rows.length · je Element von rows |  |
| `k2-material-feld` | App.jsx:11018 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;input> | je Element von b.days · rows.length · je Element von rows · disabled={disabled} | role, aria-expanded, aria-controls, aria-autocomplete, aria-activedescendant, aria-invalid, aria-label |
| `k2-material-liste` | App.jsx:11018 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;ul> {liste.map((e, i) => ( &lt;li key={`${e.maId \|\| ""}\|${e.wert}`… | je Element von b.days · rows.length · je Element von rows · offen | role, aria-label |
| `k2-material-marke` | App.jsx:11018 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {tt(e.hinweis \|\| "nicht für diese Funktion eingetragen")} | je Element von b.days · rows.length · je Element von rows · offen · je Element von liste · e.passt === false | data-grund |
| `k2-material-refus` | App.jsx:11018 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {refusText} | je Element von b.days · rows.length · je Element von rows · refusText | role |
| `k2-material-zeile` | App.jsx:11018 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;li> &lt;span className="nwahl-nam">{e.name \|\| e.wert}&lt;/span> {e.zu… | je Element von b.days · rows.length · je Element von rows · offen · je Element von liste | data-art, role, aria-selected |
| `wochenplan.material.name` | App.jsx:11018 | data-anker | &lt;td> &lt;NamensWahl anker="k2-material" className="k2-in cell" wert… | je Element von b.days · rows.length · je Element von rows |  |
| `mat-menge` | App.jsx:11029 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days · rows.length · je Element von rows |  |
| `wochenplan.material.menge` | App.jsx:11029 | data-anker | &lt;td> &lt;GeduldigesFeld className="k2-in cell mat-mg" ankerName="ma… | je Element von b.days · rows.length · je Element von rows |  |
| `k2-einheit` | App.jsx:11033 | prop:anker → &lt;NamensWahl> | &lt;NamensWahl> | je Element von b.days · rows.length · je Element von rows |  |
| `k2-einheit-feld` | App.jsx:11033 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;input> | je Element von b.days · rows.length · je Element von rows · disabled={disabled} | role, aria-expanded, aria-controls, aria-autocomplete, aria-activedescendant, aria-invalid, aria-label |
| `k2-einheit-liste` | App.jsx:11033 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;ul> {liste.map((e, i) => ( &lt;li key={`${e.maId \|\| ""}\|${e.wert}`… | je Element von b.days · rows.length · je Element von rows · offen | role, aria-label |
| `k2-einheit-marke` | App.jsx:11033 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {tt(e.hinweis \|\| "nicht für diese Funktion eingetragen")} | je Element von b.days · rows.length · je Element von rows · offen · je Element von liste · e.passt === false | data-grund |
| `k2-einheit-refus` | App.jsx:11033 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;span> {refusText} | je Element von b.days · rows.length · je Element von rows · refusText | role |
| `k2-einheit-zeile` | App.jsx:11033 | abgeleitet (prop anker → &lt;NamensWahl>) | &lt;li> &lt;span className="nwahl-nam">{e.name \|\| e.wert}&lt;/span> {e.zu… | je Element von b.days · rows.length · je Element von rows · offen · je Element von liste | data-art, role, aria-selected |
| `wochenplan.material.einheit` | App.jsx:11033 | data-anker | &lt;td> &lt;NamensWahl anker="k2-einheit" className="k2-in cell mat-mg… | je Element von b.days · rows.length · je Element von rows |  |
| `mat-boxen` | App.jsx:11041 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days · rows.length · je Element von rows · istAtws(m) |  |
| `wochenplan.material.box` | App.jsx:11041 | data-anker | &lt;td> {istAtws(m)?&lt;GeduldigesFeld className="k2-in cell mat-mg" a… | je Element von b.days · rows.length · je Element von rows |  |
| `wochenplan.material.regel` | App.jsx:11048 | data-anker | &lt;td> &lt;JosanWahl className="k2-in cell" disabled={!kannMaterial} … | je Element von b.days · rows.length · je Element von rows |  |
| `wochenplan.material.status` | App.jsx:11051 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Automatisch")}: {tt(auto.status)}&lt;/op… | je Element von b.days · rows.length · je Element von rows · disabled={!kannMaterial} |  |
| `mat-standort` | App.jsx:11054 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von b.days · rows.length · je Element von rows |  |
| `wochenplan.material.standort` | App.jsx:11054 | data-anker | &lt;td> &lt;GeduldigesFeld className="k2-in cell" ankerName="mat-stand… | je Element von b.days · rows.length · je Element von rows |  |
| `wochenplan.material.loeschen` | App.jsx:11056 | data-anker | &lt;button> {tt("×")} | je Element von b.days · rows.length · je Element von rows · kannMaterial |  |
| `wochenplan.material.hinzufuegen` | App.jsx:11060 | data-anker | &lt;button> + {tt("Material")} | je Element von b.days · kannMaterial |  |
| `barem.feinjustierung` | App.jsx:11383 | data-anker | &lt;button> {tt("Feinjustierung")} | !nurLesen |  |
| `barem.satz` | App.jsx:11387 | data-anker | &lt;span> {tt(STRATEGIE_SATZ[strategie]\|\|"")} |  |  |
| `planung.zwilling` | App.jsx:11840 | data-anker | &lt;div> &lt;b>{tt("Zwilling")}&lt;/b> &lt;span className="fns" style={{color… | !nurLesen · !sim |  |
| `planung.zwilling-starten` | App.jsx:11843 | data-anker | &lt;button> {tt("Zwilling starten")} | !nurLesen · !sim |  |
| `planung.zwilling-an` | App.jsx:11860 | data-anker | &lt;b> 🧪 {tt("Zwilling")} | !nurLesen |  |
| `planung.zwilling-verbote` | App.jsx:11863 | data-anker | &lt;span> {tt("Im Zwilling: keine Benachrichtigung, keine Bestätigung… | !nurLesen |  |
| `wochenplan.soll-bogen` | App.jsx:11960 | data-anker | &lt;div> &lt;div className="modal" role="dialog" aria-label={tt("Sollbe… | sollBogen&&week.blocks[sollBogen.bi] |  |
| `wochenplan.soll-ok` | App.jsx:11980 | data-anker | &lt;button> {tt("Speichern")} | sollBogen&&week.blocks[sollBogen.bi] |  |
| `wochenplan.schichten-bogen` | App.jsx:11987 | data-anker | &lt;div> &lt;div className="modal" role="dialog" aria-label={tt("Schich… | spurBogen&&week.blocks[spurBogen.bi] |  |
| `wochenplan.schichten-ok` | App.jsx:12006 | data-anker | &lt;button> ◷ {tt("Schichten anlegen")}{neu.length?` (${neu.length})`:"… | spurBogen&&week.blocks[spurBogen.bi] · disabled={!neu.length&&bg.da.length>0\|\|!bg.wahl.length} |  |
| `wochenplan.duplizieren-zurueck` | App.jsx:12011 | data-anker | &lt;div> &lt;span>{dupZurueck.was==="ueb"?"⇄ "+tt("Änderung übertragen.… | dupZurueck | role |
| `kasten.uebertragen-bogen` | App.jsx:12028 | data-anker | &lt;div> &lt;div className="modal" role="dialog" aria-label={tt("Änderu… | uebBogen&&week.blocks[uebBogen.bi] |  |
| `kasten.uebertragen-${k}` *(dyn.)* | App.jsx:12045 | data-anker | &lt;div> &lt;label className="ueb-gruppe-kopf">&lt;input type="checkbox" d… | uebBogen&&week.blocks[uebBogen.bi] · je Element von gruppen |  |
| `kasten.uebertragen-ok` | App.jsx:12086 | data-anker | &lt;button> ⇄ {tt("Übertragen")}{n&&m?` (${n} → ${m} ${tt(m===1?"Tag":"… | uebBogen&&week.blocks[uebBogen.bi] · disabled={!n\|\|!m} |  |
| `wochenplan.duplizieren-bogen` | App.jsx:12096 | data-anker | &lt;div> &lt;div className="modal" role="dialog" aria-label={tt("Tag du… | dupBogen&&week.blocks[dupBogen.bi] |  |
| `wochenplan.duplizieren-naechste` | App.jsx:12112 | data-anker | &lt;div> &lt;label className="dup-tag-wahl">&lt;input type="checkbox" chec… | dupBogen&&week.blocks[dupBogen.bi] |  |
| `wochenplan.duplizieren-ok` | App.jsx:12147 | data-anker | &lt;button> ⧉ {tt("Duplizieren")}{bg.ziele.length?` (${bg.ziele.length}… | dupBogen&&week.blocks[dupBogen.bi] · disabled={!bg.ziele.length\|\|offen.length>0\|\|keinTeil} |  |
| `plan-konflikte-tuer` | App.jsx:12176 | data-anker | &lt;div> &lt;PlanKonflikte konflikte={planKonflikte.liste} woche={week}… | planKonflikte&&planKonflikte.tag===week.tag |  |
| `plan` | App.jsx:12201 | data-anker | &lt;div> {/* =======================================================… |  |  |
| `kette.fenster` | App.jsx:12228 | data-anker | &lt;div> &lt;div className="modal modal-weit">&lt;div className="modal-b">… | ersatzKette |  |
| `plan.schicht-detail` | App.jsx:12237 | data-anker | &lt;div> &lt;div className="modal modal-weit">&lt;div className="modal-b">… | zDetail |  |
| `plan.schicht-verbunden` | App.jsx:12244 | data-anker | &lt;div> &lt;button type="button" className="linkbtn" aria-expanded={vb… | zDetail · D.sid |  |

### plan › Entfernungs-Matrix (7)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `distanz.korrektur-auf` | DistanzKorrektur.jsx:105 | data-anker | &lt;button> {offen ? "▾" : "▸"} ✎ {tt("Entfernung korrigieren")} |  |  |
| `distanz.suche` | DistanzKorrektur.jsx:111 | data-anker | &lt;input> | offen |  |
| `distanz.strecke` | DistanzKorrektur.jsx:115 | data-anker | &lt;div> &lt;span className="fns dist-korr-s">{z.von} → {z.nach}&lt;/span>… | offen · je Element von zeilen.slice(0, 40) | data-id |
| `distanz.km` | DistanzKorrektur.jsx:122 | data-anker | &lt;input> | offen · je Element von zeilen.slice(0, 40) · bearb && bearb.schluessel === z.schluessel |  |
| `distanz.grund` | DistanzKorrektur.jsx:129 | data-anker | &lt;input> | offen · je Element von zeilen.slice(0, 40) · bearb && bearb.schluessel === z.schluessel | aria-label |
| `distanz.speichern` | DistanzKorrektur.jsx:134 | data-anker | &lt;button> {tt("Speichern")} | offen · je Element von zeilen.slice(0, 40) · bearb && bearb.schluessel === z.schluessel · disabled={laeuft \|\| !String(bearb.grund \|\| "").trim()} |  |
| `distanz.strecke-korrigieren` | DistanzKorrektur.jsx:141 | data-anker | &lt;button> ✎ {tt("Korrigieren")} | offen · je Element von zeilen.slice(0, 40) · !(bearb && bearb.schluessel === z.schluessel) | data-id |

### plan › Planungsassistent (63)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `planung.woche-vorschlagen` | PlanungsPanel.jsx:271 | data-anker | &lt;button> {tt("Woche vorschlagen")} | disabled={!week \|\| typeof ctxFuer !== "function"} |  |
| `planung.panel` | PlanungsPanel.jsx:278 | data-anker | &lt;section> {telefon ? ( /* Wortlaut 474 : au téléphone, une ligne de l… |  | aria-label |
| `planung.tiroir-oeffnen` | PlanungsPanel.jsx:283 | data-anker | &lt;button> &lt;span className="dispo-falte-titel">{tt("Planungsassistent"… | telefon | aria-expanded |
| `planung.tiroir-oeffnen` | PlanungsPanel.jsx:295 | data-anker | &lt;button> {tt("Öffnen")}{zahlZuTun ? &lt;span className="pa2-zahl">{zahl… | !(telefon) | aria-expanded |
| `planung.tiroir-schleier` | PlanungsPanel.jsx:302 | data-anker | &lt;div> | tiroir |  |
| `planung.tiroir` | PlanungsPanel.jsx:303 | data-anker | &lt;div> &lt;div className="pa2-tiroir-kopf"> &lt;b>{tt("Planungsassistent… |  | role, aria-label |
| `planung.tiroir-schliessen` | PlanungsPanel.jsx:307 | data-anker | &lt;button> {tt("Schließen")} |  |  |
| `planung.satz` | PlanungsPanel.jsx:315 | data-anker | &lt;div> &lt;input className="pa2-satz-feld" data-anker="planung.satz-f… | !nurLesen |  |
| `planung.satz-feld` | PlanungsPanel.jsx:316 | data-anker | &lt;input> | !nurLesen | aria-label |
| `planung.satz-lesen` | PlanungsPanel.jsx:321 | data-anker | &lt;button> {tt("Entwurf zeigen")} | !nurLesen · disabled={!satz.trim() \|\| !week} |  |
| `planung.satz-antwort` | PlanungsPanel.jsx:325 | data-anker | &lt;p> {tt("Das ist kein Planungssatz. Er beginnt mit „Plane“, dan… | !nurLesen · satzR && !satzR.erkannt |  |
| `planung.satz-antwort` | PlanungsPanel.jsx:327 | data-anker | &lt;div> &lt;p className="pa2-wer"> {satzR.werte.baustelle \|\| "…"} · {s… | !nurLesen · satzR && satzR.erkannt |  |
| `planung.satz-fehlt` | PlanungsPanel.jsx:334 | data-anker | &lt;p> {tt("Es fehlt noch")}: {satzR.fehlend.map((f) => tt(SATZ_FE… | !nurLesen · satzR && satzR.erkannt · satzR.fehlend.length |  |
| `planung.kasten-anlegen` | PlanungsPanel.jsx:337 | data-anker | &lt;button> {tt("Baustelle anlegen")} | !nurLesen · satzR && satzR.erkannt · !(satzR.fehlend.length) · disabled={!onKastenAnlegen} |  |
| `planung.satz-verwerfen` | PlanungsPanel.jsx:341 | data-anker | &lt;button> {tt("Verwerfen")} | !nurLesen · satzR && satzR.erkannt · !(satzR.fehlend.length) |  |
| `planung.reiter` | PlanungsPanel.jsx:350 | data-anker | &lt;nav> {[["zutun", "Zu tun", zahlZuTun], ["vorschlag", "Vorschlag"… |  |  |
| `planung.reiter-${id}` *(dyn.)* | PlanungsPanel.jsx:355 | data-anker | &lt;button> {tt(label)}{zahl != null ? &lt;span className="pa2-zahl">{zahl… | je Element von [["zutun", "Zu tun", zahlZuTun], ["vorschlag", "Vorschlag", r && r.gemessen ? r… | aria-pressed |
| `planung.zutun` | PlanungsPanel.jsx:362 | data-anker | &lt;div> {!liste.gemessen ? &lt;p className="pa2-stumm">{tt("Der Plan i… | reiter === "zutun" |  |
| `planung.zutun-${p.art}` *(dyn.)* | PlanungsPanel.jsx:377 | data-anker | &lt;div> &lt;span className="pa2-tag">{tagText(p.datum, sprache)}&lt;/span… | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) |  |
| `planung.schicht-vorschlagen` | PlanungsPanel.jsx:386 | data-anker | &lt;button> {tt("Diese Schicht vorschlagen")} | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · p.art === ZU_TUN.OFFEN && kannVorschlagen |  |
| `planung.ersatz-vorschlagen` | PlanungsPanel.jsx:395 | data-anker | &lt;button> {tt("Ersatz vorschlagen")} | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · p.art === ZU_TUN.TUER && !nurLesen && p.funktion · !e · disabled={typeof ctxFuer !== "funct… |  |
| `planung.ersatz` | PlanungsPanel.jsx:399 | data-anker | &lt;p> {tt("Der Ersatz ließ sich nicht berechnen.")} | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · p.art === ZU_TUN.TUER && !nurLesen && p.funktion · !e.gemessen |  |
| `planung.ersatz` | PlanungsPanel.jsx:400 | data-anker | &lt;p> {offenText(e.zeile, tt)} | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · p.art === ZU_TUN.TUER && !nurLesen && p.funktion · !e.zeile.vorschlag |  |
| `planung.ersatz` | PlanungsPanel.jsx:402 | data-anker | &lt;div> &lt;p className="pa2-wer">→ {e.zeile.vorschlag}&lt;/p> &lt;p classNa… | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · p.art === ZU_TUN.TUER && !nurLesen && p.funktion |  |
| `planung.ersatz-kosten` | PlanungsPanel.jsx:405 | data-anker | &lt;p> {e.kosten.minuten == null ? tt("Schichtdauer nicht lesbar."… | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · p.art === ZU_TUN.TUER && !nurLesen && p.funktion |  |
| `planung.ersetzen` | PlanungsPanel.jsx:411 | data-anker | &lt;button> {tt("Ersetzen")} | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · p.art === ZU_TUN.TUER && !nurLesen && p.funktion · disabled={!onUebernehmen} |  |
| `planung.zutun-filter` | PlanungsPanel.jsx:426 | data-anker | &lt;div> {[[ZU_TUN_FILTER.ALLE, "Alle", g.anzahl], [ZU_TUN_FILTER.KO… | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) | role, aria-label |
| `planung.zutun-tag` | PlanungsPanel.jsx:438 | data-anker | &lt;section> &lt;button type="button" className="pa2-tag-kopf" aria-expande… | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · je Element von g.tage |  |
| `planung.zutun-${ZU_TUN.OFFEN}` *(dyn.)* | PlanungsPanel.jsx:451 | data-anker | &lt;div> &lt;span className="pa2-was"> &lt;b>{z.baustelle \|\| tt("ohne Tite… | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · je Element von g.tage · !zu · je Element von t.zeilen · !(z.art === "einzeln") |  |
| `planung.schicht-vorschlagen` | PlanungsPanel.jsx:459 | data-anker | &lt;button> {tt("Diese Schicht vorschlagen")} | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · je Element von g.tage · !zu · je Element von t.zeilen · !(z.art === "einzeln") · kannVorsch… |  |
| `planung.baustelle-vorschlagen` | PlanungsPanel.jsx:461 | data-anker | &lt;button> {tt("Woche vorschlagen für")} {z.baustelle \|\| tt("ohne Tite… | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · je Element von g.tage · !zu · je Element von t.zeilen · !(z.art === "einzeln") · kannVorsch… |  |
| `planung.kasten-oeffnen` | PlanungsPanel.jsx:467 | data-anker | &lt;button> {tt("Öffnen")} | reiter === "zutun" · !(!liste.gemessen) · !(!liste.punkte.length) · je Element von g.tage · !zu · je Element von t.zeilen · !(z.art === "einzeln") · onKastenOe… |  |
| `planung.frei-geworden` | PlanungsPanel.jsx:482 | data-anker | &lt;section> &lt;b>{tt("Frei geworden durch eine stornierte Schicht")}&lt;/b> … | reiter === "zutun" · freiPersonen.length |  |
| `planung.frei-einplanen` | PlanungsPanel.jsx:490 | data-anker | &lt;button> → {v.baustelle \|\| tt("ohne Titel")} · {v.funktion} | reiter === "zutun" · freiPersonen.length · je Element von freiPersonen · f.vorschlaege.length · je Element von f.vorschlaege · disabled={nurLesen \|\| !onUeberne… |  |
| `planung.vorschlag` | PlanungsPanel.jsx:505 | data-anker | &lt;div> {/* §4.1 — « Tag vorschlagen » : le même brouillon, sur un … | reiter === "vorschlag" |  |
| `planung.tag-vorschlagen` | PlanungsPanel.jsx:509 | data-anker | &lt;div> &lt;span className="pa2-alt-t">{tt("Tag vorschlagen")}:&lt;/span>… | reiter === "vorschlag" · kannVorschlagen | role, aria-label |
| `planung.vorschlag-umfang` | PlanungsPanel.jsx:519 | data-anker | &lt;p> {tt("Vorschlag für")}: {umfangText(umfang)} | reiter === "vorschlag" · r && umfang |  |
| `planung.vorschlag-kopf` | PlanungsPanel.jsx:524 | data-anker | &lt;p> {r.zahl.vorgeschlagen} / {r.zahl.offen} {tt("offene Posten … | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) |  |
| `planung.vorschlag-zeile` | PlanungsPanel.jsx:531 | data-anker | &lt;article> &lt;div className="pa2-karte-kopf"> &lt;span className="pa2-tag">… | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen |  |
| `planung.vorschlag-name` | PlanungsPanel.jsx:540 | data-anker | &lt;p> {s && s.name ? `✓ ${s.name}` : `→ ${z.vorschlag}`} | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen · z.vorschlag |  |
| `planung.vorschlag-gruende` | PlanungsPanel.jsx:543 | data-anker | &lt;p> {vorschlagGruende(z.fakten, tt).map((g) => g.text).join(" ·… | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen · z.vorschlag |  |
| `planung.uebernehmen` | PlanungsPanel.jsx:548 | data-anker | &lt;button> {tt("Übernehmen")} | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen · z.vorschlag · !nurLesen && !(s && s.name) && !(s && s.abgeleh… |  |
| `planung.ablehnen` | PlanungsPanel.jsx:550 | data-anker | &lt;button> {tt("Nicht so")} | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen · z.vorschlag · !nurLesen && !(s && s.name) && !(s && s.abgeleh… |  |
| `planung.zuruecknehmen` | PlanungsPanel.jsx:556 | data-anker | &lt;button> {tt("Zurücknehmen")} | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen · z.vorschlag · !nurLesen && s && s.name |  |
| `planung.alternativen` | PlanungsPanel.jsx:561 | data-anker | &lt;div> &lt;span className="pa2-alt-t">{tt("Oder")}:&lt;/span> {z.alterna… | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen · z.vorschlag · !nurLesen && !(s && s.name) && z.alternativen.l… |  |
| `planung.vorschlag-leer` | PlanungsPanel.jsx:572 | data-anker | &lt;p> {offenText(z, tt)} | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · je Element von r.zeilen · !(z.vorschlag) |  |
| `planung.alle-uebernehmen` | PlanungsPanel.jsx:586 | data-anker | &lt;button> {tt("Alle übernehmen")} ({offeneZeilen.length}) | reiter === "vorschlag" · !(!r) · !(!r.gemessen) · !(!r.zeilen.length) · !nurLesen && offeneZeilen.length > 1 |  |
| `planung.einstellungen` | PlanungsPanel.jsx:600 | data-anker | &lt;div> {/* Lot G — les données qui manquent deviennent une tâche. … | reiter === "einstellungen" |  |
| `planung.adressen` | PlanungsPanel.jsx:604 | data-anker | &lt;section> &lt;div className="pa2-block-kopf"> &lt;h4 className="pa2-block-t… | reiter === "einstellungen" |  |
| `planung.adressen-erfassen` | PlanungsPanel.jsx:608 | data-anker | &lt;button> {tt("Adressen erfassen")} | reiter === "einstellungen" · !nurLesen && onAdressenErfassen && zahlAdressen |  |
| `planung.adressen-baustellen` | PlanungsPanel.jsx:614 | data-anker | &lt;ul> {adressen.baustellen.map((b) => &lt;li key={b.bi}>&lt;b>{b.titel … | reiter === "einstellungen" · !(!adressen.gemessen) · adressen.baustellen.length |  |
| `planung.adressen-personen` | PlanungsPanel.jsx:621 | data-anker | &lt;details> &lt;summary>{adressen.zahl.personen} / {adressen.zahl.personen… | reiter === "einstellungen" · !(!adressen.gemessen) · !(!adressen.personenGelesen) · adressen.personen.length |  |
| `planung.reihenfolge` | PlanungsPanel.jsx:632 | data-anker | &lt;section> &lt;div className="pa2-block-kopf">&lt;h4 className="pa2-block-t"… | reiter === "einstellungen" |  |
| `planung.matrix` | PlanungsPanel.jsx:649 | data-anker | &lt;section> &lt;div className="pa2-block-kopf">&lt;h4 className="pa2-block-t"… | reiter === "einstellungen" |  |
| `planung.matrix-paare` | PlanungsPanel.jsx:652 | data-anker | &lt;p> {dist.paare.berechnet} / {dist.paare.gesamt} {tt("Strecken … | reiter === "einstellungen" · !(!dist.gemessen) |  |
| `planung.matrix-ursachen` | PlanungsPanel.jsx:658 | data-anker | &lt;ul> {dist.ursachen.baustellenOhneAdresse ? &lt;li>{dist.ursachen.b… | reiter === "einstellungen" · !(!dist.gemessen) · dist.ursachen.baustellenOhneAdresse \|\| dist.ursachen.mitarbeiterOhneStart |  |
| `planung.matrix-quellen` | PlanungsPanel.jsx:664 | data-anker | &lt;p> {tt("Quelle")}: {dist.quellen.map((q) => `${q.anzahl}× ${tt… | reiter === "einstellungen" · !(!dist.gemessen) · dist.quellen.length |  |
| `planung.verantwortung` | PlanungsPanel.jsx:672 | data-anker | &lt;section> &lt;div className="pa2-block-kopf"> &lt;h4 className="pa2-block-t… | reiter === "einstellungen" |  |
| `planung.verantwortung-lesen` | PlanungsPanel.jsx:675 | data-anker | &lt;button> {tt("Prüfen")} | reiter === "einstellungen" · !rep · disabled={!ein \|\| typeof ein.reparaturen !== "function"} |  |
| `planung.verantwortung-zeile` | PlanungsPanel.jsx:684 | data-anker | &lt;div> &lt;span className="pa2-was">&lt;b>{tt(g.wer)}&lt;/b> · {g.posten.ma… | reiter === "einstellungen" · !(!ein \|\| typeof ein.reparaturen !== "function") · !(!rep) · !(!rep.gruppen.length) · je Element von rep.gruppen |  |
| `planung.verantwortung-oeffnen` | PlanungsPanel.jsx:688 | data-anker | &lt;button> {tt(g.geste)} | reiter === "einstellungen" · !(!ein \|\| typeof ein.reparaturen !== "function") · !(!rep) · !(!rep.gruppen.length) · je Element von rep.gruppen · g.ansicht && g.… |  |
| `planung.verantwortung-schicken` | PlanungsPanel.jsx:692 | data-anker | &lt;button> {tt("Schick das an")}: {tt(g.wer)} | reiter === "einstellungen" · !(!ein \|\| typeof ein.reparaturen !== "function") · !(!rep) · !(!rep.gruppen.length) · je Element von rep.gruppen · g.relais && ein… |  |
| `planung.verantwortung-antwort` | PlanungsPanel.jsx:697 | data-anker | &lt;span> {relaisStand[g.wer].text} | reiter === "einstellungen" · !(!ein \|\| typeof ein.reparaturen !== "function") · !(!rep) · !(!rep.gruppen.length) · je Element von rep.gruppen · relaisStand[g.w… |  |

### plan › Planungsassistent (Plan senden) (1)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `plan-senden-recht-fehlt` | PlanSendenKnopf.jsx:53 | data-testid | &lt;div> &lt;b>📨 {tt("Plan senden")}&lt;/b> &lt;span className="wchip amber"… | !darf && schreibtPlan && week && lage.alle.length |  |

### plan › Planungsassistent (Vergleich) (13)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `planung.vergleich` | PlanungsVergleich.jsx:44 | data-anker | &lt;div> {/* ---- ① deux variantes ---- */} &lt;section className="pa2-… |  |  |
| `planung.varianten` | PlanungsVergleich.jsx:46 | data-anker | &lt;section> &lt;div className="pa2-block-kopf"> &lt;h4 className="pa2-block-t… |  |  |
| `planung.varianten-vergleichen` | PlanungsVergleich.jsx:49 | data-anker | &lt;button> {tt("Varianten vergleichen")} | disabled={!lesbar} |  |
| `planung.variante` | PlanungsVergleich.jsx:59 | data-anker | &lt;article> &lt;b className="pa2-ort">{tt(STRATEGIE_LABEL[x.strategie] \|\| … | !(!v) · !(!v.gemessen) · je Element von v.varianten |  |
| `planung.varianten-gleich` | PlanungsVergleich.jsx:72 | data-anker | &lt;p> {tt("Beide Varianten schlagen dieselben Personen vor: die R… | !(!v) · !(!v.gemessen) · !v.unterschiede.length |  |
| `planung.varianten-unterschiede` | PlanungsVergleich.jsx:74 | data-anker | &lt;ul> {v.unterschiede.map((u) => ( &lt;li key={`${u.bi}\|${u.pi}\|${u.… | !(!v) · !(!v.gemessen) · !(!v.unterschiede.length) |  |
| `planung.fairness` | PlanungsVergleich.jsx:87 | data-anker | &lt;section> &lt;h4 className="pa2-block-t">{tt("Stunden dieser Woche je Pe… |  |  |
| `planung.fairness-zeile` | PlanungsVergleich.jsx:97 | data-anker | &lt;li> &lt;span className="pa2-balken-n">{p.name}&lt;/span> &lt;span classN… | !(!f \|\| !f.gemessen) · !(!f.personen.length) · je Element von f.personen.slice().sort((a, b) => b.nachher - a.nachher \|\| a.name.localeCompare… |  |
| `planung.was-waere-wenn` | PlanungsVergleich.jsx:118 | data-anker | &lt;section> &lt;h4 className="pa2-block-t">{tt("Was wäre, wenn jemand ausf… |  |  |
| `planung.wenn-person` | PlanungsVergleich.jsx:122 | data-anker | &lt;JosanWahl> &lt;option value="">{tt("Person wählen")}&lt;/option> {f.personen… | f && f.gemessen && f.personen.length | aria-label |
| `planung.wenn-rechnen` | PlanungsVergleich.jsx:127 | data-anker | &lt;button> {tt("Durchrechnen")} | f && f.gemessen && f.personen.length · disabled={!lesbar \|\| !ohne} |  |
| `planung.wenn-kopf` | PlanungsVergleich.jsx:134 | data-anker | &lt;p> {w.ohne}: {w.posten} {tt("Posten")} · {w.zahl.uebernommen} … | w && w.gemessen |  |
| `planung.wenn-zeile` | PlanungsVergleich.jsx:140 | data-anker | &lt;li> &lt;span className="pa2-tag">{tagText(z.datum)}&lt;/span>{" "} &lt;b… | w && w.gemessen · je Element von w.zeilen |  |

### plan › Wochenboard (WochenboardGrid) (27)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `wochenplan.karte` | App.jsx:6686 | data-anker | &lt;div> &lt;div className="wm-k1"> {c.spur&&&lt;span className={"wm-spur … |  | data-stand, role |
| `wochenplan.luecken` | App.jsx:6699 | data-anker | &lt;span> {c.luecken.length}&lt;small>{tt("fehlt")}&lt;/small> | c.luecken.length>0 | aria-label |
| `wochenplan.duplizieren` | App.jsx:6703 | data-anker | &lt;button> ⧉ | onDuplizieren | aria-label |
| `wochenplan.zwilling-tag` | App.jsx:6708 | data-anker | &lt;button> ⟳ | onZwilling | aria-label |
| `wochenplan.bis-folgetag` | App.jsx:6716 | data-anker | &lt;span> {tt("bis")} {tt(DAYS_S[c.nacht.tag])} {c.nacht.bis} | c.nacht&&c.nacht.tag!=null |  |
| `wochenplan.besetzung` | App.jsx:6721 | data-anker | &lt;div> {c.team.map((t,i)=>( &lt;div key={i} className={"wm-crow"+(t.n… | c.team.length>0 |  |
| `wochenplan.fuss` | App.jsx:6730 | data-anker | &lt;div> &lt;span className="wm-ticks">&lt;span className={"wm-tick"+(c.ln… |  |  |
| `wochenplan.dichte` | App.jsx:6746 | data-anker | &lt;span> {[["uebersicht","Übersicht"],["normal","Normal"],["detail",… |  | role, aria-label |
| `wochenplan.ansicht` | App.jsx:6749 | data-anker | &lt;span> {[["tag","Tag"],["woche","Woche"]].map(([k,l])=>(&lt;button ke… |  | role, aria-label |
| `wochenplan.unvollstaendig` | App.jsx:6750 | data-anker | &lt;span> &lt;button type="button" className={"wm-luecken-zahl"+(nurLuec… | unvollstaendig>0 |  |
| `wochenplan.navigation` | App.jsx:6758 | data-anker | &lt;span> &lt;details className="wm-inhalt" data-anker="wochenplan.inhal… |  |  |
| `wochenplan.inhalt` | App.jsx:6759 | data-anker | &lt;details> &lt;summary title={tt("Zu einer Baustelle springen")}>{tt("Bau… |  |  |
| `wochenplan.oben` | App.jsx:6765 | data-anker | &lt;button> ↑ {tt("Anfang")} |  |  |
| `wochenplan.unten` | App.jsx:6766 | data-anker | &lt;button> ↓ {tt("Ende")} |  |  |
| `wochenplan.tage` | App.jsx:6771 | data-anker | &lt;div> {days.map(({d,dt})=>{const n=zeilen.filter(z=>z.karten[d]).… |  | role, aria-label |
| `wochenplan.raster` | App.jsx:6778 | data-anker | &lt;div> {/* Wortlaut 411 : « la colonne baustelle n a pas sa place … |  |  |
| `wochenplan.zeile` | App.jsx:6790 | data-anker | &lt;div> &lt;b className="wm-zl-name">{L.titel\|\|tt("(ohne Namen)")}&lt;/b>… | je Element von linien | role |
| `wochenplan.schichten` | App.jsx:6807 | data-anker | &lt;button> ＋ {tt("Schicht")} | je Element von linien · onSpuren |  |
| `wochenplan.zeile-hoch` | App.jsx:6819 | data-anker | &lt;button> ↑ | je Element von linien · onVerschieben&&!filterAn · disabled={linien[0]===L} | aria-label |
| `wochenplan.zeile-runter` | App.jsx:6822 | data-anker | &lt;button> ↓ | je Element von linien · onVerschieben&&!filterAn · disabled={linien[linien.length-1]===L} | aria-label |
| `wochenplan.soll` | App.jsx:6825 | data-anker | &lt;button> {tt("Soll")} | je Element von linien · onSoll |  |
| `wochenplan.zwilling-aktiv` | App.jsx:6835 | data-anker | &lt;span> ⟳ {tt("Zwilling aktiv")}{zwillingLage.zahl?` · ${zwillingLa… | je Element von linien · onZwilling · zwillingLage&&zwillingLage.kaesten.includes(L.kopf.bi) |  |
| `wochenplan.zwilling-fertig` | App.jsx:6838 | data-anker | &lt;button> ✓ {tt("Zwilling fertig")} | je Element von linien · onZwilling · zwillingLage&&zwillingLage.kaesten.includes(L.kopf.bi) |  |
| `wochenplan.zwilling` | App.jsx:6842 | data-anker | &lt;button> ⟳ {tt("Zwilling")} | je Element von linien · onZwilling · !(zwillingLage&&zwillingLage.kaesten.includes(L.kopf.bi)) |  |
| `wochenplan.zeile-loeschen` | App.jsx:6848 | data-anker | &lt;button> 🗑 {tt("Zeile")} | je Element von linien · onLoeschen |  |
| `wochenplan.baustelle-loeschen` | App.jsx:6851 | data-anker | &lt;button> 🗑 {tt("Baustelle")} | je Element von linien · onLoeschen |  |
| `wochenplan.mehr` | App.jsx:6853 | data-anker | &lt;button> ⋯ | je Element von linien | aria-haspopup, aria-expanded, aria-label |

### plan › nachweis-panel › Kasten-Auftrag (20)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `kasten-auftrag.erkl.${feld}` *(dyn.)* | KastenAuftrag.jsx:54 | data-anker | &lt;span> ⓘ&lt;span className="kauf-sr">&lt;span>{tt("Wozu")}: {tt(e.wozu)}… |  | aria-label |
| `${anker}` *(dyn.)* | KastenAuftrag.jsx:62 | data-anker | &lt;div> &lt;div className="kauf-lbl">&lt;span>{label}&lt;/span>{erkl ? &lt;Erkl… |  |  |
| `kasten-auftrag.kunde` | KastenAuftrag.jsx:131 | prop:anker → &lt;Feld> | &lt;Feld> {kundeWaehlbar ? ( &lt;> &lt;div className="bei-seg" role="group"… |  |  |
| `kasten-auftrag.kunde.${k.typ}` *(dyn.)* | KastenAuftrag.jsx:136 | data-anker | &lt;button> {k.typ} | kundeWaehlbar · je Element von KUNDE_WAHL | aria-pressed |
| `kasten-auftrag.kunde.sonstiges` | KastenAuftrag.jsx:142 | data-anker | &lt;button> {tt("Sonstiges")} | kundeWaehlbar | aria-pressed |
| `kasten-auftrag.kunde.name` | KastenAuftrag.jsx:158 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | kundeWaehlbar · kundeWahl === SONSTIGES | aria-label |
| `kasten-auftrag.anr` | KastenAuftrag.jsx:166 | prop:anker → &lt;Feld> | &lt;Feld> {!lesen && typeof onAnrAendern === "function" ? &lt;Geduldiges… |  |  |
| `kasten-auftrag.anr.f` | KastenAuftrag.jsx:169 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | !lesen && typeof onAnrAendern === "function" | aria-label |
| `kasten-auftrag.vorlage` | KastenAuftrag.jsx:180 | prop:anker → &lt;Feld> | &lt;Feld> &lt;div className="bei-seg" role="group" aria-label={tt("Vorla… |  |  |
| `kasten-auftrag.vorlage.${x}` *(dyn.)* | KastenAuftrag.jsx:183 | data-anker | &lt;button> {x} | je Element von VORLAGEN · disabled={lesen \|\| !!v.abgeleitet.typ} | aria-pressed |
| `kasten-auftrag.vorlage-quelle` | KastenAuftrag.jsx:193 | data-anker | &lt;span> {v.abgeleitet.typ} · {v.abgeleitet.quelle === "name" ? tt("… | v.abgeleitet.typ | data-quelle |
| `kasten-auftrag.vorlage-vonhand` | KastenAuftrag.jsx:200 | data-anker | &lt;span> {tt("Von Hand gewählt, doch der Kundenname entscheidet")}: … | v.abgeleitet.typ && v.vonHand && v.vonHand !== v.abgeleitet.typ |  |
| `kasten-auftrag.auftragnehmer` | KastenAuftrag.jsx:203 | data-anker | &lt;span> {tt("Auftragnehmer")}: {v.vorlage ? AUFTRAGNEHMER[v.vorlage… |  |  |
| `kasten-auftrag.kopf.${f}` *(dyn.)* | KastenAuftrag.jsx:209 | prop:anker → &lt;Feld> | &lt;Feld> {lesen ? &lt;span className={(n.kopf \|\| {})[f] ? "kauf-plan" :… | je Element von felder |  |
| `kasten-auftrag.kopf.${f}` *(dyn.)* | KastenAuftrag.jsx:214 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | je Element von felder · !(lesen) | aria-label |
| `kasten-auftrag.fehler` | KastenAuftrag.jsx:219 | data-anker | &lt;div> {fehler} | fehler | role |
| `kasten-auftrag` | KastenAuftrag.jsx:224 | data-anker | &lt;div> {koerper} | eingebettet |  |
| `kasten-auftrag` | KastenAuftrag.jsx:227 | data-anker | &lt;details> &lt;summary className="bei-kopf kauf-kopf"> &lt;span className="b… |  |  |
| `kasten-auftrag.vorlage-stand` | KastenAuftrag.jsx:230 | data-anker | &lt;span> {v.vorlage ? v.vorlage : tt("Vorlage fehlt")} |  |  |
| `kasten-auftrag.nummern-stand` | KastenAuftrag.jsx:233 | data-anker | &lt;span> {tt("Nummern")} {gefuellt}/{felder.length} |  |  |

### plan › schicht-detail (47)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `schicht-detail` | SchichtDetail.jsx:264 | data-anker | &lt;section> &lt;header className="sd-kopf" data-anker="schicht-detail.kopf… |  | aria-label |
| `schicht-detail.kopf` | SchichtDetail.jsx:265 | data-anker | &lt;header> &lt;div className="sd-kopf-t"> &lt;h3>{tt("Schicht-Detail")}&lt;/h3>… |  |  |
| `schicht-detail.phasec` | SchichtDetail.jsx:293 | data-anker | &lt;div> &lt;button type="button" className="sd-mehr" disabled={!bauste… |  |  |
| `schicht-detail.phasec.checkliste` | SchichtDetail.jsx:295 | data-anker | &lt;button> {tt("Checkliste")} | disabled={!baustelleKey} |  |
| `schicht-detail.phasec.kontrolle` | SchichtDetail.jsx:303 | data-anker | &lt;button> {tt("Kontrolle vorbereiten")} | disabled={!baustelleKey} |  |
| `schicht-detail.phasec.fehler` | SchichtDetail.jsx:309 | data-anker | &lt;div> {phaseCFehler} | phaseCFehler | role |
| `schicht-detail.kopf.schliessen` | SchichtDetail.jsx:315 | data-anker | &lt;button> ✕ |  | aria-label |
| `schicht-detail.badges` | SchichtDetail.jsx:320 | data-anker | &lt;div> {badges.map((b) => ( &lt;span key={b.id} className={"wchip " +… | badges.length > 0 |  |
| `schicht-detail.fehler` | SchichtDetail.jsx:330 | data-anker | &lt;div> {fehler} | fehler | role |
| `schicht-detail.kontakte` | SchichtDetail.jsx:339 | data-anker | &lt;div> &lt;h4 className="sd-sek-h">{tt("Kontakte")}{kontakte.length ?… |  |  |
| `schicht-detail.kontakte.plan-ap` | SchichtDetail.jsx:342 | data-anker | &lt;div> &lt;span className="wchip slate">{tt("Ansprechpartner")}&lt;/span… | String(planAp \|\| "").trim() |  |
| `schicht-detail.kontakte.leer` | SchichtDetail.jsx:349 | data-anker | &lt;div> {tt("Noch kein Kontakt hinterlegt — weder die Dispo-Mappe n… | kontakte.length === 0 && !String(planAp \|\| "").trim() |  |
| `schicht-detail.kontakte.zeile` | SchichtDetail.jsx:354 | data-anker | &lt;div> &lt;span className="wchip slate">{tt(KONTAKT_LABEL[k.art] \|\| k… | je Element von kontakte |  |
| `schicht-detail.kontakte.entfernen` | SchichtDetail.jsx:364 | data-anker | &lt;button> {tt("Entfernen")} | je Element von kontakte · !lesen |  |
| `schicht-detail.kontakte.neu` | SchichtDetail.jsx:372 | data-anker | &lt;div> &lt;JosanWahl className="inp sd-kat" aria-label={tt("Art")} va… | !lesen |  |
| `schicht-detail.kontakte.hinzufuegen` | SchichtDetail.jsx:384 | data-anker | &lt;button> {tt("Hinzufügen")} | !lesen · disabled={!String(neuerKontakt.name).trim() && !String(neuerKontakt.tel).trim()} |  |
| `schicht-detail.hinweise` | SchichtDetail.jsx:399 | data-anker | &lt;div> &lt;h4 className="sd-sek-h">{tt("Hinweise")}{hinweise.length ?… |  |  |
| `schicht-detail.hinweise.leer` | SchichtDetail.jsx:402 | data-anker | &lt;div> {tt("Keine Hinweise — was hier fehlt, stand auch nicht in d… | hinweise.length === 0 |  |
| `schicht-detail.hinweise.zeile` | SchichtDetail.jsx:408 | data-anker | &lt;div> &lt;span className={"wchip " + (h.kritisch ? "red" : "slate")}… | je Element von hinweise | data-hinweis |
| `schicht-detail.hinweise.bestaetigen` | SchichtDetail.jsx:424 | data-anker | &lt;button> {tt("Vorschlag bestätigen")} | je Element von hinweise · !lesen && h.klassifizierung === KLASSIFIZIERUNG.VORGESCHLAGEN |  |
| `schicht-detail.hinweise.kopieren` | SchichtDetail.jsx:431 | data-anker | &lt;button> {tt("Hinweis kopieren")} | je Element von hinweise · !lesen |  |
| `schicht-detail.hinweise.entfernen` | SchichtDetail.jsx:433 | data-anker | &lt;button> {tt("Entfernen")} | je Element von hinweise · !lesen |  |
| `schicht-detail.hinweise.kopie` | SchichtDetail.jsx:440 | data-anker | &lt;div> &lt;div className="hint">{tt("Auf welche Tage? Bitte auswählen… | je Element von hinweise · kopie && kopie.hinweisId === h.id |  |
| `schicht-detail.hinweise.kopie.tag` | SchichtDetail.jsx:446 | data-anker | &lt;button> {tt(name)} | je Element von hinweise · kopie && kopie.hinweisId === h.id · je Element von TAGE · !(d === Number(tag)) | aria-pressed, data-tag |
| `schicht-detail.hinweise.kopie.bestaetigen` | SchichtDetail.jsx:451 | data-anker | &lt;button> {tt("Kopieren")} | je Element von hinweise · kopie && kopie.hinweisId === h.id · disabled={kopie.auswahl.length === 0} |  |
| `schicht-detail.hinweise.kopie.abbrechen` | SchichtDetail.jsx:454 | data-anker | &lt;button> {tt("Abbrechen")} | je Element von hinweise · kopie && kopie.hinweisId === h.id |  |
| `schicht-detail.hinweise.neu` | SchichtDetail.jsx:463 | data-anker | &lt;div> &lt;input className="inp" value={neuerHinweis.text} aria-label… | !lesen |  |
| `schicht-detail.hinweise.neu.kritisch` | SchichtDetail.jsx:478 | data-anker | &lt;button> {tt("Kritisch")} | !lesen | aria-pressed |
| `schicht-detail.hinweise.hinzufuegen` | SchichtDetail.jsx:482 | data-anker | &lt;button> {tt("Hinzufügen")} | !lesen · disabled={!String(neuerHinweis.text).trim()} |  |
| `schicht-detail.eigentum` | SchichtDetail.jsx:515 | data-anker | &lt;div> &lt;h4 className="sd-sek-h">{tt("Eigentum der Maßnahme")}&lt;/h4>… |  |  |
| `schicht-detail.eigentum.stand` | SchichtDetail.jsx:517 | data-anker | &lt;div> &lt;span className={"wchip " + (wert === EIGENTUM_WERT.UNBEKAN… |  | data-wert |
| `schicht-detail.eigentum.folge` | SchichtDetail.jsx:531 | data-anker | &lt;div> &lt;span className="sd-wert sd-eigentum-f">{tt("Personal, Mate… | wert !== EIGENTUM_WERT.UNBEKANNT |  |
| `schicht-detail.einweisung` | SchichtDetail.jsx:541 | data-anker | &lt;div> &lt;h4 className="sd-sek-h">{tt("Einweisung")}&lt;/h4> &lt;div class… |  |  |
| `schicht-detail.einweisung.pflicht` | SchichtDetail.jsx:544 | data-anker | &lt;div> &lt;span className="sd-wert">{tt("Einweisung ist Pflicht")}&lt;/s… |  |  |
| `schicht-detail.einweisung.pflicht.umschalten` | SchichtDetail.jsx:552 | data-anker | &lt;button> {tt("Umschalten")} | !lesen | aria-pressed |
| `schicht-detail.einweisung.status` | SchichtDetail.jsx:558 | data-anker | &lt;div> &lt;span className={"wchip " + (einweisung && einweisung.statu… |  |  |
| `schicht-detail.einweisung.neu` | SchichtDetail.jsx:566 | data-anker | &lt;div> {EINWEISUNG_STATUS_FOLGE.map((st) => ( &lt;button key={st} cla… | !lesen |  |
| `schicht-detail.einweisung.wahl.${st}` *(dyn.)* | SchichtDetail.jsx:570 | data-anker | &lt;button> {tt(EINWEISUNG_LABEL[st])} | !lesen · je Element von EINWEISUNG_STATUS_FOLGE | aria-pressed |
| `schicht-detail.arbeit` | SchichtDetail.jsx:580 | data-anker | &lt;div> &lt;h4 className="sd-sek-h">{tt("Art der Arbeit")}&lt;/h4> {[["ar… |  |  |
| `schicht-detail.arbeit.feld` | SchichtDetail.jsx:583 | data-anker | &lt;div> &lt;span className="sd-wert sd-eigentum-f">{tt(label)}&lt;/span> … | je Element von [["artDerArbeit", "Art der Arbeit"], ["sipla", "SiPla"], ["unterlagen", "Unterl… | data-feld |
| `schicht-detail.arbeit.feld` | SchichtDetail.jsx:601 | data-anker | &lt;div> &lt;span className="sd-wert sd-eigentum-f">{tt("Betra")}&lt;/span… |  | data-feld |
| `schicht-detail.bemerkungen` | SchichtDetail.jsx:612 | data-anker | &lt;div> &lt;h4 className="sd-sek-h">{tt("Bemerkungen")}{bemerkungen.le… |  |  |
| `schicht-detail.bemerkungen.leer` | SchichtDetail.jsx:615 | data-anker | &lt;div> {tt("Keine Bemerkung für diesen Tag.")} | bemerkungen.length === 0 |  |
| `schicht-detail.bemerkungen.zeile` | SchichtDetail.jsx:621 | data-anker | &lt;div> &lt;span className="sd-wert sd-bemerkung-t">{b.text}&lt;/span> &lt;s… | je Element von bemerkungen |  |
| `schicht-detail.bemerkungen.neu` | SchichtDetail.jsx:630 | data-anker | &lt;div> &lt;input className="inp" value={neueBemerkung} aria-label={tt… | !lesen |  |
| `schicht-detail.bemerkungen.hinzufuegen` | SchichtDetail.jsx:633 | data-anker | &lt;button> {tt("Hinzufügen")} | !lesen · disabled={!String(neueBemerkung).trim()} |  |
| `sd-nachweis` | SchichtDetail.jsx:666 | data-anker | &lt;div> &lt;h4 className="sd-sek-h">{tt("Nachweis dieser Schicht")}&lt;/h… | personen !== null |  |

### plan › schicht-detail › nachweis-panel (42)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `nw-erkl-${feld}` *(dyn.)* | NachweisPanel.jsx:89 | data-anker | &lt;span> ⓘ&lt;span className="kauf-sr">&lt;span className="nw-erkl-wozu">{… |  | aria-label |
| `${anker}` *(dyn.)* | NachweisPanel.jsx:110 | data-anker | &lt;details> &lt;summary className="card-kopf nw-sek-kopf"> &lt;span className… |  |  |
| `nw` | NachweisPanel.jsx:304 | data-anker | &lt;section> {fehler && &lt;div className="field-fehler nw-fehler" role="al… |  | aria-label |
| `nw-fehler` | NachweisPanel.jsx:305 | data-anker | &lt;div> {fehler} | fehler | role |
| `nw-kasten` | NachweisPanel.jsx:314 | prop:anker → &lt;Sektion> | &lt;Sektion> &lt;KastenAuftrag nachweis={nachweis} nurLesen={lesen} eingebe… |  |  |
| `nw-vorlage-quelle` | NachweisPanel.jsx:324 | data-anker | &lt;span> |  | data-quelle |
| `nw-material` | NachweisPanel.jsx:333 | prop:anker → &lt;Sektion> | &lt;Sektion> {material.length === 0 && ( &lt;div className="empty" data-ank… |  |  |
| `nw-material-leer` | NachweisPanel.jsx:335 | data-anker | &lt;div> {tt("Im Baustellenkasten ist für diese Baustelle kein Mater… | material.length === 0 |  |
| `nw-material-tbl` | NachweisPanel.jsx:344 | data-anker | &lt;table> &lt;thead> &lt;tr> &lt;th>{tt("Material")}&lt;/th> &lt;th className="num">… | material.length > 0 |  |
| `nw-material-z${i}` *(dyn.)* | NachweisPanel.jsx:369 | data-anker | &lt;tr> &lt;td> &lt;span className="nw-art">{art ? art.kuerzel : (m.name … | material.length > 0 · je Element von material | data-quelle |
| `nw-material-offen${i}` *(dyn.)* | NachweisPanel.jsx:382 | data-anker | &lt;span> {tt(art.offen)} | material.length > 0 · je Element von material · art && art.offen |  |
| `nw-material-ohne${i}` *(dyn.)* | NachweisPanel.jsx:400 | data-anker | &lt;span> {tt("ohne Status")} ✎ | material.length > 0 · je Element von material · gesetzt === OHNE_STATUS |  |
| `nw-material-status${i}-oeffnen` *(dyn.)* | NachweisPanel.jsx:410 | data-anker | &lt;button> {offenKey === zKey ? tt("Statuswahl schließen") : tt("Statu… | material.length > 0 · je Element von material · !lesen && datum | aria-expanded |
| `nw-material-status${i}` *(dyn.)* | NachweisPanel.jsx:417 | data-anker | &lt;div> {/* Les quatre des manuels D'ABORD, puis ceux que la maison… | material.length > 0 · je Element von material · !lesen && datum && offenKey === zKey |  |
| `nw-material-status${i}-${x.replace(/\s+/g, "_")}` *(dyn.)* | NachweisPanel.jsx:429 | data-anker | &lt;button> {x} | material.length > 0 · je Element von material · !lesen && datum && offenKey === zKey · je Element von [...new Set([ ...MATERIAL_STATI, ...HAUS_STATI, ...materi… | aria-pressed |
| `nw-material-status${i}-ohne` *(dyn.)* | NachweisPanel.jsx:441 | data-anker | &lt;button> {tt("ohne Status")} | material.length > 0 · je Element von material · !lesen && datum && offenKey === zKey | aria-pressed |
| `nw-material-status${i}-eigen` *(dyn.)* | NachweisPanel.jsx:449 | data-anker | &lt;input> | material.length > 0 · je Element von material · !lesen && datum && offenKey === zKey |  |
| `nw-material-status${i}-eigen-setzen` *(dyn.)* | NachweisPanel.jsx:459 | data-anker | &lt;button> {tt("Hinzufügen")} | material.length > 0 · je Element von material · !lesen && datum && offenKey === zKey · disabled={!eigenerStatus.trim()} |  |
| `nw-material-weg${i}` *(dyn.)* | NachweisPanel.jsx:471 | data-anker | &lt;button> ✕ | material.length > 0 · je Element von material · !lesen · !ausPlan |  |
| `nw-team` | NachweisPanel.jsx:490 | prop:anker → &lt;Sektion> | &lt;Sektion> &lt;p className="field-hilfe" data-anker="nw-team-hinweis"> {t… |  |  |
| `nw-team-hinweis` | NachweisPanel.jsx:491 | data-anker | &lt;p> {tt("Das Team kommt aus dem Baustellenkasten. Hier werden n… |  |  |
| `nw-team-leer` | NachweisPanel.jsx:495 | data-anker | &lt;div> {tt("Im Baustellenkasten ist für diesen Tag niemand eingete… | personen.length === 0 |  |
| `nw-team-tbl` | NachweisPanel.jsx:502 | data-anker | &lt;table> &lt;thead> &lt;tr> &lt;th>{tt("Mitarbeiter")}&lt;/th> &lt;th>{tt("Sakra")}… | personen.length > 0 |  |
| `nw-team-z${i}` *(dyn.)* | NachweisPanel.jsx:548 | data-anker | &lt;tr> &lt;td> &lt;span className="nw-name">{p.name \|\| tt(ZU_ERGAENZEN)}… | personen.length > 0 · je Element von personen |  |
| `nw-sakra-${i}` *(dyn.)* | NachweisPanel.jsx:557 | data-anker | &lt;button> {istSakra ? tt("Sakra") : tt("wählen")} | personen.length > 0 · je Element von personen · disabled={lesen \|\| !pid} | aria-pressed |
| `nw-buchstabe-${i}` *(dyn.)* | NachweisPanel.jsx:574 | data-anker | &lt;input> | personen.length > 0 · je Element von personen · !(lesen) · disabled={schreibPlatz === null} | aria-label |
| `nw-meldung` | NachweisPanel.jsx:617 | prop:anker → &lt;Sektion> | &lt;Sektion> {material.length === 0 ? ( &lt;div className="empty" data-anke… |  |  |
| `nw-meldung-leer` | NachweisPanel.jsx:621 | data-anker | &lt;div> {tt("Ohne geplantes Material gibt es nichts zu melden.")} &lt;… | material.length === 0 |  |
| `nw-meldung-${i}` *(dyn.)* | NachweisPanel.jsx:631 | data-anker | &lt;label> &lt;span className="lbl">{kuerzel} · {tt("geplant")} {m.menge … | !(material.length === 0) · je Element von meldungZeilen |  |
| `nw-meldung-f${i}` *(dyn.)* | NachweisPanel.jsx:636 | data-anker | &lt;GeduldigesFeld> | !(material.length === 0) · je Element von meldungZeilen · !(lesen) | aria-label |
| `nw-meldung-f${i}` *(dyn.)* | NachweisPanel.jsx:636 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | !(material.length === 0) · je Element von meldungZeilen · !(lesen) | (data-anker), aria-label |
| `nw-meldung-bem` | NachweisPanel.jsx:643 | data-anker | &lt;label> &lt;span className="lbl">{tt("Bemerkung für den Nachweis")} &lt;E… |  |  |
| `nw-meldung-bem-f` | NachweisPanel.jsx:649 | data-anker | &lt;GeduldigesFeld> | !(lesen) | aria-label |
| `nw-meldung-bem-f` | NachweisPanel.jsx:649 | prop:ankerName → &lt;GeduldigesFeld> | &lt;GeduldigesFeld> | !(lesen) | aria-label, (data-anker) |
| `nw-vorschau` | NachweisPanel.jsx:655 | prop:anker → &lt;Sektion> | &lt;Sektion> {/* CE QUI MANQUE SE DIT AVANT CE QU ON MONTRE. Un apercu q… |  |  |
| `nw-vorschau-offen` | NachweisPanel.jsx:661 | data-anker | &lt;ul> {zeile.offen.map((o, i) => ( &lt;li key={i} className="nw-offe… | zeile.offen.length > 0 |  |
| `nw-vorschau-kopf` | NachweisPanel.jsx:670 | data-anker | &lt;div> &lt;span>&lt;b>{tt("Vorlage")}&lt;/b>: {zeile.vorlage \|\| tt(ZU_ERGAE… |  |  |
| `nw-vorschau-tbl` | NachweisPanel.jsx:676 | data-anker | &lt;table> &lt;thead> &lt;tr> &lt;th>{tt("Mitarbeiter")}&lt;/th> &lt;th>{tt("Datum")}… |  |  |
| `nw-vorschau-sakra` | NachweisPanel.jsx:691 | data-anker | &lt;tr> &lt;td>{zeile.name \|\| &lt;span className="nw-offen">{tt(ZU_ERGAEN… |  |  |
| `nw-vorschau-sp-${s.id}` *(dyn.)* | NachweisPanel.jsx:703 | data-anker | &lt;td> {s.wert == null ? "" : zahlSchreiben(s.wert)} | je Element von zeile.spalten | data-label |
| `nw-vorschau-bemerkung` | NachweisPanel.jsx:707 | data-anker | &lt;td> {zeile.bemerkung} |  | data-label |
| `nw-vorschau-hinweis` | NachweisPanel.jsx:712 | data-anker | &lt;p> {tt("Nachweis-Nr., Unterschriften und die Spalten des Büros… |  |  |

### unbest (14)

| Ancre | Fichier:ligne | Art | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|---|
| `${anker}` *(dyn.)* | BestaetigungsStand.jsx:78 | data-anker | &lt;section> &lt;div className="sec-h"> &lt;span className="sec-n">{secIkone("… |  |  |
| `best-stand` | BestaetigungsStand.jsx:78 | abgeleitet (Default anker="best-stand") | &lt;section> &lt;div className="sec-h"> &lt;span className="sec-n">{secIkone("… | anker non passé (défaut BestaetigungsStand:54) |  |
| `${anker}.filter.${id}` *(dyn.)* | BestaetigungsStand.jsx:90 | data-anker | &lt;button> {tt(lbl)} | je Element von FILTER | aria-pressed |
| `best-stand.filter.${id}` *(dyn.)* | BestaetigungsStand.jsx:90 | abgeleitet (Default anker="best-stand") | &lt;button> {tt(lbl)} | anker non passé (défaut BestaetigungsStand:54) · je Element von FILTER | aria-pressed |
| `einsatzleiter-unbest-board-lecture` | UnbestaetigtBoard.jsx:575 | data-anker | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">!&lt;/span> &lt;sp… |  |  |
| `ub-erst-senden` | UnbestaetigtBoard.jsx:679 | data-testid | &lt;span> 📤 {tt("Erst den Plan senden — vorher kann er nicht bestäti… | ub.zeilen.length · je Element von ub.zeilen · z.wartend > 0 · !frei(z.name) |  |
| `bestaetigung.personen` | UnbestaetigtBoard.jsx:802 | data-anker | &lt;div> {(nurUnbest ? personen.filter((p) => p.n &lt; p.m) : personen)… | personen.length > 0 |  |
| `bestaetigung.entschieden` | UnbestaetigtBoard.jsx:816 | data-anker | &lt;div> {r.st === "validiert" ? &lt;span className={"bst-pill " + (ja … | entschiedene.length · je Element von entschiedene | data-id |
| `bestaetigung.rueck-zuruecknehmen` | UnbestaetigtBoard.jsx:827 | data-anker | &lt;button> ↩ {tt("Rückgängig")} | entschiedene.length · je Element von entschiedene · darf && zuruecknehmbar(r) · disabled={busy} | data-id |
| `bestaetigung.rueckmeldung` | UnbestaetigtBoard.jsx:845 | data-anker | &lt;div> &lt;div className="ub-rk-main"> &lt;div>&lt;b>{r.name}&lt;/b> · {r.umfa… | ub.offeneRueck.length · je Element von ub.offeneRueck | data-id |
| `bestaetigung.rueck-validieren` | UnbestaetigtBoard.jsx:856 | data-anker | &lt;button> ✓ {tt("Validieren & übernehmen")} | ub.offeneRueck.length · je Element von ub.offeneRueck · darf · disabled={busy} | data-id |
| `bestaetigung.rueck-verwerfen` | UnbestaetigtBoard.jsx:857 | data-anker | &lt;button> ✕ {tt("Verwerfen")} | ub.offeneRueck.length · je Element von ub.offeneRueck · darf · disabled={busy} | data-id |
| `bestaetigung.fall` | UnbestaetigtBoard.jsx:869 | data-anker | &lt;div> &lt;div className="ub-fall-t">&lt;b>{f.name}&lt;/b> · {new Date(f.cr… | ub.offeneFaelle.length · je Element von ub.offeneFaelle | data-id |
| `bestaetigung.fall-erledigt` | UnbestaetigtBoard.jsx:875 | data-anker | &lt;button> ✓ {tt("Als entschieden markieren")} | ub.offeneFaelle.length · je Element von ub.offeneFaelle · darf · disabled={busy} | data-id |

## Recettes d'écran

| Recette | Schirm | Ancres citées | Étapes CSS seules | Toutes présentes | Manquantes |
|---|---|---|---|---|---|
| `durchfuehrung-setzen-nicht-durchgefuehrt` | durchfuehrung | df.nicht-durchgefuehrt, df.zeile | 1 | oui |  |
| `rz-el-schicht` | plan | einsatzleiter-plan-kasten-poser, k2-funktion, k2-gemeldet-feld, kasten-titel, kasten-uhrzeit, kasten.mitarbeiter-plus, kasten.tag | 0 | NON | einsatzleiter-plan-kasten-poser |
| `tor-baremRepository-wechseln` | plan | — | 1 | oui |  |
| `tor-bestaetigungRepository-antwort` | ma:plan | bestaetigung.ja | 0 | oui |  |
| `tor-bestaetigungRepository-zeileEntfernt` | plan | kasten.person-loeschen | 1 | oui |  |
| `tor-dokumentationRepository-postfachArchiv` | plan | k2-detail, wochenplan.raster, wochenplan.zeile | 3 | NON | k2-detail |
| `tor-durchfuehrungRepository-alleDurchgefuehrt` | durchfuehrung | df.alle-bestaetigen | 1 | oui |  |
| `tor-faelleRepository-antworten` | plan | — | 3 | oui |  |
| `tor-kettenRepository-vorbereiten` | plan | k2-abgerechnet, kette.oeffnen, kette.vorschau | 1 | oui |  |
| `tor-notificationsRepository-letzteLesemarkierungZuruecknehmen` | plan | .nc-alle-zurueck, schale-glocke-knopf, schale-glocke-panel | 1 | oui |  |
| `tor-notificationsRepository-markAlleGelesen` | plan | schale-glocke-knopf, schale-glocke-panel | 1 | oui |  |
| `tor-planungRepository-planKonfliktWahlSetzen` | plan | plan-konflikte-tuer | 1 | oui |  |
| `tor-planungRepository-praesenzSetzen` | plan | k2-detail, wochenplan.raster, wochenplan.zeile | 1 | NON | k2-detail |
| `tor-planungRepository-praesenzVerlassen` | plan | wochenplan.raster | 0 | oui |  |
| `tor-rueckRepository-erinnern` | unbest | — | 2 | oui |  |
| `tor-rueckRepository-fallErledigt` | unbest | bestaetigung.fall-erledigt | 0 | oui |  |
| `tor-rueckRepository-validieren` | unbest | bestaetigung.rueck-validieren | 1 | oui |  |
| `tor-rueckRepository-verwerfen` | unbest | bestaetigung.rueck-verwerfen | 1 | oui |  |
| `tor-rueckRepository-zuruecknehmen` | unbest | bestaetigung.rueck-zuruecknehmen | 1 | oui |  |
| `tor-zeitbefundRepository-abrechnungNachtragen` | lohnmonat | lm-volet-zeit, ze-abr-eingabe-kategorie, ze-abr-eingabe-minuten, ze-abr-eingabe-nachtrag-grund, ze-abr-eingabe-text, ze-abr-nachtrag, ze-abr-speichern, ze-filter-person, ze-kasten, ze-schirm | 0 | oui |  |
| `tor-zeitbefundRepository-abrechnungSetzen` | lohnmonat | lm-volet-zeit, ze-abr-eingabe-kategorie, ze-abr-eingabe-minuten, ze-abr-eingabe-text, ze-abr-oeffnen, ze-abr-speichern, ze-filter-person, ze-kasten, ze-zeile | 0 | oui |  |
| `tor-zeitbefundRepository-abwesenheitEintragen` | abwesenheiten | abw-volet-zeit, ze-abwesenheit, ze-schirm | 1 | oui |  |
| `tor-zeitbefundRepository-korrigieren` | lohnmonat | lm-volet-zeit, ze-filter-person, ze-kasten, ze-korrektur, ze-zeile | 2 | oui |  |
| `tor-zeitbefundRepository-melden` | ma/heute | ma-sakra-zeit, ze-filter-person, ze-praesenz-wahl | 0 | oui |  |

Les étapes « CSS seules » passent par des classes / `:has-text` : une refonte qui renomme ces classes ou libellés casse la recette sans qu'aucune ancre ne disparaisse.

## Lectures du Drehbuch (ancres du domaine)

| Ancre | Lectures | Présente | Ancre du périmètre | Écrans |
|---|---|---|---|---|
| `df.zeile` | 343 | oui | oui | durchfuehrung (343) |
| `wochenplan.zeile` | 227 | oui | oui | ma-tab:plan (206), plan (21) |
| `wochenplan.besetzung` | 198 | oui | oui | plan (198) |
| `ze-chip-praesenz` | 154 | oui | oui | durchfuehrung › Zeiterfassung (154) |
| `plan` | 145 | oui | oui | plan (145) |
| `einsatzleiter-unbest-board-lecture` | 143 | oui | oui | unbest (143) |
| `bestaetigungen` | 97 | oui | non | bestaetigungen (97) |
| `bestaetigung.zeile` | 86 | oui | oui | ma-tab:plan (77), ma:plan (9) |
| `df.durchgefuehrt` | 86 | oui | oui | durchfuehrung (86) |
| `ze-chip-durchfuehrung` | 78 | oui | oui | durchfuehrung › Zeiterfassung (77), durchfuehrung › zeiterfassung (1) |
| `einsatzleiter-plan-material-auto` | 28 | oui | oui | ma-tab:plan (28) |
| `einsatzleiter-fg-fahrer-fehlt` | 28 | oui | non | durchfuehrung (28) |
| `plan.fg-indikator` | 23 | oui | non | plan (indicateur FG) (19), plan (4) |
| `ze-ruecknahme` | 21 | oui | oui | durchfuehrung (14), Abwesenheiten (7) |
| `kette.schritt-bestaetigung_anfordern` | 20 | oui | non | plan (20) |
| `kette.oeffnen` | 20 | oui | oui | plan (Kasten) (20) |
| `ze-chip-abwesenheit` | 18 | oui | oui | durchfuehrung › Zeiterfassung (18) |
| `einsatzleiter-durch-klaerung-lohn` | 15 | oui | oui | durchfuehrung (14), durchfuehrung › Klärung (1) |
| `kasten.duplizieren` | 14 | oui | oui | plan (14) |
| `ze-praesenz-wahl` | 13 | oui | oui | durchfuehrung (7), Zeiterfassung (6) |
| `einsatzleiter-durch-klaerung-ln` | 12 | oui | oui | durchfuehrung (12) |
| `df.alle-bestaetigen` | 11 | oui | oui | durchfuehrung (11) |
| `df.nicht-durchgefuehrt` | 10 | oui | oui | durchfuehrung (10) |
| `teamleiter-praesenz-kontrolle` | 10 | NON | non | durchfuehrung (10) |
| `ze-abr-nachtrag` | 10 | oui | oui | lohnmonat (7), durchfuehrung › zeiterfassung (3) |
| `objekt` | 9 | NON | non | Wochenplan (9) |
| `einsatzleiter-unbest-rueckmeldung-erfassen` | 9 | NON | non | unbest (9) |
| `einsatzleiter-unbest-erinnern` | 9 | NON | non | unbest (9) |
| `bestaetigung.rueck-validieren` | 9 | oui | oui | unbest (9) |
| `wochenplan.material.status` | 9 | oui | oui | plan (Material) (8), plan (1) |
| `ze-ist-speichern` | 8 | oui | oui | durchfuehrung (7), durchfuehrung › Zeiterfassung (1) |
| `wochenplan.karte` | 8 | oui | oui | plan (8) |
| `wochenplan.unterkunft-berechtigt` | 8 | oui | oui | plan (8) |
| `dokument.korrektur-anfordern` | 8 | oui | non | plan (8) |
| `dokument.neue-version` | 8 | oui | non | plan (8) |
| `dokument.versenden` | 8 | oui | non | plan (8) |
| `ze-abr-speichern` | 8 | oui | oui | lohnmonat (8) |
| `schale-glocke-panel` | 8 | oui | non | plan (6), durchfuehrung (2) |
| `plan-konflikt-0-nimm-meins` | 7 | oui | oui | plan (7) |
| `ze-durch-wahl` | 7 | oui | oui | durchfuehrung (7) |
| `kasten.person-loeschen` | 7 | oui | oui | plan (7) |
| `ze-korrektur` | 7 | oui | oui | durchfuehrung (7) |
| `durchfuehrung` | 7 | NON | non | durchfuehrung (7) |
| `kasten-adresse` | 7 | oui | oui | plan (7) |
| `bestaetigung.fall-erledigt` | 7 | oui | oui | unbest (7) |
| `dokument.archivieren` | 7 | oui | non | plan (7) |
| `dokument.rueckgabe-waehlen` | 7 | oui | non | plan (7) |
| `bestaetigung.rueck-verwerfen` | 7 | oui | oui | unbest (7) |
| `unbest` | 7 | NON | non | unbest (7) |
| `kette.start` | 7 | oui | non | plan (7) |
| `schale-glocke` | 7 | oui | non | unbest (7) |
| `ze-abr-zurueck` | 7 | oui | oui | lohnmonat (7) |
| `kontrolle.freigabe-zurueckziehen` | 7 | oui | non | plan (7) |
| `einsatzleiter-plan-kasten-poser` | 6 | NON | non | plan (6) |
| `ze-nach-plan` | 6 | oui | oui | durchfuehrung (6) |
| `dispoteam.senden` | 6 | oui | oui | msgs (6) |
| `dokument.whatsapp` | 6 | oui | non | plan (6) |
| `dokument.app-senden` | 6 | oui | non | plan (6) |
| `ze-abwesenheit` | 6 | oui | oui | Abwesenheiten (6) |
| `kette.kandidat-1` | 6 | NON | non | plan (6) |
| `ze-abr-gesehen` | 6 | oui | oui | lohnmonat (6) |
| `kontrolle.freigeben` | 6 | oui | non | plan (6) |
| `einsatzleiter-praesenz-kontrolle` | 5 | NON | non | durchfuehrung (5) |
| `planung.vorschlag` | 4 | oui | oui | ma-tab:plan (2), plan (2) |
| `plan.schicht-detail` | 4 | oui | oui | schicht-detail (3), plan (1) |
| `df-volet-zeit` | 4 | oui | oui | durchfuehrung (4) |
| `k2-gemeldet` | 4 | oui | oui | plan (4) |
| `ze-gruppe` | 3 | oui | oui | zeiterfassung (3) |
| `nw-r1` | 3 | NON | non | nachweis-panel (3) |
| `wochenplan.zelle.zusatz` | 3 | oui | oui | wochenplan-zelle-zusatz (3) |
| `hoch474-plan` | 3 | NON | non | plan (3) |
| `hoch474-durchfuehrung` | 3 | NON | non | durchfuehrung (3) |
| `hoch474-unbest` | 3 | NON | non | unbest (3) |
| `ze-abr-nachtrag-marke` | 3 | oui | oui | durchfuehrung › zeiterfassung (3) |
| `akte.ln` | 3 | oui | non | plan › akte (3) |
| `schicht-detail.phasec.checkliste` | 2 | oui | oui | schicht-detail (2) |
| `sd-r2` | 2 | NON | non | schicht-detail (2) |
| `df.zuruecknehmen` | 2 | oui | oui | durchfuehrung (2) |
| `import-vorschau` | 2 | oui | oui | import-vorschau (2) |
| `import-vorschau.fuss.bestaetigen` | 2 | oui | oui | import-vorschau (2) |
| `import-vorschau.summe` | 2 | oui | oui | import-vorschau (2) |
| `schicht-detail.kopf` | 2 | oui | oui | schicht-detail (2) |
| `nw-r3` | 2 | NON | non | nachweis-panel (2) |
| `wochenplan.material` | 2 | oui | oui | wochenplan-material (1), plan (1) |
| `ze-schirm` | 2 | oui | oui | zeiterfassung (1), ln › zeiterfassung (1) |
| `einsatzleiter-durch-zuruecknehmen` | 2 | oui | oui | durchfuehrung (2) |
| `ze-abschluss` | 2 | oui | oui | zeiterfassung (1), durchfuehrung › zeiterfassung (1) |
| `ze-zeile` | 2 | oui | oui | durchfuehrung › zeiterfassung (2) |
| `planung.panel` | 2 | oui | oui | plan › Planungsassistent (2) |
| `akte.kontrolle-vorbereiten` | 2 | oui | non | plan › akte (2) |
| `wochenplan.navigation` | 2 | oui | oui | plan (2) |
| `ze-detail` | 2 | oui | oui | durchfuehrung › zeiterfassung (2) |
| `bestaetigung.nein` | 1 | oui | oui | ma:plan (1) |
| `planung.woche-vorschlagen` | 1 | oui | oui | ma-tab:plan (1) |
| `df.schichten` | 1 | oui | oui | durchfuehrung (1) |
| `bestaetigungen-vertreten` | 1 | oui | oui | bestaetigungen (1) |
| `sd-nachweis` | 1 | oui | oui | schicht-detail (1) |
| `U-ZE-09` | 1 | NON | non | zeiterfassung (1) |
| `ze-historie` | 1 | oui | oui | zeiterfassung (1) |
| `U-ZE-12` | 1 | NON | non | zeiterfassung (1) |
| `tutorial.leiste` | 1 | oui | non | durchfuehrung (1) |
| `tutorial.halo` | 1 | oui | non | durchfuehrung (1) |
| `tutorial.stand` | 1 | oui | non | durchfuehrung (1) |
| `tutorial.ende` | 1 | oui | non | durchfuehrung (1) |
| `nw-r2` | 1 | NON | non | nachweis-panel (1) |
| `nw-r4` | 1 | NON | non | nachweis-panel (1) |
| `U-ZE-07` | 1 | NON | non | zeiterfassung (1) |
| `ma-sakra-zeit` | 1 | oui | non | zeiterfassung (1) |
| `dispo.falten` | 1 | oui | oui | telefon-hochformat-474 (1) |
| `wochenplan.raster` | 1 | oui | oui | ma-tab:plan (1) |
| `ze-detail-quelle` | 1 | oui | oui | durchfuehrung › zeiterfassung (1) |
| `kasten.baustelle-loeschen` | 1 | oui | oui | ma-tab:plan (1) |
| `dokument.schirm` | 1 | oui | non | unbest (1) |
| `kasten.zeile-loeschen` | 1 | oui | oui | plan (1) |
| `plan-konflikte` | 1 | oui | oui | plan (1) |
| `planung.vorschlag-gruende` | 1 | oui | oui | plan (1) |
| `wochenplan.material.zeile` | 1 | oui | oui | plan (1) |
| `df.abschluss` | 1 | oui | oui | durchfuehrung (1) |
| `plan-praesenz` | 1 | oui | oui | plan (1) |
| `nw` | 1 | oui | oui | plan › nachweis-panel (1) |
| `checkliste.teil-b` | 1 | oui | non | plan › akte (1) |
| `plan-assistent-knopf` | 1 | oui | oui | plan (1) |
| `wochenplan.luecken` | 1 | oui | oui | plan (1) |
| `wochenplan.tage` | 1 | oui | oui | plan (1) |

## Manques (`fehlend`) — cités mais absents à 40211a70b

| Ancre | Citations | Par | Écrans |
|---|---|---|---|
| `teamleiter-praesenz-kontrolle` | 17 | drehbuch.lesen: 10, drehbuch.rezept: 7 | durchfuehrung |
| `einsatzleiter-unbest-rueckmeldung-erfassen` | 16 | drehbuch.lesen: 9, drehbuch.rezept: 7 | unbest |
| `einsatzleiter-unbest-erinnern` | 14 | drehbuch.lesen: 9, drehbuch.rezept: 5 | unbest |
| `einsatzleiter-plan-kasten-poser` | 13 | drehbuch.lesen: 6, drehbuch.rezept: 6, rezept:rz-el-schicht: 1 | plan |
| `objekt` | 9 | drehbuch.lesen: 9 | Wochenplan |
| `durchfuehrung` | 7 | drehbuch.lesen: 7 | durchfuehrung |
| `unbest` | 7 | drehbuch.lesen: 7 | unbest |
| `kette.kandidat-1` | 6 | drehbuch.lesen: 6 | plan |
| `einsatzleiter-praesenz-kontrolle` | 5 | drehbuch.lesen: 5 | durchfuehrung |
| `nw-r1` | 3 | drehbuch.lesen: 3 | nachweis-panel |
| `hoch474-plan` | 3 | drehbuch.lesen: 3 | plan |
| `hoch474-durchfuehrung` | 3 | drehbuch.lesen: 3 | durchfuehrung |
| `hoch474-unbest` | 3 | drehbuch.lesen: 3 | unbest |
| `sd-r2` | 2 | drehbuch.lesen: 2 | schicht-detail |
| `nw-r3` | 2 | drehbuch.lesen: 2 | nachweis-panel |
| `k2-detail` | 2 | rezept:tor-dokumentationRepository-postfachArchiv: 1, rezept:tor-planungRepository-praesenzSetzen: 1 | — |
| `U-ZE-09` | 1 | drehbuch.lesen: 1 | zeiterfassung |
| `U-ZE-12` | 1 | drehbuch.lesen: 1 | zeiterfassung |
| `nw-r2` | 1 | drehbuch.lesen: 1 | nachweis-panel |
| `nw-r4` | 1 | drehbuch.lesen: 1 | nachweis-panel |
| `U-ZE-07` | 1 | drehbuch.lesen: 1 | zeiterfassung |
| `lohn-klaerung-anlegen` | 1 | drehbuch.rezept: 1 | — |

Ces noms manquaient déjà avant la refonte : la refonte n'en est pas responsable, mais elle peut les poser. Vérification APRÈS : chaque nom de `anker[]` (et chaque gabarit) doit exister encore, et les 21 recettes vertes doivent rester vertes.

## Ajout de la critique de complétude

- `plan.import-vorschau` (App.jsx:3207, `div.modal-bg` monté par `Dispo()` sous `dispoVorschau`) manquait : c'est la porte (`tueren`) de l'écran `import-vorschau` dans `src/diagnose/schirme-nach-abbildung.json`. Son `onClick` sur le fond FERME le panneau (scripts/v10/lauf4/ecran/README.md:217) : ancre à conserver, à ne pas cliquer pour ouvrir. Comptes, périmètre App.jsx et section import-vorschau mis à jour en conséquence.
