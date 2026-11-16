# Fuhrpark · Kraftstoff · Fahrgemeinschaft — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `fuhrpark` · source : `git show` / `git archive 40211a70b` uniquement. Données complètes : `FUHRPARK-AVANT.json` (même dossier).

## Comptes

> Nachtrag (critique de complétude, 2026-11-05) : `fg.kopf-vorschlaege` et `kraftstoff.kopf-anfragen` — premier élément de `aktionen[]` de ModulKopf — manquaient ; ajoutés (JSON champ `nachtrag`). Garde de `fg.kopf-fahrten` corrigée en `!(offeneProbleme > 0)`.

| Mesure | Nombre |
|---|---|
| `data-anker` du périmètre (entrées) | 181 |
| … noms distincts | 180 |
| … attribut littéral `data-anker="…"` | 154 |
| … expression `data-anker={…}` (dynamique) | 1 |
| … rendu de prop `data-anker={anker}` (RevisionKnopf, dynamique) | 2 |
| … prop `anker="…"` passé à RevisionKnopf / NachfassMarke | 6 |
| … gabarit de ModulKopf/ModulBereiche (`${anker}.kopf`, `.bereiche`, `.bereich-${b.id}`) | 12 |
| … action de ModulKopf (`aktionen[].anker`) | 6 |
| … dont dynamiques (gabarit) | 3 |
| `data-testid` du périmètre | 7 |
| `data-geste` du périmètre | 9 |
| `id="…"` du périmètre (lus par `selektorVon` comme `#id`) | 5 |
| Recettes d'écran du domaine | 33 |
| … toutes ancres présentes à 40211a70b | 32 |
| Lectures Drehbuch du domaine (écran du domaine ou ancre du domaine) | 1617 |
| … sur ancre du domaine présente | 1096 |
| … ancre hors périmètre mais présente | 81 |
| … ancre absente | 440 |
| Ancres distinctes lues par le Drehbuch | 139 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 46 (441 citations) |
| Ancres apparentées hors périmètre (`angrenzend`, info) | 15 |

