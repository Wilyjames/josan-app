# Personal (Mitarbeiter, Personalakte, Funktionen, Urlaub, Abwesenheit, Anträge) — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `personal` · source : `git show 40211a70b:…` / `git archive 40211a70b src` uniquement (aucun checkout). Données complètes : `PERSONAL-AVANT.json` (même dossier).

But : référence AVANT de la refonte canvas v32 — après refonte, aucune ancre ci-dessous ne doit disparaître ni changer de nom, et les recettes d'écran listées doivent rejouer.

## Comptes

| Mesure | Nombre |
|---|---|
| `data-anker` du périmètre (éléments) | 141 (140 noms distincts) — dont 4 ajoutés à la critique de complétude (src/modules/stammdaten, voir § stamm › MITARBEITER) |
| … dont dynamiques (gabarit `${…}`) | 6 |
| … dont posés par prop d'un composant partagé (`Sec anker=`, `RueckwegKnopf anker=`, `GeduldigesFeld ankerName=`, `NachfassMarke anker=`) ou dérivés (`JosanWahl` → `….blatt`) | 17 |
| `data-testid` du périmètre (lus aussi comme ancres par `selektorVon`) | 71 (dont 29 dynamiques) |
| `data-geste` du périmètre | 0 |
| Recettes d'écran du domaine | 43 |
| … toutes ancres nommées présentes à 40211a70b | 43 |
| … sans aucune ancre nommée (sélecteurs CSS seuls) | 6 |
| Lectures Drehbuch du domaine (écran ou ancre) | 1168 (100 ancres distinctes) |
| … visant une ancre du domaine | 853 |
| … sur un écran du domaine, ancre hors périmètre | 315 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 18 (233 citations) |

## Périmètre

- src/modules/verwaltung/** (hors __tests__, hors KundenStammdaten.jsx et BestaetigungenTab.jsx)
- src/modules/abwesenheit/** (hors __tests__)
- src/modules/antraege/** (hors __tests__)
- src/modules/stammdaten/FicheLueckenHinweis.jsx (+ ficheLuecken.js) et KontoUmhaengen.jsx (+ kontoUmhaengen.js) — montés dans Stammdaten › MITARBEITER (App.jsx:19308, :19361) ; ajoutés à la critique de complétude (le reste de src/modules/stammdaten n'est pas du personnel : BaustellenAdressenPanel = LOGISTIK, StammKopf ne pose aucun data-anker)
- src/legacy/App.jsx Dispo › view antr 5825-5834
- src/legacy/App.jsx Dispo › view abwesenheiten (volets) 5839-5858
- src/legacy/App.jsx ANTRAG_META + Antraege 13147-13649
- src/legacy/App.jsx ZertPflege 17637-17667
- src/legacy/App.jsx Stammdaten › FUNKTIONEN / DOPPELFUNKTIONEN / KOMBINATIONEN 19011-19200
- src/legacy/App.jsx Stammdaten › NACHWEISE — SPERRREGEL 19206-19243
- src/legacy/App.jsx Stammdaten › MITARBEITER 19280-19424
- src/legacy/App.jsx Stammdaten › Mitarbeiter nach Funktion einordnen 19425-19435
- src/legacy/App.jsx Stammdaten › NACHWEISE & ZERTIFIKATE JE MITARBEITER (ZertPflege) 19439-19441
- src/legacy/App.jsx MA › MaAntraege 21467-21561
- src/legacy/App.jsx MA › AntragModal 21911-22131

Montage (où les vues entrent dans l'app) :

- App.jsx:5568 <AbwesenheitWaechter> (Schale)
- App.jsx:5825-5834 view=="antr" → Antraege + SonstigeAntraegeBereich
- App.jsx:5839-5869 view=="abwesenheiten" → volets + AbwesenheitenView (volet zeit = Zeiterfassung, module zeitbefund, hors périmètre)
- App.jsx:6019 view=="stamm" → Stammdaten (sections du personnel seulement)
- App.jsx:6061-6063 view∈{dokumente,schulungen,urlaubverw,bestaetigungen,kosten,psakleidung,medizinisch} → VerwaltungBereich
- App.jsx:19427 FunktionsListe (stamm › Mitarbeiter nach Funktion einordnen)
- App.jsx:20023 MA tab=="antr" → MaAntraege ; :20066 AntragModal ; :21506 MaSonstigeAntraege
- App.jsx:19308 <FicheLueckenHinweis> et :19361 <KontoUmhaengen> (stamm › MITARBEITER)

Rendus partagés (le nom est posé par l'appelant, rendu ailleurs) :

- src/modules/verwaltung/components/RueckwegKnopf.jsx:72 (<button> data-anker={anker} data-testid={testId} data-id={datenId})
- src/legacy/App.jsx:882 (<section className="sec" data-anker={anker||undefined}>)
- src/modules/audit/components/NachfassMarke.jsx:40 (<span wchip amber data-anker={anker}>, défaut « nachfassen.marke »)
- src/components/GeduldigesFeld.jsx:119 ("data-anker": ankerName)
- src/modules/gemeinsam/JosanWahl.jsx:212 (`${data-anker}.blatt`)

Hors périmètre (volontairement) :

- src/modules/verwaltung/components/BestaetigungenTab.jsx : relevé dans DISPO-AVANT (bestaetigungen)
- src/modules/verwaltung/components/KundenStammdaten.jsx : Kunden, pas du personnel
- App.jsx Stammdaten hors sections du personnel (Demo, Excel, Parameter, Soziale Medien, Pausenregel, Kunden, Baustellen-Adressen, Vorschau-Horizont, Schreibrechte, Alle Rechte, Disposition-Zugänge, PSA je Funktion) et 19442-19476 (LohnSaetze dans la Sec Nachweise = LOHN)
- App.jsx MaProfil 21562-21868 (profil MA) et MaPlan (DISPO/MA)
- src/modules/lohn/components/EinsatzbereichFeld.jsx et BueroPersonal.jsx (montés dans la table MITARBEITER ; relevés par LOHN-AVANT)
- src/modules/kraftstoff/** (ma-tab:antr › Kraftstoff = FUHRPARK)
- src/modules/zeitbefund/** (volet abwesenheiten › Zeiterfassung)

Règle de présence : présente à 40211a70b = nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur un git archive de 40211a70b:src (3345 noms), ou nom relevé dans le périmètre (props rendus, noms abgeleitet `.blatt`, défauts), ou gabarit dynamique du domaine (partie littérale ≥3 car.), ou préfixe littéral (≥3 car.) d'un nom cité avec ${…}, ou résolution ANKER-RESOLUTION-LAUF3.json.

Règle de domaine (recettes / Drehbuch) : recette/lecture du domaine = ancre du domaine (nom ou gabarit), OU schirm abwesenheiten|antr|ma-antr|ma:antr|ma/antr|ma-tab:antr|urlaubverw|dokumente|kosten|medizinisch|psakleidung|schulungen (hors sous-écrans Kraftstoff), OU schirm stamm*/Stammdaten avec une ancre au vocabulaire du personnel (mitarbeiter|funktion|dokument|nachweis|kombination|urlaub|personal|fnl-|ma-) — l'écran stamm porte aussi Rechte/Kunden/Tutorial, non comptés —, OU (recettes) famille verwaltung|antraege|antrag|urlaub|funktionen|abwesenheit|personalakte (hors Kraftstoff).

Garde de rendu : garde de rendu calculée par un balayage JSX (&&, ?:, case, .map, if(...) return en tête de composant) ; heuristique, à relire au besoin dans le fichier:ligne. La colonne « Garde » omet la ligne `[Montage]` (vue/onglet qui monte le composant), présente dans le JSON.

## Ancres `data-anker` par écran

### abwesenheiten (volets) (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `abw-volet` | App.jsx:5847 | &lt;div> &lt;button role="tab" aria-selected={abwVolet==="uebersicht"} | view==="abwesenheiten" | role=tablist |
| `abw-volet-uebersicht` | App.jsx:5849 | &lt;button> 👥 {tt("Übersicht")} | view==="abwesenheiten" | role=tab, aria-selected={abwVolet==="uebersicht"} |
| `abw-volet-zeit` | App.jsx:5852 | &lt;button> 🕐 {tt("Zeiterfassung")} | view==="abwesenheiten" | role=tab, aria-selected={abwVolet==="zeit"} |

