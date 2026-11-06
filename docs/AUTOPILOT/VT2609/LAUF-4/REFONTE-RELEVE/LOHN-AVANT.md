# Lohn & Gehalt — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `lohn` · source : `git show 40211a70b:…` uniquement. Données complètes : `LOHN-AVANT.json` (même dossier).

## Comptes

| Mesure | Nombre |
|---|---|
| `data-anker` du périmètre (éléments) | 139 |
| … dont dynamiques (gabarit) | 8 |
| … dont posé par prop (`ankerName`) | 1 (`lohn-ziel-wochenstunden`) |
| `data-testid` du périmètre (aussi lus comme ancres par `code-anker.mjs` / `selektorVon`) | 109 (après critique : le gabarit `${x.testid}` remplacé par ses 3 valeurs fermées) |
| Recettes d'écran du domaine | 22 |
| … toutes ancres présentes à 40211a70b | 20 |
| Lectures Drehbuch visant une ancre du domaine | 794 (37 ancres distinctes) |
| Lectures Drehbuch sur un écran Lohn, ancre hors fichiers Lohn mais présente | 74 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 31 (306 citations) |

Périmètre : src/modules/lohn/components/** (hors __tests__) ; src/modules/buero/** (vide à 40211a70b) ; src/legacy/App.jsx: LohnView 13848-13942, LohnSaetze 13943-14238, LohnZustaendig 14239-14245, LohnSaetzeView 14246-14284, ZuschlagConfig 15958-16077, LohnMonatView 16213-16936.

Règle de présence : présente à 40211a70b = nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur un git archive de 40211a70b (data-anker/data-testid/data-geste littéraux, expressions, props rendus, tables gelées), ou gabarit dynamique du domaine, ou résolution ANKER-RESOLUTION-LAUF3.json.

## Ancres `data-anker` par écran

### loehne (Stundensätze) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `loehne-nur-lesen` | App.jsx:14071 | &lt;div> 🔒 {lohnSperre} — {tt("Nur lesen — dein Profil darf  | lohnSperre |  |

### lohn / loehne / lohnmonat (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn-zustaendig-${view} *(dyn.)*` | App.jsx:14242 | &lt;div> |  |  |

### lohnmonat (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lm-volet-zeit` | App.jsx:16678 | &lt;button> 🕐 {tt("Zeiterfassung")} |  |  |

### lohnmonat › Mitarbeiter-Verlauf (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn-monat-sonderfall` | App.jsx:16895 | &lt;button> {sf8?"⚑":"⚐"} | darf8 |  |

### lohnauto › Lohn-Monat (9)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn-krank-7-woche` | lohn/AbwesenheitHinweise.jsx:40 | &lt;div> ⚠ | krank.length\|\|kuerzung.length (sonst return null) · je Element von krank | data-id |
| `lohn-urlaub-kuerzung-unbezahlt` | lohn/AbwesenheitHinweise.jsx:44 | &lt;div> ℹ | krank.length\|\|kuerzung.length (sonst return null) · je Element von kuerzung | data-id |
| `lohn-monat-ouvrir` | lohn/LohnBereich.jsx:1050 | &lt;span> {tt("LOHN-MONAT — AUTOMATISCH")} |  |  |
| `lohn-export-datev` | lohn/LohnBereich.jsx:1117 | &lt;button> {tt("DATEV")} | disabled={nurLesen} |  |
| `lohn.export-gesamt` | lohn/LohnBereich.jsx:1120 | &lt;button> {tt("Gesamt")} | disabled={nurLesen} |  |
| `lohn-ausgleich-vormonat` | lohn/LohnBereich.jsx:1201 | &lt;div> ↺ {ausgleichMonat.alteRegel ? tt("Ausgleich aus dem | ausgleichMonat && ausgleichMonat.summe.personen > 0 | data-testid |
| `lohn-bereits-ausgezahlt` | lohn/LohnBereich.jsx:1201 | &lt;div> 💶 {monthLabel(mk)}: {ausgleichEigen.alteRegel ? tt( | ausgleichMonat && ausgleichMonat.summe.personen > 0 | data-testid |
| `lohn-monat-abschluss-abweichung` | lohn/LohnBereich.jsx:1201 | &lt;div> ⚠ {tt("Der Monat hat sich seit dem Abschluss veränd | ausgleichMonat && ausgleichMonat.summe.personen > 0 |  |
| `lohn.sammelfreigabe` | lohn/SammelFreigabeKnopf.jsx:54 | &lt;button> 💶 {tt("Alle prüfbaren freigeben")} ({kandidaten. | !!res.rows.length · disabled={laeuft} |  |

### lohnauto › Büro (Monatskalender) (27)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `bk` | lohn/BueroKalender.jsx:276 | &lt;div> | darfBuchen && !geschlossen && erfassungsArt==="kalender" |  |
| `bk-kopf` | lohn/BueroKalender.jsx:277 | &lt;div> | darfBuchen && !geschlossen && erfassungsArt==="kalender" |  |
| `bk-mitarbeiter` | lohn/BueroKalender.jsx:288 | &lt;JosanWahl> [aria-label={tt("Mitarbeiter")}] | darfBuchen && !geschlossen && erfassungsArt==="kalender" |  |
| `bk-werkzeug` | lohn/BueroKalender.jsx:298 | &lt;div> | darfBuchen && !geschlossen && erfassungsArt==="kalender" |  |
| `bk-art-${a} *(dyn.)*` | lohn/BueroKalender.jsx:302 | &lt;button> {tt(ART_LABEL[a])} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · je Element von AUSNAHME_ARTEN |  |
| `bk-halb` | lohn/BueroKalender.jsx:308 | &lt;button> ½ {tt("halber Tag")} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · disabled={!!kalender && kalende |  |
| `bk-zuruecknehmen` | lohn/BueroKalender.jsx:314 | &lt;button> ↺ {tt("Klicks zurücknehmen")} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · disabled={!Object.keys(klicks). |  |
| `bk-leer-mitarbeiter` | lohn/BueroKalender.jsx:321 | &lt;div> {tt("Wählen Sie einen Büro-Mitarbeiter.")} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !ma |  |
| `bk-leer-antraege` | lohn/BueroKalender.jsx:324 | &lt;div> {tt("Anträge werden gelesen …")} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!ma && antraege == null |  |
| `bk-leer-eintraege` | lohn/BueroKalender.jsx:327 | &lt;div> {tt("Erfasste Büro-Tage werden gelesen …")} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!ma && antraege != null && ein |  |
| `bk-fehler` | lohn/BueroKalender.jsx:329 | &lt;div> {fehler} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!fehler |  |
| `bk-fehlt-${f.was} *(dyn.)*` | lohn/BueroKalender.jsx:331 | &lt;div> {f.text} | darfBuchen && !geschlossen && erfassungsArt==="kalender" · je Element von !!kalender && ka |  |
| `bk-verworfen` | lohn/BueroKalender.jsx:333 | &lt;div> {tt("Einige Klicks gelten nicht mehr")}: {verworfen | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!verworfen.length |  |
| `bk-wochentage` | lohn/BueroKalender.jsx:338 | &lt;div> {DAYS_S.map((d) => | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender |  |
| `bk-gitter` | lohn/BueroKalender.jsx:346 | &lt;div> {Array.from({ length: luecken }, (_, i) => [aria-la | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender |  |
| `bk-tag-${t.datum} *(dyn.)*` | lohn/BueroKalender.jsx:372 | &lt;button> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender · je Element von kal | data-art, data-quelle, data-datum |
| `bk-legende` | lohn/BueroKalender.jsx:395 | &lt;div> {LEGENDE.map((a) => ( | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender |  |
| `bk-lg-${a} *(dyn.)*` | lohn/BueroKalender.jsx:397 | &lt;span> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender · je Element von LEG |  |
| `bk-summe` | lohn/BueroKalender.jsx:404 | &lt;div> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender · !!bilanz |  |
| `bk-summe-vertrag` | lohn/BueroKalender.jsx:405 | &lt;span> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender · !!bilanz |  |
| `bk-summe-erfasst` | lohn/BueroKalender.jsx:406 | &lt;span> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender · !!bilanz |  |
| `bk-summe-abwesend` | lohn/BueroKalender.jsx:407 | &lt;span> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender · !!bilanz |  |
| `bk-summe-stunden` | lohn/BueroKalender.jsx:408 | &lt;span> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender · !!bilanz |  |
| `bk-hinweis-abwesenheit` | lohn/BueroKalender.jsx:420 | &lt;span> {tt("Ein Klick auf eine Abwesenheit wird nicht ges | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender |  |
| `bk-aktionen` | lohn/BueroKalender.jsx:422 | &lt;div> | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender |  |
| `bk-hinweis` | lohn/BueroKalender.jsx:423 | &lt;span> {tt("Nichts zählt vor der Prüfung — übernommene Ta | darfBuchen && !geschlossen && erfassungsArt==="kalender" · !!kalender | data-info |
| `bk-uebernehmen` | lohn/BueroKalender.jsx:426 | &lt;button> ✓ {tt("Monat übernehmen")}{neue && neue.length ? | darfBuchen && !geschlossen && erfassungsArt==="kalender" · disabled={!!uebernahmeGrund} |  |

### lohnauto › Büro (Büro-Personal) (10)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn.buero-personal` | lohn/BueroPersonal.jsx:175 | &lt;section> | siehtBueroPersonal(drole) |  |
| `lohn.buero-personal.umstellen` | lohn/BueroPersonal.jsx:188 | &lt;div> | siehtBueroPersonal(drole) · umstellen |  |
| `lohn.buero-personal.umstellen.wer` | lohn/BueroPersonal.jsx:191 | &lt;span> | siehtBueroPersonal(drole) · umstellen |  |
| `lohn.buero-personal.umstellen.feldsperre` | lohn/BueroPersonal.jsx:197 | &lt;div> 🔒 {tt("Hier nur der Einsatzbereich — die übrigen Fe | siehtBueroPersonal(drole) · umstellen · umMa && !darfFicheAendern(drole, umMa) |  |
| `lohn.buero-personal.leer` | lohn/BueroPersonal.jsx:200 | &lt;div> {tt("Noch kein Büro-Personal.")} | siehtBueroPersonal(drole) · !sichtbar.length ? (wahr-Zweig) |  |
| `lohn.buero-personal.geloescht` | lohn/BueroPersonal.jsx:216 | &lt;span> · {tt("gelöscht")} {tag(z.fiche.geloescht.am)} · { | siehtBueroPersonal(drole) · !sichtbar.length ? (wahr-Zweig) · je Element von sichtbar · z. |  |
| `lohn.buero-personal.form` | lohn/BueroPersonal.jsx:231 | &lt;div> | siehtBueroPersonal(drole) · offen |  |
| `lohn.buero-personal.nur-verwaltung` | lohn/BueroPersonal.jsx:233 | &lt;div> {tt("Diese Fiche ist keine Büro-Fiche — ihre Felder | siehtBueroPersonal(drole) · offen · fiche && ficheGesperrt && mutiere |  |
| `lohn.buero-personal.satz-ab` | lohn/BueroPersonal.jsx:259 | &lt;span> {tt("gilt ab")} {tag(form.stundenlohnAb)} | siehtBueroPersonal(drole) · offen · form.modus === "fix" ? (wahr-Zweig) · form.stundenlohn |  |
| `lohn.buero-personal.loeschen` | lohn/BueroPersonal.jsx:276 | &lt;div> | siehtBueroPersonal(drole) · loeschbar && loeschGrund !== null |  |

### lohnauto › Büro (14)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `buero-erfassungsart` | lohn/BueroTab.jsx:609 | &lt;div> [aria-label={tt("Art der Erfassung")}] | darfBuchen && !geschlossen |  |
| `buero-erfassung-tag` | lohn/BueroTab.jsx:613 | &lt;button> 🕐 {tt("Tag für Tag")} | darfBuchen && !geschlossen |  |
| `buero-erfassung-kalender` | lohn/BueroTab.jsx:617 | &lt;button> 🗓 {tt("Monatskalender")} | darfBuchen && !geschlossen | data-testid |
| `buero-kalender-karte` | lohn/BueroTab.jsx:624 | &lt;div> | darfBuchen && !geschlossen && erfassungsArt === "kalender" |  |
| `lohn.buero.geprueft` | lohn/BueroTab.jsx:702 | &lt;span> ✓ {e.geprueft.von} | je Element von eintraege · e.geprueft ? (wahr-Zweig) | data-ma, data-datum |
| `lohn.buero.pruefung-aufheben` | lohn/BueroTab.jsx:713 | &lt;button> {tt("Zurücknehmen")} | je Element von eintraege · e.geprueft ? (wahr-Zweig) · darfBuchen && !geschlossen && (aufh | data-buero-key |
| `lohn.buero.pruefen` | lohn/BueroTab.jsx:724 | &lt;button> {tt("Validieren")} | je Element von eintraege · e.geprueft ? (wahr-Zweig) | data-buero-key, data-ma, data-datum |
| `lohn.buero.offen-nach-abschluss` | lohn/BueroTab.jsx:733 | &lt;span> {geschlossen ? `${tt("offen")} — ${tt(BUERO_OFFEN_ | je Element von eintraege · e.geprueft ? (wahr-Zweig) |  |
| `lohn.buero.loeschen` | lohn/BueroTab.jsx:751 | &lt;button> {tt("×")} | darfBuchen && !geschlossen | data-buero-key |
| `lohn.buero.bearbeiten` | lohn/BueroTab.jsx:798 | &lt;button> {tt("Korrektur speichern")} | korrFuer === e.id · disabled={!korrGrund.trim()} | data-buero-key |
| `lohn.buero.wiederherstellen` | lohn/BueroTab.jsx:840 | &lt;button> ↩ {tt("Wiederherstellen")} | !!korb.length · je Element von korb · darfBuchen && !geschlossen | data-buero-key |
| `lohn.buero.offen-nach-abschluss-summe` | lohn/BueroTab.jsx:883 | &lt;div> ⚠ {offeneImMonat} {tt("Einträge")} {tt(BUERO_OFFEN_ | geschlossen && bAbschluss · offeneImMonat > 0 |  |
| `lohn.buero.schliessen-offen` | lohn/BueroTab.jsx:921 | &lt;span> {offeneImMonat} {tt(BUERO_OFFEN_TEXT)} | darfBuchen && !geschlossen && !!eintraege.length · darfSchliessen && offeneImMonat > 0 |  |
| `lohn.buero.konto` | lohn/BueroTab.jsx:1014 | &lt;span> {tt("Konto")} {kontoJe[z.maId].stand > 0 ? "+" : " | je Element von zeilen.filter((z) => !suche \|\| String(z.name \|\| "").toLowerCase().inclu |  |

### lohnauto › Büro (Büro-Personal) + stamm › Mitarbeiter (App.jsx:19365) (2)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `ma.einsatzbereich` | lohn/EinsatzbereichFeld.jsx:37 | &lt;span> |  |  |
| `lohn.buero-hinweis` | lohn/EinsatzbereichFeld.jsx:71 | &lt;div> {tt("Diese Mitarbeiter haben Büro-Stunden, werden a |  |  |

### loehne (Konditionen gültig ab) (28)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `kondition.schirm` | lohn/KonditionenGueltigAb.jsx:166 | &lt;section> [aria-label={tt("Konditionen mit Gültig-ab")}] | SichtbarBlock (lazy, en bas de page) |  |
| `kondition.kopf` | lohn/KonditionenGueltigAb.jsx:167 | &lt;header> | SichtbarBlock (lazy, en bas de page) |  |
| `kondition.stichtag` | lohn/KonditionenGueltigAb.jsx:177 | &lt;label> | SichtbarBlock (lazy, en bas de page) |  |
| `kondition.unbekannt` | lohn/KonditionenGueltigAb.jsx:191 | &lt;p> {tt("Noch nicht gemessen — die Konditionen wurden nic | SichtbarBlock (lazy, en bas de page) · befund.stand === "unbekannt" |  |
| `kondition.leer` | lohn/KonditionenGueltigAb.jsx:194 | &lt;p> {tt("Keine datierte Kondition. Es gilt der Satz aus d | SichtbarBlock (lazy, en bas de page) · befund.stand === "leer" |  |
| `kondition.verworfen` | lohn/KonditionenGueltigAb.jsx:197 | &lt;p> {tt("{n} Einträge sind unlesbar und zahlen niemanden. | SichtbarBlock (lazy, en bas de page) · befund.verworfen > 0 |  |
| `kondition.neu` | lohn/KonditionenGueltigAb.jsx:203 | &lt;div> | SichtbarBlock (lazy, en bas de page) |  |
| `kondition.mitarbeiter` | lohn/KonditionenGueltigAb.jsx:209 | &lt;JosanWahl> | SichtbarBlock (lazy, en bas de page) · disabled={!darf \|\| ohneMa} | data-testid |
| `kondition.art` | lohn/KonditionenGueltigAb.jsx:219 | &lt;JosanWahl> | SichtbarBlock (lazy, en bas de page) · disabled={!clean(ruecknahme.grund) \|\| laeuft} | data-testid |
| `kondition.funktion` | lohn/KonditionenGueltigAb.jsx:234 | &lt;GeduldigesFeld> | SichtbarBlock (lazy, en bas de page) · disabled={!darf \|\| entwurf.art === "grundlohn"} | data-testid |
| `kondition.betrag` | lohn/KonditionenGueltigAb.jsx:242 | &lt;GeduldigesFeld> | SichtbarBlock (lazy, en bas de page) · disabled={!darf} | data-testid |
| `kondition.gueltig-ab` | lohn/KonditionenGueltigAb.jsx:250 | &lt;DatumFeld> | SichtbarBlock (lazy, en bas de page) · disabled={!darf} | data-testid |
| `kondition.notiz` | lohn/KonditionenGueltigAb.jsx:258 | &lt;GeduldigesFeld> | SichtbarBlock (lazy, en bas de page) · disabled={!darf} | data-testid |
| `kondition.probe` | lohn/KonditionenGueltigAb.jsx:267 | &lt;p> {tt("Laut Konditionen am {tag}:").replace("{tag}", be | SichtbarBlock (lazy, en bas de page) · probe \|\| probeAlle ? (wahr-Zweig) · probe |  |
| `kondition.probe-alle` | lohn/KonditionenGueltigAb.jsx:278 | &lt;p> {tt("Zusatz für alle, Code {code}, am {tag}:").replac | SichtbarBlock (lazy, en bas de page) · probe \|\| probeAlle ? (wahr-Zweig) · probeAlle ? ( |  |
| `kondition.aktionen` | lohn/KonditionenGueltigAb.jsx:285 | &lt;div> | SichtbarBlock (lazy, en bas de page) |  |
| `kondition.speichern` | lohn/KonditionenGueltigAb.jsx:286 | &lt;button> {tt("Speichern")} | SichtbarBlock (lazy, en bas de page) · disabled={!darf \|\| !!fehler \|\| laeuft} | data-testid |
| `kondition.serien` | lohn/KonditionenGueltigAb.jsx:298 | &lt;ul> {serien.map((serie) => { const hist = konditionHisto | SichtbarBlock (lazy, en bas de page) · serien.length === 0 ? null : ( |  |
| `kondition.serie` | lohn/KonditionenGueltigAb.jsx:303 | &lt;li> | SichtbarBlock (lazy, en bas de page) · serien.length === 0 ? null : ( · je Element von ser |  |
| `kondition.serie-auf` | lohn/KonditionenGueltigAb.jsx:305 | &lt;button> | SichtbarBlock (lazy, en bas de page) · serien.length === 0 ? null : ( · je Element von ser | data-testid |
| `kondition.verlauf` | lohn/KonditionenGueltigAb.jsx:312 | &lt;ol> {hist.map((v) => ( | SichtbarBlock (lazy, en bas de page) · serien.length === 0 ? null : ( · je Element von ser |  |
| `kondition.version` | lohn/KonditionenGueltigAb.jsx:314 | &lt;li> | SichtbarBlock (lazy, en bas de page) · je Element von serien · auf · je Element von hist |  |
| `kondition.stand` | lohn/KonditionenGueltigAb.jsx:315 | &lt;span> {tt(CHIP_LABEL[v.stand])} | SichtbarBlock (lazy, en bas de page) · je Element von serien · auf · je Element von hist |  |
| `kondition.zuruecknehmen` | lohn/KonditionenGueltigAb.jsx:323 | &lt;button> {tt("Zurücknehmen")} | SichtbarBlock (lazy, en bas de page) · je Element von serien · auf · je Element von hist · | data-testid |
| `kondition.ruecknahme` | lohn/KonditionenGueltigAb.jsx:341 | &lt;div> | SichtbarBlock (lazy, en bas de page) · ruecknahme |  |
| `kondition.grund` | lohn/KonditionenGueltigAb.jsx:346 | &lt;GeduldigesFeld> | SichtbarBlock (lazy, en bas de page) · ruecknahme | data-testid |
| `kondition.abbrechen` | lohn/KonditionenGueltigAb.jsx:350 | &lt;button> {tt("Abbrechen")} | SichtbarBlock (lazy, en bas de page) · ruecknahme |  |
| `kondition.ruecknahme-los` | lohn/KonditionenGueltigAb.jsx:352 | &lt;button> {tt("Zurücknehmen")} | SichtbarBlock (lazy, en bas de page) · ruecknahme · disabled={!clean(ruecknahme.grund) \|\ | data-testid |

### lohnauto › Lohn-Monat (Zeile) (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn.monat-zeile` | lohn/LohnBereich.jsx:1318 | &lt;tr> |  | data-id |
| `lohn-freigeben` | lohn/LohnBereich.jsx:1393 | &lt;button> 💶 {tt("Lohn freigeben")} | darfFreigeben && !frei && (() => · disabled={gesperrt \|\| undefined} | data-id |
| `lohn-freigabe-zurueck` | lohn/LohnBereich.jsx:1405 | &lt;button> ↩ {tt("Freigabe zurücknehmen")} | darfFreigeben && frei | data-testid, data-id |

### lohnauto › Konditionen (12)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn-konfig-auto` | lohn/LohnBereich.jsx:2218 | &lt;div> |  |  |
| `lohn-absenzen-lohn` | lohn/LohnBereich.jsx:2264 | &lt;tr> | je Element von VERTRAGS_KATALOG | data-id |
| `lohn-urlaubsentgelt` | lohn/LohnBereich.jsx:2316 | &lt;div> |  |  |
| `lohn.konfig.nurBestaetigt` | lohn/LohnBereich.jsx:2344 | &lt;input> {tt("Nur bestätigte Stunden zählen (grün)")} |  |  |
| `lohn.konfig.rundung` | lohn/LohnBereich.jsx:2348 | &lt;JosanWahl> |  |  |
| `lohn-ziel-wochenstunden` | lohn/LohnBereich.jsx:2370 | &lt;GeduldigesFeld type=number> (label « Ziel-Wochenstunden  |  | ankerName |
| `lohn-zuschlag-saetze` | lohn/LohnBereich.jsx:2427 | &lt;section> |  |  |
| `lohn.vma.modus` | lohn/LohnBereich.jsx:2527 | &lt;JosanWahl> |  |  |
| `lohn.vma.satz` | lohn/LohnBereich.jsx:2534 | &lt;input> € |  |  |
| `lohn.vma.schwelle` | lohn/LohnBereich.jsx:2538 | &lt;input> h |  |  |
| `lohn.vma.gueltigAb` | lohn/LohnBereich.jsx:2545 | &lt;DatumFeld> [aria-label={tt("gültig ab")}] |  |  |
| `lohn.vma.speichern` | lohn/LohnBereich.jsx:2556 | &lt;button> {tt("VMA-Regel speichern")} | disabled={!vmaEntwurf} |  |

### lohnauto (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohnauto` | lohn/LohnBereich.jsx:2764 | &lt;div> |  |  |

### lohn / lohnmonat / loehne / lohnauto (bandeau) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn.betrag_hinweis` | lohn/LohnBetragHinweis.jsx:20 | &lt;div> 🔒 {tt(LOHN_BETRAG_HINWEIS)} | !(hatRecht("lohn.betraege_lesen") && hatRecht("lohn.select")) (sonst return null) |  |

### Baustellen-Postfach (hors écrans Lohn, fichier du module lohn) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `postfach.lohnsperren` | lohn/LohnSperrenBaustelle.jsx:29 | &lt;section> | darf && week (sonst return null) | data-testid |

### lohnauto › Abzüge (9)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `chefin-lohn-abzuege` | lohn/LohnabzuegeTab.jsx:127 | &lt;div> |  | data-id |
| `lohn-abzuege-kraftstoff-storno` | lohn/LohnabzuegeTab.jsx:165 | &lt;button> ↩ {tt("Entscheidung zurücknehmen")} | l.status === "bestaetigt" && darfZurueck && !stoOffen · disabled={busy \|\| !!l.rueckzahlu | data-id |
| `lohn-abzuege-kraftstoff-storno-grund` | lohn/LohnabzuegeTab.jsx:173 | &lt;textarea> | l.status === "bestaetigt" && stoOffen | data-id |
| `lohn-abzuege-kraftstoff-storno-bestaetigen` | lohn/LohnabzuegeTab.jsx:177 | &lt;button> {tt("Zurücknehmen")} | l.status === "bestaetigt" && stoOffen · disabled={busy \|\| !clean(stoGrund)} | data-id |
| `lohn-abzuege.vorschuss.${a.id} *(dyn.)*` | lohn/LohnabzuegeTab.jsx:488 | &lt;tr> | je Element von vorschuesse | data-antrag-id |
| `lohn-abzuege.storno-oeffnen.${a.id}.${i} *(dyn.)*` | lohn/LohnabzuegeTab.jsx:597 | &lt;button> ↩ {euro(z.betrag)}{z.monat ? " · " + anzeigeDatu | je Element von darfAbzug && (Array.isArray(a.abzuege) ? a.abzuege : []) · stoFuer !== a.id |  |
| `lohn-abzuege.storno-grund` | lohn/LohnabzuegeTab.jsx:603 | &lt;textarea> | je Element von darfAbzug && (Array.isArray(a.abzuege) ? a.abzuege : []) · stoFuer !== a.id |  |
| `lohn-abzuege.storno-bestaetigen` | lohn/LohnabzuegeTab.jsx:607 | &lt;button> {tt("Zurücknehmen")} | je Element von darfAbzug && (Array.isArray(a.abzuege) ? a.abzuege : []) · stoFuer !== a.id |  |
| `lohn-abzuege-kraftstoff-decide` | lohn/LohnabzuegeTab.jsx:621 | &lt;section> |  |  |

### lohnauto › Nachweis (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn.nachweis-monatsende` | lohn/NachweisTab.jsx:293 | &lt;div> ⏱ {tt(NACHTSCHICHT_MONATSENDE_TEXT)} | ma && monatsendeSchichten(einsaetze, monat, ma.name).length > 0 |  |
| `lohn-nachweis-azk` | lohn/NachweisTab.jsx:309 | &lt;input> {handWert == null && ma && | disabled={!ma} |  |
| `lohn-nachweis-azk-korrektur` | lohn/NachweisTab.jsx:617 | &lt;button> {tt("Korrektur buchen")} | disabled={!stunden \|\| !String(grund).trim()} |  |

### lohnauto › Lohn-Monat (Prüfassistent) (14)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn-pruef-beifahrer` | lohn/PruefassistentPanel.jsx:132 | &lt;div> |  |  |
| `lohn-pruef-beifahrer-geschlossen` | lohn/PruefassistentPanel.jsx:134 | &lt;span> {tt("Monat geschlossen")}{kopf.geschlossen.am ? `  | kopf.geschlossen ? (wahr-Zweig) |  |
| `lohn-pruef-beifahrer-frei` | lohn/PruefassistentPanel.jsx:136 | &lt;span> {tt("Keine Auffälligkeiten — der Monat kann abgesc | kopf.geschlossen ? (wahr-Zweig) |  |
| `lohn-pruef-beifahrer-offen` | lohn/PruefassistentPanel.jsx:137 | &lt;span> {tt("Der Monat ist ohne diese Punkte nicht abschli | kopf.geschlossen ? (wahr-Zweig) |  |
| `lohn-pa-stunden` | lohn/PruefassistentPanel.jsx:152 | &lt;div> |  |  |
| `lohn-pa-konstat-offen` | lohn/PruefassistentPanel.jsx:181 | &lt;div> ⏳ {konstatOffen} {tt("Schichten ohne Durchführungs- | (konstatOffen > 0 \|\| (bstStand && bstStand.unbestaetigt > 0)) · konstatOffen > 0 |  |
| `lohn-pa-unbestaetigt` | lohn/PruefassistentPanel.jsx:181 | &lt;div> ✋ {bstStand.unbestaetigt} {tt("Schichten nicht best | (konstatOffen > 0 \|\| (bstStand && bstStand.unbestaetigt > 0)) · konstatOffen > 0 |  |
| `lohn-pruef-gruppierung` | lohn/PruefassistentPanel.jsx:184 | &lt;div> {[["ursache", "Nach Ursache"], ["person", "Nach Per | (anomalien.length > 0 \|\| nullEuro.length > 0) |  |
| `lohn-pruef-nach-${k} *(dyn.)*` | lohn/PruefassistentPanel.jsx:187 | &lt;button> {tt(w)} | (anomalien.length > 0 \|\| nullEuro.length > 0) · je Element von [["ursache", "Nach Ursach |  |
| `lohn-pruef-ursachen` | lohn/PruefassistentPanel.jsx:192 | &lt;div> {gruppen.map((g) => { const inhalt = | (anomalien.length > 0 \|\| nullEuro.length > 0) && nach === "ursache" |  |
| `lohn-pruef-ursache` | lohn/PruefassistentPanel.jsx:201 | &lt;div> | (anomalien.length > 0 \|\| nullEuro.length > 0) && nach === "ursache" · je Element von gru | data-ursache |
| `lohn-pruef-gedaechtnis` | lohn/PruefassistentPanel.jsx:314 | &lt;div> |  |  |
| `lohn-pruef-gedaechtnis-stumm` | lohn/PruefassistentPanel.jsx:317 | &lt;div> {tt("nicht gemessen")} | !gedaechtnis.gemessen ? (wahr-Zweig) |  |
| `lohn-pruef-wiederholt` | lohn/PruefassistentPanel.jsx:321 | &lt;div> | !gedaechtnis.gemessen ? (wahr-Zweig) · je Element von gedaechtnis.wiederholt |  |

### lohnauto › Lohn-Monat (Rückfrage-Dialog Sammelfreigabe) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `lohn.sammelfreigabe-liste` | lohn/sammelRueckfrage.jsx:20 | &lt;div> | Dialog nach Klick lohn.sammelfreigabe |  |

Gardes d'onglet communes (dans le JSON, champ `bedingung`) : `lohnauto` affiche Lohn-Monat, Verlauf, Nachweis, Abzüge, Klärung, Konditionen, AZK seulement si `nurSuivi` est faux (rôle ≠ einsatzleiter/qm, `rechte.js:91`) ; l'onglet Büro est toujours là.

## Ancres `data-testid` du périmètre (par écran)

| Écran | Nb | Ancres |
|---|---|---|
| lohnauto › Lohn-Monat | 7 | `lohn-abwesenheit-hinweise`, `abrechnung-baustelle-chip`, `lohn-azk-datev-sperre`, `lohn-ausgleich-vormonat`, `lohn-ausgleich-offen`, `lohn-bereits-ausgezahlt`, `lohn-aufstockung-summe` |
| lohnauto › Konditionen (AZK-Auszahlung) | 6 | `lohn-azk-vormonat-ohne-grund`, `lohn-azk-auszahlung-block`, `lohn-azk-abbau-bezahlt`, `lohn-azk-abbau-ohne-guthaben`, `lohn-azk-aufbau-ausgezahlt`, `lohn-azk-auszahlung-ab` |
| lohnauto › AZK-Einstellungen | 9 | `azk-einstellungen`, `azk-einstellung-nur-lesen`, `azk-stundenlohn`, `azk-tagesreferenz`, `azk-soll-vertrag`, `azk-soll-monat`, `azk-einstellung-speichern`, `azk-einstellung-fehler`, `azk-einstellung-verlauf` |
| lohnauto › Lohn-Monat (AZK-Monatsentscheid) | 9 | `${testid}`, `${testid}-h`, `${testid}-ok`, `${testid}-vorschlag`, `azk-monatsentscheid`, `azk-entscheid-eingefroren`, `azk-entscheid-nur-lesen`, `azk-entscheid-tabelle`, `azk-entscheid-${z.maId}` |
| lohnauto › Büro | 7 | `buero-euro-gesperrt`, `buero-ausgleich-vormonat`, `buero-bereits-ausgezahlt`, `abrechnung-buero-regel`, `buero-kondition-entfernen`, `buero-erfassung-kalender`, `lohn-buero-azk-chip` |
| loehne (Vertrags-Wochenstunden › DATEV-PNR-Übernahme) | 7 | `pnr-uebernahme`, `pnr-uebernahme-oeffnen`, `pnr-uebernahme-panel`, `pnr-uebernahme-text`, `pnr-uebernahme-tabelle`, `pnr-uebernahme-ok`, `pnr-uebernahme-ergebnis` |
| lohnauto › Klärung | 2 | `lohn-klaerung-schreibwache-refus`, `klaerung-fall-anlegen` |
| loehne (Konditionen gültig ab) | 13 | `kge-stichtag`, `lohn-konditionen-schreibwache-refus`, `kge-ma`, `kge-art`, `kge-funktion`, `kge-betrag`, `kge-gueltig`, `kge-notiz`, `kge-speichern`, `kge-serie-${serie.schluessel}`, `kge-zurueck-${v.id}`, `kge-grund`, `kge-ruecknahme-los` |
| lohnauto › Lohn-Monat (Zeile) | 9 | `lohn-monat-konstat-offen`, `lohn-ausgleich-chip`, `lohn-azk-einbehalten-chip`, `lohn-azk-vormonat-chip`, `lohn-azk-abbau-chip`, `lohn-aufstockung-chip`, `lohn-vertrag-fehlt-chip`, `lohn-azk-bezahlt-chip`, `chefin-lohn-freigabe-zurueck` |
| lohnauto › Mitarbeiter-Verlauf | 1 | `lohn-detail-aufstockung` |
| lohnauto › Konditionen | 4 | `lohn-up-regel-ab-block`, `lohn-up-regel-ab`, `kond-saetze-nur-lesen`, `kond-saetze-zum-editor` |
| lohnauto | 1 | `lohn-azk-einstellungen-tab` |
| Baustellen-Postfach (hors écrans Lohn, fichier du module lohn) | 1 | `lohnsperren-baustelle` |
| lohnauto › Abzüge | 2 | `vorschuss-summe-abgezogen`, `kraftstoff-summe-abgezogen` |
| lohnauto › Nachweis (Sammel-PDF) | 1 | `nachweis-sammel-pdf` |
| lohnauto › Nachweis | 10 | `nachweis-buero-excel`, `nachweis-buero-pdf`, `nachweis-abrechnung-art`, `nachweis-azk-aufbau-einbehalten`, `nachweis-azk-nicht-einbehalten`, `nachweis-azk-aufbau-vormonat`, `nachweis-azk-bezahlt-abbau`, `nachweis-azk-abbau-grund`, `azk-ueber-obergrenze`, `azk-unter-untergrenze` |
| lohnauto › Konditionen (Stundensatz-Matrix) | 4 | `kond-saetze-matrix`, `kond-saetze-abweichungen`, `kond-saetze-ueberschrieben`, `kond-saetze-bleibt` |
| loehne (Vertrags-Wochenstunden) | 3 | `vertrags-wochenstunden`, `vws-uebernehmen`, `vws-fehlt` |
| lohnmonat › Zuschläge & Feiertage (ZuschlagConfig, App.jsx:16032-16045) | 5 | `zr-einheit`, `zr-uez-schwelle`, `uez-falsch`, `uez-umwandeln`, `uez-umwandeln-ok` |
| lohnauto › Konditionen (Zuschlag-Sätze) | 8 | `zuschlag-saetze`, `zs-nur-lesen`, `zs-art`, `zs-wert`, `zs-einheit`, `zs-referenz`, `zs-uebernehmen`, `zs-fehler` |

### Valeurs développées (après critique de complétude)

- `AzkAuszahlungFelder.jsx:70` pose `data-testid={x.testid}` sur les cases de la table **fermée** `SCHALTER` (même fichier, l.31-38) — ce n'est pas une prop de l'appelant. Les trois valeurs : `lohn-azk-abbau-bezahlt` (l.32), `lohn-azk-abbau-ohne-guthaben` (l.34, désactivée tant que `abbauBezahlt` est faux), `lohn-azk-aufbau-ausgezahlt` (l.36). Aucun drehbuch ni recette ne les cite aujourd'hui.
- `AzkMonatsentscheid.jsx:37/45/46/51` (`${testid}`, `${testid}-h`, `${testid}-ok`, `${testid}-vorschlag`, composant `Wahl`) : l'appelant est dans le même fichier (l.98, 103, 108). Les noms rendus sont `azk-entscheid-${z.maId}-vormonat`, `azk-entscheid-${z.maId}-abbau`, `azk-entscheid-${z.maId}-aufbau`, chacun avec ses suffixes `-h`, `-ok`, `-vorschlag` (champ `instanzen` du JSON).

## Recettes d'écran

| Recette | Écran | Ancres utilisées | Pas CSS sans ancre | Toutes présentes |
|---|---|---|---|---|
| rz-abschluss-oeffnen | lohnmonat | — | 5 | oui |
| rz-abschluss-schliessen | lohnmonat | lohn-abschluss-schliessen | 1 | oui |
| rz-lohn-kondition-setzen | loehne | kondition.art, kondition.betrag, kondition.gueltig-ab, kondition.mitarbeiter, kondition.notiz, kondition.speichern | 0 | oui |
| tor-azkKorrekturRepository-korrigieren | lohnauto | lohn-nachweis-azk-korrektur | 5 | oui |
| tor-bueroRepository-eintragen | lohnauto | **lohn-buero-eintragen**, buero-erfassung-tag, lohn.buero.pruefen | 6 | **non** |
| tor-bueroRepository-konditionEntfernen | lohnauto | buero-kondition-entfernen | 4 | oui |
| tor-bueroRepository-konditionSetzen | lohnauto | — | 8 | oui |
| tor-bueroRepository-monatOeffnen | lohnauto | — | 5 | oui |
| tor-bueroRepository-monatPruefen | lohnauto | — | 3 | oui |
| tor-bueroRepository-monatSchliessen | lohnauto | — | 3 | oui |
| tor-bueroRepository-pruefen | lohnauto | lohn.buero.geprueft, lohn.buero.pruefen | 1 | oui |
| tor-lohnKlaerungRepository-anlegen | lohnauto | — | 8 | oui |
| tor-lohnRepository-freigabeZuruecknehmen | lohnauto | lohn-freigabe-zurueck | 2 | oui |
| tor-lohnRepository-freigeben | lohnauto | lohn-freigeben | 1 | oui |
| tor-lohnRepository-konfigSetzen | loehne | **lohn.konfig.ausfallBezahltZuschlaege** | 1 | **non** |
| tor-lohnRepository-nachweisErzeugt | loehne | — | 4 | oui |
| tor-lohnRepository-vmaRegelSetzen | lohnauto | lohn.vma.gueltigAb, lohn.vma.modus, lohn.vma.satz, lohn.vma.schwelle, lohn.vma.speichern | 1 | oui |
| tor-sonstigeAntraegeRepository-abzugStornieren | lohnauto | lohn-abzuege.storno-bestaetigen, lohn-abzuege.storno-grund, lohn-abzuege.storno-oeffnen.${eingabe.id}.${eingabe.abzugIndex}, lohn-abzuege.vorschuss.${eingabe.id} | 1 | oui |
| tor-sonstigeAntraegeRepository-vorschussAbziehen | lohnauto | lohn-abzuege.vorschuss.${eingabe.id} | 1 | oui |
| tor-zeitbefundRepository-abrechnungNachtragen | lohnmonat | lm-volet-zeit, ze-abr-eingabe-kategorie, ze-abr-eingabe-minuten, ze-abr-eingabe-nachtrag-grund, ze-abr-eingabe-text, ze-abr-nachtrag, ze-abr-speichern, ze-filter-person, ze-kasten, ze-schirm | 0 | oui |
| tor-zeitbefundRepository-abrechnungSetzen | lohnmonat | lm-volet-zeit, ze-abr-eingabe-kategorie, ze-abr-eingabe-minuten, ze-abr-eingabe-text, ze-abr-oeffnen, ze-abr-speichern, ze-filter-person, ze-kasten, ze-zeile | 0 | oui |
| tor-zeitbefundRepository-korrigieren | lohnmonat | lm-volet-zeit, ze-filter-person, ze-kasten, ze-korrektur, ze-zeile | 2 | oui |

Les recettes à « — » ne passent que par des sélecteurs CSS (classes, `:has-text`) : une refonte qui renomme ces classes ou libellés les casse sans qu'aucune ancre ne disparaisse.

## Lectures du Drehbuch (ancres du domaine)

| Ancre | Lectures |
|---|---|
| `lohn-monat-ouvrir` | 435 |
| `lohnauto` | 36 |
| `buero-erfassung-tag` | 35 |
| `lm-volet-zeit` | 27 |
| `lohn-abzuege-kraftstoff-decide` | 20 |
| `lohn-freigeben` | 19 |
| `lohn.export-gesamt` | 17 |
| `lohn-export-datev` | 16 |
| `lohn-freigabe-zurueck` | 16 |
| `lohn-absenzen-lohn` | 15 |
| `lohn-abzuege-kraftstoff-storno` | 15 |
| `lohn-nachweis-azk-korrektur` | 14 |
| `lohn-monat-sonderfall` | 14 |
| `lohn-pruef-ursachen` | 11 |
| `kondition.version` | 10 |
| `lohn.buero.bearbeiten` | 9 |
| `vorschuss-summe-abgezogen` | 9 |
| `lohn.sammelfreigabe` | 7 |
| `lohn.buero.pruefung-aufheben` | 7 |
| `lohn-konfig-auto` | 7 |
| `lohn-abzuege.storno-oeffnen.` | 7 |
| `kondition.speichern` | 7 |
| `kondition.ruecknahme-los` | 7 |
| `lohn-pruef-ursache` | 5 |
| `bk` | 4 |
| `bk-gitter` | 4 |
| `lohn-nachweis-azk` | 4 |
| `kondition.stand` | 4 |
| `lohn-pruef-gruppierung` | 3 |
| `kondition.serie` | 2 |
| `bk-hinweis-abwesenheit` | 2 |
| `chefin-lohn-abzuege` | 1 |
| `lohn-zuschlag-saetze` | 1 |
| `kondition.serien` | 1 |
| `kondition.mitarbeiter` | 1 |
| `kondition.verlauf` | 1 |
| `bk-fehler` | 1 |

## Manques (`fehlend`) — cités mais absents à 40211a70b

| Ancre | Citations | Cité par |
|---|---|---|
| `lohn-buero-pruefen` | 48 | drehbuch (48) |
| `lohn-buero-eintragen` | 26 | drehbuch (25), rezept:tor-bueroRepository-eintragen (1) |
| `lohn-nachweis-buero-baustelle` | 21 | drehbuch (21) |
| `tr.lm-det` | 20 | drehbuch (20) |
| `lohn-buero-abschluss` | 18 | drehbuch (18) |
| `lohn-abzuege-vorschuss` | 17 | drehbuch (17) |
| `lohn-nachweis-pdf` | 16 | drehbuch (16) |
| `lohn-buero-konditionen` | 14 | drehbuch (14) |
| `lohn-klaerung-geklaert` | 14 | drehbuch (14) |
| `lohn-klaerung-verwerfen` | 14 | drehbuch (14) |
| `lohn-buero-corbeille` | 13 | drehbuch (13) |
| `einsatzleiter-lohn-suivi-lecture` | 13 | drehbuch (13) |
| `lohn-klaerung-anlegen` | 11 | drehbuch (11) |
| `lohn-klaerung-freigeben` | 9 | drehbuch (9) |
| `lohn-klaerung-fragen` | 8 | drehbuch (8) |
| `chefin-lohn-export` | 6 | drehbuch (6) |
| `lohn-stundenloehne` | 6 | drehbuch (6) |
| `lohn-pruefassistent` | 3 | drehbuch (3) |
| `loehne` | 3 | drehbuch (3) |
| `lohn` | 3 | drehbuch (3) |
| `hoch474-lohnauto` | 3 | drehbuch (3) |
| `hoch474-lohnmonat` | 3 | drehbuch (3) |
| `hoch474-lohn` | 3 | drehbuch (3) |
| `hoch474-loehne` | 3 | drehbuch (3) |
| `U-BK-05` | 2 | drehbuch (2) |
| `U-BK-03` | 2 | drehbuch (2) |
| `lohnmonat` | 2 | drehbuch (2) |
| `lohn.konfig.ausfallBezahltZuschlaege` | 2 | rezept:tor-lohnRepository-konfigSetzen (2) |
| `lohn-suche-globale` | 1 | drehbuch (1) |
| `lohn-nachweis-saetze` | 1 | drehbuch (1) |
| `lohn-verlauf-exports` | 1 | drehbuch (1) |

Ce sont des lectures ou des recettes visant un écran Lohn (lohnauto, lohnmonat, loehne, lohn) avec un nom qu'aucun composant ne pose à 40211a70b, même via `ANKER-RESOLUTION-LAUF3.json`. Elles manquaient déjà avant la refonte : la refonte n'en est pas responsable, mais elle peut les poser.