Périmètre : src/modules/fuhrpark/** (hors __tests__) ; src/modules/kraftstoff/** (hors __tests__) ; src/modules/fahrgemeinschaft/** (hors __tests__) ; src/legacy/App.jsx FuelSec 12412-12526 ; src/legacy/App.jsx KraftstoffFuelView 14983-15121 ; src/legacy/App.jsx KraftstoffView 15122-15336 ; src/legacy/App.jsx AdressePruefChip 15337-15353 ; App.jsx:5734 (view=="fuel" → KraftstoffFuelView) ; App.jsx:6035-6036 (view fz* → FuhrparkBereich) ; App.jsx:6042 (view=="fahrgemeinschaft" → FahrgemeinschaftBereich) ; App.jsx:21493 (MaAntraege bereich=="kraftstoff" → KraftstoffBereich).

Rendus partagés lus pour développer les props : src/modules/gemeinsam/ModulKopf.jsx (anker="kraftstoff"/"fg") ; src/modules/gemeinsam/ModulBereiche.jsx (anker="kraftstoff"/"fg") ; src/modules/audit/components/NachfassMarke.jsx (anker="kraftstoff.anfrage.nachgefasst").

Règle de présence : présente à 40211a70b = nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur un git archive de 40211a70b:src, ou nom du relevé du domaine (props rendus, gabarits développés), ou gabarit dynamique du domaine, ou résolution ANKER-RESOLUTION-LAUF3.json ; un `id="…"` littéral de src compte aussi (selektorVon cherche `#id`).

Garde de rendu : garde de rendu calculée par un balayage JSX (&&, ?:, case, .map, if(...) return en tête de composant) ; heuristique, à relire au besoin dans le fichier:ligne.

## Ancres `data-anker` par écran

### fahrgemeinschaft (14)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fg.bereich-fahrten` *(prop-gabarit)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;button ln-card mod-bereich> (ModulBereiche, FG_BEREICHE) | je Element von FG_BEREICHE (id=fahrten) | aria-pressed |
| `fg.bereich-planen` *(prop-gabarit)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;button ln-card mod-bereich> (ModulBereiche, FG_BEREICHE) | je Element von FG_BEREICHE (id=planen) | aria-pressed |
| `fg.bereich-probleme` *(prop-gabarit)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;button ln-card mod-bereich> (ModulBereiche, FG_BEREICHE) | je Element von FG_BEREICHE (id=probleme) | aria-pressed |
| `fg.bereich-statistik` *(prop-gabarit)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;button ln-card mod-bereich> (ModulBereiche, FG_BEREICHE) | je Element von FG_BEREICHE (id=statistik) | aria-pressed |
| `fg.bereiche` *(prop-gabarit)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;nav mod-bereiche> (ModulBereiche) |  |  |
| `fg.kopf` *(prop-gabarit)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;header mod-kopf> (ModulKopf) |  |  |
| `fg.kopf-fahrten` *(objekt-prop)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;button> (ModulKopf-Aktion) tt("Fahrten") | !(offeneProbleme > 0) |  |
| `fg.kopf-probleme` *(objekt-prop)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;button> (ModulKopf-Aktion) tt("Probleme") | offeneProbleme > 0 |  |
| `fg.kopf-vorschlaege` *(objekt-prop)* | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:286 | &lt;button> (ModulKopf-Aktion) `${tt("Vorschläge prüfen")} →` |  |  |
| `fg.reiter-vorschlaege` | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:288 | &lt;button> &lt;LinienIcon name="ziel" size={16} />{tt("Vorschläge")} |  | data-gruppe |
| `fg.reiter-fahrten` | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:289 | &lt;button> &lt;LinienIcon name="auto" size={16} />{tt("Fahrten")} |  | data-gruppe |
| `fg.reiter-nichtoptimiert` | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:290 | &lt;button> &lt;LinienIcon name="suche" size={16} />{tt("Nicht optimiert")} |  | data-gruppe |
| `fg.reiter-probleme` | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:291 | &lt;button> &lt;LinienIcon name="alert" size={16} />{tt("Probleme")}{offen… |  | data-gruppe |
| `fg.reiter-statistik` | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:293 | &lt;button> &lt;LinienIcon name="chart" size={16} />{tt("Statistik")} |  | data-gruppe |

### fahrgemeinschaft › nichtoptimiert (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fg-nicht-optimiert` | fahrgemeinschaft/FgNichtOptimiert.jsx:39 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🧐… |  |  |

### fahrgemeinschaft › probleme (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `einsatzleiter-fg-fahrer-fehlt` | fahrgemeinschaft/FgProbleme.jsx:71 | &lt;div> &lt;span className="w150 dchip">&lt;span className="wchip red">{t… | je Element von offen | data-id |
| `fg-problem-klaeren` | fahrgemeinschaft/FgProbleme.jsx:81 | &lt;button> ✓ {tt("klären")} | je Element von offen · darfIchSchreiben | data-id |
| `fg-problem-wieder-oeffnen` | fahrgemeinschaft/FgProbleme.jsx:106 | &lt;button> ↺ {tt("wieder öffnen")} | geklaert.length > 0 · je Element von geklaert.slice(-8).reverse() · darfIchSchreiben | data-id |

### fahrgemeinschaft › statistik (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fg.statistik.zeitraum` | fahrgemeinschaft/FgStatistik.jsx:98 | &lt;div> {FG_ZEITRAEUME.map((z) => ( &lt;button key={z} type="button" c… |  | role |

### fahrgemeinschaft › vorschlaege (11)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fg.vorschlaege` | fahrgemeinschaft/FgVorschlaege.jsx:235 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🎯… |  |  |
| `fg.baustelle-wahl` | fahrgemeinschaft/FgVorschlaege.jsx:243 | &lt;JosanWahl> {!bedarf.length && &lt;option value="">{planGeladen ? tt("— a |  |  |
| `fg.analyse` | fahrgemeinschaft/FgVorschlaege.jsx:251 | &lt;button> {laeuft ? "…" : "🔄 " + tt("Analyse aktualisieren")} | darfIchSchreiben · disabled={!gewaehlt \|\| laeuft} |  |
| `fg.vorschlag` | fahrgemeinschaft/FgVorschlaege.jsx:267 | &lt;div> &lt;div className="uk-kopf"> &lt;b className="uk-name">🚗 {v.baust… | je Element von tagesVorschlaege |  |
| `fg.bestaetigen` | fahrgemeinschaft/FgVorschlaege.jsx:364 | &lt;button> ✓ {tt("Bestätigen")} | je Element von tagesVorschlaege · !(!darfIchSchreiben) · bestForm && bestForm.vorschlagId === v.id |  |
| `fg.vorschlag-bestaetigen` | fahrgemeinschaft/FgVorschlaege.jsx:368 | &lt;button> ✓ {tt("Bestätigen")} ({1 + (v.mitfahrer \|\| []).length} 👥) | je Element von tagesVorschlaege · !(!darfIchSchreiben) · !(bestForm && bestForm.vorschlagId === v.id) · disabled={!!v.simulation} |  |
| `fg.vorschlag-ablehnen` | fahrgemeinschaft/FgVorschlaege.jsx:373 | &lt;button> ✗ {tt("Ablehnen (mit Grund)")} | je Element von tagesVorschlaege · !(!darfIchSchreiben) · !(bestForm && bestForm.vorschlagId === v.id) |  |
| `fg.entschieden` | fahrgemeinschaft/FgVorschlaege.jsx:417 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("✓… | tagesFgs.length > 0 |  |
| `fg.entschieden.besetzung` | fahrgemeinschaft/FgVorschlaege.jsx:436 | &lt;span> {nichtDabei.length ? `${anBord}/${anBord + nichtDabei.lengt… | tagesFgs.length > 0 · je Element von tagesFgs |  |
| `fg.entschieden.nicht-dabei` | fahrgemeinschaft/FgVorschlaege.jsx:439 | &lt;span> ⚠ {tt("nicht dabei")}: {nichtDabei.join(", ")} | tagesFgs.length > 0 · je Element von tagesFgs · !!nichtDabei.length |  |
| `fg.treffpunkt-aendern` | fahrgemeinschaft/FgVorschlaege.jsx:579 | &lt;button> ✏ {tt("ändern")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && f.status === "Bestätigt" | data-geste |

### fahrgemeinschaft › vorschlaege (Szenarien) (7)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fg.szenario` | fahrgemeinschaft/FgSzenarien.jsx:20 | &lt;div> &lt;div className="kf-item-h"> &lt;span className={"wchip " + (be… |  |  |
| `fg.szenarien-richtung` | fahrgemeinschaft/FgSzenarien.jsx:67 | &lt;div> &lt;div className="sec-t">{titel} |  |  |
| `fg.szenarien` | fahrgemeinschaft/FgSzenarien.jsx:93 | &lt;div> &lt;div className="uk-kopf"> &lt;b className="uk-name">⚖️ {tt("Sz… |  |  |
| `fg.szenarien-vergleichen` | fahrgemeinschaft/FgSzenarien.jsx:97 | &lt;button> {erg ? "🔄 " : ""}{tt("Szenarien A–D")} | disabled={!gewaehlt} |  |
| `fg.szenarien-getrennt` | fahrgemeinschaft/FgSzenarien.jsx:106 | &lt;div> {tt("Die Schichten enden zu verschiedenen Zeiten — die Rück… | erg · erg.getrennt |  |
| `fg.szenarien-ruecksame` | fahrgemeinschaft/FgSzenarien.jsx:112 | &lt;div> {erg.grund === "ende_unbekannt" ? tt("Rückfahrt nicht bewer… | erg · !(erg.getrennt) |  |
| `fg.szenarien-nicht-geprueft` | fahrgemeinschaft/FgSzenarien.jsx:117 | &lt;div> {tt("Nicht bewertet (aus den Daten dieser Baustelle nicht a… | erg |  |

### fuel (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.leitstand` | App.jsx:15045 | &lt;button> &lt;LinienIcon name="fuel" size={16}/> {tt("Leitstand (Anfrage… |  |  |

### fuel › Leitstand (17)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.bereich-analyse` *(prop-gabarit)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;button ln-card mod-bereich> (ModulBereiche, KF_BEREICHE) | je Element von KF_BEREICHE (id=analyse) | aria-pressed |
| `kraftstoff.bereich-belege` *(prop-gabarit)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;button ln-card mod-bereich> (ModulBereiche, KF_BEREICHE) | je Element von KF_BEREICHE (id=belege) | aria-pressed |
| `kraftstoff.bereich-eingang` *(prop-gabarit)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;button ln-card mod-bereich> (ModulBereiche, KF_BEREICHE) | je Element von KF_BEREICHE (id=eingang) | aria-pressed |
| `kraftstoff.bereich-einstellungen` *(prop-gabarit)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;button ln-card mod-bereich> (ModulBereiche, KF_BEREICHE) | je Element von KF_BEREICHE (id=einstellungen) | aria-pressed |
| `kraftstoff.bereiche` *(prop-gabarit)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;nav mod-bereiche> (ModulBereiche) |  |  |
| `kraftstoff.kopf` *(prop-gabarit)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;header mod-kopf> (ModulKopf) |  |  |
| `kraftstoff.kopf-anfragen` *(objekt-prop)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;button> (ModulKopf-Aktion) tt("Anfrage(n) prüfen") | offen > 0 |  |
| `kraftstoff.kopf-belege` *(objekt-prop)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;button> (ModulKopf-Aktion) tt("Belege prüfen") | (zuPruefen + fehlt) > 0 |  |
| `kraftstoff.kopf-rueck` *(objekt-prop)* | kraftstoff/KraftstoffLeitstand.jsx:102 | &lt;button> (ModulKopf-Aktion) tt("Rückzahlungen") | rueckOffen > 0 |  |
| `kraftstoff.auszahlung-ohne-beleg-ruhend` | kraftstoff/KraftstoffLeitstand.jsx:120 | &lt;div> &lt;LinienIcon name="alert" size={16} className="warn-ic" /> {… | const ruhendZeile = ruhend.length > 0 | role |
| `kraftstoff.reiter-ausgabe-rueckgabe` | kraftstoff/KraftstoffLeitstand.jsx:137 | &lt;button> ⇄ {tt("Ausgabe · Rückgabe")} |  | data-gruppe, role, aria-selected |
| `kraftstoff.reiter-anfragen` | kraftstoff/KraftstoffLeitstand.jsx:138 | &lt;button> ⛽ {tt("Anfragen")}{offen > 0 && &lt;i className="seg-badge">{o… |  | data-gruppe, role, aria-selected |
| `kraftstoff.reiter-belege` | kraftstoff/KraftstoffLeitstand.jsx:140 | &lt;button> 🧾 {tt("Belege & Konten")}{(zuPruefen + fehlt) > 0 && &lt;i cla… |  | data-gruppe, role, aria-selected |
| `kraftstoff.reiter-rueck` | kraftstoff/KraftstoffLeitstand.jsx:145 | &lt;button> ↩ {tt("Rückzahlungen")}{rueckOffen > 0 && &lt;i className="seg… |  | data-gruppe, role, aria-selected |
| `kraftstoff.reiter-verbrauch` | kraftstoff/KraftstoffLeitstand.jsx:147 | &lt;button> 📈 {tt("Verbrauch")} |  | data-gruppe, role, aria-selected |
| `kraftstoff.reiter-navigation` | kraftstoff/KraftstoffLeitstand.jsx:149 | &lt;button> 🧭 {tt("Navigation")} |  | data-gruppe, role, aria-selected |
| `kraftstoff.reiter-einstellungen` | kraftstoff/KraftstoffLeitstand.jsx:152 | &lt;button> ⚙ {tt("Einstellungen")} |  | data-gruppe, role, aria-selected |

### fuel › Leitstand (geteilter Knopf) (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `{anker}` *(dyn.)* *(prop-rendu)*<br>→ `kraftstoff-belegverlust-zuruecknehmen`, `kraftstoff-buchung-zuruecknehmen`, `kraftstoff-pruefung-wieder-oeffnen`, `kraftstoff-rueckzahlung-wieder-oeffnen`, `kraftstoff-tankbeleg-papierkorb` | kraftstoff/RevisionKnopf.jsx:43 | &lt;button> {zeichen} {tt(label)} | !(!darf) (sonst return null) · !offen (früher return) | data-id |
| `{anker}` *(dyn.)* *(prop-rendu)*<br>→ `kraftstoff-belegverlust-zuruecknehmen`, `kraftstoff-buchung-zuruecknehmen`, `kraftstoff-pruefung-wieder-oeffnen`, `kraftstoff-rueckzahlung-wieder-oeffnen`, `kraftstoff-tankbeleg-papierkorb` | kraftstoff/RevisionKnopf.jsx:55 | &lt;button> {zeichen} {tt(bestaetigen \|\| label)} | !(!darf) (sonst return null) · !(!offen) (sonst return &lt;…>) · disabled={busy \|\| !clean(grund)} | data-id |

### fuel › Leitstand › anfragen (20)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.anfrage` | kraftstoff/LeitstandAnfragen.jsx:283 | &lt;div> { } {entfaellt && &lt;div className="warn-gross" style={{ marg… |  | data-anfrage, data-ma, data-baustelle, data-datum |
| `kraftstoff.anfrage-in-arbeit` | kraftstoff/LeitstandAnfragen.jsx:304 | &lt;span> ⏳ {tt("Wird gesendet …")} | busy |  |
| `kraftstoff.anfrage.kein-fahrzeug` | kraftstoff/LeitstandAnfragen.jsx:335 | &lt;span> ⚠ {tt("Kein Fahrzeug im Plan")} | ohneFahrzeug |  |
| `kraftstoff.schicht-schon-freigegeben` | kraftstoff/LeitstandAnfragen.jsx:335 | &lt;span> ⚠ {tt("Schicht schon bezahlt")}: {euro(schonFrei.betragFrei… | schonFrei |  |
| `kraftstoff.anfrage.mission` | kraftstoff/LeitstandAnfragen.jsx:362 | &lt;div> &lt;span>{pruefung.mission.zeitraum.quelle === "unterkunft" ? … | offen && pruefung && pruefung.mission && (pruefung.mission.freigegebenEuro > 0 \|\| pruefung.mission.budgetEuro != null) |  |
| `kraftstoff.anfrage.unterkunft-pruefung` | kraftstoff/LeitstandAnfragen.jsx:375 | &lt;div> &lt;div className="kf-uk-pruef-t"> 🏠 &lt;b>{tt("Tankgeld oder Unt… | offen && pruefung && pruefung.aktiv | role |
| `kraftstoff.anfrage.unterkunft-pruefung.andere-baustelle` | kraftstoff/LeitstandAnfragen.jsx:393 | &lt;div> {`${tt("Unterkunft vorhanden, aber für eine andere Baustell… | offen && pruefung && pruefung.aktiv · pruefung.andereBaustelle |  |
| `kraftstoff.anfrage.unterkunft-pruefung.geprueft` | kraftstoff/LeitstandAnfragen.jsx:399 | &lt;div> {`${tt("Unterkunft-Entscheidung")}: ${tt(pruefung.geprueft.… | offen && pruefung && pruefung.aktiv · pruefung.geprueft |  |
| `kraftstoff.anfrage.nachfassen-zone` | kraftstoff/LeitstandAnfragen.jsx:497 | &lt;div> &lt;NachfassMarke eintrag={nachgefasst} anker="kraftstoff.anfr… | offen && (nachgefasst \|\| onNachfassen \|\| nachfassVerweigert) |  |
| `kraftstoff.anfrage.nachgefasst` *(prop)* | kraftstoff/LeitstandAnfragen.jsx:498 | &lt;NachfassMarke> | offen && (nachgefasst \|\| onNachfassen \|\| nachfassVerweigert) | data-nachgefasst |
| `kraftstoff.anfrage.nachfassen` | kraftstoff/LeitstandAnfragen.jsx:501 | &lt;button> 🔔 {tt("Nachfassen")} | offen && (nachgefasst \|\| onNachfassen \|\| nachfassVerweigert) · onNachfassen · disabled={busy} | data-anfrage |
| `kraftstoff.anfrage.nachfassen-verweigert` | kraftstoff/LeitstandAnfragen.jsx:514 | &lt;span> {tt("Keine Berechtigung: eine Erinnerung schickt nur, wer d… | offen && (nachgefasst \|\| onNachfassen \|\| nachfassVerweigert) · nachfassVerweigert |  |
| `kraftstoff.anfrage.fahrer-hinweis` | kraftstoff/LeitstandAnfragen.jsx:519 | &lt;div> {hinweise.map((h) => &lt;div key={h.code}>⚠ {tt(h.text)} | offen && darfEntscheiden && hinweise.length > 0 | role |
| `kraftstoff.anfrage.annehmen` | kraftstoff/LeitstandAnfragen.jsx:533 | &lt;button> ✓ {tt("Annehmen")} | offen && darfEntscheiden · modus === null · disabled={!dateiGeprueft} |  |
| `kraftstoff.anfrage.ablehnen` | kraftstoff/LeitstandAnfragen.jsx:536 | &lt;button> ✕ {tt("Ablehnen")} | offen && darfEntscheiden · modus === null · disabled={!dateiGeprueft} |  |
| `kraftstoff.anfrage.kein-fahrzeug.hinweis` | kraftstoff/LeitstandAnfragen.jsx:539 | &lt;div> ⚠ {ohneFahrzeugText} | offen && darfEntscheiden · modus === "annehmen" · ohneFahrzeug | role |
| `kraftstoff.anfrage.unterkunft-pruefung.wahl` | kraftstoff/LeitstandAnfragen.jsx:572 | &lt;fieldset> &lt;legend className="lbl">{tt("Unterkunft-Prüfung (Pflicht vo | offen && darfEntscheiden · modus === "annehmen" · ukMussPruefen |  |
| `kraftstoff.anfrage.fahrer-hinweis.grund` | kraftstoff/LeitstandAnfragen.jsx:585 | &lt;input> | offen && darfEntscheiden · modus === "annehmen" · hinweise.length > 0 |  |
| `kraftstoff.anfragen.unterkunft-hinweise` | kraftstoff/LeitstandAnfragen.jsx:765 | &lt;span> 🏠 {ukHinweise} {tt("Unterkunft prüfen")} | ukHinweise > 0 |  |
| `kraftstoff.prognose-vorab` | kraftstoff/LeitstandAnfragen.jsx:782 | &lt;div> &lt;b className="tnum">{euro(prognose.vorab)} | prognose.hochrechnung != null && (prognose.bisher > 0 \|\| prognose.vorab > 0) · prognose.vorab > 0 |  |

### fuel › Leitstand › belege (12)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.doppelbeleg-signal` | kraftstoff/LeitstandBelege.jsx:66 | &lt;div> ⚠ {doppelSig.titel} — {doppelSig.text} | !(!doppelSig) (sonst return null) |  |
| `kraftstoff.beleg-pruefung` | kraftstoff/LeitstandBelege.jsx:110 | &lt;div> &lt;div className="kf-pruef-h">🔍 &lt;b>{tt("Prüfung")} |  | data-beleg |
| `kraftstoff.beleg-uebernehmen` | kraftstoff/LeitstandBelege.jsx:197 | &lt;button> ✓ {tt("Eingabe behalten")} ({euro(b.belegBetrag)}) | disabled={busy \|\| !darf} |  |
| `kraftstoff.beleg` | kraftstoff/LeitstandBelege.jsx:279 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">{a.nam… |  |  |
| `kraftstoff-belegverlust-zuruecknehmen` *(prop)* | kraftstoff/LeitstandBelege.jsx:326 | &lt;RevisionKnopf> titel=tt( | phase === "freigegeben" && a.belegVerlust · verlust && !verlust.zurueckgenommenAm | data-id |
| `kraftstoff-buchung-zuruecknehmen` *(prop)* | kraftstoff/LeitstandBelege.jsx:343 | &lt;RevisionKnopf> titel=tt( | fehlBuchung | data-id |
| `kraftstoff.beleg-erinnern` | kraftstoff/LeitstandBelege.jsx:353 | &lt;button> 🔔 {tt("Erinnern")}{a.beleg && a.beleg.erinnerungsStufe > 1 … | phase === "freigegeben" && !a.belegVerlust · disabled={busy} |  |
| `kraftstoff-pruefung-wieder-oeffnen` *(prop)* | kraftstoff/LeitstandBelege.jsx:392 | &lt;RevisionKnopf> titel=tt( | phase === "abgeschlossen" && a.beleg | data-id |
| `kraftstoff.belege-phase` | kraftstoff/LeitstandBelege.jsx:463 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{ic} | je Element von PHASEN_UI |  |
| `kraftstoff-tankbeleg-papierkorb` *(prop)* | kraftstoff/LeitstandBelege.jsx:506 | &lt;RevisionKnopf> titel=tt( | (lt.tankbelegPapierkorb \|\| []).length > 0 | data-id |
| `kraftstoff.salden` | kraftstoff/LeitstandBelege.jsx:565 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">€ |  |  |
| `kraftstoff.saldo` | kraftstoff/LeitstandBelege.jsx:570 | &lt;div> &lt;b className="kf-saldozeile-n">{s.name} | salden.length · je Element von salden |  |

### fuel › Leitstand › belege (Doppelbelege) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.doppelbelege` | kraftstoff/LeitstandDoppelbelege.jsx:70 | &lt;div> 🧾 {liste.length} {tt("Tankbeleg(e) als doppelt abgewiesen")… | !(!liste.length) (sonst return null) | role |

### fuel › Leitstand › bericht ; koordination (TeamleiterBereich) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff-abweichungen` | kraftstoff/KraftstoffAbweichungen.jsx:25 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("⚖… |  |  |

### fuel › Leitstand › einstellungen (4)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.einstellungen-toleranz` | kraftstoff/KraftstoffEinstellungen.jsx:54 | &lt;div> &lt;h3>{tt("Toleranz: Abweichung Schätzung ↔ Tankgeld")} |  |  |
| `kraftstoff.einstellungen-toleranz-speichern` | kraftstoff/KraftstoffEinstellungen.jsx:65 | &lt;button> {tt("Speichern")} | disabled={!darf \|\| busy \|\| !String(wert).trim() \|\| !gueltig} |  |
| `kraftstoff.einstellungen-weg-toleranz` | kraftstoff/WegToleranzEinstellung.jsx:49 | &lt;div> &lt;h3>{tt("Weg-Toleranz: Aufschlag auf die Kilometer des Vors… |  |  |
| `kraftstoff.einstellungen-weg-toleranz-speichern` | kraftstoff/WegToleranzEinstellung.jsx:63 | &lt;button> {tt("Speichern")} | disabled={!darf \|\| busy \|\| !String(wert).trim() \|\| !gueltig} |  |

### fuel › Leitstand › navigation (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.navi-zeile` | kraftstoff/KraftstoffNavigationsListe.jsx:78 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">{zeile… |  | data-id |

### fuel › Leitstand › rueck (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff-rueckzahlung-wieder-oeffnen` *(prop)* | kraftstoff/LeitstandRueckzahlungen.jsx:282 | &lt;RevisionKnopf> titel=tt( | erledigt.length > 0 · je Element von erledigt | data-id |

### fuel › Leitstand › verbrauch (8)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.verbrauch-quelle` | kraftstoff/VerbrauchWoche.jsx:47 | &lt;span> {`${wort} · ${zahl(v.l100)} l/100 km`} | !(!v \|\| v.quelle === VERBRAUCH_QUELLE.KEINE) (sonst return &lt;…>) |  |
| `kraftstoff.verbrauch-schwelle` | kraftstoff/VerbrauchWoche.jsx:90 | &lt;div> {tt("Alarmschwelle über der Wochenschätzung")}: {zahl(regel… | !(!regeln) (sonst return null) |  |
| `kraftstoff.verbrauch` | kraftstoff/VerbrauchWoche.jsx:140 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("⛽… |  |  |
| `kraftstoff.verbrauch-woche-wahl` | kraftstoff/VerbrauchWoche.jsx:145 | &lt;div> &lt;button type="button" className="btn-ghost sm" aria-label={… |  |  |
| `kraftstoff.verbrauch-tabelle` | kraftstoff/VerbrauchWoche.jsx:160 | &lt;div> &lt;table className="kfv-tab"> &lt;thead> &lt;tr> &lt;th scope="col">{t… | w && w.zeilen.length > 0 |  |
| `kraftstoff.verbrauch-zeile` | kraftstoff/VerbrauchWoche.jsx:176 | &lt;tr> &lt;th scope="row">&lt;span className="kfv-name">{z.name} | w && w.zeilen.length > 0 · je Element von w.zeilen |  |
| `kraftstoff.verbrauch-ueber` | kraftstoff/VerbrauchWoche.jsx:189 | &lt;span> ⚠ {tt("über der Schwelle")} | w && w.zeilen.length > 0 · je Element von w.zeilen · z.ueberSchwelle |  |
| `kraftstoff.verbrauch-alarm` | kraftstoff/VerbrauchWoche.jsx:242 | &lt;div> ⚠ {alarme.length} {tt("Mitarbeiter über der Wochenschätzung… | !(!alarme.length) (sonst return null) | role |

### fz* (Rahmen) (5)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fzzuord` | fuhrpark/FuhrparkBereich.jsx:2321 | &lt;div> &lt;ZuordnungTab fp={fp} mitarbeiter={ma} toast={toast} akteur… | !(fp.laedt) (sonst return &lt;…>) · case "fzzuord" |  |
| `fzprotokoll` | fuhrpark/FuhrparkBereich.jsx:2323 | &lt;div> &lt;ProtokollTab fp={fp} mitarbeiter={ma} toast={toast} drole=… | !(fp.laedt) (sonst return &lt;…>) · case "fzprotokoll" |  |
| `fzpostfach` | fuhrpark/FuhrparkBereich.jsx:2324 | &lt;div> &lt;PostfachTab fp={fp} toast={toast} drole={drole} akteur={ak… | !(fp.laedt) (sonst return &lt;…>) · case "fzpostfach" |  |
| `fzfuehrerschein` | fuhrpark/FuhrparkBereich.jsx:2325 | &lt;div> &lt;FuehrerscheinPanel fp={fp} mitarbeiter={ma} toast={toast} … | !(fp.laedt) (sonst return &lt;…>) · case "fzfuehrerschein" |  |
| `fzadac` | fuhrpark/FuhrparkBereich.jsx:2326 | &lt;div> &lt;AdacTab fp={fp} toast={toast} drole={drole} akteur={akteur… | !(fp.laedt) (sonst return &lt;…>) · case "fzadac" |  |

### fzadac (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fuhrpark-adac-bearbeiten` | fuhrpark/FuhrparkBereich.jsx:1462 | &lt;button> ✎ {tt("Bearbeiten")} | !(edit && edit.id === f.id) | data-id |
| `fuhrpark-adac-postfach` | fuhrpark/FuhrparkBereich.jsx:1463 | &lt;button> 📮 {tt("ADAC-Ausweis hochladen")} | !(edit && edit.id === f.id) | data-id |

### fzereignis (6)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fzereignis` | fuhrpark/FuhrparkBereich.jsx:1794 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("⚠… |  |  |
| `fuhrpark-ereignis-anlegen` | fuhrpark/FuhrparkBereich.jsx:1814 | &lt;div> &lt;div className="fp-form"> &lt;label className="lbl">{tt("Fahrz… | form |  |
| `fuhrpark-panne-erledigt` | fuhrpark/FuhrparkBereich.jsx:1848 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">{info.… | je Element von list | data-fuhrpark-key, data-id |
| `fuhrpark.fuhrpark.ereignis-loeschen` | fuhrpark/FuhrparkBereich.jsx:1858 | &lt;button> 🗑 | je Element von list |  |
| `fuhrpark-panne-schaetzen` | fuhrpark/FuhrparkBereich.jsx:1876 | &lt;button> 💶 {tt("Kosten schätzen")} | je Element von list · e.typ === "panne" && e.panneStatus · e.panneStatus === "gemeldet" | data-id |
| `fuhrpark-panne-leitung` | fuhrpark/FuhrparkBereich.jsx:1882 | &lt;button> ➡ {tt("Rechnung an die Leitung senden")} | je Element von list · e.typ === "panne" && e.panneStatus · e.panneStatus === "geschaetzt" | data-id |

### fzfahrten (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fzfahrten` | fuhrpark/FuhrparkBereich.jsx:1933 | &lt;div> &lt;section className="sec"> &lt;div className="sec-h">&lt;span clas… |  |  |
| `fuhrpark-fahrten` | fuhrpark/FuhrparkBereich.jsx:1984 | &lt;tr> &lt;td data-label={tt("Datum")}>{tagLbl(fa.datumIso)} | je Element von proFz · fahrten.length > 0 · je Element von fahrten | data-id |

### fzfuehrerschein (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fuhrpark-fuehrerschein-datenbank` | fuhrpark/FuhrparkBereich.jsx:1008 | &lt;tr> &lt;td className="b" data-l={tt("Mitarbeiter")}>{m.name} | je Element von liste | data-id |

### fzkosten (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fzkosten` | fuhrpark/FuhrparkBereich.jsx:2122 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("💶… |  |  |
| `fuhrpark-kfzkosten-erfassen` | fuhrpark/FuhrparkBereich.jsx:2145 | &lt;div> &lt;div className="fp-form"> &lt;label className="lbl">{tt("Koste… | form |  |
| `fuhrpark.fuhrpark.kfz-kosten-loeschen` | fuhrpark/FuhrparkBereich.jsx:2185 | &lt;button> 🗑 | je Element von rows | data-testid, data-id |

### fzliste (10)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fuhrpark-verbrauch-einstellungen` | fuhrpark/FuhrparkBereich.jsx:146 | &lt;div> &lt;label className="lbl">{tt("Auto l/100 km")} &lt;ZahlFeld clas… |  |  |
| `fp.effizienz` | fuhrpark/FuhrparkBereich.jsx:181 | &lt;div> &lt;div className="kf-item-z"> &lt;span className={"kf-chip " + (… | !(!e) (sonst return null) |  |
| `fp.effizienz-luecken` | fuhrpark/FuhrparkBereich.jsx:188 | &lt;div> {tt("nicht gemessen")}: {e.luecken.map((x) => tt(x)).join("… | !(!e) (sonst return null) · e.luecken.length > 0 |  |
| `fp.fahrzeug` | fuhrpark/FuhrparkBereich.jsx:210 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">&lt;Linie… |  |  |
| `fp.fahrzeug-bearbeiten` | fuhrpark/FuhrparkBereich.jsx:234 | &lt;button> ✎ {tt("Bearbeiten")} |  |  |
| `fuhrpark-fahrzeug-loeschen` | fuhrpark/FuhrparkBereich.jsx:235 | &lt;button> 🗑 {tt("Löschen")} |  | data-id |
| `fuhrpark-fahrzeug-anlegen` | fuhrpark/FuhrparkBereich.jsx:350 | &lt;div> &lt;div className="kf-item-h">&lt;b className="kf-item-t"> {f.id … |  |  |
| `fzliste` | fuhrpark/FuhrparkBereich.jsx:505 | &lt;div> {unnoetig.length > 0 && &lt;section className="sec" data-anker… |  |  |
| `fp.unnoetig` | fuhrpark/FuhrparkBereich.jsx:507 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("💡… | unnoetig.length > 0 |  |
| `fp.fahrzeuge` | fuhrpark/FuhrparkBereich.jsx:522 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🚙… |  |  |

### fzliste (Welches Fahrzeug) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fuhrpark-welches-fahrzeug` | fuhrpark/FuhrparkBereich.jsx:664 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🚐… | !(!fahrzeuge.length) (sonst return null) · !(!offen) (sonst return &lt;…>) |  |

### fzpostfach (Fahrzeug-Postfach) (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fuhrpark-postfach-hochladen` | fuhrpark/FuhrparkBereich.jsx:1163 | &lt;button> 📎 {busy ? tt("…") : tt("Dokument hochladen")} | disabled={busy} | data-id |
| `fuhrpark-postfach-oeffnen` | fuhrpark/FuhrparkBereich.jsx:1182 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">📄 {d.t… | je Element von dokumente | data-id |
| `fuhrpark-postfach-loeschen` | fuhrpark/FuhrparkBereich.jsx:1191 | &lt;button> 🗑 | je Element von dokumente | data-id |

### fzprotokoll (9)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fp.protokolle` | fuhrpark/FuhrparkBereich.jsx:1236 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("📝… | !(!liste.length) (sonst return null) |  |
| `fp.protokoll-unterschrift` | fuhrpark/FuhrparkBereich.jsx:1254 | &lt;button> ✍ {tt("Unterschrift")} | !(!liste.length) (sonst return null) · je Element von liste |  |
| `fuhrpark.fuhrpark.protokoll-widerrufen` | fuhrpark/FuhrparkBereich.jsx:1257 | &lt;button> ↩ {tt("Widerrufen")} | !(!liste.length) (sonst return null) · je Element von liste · darfWiderrufen && !p.widerrufen |  |
| `fp.anfragen` | fuhrpark/FuhrparkBereich.jsx:1289 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🙋… | offeneAnfragen.length > 0 |  |
| `fuhrpark-anfrage-beantworten` | fuhrpark/FuhrparkBereich.jsx:1312 | &lt;button> ✓ {tt("Beantworten")} | offeneAnfragen.length > 0 · je Element von offeneAnfragen | data-id |
| `fp.uebergabe` | fuhrpark/FuhrparkBereich.jsx:1318 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("📝… |  |  |
| `fuhrpark-protokoll-unterschreiben` | fuhrpark/FuhrparkBereich.jsx:1343 | &lt;button> 📝 {tt("Protokoll unterschreiben")} | je Element von fp.fahrzeuge | data-id |
| `fuhrpark-protokoll-papier-hochladen` | fuhrpark/FuhrparkBereich.jsx:1344 | &lt;button> 📥 {tt("Papier-Protokoll hochladen")} | je Element von fp.fahrzeuge | data-id |
| `fuhrpark-qr-drucken` | fuhrpark/FuhrparkBereich.jsx:1348 | &lt;button> 🖨 {tt("Fahrzeug-QR")} | je Element von fp.fahrzeuge | data-id |

### fzprotokoll / fzzuord (Sheet) ; ma-tab:profil (Fahrzeug) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fz-prot-ma-unbekannt` | fuhrpark/FahrzeugProtokollSheet.jsx:140 | &lt;span> {tt("Nicht in der Mitarbeiterliste — bitte einen Namen aus … | !maVorgabe · clean(maName) && !ma | role |

### fzversicherung (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fzversicherung` | fuhrpark/FuhrparkBereich.jsx:2046 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🛡… |  |  |
| `fuhrpark-versicherung-anlegen` | fuhrpark/FuhrparkBereich.jsx:2052 | &lt;div> &lt;div className="fp-form"> &lt;label className="lbl">{tt("Fahrz… | form |  |
| `fuhrpark-versicherung-loeschen` | fuhrpark/FuhrparkBereich.jsx:2066 | &lt;button> 🗑 | je Element von rows | data-id |

### fzwartung (4)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fzwartung` | fuhrpark/FuhrparkBereich.jsx:1572 | &lt;div> &lt;section className="sec" data-anker="fp.tuev-faellig"> &lt;div… |  |  |
| `fp.tuev-faellig` | fuhrpark/FuhrparkBereich.jsx:1573 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("⏰… |  |  |
| `fp.tuev-alle` | fuhrpark/FuhrparkBereich.jsx:1601 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("📋… |  |  |
| `fuhrpark-tuev-waechter` | fuhrpark/FuhrparkBereich.jsx:1623 | &lt;td> {w && &lt;span className={"kf-chip " + w.farbe}>{w.stufe === "… | je Element von alle | data-label, data-id |

### fzzuord (5)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `fuhrpark-zuordnen-periode` | fuhrpark/FuhrparkBereich.jsx:870 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">&lt;Linie… |  | data-id |
| `fuhrpark-zuordnen-sofort` | fuhrpark/FuhrparkBereich.jsx:885 | &lt;div> &lt;label className="lbl">{tt("Aktueller Fahrer (sofort)")} |  | data-id |
| `fuhrpark.fuhrpark.zuordnung-periode-speichern` | fuhrpark/FuhrparkBereich.jsx:911 | &lt;button> ✓ {tt("Periode speichern")} | !(!periodeOffen) · disabled={busy} |  |
| `fuhrpark-periode-bearbeiten` | fuhrpark/FuhrparkBereich.jsx:920 | &lt;div> {editId === z.id ? &lt;> &lt;b>{z.mitarbeiterName \|\| (z.mitarbeit… | historie · je Element von eintraege | data-id |
| `fuhrpark-periode-loeschen` | fuhrpark/FuhrparkBereich.jsx:937 | &lt;button> 🗑 {tt("löschen")} | historie · je Element von eintraege · !(editId === z.id) | data-id |

### ma-tab:antr › Kraftstoff (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.meine-anfragen` | kraftstoff/KraftstoffBereich.jsx:28 | &lt;button> ⛽ {tt("Meine Anfragen")} |  |  |
| `kraftstoff.neue-anfrage` | kraftstoff/KraftstoffBereich.jsx:29 | &lt;button> + {tt("Neue Anfrage")} | disabled={nurLesen} |  |

### ma-tab:antr › Kraftstoff (kraftstoff-meine-woche) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.meine-woche` | kraftstoff/VerbrauchMeineWoche.jsx:78 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("⛽… | !(weeksQ.isLoading) (sonst return null) |  |

### ma-tab:antr › Kraftstoff › liste (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `mitarbeiter-kraftstoff-beleg` | kraftstoff/MeineAnfragen.jsx:470 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t"> {a.be… | je Element von anfragen | data-id, data-baustelle, data-datum |

### ma-tab:antr › Kraftstoff › neu (Stepper) (16)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kraftstoff.treffpunkt-uebernehmen` | kraftstoff/KraftstoffAnfrage.jsx:119 | &lt;button> ↩ {tt("Treffpunkt der Baustelle übernehmen")} | !(!vorschlag) (sonst return null) |  |
| `kraftstoff.ziel-aus-treffpunkt` | kraftstoff/KraftstoffAnfrage.jsx:132 | &lt;div> 📍 &lt;b>{tt("aus dem Wochenplan (Treffpunkt)")} | quelle === ZIEL_QUELLE.treffpunkt (früher return) |  |
| `kraftstoff.treffpunkt-wird-aufgeloest` | kraftstoff/KraftstoffAnfrage.jsx:139 | &lt;div> ⏳ {tt("Adresse zum Treffpunkt-Link wird gesucht …")} | !(quelle === ZIEL_QUELLE.treffpunkt) (sonst return &lt;…>) · !(quelle === ZIEL_QUELLE.manuell) (sonst return null) · lauf && lauf.status === "laedt" (früher return) |  |
| `kraftstoff.treffpunkt-link-fehler` | kraftstoff/KraftstoffAnfrage.jsx:142 | &lt;div> {tt("Treffpunkt-Link konnte nicht in eine Adresse umgewande… | !(quelle === ZIEL_QUELLE.treffpunkt) (sonst return &lt;…>) · !(quelle === ZIEL_QUELLE.manuell) (sonst return null) · !(lauf && lauf.status === "laedt") (sonst return &lt;…>) · lauf && lauf.status === "fehler" (früher return) |  |
| `kraftstoff.treffpunkt-link-oeffnen` | kraftstoff/KraftstoffAnfrage.jsx:145 | &lt;a> 🗺 {tt("Link öffnen")} | !(quelle === ZIEL_QUELLE.treffpunkt) (sonst return &lt;…>) · !(quelle === ZIEL_QUELLE.manuell) (sonst return null) · !(lauf && lauf.status === "laedt") (sonst return &lt;…>) · lauf && lauf.status === "fehler" (früher return) · lauf.url |  |
| `kraftstoff.treffpunkt-keine-adresse` | kraftstoff/KraftstoffAnfrage.jsx:151 | &lt;div> {tt("Treffpunkt im Wochenplan")}: „{text}“ — {tt("keine Adr… | !(quelle === ZIEL_QUELLE.treffpunkt) (sonst return &lt;…>) · !(quelle === ZIEL_QUELLE.manuell) (sonst return null) · !(lauf && lauf.status === "laedt") (sonst return &lt;…>) · !(lauf && lauf.status === "fehler") (sonst return &lt;…>) · !(!r \|\| treffpunktZiel |  |
| `kraftstoff.ziel-aus-eingabe` | kraftstoff/KraftstoffAnfrage.jsx:163 | &lt;div> ✎ {tt("Ziel stammt aus deiner Eingabe, nicht aus der neuen … | !(!v) (sonst return null) |  |
| `kraftstoff.ziel-schicht-uebernehmen` | kraftstoff/KraftstoffAnfrage.jsx:166 | &lt;button> ↩ {v.zielQuelle === ZIEL_QUELLE.treffpunkt ? tt("Treffpunkt… | !(!v) (sonst return null) |  |
| `kraftstoff.motiv-schicht` | kraftstoff/KraftstoffAnfrage.jsx:701 | &lt;button> 🛠 &lt;b>{tt("Schicht")} | schritt === 1 |  |
| `kraftstoff.motiv-${m.id}` *(dyn.)* *(ausdruck)*<br>→ `kraftstoff.motiv-materialabholung`, `kraftstoff.motiv-werkstatt`, `kraftstoff.motiv-buero`, `kraftstoff.motiv-sonstiges` | kraftstoff/KraftstoffAnfrage.jsx:714 | &lt;button> {tt(m.wort)} | schritt === 1 · je Element von FAHRT_MOTIVE | aria-pressed |
| `kraftstoff.schicht-heute` | kraftstoff/KraftstoffAnfrage.jsx:724 | &lt;div> &lt;span className="kfs-heute-t">{tt("Heute geplant")} | schritt === 1 · !entwurf.besonderheit · heuteSchicht && entwurf.schichtId !== heuteSchicht.schichtId |  |
| `kraftstoff.schicht-heute-uebernehmen` | kraftstoff/KraftstoffAnfrage.jsx:727 | &lt;button> {tt("Diese Schicht bestätigen")} | schritt === 1 · !entwurf.besonderheit · heuteSchicht && entwurf.schichtId !== heuteSchicht.schichtId |  |
| `kraftstoff.schicht` | kraftstoff/KraftstoffAnfrage.jsx:743 | &lt;button> &lt;span className="kfs-sd">&lt;b>{dateLabel(s.datum)} | schritt === 1 · !entwurf.besonderheit · je Element von schichten | data-baustelle, data-datum |
| `kraftstoff.besonderheit-ziel` | kraftstoff/KraftstoffAnfrage.jsx:805 | &lt;input> &lt;AdressVorschlag wert={entwurf.zielAdresse} signal={adrSuch… | schritt === 1 · !(!entwurf.besonderheit) |  |
| `kraftstoff.start-adresse` | kraftstoff/KraftstoffAnfrage.jsx:826 | &lt;input> &lt;AdressVorschlag wert={entwurf.startAdresse} signal={adrSuc… | schritt === 2 |  |
| `kraftstoff.ziel-adresse` | kraftstoff/KraftstoffAnfrage.jsx:841 | &lt;input> &lt;AdressVorschlag wert={entwurf.zielAdresse} signal={adrSuch… | schritt === 2 |  |

### plan (indicateur FG) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `plan.fg-indikator` | fahrgemeinschaft/FgSchichtIndikator.jsx:33 | &lt;span> 🧩 {wort} | !(ind.zustand === INDIKATOR_ZUSTAND.KEIN_PLAN) (sonst return null) |  |

## `data-testid` du périmètre (7)

| Nom | Fichier:ligne | Écran | Élément | Garde de rendu |
|---|---|---|---|---|
| `fg.nur-lesen` | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:546 | fahrgemeinschaft | &lt;div> {tt(FG_NUR_LESEN)} | seg === "fahrten" · !darfIchSchreiben |
| `fg.nur-lesen` | fahrgemeinschaft/FgNichtOptimiert.jsx:116 | fahrgemeinschaft › nichtoptimiert | &lt;div> {tt(FG_NUR_LESEN)} | je Element von erkannt · !(darfIchSchreiben) |
| `fg.nur-lesen` | fahrgemeinschaft/FgStatistik.jsx:182 | fahrgemeinschaft › statistik | &lt;span> {tt(FG_NUR_LESEN)} | !form · !(darfIchSchreiben) |
| `fg.plan-nicht-geladen` | fahrgemeinschaft/FgVorschlaege.jsx:256 | fahrgemeinschaft › vorschlaege | &lt;div> ⚠ {tt(FG_PLAN_NICHT_GELADEN)} | !planGeladen |
| `fg.nur-lesen` | fahrgemeinschaft/FgVorschlaege.jsx:350 | fahrgemeinschaft › vorschlaege | &lt;span> {tt(FG_NUR_LESEN)} | je Element von tagesVorschlaege · !darfIchSchreiben |
| `fuhrpark-kfzkosten-loeschen` | fuhrpark/FuhrparkBereich.jsx:2185 | fzkosten | &lt;button> 🗑 | je Element von rows |
| `kf-belegdifferenzen` | kraftstoff/LeitstandRueckzahlungen.jsx:193 | fuel › Leitstand › rueck | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{se |  |

## `data-geste` du périmètre (9)

| Nom | Fichier:ligne | Écran | Élément | Garde de rendu |
|---|---|---|---|---|
| `durchfuehrung-zuruecknehmen` | fahrgemeinschaft/FgVorschlaege.jsx:479 | fahrgemeinschaft › vorschlaege | &lt;button> ↩ {tt("Durchführung zurücknehmen")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && f.status === "Bestätigt" && f.durchgefuehrt |
| `bestaetigung-zuruecknehmen` | fahrgemeinschaft/FgVorschlaege.jsx:490 | fahrgemeinschaft › vorschlaege | &lt;button> ↩ {tt("Bestätigung zurücknehmen")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && f.status === "Bestätigt" |
| `ablehnung-aufheben` | fahrgemeinschaft/FgVorschlaege.jsx:499 | fahrgemeinschaft › vorschlaege | &lt;button> ↩ {tt("Ablehnung aufheben (mit Grund)")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && f.status === "Abgelehnt" |
| `wieder-aktivieren` | fahrgemeinschaft/FgVorschlaege.jsx:507 | fahrgemeinschaft › vorschlaege | &lt;button> ↺ {tt("wieder aktivieren")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && (f.status === "Beendet" \|\| f.status === "Änderung erforderlich" \|\| f.status === "Problem" ) |
| `fahrer-wechseln` | fahrgemeinschaft/FgVorschlaege.jsx:516 | fahrgemeinschaft › vorschlaege | &lt;button> 🔁 {tt("Fahrer wechseln")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && (f.status === "Bestätigt" \|\| f.status === "Änderung erforderlich" \|\| f.status === "Problem" ) |
| `durchgefuehrt` | fahrgemeinschaft/FgVorschlaege.jsx:559 | fahrgemeinschaft › vorschlaege | &lt;button> ✓ {tt("durchgeführt")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && f.status === "Bestätigt" && !f.durchgefuehrt · disabled={!!fgDurchfuehrungFehler(f, berlinTag(new Date()))} |
| `treffpunkt-aendern` | fahrgemeinschaft/FgVorschlaege.jsx:579 | fahrgemeinschaft › vorschlaege | &lt;button> ✏ {tt("ändern")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && f.status === "Bestätigt" |
| `problem-melden` | fahrgemeinschaft/FgVorschlaege.jsx:596 | fahrgemeinschaft › vorschlaege | &lt;button> ⚠ {tt("Problem melden")} | tagesFgs.length > 0 · je Element von tagesFgs · darfIchSchreiben && f.status === "Bestätigt" |
| `beenden` | fahrgemeinschaft/FgVorschlaege.jsx:636 | fahrgemeinschaft › vorschlaege | &lt;button> ⏹ {tt("beenden")} | tagesFgs.length > 0 · je Element von tagesFgs · (f.status === "Bestätigt" \|\| f.status === "Problem") && darfIchSchreiben |

## `id` du périmètre (5)

| Nom | Fichier:ligne | Écran | Élément | Garde de rendu |
|---|---|---|---|---|
| `fg-baustellen` | fahrgemeinschaft/FahrgemeinschaftBereich.jsx:553 | fahrgemeinschaft | &lt;datalist> {baustellen.map((b) => &lt;option key={b} value={b}  | seg === "fahrten" · darfIchSchreiben |
| `fz-prot-ma` | fuhrpark/FahrzeugProtokollSheet.jsx:139 | fzprotokoll / fzzuord (Sheet) ; ma-tab:profil (Fahrzeug) | &lt;datalist> {(mitarbeiter \|\| []).map((m) => &lt;option key={m.id | !maVorgabe |
| `kf-adr-liste` | kraftstoff/KraftstoffAnfrage.jsx:691 | ma-tab:antr › Kraftstoff › neu (Stepper) | &lt;datalist> {vorschlaege.map((v) => &lt;option key={v} value={v} |  |
| `kf-einst-toleranz-feld` | kraftstoff/KraftstoffEinstellungen.jsx:61 | fuel › Leitstand › einstellungen | &lt;ZahlFeld> &lt;span className="kfv-klein">% | disabled={!darf \|\| busy} |
| `kf-einst-weg-toleranz-feld` | kraftstoff/WegToleranzEinstellung.jsx:59 | fuel › Leitstand › einstellungen | &lt;ZahlFeld> &lt;span className="kfv-klein">% | disabled={!darf \|\| busy} |

## Recettes d'écran (33)

`scripts/v10/lauf4/ecran/rezepte/*.json` retenues : écran du domaine (fuel, fz*, fahrgemeinschaft, ma › Kraftstoff/Fahrgemeinschaft), famille d'un dépôt du domaine (kraftstoff/fuhrpark/fahrgemeinschaft/fg*/tankbeleg), ou ancre du domaine citée.