### abwesenheiten › Übersicht (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `einsatzleiter-freigabe-decider` | AbwesenheitenView.jsx:216 | &lt;div> { | !(!offen.length && !entschieden.length) (sonst return null) · je Element von offen · darfEntscheiden | data-id={f.antragId} |
| `einsatzleiter-freigabe-zuruecknehmen` | AbwesenheitenView.jsx:294 | &lt;button> {tt("↩ Entscheidung zurücknehmen")} | !(!offen.length && !entschieden.length) (sonst return null) · !!entschieden.length · je Element von entschieden · darfEntscheiden && (f.status === "freigegeben" \|\| f.status === " | data-testid=chefin-einsatzfreigabe-zurueck, data-id={f.antragId} |
| `abwesenheiten` | AbwesenheitenView.jsx:515 | &lt;div> &lt;section className="sec"> &lt;div className="sec-h">&lt;sp |  |  |

### antr (Anträge) (6)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `antr` | App.jsx:13501 | &lt;div> {limited&&darfEntscheiden("krank")&&&lt;div className="hint"  |  |  |
| `verwaltung-abwesenheit-telefonisch` *(prop)* | App.jsx:13504 | &lt;section sec> (Sec) tt("TELEFONISCH GEMELDET — ABSENZ ERFASSEN") |  |  |
| `teamleiter-antrag-urlaub` | App.jsx:13534 | &lt;div> &lt;span className="antrag-ic" style={{background:M.c}}>{M.ic | je Element von groups · list.length · je Element von list | data-id={a.id}, data-typ={a.typ} |
| `antr.nachgefasst` *(prop)* | App.jsx:13541 | &lt;NachfassMarke> | je Element von groups · list.length · je Element von list · (st==="eingereicht"\|\|st==="in_pruefung") |  |
| `einsatzleiter-antr-krank-decider` | App.jsx:13556 | &lt;div> &lt;div className="fns">&lt;b>⚠ {tt("Auswirkungen")}: | je Element von groups · list.length · je Element von list · (a.typ==="urlaub"\|\|a.typ==="krank")&&(st==="eingereicht"\|\|st==="in_pruefung"\|\|st==="rueckfrage") | data-id={a.id}, data-anzahl={imp.anzahl} |
| `einsatzleiter-antr-urlaub-voir` | App.jsx:13599 | &lt;span> ⏳ {tt("Entscheidung: Geschäftsführung / Teamleiter")} | je Element von groups · list.length · je Element von list · (st==="eingereicht"\|\|st==="in_pruefung"\|\|st==="rueckfrage") · !(darfEntscheiden(a.typ)) | data-id={a.id} |

### antr › Sonstige Anträge (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `antrag.${a.id}` *(dyn.)* | SonstigeAntraegeBereich.jsx:168 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">{t |  |  |
| `antrag.kollege-antwort-grund` | SonstigeAntraegeBereich.jsx:287 | &lt;textarea> | a.typ === "tausch" && a.kollegeAntwort && !a.umgesetztVon && a.status !== "umgesetzt" && a.status !== "genehmigt" · kannBearbeiten(drole, a.typ) | data-id={a.id} |
| `antrag.kollege-antwort-zuruecknehmen` | SonstigeAntraegeBereich.jsx:289 | &lt;button> ↩ {tt("Antwort des Kollegen zurücknehmen")} | a.typ === "tausch" && a.kollegeAntwort && !a.umgesetztVon && a.status !== "umgesetzt" && a.status !== "genehmigt" · kannBearbeiten(drole, a.typ) · disabled={!clean(notiz)} | data-id={a.id} |

### dokumente (10)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-radare-dokumente` | VerwaltungBereich.jsx:296 | &lt;div> &lt;section className="sec"> &lt;div className="sec-h">&lt;sp |  |  |
| `vorschau.verwaltung` | VerwaltungBereich.jsx:415 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{sec | vorschau |  |
| `vorschau.verwaltung.ungelesen` | VerwaltungBereich.jsx:424 | &lt;div> &lt;span className="empty-ic">❓ | vorschau · !Array.isArray(vorschau.dossiers) |  |
| `vorschau.verwaltung.leer` | VerwaltungBereich.jsx:431 | &lt;div> &lt;span className="empty-ic">✅ | vorschau · !(!Array.isArray(vorschau.dossiers)) · !vorschau.dossiers.length |  |
| `vorschau.verwaltung.dossier.${d.id}` *(dyn.)* | VerwaltungBereich.jsx:441 | &lt;div> &lt;div className="kf-item-h"> { | vorschau · !(!Array.isArray(vorschau.dossiers)) · !(!vorschau.dossiers.length) · je Element von vorschau.dossiers |  |
| `vorschau.verwaltung.schichten.${d.id}` *(dyn.)* | VerwaltungBereich.jsx:470 | &lt;div> {d.schichten.slice(0, VORSCHAU_SCHICHT_FENSTER).map((s) => … | vorschau · !(!Array.isArray(vorschau.dossiers)) · !(!vorschau.dossiers.length) · je Element von vorschau.dossiers |  |
| `vorschau.verwaltung.aktion.${a.code}.${d.id}` *(dyn.)* | VerwaltungBereich.jsx:488 | &lt;button> {tt(aktionLabel(a))} | vorschau · !(!Array.isArray(vorschau.dossiers)) · !(!vorschau.dossiers.length) · je Element von vorschau.dossiers · typeof onVorschauAktion === "function" · je Element von d.aktion |  |
| `verwaltung.unterlagenkasten` | VerwaltungBereich.jsx:514 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{sec |  |  |
| `verwaltung.ma-wahl` | VerwaltungBereich.jsx:524 | &lt;JosanWahl> &lt;option value="">{tt("— Mitarbeiter wählen —")} |  |  |
| `verwaltung.ma-wahl.blatt` *(dérivé)* | VerwaltungBereich.jsx:524 | &lt;div role=listbox> (JosanWahl, Blatt geöffnet) | Auswahlblatt offen (offen===true) |  |

### dokumente › Akte des MA (13)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-funktionen` | VerwaltungBereich.jsx:1227 | &lt;div> &lt;div className="kf-item-z" style={{ marginBottom: 8 }}> &l |  |  |
| `verwaltung.aufnahme-schirm` | VerwaltungBereich.jsx:1276 | &lt;div> &lt;AufgabenKetteBlock code={KETTE_AUFNAHME} kontext={{ maId, | aufnahme.gelesen && !aufnahme.planbar && !!maId |  |
| `pflichten.wirt` | VerwaltungBereich.jsx:1300 | &lt;div> &lt;PflichtenDeckung objekt={pflichtObjekt} taetigkeit={fn} q |  |  |
| `verwaltung.dokument-neu` | VerwaltungBereich.jsx:1320 | &lt;button> ＋ {tt("Dokument hinzufügen")} | !form && !wacheFehler |  |
| `verwaltung.dokument-form` | VerwaltungBereich.jsx:1324 | &lt;div> &lt;div className="fp-form"> &lt;label className="lbl">{tt("D | form |  |
| `verwaltung.dokument-speichern` | VerwaltungBereich.jsx:1349 | &lt;button> {tt("Speichern")} | form · !wacheFehler · disabled={dokBusy} |  |
| `verwaltung.dokument` | VerwaltungBereich.jsx:1358 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">{i | je Element von docs |  |
| `verwaltung.dokument.status` | VerwaltungBereich.jsx:1373 | &lt;span> &lt;StatusChip status={d.status} tage={d.tage} /> | je Element von docs |  |
| `verwaltung.verwaltung.dokument-loeschen` | VerwaltungBereich.jsx:1376 | &lt;button> 🗑 | je Element von docs · !wacheFehler | data-verwaltung-key={d.id} |
| `verwaltung-dokument-pruefen` | VerwaltungBereich.jsx:1386 | &lt;div> &lt;span className={"kf-chip " + (pr === "geprueft" ? "gruen" | je Element von docs | data-id={d.id} |
| `verwaltung.dokument-geprueft` | VerwaltungBereich.jsx:1397 | &lt;button> ✓ {tt("geprüft")} | je Element von docs · !wacheFehler && pr !== "geprueft" |  |
| `verwaltung.dokument-unklar` | VerwaltungBereich.jsx:1398 | &lt;button> ? {tt("unklar")} | je Element von docs · !wacheFehler && pr !== "unklar" |  |
| `verwaltung-dokument-entfernen-retour` *(prop)* | VerwaltungBereich.jsx:1434 | &lt;RueckwegKnopf> | !!archiviert.length · je Element von archiviert | data-id={d.id}, data-testid={"dok-zurueck-" + d.id} |

### dokumente › Akte des MA (Anfordern) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung.dokument-anfordern` | VerwaltungBereich.jsx:181 | &lt;button> 📨 {tt("Dokument anfordern")} | !(!maId \|\| !typId) (sonst return null) · disabled={laeuft \|\| zu} |  |

### dokumente › Akte des MA (Formular / eingereichte Nachweise) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung.nachweise-eingereicht` | BefaehigungFelder.jsx:45 | &lt;div> &lt;div className="kf-item-h">&lt;b className="kf-item-t">📥 { | !(!offen.length) (sonst return null) |  |

### dokumente › Dokumenttypen (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung.verwaltung.dokument-typ-pflicht-umschalten` | VerwaltungBereich.jsx:894 | &lt;button> {pflichtFuerAlle(t) ? "⚠ " + tt("Pflicht") : "·"} | je Element von vw.dokumentTypen · !wacheFehler | aria-pressed={!!pflichtFuerAlle(t)} |
| `verwaltung.verwaltung.dokument-typ-loeschen` | VerwaltungBereich.jsx:900 | &lt;button> 🗑 | je Element von vw.dokumentTypen · !wacheFehler |  |
| `verwaltung-dokumenttyp-loeschen-retour` *(prop)* | VerwaltungBereich.jsx:928 | &lt;RueckwegKnopf> | !!korb.length · je Element von korb | data-id={t.id}, data-testid={"dokumenttyp-zurueck-" + t.id} |

### dokumente › Übersicht (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung.uebersicht` | VerwaltungBereich.jsx:603 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{sec |  |  |
| `verwaltung.uebersicht.zeile` | VerwaltungBereich.jsx:625 | &lt;tr> { } &lt;td className="b">&lt;span className="ma-dok-name">&lt; | je Element von zeilen | role=button |
| `verwaltung.uebersicht.gesperrt` | VerwaltungBereich.jsx:636 | &lt;span> {sperrChipText(gesperrtJeMa.get(ma.id))} | je Element von zeilen · gesperrtJeMa.has(ma.id) |  |

### kosten (6)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-kosten-erfassen` | VerwaltungBereich.jsx:2318 | &lt;div> &lt;div className="kf-item-h">&lt;b className="kf-item-t">💶 { | form |  |
| `verwaltung.kosten-beleg-anhaengen` | VerwaltungBereich.jsx:2366 | &lt;button> 📎 {form.fname ? form.fname : tt("Beleg (optional)")} | form · disabled={belegLaeuft} |  |
| `verwaltung.kosten-beleg-entfernen` | VerwaltungBereich.jsx:2366 | &lt;button> ✕ | form · form.fname · disabled={belegLaeuft} |  |
| `verwaltung.kosten-beleg-oeffnen` | VerwaltungBereich.jsx:2401 | &lt;button> 📎 {p.fname \|\| tt("Beleg")} | !!rows.length · je Element von rows · p.dateiId |  |
| `verwaltung.verwaltung.kosten-loeschen` | VerwaltungBereich.jsx:2402 | &lt;button> 🗑 | !!rows.length · je Element von rows | data-verwaltung-key={p.id} |
| `verwaltung-kosten-loeschen-retour` *(prop)* | VerwaltungBereich.jsx:2446 | &lt;RueckwegKnopf> | !!(vw.kostenPapierkorb \|\| []).length | data-id={p.id}, data-testid={"kosten-zurueck-" + p.id} |

### ma-tab:antr (5)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `ma-antrag-kraftstoff` | App.jsx:21510 | &lt;button> ⛽&lt;span>{tt("Kraftstoff")} |  |  |
| `ma-antrag-urlaub` | App.jsx:21517 | &lt;button> 🏖&lt;span>{tt("Urlaub")} |  | data-testid=antrag-urlaub |
| `mitarbeiter-gespraech` | App.jsx:21519 | &lt;button> 💬&lt;span>{tt("Gespräch")} |  | data-testid=antrag-gespraech |
| `mitarbeiter-sonstige` | App.jsx:21525 | &lt;span> {tt("Sonstiger Antrag")} |  |  |
| `mitarbeiter-tausch` | App.jsx:21526 | &lt;button> 🔄&lt;span>{tt("Schicht-Tausch")} |  |  |

### ma-tab:antr › Sonstige Anträge / Check-in (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `mitarbeiter-checkin` | MaSonstigeAntraege.jsx:57 | &lt;div> &lt;div className="kf-item-h">&lt;b className="kf-item-t">{tt | !(!schichten.length) (sonst return &lt;…>) · je Element von schichten | data-id={s.ref} |
| `mitarbeiter-tausch-antwort` | MaSonstigeAntraege.jsx:408 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">🔄  | !(!me) (sonst return &lt;…>) · ansicht === "tausch" && anMich.length > 0 · je Element von anMich | data-id={a.id} |

### medizinisch (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-medizinisch-hochladen` | VerwaltungBereich.jsx:2566 | &lt;button> ＋ {tt("Hochladen")} | !form && !wacheFehler && medTypen.length > 0 |  |
| `master-personalakte-trennen` | VerwaltungBereich.jsx:2625 | &lt;div> &lt;div className="kf-item-h"> &lt;b className="kf-item-t">🔒  | je Element von docs | data-dokument={d.id}, data-id={d.id} |
| `verwaltung-medizinisch-oeffnen` | VerwaltungBereich.jsx:2631 | &lt;button> 🔓 {tt("Öffnen (protokolliert)")} | je Element von docs | data-id={d.id} |

### psakleidung (7)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung.verwaltung.psa-artikel-loeschen` | VerwaltungBereich.jsx:2833 | &lt;button> 🗑 | !wacheFehler |  |
| `verwaltung-psa-bestellung-anlegen` | VerwaltungBereich.jsx:2855 | &lt;button> ＋ {tt("Bestellung")} | !bestForm && !wacheBestellung |  |
| `verwaltung.verwaltung.psa-bestellung-liefern` | VerwaltungBereich.jsx:2916 | &lt;button> 📦 {tt("geliefert")} | je Element von bestRows · b.status !== "geliefert" && !wacheBestellung |  |
| `verwaltung-psa-livraison` *(prop)* | VerwaltungBereich.jsx:2925 | &lt;RueckwegKnopf> | je Element von bestRows · b.status === "geliefert" | data-id={b.id}, data-testid={"psa-lieferung-zurueck-" + b.id} |
| `verwaltung.verwaltung.psa-bestellung-loeschen` | VerwaltungBereich.jsx:2935 | &lt;button> 🗑 | je Element von bestRows · !wacheBestellung |  |
| `verwaltung-psa-artikel` *(prop)* | VerwaltungBereich.jsx:2953 | &lt;RueckwegKnopf> | !!(vw.psaArtikelPapierkorb \|\| []).length | data-id={a.id}, data-testid={"psa-artikel-zurueck-" + a.id} |
| `verwaltung-psa-bestellung-loeschen-retour` *(prop)* | VerwaltungBereich.jsx:2977 | &lt;RueckwegKnopf> | !!(vw.psaBestellungenPapierkorb \|\| []).length | data-id={b.id}, data-testid={"psa-bestellung-zurueck-" + b.id} |

### schulungen (4)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-schulung-anlegen` | VerwaltungBereich.jsx:1669 | &lt;tr> &lt;td className="b" data-lbl={tt("Thema")}>🎓 {s.thema}{s.noti | je Element von list | data-id={s.id} |
| `verwaltung.schulung-bearbeiten` | VerwaltungBereich.jsx:1685 | &lt;button> ✎ | je Element von list · !wacheFehler | data-id={s.id} |
| `verwaltung.schulung-loeschen` | VerwaltungBereich.jsx:1685 | &lt;button> 🗑 | je Element von list · !wacheFehler | data-id={s.id} |
| `verwaltung-schulung-loeschen-retour` *(prop)* | VerwaltungBereich.jsx:1713 | &lt;RueckwegKnopf> | !!korb.length · je Element von korb | data-id={s.id}, data-testid={"schulung-zurueck-" + s.id} |

### schulungen (Formular) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung.schulung-ort` | SchulungOrtFeld.jsx:26 | &lt;label> {tt("Ort (optional)")} &lt;input className="inp" data-testi | !(!form) (sonst return null) |  |

### stamm › FUNKTIONEN / DOPPELFUNKTIONEN / KOMBINATIONEN (11)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `stammdaten.kombinationen` | App.jsx:19116 | &lt;div> &lt;table className="tbl"> &lt;thead>&lt;tr>&lt;th className= | darfRegelnAendern&&funktionenDarf |  |
| `stammdaten.kombinationen.zeile` | App.jsx:19136 | &lt;tr> &lt;td className="num">&lt;input className="inp cell mat-mg" d | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.code` | App.jsx:19137 | &lt;input> | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.kuerzel` | App.jsx:19139 | &lt;input> | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.erste` | App.jsx:19141 | &lt;td> {wahl("erste")} | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.zweite` | App.jsx:19141 | &lt;td> {wahl("zweite")} | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.aktiv` | App.jsx:19145 | &lt;input> | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.gueltigab` | App.jsx:19147 | &lt;DatumFeld> | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.verdikt` | App.jsx:19152 | &lt;span> {g.ok ?(aktiveCodes.has(g.wert.code) ?&lt;b>{g.wert.code} {g | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.entfernen` | App.jsx:19159 | &lt;button> {tt("×")} | darfRegelnAendern&&funktionenDarf · je Element von zeilen |  |
| `stammdaten.kombinationen.hinzufuegen` | App.jsx:19165 | &lt;button> ＋ {tt("Kombination hinzufügen")} | darfRegelnAendern&&funktionenDarf |  |

### stamm › MITARBEITER (10)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `stammdaten.mitarbeiter` *(prop)* | App.jsx:19280 | &lt;section sec> (Sec) `MITARBEITER (${sd.mitarbeiter.length |  |  |
| `stammdaten.mitarbeiter-suche` | App.jsx:19301 | &lt;input> &lt;button type="button" className="btn-addp" style={{width |  |  |
| `stamm.ma-eintritt` | App.jsx:19331 | &lt;td> &lt;DatumFeld className="inp cell" disabled={!maDarf} value={m | !(!maPasst(m,maSuche)) · je Element von sd.mitarbeiter | data-lbl={tt("Eintritt")} |
| `ma-urlaubtage` *(prop)* | App.jsx:19336 | &lt;GeduldigesFeld> | !(!maPasst(m,maSuche)) · je Element von sd.mitarbeiter |  |
| `stammdaten.verbunden-oeffnen` | App.jsx:19365 | &lt;button> 🔗 | !(!maPasst(m,maSuche)) · je Element von sd.mitarbeiter |  |
| `stammdaten.verbunden-tiroir` | App.jsx:19371 | &lt;td> &lt;VerbundenPanel ergebnis={verbundenFuer({art:"person",name: | !(!maPasst(m,maSuche)) · je Element von sd.mitarbeiter · verbundenFuerMa===m.id |  |
| `stammdaten.fiche-luecken` | FicheLueckenHinweis.jsx:17 | &lt;details> &lt;summary> ⚠ {r.liste.length} / {r.aktiv} … Pflichtangaben fehlen | monté App.jsx:19308 · !(!r \|\| !r.liste.length) (sonst return null ; rien tant que laedt) |  |
| `stammdaten.konto-umhaengen` | KontoUmhaengen.jsx:28 | &lt;button> {tt("Umhängen")} | monté App.jsx:19361 · (isAdmin\|\|darfEinladen) · je Element von sd.mitarbeiter · isAdmin&&a · konto.role==="mitarbeiter" · !offen · disabled={gesperrt \|\| busy} | title |
| `stammdaten.konto-umhaengen.wahl` | KontoUmhaengen.jsx:31 | &lt;span> JosanWahl « Neue Personalakte wählen … » | idem · offen |  |
| `stammdaten.konto-umhaengen.ok` | KontoUmhaengen.jsx:38 | &lt;button> {busy ? "…" : tt("Umhängen")} | idem · offen · disabled={!ziel \|\| busy} |  |

_Les 4 dernières lignes ont été ajoutées par la critique de complétude (2026-11-05) : composants de src/modules/stammdaten montés dans la plage MITARBEITER mais hors des fichiers balayés à l'origine ; aucun autre relevé ne les portait. Aucune recette ni lecture Drehbuch ne les cite à 40211a70b._

### stamm › Mitarbeiter nach Funktion einordnen (30)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `stammdaten.funktionen` *(prop)* | App.jsx:19425 | &lt;section sec> (Sec) Mitarbeiter nach Funktion einordnen |  |  |
| `funktionsliste` | FunktionsListe.jsx:233 | &lt;div> &lt;div className="schirm-kopf fnl-kopf" data-anker="funktion |  | data-testid=funktionsliste |
| `funktionsliste.kopf` | FunktionsListe.jsx:234 | &lt;div> &lt;div className="fnl-kopf-text"> &lt;h2>{tt("Funktionen der |  |  |
| `funktionsliste.wozu` | FunktionsListe.jsx:239 | &lt;p> {tt("Wozu: Die Planung schlägt nur eingeordnete Namen zuers… |  |  |
| `funktionsliste.zahlen` | FunktionsListe.jsx:243 | &lt;div> &lt;span className="wchip slate">{liste.zahl.gesamt} {tt("Mit |  | data-testid=fnl-zahlen |
| `funktionsliste.zeitraum` | FunktionsListe.jsx:258 | &lt;p> {tt("Schichten und Dispo werden über den geladenen Plan gez… | liste.quellenGelesen.plan && liste.zeitraum | data-testid=fnl-zeitraum |
| `funktionsliste.unbekannt` | FunktionsListe.jsx:269 | &lt;p> {!liste.quellenGelesen.schein ? tt("Die Scheine sind nicht … | (!liste.quellenGelesen.schein \|\| !liste.quellenGelesen.plan) | data-testid=fnl-unbekannt |
| `funktionsliste.filter` | FunktionsListe.jsx:275 | &lt;div> &lt;label className="field fnl-feld"> &lt;span>{tt("Suche")} |  | data-testid=fnl-filter |
| `funktionsliste.suche` *(prop)* | FunktionsListe.jsx:278 | &lt;GeduldigesFeld> |  |  |
| `funktionsliste.suche` | FunktionsListe.jsx:279 | &lt;GeduldigesFeld> |  | data-testid=fnl-suche |
| `funktionsliste.funktion.blatt` *(dérivé)* | FunktionsListe.jsx:284 | &lt;div role=listbox> (JosanWahl, Blatt geöffnet) | Auswahlblatt offen (offen===true) |  |
| `funktionsliste.funktion` | FunktionsListe.jsx:285 | &lt;JosanWahl> &lt;option value="">{tt("Alle Funktionen")} |  | data-testid=fnl-funktion |
| `funktionsliste.sortierung` | FunktionsListe.jsx:291 | &lt;label> &lt;input type="checkbox" checked={zuerst} onChange={(e) => |  |  |
| `funktionsliste.refus` | FunktionsListe.jsx:299 | &lt;div> {refusText} | refusText | role=alert, data-testid=fnl-refus |
| `funktionsliste.liste` | FunktionsListe.jsx:301 | &lt;div> {zeilen.map((z) => ( &lt;div key={z.maId \|\| z.name} classNa |  | data-testid=fnl-liste |
| `funktionsliste.zeile` | FunktionsListe.jsx:304 | &lt;div> &lt;div className="fnl-kopfzeile"> &lt;span className="fnl-na | je Element von zeilen | data-testid={"fnl-zeile-" + (z.maId \|\| z.name)} |
| `funktionsliste.nicht-eingeordnet` | FunktionsListe.jsx:308 | &lt;span> {tt("nicht eingeordnet")} | je Element von zeilen · z.nichtEingeordnet | data-testid={"fnl-offen-" + (z.maId \|\| z.name)} |
| `funktionsliste.bestaetigt` | FunktionsListe.jsx:313 | &lt;span> { | je Element von zeilen · !(z.nichtEingeordnet) |  |
| `funktionsliste.funktion-weg` | FunktionsListe.jsx:326 | &lt;button> {tt("×")} | je Element von zeilen · !(z.nichtEingeordnet) · je Element von z.bestaetigt · !!z.maId && !z.ausgetreten && darfSchreiben · disabled={laeuft !== ""} | data-testid={"fnl-weg-" + z.maId + "-" + c} |
| `funktionsliste.vorschlaege` | FunktionsListe.jsx:350 | &lt;div> &lt;h4 className="fnl-titel">{tt("Vorschläge des Systems")} | je Element von zeilen · z.vorgeschlagen.length > 0 |  |
| `funktionsliste.vorschlag` | FunktionsListe.jsx:353 | &lt;div> &lt;span className={"wchip " + (QUELLE_CHIP[v.quelle] \|\| "s | je Element von zeilen · z.vorgeschlagen.length > 0 · je Element von z.vorgeschlagen | data-testid={"fnl-vorschlag-" + (z.maId \|\| z.name) + "-" + v.code} |
| `funktionsliste.uebernehmen` | FunktionsListe.jsx:367 | &lt;button> {tt("Übernehmen")} | je Element von zeilen · z.vorgeschlagen.length > 0 · je Element von z.vorgeschlagen · disabled={!darfSchreiben \|\| laeuft !== ""} | data-testid={"fnl-uebernehmen-" + (z.maId \|\| z.name) + "-" + v.code} |
| `funktionsliste.von-hand` | FunktionsListe.jsx:385 | &lt;div> &lt;h4 className="fnl-titel">{tt("Von Hand zuordnen")} | je Element von zeilen · !!z.maId && !z.ausgetreten |  |
| `funktionsliste.von-hand-wahl` | FunktionsListe.jsx:394 | &lt;div> {wahlListe(z).map((f) => ( &lt;label key={f} className="fnl-w | je Element von zeilen · !!z.maId && !z.ausgetreten |  |
| `funktionsliste.zuordnen` | FunktionsListe.jsx:413 | &lt;button> {gewaehlte(z).length > 1 ? `${tt("Zuordnen")} (${gewaehlte | je Element von zeilen · !!z.maId && !z.ausgetreten · disabled={!darfSchreiben \|\| laeuft !== "" \|\| !gewaehlte(z).length} | data-testid={"fnl-zuordnen-" + z.maId} |
| `funktionsliste.rueckweg` | FunktionsListe.jsx:434 | &lt;div> &lt;p className="fnl-rueckweg-was" data-testid={"fnl-was-" +  | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && rueckwegFuer(z.maId) |  |
| `funktionsliste.grund` | FunktionsListe.jsx:444 | &lt;input> | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && rueckwegFuer(z.maId) | data-testid={"fnl-grund-" + z.maId} |
| `funktionsliste.zuruecknehmen` | FunktionsListe.jsx:451 | &lt;button> {tt("Zurücknehmen")} | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && rueckwegFuer(z.maId) · disabled={!clean(grund) \|\| laeuft !== ""} | data-testid={"fnl-zurueck-ok-" + z.maId} |
| `funktionsliste.rueckweg-auf` | FunktionsListe.jsx:462 | &lt;button> {tt("Einordnung zurücknehmen")} | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && !rueckwegFuer(z.maId) | data-testid={"fnl-zurueck-" + z.maId} |
| `funktionsliste.ausgetretene` | FunktionsListe.jsx:482 | &lt;details> &lt;summary>{liste.ausgetretene.length} {tt("ausgeschiede | liste.ausgetretene.length > 0 | data-testid=fnl-ausgetretene |

### stamm › NACHWEISE — SPERRREGEL (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung.dokumentregel.${r}` *(dyn.)* | App.jsx:19210 | &lt;input> &lt;span>&lt;b>{tt(dokumentRegelLabel(r))} | darfDokRegel · je Element von DOKUMENT_REGELN |  |

### urlaubverw (8)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-urlaub-dossier-wahl` | VerwaltungBereich.jsx:1945 | &lt;JosanWahl> {mitarbeiter.map((m) => &lt;option key={m.id} value={m. |  |  |
| `verwaltung-urlaub-dossier-wahl.blatt` *(dérivé)* | VerwaltungBereich.jsx:1945 | &lt;div role=listbox> (JosanWahl, Blatt geöffnet) | Auswahlblatt offen (offen===true) |  |
| `verwaltung-urlaub-jahreswechsel-fehler` | VerwaltungBereich.jsx:2004 | &lt;div> ⚠ {tt("Jahreswechsel nicht übernommen: die Zahlen unten sin… | !!uebernahmeFehler[m.id] && +k.jahr > 0 && +k.jahr &lt; now.getFullYear() |  |
| `verwaltung-urlaub-jahreswechsel-wieder` | VerwaltungBereich.jsx:2008 | &lt;button> ↻ {tt("erneut übernehmen")} | !!uebernahmeFehler[m.id] && +k.jahr > 0 && +k.jahr &lt; now.getFullYear() · !wacheFehler |  |
| `urlaub-anspruch` | VerwaltungBereich.jsx:2103 | &lt;td> {anspr.wert == null ? &lt;>—&lt;div className="fns orange" dat | je Element von mitarbeiter · !(inEdit) | data-lbl={tt("Anspruch")} |
| `urlaub-uebertrag` | VerwaltungBereich.jsx:2117 | &lt;td> {(+k.uebertrag > 0 && !uebGueltig) ? 0 : (+k.uebertrag \|\| 0… | je Element von mitarbeiter · !(inEdit) | data-lbl={tt("Übertrag")} |
| `verwaltung-urlaubskonto-bearbeiten` | VerwaltungBereich.jsx:2125 | &lt;button> ✎ {tt("bearbeiten")} | je Element von mitarbeiter · !(inEdit) · !wacheFehler |  |
| `verwaltung-verfall-aufheben` *(prop)* | VerwaltungBereich.jsx:2149 | &lt;RueckwegKnopf> | !!(vw.uebertragVerfallGebucht \|\| {})[now.getFullYear()] | data-id={now.getFullYear()}, data-testid={"verfall-zurueck-" + now.getFullYear()} |

### verwaltung (Rahmen : dokumente|schulungen|urlaubverw|kosten|psakleidung|medizinisch|bestaetigungen) (6)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `urlaubverw` | VerwaltungBereich.jsx:3101 | &lt;div> &lt;UrlaubTab vw={vw} mitarbeiter={ma} toast={toast} akteur={ | !(vw.laedt) (sonst return &lt;…>) · case "urlaubverw" |  |
| `kosten` | VerwaltungBereich.jsx:3102 | &lt;div> &lt;KostenTab vw={vw} mitarbeiter={ma} toast={toast} baustell | !(vw.laedt) (sonst return &lt;…>) · case "kosten" |  |
| `psakleidung` | VerwaltungBereich.jsx:3103 | &lt;div> &lt;PsaKleidungTab vw={vw} toast={toast} akteur={akteur} roll | !(vw.laedt) (sonst return &lt;…>) · case "psakleidung" |  |
| `medizinisch` | VerwaltungBereich.jsx:3104 | &lt;div> &lt;MedizinischTab vw={vw} mitarbeiter={ma} toast={toast} akt | !(vw.laedt) (sonst return &lt;…>) · case "medizinisch" · liestGesundheit(rolle) |  |
| `bestaetigungen` | VerwaltungBereich.jsx:3108 | &lt;div> &lt;BestaetigungenTab mitarbeiter={ma} maId={akteMaId} setMaI | !(vw.laedt) (sonst return &lt;…>) · case "bestaetigungen" |  |
| `dokumente` | VerwaltungBereich.jsx:3110 | &lt;div> &lt;DokumenteTab vw={medizinSicht(vw, rolle)} mitarbeiter={ma | !(vw.laedt) (sonst return &lt;…>) · case "dokumente" |  |

### verwaltung (Rückweg-Knopf, partagé) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `{anker}` *(dyn.)* | RueckwegKnopf.jsx:72 | &lt;button> {tt(label)} | !(!darf) (sonst return null) · disabled={busy} | data-testid={testId}, data-id={datenId} |

## `data-testid` par écran

### abwesenheiten › Übersicht (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `chefin-einsatzfreigabe-zurueck` | AbwesenheitenView.jsx:294 | &lt;button> {tt("↩ Entscheidung zurücknehmen")} | !(!offen.length && !entschieden.length) (sonst return null) · !!entschieden.length · je Element von entschieden · darfEntscheiden && (f.status === "freigegeben" \|\| f.status === " | data-anker=einsatzleiter-freigabe-zuruecknehmen, data-id={f.antragId} |

### antr (Urlaub-Vorschau einer Antragszeile) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `antrag-urlaub-vorschau` | UrlaubGenehmigungZeile.jsx:11 | &lt;div> 🏖 {tt(vorschauZeile(v))} | !(!v) (sonst return null) | data-id={id}, data-art={v.art} |

### dokumente › Akte des MA (4)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-ma-dokumente-schreibwache-refus` | VerwaltungBereich.jsx:1220 | &lt;div> 🔒 {wacheFehler} | wacheFehler | role=status |
| `funktions-lage` | VerwaltungBereich.jsx:1260 | &lt;div> {lage.map((f) => ( &lt;div key={f.funktion} className={"kf-it | !!lage.length |  |
| `dok-zurueck-${d.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:1434 | &lt;RueckwegKnopf> (testId) | !!archiviert.length · je Element von archiviert | data-id={d.id} |
| `dok-endgueltig-${d.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:1452 | &lt;RueckwegKnopf> (testId) | !!archiviert.length · je Element von archiviert |  |

### dokumente › Dokumenttypen (7)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-schreibwache-refus` | VerwaltungBereich.jsx:755 | &lt;div> 🔒 {wacheFehler} | wacheFehler | role=status |
| `dokumenttyp-warnstufen` | VerwaltungBereich.jsx:774 | &lt;input> | form |  |
| `dokumenttyp-funktion-${f.code}` *(dyn.)* | VerwaltungBereich.jsx:812 | &lt;input> {f.code} {f.kuerzel} | form · !form.pflicht · je Element von FUNKTIONS_KATALOG |  |
| `dokumenttyp-funktionen-${t.id}` *(dyn.)* | VerwaltungBereich.jsx:871 | &lt;div> ⚙ {tt("Voraussetzung für")} {typFunktionenText(t)} | je Element von vw.dokumentTypen · !pflichtFuerAlle(t) && !!typFunktionenText(t) |  |
| `dokumenttyp-stufen-${t.id}` *(dyn.)* | VerwaltungBereich.jsx:876 | &lt;td> {warnungTageParsen(t.warnungTage).length ? warnungTageParse… | je Element von vw.dokumentTypen | data-lbl={tt("Warnung (Tage vor Ablauf)")} |
| `dokumenttyp-zurueck-${t.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:928 | &lt;RueckwegKnopf> (testId) | !!korb.length · je Element von korb | data-id={t.id} |
| `dokumenttyp-endgueltig-${t.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:937 | &lt;RueckwegKnopf> (testId) | !!korb.length · je Element von korb |  |

### dokumente › Übersicht (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `uebersicht-angefragt-gesperrt` | VerwaltungBereich.jsx:636 | &lt;div> 🔒 {angefragt} | je Element von zeilen · angefragt |  |

### kosten (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-kosten-schreibwache-refus` | VerwaltungBereich.jsx:2270 | &lt;div> 🔒 {wacheFehler} | wacheFehler | role=status |
| `kosten-zurueck-${p.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:2446 | &lt;RueckwegKnopf> (testId) | !!(vw.kostenPapierkorb \|\| []).length | data-id={p.id} |

### ma-tab:antr (6)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `antrag-urlaub` | App.jsx:21517 | &lt;button> 🏖&lt;span>{tt("Urlaub")} |  | data-anker=ma-antrag-urlaub |
| `antrag-krank` | App.jsx:21518 | &lt;button> 🤒&lt;span>{tt("Krankmeldung")} |  |  |
| `antrag-gespraech` | App.jsx:21519 | &lt;button> 💬&lt;span>{tt("Gespräch")} |  | data-anker=mitarbeiter-gespraech |
| `antrag-sonstige` | App.jsx:21524 | &lt;button> 📝&lt;span data-anker="mitarbeiter-sonstige">{tt("Sonstiger |  |  |
| `antr-ln-anfragen` | App.jsx:21531 | &lt;div> {lnAnfragen.map(a=>( &lt;div key={a.id} className="antr-item" | lnAnfragen.length>0 |  |
| `antr-meine` | App.jsx:21543 | &lt;div> {meine.map(a=>{const M=ANTRAG_META[a.typ]\|\|ANTRAG_META.urla | meine.length |  |

### ma-tab:antr › Antrag-Formular (Modal) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `sonstige-text` | App.jsx:22052 | &lt;textarea> &lt;label className="lbl">{tt("Foto / Dokument (optional | typ==="sonstige" |  |

### ma-tab:antr › Sonstige Anträge / Check-in (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `antrag-senden` | MaSonstigeAntraege.jsx:259 | &lt;button> {sendet ? tt("Wird gesendet …") : tt("Antrag senden")} | disabled={!!fehler \|\| nurLesen \|\| sendet} |  |
| `antrag-absage` | MaSonstigeAntraege.jsx:272 | &lt;div> {absage} | absage | role=alert |

### medizinisch (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-medizinisch-schreibwache-refus` | VerwaltungBereich.jsx:2569 | &lt;div> 🔒 {wacheFehler} | wacheFehler | role=status |

### psakleidung (5)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-psa-artikel-schreibwache-refus` | VerwaltungBereich.jsx:2794 | &lt;div> 🔒 {wacheFehler} | wacheFehler | role=status |
| `verwaltung-psa-bestellung-schreibwache-refus` | VerwaltungBereich.jsx:2858 | &lt;div> 🔒 {wacheBestellung} | wacheBestellung | role=status |
| `psa-lieferung-zurueck-${b.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:2925 | &lt;RueckwegKnopf> (testId) | je Element von bestRows · b.status === "geliefert" | data-id={b.id} |
| `psa-artikel-zurueck-${a.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:2953 | &lt;RueckwegKnopf> (testId) | !!(vw.psaArtikelPapierkorb \|\| []).length | data-id={a.id} |
| `psa-bestellung-zurueck-${b.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:2977 | &lt;RueckwegKnopf> (testId) | !!(vw.psaBestellungenPapierkorb \|\| []).length | data-id={b.id} |

### schulungen (4)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-schulungen-schreibwache-refus` | VerwaltungBereich.jsx:1571 | &lt;div> 🔒 {wacheFehler} | wacheFehler | role=status |
| `schulung-kosten-verteilung` | VerwaltungBereich.jsx:1580 | &lt;div> {tt("davon allgemein")}: {euro(allgemein)} · {tt("davon Bau… | euroSicht |  |
| `schulung-baustelle` | VerwaltungBereich.jsx:1617 | &lt;JosanWahl> &lt;option value="">{tt("— allgemeine Kosten —")} | form |  |
| `schulung-zurueck-${s.id}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:1713 | &lt;RueckwegKnopf> (testId) | !!korb.length · je Element von korb | data-id={s.id} |

### schulungen (Formular) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `schulung-ort` | SchulungOrtFeld.jsx:28 | &lt;input> | !(!form) (sonst return null) |  |

### stamm › Mitarbeiter nach Funktion einordnen (27)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `funktionsliste` | FunktionsListe.jsx:233 | &lt;div> &lt;div className="schirm-kopf fnl-kopf" data-anker="funktion |  | data-anker=funktionsliste |
| `fnl-zahlen` | FunktionsListe.jsx:243 | &lt;div> &lt;span className="wchip slate">{liste.zahl.gesamt} {tt("Mit |  | data-anker=funktionsliste.zahlen |
| `fnl-zeitraum` | FunktionsListe.jsx:258 | &lt;p> {tt("Schichten und Dispo werden über den geladenen Plan gez… | liste.quellenGelesen.plan && liste.zeitraum | data-anker=funktionsliste.zeitraum |
| `fnl-unbekannt` | FunktionsListe.jsx:269 | &lt;p> {!liste.quellenGelesen.schein ? tt("Die Scheine sind nicht … | (!liste.quellenGelesen.schein \|\| !liste.quellenGelesen.plan) | data-anker=funktionsliste.unbekannt |
| `fnl-filter` | FunktionsListe.jsx:275 | &lt;div> &lt;label className="field fnl-feld"> &lt;span>{tt("Suche")} |  | data-anker=funktionsliste.filter |
| `fnl-suche` | FunktionsListe.jsx:279 | &lt;GeduldigesFeld> |  | data-anker=funktionsliste.suche |
| `fnl-funktion` | FunktionsListe.jsx:285 | &lt;JosanWahl> &lt;option value="">{tt("Alle Funktionen")} |  | data-anker=funktionsliste.funktion |
| `fnl-zuerst` | FunktionsListe.jsx:293 | &lt;input> &lt;span>{tt("Nicht eingeordnete zuerst")} |  |  |
| `fnl-refus` | FunktionsListe.jsx:299 | &lt;div> {refusText} | refusText | role=alert, data-anker=funktionsliste.refus |
| `fnl-liste` | FunktionsListe.jsx:301 | &lt;div> {zeilen.map((z) => ( &lt;div key={z.maId \|\| z.name} classNa |  | data-anker=funktionsliste.liste |
| `fnl-zeile-${(z.maId \|\| z.name)}` *(dyn.)* | FunktionsListe.jsx:304 | &lt;div> &lt;div className="fnl-kopfzeile"> &lt;span className="fnl-na | je Element von zeilen | data-anker=funktionsliste.zeile |
| `fnl-offen-${(z.maId \|\| z.name)}` *(dyn.)* | FunktionsListe.jsx:309 | &lt;span> {tt("nicht eingeordnet")} | je Element von zeilen · z.nichtEingeordnet | data-anker=funktionsliste.nicht-eingeordnet |
| `fnl-weg-${z.maId}-${c}` *(dyn.)* | FunktionsListe.jsx:327 | &lt;button> {tt("×")} | je Element von zeilen · !(z.nichtEingeordnet) · je Element von z.bestaetigt · !!z.maId && !z.ausgetreten && darfSchreiben · disabled={laeuft !== ""} | data-anker=funktionsliste.funktion-weg |
| `fnl-quelle-${(z.maId \|\| z.name)}` *(dyn.)* | FunktionsListe.jsx:343 | &lt;p> {z.quelleBestaetigt === "verwaltung" ? tt("Zuordnung der Ve… | je Element von zeilen · !z.nichtEingeordnet && z.quelleBestaetigt |  |
| `fnl-vorschlag-${(z.maId \|\| z.name)}-${v.code}` *(dyn.)* | FunktionsListe.jsx:354 | &lt;div> &lt;span className={"wchip " + (QUELLE_CHIP[v.quelle] \|\| "s | je Element von zeilen · z.vorgeschlagen.length > 0 · je Element von z.vorgeschlagen | data-anker=funktionsliste.vorschlag |
| `fnl-uebernehmen-${(z.maId \|\| z.name)}-${v.code}` *(dyn.)* | FunktionsListe.jsx:368 | &lt;button> {tt("Übernehmen")} | je Element von zeilen · z.vorgeschlagen.length > 0 · je Element von z.vorgeschlagen · disabled={!darfSchreiben \|\| laeuft !== ""} | data-anker=funktionsliste.uebernehmen |
| `fnl-nichts-${(z.maId \|\| z.name)}` *(dyn.)* | FunktionsListe.jsx:379 | &lt;p> {tt("Kein Schein, keine geleistete Schicht, kein Dispo-Eint… | je Element von zeilen · z.ohneHinweis |  |
| `fnl-wahl-${z.maId}-${f}` *(dyn.)* | FunktionsListe.jsx:401 | &lt;input> &lt;span>{codeTitel(f)} | je Element von zeilen · !!z.maId && !z.ausgetreten · je Element von wahlListe(z) · disabled={!darfSchreiben \|\| laeuft !== ""} |  |
| `fnl-alle-${z.maId}` *(dyn.)* | FunktionsListe.jsx:407 | &lt;p> {tt("Diese Person trägt bereits jede Funktion des Katalogs.… | je Element von zeilen · !!z.maId && !z.ausgetreten · !wahlListe(z).length |  |
| `fnl-zuordnen-${z.maId}` *(dyn.)* | FunktionsListe.jsx:413 | &lt;button> {gewaehlte(z).length > 1 ? `${tt("Zuordnen")} (${gewaehlte | je Element von zeilen · !!z.maId && !z.ausgetreten · disabled={!darfSchreiben \|\| laeuft !== "" \|\| !gewaehlte(z).length} | data-anker=funktionsliste.zuordnen |
| `fnl-was-${z.maId}` *(dyn.)* | FunktionsListe.jsx:435 | &lt;p> {rueckwegFuer(z.maId).code ? `${tt("Diese Funktion zurückne… | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && rueckwegFuer(z.maId) |  |
| `fnl-grund-${z.maId}` *(dyn.)* | FunktionsListe.jsx:444 | &lt;input> | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && rueckwegFuer(z.maId) | data-anker=funktionsliste.grund |
| `fnl-zurueck-ok-${z.maId}` *(dyn.)* | FunktionsListe.jsx:452 | &lt;button> {tt("Zurücknehmen")} | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && rueckwegFuer(z.maId) · disabled={!clean(grund) \|\| laeuft !== ""} | data-anker=funktionsliste.zuruecknehmen |
| `fnl-zurueck-${z.maId}` *(dyn.)* | FunktionsListe.jsx:463 | &lt;button> {tt("Einordnung zurücknehmen")} | je Element von zeilen · !z.nichtEingeordnet && darfSchreiben && !rueckwegFuer(z.maId) | data-anker=funktionsliste.rueckweg-auf |
| `fnl-leer` | FunktionsListe.jsx:471 | &lt;p> {clean(suche) \|\| clean(funktion) ? tt("Kein Mitarbeiter pas… | !zeilen.length |  |
| `fnl-ausgetretene` | FunktionsListe.jsx:482 | &lt;details> &lt;summary>{liste.ausgetretene.length} {tt("ausgeschiede | liste.ausgetretene.length > 0 | data-anker=funktionsliste.ausgetretene |
| `fnl-aus-${z.maId}` *(dyn.)* | FunktionsListe.jsx:486 | &lt;div> &lt;span className="fnl-name">{z.name} | liste.ausgetretene.length > 0 · je Element von liste.ausgetretene |  |

### urlaubverw (6)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-urlaub-schreibwache-refus` | VerwaltungBereich.jsx:1912 | &lt;div> 🔒 {wacheFehler} | wacheFehler | role=status |
| `urlaubvorlage-entfernen` *(prop)* | VerwaltungBereich.jsx:1924 | &lt;RueckwegKnopf> (testId) | vw.urlaubVorlage |  |
| `urlaub-anspruch-quelle` | VerwaltungBereich.jsx:2096 | &lt;div> {tt(entwurf.hinweis \|\| "")} | je Element von mitarbeiter · inEdit |  |
| `urlaub-anspruch-fehlt` | VerwaltungBereich.jsx:2103 | &lt;div> {tt("Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen")} | je Element von mitarbeiter · !(inEdit) · anspr.wert == null |  |
| `urlaub-uebertrag-verfallen` | VerwaltungBereich.jsx:2117 | &lt;div> {tt("verfallen am")} {uebertragVerfaelltAm(k.jahr \|\| now.ge | je Element von mitarbeiter · !(inEdit) · (+k.uebertrag > 0 && !uebGueltig) |  |
| `verfall-zurueck-${now.getFullYear()}` *(dyn.)* *(prop)* | VerwaltungBereich.jsx:2149 | &lt;RueckwegKnopf> (testId) | !!(vw.uebertragVerfallGebucht \|\| {})[now.getFullYear()] | data-id={now.getFullYear()} |

### verwaltung (Rahmen : dokumente|schulungen|urlaubverw|kosten|psakleidung|medizinisch|bestaetigungen) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `medizinisch-ohne-recht` | VerwaltungBereich.jsx:3104 | &lt;div> 🔒 {tt(MEDIZIN_GESPERRT_TEXT)} | !(vw.laedt) (sonst return &lt;…>) · case "medizinisch" · !(liestGesundheit(rolle)) | role=status |

### verwaltung (Rückweg-Knopf, partagé) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `{testId}` *(dyn.)* | RueckwegKnopf.jsx:72 | &lt;button> {tt(label)} | !(!darf) (sonst return null) · disabled={busy} | data-anker={anker}, data-id={datenId} |

## Recettes d'écran du domaine (`scripts/v10/lauf4/ecran/rezepte/*.json`)

| Recette | Écran | Ancres nommées (✓ présente · ✗ absente ; * = préfixe `^=`) | Pas CSS seuls | Toutes présentes |
|---|---|---|---|---|
| `rz-verwaltung-dokumenttypen-montage` | dokumente | `verwaltung.uebersicht` ✓ | 0 | oui |
| `rz-verwaltung-personalakte-trennen` | dokumente | `verwaltung.uebersicht` ✓ | 0 | oui |
| `tor-funktionenRepository-funktionenBestaetigen` | stamm | `funktionsliste.liste` ✓ · `fnl-wahl-${eingabe.maId}-${eingabe.codes.0}` ✓ · `fnl-wahl-${eingabe.maId}-${eingabe.codes.1}` ✓ · `fnl-wahl-${eingabe.maId}-${eingabe.codes.2}` ✓ · `fnl-wahl-${eingabe.maId}-${eingabe.codes.3}` ✓ · `fnl-wahl-${eingabe.maId}-${eingabe.codes.4}` ✓ · `fnl-wahl-${eingabe.maId}-${eingabe.codes.5}` ✓ · `fnl-zuordnen-${eingabe.maId}` ✓ | 0 | oui |
| `tor-funktionenRepository-funktionenZuruecknehmen` | stamm | `fnl-weg-${eingabe.maId}-${eingabe.codes.0}` ✓ · `fnl-grund-${eingabe.maId}` ✓ · `fnl-zurueck-ok-${eingabe.maId}` ✓ | 0 | oui |
| `tor-nichtkonformitaetenRepository-erklaerungAbgeben` | ma:antr | `ma.nk-erklaerung` ✓ · `ma.nk-erklaerung-text` ✓ · `ma.nk-erklaerung-senden` ✓ | 0 | oui |
| `tor-sonstigeAntraegeRepo-tauschKollegeAntwortZuruecknehmen` | antr | `antrag.kollege-antwort-grund` ✓ · `antrag.kollege-antwort-zuruecknehmen` ✓ | 0 | oui |
| `tor-sonstigeAntraegeRepository-abzugStornieren` | lohnauto | `lohn-abzuege.storno-oeffnen.${eingabe.id}.${eingabe.abzugIndex}` ✓ · `lohn-abzuege.vorschuss.${eingabe.id}` ✓ · `lohn-abzuege.storno-grund` ✓ · `lohn-abzuege.storno-bestaetigen` ✓ | 1 | oui |
| `tor-sonstigeAntraegeRepository-antragStellen` | ma/antr | `antrag-senden` ✓ | 3 | oui |
| `tor-sonstigeAntraegeRepository-checkinBuchen` | ma:antr | `mitarbeiter-checkin` ✓ | 1 | oui |
| `tor-sonstigeAntraegeRepository-genehmigungZuruecknehmen` | antr | `antrag.${eingabe.id}` ✓ | 0 | oui |
| `tor-sonstigeAntraegeRepository-tauschKollegeAntwort` | ma:antr | `mitarbeiter-tausch-antwort` ✓ | 1 | oui |
| `tor-sonstigeAntraegeRepository-tauschUmsetzen` | antr | `antrag.${eingabe.id}` ✓ | 0 | oui |
| `tor-sonstigeAntraegeRepository-tauschZurueckziehen` | antr | `antrag.${eingabe.id}` ✓ | 0 | oui |
| `tor-sonstigeAntraegeRepository-vorschussAbziehen` | lohnauto | `lohn-abzuege.vorschuss.${eingabe.id}` ✓ | 1 | oui |
| `tor-verwaltung-dokumentRegelSetzen` | stammdaten | `verwaltung.dokumentregel.${eingabe.regel}` ✓ | 0 | oui |
| `tor-verwaltungRepository-dokumentEndgueltigLoeschen` | dokumente | `verwaltung.ma-wahl` ✓ · `dok-endgueltig-*` ✓ | 2 | oui |
| `tor-verwaltungRepository-dokumentTypEndgueltigLoeschen` | dokumente | `dokumenttyp-endgueltig-*` ✓ | 2 | oui |
| `tor-verwaltungRepository-dokumentTypLoeschen` | dokumente | — | 2 | oui |
| `tor-verwaltungRepository-dokumentTypSpeichern` | dokumente | `dokumenttyp-warnstufen` ✓ | 1 | oui |
| `tor-verwaltungRepository-dokumentTypWiederherstellen` | dokumente | `dokumenttyp-zurueck-*` ✓ | 2 | oui |
| `tor-verwaltungRepository-dokumentWiederherstellen` | dokumente | `verwaltung.ma-wahl` ✓ · `dok-zurueck-*` ✓ | 2 | oui |
| `tor-verwaltungRepository-funktionenSetzen` | dokumente | `verwaltung.ma-wahl` ✓ · `verwaltung.unterlagenkasten` ✓ | 0 | oui |
| `tor-verwaltungRepository-kostenSpeichern` | kosten | — | 8 | oui |
| `tor-verwaltungRepository-kostenWiederherstellen` | kosten | `kosten-zurueck-*` ✓ | 2 | oui |
| `tor-verwaltungRepository-mitarbeiterEntfernt` | stamm | — | 1 | oui |
| `tor-verwaltungRepository-psaArtikelLoeschen` | psakleidung | `verwaltung.verwaltung.psa-artikel-loeschen` ✓ | 1 | oui |
| `tor-verwaltungRepository-psaArtikelSpeichern` | psakleidung | — | 7 | oui |
| `tor-verwaltungRepository-psaArtikelWiederherstellen` | psakleidung | `psa-artikel-zurueck-${eingabe.id}` ✓ | 2 | oui |
| `tor-verwaltungRepository-psaBestellungLiefern` | psakleidung | `verwaltung.verwaltung.psa-bestellung-liefern` ✓ | 0 | oui |
| `tor-verwaltungRepository-psaBestellungLoeschen` | psakleidung | `verwaltung.verwaltung.psa-bestellung-loeschen` ✓ | 1 | oui |
| `tor-verwaltungRepository-psaBestellungSpeichern` | psakleidung | `verwaltung-psa-bestellung-anlegen` ✓ | 7 | oui |
| `tor-verwaltungRepository-psaBestellungWiederherstellen` | psakleidung | `psa-bestellung-zurueck-${eingabe.id}` ✓ | 2 | oui |
| `tor-verwaltungRepository-psaLieferungStornieren` | psakleidung | `psa-lieferung-zurueck-${eingabe.id}` ✓ | 1 | oui |
| `tor-verwaltungRepository-schulungLoeschen` | schulungen | `verwaltung.schulung-loeschen` ✓ | 1 | oui |
| `tor-verwaltungRepository-schulungSpeichern` | schulungen | — | 7 | oui |
| `tor-verwaltungRepository-schulungWiederherstellen` | schulungen | `schulung-zurueck-${eingabe.id}` ✓ | 2 | oui |
| `tor-verwaltungRepository-uebertragVerfallAufheben` | urlaubverw | `verfall-zurueck-*` ✓ | 2 | oui |
| `tor-verwaltungRepository-uebertragVerfallBuchen` | urlaubverw | `urlaubverw` ✓ | 0 | oui |
| `tor-verwaltungRepository-urlaubStornieren` | antr | `teamleiter-antrag-urlaub` ✓ | 1 | oui |
| `tor-verwaltungRepository-urlaubVerbuchen` | antr | `teamleiter-antrag-urlaub` ✓ | 0 | oui |
| `tor-verwaltungRepository-urlaubVorlageEntfernen` | urlaubverw | `urlaubvorlage-entfernen` ✓ | 1 | oui |
| `tor-verwaltungRepository-urlaubVorlageSetzen` | urlaubverw | — | 2 | oui |
| `tor-zeitbefundRepository-abwesenheitEintragen` | abwesenheiten | `abw-volet-zeit` ✓ · `ze-schirm` ✓ · `ze-abwesenheit` ✓ | 1 | oui |

Note : une recette sans ancre nommée (ex. `tor-verwaltungRepository-schulungSpeichern`, `-psaArtikelSpeichern`, `-kostenSpeichern`, `-urlaubVorlageSetzen`, `-dokumentTypLoeschen`, `-mitarbeiterEntfernt`) vise l'écran par sélecteurs CSS (`section.sec:has(.sec-t:has-text("…"))`, `.kos-bereich …`, `details.vw-archiv > summary`, `tr[data-ma-id=…] button.edp-del`) : « toutes présentes » y est vrai par vacuité ; la refonte doit garder ces classes et titres de section, ou ces recettes doivent passer sur des ancres.

## Lectures Drehbuch (`docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.json`)

Total 1168 lectures ; 853 visent une ancre du domaine ; 1068 sont sur un écran du domaine. Par fichier : 2026-11-26.deckung.json 1, 2026-11-26.kontrolle.json 162, 2026-11-26.v3.json 64, 2026-11-27.deckung.json 4, 2026-11-27.kontrolle.json 96, 2026-11-27.stoerung.json 5, 2026-11-27.v3.json 60, 2026-11-28.deckung.json 4, 2026-11-28.kontrolle.json 1, 2026-11-28.v3.json 32, 2026-11-29.deckung.json 3, 2026-11-29.kontrolle.json 17, 2026-11-29.stoerung.json 6, 2026-11-29.v3.json 50, 2026-11-30.deckung.json 3, 2026-11-30.kontrolle.json 28, 2026-11-30.v3.json 47, 2026-12-01.deckung.json 4, 2026-12-01.kontrolle.json 9, 2026-12-01.v3.json 33, 2026-12-02.deckung.json 2, 2026-12-02.kontrolle.json 4, 2026-12-02.v3.json 27, 2026-12-03.kontrolle.json 30, 2026-12-03.v3.json 17, 2026-12-04.deckung.json 1, 2026-12-04.kontrolle.json 45, 2026-12-04.stoerung.json 2, 2026-12-04.v3.json 35, 2026-12-05.deckung.json 1, 2026-12-05.stoerung.json 1, 2026-12-05.v3.json 17, 2026-12-06.v3.json 15, 2026-12-07.deckung.json 1, 2026-12-07.kontrolle.json 54, 2026-12-07.v3.json 64, 2026-12-08.deckung.json 2, 2026-12-08.v3.json 25, 2026-12-09.deckung.json 3, 2026-12-09.v3.json 20, 2026-12-10.deckung.json 3, 2026-12-10.woche3.json 21, 2026-12-11.deckung.json 1, 2026-12-11.woche3.json 28, 2026-12-12.deckung.json 1, 2026-12-12.woche3.json 5, 2026-12-13.deckung.json 3, 2026-12-13.stoerung.json 3, 2026-12-13.woche3.json 6, 2026-12-14.deckung.json 2, 2026-12-14.woche3.json 32, 2026-12-15.deckung.json 3, 2026-12-15.stoerung.json 10, 2026-12-15.woche3.json 23, 2026-12-16.deckung.json 1, 2026-12-16.woche3.json 26, 2027-01-04.regression.json 2, 2027-01-07.kontrolle.json 3.

| Ancre | Lectures | Présente | Du domaine |
|---|---|---|---|
| `bestaetigungen` | 97 | oui | oui |
| `mitarbeiter-checkin` | 94 | oui | oui |
| `antr` | 50 | oui | oui |
| `abw-volet-uebersicht` | 48 | oui | oui |
| `teamleiter-antrag-urlaub` | 42 | oui | oui |
| `mitarbeiter-krank` | 34 | **non** | non |
| `mitarbeiter-vorschuss` | 33 | **non** | non |
| `mitarbeiter-urlaub` | 33 | **non** | non |
| `verwaltung-schulung-anlegen` | 31 | oui | oui |
| `verwaltung-urlaubskonto-bearbeiten` | 31 | oui | oui |
| `mitarbeiter-kraftstoff-beleg` | 31 | oui | non |
| `verwaltung-radare-dokumente` | 27 | oui | oui |
| `mitarbeiter-kraftstoff-anfrage` | 26 | **non** | non |
| `chefin-vorschuss` | 25 | **non** | non |
| `verwaltung-psa-artikel` | 23 | oui | oui |
| `verwaltung-stamm-mitarbeiter-entfernen` | 23 | **non** | non |
| `verwaltung-dokumenttyp-loeschen-retour` | 22 | oui | oui |
| `urlaubverw` | 21 | oui | oui |
| `einsatzleiter-antr-urlaub-voir` | 21 | oui | oui |
| `verwaltung-psa-livraison` | 19 | oui | oui |
| `verwaltung-psa-bestellung-loeschen-retour` | 17 | oui | oui |
| `einsatzleiter-antr-krank-decider` | 17 | oui | oui |
| `verwaltung-dokument-entfernen-retour` | 16 | oui | oui |
| `stammdaten.funktionen` | 16 | oui | oui |
| `verwaltung-schulung-loeschen-retour` | 16 | oui | oui |
| `verwaltung-urlaub-vorlage` | 15 | **non** | non |
| `ma-antrag-urlaub` | 15 | oui | oui |
| `verwaltung.dokument-neu` | 14 | oui | oui |
| `einsatzleiter-freigabe-decider` | 14 | oui | oui |
| `verwaltung-kosten-loeschen-retour` | 14 | oui | oui |
| `verwaltung-dokument-pruefen` | 13 | oui | oui |
| `abwesenheiten` | 13 | oui | oui |
| `verwaltung-funktionen` | 10 | oui | oui |
| `verwaltung-kosten-erfassen` | 10 | oui | oui |
| `einsatzleiter-freigabe-zuruecknehmen` | 10 | oui | oui |
| `stammdaten.mitarbeiter` | 9 | oui | oui |
| `mitarbeiter-tausch-antwort` | 9 | oui | oui |
| `verwaltung-abwesenheit-telefonisch` | 9 | oui | oui |
| `verwaltung-verfall-aufheben` | 8 | oui | oui |
| `stammdaten.mitarbeiter-suche` | 8 | oui | oui |
| `verwaltung-medizinisch-oeffnen` | 8 | oui | oui |
| `verwaltung.verwaltung.dokument-typ-pflicht-umschalten` | 7 | oui | oui |
| `verwaltung-psa-bestellung-anlegen` | 7 | oui | oui |
| `objekt` | 7 | **non** | non |
| `verwaltung-dokument-endgueltig` | 7 | **non** | non |
| `einsatzleiter-antr-au-fehlt` | 7 | **non** | non |
| `ze-ruecknahme` | 7 | oui | non |
| `ma.nk-erklaerung-senden` | 7 | oui | non |
| `dokumenttyp-warnstufen` | 6 | oui | oui |
| `verwaltung.dokumentregel.auch_fehlend` | 6 | oui | oui |
| `schale-glocke-panel` | 6 | oui | non |
| `verwaltung.dokument-anfordern` | 6 | oui | oui |
| `ze-abwesenheit` | 6 | oui | non |
| `abw-volet` | 5 | oui | oui |
| `psakleidung` | 4 | oui | oui |
| `schulungen` | 4 | **non** | non |
| `hoch474-ma-antr` | 4 | **non** | non |
| `pflichten.deckung` | 4 | oui | non |
| `dokumente` | 3 | oui | oui |
| `verwaltung-stamm-nouveau-mitarbeiter` | 3 | **non** | non |
| `mitarbeiter-tausch` | 3 | oui | oui |
| `akte.schirm` | 3 | oui | non |
| `hoch474-dokumente` | 3 | **non** | non |
| `hoch474-schulungen` | 3 | **non** | non |
| `hoch474-medizinisch` | 3 | **non** | non |
| `pflichten.grenzen` | 3 | oui | non |
| `ma-antrag-kraftstoff` | 3 | oui | oui |
| `antrag-krank` | 3 | oui | oui |
| `mitarbeiter-sonstige` | 2 | oui | oui |
| `ma/antr` | 2 | **non** | non |
| `verwaltung-medizinisch-hochladen` | 2 | oui | oui |
| `kosten` | 2 | oui | oui |
| `medizinisch` | 2 | oui | oui |
| `schale-glocke` | 2 | oui | non |
| `vorschuss-summe-abgezogen` | 2 | oui | non |
| `funktionsliste.zeile` | 2 | oui | oui |
| `antr-ln-anfragen` | 2 | oui | oui |
| `verwaltung.dokument` | 2 | oui | oui |
| `pflichten.nicht-gemessen` | 2 | oui | non |
| `pflichten.liste` | 2 | oui | non |
| `verwaltung.uebersicht.gesperrt` | 2 | oui | oui |
| `funktionsliste.ausgetretene` | 2 | oui | oui |
| `mitarbeiter-gespraech` | 1 | oui | oui |
| `stammdaten.verbunden-oeffnen` | 1 | oui | oui |
| `tutorial.leiste` | 1 | oui | non |
| `tutorial.halo` | 1 | oui | non |
| `tutorial.stand` | 1 | oui | non |
| `tutorial.ende` | 1 | oui | non |
| `funktionsliste.bestaetigt` | 1 | oui | oui |
| `mitarbeiter-ln` | 1 | **non** | non |
| `funktionsliste.rueckweg` | 1 | oui | oui |
| `funktions-lage` | 1 | oui | oui |
| `funktionsliste.funktion` | 1 | oui | oui |
| `akte.dokument-oeffnen` | 1 | oui | non |
| `master-personalakte-trennen` | 1 | oui | oui |
| `pflichten.offen` | 1 | oui | non |
| `abw-volet-zeit` | 1 | oui | oui |
| `kraftstoff.meine-anfragen` | 1 | oui | non |
| `verwaltung.dokument.status` | 1 | oui | oui |
| `verwaltung.unterlagenkasten` | 1 | oui | oui |

## Ancres citées absentes à 40211a70b (`fehlend`)

| Ancre | Citée par | Total |
|---|---|---|
| `mitarbeiter-krank` | drehbuch 34 | 34 |
| `mitarbeiter-urlaub` | drehbuch 33 | 33 |
| `mitarbeiter-vorschuss` | drehbuch 33 | 33 |
| `mitarbeiter-kraftstoff-anfrage` | drehbuch 26 | 26 |
| `chefin-vorschuss` | drehbuch 25 | 25 |
| `verwaltung-stamm-mitarbeiter-entfernen` | drehbuch 23 | 23 |
| `verwaltung-urlaub-vorlage` | drehbuch 15 | 15 |
| `einsatzleiter-antr-au-fehlt` | drehbuch 7 | 7 |
| `objekt` | drehbuch 7 | 7 |
| `verwaltung-dokument-endgueltig` | drehbuch 7 | 7 |
| `hoch474-ma-antr` | drehbuch 4 | 4 |
| `schulungen` | drehbuch 4 | 4 |
| `hoch474-dokumente` | drehbuch 3 | 3 |
| `hoch474-medizinisch` | drehbuch 3 | 3 |
| `hoch474-schulungen` | drehbuch 3 | 3 |
| `verwaltung-stamm-nouveau-mitarbeiter` | drehbuch 3 | 3 |
| `ma/antr` | drehbuch 2 | 2 |
| `mitarbeiter-ln` | drehbuch 1 | 1 |

Lecture : `mitarbeiter-krank|-urlaub|-vorschuss|-ln`, `chefin-vorschuss`, `einsatzleiter-antr-au-fehlt`, `verwaltung-urlaub-vorlage`, `verwaltung-dokument-endgueltig`, `verwaltung-stamm-mitarbeiter-entfernen`, `verwaltung-stamm-nouveau-mitarbeiter` n'existent que dans `src/diagnose/*.json` et les bancs (aucun rendu) ; `hoch474-*` sont des ids de recette, pas des ancres (cf. `src/__tests__/lauf4/leser-anker-poser.test.js` ⑲) ; `schulungen` : le `case "schulungen"` de VerwaltungBereich rend `SchulungenTab` sans le `<div className="jt-tor" data-anker=…>` que portent les autres vues ; (le 🗑 de la table MITARBEITER, App.jsx:19369, est un `button.edp-del` sans ancre ; la recette `tor-verwaltungRepository-mitarbeiterEntfernt` le vise par `tr[data-ma-id=…] button.edp-del`) ; `objekt` et `ma/antr` sont des noms d'écran/valeurs, pas des ancres ; `mitarbeiter-kraftstoff-anfrage` est lu sur ma:antr mais relève de Kraftstoff (FUHRPARK).

## Ancres voisines hors périmètre (même vocabulaire, autres domaines)

- `bk-hinweis-abwesenheit` — src/modules/lohn/components/BueroKalender.jsx:420
- `bk-summe-abwesend` — src/modules/lohn/components/BueroKalender.jsx:407
- `lohn-abwesenheit-hinweise` — src/modules/lohn/components/AbwesenheitHinweise.jsx:38
- `lohn-abzuege.vorschuss.` — src/modules/lohn/components/LohnabzuegeTab.jsx:488
- `lohn-urlaub-kuerzung-unbezahlt` — src/modules/lohn/components/AbwesenheitHinweise.jsx:44
- `lohn-urlaubsentgelt` — src/modules/lohn/components/LohnBereich.jsx:2316
- `qm.nachfassen-urlaub` — src/modules/audit/components/QmUebersicht.jsx:282
- `qm.nachfassen-urlaub.alter` — src/modules/audit/components/QmUebersicht.jsx:299
- `qm.nachfassen-urlaub.grenze` — src/modules/audit/components/QmUebersicht.jsx:284
- `qm.nachfassen-urlaub.knopf` — src/modules/audit/components/QmUebersicht.jsx:307
- `qm.nachfassen-urlaub.laedt` — src/modules/audit/components/QmUebersicht.jsx:290
- `qm.nachfassen-urlaub.leer` — src/modules/audit/components/QmUebersicht.jsx:314
- `qm.nachfassen-urlaub.liste` — src/modules/audit/components/QmUebersicht.jsx:292
- `qm.nachfassen-urlaub.meldung` — src/modules/audit/components/QmUebersicht.jsx:317
- `qm.nachfassen-urlaub.ueberfaellig` — src/modules/audit/components/QmUebersicht.jsx:302
- `qm.nachfassen-urlaub.verweigert` — src/modules/audit/components/QmUebersicht.jsx:287
- `qm.nachfassen-urlaub.zeile` — src/modules/audit/components/QmUebersicht.jsx:294
- `verwaltung-datencenter-anfordern` — src/modules/datencenter/components/DokumentPruefDialog.jsx:170
- `verwaltung-unterkunft-vertrag` — src/modules/unterkunft/components/UnterkunftVertraege.jsx:282
- `verwaltung-unterkunft-vertrag-aus-hausdaten` — src/modules/unterkunft/components/UnterkunftVertraege.jsx:261
- `verwaltung-unterkunft-vertrag-uebernehmen` — src/modules/unterkunft/components/UnterkunftVertraege.jsx:268
- `vorschuss-summe-abgezogen` — src/modules/lohn/components/LohnabzuegeTab.jsx:468
- `ze-abwesenheit` — src/modules/zeitbefund/components/Zeiterfassung.jsx:1051
- `ze-chip-abwesenheit` — src/modules/zeitbefund/components/Zeiterfassung.jsx:1132