| Famille | Écran | Ancres citées (✓ présente / ✗ absente) | Pas CSS seuls | Toutes présentes |
|---|---|---|---|---|
| rz-ks-freigabe | fuel | `kraftstoff.leitstand` ✓, `kraftstoff.anfrage` ✓, `kraftstoff.anfrage.annehmen` ✓ | 0 | oui |
| rz-ma-kraftstoff-anfrage | ma:antr | `ma-antrag-kraftstoff` ✓, `kraftstoff.neue-anfrage` ✓, `kraftstoff.schicht` ✓, `kraftstoff.start-adresse` ✓, `kraftstoff.ziel-adresse` ✓, `mitarbeiter-kraftstoff-anfrage` ✗, `mitarbeiter-kraftstoff-beleg` ✓ | 4 | **non** |
| tor-fahrgemeinschaftRepository-anlegen | fahrgemeinschaft | — | 10 | oui |
| tor-fahrgemeinschaftenRepository-ablehnen | fahrgemeinschaft | `fg.reiter-vorschlaege` ✓, `fg.vorschlag` ✓, `fg.vorschlag-ablehnen` ✓ | 3 | oui |
| tor-fahrgemeinschaftenRepository-aktualitaetPruefen | fahrgemeinschaft | `fg.reiter-vorschlaege` ✓, `fg.vorschlaege` ✓ | 1 | oui |
| tor-fahrgemeinschaftenRepository-bestaetigen | fahrgemeinschaft | `fg.reiter-vorschlaege` ✓, `fg.vorschlag` ✓, `fg.vorschlag-bestaetigen` ✓, `fg.bestaetigen` ✓ | 1 | oui |
| tor-fahrgemeinschaftenRepository-empfangBestaetigen | ma/profil | — | 1 | oui |
| tor-fahrgemeinschaftenRepository-empfangZurueckziehen | ma/profil | — | 3 | oui |
| tor-fahrgemeinschaftenRepository-mitfahrtAbsagen | ma/profil | — | 3 | oui |
| tor-fgProblemRepository-geklaert | fahrgemeinschaft | `fg.reiter-probleme` ✓, `fg-problem-klaeren` ✓ | 2 | oui |
| tor-fgProblemRepository-wiederOeffnen | fahrgemeinschaft | `fg.reiter-probleme` ✓, `fg-problem-wieder-oeffnen` ✓ | 2 | oui |
| tor-fgRegelnRepository-setzen | fahrgemeinschaft | `fg.reiter-statistik` ✓ | 10 | oui |
| tor-fgVorschlagRepository-speichern | fahrgemeinschaft | `fg.reiter-vorschlaege` ✓, `fg.baustelle-wahl` ✓, `fg.analyse` ✓ | 1 | oui |
| tor-fuhrparkRepository-einstellungenSpeichern | fzliste | — | 4 | oui |
| tor-fuhrparkRepository-ereignisLoeschen | fzereignis | `fuhrpark.fuhrpark.ereignis-loeschen` ✓ | 2 | oui |
| tor-fuhrparkRepository-ereignisSpeichern | fzereignis | — | 7 | oui |
| tor-fuhrparkRepository-fahrzeugAnfrageStellen | ma/profil | `ma-anfrage-grund` ✓ | 2 | oui |
| tor-fuhrparkRepository-fuehrerscheinSetzen | fzfuehrerschein | `fuhrpark-fuehrerschein-datenbank` ✓ | 0 | oui |
| tor-fuhrparkRepository-kfzKostenLoeschen | fzkosten | `fuhrpark.fuhrpark.kfz-kosten-loeschen` ✓ | 2 | oui |
| tor-fuhrparkRepository-kfzKostenSpeichern | fzkosten | — | 7 | oui |
| tor-fuhrparkRepository-loeschen | fzliste | `fuhrpark-fahrzeug-loeschen` ✓ | 2 | oui |
| tor-fuhrparkRepository-panneMelden | ma/profil | — | 3 | oui |
| tor-fuhrparkRepository-speichern | fzliste | `fp.fahrzeuge` ✓, `fuhrpark-fahrzeug-anlegen` ✓ | 0 | oui |
| tor-fuhrparkRepository-zuordnen | fzzuord | `fuhrpark-zuordnen-sofort` ✓ | 0 | oui |
| tor-kraftstoffRepository-lohnabzugVorschlagen | fuel | `kraftstoff.leitstand` ✓, `kraftstoff.reiter-belege` ✓, `kraftstoff.saldo` ✓ | 0 | oui |
| tor-kraftstoffRepository-rueckzahlungAnfordern | fuel | `kraftstoff.leitstand` ✓, `kraftstoff.reiter-rueck` ✓ | 1 | oui |
| tor-kraftstoffRepository-verbrauchRegelnSpeichern | fuel | `kraftstoff.leitstand` ✓, `kraftstoff.reiter-einstellungen` ✓, `kraftstoff.einstellungen-toleranz` ✓, `kf-einst-toleranz-feld` ✓, `kraftstoff.einstellungen-toleranz-speichern` ✓ | 0 | oui |
| tor-kraftstoffRepository-wegToleranzSpeichern | fuel | `kraftstoff.leitstand` ✓, `kraftstoff.reiter-einstellungen` ✓, `kraftstoff.einstellungen-weg-toleranz` ✓, `kf-einst-weg-toleranz-feld` ✓, `kraftstoff.einstellungen-weg-toleranz-speichern` ✓ | 0 | oui |
| tor-lnManagementRepository-tankbelegAufheben | ln | `ln.ln-management.tankbeleg-aufheben` ✓ | 3 | oui |
| tor-lnManagementRepository-tankbelegDateiLoeschen | ln | `ln.ln-management.tankbeleg-datei-loeschen` ✓ | 3 | oui |
| tor-lnManagementRepository-tankbelegZuordnen | ln | `ln.ln-management.tankbeleg-karte` ✓ | 1 | oui |
| tor-lnManagementRepository-tankbelegZuordnungFreigeben | ln | `ln.ln-management.tankbeleg-zuordnung-freigeben` ✓ | 1 | oui |
| tor-lnManagementRepository-tankbelegZuordnungVerwerfen | ln | `ln.ln-management.tankbeleg-zuordnung-verwerfen` ✓ | 3 | oui |

## Lectures Drehbuch (1617)

Source : docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.json (/root/wt-gs), lesen[] dont l'écran est du domaine (fuel, fz*, fahrgemeinschaft, ma-tab Kraftstoff/Fahrgemeinschaft, kraftstoff-*, plan (indicateur FG)) ou dont l'ancre est du domaine. 1531 lectures sur un écran du domaine, 1096 sur une ancre du domaine.

| Ancre | Lectures | Présente | Du domaine |
|---|---|---|---|
| `fg.vorschlag` | 155 | oui | oui |
| `kraftstoff.schicht-heute` | 79 | oui | oui |
| `kraftstoff-annehmen` | 66 | **non** | non |
| `einsatzleiter-fg-fahrer-fehlt` | 61 | oui | oui |
| `mitarbeiter-fahrgemeinschaft` | 58 | oui | non |
| `kraftstoff-tankbeleg-pruefen` | 51 | **non** | non |
| `fp.fahrzeug` | 50 | oui | oui |
| `fuhrpark-kfzkosten-erfassen` | 46 | oui | oui |
| `kraftstoff.meine-anfragen` | 41 | oui | oui |
| `plan.fg-indikator` | 35 | oui | oui |
| `fg.vorschlaege` | 32 | oui | oui |
| `mitarbeiter-kraftstoff-beleg` | 31 | oui | oui |
| `fg.reiter-fahrten` | 30 | oui | oui |
| `kraftstoff.reiter-belege` | 28 | oui | oui |
| `fuel` | 26 | **non** | non |
| `kraftstoff.saldo` | 25 | oui | oui |
| `fg-analyse` | 24 | **non** | non |
| `kraftstoff.reiter-anfragen` | 20 | oui | oui |
| `fahrgemeinschaft` | 18 | **non** | non |
| `fuhrpark-zuordnen-sofort` | 16 | oui | oui |
| `fg.reiter-probleme` | 16 | oui | oui |
| `kraftstoff-lohnabzug-vorschlagen` | 16 | **non** | non |
| `fuhrpark-fahrten` | 14 | oui | oui |
| `kraftstoff.doppelbelege` | 14 | oui | oui |
| `fg-fahrt-anlegen` | 13 | **non** | non |
| `fg-einsteigen` | 13 | **non** | non |
| `fzliste` | 12 | oui | oui |
| `fuhrpark-panne-leitung` | 12 | oui | oui |
| `fuhrpark-zuordnen-periode` | 12 | oui | oui |
| `fuhrpark-fuehrerschein-datenbank` | 11 | oui | oui |
| `fuhrpark-protokoll-unterschreiben` | 11 | oui | oui |
| `kraftstoff-ablehnen` | 11 | **non** | non |
| `fuhrpark-ereignis-anlegen` | 11 | oui | oui |
| `fp.tuev-faellig` | 11 | oui | oui |
| `fzkosten` | 10 | oui | oui |
| `kraftstoff-erinnern` | 10 | **non** | non |
| `fuhrpark-protokoll-widerrufen` | 10 | **non** | non |
| `fg-problem-klaeren` | 10 | oui | oui |
| `fuhrpark-postfach-oeffnen` | 10 | oui | oui |
| `kraftstoff-belegverlust` | 9 | **non** | non |
| `kraftstoff-belegverlust-zuruecknehmen` | 9 | oui | oui |
| `kraftstoff-wieder-oeffnen` | 9 | **non** | non |
| `fuhrpark-anfrage-beantworten` | 9 | oui | oui |
| `kraftstoff-rueckzahlung-erledigen` | 9 | **non** | non |
| `kraftstoff-nicht-zurueckgezahlt` | 9 | **non** | non |
| `kraftstoff-rueckzahlung-wieder-oeffnen` | 9 | oui | oui |
| `fuhrpark-versicherung-anlegen` | 9 | oui | oui |
| `kraftstoff-tankbeleg-papierkorb` | 9 | oui | oui |
| `kraftstoff-freigabe-korrigieren` | 8 | **non** | non |
| `kraftstoff.verbrauch` | 8 | oui | oui |
| `fg-problem-wieder-oeffnen` | 8 | oui | oui |
| `kraftstoff-buchung-zuruecknehmen` | 8 | oui | oui |
| `kraftstoff-pruefung-wieder-oeffnen` | 8 | oui | oui |
| `fuhrpark-fahrzeug-anlegen` | 8 | oui | oui |
| `fuhrpark.fuhrpark.kfz-kosten-loeschen` | 8 | oui | oui |
| `fuhrpark-fahrzeug-loeschen` | 8 | oui | oui |
| `fg-fahrt-wiederherstellen` | 8 | **non** | non |
| `fg-problem-melden-vorschlaege` | 8 | **non** | non |
| `fuhrpark-periode-bearbeiten` | 8 | oui | oui |
| `kfv-r3` | 8 | **non** | non |
| `fg-bestaetigen` | 7 | **non** | non |
| `fg-ablehnen` | 7 | **non** | non |
| `fg-bestaetigung-aufheben` | 7 | **non** | non |
| `fg-ablehnung-aufheben` | 7 | **non** | non |
| `fuhrpark-panne-schaetzen` | 7 | oui | oui |
| `fg-durchgefuehrt` | 7 | **non** | non |
| `fuhrpark-postfach-hochladen` | 7 | oui | oui |
| `kraftstoff-aufrechnung` | 7 | **non** | non |
| `kraftstoff-rueckzahlung-anfordern` | 7 | **non** | non |
| `fuhrpark.fuhrpark.ereignis-loeschen` | 7 | oui | oui |
| `fuhrpark-postfach-loeschen` | 7 | oui | oui |
| `fp.unnoetig` | 7 | oui | oui |
| `fg-regeln` | 7 | **non** | non |
| `fg-fahrt-loeschen` | 7 | **non** | non |
| `fuhrpark-versicherung-loeschen` | 7 | oui | oui |
| `fg-treffpunkt-aendern` | 7 | **non** | non |
| `fuhrpark-verbrauch-einstellungen` | 7 | oui | oui |
| `fuhrpark-periode-loeschen` | 7 | oui | oui |
| `kraftstoff.leitstand` | 7 | oui | oui |
| `schale-glocke` | 7 | oui | non |
| `fzversicherung` | 6 | oui | oui |
| `fuhrpark-panne-erledigt` | 6 | oui | oui |
| `fg-aussteigen` | 6 | **non** | non |
| `kraftstoff.beleg` | 6 | oui | oui |
| `fzzuord` | 5 | oui | oui |
| `fzadac` | 5 | oui | oui |
| `fzwartung` | 5 | oui | oui |
| `fzereignis` | 5 | oui | oui |
| `fg-nicht-optimiert` | 5 | oui | oui |
| `fp.fahrzeuge` | 5 | oui | oui |
| `fzprotokoll` | 4 | oui | oui |
| `fzfuehrerschein` | 4 | oui | oui |
| `fzfahrten` | 4 | oui | oui |
| `kfv-mein-zahlen` | 4 | **non** | non |
| `kraftstoff-abweichungen` | 4 | oui | oui |
| `kraftstoff.anfrage.unterkunft-pruefung` | 4 | oui | oui |
| `kraftstoff-fuhrpark-lecture` | 4 | **non** | non |
| `kraftstoff-whatsapp-bericht` | 4 | **non** | non |
| `kraftstoff.anfrage` | 4 | oui | oui |
| `kraftstoff.verbrauch-zeile` | 4 | oui | oui |
| `schale-glocke-panel` | 4 | oui | non |
| `fg.reiter-statistik` | 3 | oui | oui |
| `kraftstoff.meine-woche` | 3 | oui | oui |
| `tutorial.leiste` | 3 | oui | non |
| `tutorial.halo` | 3 | oui | non |
| `tutorial.stand` | 3 | oui | non |
| `tutorial.ende` | 3 | oui | non |
| `kraftstoff-auswertung-berechnen` | 3 | **non** | non |
| `kraftstoff-zuordnung-manuell` | 3 | **non** | non |
| `fzpostfach` | 3 | oui | oui |
| `fuhrpark-tuev-waechter` | 3 | oui | oui |
| `fg.vorschlag-bestaetigen` | 3 | oui | oui |
| `hoch474-fuel` | 3 | **non** | non |
| `hoch474-fahrgemeinschaft` | 3 | **non** | non |
| `hoch474-fzzuord` | 3 | **non** | non |
| `hoch474-fzprotokoll` | 3 | **non** | non |
| `fp.tuev-alle` | 3 | oui | oui |
| `kraftstoff.verbrauch-quelle` | 3 | oui | oui |
| `kfa-r2` | 2 | **non** | non |
| `fuhrpark-welches-fahrzeug` | 2 | oui | oui |
| `fuhrpark-adac-postfach` | 2 | oui | oui |
| `fg.reiter-nichtoptimiert` | 2 | oui | oui |
| `fg.reiter-vorschlaege` | 2 | oui | oui |
| `kraftstoff.beleg-erinnern` | 2 | oui | oui |
| `kraftstoff.neue-anfrage` | 2 | oui | oui |
| `hoch474-fzfahrten` | 2 | **non** | non |
| `kraftstoff.salden` | 2 | oui | oui |
| `kraftstoff.verbrauch-tabelle` | 2 | oui | oui |
| `fp.uebergabe` | 2 | oui | oui |
| `kraftstoff-zuordnung-auto` | 1 | **non** | non |
| `kraftstoff.anfrage.annehmen` | 1 | oui | oui |
| `fuhrpark-protokoll-papier-hochladen` | 1 | oui | oui |
| `fuhrpark-qr-drucken` | 1 | oui | oui |
| `fuhrpark-adac-bearbeiten` | 1 | oui | oui |
| `kraftstoff-parametres` | 1 | **non** | non |
| `kraftstoff-zuordnung-aufheben` | 1 | **non** | non |
| `kraftstoff-bericht` | 1 | **non** | non |
| `fp.protokolle` | 1 | oui | oui |
| `kraftstoff.belege-phase` | 1 | oui | oui |

## Ancres citées absentes à 40211a70b (46)

Ni dans le code à 40211a70b (data-anker/testid/geste/id, props, tables), ni gabarit du domaine, ni résolues par ANKER-RESOLUTION-LAUF3.json. Ce sont surtout des noms de fiches (`kraftstoff-annehmen`, `fg-analyse`…) ou des noms de vue (`fuel`, `fahrgemeinschaft`, `hoch474-*`) : la refonte n'a pas à les créer, mais ne doit pas compter leurs échecs comme une régression.

| Ancre | Citée par | Total |
|---|---|---|
| `kraftstoff-annehmen` | drehbuch: 66 | 66 |
| `kraftstoff-tankbeleg-pruefen` | drehbuch: 51 | 51 |
| `fuel` | drehbuch: 26 | 26 |
| `fg-analyse` | drehbuch: 24 | 24 |
| `fahrgemeinschaft` | drehbuch: 18 | 18 |
| `kraftstoff-lohnabzug-vorschlagen` | drehbuch: 16 | 16 |
| `fg-einsteigen` | drehbuch: 13 | 13 |
| `fg-fahrt-anlegen` | drehbuch: 13 | 13 |
| `kraftstoff-ablehnen` | drehbuch: 11 | 11 |
| `fuhrpark-protokoll-widerrufen` | drehbuch: 10 | 10 |
| `kraftstoff-erinnern` | drehbuch: 10 | 10 |
| `kraftstoff-belegverlust` | drehbuch: 9 | 9 |
| `kraftstoff-nicht-zurueckgezahlt` | drehbuch: 9 | 9 |
| `kraftstoff-rueckzahlung-erledigen` | drehbuch: 9 | 9 |
| `kraftstoff-wieder-oeffnen` | drehbuch: 9 | 9 |
| `fg-fahrt-wiederherstellen` | drehbuch: 8 | 8 |
| `fg-problem-melden-vorschlaege` | drehbuch: 8 | 8 |
| `kfv-r3` | drehbuch: 8 | 8 |
| `kraftstoff-freigabe-korrigieren` | drehbuch: 8 | 8 |
| `fg-ablehnen` | drehbuch: 7 | 7 |
| `fg-ablehnung-aufheben` | drehbuch: 7 | 7 |
| `fg-bestaetigen` | drehbuch: 7 | 7 |
| `fg-bestaetigung-aufheben` | drehbuch: 7 | 7 |
| `fg-durchgefuehrt` | drehbuch: 7 | 7 |
| `fg-fahrt-loeschen` | drehbuch: 7 | 7 |
| `fg-regeln` | drehbuch: 7 | 7 |
| `fg-treffpunkt-aendern` | drehbuch: 7 | 7 |
| `kraftstoff-aufrechnung` | drehbuch: 7 | 7 |
| `kraftstoff-rueckzahlung-anfordern` | drehbuch: 7 | 7 |
| `fg-aussteigen` | drehbuch: 6 | 6 |
| `kfv-mein-zahlen` | drehbuch: 4 | 4 |
| `kraftstoff-fuhrpark-lecture` | drehbuch: 4 | 4 |
| `kraftstoff-whatsapp-bericht` | drehbuch: 4 | 4 |
| `hoch474-fahrgemeinschaft` | drehbuch: 3 | 3 |
| `hoch474-fuel` | drehbuch: 3 | 3 |
| `hoch474-fzprotokoll` | drehbuch: 3 | 3 |
| `hoch474-fzzuord` | drehbuch: 3 | 3 |
| `kraftstoff-auswertung-berechnen` | drehbuch: 3 | 3 |
| `kraftstoff-zuordnung-manuell` | drehbuch: 3 | 3 |
| `hoch474-fzfahrten` | drehbuch: 2 | 2 |
| `kfa-r2` | drehbuch: 2 | 2 |
| `kraftstoff-bericht` | drehbuch: 1 | 1 |
| `kraftstoff-parametres` | drehbuch: 1 | 1 |
| `kraftstoff-zuordnung-aufheben` | drehbuch: 1 | 1 |
| `kraftstoff-zuordnung-auto` | drehbuch: 1 | 1 |
| `mitarbeiter-kraftstoff-anfrage` | rezept:rz-ma-kraftstoff-anfrage: 1 | 1 |

## Ancres apparentées hors périmètre (information)

Posées dans d'autres domaines (Mitarbeiter-App, Lohn, Dateien, Stammdaten, Unterkunft) ; non comptées dans `anker`, à ne pas toucher par la refonte Fuhrpark.

| Ancre | Lieu |
|---|---|
| `fuhrpark-qr-selfservice-ma` | src/legacy/App.jsx:20428 |
| `kraftstoff-postfach-entfernen` | src/modules/dateien/components/BaustellenPostfach.jsx:1423 |
| `kraftstoff-postfach-hochladen` | src/modules/dateien/components/BaustellenPostfach.jsx:624 |
| `kraftstoff-summe-abgezogen` | src/modules/lohn/components/LohnabzuegeTab.jsx:628 |
| `lohn-abzuege-kraftstoff-decide` | src/modules/lohn/components/LohnabzuegeTab.jsx:621 |
| `lohn-abzuege-kraftstoff-storno` | src/modules/lohn/components/LohnabzuegeTab.jsx:165 |
| `lohn-abzuege-kraftstoff-storno-bestaetigen` | src/modules/lohn/components/LohnabzuegeTab.jsx:177 |
| `lohn-abzuege-kraftstoff-storno-grund` | src/modules/lohn/components/LohnabzuegeTab.jsx:173 |
| `ma-antrag-kraftstoff` | src/legacy/App.jsx:21510 |
| `ma-fg-abgesprungen` | src/legacy/App.jsx:20272 |
| `ma-fz-adac` | src/legacy/App.jsx:20438 |
| `ma-fz-tuev` | src/legacy/App.jsx:20438 |
| `mitarbeiter-fahrgemeinschaft` | src/legacy/App.jsx:20217 |
| `stamm.kraftstoff-parameter-lesend` | src/legacy/App.jsx:18970 |
| `unterkunft-entscheidung.regel-kraftstoff` | src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1454 |

