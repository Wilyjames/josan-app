# Logistik · Unterkunft — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `logistik` · source : `git show` / `git archive 40211a70b` uniquement. Données complètes : `LOGISTIK-AVANT.json` (même dossier).

## Comptes

| Mesure | Nombre |
|---|---|
| `data-anker` du périmètre (entrées) | 185 |
| … noms distincts | 171 |
| … attribut littéral `data-anker="…"` | 162 |
| … expression `data-anker={…}` (dynamique) | 13 |
| … gabarit ModulKopf/ModulBereiche/JosanWahl (`${anker}.kopf`, `.bereiche`, `.bereich-${b.id}`, `.blatt`) | 8 |
| … action de ModulKopf (`aktionen[].anker`) | 2 |
| … dont dynamiques (gabarit à l'exécution) | 13 |
| … dont gabarits développés en valeurs (`werte`) | 5 |
| `data-testid` du périmètre | 6 |
| `data-geste` du périmètre | 0 |
| `id="…"` du périmètre | 7 |
| Ancres invitées (composants d'autres modules peints dans les écrans Unterkunft, `gastAnker`) | 50 |
| Recettes d'écran du domaine | 9 |
| … toutes ancres présentes à 40211a70b | 9 |
| Lectures Drehbuch du domaine | 405 |
| … sur ancre du domaine présente | 227 |
| … ancre hors périmètre mais présente | 8 |
| … ancre absente | 170 |
| Ancres distinctes lues par le Drehbuch | 60 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 20 (170 citations) |
| Ancres apparentées hors périmètre (`angrenzend`, info) | 9 |

Périmètre : src/modules/unterkunft/** (hors __tests__) ; aucun fichier src/modules/logistik* à 40211a70b ; src/legacy/App.jsx MaUnterkunftPanel 20087-20183 ; App.jsx:3469 (menu « UNTERKUNFT & FAHRTEN » → view unterkunft) ; App.jsx:678 (UnterkunftBereich chargé paresseusement) ; App.jsx:6038-6041 (view=="unterkunft" → UnterkunftBereich) ; App.jsx:5571 (UnterkunftWaechter dans la coque) ; App.jsx:20177 (MaUnterkunftKommend dans la fiche MA).

Rendus partagés lus pour développer les props : src/modules/gemeinsam/ModulKopf.jsx (anker="unterkunft") ; src/modules/gemeinsam/ModulBereiche.jsx (anker="unterkunft", UK_BEREICHE) ; src/modules/gemeinsam/JosanWahl.jsx (data-anker → « .blatt »).

Écrans invités (relevés à part dans `gastAnker`, non comptés dans `anker`) : src/modules/stammdaten/BaustellenAdressenPanel.jsx ; src/modules/erfahrung/components/ErfahrungAbschnitt.jsx ; src/modules/smart/components/Herkunft.jsx.

Note : MaUnterkunftPanel (App.jsx) et MaUnterkunftKommend figurent aussi dans MAAPP-AVANT ; les ancres wochenplan.unterkunft-* (App.jsx Wochenplan) et kraftstoff.anfrage.unterkunft-* restent dans DISPO/FUHRPARK (voir angrenzend).

Règle de présence : présente à 40211a70b = nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur un git archive de 40211a70b:src, ou nom du relevé du domaine (props rendus, gabarits développés, ancres invitées), ou gabarit dynamique du domaine, ou résolution ANKER-RESOLUTION-LAUF3.json, ou id="…" littéral de src.

Garde de rendu : garde de rendu calculée par un balayage JSX (&&, ?:, case, .map, if(...) return en tête de composant) ; heuristique, à relire au besoin dans le fichier:ligne.

## Registre déclaré `src/modules/unterkunft/anker.js`

Listes : `UNTERKUNFT_ENTSCHEIDUNG_ANKER` (67), `UNTERKUNFT_ENTSCHEIDUNG_GABARIT` (5), `UNTERKUNFT_UEBERSICHT_ANKER` (11), `UNTERKUNFT_HAEUSER_ANKER` (18), `UNTERKUNFT_SEG_ANKER` (8), `UNTERKUNFT_GAST_ANKER` (1).

- Déclarées mais non peintes : aucune.
- Peintes mais hors des listes du registre (43) : `ma-schicht-unterkunft`, `unterkunft-parameter-editor`, `unterkunft-parameter-editor.fehler`, `unterkunft-parameter-editor.nie.entfernen`, `unterkunft-parameter-editor.nie.hinzufuegen`, `unterkunft-parameter-editor.speichern`, `unterkunft-zuordnung-anlegen`, `unterkunft-zuordnung-beenden`, `unterkunft-zuordnung-wieder-oeffnen`, `unterkunft.bedarf`, `unterkunft.bedarf.adressbuch`, `unterkunft.bedarf.baustellen-adressen`, `unterkunft.bedarf.geo-schalter`, `unterkunft.bedarf.kw`, `unterkunft.bedarf.legende`, `unterkunft.bedarf.naehe`, `unterkunft.bedarf.neu`, `unterkunft.bedarf.schnittstellen`, `unterkunft.bedarf.summe`, `unterkunft.bedarf.zuweisen`, `unterkunft.haeuser.aendern.vertrag-gesperrt`, `unterkunft.neue-anfragen`, `unterkunft.neue-anfragen.n`, `unterkunft.neue-anfragen.oeffnen`, `unterkunft.uebersicht.suche`, `unterkunft.uebersicht.suche.eintrag`, `unterkunft.uebersicht.suche.fiche`, `unterkunft.uebersicht.suche.haus`, `unterkunft.uebersicht.suche.haus-wahl`, `unterkunft.uebersicht.suche.haus-zuordnen`, `unterkunft.uebersicht.suche.kein-haus`, `unterkunft.uebersicht.suche.schon-untergebracht`, `unterkunft.uebersicht.suche.start`, `unterkunft.uebersicht.suche.untergebracht`, `unterkunft.uebersicht.suche.zeile`, `unterkunft.vertrag.stornieren`, `unterkunft.woche`, `unterkunft.woche.bedarf`, `unterkunft.woche.konflikte`, `unterkunft.woche.summe`, `verwaltung-unterkunft-vertrag`, `verwaltung-unterkunft-vertrag-aus-hausdaten`, `verwaltung-unterkunft-vertrag-uebernehmen`.
- Préfixes de gabarit déclarés : `unterkunft-entscheidung.fall.rueckblick.`, `unterkunft-entscheidung.fall.suche.`, `unterkunft-entscheidung.fall.wahl.`, `unterkunft-entscheidung.filter.`, `unterkunft-entscheidung.parameter.`.

## Ancres `data-anker` par écran

### ma-tab:plan / ma-tab:profil (Unterkunft) (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `ma-schicht-unterkunft` | unterkunft/MaUnterkunftKommend.jsx:26 | &lt;div> 🏠 &lt;b>{u.name} | !(!datum) (sonst return null) · !(!uh) (sonst return null) |  |
| `ma-unterkunft-kommend` | unterkunft/MaUnterkunftKommend.jsx:43 | &lt;div> &lt;div className="hint">&lt;b>{tt("Meine Unterkünfte (kommend)")} | !(!liste.length) (sonst return null) |  |
| `ma-unterkunft-kommend.eintrag` | unterkunft/MaUnterkunftKommend.jsx:46 | &lt;div> &lt;span>🏠 {u.name} | !(!liste.length) (sonst return null) · je Element von liste |  |

### ma-tab:profil (MaUnterkunftPanel) (1)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `ma-unterkunft-problem` | src/legacy/App.jsx:20149 | &lt;button> {sendet?"⏳ "+tt("Wird gesendet …"):"⚠ "+tt("Problem melden"… | seg==="alle" · seg==="verlauf" · maMonat.length · tab==="daten" · disabled={sendet\|\|!!gesperrt.disabled} |  |

### unterkunft (16)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft.bereich-baustellen` *(prop-gabarit)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;button ln-card mod-bereich> (ModulBereiche, UK_BEREICHE) | je Element von UK_BEREICHE (id=baustellen) | aria-pressed |
| `unterkunft.bereich-bestand` *(prop-gabarit)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;button ln-card mod-bereich> (ModulBereiche, UK_BEREICHE) | je Element von UK_BEREICHE (id=bestand) | aria-pressed |
| `unterkunft.bereich-entscheiden` *(prop-gabarit)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;button ln-card mod-bereich> (ModulBereiche, UK_BEREICHE) | je Element von UK_BEREICHE (id=entscheiden) | aria-pressed |
| `unterkunft.bereich-vertraege` *(prop-gabarit)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;button ln-card mod-bereich> (ModulBereiche, UK_BEREICHE) | je Element von UK_BEREICHE (id=vertraege) | aria-pressed |
| `unterkunft.bereiche` *(prop-gabarit)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;nav mod-bereiche> (ModulBereiche) |  |  |
| `unterkunft.kopf` *(prop-gabarit)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;header mod-kopf> (ModulKopf) |  |  |
| `unterkunft.kopf-entscheiden` *(objekt-prop)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;button> (ModulKopf-Aktion) `${tt("Bedarf entscheiden")} →` | alleGeladen && faelleMitVerbund.length > 0 |  |
| `unterkunft.kopf-haeuser` *(objekt-prop)* | unterkunft/UnterkunftBereich.jsx:290 | &lt;button> (ModulKopf-Aktion) tt("Unterkünfte") |  |  |
| `unterkunft.seg-entscheidung` | unterkunft/UnterkunftBereich.jsx:297 | &lt;button> 🧭 {tt("Entscheidung")} |  | data-gruppe |
| `unterkunft.seg-uebersicht` | unterkunft/UnterkunftBereich.jsx:298 | &lt;button> 📊 {tt("Übersicht")} |  | data-gruppe |
| `unterkunft.seg-haeuser` | unterkunft/UnterkunftBereich.jsx:299 | &lt;button> 🏠 {tt("Unterkünfte")} |  | data-gruppe |
| `unterkunft.seg-zuordnungen` | unterkunft/UnterkunftBereich.jsx:300 | &lt;button> 🏗 {tt("Baustellen")} |  | data-gruppe |
| `unterkunft.seg-adressen` | unterkunft/UnterkunftBereich.jsx:301 | &lt;button> 📍 {tt("Baustellen-Adressen")} |  | data-gruppe |
| `unterkunft.seg-bedarf` | unterkunft/UnterkunftBereich.jsx:301 | &lt;button> 🛏 {tt("Bedarf")} |  | data-gruppe |
| `unterkunft.seg-vertraege` | unterkunft/UnterkunftBereich.jsx:301 | &lt;button> 📄 {tt("Verträge & Zahlungen")} |  | data-gruppe |
| `unterkunft.seg-woche` | unterkunft/UnterkunftBereich.jsx:301 | &lt;button> 📅 {tt("Woche")} |  | data-gruppe |

### unterkunft › bedarf (14)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft.bedarf.legende` | unterkunft/UnterkunftBedarf.jsx:55 | &lt;div> {Object.keys(BEDARF_STATUS).map((s) => &lt;StatusChip key={s} … |  |  |
| `unterkunft.neue-anfragen` | unterkunft/UnterkunftBedarf.jsx:72 | &lt;section> &lt;div className="ukb-anfragen-kopf"> &lt;span className="ukb-an… |  |  |
| `unterkunft.neue-anfragen.n` | unterkunft/UnterkunftBedarf.jsx:74 | &lt;span> ({zahlDe(n)}) |  |  |
| `unterkunft.neue-anfragen.oeffnen` | unterkunft/UnterkunftBedarf.jsx:93 | &lt;button> {n > gezeigt.length ? `${tt("Alle")} ${zahlDe(n)} ${tt("im … | !(n === 0) · onOeffnen |  |
| `unterkunft.bedarf.naehe` | unterkunft/UnterkunftBedarf.jsx:106 | &lt;div> &lt;div className="ukb-naehe-kopf"> &lt;span className="ukb-naehe… |  |  |
| `unterkunft.bedarf.zuweisen` | unterkunft/UnterkunftBedarf.jsx:123 | &lt;button> {wahl.length ? `${zahlDe(wahl.length)} ${tt("zuweisen")}` :… | !(vorschlaege.length === 0) · je Element von vorschlaege · darf · disabled={!wahl.length \|\| laeuft} |  |
| `unterkunft.bedarf.adressbuch` | unterkunft/UnterkunftBedarf.jsx:158 | &lt;details> &lt;summary className="sec-h">&lt;span className="sec-n">{secIkon… |  |  |
| `unterkunft.bedarf.neu` | unterkunft/UnterkunftBedarf.jsx:162 | &lt;button> ＋ {tt("Neue Unterkunft anlegen")} | onNeu |  |
| `unterkunft.bedarf.baustellen-adressen` | unterkunft/UnterkunftBedarf.jsx:163 | &lt;button> 📍 {tt("Baustellen-Adressen pflegen")} | onAdressen |  |
| `unterkunft.bedarf.schnittstellen` | unterkunft/UnterkunftBedarf.jsx:185 | &lt;details> &lt;summary className="sec-h">&lt;span className="sec-n">{secIkon… |  |  |
| `unterkunft.bedarf.geo-schalter` | unterkunft/UnterkunftBedarf.jsx:190 | &lt;input> &lt;span>{tt("Externe Geodienste (Geocoding, Buchungsportale) … |  |  |
| `unterkunft.bedarf` | unterkunft/UnterkunftBedarf.jsx:238 | &lt;div> &lt;ModulNavigation nav={nav} suche={tt("Name, Baustelle, Ort,… |  |  |
| `unterkunft.bedarf.summe` | unterkunft/UnterkunftBedarf.jsx:242 | &lt;div> &lt;b data-anker="unterkunft.bedarf.kw">{lage.label} |  |  |
| `unterkunft.bedarf.kw` | unterkunft/UnterkunftBedarf.jsx:243 | &lt;b> {lage.label} |  |  |

### unterkunft › entscheidung (73)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft-entscheidung.fall` | unterkunft/UnterkunftEntscheidung.jsx:285 | &lt;article> &lt;header className="uke-fall-kopf"> &lt;span className="uke-fal… |  |  |
| `unterkunft-entscheidung.fall.stand` | unterkunft/UnterkunftEntscheidung.jsx:291 | &lt;span> {tt(ORIENTIERUNG_TEXT[d.orientierung] \|\| STAND_TEXT[d.stand… |  |  |
| `unterkunft-entscheidung.fall.manuell` | unterkunft/UnterkunftEntscheidung.jsx:303 | &lt;span> {tt(String(d.manuell.quelle \|\| "") === "automatisch" ? "Aut… | d.manuell |  |
| `unterkunft-entscheidung.fall.motiv` | unterkunft/UnterkunftEntscheidung.jsx:310 | &lt;ul> {d.motiv.map((m) => &lt;li key={m}>{ttSatz(m)} | d.motiv && d.motiv.length > 0 |  |
| `unterkunft-entscheidung.fall.aktion` | unterkunft/UnterkunftEntscheidung.jsx:315 | &lt;div> {`${tt("Nächste Aktion")}: ${tt(d.naechsteAktion)}`} | d.naechsteAktion && d.naechsteAktion !== "keine" |  |
| `unterkunft-entscheidung.fall.mehr` | unterkunft/UnterkunftEntscheidung.jsx:354 | &lt;details> &lt;summary className="uke-fall-mehr-auf">{tt("Fakten und Ents… |  |  |
| `unterkunft-entscheidung.fall.entfernung` | unterkunft/UnterkunftEntscheidung.jsx:358 | &lt;div> &lt;dt>{tt("Entfernung (einfach)")} |  |  |
| `unterkunft-entscheidung.fall.verbund` | unterkunft/UnterkunftEntscheidung.jsx:387 | &lt;span> {` (${tt("ein Einsatz über")} ${d.verbund.baustellen.length… | d.verbund && d.verbund.baustellen.length > 1 |  |
| `unterkunft-entscheidung.fall.start-unterkunft` | unterkunft/UnterkunftEntscheidung.jsx:394 | &lt;span> {` (${tt("ab der Unterkunft")} ${d.andereUnterkunft.name}` … | d.andereUnterkunft |  |
| `unterkunft-entscheidung.fall.messen` | unterkunft/UnterkunftEntscheidung.jsx:401 | &lt;button> {tt("Entfernung berechnen")} | typeof messen === "function" && !d.entfernung.km.bekannt |  |
| `unterkunft-entscheidung.fall.fahrlast` | unterkunft/UnterkunftEntscheidung.jsx:410 | &lt;div> &lt;dt>{tt("Fahrbelastung")} |  |  |
| `unterkunft-entscheidung.fall.naechte` | unterkunft/UnterkunftEntscheidung.jsx:427 | &lt;div> &lt;dt>{tt("Nächte")} |  |  |
| `unterkunft-entscheidung.fall.fahrt` | unterkunft/UnterkunftEntscheidung.jsx:438 | &lt;div> &lt;dt>{tt("Wiederholte Fahrten")} |  |  |
| `unterkunft-entscheidung.fall.tankgeld` | unterkunft/UnterkunftEntscheidung.jsx:451 | &lt;div> &lt;dt>{tt("Tankgeld (Kraftstoff)")} |  |  |
| `unterkunft-entscheidung.fall.unterkunft` | unterkunft/UnterkunftEntscheidung.jsx:474 | &lt;div> &lt;dt>{tt("Unterkunft")} |  |  |
| `unterkunft-entscheidung.fall.grenze` | unterkunft/UnterkunftEntscheidung.jsx:486 | &lt;span> {`${tt("Wirtschaftlichkeitsgrenze")}: ${euro(grenze.grenzeP… | grenze.bekannt |  |
| `unterkunft-entscheidung.fall.ersparnis` | unterkunft/UnterkunftEntscheidung.jsx:500 | &lt;div> &lt;dt>{tt("Ersparnis")} |  |  |
| `unterkunft-entscheidung.fall.dringlichkeit` | unterkunft/UnterkunftEntscheidung.jsx:511 | &lt;div> &lt;dt>{tt("Dringlichkeit")} |  |  |
| `unterkunft-entscheidung.fall.suche` | unterkunft/UnterkunftEntscheidung.jsx:528 | &lt;div> &lt;span className="uke-param-name">{tt("Externe Suche")} |  |  |
| `unterkunft-entscheidung.fall.suche.${l.key}` *(ausdruck)* → `unterkunft-entscheidung.fall.suche.booking`, `unterkunft-entscheidung.fall.suche.airbnb` | unterkunft/UnterkunftEntscheidung.jsx:542 | &lt;a> {`${tt("Suchen bei")} ${l.name}`} | je Element von links |  |
| `unterkunft-entscheidung.fall.suche.fiche` | unterkunft/UnterkunftEntscheidung.jsx:555 | &lt;details> { |  |  |
| `unterkunft-entscheidung.fall.bekannt` | unterkunft/UnterkunftEntscheidung.jsx:634 | &lt;div> &lt;span className="uke-param-name">{tt("Bekannte Unterkünfte … | !eintrag |  |
| `unterkunft-entscheidung.fall.bekannt.uebernehmen` | unterkunft/UnterkunftEntscheidung.jsx:646 | &lt;button> {tt("Übernehmen (Preis neu prüfen)")} | !eintrag · je Element von bekannt |  |
| `erfahrung.wirt` | unterkunft/UnterkunftEntscheidung.jsx:665 | &lt;div> &lt;ErfahrungAbschnitt bereich="unterkunft" toast={toast} arch… | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.haus` | unterkunft/UnterkunftEntscheidung.jsx:679 | &lt;label> &lt;span>{tt("Eigene Unterkunft")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.name` | unterkunft/UnterkunftEntscheidung.jsx:696 | &lt;label> &lt;span>{tt("Angebot")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.quelle` | unterkunft/UnterkunftEntscheidung.jsx:702 | &lt;label> &lt;span>{tt("Quelle")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.lien` | unterkunft/UnterkunftEntscheidung.jsx:708 | &lt;label> &lt;span>{tt("Link")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.kapazitaet` | unterkunft/UnterkunftEntscheidung.jsx:713 | &lt;label> &lt;span>{tt("Plätze")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.gesamt` | unterkunft/UnterkunftEntscheidung.jsx:718 | &lt;label> &lt;span>{tt("Preis gesamt")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.preis` | unterkunft/UnterkunftEntscheidung.jsx:723 | &lt;label> &lt;span>{tt("Preis pro Nacht")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.fix` | unterkunft/UnterkunftEntscheidung.jsx:729 | &lt;label> &lt;span>{tt("Fixkosten")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.lokal` | unterkunft/UnterkunftEntscheidung.jsx:734 | &lt;label> &lt;span>{tt("Lokale Fahrten")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.storno` | unterkunft/UnterkunftEntscheidung.jsx:739 | &lt;label> &lt;span>{tt("Stornokosten")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.storno-bedingungen` | unterkunft/UnterkunftEntscheidung.jsx:744 | &lt;label> &lt;span>{tt("Stornobedingungen")} | !eintrag |  |
| `unterkunft-entscheidung.fall.angebot.geprueft` | unterkunft/UnterkunftEntscheidung.jsx:749 | &lt;label> &lt;span>{tt("Geprüft am")} | !eintrag |  |
| `unterkunft-entscheidung.fall.fahrt-grund` | unterkunft/UnterkunftEntscheidung.jsx:757 | &lt;label> &lt;span>{tt(d.signalStark ? "Grund der Entscheidung (Pflicht … | !eintrag |  |
| `unterkunft-entscheidung.fall.festgehalten` | unterkunft/UnterkunftEntscheidung.jsx:775 | &lt;div> &lt;span className="wchip green">{tt(WAHL_TEXT[eintrag.wahl] \|… | eintrag |  |
| `unterkunft-entscheidung.fall.neubewertung` | unterkunft/UnterkunftEntscheidung.jsx:809 | &lt;div> &lt;span className="wchip amber">{tt("Neu bewerten")} | eintrag |  |
| `unterkunft-entscheidung.fall.neubewertung.historie` | unterkunft/UnterkunftEntscheidung.jsx:822 | &lt;span> {`${tt("Entschieden am")} ${nb.historie.entschiedenAm}`} {n… | eintrag |  |
| `unterkunft-entscheidung.fall.neubewertung.ungeprueft` | unterkunft/UnterkunftEntscheidung.jsx:832 | &lt;span> {`${tt("Nicht vergleichbar")}: `} {nb.nichtVergleichbar.map… | eintrag · nb.nichtVergleichbar.length > 0 |  |
| `unterkunft-entscheidung.fall.schritt` | unterkunft/UnterkunftEntscheidung.jsx:841 | &lt;div> {UNTERKUNFT_SCHRITTE.map((st, i) => ( &lt;span key={st} classN… | eintrag · clean(eintrag.wahl) === "unterkunft" |  |
| `unterkunft-entscheidung.fall.bilanz` | unterkunft/UnterkunftEntscheidung.jsx:858 | &lt;span> {b.text} {b.abweichungEuro != null ? ` · ${tt("Abweichung")… | eintrag |  |
| `unterkunft-entscheidung.fall.rueckblick` | unterkunft/UnterkunftEntscheidung.jsx:870 | &lt;div> &lt;span className="uke-param-name">{tt("Rückblick")} | eintrag · clean(eintrag.wahl) === "unterkunft" && clean(eintrag.schritt) === "beendet" |  |
| `unterkunft-entscheidung.fall.rueckblick.${key}` *(ausdruck)* → `unterkunft-entscheidung.fall.rueckblick.wieder`, `unterkunft-entscheidung.fall.rueckblick.nicht-wieder` | unterkunft/UnterkunftEntscheidung.jsx:878 | &lt;button> {tt(wert ? "wieder buchen" : "nicht wieder")} | eintrag · clean(eintrag.wahl) === "unterkunft" && clean(eintrag.schritt) === "beendet" | aria-pressed |
| `unterkunft-entscheidung.fall.rueckblick.speichern` | unterkunft/UnterkunftEntscheidung.jsx:894 | &lt;button> {tt("Rückblick speichern")} | eintrag · clean(eintrag.wahl) === "unterkunft" && clean(eintrag.schritt) === "beendet" · darfIchSchreiben · disabled={r.wieder == null \|\| (r.wieder === false && !clean(r.notiz))} |  |
| `unterkunft-entscheidung.fall.grund` | unterkunft/UnterkunftEntscheidung.jsx:902 | &lt;label> &lt;span>{tt("Grund der Rücknahme")} | eintrag |  |
| `unterkunft-entscheidung.fall.nur-lesen` | unterkunft/UnterkunftEntscheidung.jsx:912 | &lt;span> {tt("Nur Lesen — dieses Profil darf im Bereich Unterkunft n… | !darfIchSchreiben |  |
| `unterkunft-entscheidung.fall.wahl.${w}` *(ausdruck)* → `unterkunft-entscheidung.fall.wahl.unterkunft`, `unterkunft-entscheidung.fall.wahl.fahrt`, `unterkunft-entscheidung.fall.wahl.offen` | unterkunft/UnterkunftEntscheidung.jsx:927 | &lt;button> {tt(WAHL_TEXT[w])} | darfIchSchreiben · !eintrag · je Element von ENTSCHEIDUNG_WAHL | aria-pressed |
| `unterkunft-entscheidung.fall.festhalten` | unterkunft/UnterkunftEntscheidung.jsx:936 | &lt;button> {tt("Entscheidung festhalten")} | darfIchSchreiben · !eintrag · disabled={!!warumNicht} |  |
| `unterkunft-entscheidung.fall.schritt.weiter` | unterkunft/UnterkunftEntscheidung.jsx:941 | &lt;button> {`${tt("Nächster Schritt")}: ${tt(SCHRITT_TEXT[naechsterSch… | darfIchSchreiben · !(!eintrag) · naechsterSchritt |  |
| `unterkunft-entscheidung.fall.schritt.zurueck` | unterkunft/UnterkunftEntscheidung.jsx:947 | &lt;button> {`${tt("Schritt zurück")}: ${tt(SCHRITT_TEXT[UNTERKUNFT_SCH… | darfIchSchreiben · !(!eintrag) · clean(eintrag.wahl) === "unterkunft" && schrittIndex > 0 · disabled={!clean(schrittGruende[k])} |  |
| `unterkunft-entscheidung.fall.zuordnen` | unterkunft/UnterkunftEntscheidung.jsx:955 | &lt;button> {tt("Zuordnung anlegen")} | darfIchSchreiben · !(!eintrag) · disabled={!zuordnungAusEntscheidung(eintrag)} |  |
| `unterkunft-entscheidung.fall.zuruecknehmen` | unterkunft/UnterkunftEntscheidung.jsx:963 | &lt;button> {tt("Zurücknehmen")} | darfIchSchreiben · !(!eintrag) |  |
| `unterkunft-entscheidung.fall.fehler` | unterkunft/UnterkunftEntscheidung.jsx:974 | &lt;div> {fehler[k]} | fehler[k] | role |
| `unterkunft-entscheidung` | unterkunft/UnterkunftEntscheidung.jsx:1309 | &lt;div> &lt;div className="uke-kopf"> &lt;h3 className="uke-titel">{tt("U… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) |  |
| `unterkunft-entscheidung.pruefung-lauf` | unterkunft/UnterkunftEntscheidung.jsx:1334 | &lt;div> &lt;span>{`${tt("Automatische Prüfung")}: ${berlinZeit(letzter… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · letzterLauf |  |
| `unterkunft-entscheidung.pruefung-lauf.uebergangen` | unterkunft/UnterkunftEntscheidung.jsx:1341 | &lt;span> {`${tt("Übergangen")}: `} {letzterLauf.bericht .map((b) => … | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · letzterLauf · (letzterLauf.bericht \|\| []).length > 0 |  |
| `unterkunft-entscheidung.parameter` | unterkunft/UnterkunftEntscheidung.jsx:1360 | &lt;section> &lt;button type="button" className="chip-pick uke-param-auf" a… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) |  |
| `unterkunft-entscheidung.parameter.${m.feld}` *(ausdruck)* | unterkunft/UnterkunftEntscheidung.jsx:1369 | &lt;li> &lt;span className="uke-param-name">{tt(PARAM_TEXT[m.feld] \|\| … | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · paramOffen · je Element von marken |  |
| `unterkunft-entscheidung.parameter.bearbeiten` | unterkunft/UnterkunftEntscheidung.jsx:1389 | &lt;button> {tt(paramBearbeiten ? "Bearbeitung schließen" : "Parameter … | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben && paramOffen && qP.isSuccess |  |
| `unterkunft-entscheidung.parameter.bestaetigen` | unterkunft/UnterkunftEntscheidung.jsx:1409 | &lt;button> {tt("Von JOSAN bestätigen")} | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben && paramOffen && !stand.bestaetigt · disabled={!bestaetiger.ok \|\| bestaetigtLaeuft} |  |
| `unterkunft-entscheidung.parameter.bestaetigen.grund` | unterkunft/UnterkunftEntscheidung.jsx:1420 | &lt;div> {tt(bestaetiger.grund)} | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben && paramOffen && !stand.bestaetigt · !bestaetiger.ok | role |
| `unterkunft-entscheidung.parameter.fehler` | unterkunft/UnterkunftEntscheidung.jsx:1426 | &lt;div> {paramFehler} | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben && paramOffen && !stand.bestaetigt · paramFehler | role |
| `unterkunft-entscheidung.bilanz` | unterkunft/UnterkunftEntscheidung.jsx:1441 | &lt;div> {g.unterkunft.anzahl > 0 && &lt;span>{`${tt("Beendete Aufentha… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) |  |
| `unterkunft-entscheidung.regel-kraftstoff` | unterkunft/UnterkunftEntscheidung.jsx:1454 | &lt;div> {`${tt("Fahrtregel: Tankgeld mit den Werten aus Kraftstoff"… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · regeln && regeln.regelQuelle === "kraftstoff" | role |
| `unterkunft-entscheidung.regel-fehlt` | unterkunft/UnterkunftEntscheidung.jsx:1459 | &lt;div> {tt("Fahrtkostenregel fehlt (Parameter): ohne sie rechnet d… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · dossiers.some((d) => d.stand === "regel_fehlt") | role |
| `unterkunft-entscheidung.filter.${o.replace(/_/g, "-")}` *(ausdruck)* → `unterkunft-entscheidung.filter.alle`, `unterkunft-entscheidung.filter.kein-pruefbedarf`, `unterkunft-entscheidung.filter.unterkunft-pruefen`, `unterkunft-entscheidung.filter.unterkunft-vorhanden`, `unterkunft-entscheidung.filter.angaben-fehlen` | unterkunft/UnterkunftEntscheidung.jsx:1472 | &lt;button> {tt(o === "alle" ? "Alle" : ORIENTIERUNG_TEXT[o])} · {n} | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) | aria-pressed |
| `unterkunft-entscheidung.kandidat-neu` | unterkunft/UnterkunftEntscheidung.jsx:1481 | &lt;details> &lt;summary className="chip-pick">{tt("Kandidat von Hand eintr… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben |  |
| `unterkunft-entscheidung.kandidat-neu.anlegen` | unterkunft/UnterkunftEntscheidung.jsx:1513 | &lt;button> {tt("Kandidat eintragen")} | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben |  |
| `unterkunft-entscheidung.leer` | unterkunft/UnterkunftEntscheidung.jsx:1520 | &lt;div> {tt("Kein geplanter Einsatz, für den eine Unterkunft zu prü… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · !dossiers.length |  |
| `unterkunft-entscheidung.liste` | unterkunft/UnterkunftEntscheidung.jsx:1525 | &lt;div> {(() => { const sichtbar = dossiers.filter((d) => filter ==… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) |  |
| `unterkunft-entscheidung.mehr` | unterkunft/UnterkunftEntscheidung.jsx:1538 | &lt;button> {`${tt("Mehr anzeigen")} (${sichtbar.length - n})`} | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · sichtbar.length > n |  |

### unterkunft › entscheidung (Parameter-Editor) (11)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft-parameter-editor.feld.${feld}` *(ausdruck)* | unterkunft/UnterkunftParameterEditor.jsx:70 | &lt;label> &lt;span className="upe-name">{name(feld)} |  |  |
| `unterkunft-parameter-editor.feld.${feld}` *(ausdruck)* | unterkunft/UnterkunftParameterEditor.jsx:84 | &lt;label> &lt;span className="upe-name">{name(feld)} |  |  |
| `unterkunft-parameter-editor.feld.${feld}` *(ausdruck)* | unterkunft/UnterkunftParameterEditor.jsx:92 | &lt;label> &lt;span className="upe-name">{name(feld)} |  |  |
| `unterkunft-parameter-editor.feld.${feld}` *(ausdruck)* | unterkunft/UnterkunftParameterEditor.jsx:100 | &lt;label> &lt;input type="checkbox" checked={form.zimmerTeilenErlaubt ==… |  |  |
| `unterkunft-parameter-editor.grund.${g}` *(ausdruck)* | unterkunft/UnterkunftParameterEditor.jsx:108 | &lt;label> &lt;input type="checkbox" checked={form.auswahlGruende[g] !== … | je Element von AUSWAHL_GRUENDE |  |
| `unterkunft-parameter-editor.nie.entfernen` | unterkunft/UnterkunftParameterEditor.jsx:127 | &lt;button> {tt("Entfernen")} | form.nieKandidat.length · je Element von form.nieKandidat |  |
| `unterkunft-parameter-editor.nie.hinzufuegen` | unterkunft/UnterkunftParameterEditor.jsx:141 | &lt;button> {tt("Ausschließen")} | disabled={!neuName} |  |
| `unterkunft-parameter-editor` | unterkunft/UnterkunftParameterEditor.jsx:152 | &lt;div> {PARAMETER_GRUPPEN.map((g) => ( &lt;fieldset key={g.id} classN… |  |  |
| `unterkunft-parameter-editor.gruppe.${g.id}` *(ausdruck)* | unterkunft/UnterkunftParameterEditor.jsx:154 | &lt;fieldset> &lt;legend>{tt(g.titel)} | je Element von PARAMETER_GRUPPEN |  |
| `unterkunft-parameter-editor.speichern` | unterkunft/UnterkunftParameterEditor.jsx:161 | &lt;button> {tt("Parameter speichern")} | disabled={!wer.ok \|\| laeuft} |  |
| `unterkunft-parameter-editor.fehler` | unterkunft/UnterkunftParameterEditor.jsx:168 | &lt;div> {allgemein} | allgemein | role |

### unterkunft › haeuser (21)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft.haeuser.aendern.vertrag-gesperrt` | unterkunft/UnterkunftHaeuser.jsx:140 | &lt;div> 🔒 {tt("Miete ändern → Verträge & Zahlungen (neuer Vertrag a… | vertragGesperrt |  |
| `unterkunft.haeuser` | unterkunft/UnterkunftHaeuser.jsx:406 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🏠… |  |  |
| `unterkunft.haeuser.fokus` | unterkunft/UnterkunftHaeuser.jsx:416 | &lt;div> &lt;span className="wchip blue">{tt("Aus der Übersicht geöffne… | !!fokusTreffer.length | data-testid |
| `unterkunft.haeuser.karte` | unterkunft/UnterkunftHaeuser.jsx:438 | &lt;div> &lt;div className="uk-kopf"> &lt;b className="uk-name">🏠 {u.name}… | je Element von gezeigt |  |
| `unterkunft.haeuser.karte.miete` | unterkunft/UnterkunftHaeuser.jsx:470 | &lt;span> {euro(miete)}/{tt("Monat")} · {koepfeAm(u, heute(), zuordnu… | je Element von gezeigt · miete > 0 |  |
| `unterkunft.haeuser.karte.miete` | unterkunft/UnterkunftHaeuser.jsx:475 | &lt;span> {euro(mieteKuenftig.betrag)}/{tt("Monat")}{mieteKuenftig.ab… | je Element von gezeigt · !(miete > 0) && mieteKuenftig |  |
| `unterkunft.haeuser.karte.belegung-vorlaeufig` | unterkunft/UnterkunftHaeuser.jsx:574 | &lt;span> ⏳ {tt("Wird gespeichert …")} | je Element von gezeigt · (u.belegungen \|\| []).length > 0 · je Element von u.belegungen · b.vorlaeufig |  |
| `unterkunft.haeuser.karte.aufenthalt-entfernen` | unterkunft/UnterkunftHaeuser.jsx:582 | &lt;button> ✕ {tt("Aufenthalt entfernen")} | je Element von gezeigt · (u.belegungen \|\| []).length > 0 · je Element von u.belegungen · !(b.vorlaeufig) · darfIchSchreiben · !(!b.bis && !aufenthaltKuenftig(b, heute())) · aufenthaltKuenftig(b, heute()) |  |
| `unterkunft.haeuser.karte.aendern` | unterkunft/UnterkunftHaeuser.jsx:653 | &lt;button> ✏️ {tt("Ändern")} | je Element von gezeigt · darfIchSchreiben |  |
| `unterkunft.haeuser.karte.einquartieren` | unterkunft/UnterkunftHaeuser.jsx:657 | &lt;button> + {tt("einquartieren")} | je Element von gezeigt · darfIchSchreiben |  |
| `unterkunft.haeuser.karte.zahlung` | unterkunft/UnterkunftHaeuser.jsx:667 | &lt;button> 💶 {tt("Zahlung erfassen")} | je Element von gezeigt · darfIchSchreiben |  |
| `unterkunft.haeuser.karte.km` | unterkunft/UnterkunftHaeuser.jsx:680 | &lt;button> 🌍 {tt("km berechnen")} | je Element von gezeigt · darfIchSchreiben |  |
| `unterkunft.haeuser.karte.status` | unterkunft/UnterkunftHaeuser.jsx:695 | &lt;JosanWahl> {UNTERKUNFT_STATUS.map((s) => &lt;option key={s} value={s}>{tt… | je Element von gezeigt · darfIchSchreiben |  |
| `unterkunft.haeuser.karte.status.blatt` *(prop-gabarit)* | unterkunft/UnterkunftHaeuser.jsx:695 | &lt;div jw-blatt> (JosanWahl, Auswahlblatt offen) | je Element von gezeigt · darfIchSchreiben · Auswahlblatt geöffnet |  |
| `unterkunft.haeuser.karte.loeschen` | unterkunft/UnterkunftHaeuser.jsx:705 | &lt;button> 🗑 {tt("Löschen")} | je Element von gezeigt · darfIchSchreiben |  |
| `unterkunft.haeuser.aendern.speichern` | unterkunft/UnterkunftHaeuser.jsx:750 | &lt;button> {tt("Speichern")} | je Element von gezeigt · aendern && aendern.id === u.id |  |
| `unterkunft.haeuser.belegen.speichern` | unterkunft/UnterkunftHaeuser.jsx:783 | &lt;button> {tt("Einquartieren")} | je Element von gezeigt · beleg && beleg.unterkunftId === u.id |  |
| `unterkunft.haeuser.zahlung.speichern` | unterkunft/UnterkunftHaeuser.jsx:821 | &lt;button> {tt("Erfassen")} | je Element von gezeigt · zahlung && zahlung.unterkunftId === u.id |  |
| `unterkunft.haeuser.leer` | unterkunft/UnterkunftHaeuser.jsx:831 | &lt;div> &lt;span className="empty-ic" aria-hidden="true">🏠 | !unterkuenfte.length |  |
| `unterkunft.haeuser.neu` | unterkunft/UnterkunftHaeuser.jsx:837 | &lt;div> &lt;div className="uk-kopf">&lt;b className="uk-name">+ {tt("Neue… | darfIchSchreiben |  |
| `unterkunft.haeuser.neu.anlegen` | unterkunft/UnterkunftHaeuser.jsx:843 | &lt;button> {tt("Anlegen")} | darfIchSchreiben |  |

### unterkunft › uebersicht (21)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft.uebersicht.kennzahlen` | unterkunft/UnterkunftUebersicht.jsx:557 | &lt;div> &lt;div className="kpi">&lt;div className="ka" style={{ backgroun… |  |  |
| `unterkunft.uebersicht.kennzahl.kapazitaet` | unterkunft/UnterkunftUebersicht.jsx:568 | &lt;div> {sagen.belegt}/{sagen.kapazitaet} |  |  |
| `unterkunft.uebersicht.kennzahl.miete` | unterkunft/UnterkunftUebersicht.jsx:601 | &lt;div> {euro(kosten.soll)} |  |  |
| `unterkunft.uebersicht.kennzahl.leerstand` | unterkunft/UnterkunftUebersicht.jsx:609 | &lt;div> {euro(kosten.leerstand)} |  |  |
| `unterkunft.uebersicht.kennzahl.fristen` | unterkunft/UnterkunftUebersicht.jsx:613 | &lt;div> {fristenZahl} |  |  |
| `unterkunft.uebersicht.optimierung` | unterkunft/UnterkunftUebersicht.jsx:639 | &lt;span> {tt("OPTIMIERUNG")} ({zusammen.length + kuendigungen.length… | (zusammen.length > 0 \|\| kuendigungen.length > 0 \|\| scores.length > 0) |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:647 | &lt;div> &lt;span className="w150">&lt;span className={"wchip " + (k.verpa… | (zusammen.length > 0 \|\| kuendigungen.length > 0 \|\| scores.length > 0) · je Element von kuendigungen |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:657 | &lt;div> &lt;span className="w150">&lt;span className="wchip green">{tt("z… | (zusammen.length > 0 \|\| kuendigungen.length > 0 \|\| scores.length > 0) · je Element von zusammen.slice(0, 5) |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:670 | &lt;div> { } &lt;span className="w150">&lt;span className={"wchip " + (s.s… | (zusammen.length > 0 \|\| kuendigungen.length > 0 \|\| scores.length > 0) · je Element von scores |  |
| `unterkunft.uebersicht.verluste` | unterkunft/UnterkunftUebersicht.jsx:686 | &lt;span> {tt("KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN")} ({funde… | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:689 | &lt;div> &lt;span className="w150">&lt;span className="wchip amber">{tt("S… | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von statistikAbweichung |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:698 | &lt;div> &lt;span className="w150">&lt;span className="wchip amber">{tt("Z… | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von ueberschneidungen |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:706 | &lt;div> &lt;span className="w150">&lt;span className="wchip red">{tt("Zuo… | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von zuordnungKopien |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:715 | &lt;div> &lt;span className="w150">&lt;span className={"wchip " + (status … | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von faelligkeiten |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:723 | &lt;div> &lt;span className="w150">&lt;span className={"wchip " + (a.tage … | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von vertragsAlarm |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:733 | &lt;div> &lt;span className="w150">&lt;span className="wchip red">{tt("Mie… | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von rueckstaende |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:740 | &lt;div> &lt;span className="w150">&lt;span className={"wchip " + (f.typ =… | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von funde |  |
| `unterkunft.uebersicht.alarm` | unterkunft/UnterkunftUebersicht.jsx:755 | &lt;div> &lt;span className="w150">&lt;span className="wchip red"> {d.kuen… | (funde.length > 0 \|\| doppel.length > 0 \|\| rueckstaende.length > 0 \|\| faelligkeiten.length > 0 \|\| vertragsAlarm.length > 0 \|\| ueberschneidungen.length… · je Element von doppel |  |
| `unterkunft.uebersicht.nachfassen` | unterkunft/UnterkunftUebersicht.jsx:783 | &lt;span> {tt("BELEGUNG NACHFASSEN")} ({nachfassZahl}) | nachfass.length > 0 |  |
| `unterkunft.uebersicht.nachfassen.geste` | unterkunft/UnterkunftUebersicht.jsx:805 | &lt;button> ⏰ {tt("Noch aktuell")} | nachfass.length > 0 · je Element von nachfass · je Element von lage.scharf · disabled={nachfassLaeuft === z.belegungId} |  |
| `unterkunft.uebersicht.leer` | unterkunft/UnterkunftUebersicht.jsx:826 | &lt;div> &lt;span className="empty-ic" aria-hidden="true">🏠 | !unterkuenfte.length |  |

### unterkunft › uebersicht (Suche-Aufgaben) (14)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft.uebersicht.suche.kein-haus` | unterkunft/UnterkunftSucheAufgaben.jsx:57 | &lt;span> {tt("Noch kein Haus angelegt — unter „Häuser“ anlegen.")} | !(!suche \|\| !suche.belegung \|\| !darfSchreiben("unterkunft", drole)) (sonst return null) · !aktive.length (früher return) |  |
| `unterkunft.uebersicht.suche.haus` | unterkunft/UnterkunftSucheAufgaben.jsx:70 | &lt;span> &lt;JosanWahl className="inp sm" aria-label={tt("Haus")} value… | !(!suche \|\| !suche.belegung \|\| !darfSchreiben("unterkunft", drole)) (sonst return null) · !(!aktive.length) (sonst return &lt;…>) |  |
| `unterkunft.uebersicht.suche.haus-wahl` | unterkunft/UnterkunftSucheAufgaben.jsx:72 | &lt;JosanWahl> &lt;option value="">{tt("Haus wählen …")} | !(!suche \|\| !suche.belegung \|\| !darfSchreiben("unterkunft", drole)) (sonst return null) · !(!aktive.length) (sonst return &lt;…>) |  |
| `unterkunft.uebersicht.suche.haus-wahl.blatt` *(prop-gabarit)* | unterkunft/UnterkunftSucheAufgaben.jsx:72 | &lt;div jw-blatt> (JosanWahl, Auswahlblatt offen) | !(!suche \|\| !suche.belegung \|\| !darfSchreiben("unterkunft", drole)) (sonst return null) · !(!aktive.length) (sonst return &lt;…>) · Auswahlblatt geöffnet |  |
| `unterkunft.uebersicht.suche.schon-untergebracht` | unterkunft/UnterkunftSucheAufgaben.jsx:76 | &lt;span> ⚠ {schonUntergebrachtText(schon)} | !(!suche \|\| !suche.belegung \|\| !darfSchreiben("unterkunft", drole)) (sonst return null) · !(!aktive.length) (sonst return &lt;…>) · schon.length > 0 |  |
| `unterkunft.uebersicht.suche.haus-zuordnen` | unterkunft/UnterkunftSucheAufgaben.jsx:79 | &lt;button> 🏠 {schon.length && haus ? tt("trotzdem zuordnen") : tt("Hau… | !(!suche \|\| !suche.belegung \|\| !darfSchreiben("unterkunft", drole)) (sonst return null) · !(!aktive.length) (sonst return &lt;…>) · disabled={!haus} |  |
| `unterkunft.uebersicht.suche.start` | unterkunft/UnterkunftSucheAufgaben.jsx:88 | &lt;div> &lt;span className="uke-wert">{suche.ziel \|\| tt("unbekannt")} … | !(!suche) (sonst return null) |  |
| `unterkunft.uebersicht.suche.fehlt-${suche.fehlt}` *(ausdruck)* | unterkunft/UnterkunftSucheAufgaben.jsx:92 | &lt;span> {tt(suche.fehltText)} | !(!suche) (sonst return null) · suche.fehlt |  |
| `unterkunft.uebersicht.suche.${l.key}` *(ausdruck)* → `unterkunft.uebersicht.suche.booking`, `unterkunft.uebersicht.suche.airbnb` | unterkunft/UnterkunftSucheAufgaben.jsx:95 | &lt;a> {`${tt("Suchen bei")} ${l.name}`} | !(!suche) (sonst return null) · !(suche.fehlt) · je Element von suche.links |  |
| `unterkunft.uebersicht.suche.fiche` | unterkunft/UnterkunftSucheAufgaben.jsx:98 | &lt;details> &lt;summary className="uke-fiche-auf">{tt("Suchfiche")} | !(!suche) (sonst return null) |  |
| `unterkunft.uebersicht.suche` | unterkunft/UnterkunftSucheAufgaben.jsx:114 | &lt;span> {tt("UNTERKUNFT SUCHEN")} ({liste.length}) | !(!liste.length) (sonst return null) |  |
| `unterkunft.uebersicht.suche.eintrag` | unterkunft/UnterkunftSucheAufgaben.jsx:125 | &lt;details> &lt;summary className="drow" data-anker="unterkunft.uebersicht… | !(!liste.length) (sonst return null) · je Element von liste |  |
| `unterkunft.uebersicht.suche.zeile` | unterkunft/UnterkunftSucheAufgaben.jsx:126 | &lt;summary> &lt;span className="w150">&lt;span className="wchip amber">{tt("s… | !(!liste.length) (sonst return null) · je Element von liste |  |
| `unterkunft.uebersicht.suche.untergebracht` | unterkunft/UnterkunftSucheAufgaben.jsx:129 | &lt;span> {tt("untergebracht")} | !(!liste.length) (sonst return null) · je Element von liste · a.suche && sucheUnterbringung(haeuser, a.suche.belegung).voll |  |

### unterkunft › vertraege (4)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `verwaltung-unterkunft-vertrag-aus-hausdaten` | unterkunft/UnterkunftVertraege.jsx:261 | &lt;div> &lt;div className="uk-kopf"> &lt;b className="uk-name">🏠 {u.name … | je Element von ausHausdaten | data-id |
| `verwaltung-unterkunft-vertrag-uebernehmen` | unterkunft/UnterkunftVertraege.jsx:268 | &lt;button> {tt("Als Vertrag übernehmen")} | je Element von ausHausdaten · darfIchSchreiben |  |
| `verwaltung-unterkunft-vertrag` | unterkunft/UnterkunftVertraege.jsx:282 | &lt;div> &lt;div className="uk-kopf"> { | je Element von vertraege | data-id |
| `unterkunft.vertrag.stornieren` | unterkunft/UnterkunftVertraege.jsx:367 | &lt;button> ✖ {tt("Vertrag stornieren")} | je Element von vertraege · darfIchSchreiben && vorBeginn |  |

### unterkunft › woche (4)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft.woche` | unterkunft/UnterkunftWoche.jsx:76 | &lt;div> &lt;ModulNavigation nav={nav} suche={tt("Person, Unterkunft, B… |  |  |
| `unterkunft.woche.summe` | unterkunft/UnterkunftWoche.jsx:80 | &lt;div> &lt;b>{kwLabel(lage.kw)} |  |  |
| `unterkunft.woche.konflikte` | unterkunft/UnterkunftWoche.jsx:85 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("⚠… | lage.konflikte.length > 0 |  |
| `unterkunft.woche.bedarf` | unterkunft/UnterkunftWoche.jsx:93 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🏗… |  |  |

### unterkunft › zuordnungen (3)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Autres data-* |
|---|---|---|---|---|
| `unterkunft-zuordnung-beenden` | unterkunft/UnterkunftZuordnungen.jsx:278 | &lt;button> ⏹ {tt("beenden")} | je Element von unterkuenfte · je Element von eigene · darfIchSchreiben | data-id |
| `unterkunft-zuordnung-wieder-oeffnen` | unterkunft/UnterkunftZuordnungen.jsx:312 | &lt;button> ↺ {tt("wieder öffnen")} | !!beendete.length · je Element von beendete · darfIchSchreiben | data-id, data-testid |
| `unterkunft-zuordnung-anlegen` | unterkunft/UnterkunftZuordnungen.jsx:349 | &lt;button> {tt("Anlegen")} |  |  |

## `data-testid` du périmètre (6)

| Nom | Fichier:ligne | Écran | Élément | Garde de rendu |
|---|---|---|---|---|
| `uk-fokus` | unterkunft/UnterkunftHaeuser.jsx:416 | unterkunft › haeuser | &lt;div> &lt;span className="wchip blue">{tt("Aus der Übersicht geöffne… | !!fokusTreffer.length |
| `uk-haus-zeile-${b.id}` | unterkunft/UnterkunftHaeuser.jsx:541 | unterkunft › haeuser | &lt;td> {b.name \|\| b.maId} {(() => { const hk = hausKonflikte(unter… | je Element von gezeigt · (u.belegungen \|\| []).length > 0 · je Element von u.belegungen |
| `uk-bett-zeile-${b.id}` | unterkunft/UnterkunftHaeuser.jsx:556 | unterkunft › haeuser | &lt;td> {b.bett ? (() => { const kf = bettKonflikte(u, b, { ausser:… | je Element von gezeigt · (u.belegungen \|\| []).length > 0 · je Element von u.belegungen |
| `uk-bett-${u.id}` | unterkunft/UnterkunftHaeuser.jsx:772 | unterkunft › haeuser | &lt;JosanWahl> &lt;option value="">{tt("— kein bestimmtes Bett —")} | je Element von gezeigt · beleg && beleg.unterkunftId === u.id |
| `zuordnungen-beendete` | unterkunft/UnterkunftZuordnungen.jsx:291 | unterkunft › zuordnungen | &lt;summary> ⏹ {tt("Beendete Zuordnungen")} ({beendete.length}) | !!beendete.length |
| `zuordnung-wieder-${z.id}` | unterkunft/UnterkunftZuordnungen.jsx:312 | unterkunft › zuordnungen | &lt;button> ↺ {tt("wieder öffnen")} | !!beendete.length · je Element von beendete · darfIchSchreiben |

## `data-geste` du périmètre (0)

Aucun.

## `id` du périmètre (7)

| Nom | Fichier:ligne | Écran | Élément | Garde de rendu |
|---|---|---|---|---|
| `uke-ma-namen` | unterkunft/UnterkunftEntscheidung.jsx:1488 | unterkunft › entscheidung | &lt;datalist> {(mitarbeiterNamen \|\| []).map((m) => &lt;option key={m} value=… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben |
| `uke-bs-namen` | unterkunft/UnterkunftEntscheidung.jsx:1494 | unterkunft › entscheidung | &lt;datalist> {(baustellenNamen \|\| []).map((b) => &lt;option key={b} value={… | !(!geladen \|\| !regeln \|\| dossiers == null) (sonst return &lt;…>) · darfIchSchreiben |
| `uk-baustellen-${id}` | unterkunft/UnterkunftHaeuser.jsx:129 | unterkunft › haeuser | &lt;datalist> {baustellen.map((b) => &lt;option key={b} value={b} />)} |  |
| `uk-manames` | unterkunft/UnterkunftHaeuser.jsx:411 | unterkunft › haeuser | &lt;datalist> {baustellenPersonal(mitarbeiter).map((m) => &lt;option key={m.… |  |
| `{u.id}` | unterkunft/UnterkunftHaeuser.jsx:744 | unterkunft › haeuser | &lt;UkFelder> &lt;div className="fakt"> { | je Element von gezeigt · aendern && aendern.id === u.id |
| `neu` | unterkunft/UnterkunftHaeuser.jsx:841 | unterkunft › haeuser | &lt;UkFelder> &lt;div className="fakt"> &lt;button className="btn-prim fp-einst… | darfIchSchreiben |
| `ukz-baustellen` | unterkunft/UnterkunftZuordnungen.jsx:337 | unterkunft › zuordnungen | &lt;datalist> {baustellen.map((b) => &lt;option key={b} value={b} />)} |  |

## Ancres invitées (autres modules, peintes dans les écrans Unterkunft) (50)

| Nom | Fichier:ligne | Écran | Élément | Garde de rendu |
|---|---|---|---|---|
| `baustellen-adressen.koordinaten` | stammdaten/BaustellenAdressenPanel.jsx:58 | unterkunft › adressen (Gast: stammdaten) | &lt;span> {fmtKoord(f.lat)}, {fmtKoord(f.lon)} | !(!f.text) (sonst return &lt;…>) · gemerkt |
| `baustellen-adressen.panel` | stammdaten/BaustellenAdressenPanel.jsx:88 | unterkunft › adressen (Gast: stammdaten) | &lt;div> &lt;div className="hint" data-anker="baustellen-adressen.stand… |  |
| `baustellen-adressen.stand` | stammdaten/BaustellenAdressenPanel.jsx:89 | unterkunft › adressen (Gast: stammdaten) | &lt;div> {stand.vollstaendig}/{stand.gesamt} {tt("Adressen vollständ… |  |
| `baustellen-adressen.nur-lesen` | stammdaten/BaustellenAdressenPanel.jsx:95 | unterkunft › adressen (Gast: stammdaten) | &lt;div> 🔒 {tt("Nur lesen — das Recht „Baustellen-Adressen bearbeite… | !darf |
| `erfahrung.statistik` | erfahrung/ErfahrungAbschnitt.jsx:81 | unterkunft › entscheidung (Gast: erfahrung) | &lt;div> &lt;span className="sm-stumm-t">{tt("Vergleichbare Dossiers")} |  |
| `erfahrung.statistik` | erfahrung/ErfahrungAbschnitt.jsx:88 | unterkunft › entscheidung (Gast: erfahrung) | &lt;div> {s.aussage ? &lt;p className="kp-a-kopf" data-anker="erfahrung… |  |
| `erfahrung.statistik-aussage` | erfahrung/ErfahrungAbschnitt.jsx:90 | unterkunft › entscheidung (Gast: erfahrung) | &lt;p> &lt;span className="kp-a-text">{tt("Vergleichbare Dossiers")} | s.aussage |
| `erfahrung.statistik-keine-aussage` | erfahrung/ErfahrungAbschnitt.jsx:97 | unterkunft › entscheidung (Gast: erfahrung) | &lt;p> &lt;span className="kp-a-text">{tt(KEINE_AUSSAGE[s.grund] \|\| K… | !(s.aussage) |
| `erfahrung.statistik-umfang` | erfahrung/ErfahrungAbschnitt.jsx:101 | unterkunft › entscheidung (Gast: erfahrung) | &lt;dl> &lt;dt>{tt("Dossiers")} |  |
| `erfahrung.statistik-definition` | erfahrung/ErfahrungAbschnitt.jsx:109 | unterkunft › entscheidung (Gast: erfahrung) | &lt;div> &lt;span>{tt("Vergleichbar heißt")}: |  |
| `erfahrung.statistik-grenzen` | erfahrung/ErfahrungAbschnitt.jsx:121 | unterkunft › entscheidung (Gast: erfahrung) | &lt;ul> {s.grenzen.map((g) => ( &lt;li key={g.code} className="sm-sub"… | s.grenzen.length |
| `erfahrung.lehre-quelle-liste` | erfahrung/ErfahrungAbschnitt.jsx:136 | unterkunft › entscheidung (Gast: erfahrung) | &lt;ul> {liste.map((q, i) => ( &lt;li key={(q.verlaufId \|\| q.dokumentI… |  |
| `erfahrung.kontakte` | erfahrung/ErfahrungAbschnitt.jsx:156 | unterkunft › entscheidung (Gast: erfahrung) | &lt;ul> {kontakte.length ? kontakte.map((k, i) => ( &lt;li key={(k.nam… | !(kontakte == null) (sonst return null) |
| `erfahrung.lehre` | erfahrung/ErfahrungAbschnitt.jsx:179 | unterkunft › entscheidung (Gast: erfahrung) | &lt;li> &lt;div className="kp-a-kopf"> &lt;span className="kp-ic" aria-hi… |  |
| `erfahrung.lehre-aktion` | erfahrung/ErfahrungAbschnitt.jsx:199 | unterkunft › entscheidung (Gast: erfahrung) | &lt;button> {tt(def.label)} | aktionMoeglich |
| `erfahrung.lehre-quelle` | erfahrung/ErfahrungAbschnitt.jsx:203 | unterkunft › entscheidung (Gast: erfahrung) | &lt;button> {tt("Quelle öffnen")} |  |
| `erfahrung.lehre-schliessen` | erfahrung/ErfahrungAbschnitt.jsx:207 | unterkunft › entscheidung (Gast: erfahrung) | &lt;button> {tt("Mit Grund schließen")} | typeof onSchliessen === "function" |
| `erfahrung.festhalten` | erfahrung/ErfahrungAbschnitt.jsx:248 | unterkunft › entscheidung (Gast: erfahrung) | &lt;Huelle> {eingebettet ? null : &lt;summary>{tt("Lehre festhalten")} |  |
| `erfahrung.festhalten-text` | erfahrung/ErfahrungAbschnitt.jsx:252 | unterkunft › entscheidung (Gast: erfahrung) | &lt;textarea> &lt;span className="lbl">{tt("Gilt für")} |  |
| `erfahrung.festhalten-geltung` | erfahrung/ErfahrungAbschnitt.jsx:257 | unterkunft › entscheidung (Gast: erfahrung) | &lt;input> &lt;span>{tt(GELTUNG_TEXT[f])}: {kontext[f]} | dims.length · je Element von dims |
| `erfahrung.festhalten-aktion` | erfahrung/ErfahrungAbschnitt.jsx:264 | unterkunft › entscheidung (Gast: erfahrung) | &lt;JosanWahl> &lt;option value="">{tt("keine")} |  |
| `erfahrung.festhalten-quelle` | erfahrung/ErfahrungAbschnitt.jsx:272 | unterkunft › entscheidung (Gast: erfahrung) | &lt;input> &lt;span className="sm-sub"> {datum(q.am)} · {q.motivLabel ? t… | kandidaten.length · je Element von kandidaten |
| `erfahrung.refus` | erfahrung/ErfahrungAbschnitt.jsx:280 | unterkunft › entscheidung (Gast: erfahrung) | &lt;p> {tt(refus)} | refus |
| `erfahrung.festhalten-speichern` | erfahrung/ErfahrungAbschnitt.jsx:282 | unterkunft › entscheidung (Gast: erfahrung) | &lt;button> {tt("Lehre festhalten")} | disabled={laeuft} |
| `erfahrung.lehren` | erfahrung/ErfahrungAbschnitt.jsx:310 | unterkunft › entscheidung (Gast: erfahrung) | &lt;div> &lt;span className="sm-stumm-t">{tt("Lehren")} | lehren == null |
| `erfahrung.lehren` | erfahrung/ErfahrungAbschnitt.jsx:315 | unterkunft › entscheidung (Gast: erfahrung) | &lt;ul> {treffen.map(({ lehre }) => ( &lt;Lehre key={lehre.id} l={lehr… | !(lehren == null) · treffen.length |
| `erfahrung.leer` | erfahrung/ErfahrungAbschnitt.jsx:320 | unterkunft › entscheidung (Gast: erfahrung) | &lt;p> {tt("Für diese Vorbereitung gibt es keine Lehre.")} | !(lehren == null) · !(treffen.length) |
| `erfahrung.unklar` | erfahrung/ErfahrungAbschnitt.jsx:323 | unterkunft › entscheidung (Gast: erfahrung) | &lt;div> &lt;span className="sm-stumm-t">{tt("Geltung hier nicht prüfba… | lehren && lehren.unklar.length |
| `erfahrung.geschlossen` | erfahrung/ErfahrungAbschnitt.jsx:333 | unterkunft › entscheidung (Gast: erfahrung) | &lt;details> &lt;summary> &lt;span>{tt("Geschlossene Lehren")} | lehren && lehren.geschlossen.length |
| `erfahrung.lehre-wiederoeffnen` | erfahrung/ErfahrungAbschnitt.jsx:348 | unterkunft › entscheidung (Gast: erfahrung) | &lt;button> {tt("Mit Grund wieder öffnen")} | lehren && lehren.geschlossen.length · je Element von lehren.geschlossen · darfSchreiben && typeof onWiederoeffnen === "function" |
| `erfahrung.karte` | erfahrung/ErfahrungAbschnitt.jsx:376 | unterkunft › entscheidung (Gast: erfahrung) | &lt;section> &lt;div className="erf-k-zeile" data-anker="erfahrung.ungelese… |  |
| `erfahrung.ungelesen` | erfahrung/ErfahrungAbschnitt.jsx:377 | unterkunft › entscheidung (Gast: erfahrung) | &lt;div> &lt;span className="erf-k-titel">{tt(titel)} |  |
| `erfahrung.karte` | erfahrung/ErfahrungAbschnitt.jsx:386 | unterkunft › entscheidung (Gast: erfahrung) | &lt;section> &lt;h3 className="kp-h">&lt;span>{tt(titel)} |  |
| `erfahrung.ungelesen` | erfahrung/ErfahrungAbschnitt.jsx:388 | unterkunft › entscheidung (Gast: erfahrung) | &lt;div> &lt;span className="sm-stumm-t">{tt("Erfahrungsgedächtnis")} |  |
| `erfahrung.karte` | erfahrung/ErfahrungAbschnitt.jsx:406 | unterkunft › entscheidung (Gast: erfahrung) | &lt;section> {darfFesthalten ? &lt;details className="erf-k-auf" data-anker… |  |
| `erfahrung.kompakt` | erfahrung/ErfahrungAbschnitt.jsx:408 | unterkunft › entscheidung (Gast: erfahrung) | &lt;details> &lt;summary className="erf-k-zeile">{zeile} | darfFesthalten |
| `erfahrung.karte` | erfahrung/ErfahrungAbschnitt.jsx:419 | unterkunft › entscheidung (Gast: erfahrung) | &lt;section> &lt;details className="erf-k-auf" data-anker="erfahrung.kompak… |  |
| `erfahrung.kompakt` | erfahrung/ErfahrungAbschnitt.jsx:420 | unterkunft › entscheidung (Gast: erfahrung) | &lt;details> &lt;summary className="erf-k-zeile"> &lt;span className="erf-k-ti… |  |
| `erfahrung.karte` | erfahrung/ErfahrungAbschnitt.jsx:433 | unterkunft › entscheidung (Gast: erfahrung) | &lt;section> &lt;h3 className="kp-h"> &lt;span>{tt(titel)} |  |
| `herkunft.knopf` | smart/Herkunft.jsx:40 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;button> {tt("Warum?")} | !(!herkunft) (sonst return null) |
| `herkunft.blatt` | smart/Herkunft.jsx:47 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;div> &lt;header className="hk-kopf"> &lt;span className="hk-titel">{ti… | !(!herkunft) (sonst return null) · offen |
| `herkunft.stand-${herkunft.stand}` | smart/Herkunft.jsx:50 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;span> {tt(STAND_WORT[herkunft.stand] \|\| herkunft.stand)} | !(!herkunft) (sonst return null) · offen |
| `herkunft.regel` | smart/Herkunft.jsx:56 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;p> {tt(herkunft.regel)} | !(!herkunft) (sonst return null) · offen · herkunft.regel |
| `herkunft.grund` | smart/Herkunft.jsx:60 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;p> {tt(herkunft.grund)} | !(!herkunft) (sonst return null) · offen · herkunft.grund |
| `herkunft.quellen` | smart/Herkunft.jsx:63 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;section> &lt;h4 className="hk-h">{tt("Quellen")} | !(!herkunft) (sonst return null) · offen |
| `herkunft.rechnung` | smart/Herkunft.jsx:79 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;section> &lt;h4 className="hk-h">{tt("Rechnung")} | !(!herkunft) (sonst return null) · offen · herkunft.rechnung.length |
| `herkunft.fehlt` | smart/Herkunft.jsx:93 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;p> {tt("Diese Zahl wäre vollständig, sobald das gelesen ist:")… | !(!herkunft) (sonst return null) · offen · fehlt.length |
| `herkunft.simulation` | smart/Herkunft.jsx:100 | unterkunft › entscheidung (Gast: smart/Herkunft) | &lt;button> {tt("Was wäre, wenn …")} | !(!herkunft) (sonst return null) · offen · typeof onSimulation === "function" |
| `erf-text-${erfahrung.bereich}` | erfahrung/ErfahrungAbschnitt.jsx:251 | unterkunft › entscheidung (Gast: erfahrung) | &lt;textarea> &lt;span className="lbl">{tt("Gilt für")} |  |
| `erf-aktion-${erfahrung.bereich}` | erfahrung/ErfahrungAbschnitt.jsx:263 | unterkunft › entscheidung (Gast: erfahrung) | &lt;JosanWahl> &lt;option value="">{tt("keine")} |  |

## Recettes d'écran (9)

`scripts/v10/lauf4/ecran/rezepte/*.json` retenues : écran contenant « unterkunft », famille d'un dépôt unterkunft*, ou ancre du domaine citée.

| Famille | Écran | Retenue par | Ancres citées (✓ présente / ✗ absente) | Pas CSS seuls | Toutes présentes |
|---|---|---|---|---|---|
| tor-unterkunft-problemMelden | ma/profil | familie, anker | `ma-unterkunft-problem` ✓ | 2 | oui |
| tor-unterkunftEntscheidungRegelnRepository-parameterSetzen | unterkunft | schirm, familie, anker | `unterkunft.seg-entscheidung` ✓, `unterkunft-entscheidung.parameter.bearbeiten` ✓, `unterkunft-parameter-editor.feld.kandidatAbKm` ✓, `unterkunft-parameter-editor.speichern` ✓ | 1 | oui |
| tor-unterkunftEntscheidungRepository-kandidatHinzufuegen | unterkunft | schirm, familie, anker | `unterkunft.seg-entscheidung` ✓, `unterkunft-entscheidung.kandidat-neu` ✓, `unterkunft-entscheidung.kandidat-neu.anlegen` ✓ | 0 | oui |
| tor-unterkunftRegelnRepository-setzen | unterkunft | schirm, familie, anker | `unterkunft.seg-vertraege` ✓ | 3 | oui |
| tor-unterkunftRepository-anlegen | unterkunft | schirm, familie, anker | `unterkunft.seg-haeuser` ✓, `unterkunft.haeuser.neu` ✓, `unterkunft.haeuser.neu.anlegen` ✓ | 0 | oui |
| tor-unterkunftVertragRepository-anlegen | unterkunft | schirm, familie, anker | `unterkunft.seg-vertraege` ✓ | 10 | oui |
| tor-unterkunftZuordnungRepository-anlegen | unterkunft | schirm, familie, anker | `unterkunft.seg-zuordnungen` ✓ | 7 | oui |
| tor-unterkunftZuordnungRepository-beenden | unterkunft | schirm, familie, anker | `unterkunft.seg-zuordnungen` ✓, `unterkunft-zuordnung-beenden` ✓ | 2 | oui |
| tor-unterkunftZuordnungRepository-wiederOeffnen | unterkunft | schirm, familie, anker | `unterkunft.seg-zuordnungen` ✓, `zuordnungen-beendete` ✓, `unterkunft-zuordnung-wieder-oeffnen` ✓ | 2 | oui |

## Lectures Drehbuch (405)

Source : docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.json (/root/wt-gs), lesen[] dont l'écran contient « unterkunft » ou dont l'ancre est du domaine. Sur écran du domaine : 405 ; sur ancre du domaine : 227.

Par écran : unterkunft (295), unterkunft-uebersicht (27), unterkunft › unterkunft-uebersicht (23), unterkunft-haeuser (16), unterkunft › Verträge (12), unterkunft › unterkunft-haeuser (12), Unterkunft (7), unterkunft-entscheidung (6), unterkunft › unterkunft-entscheidung (5), unterkunft › Übersicht (2).

| Ancre | Lectures | Présente | Du domaine |
|---|---|---|---|
| `unterkunft` | 40 | **non** | non |
| `unterkunft.uebersicht.kennzahlen` | 29 | oui | oui |
| `unterkunft.haeuser.karte` | 24 | oui | oui |
| `verwaltung-unterkunft-vertrag` | 17 | oui | oui |
| `unterkunft-zahlung-erfassen-legacy` | 14 | **non** | non |
| `unterkunft.seg-vertraege` | 14 | oui | oui |
| `unterkunft-einquartieren` | 10 | **non** | non |
| `unterkunft.uebersicht.kennzahl.kapazitaet` | 9 | oui | oui |
| `unterkunft.uebersicht.nachfassen.geste` | 8 | oui | oui |
| `unterkunft-auszieht-heute` | 8 | **non** | non |
| `unterkunft-vertrag-anlegen` | 8 | **non** | non |
| `unterkunft.vertrag.stornieren` | 8 | oui | oui |
| `unterkunft-entscheidung.fall.schritt.weiter` | 8 | oui | oui |
| `unterkunft-entscheidung.fall.rueckblick.speichern` | 8 | oui | oui |
| `unterkunft-aendern` | 7 | **non** | non |
| `unterkunft-belegung-datum` | 7 | **non** | non |
| `unterkunft-zuordnung-anlegen` | 7 | oui | oui |
| `unterkunft-zuordnung-beenden` | 7 | oui | oui |
| `unterkunft.haeuser.karte.aufenthalt-entfernen` | 7 | oui | oui |
| `unterkunft-auszug-zuruecknehmen` | 7 | **non** | non |
| `unterkunft-loeschen` | 7 | **non** | non |
| `unterkunft-zahlung-loeschen-legacy` | 7 | **non** | non |
| `unterkunft-zuordnung-wieder-oeffnen` | 7 | oui | oui |
| `unterkunft-entscheidung.parameter.bestaetigen` | 7 | oui | oui |
| `unterkunft-regeln` | 7 | **non** | non |
| `unterkunft-vertrag-beenden` | 7 | **non** | non |
| `objekt` | 7 | **non** | non |
| `unterkunft-entscheidung.fall.zuruecknehmen` | 7 | oui | oui |
| `unterkunft-vertrag-wieder-oeffnen` | 7 | **non** | non |
| `unterkunft-zahlung-korrigieren` | 7 | **non** | non |
| `unterkunft-faelligkeit-loeschen` | 7 | **non** | non |
| `unterkunft-entscheidung.fall` | 7 | oui | oui |
| `unterkunft-entscheidung.kandidat-neu.anlegen` | 7 | oui | oui |
| `unterkunft-anlegen` | 6 | **non** | non |
| `unterkunft-entscheidung.fall.festhalten` | 6 | oui | oui |
| `unterkunft.uebersicht.verluste` | 6 | oui | oui |
| `unterkunft.uebersicht.kennzahl.miete` | 5 | oui | oui |
| `unterkunft.uebersicht.kennzahl.leerstand` | 5 | oui | oui |
| `unterkunft.haeuser.karte.status` | 4 | oui | oui |
| `unterkunft.uebersicht.nachfassen` | 3 | oui | oui |
| `hoch474-unterkunft` | 3 | **non** | non |
| `unterkunft.uebersicht.alarm` | 3 | oui | oui |
| `schale-glocke-panel` | 3 | oui | non |
| `unterkunft.haeuser.karte.zahlung` | 3 | oui | oui |
| `uh-r3` | 2 | **non** | non |
| `unterkunft.haeuser.fokus` | 2 | oui | oui |
| `ue-r2` | 2 | **non** | non |
| `unterkunft-entscheidung.fall.festgehalten` | 2 | oui | oui |
| `unterkunft.haeuser.karte.km` | 1 | oui | oui |
| `unterkunft.haeuser.neu` | 1 | oui | oui |
| `unterkunft.haeuser.belegen.speichern` | 1 | oui | oui |
| `tutorial.leiste` | 1 | oui | non |
| `tutorial.halo` | 1 | oui | non |
| `tutorial.stand` | 1 | oui | non |
| `tutorial.ende` | 1 | oui | non |
| `schale-glocke` | 1 | oui | non |
| `unterkunft.haeuser.karte.einquartieren` | 1 | oui | oui |
| `unterkunft.seg-zuordnungen` | 1 | oui | oui |
| `unterkunft.uebersicht.leer` | 1 | oui | oui |
| `unterkunft.haeuser` | 1 | oui | oui |

## Ancres citées absentes à 40211a70b (20)

| Ancre | Citations | Par |
|---|---|---|
| `unterkunft` | 40 | drehbuch ×40 |
| `unterkunft-zahlung-erfassen-legacy` | 14 | drehbuch ×14 |
| `unterkunft-einquartieren` | 10 | drehbuch ×10 |
| `unterkunft-auszieht-heute` | 8 | drehbuch ×8 |
| `unterkunft-vertrag-anlegen` | 8 | drehbuch ×8 |
| `objekt` | 7 | drehbuch ×7 |
| `unterkunft-aendern` | 7 | drehbuch ×7 |
| `unterkunft-auszug-zuruecknehmen` | 7 | drehbuch ×7 |
| `unterkunft-belegung-datum` | 7 | drehbuch ×7 |
| `unterkunft-faelligkeit-loeschen` | 7 | drehbuch ×7 |
| `unterkunft-loeschen` | 7 | drehbuch ×7 |
| `unterkunft-regeln` | 7 | drehbuch ×7 |
| `unterkunft-vertrag-beenden` | 7 | drehbuch ×7 |
| `unterkunft-vertrag-wieder-oeffnen` | 7 | drehbuch ×7 |
| `unterkunft-zahlung-korrigieren` | 7 | drehbuch ×7 |
| `unterkunft-zahlung-loeschen-legacy` | 7 | drehbuch ×7 |
| `unterkunft-anlegen` | 6 | drehbuch ×6 |
| `hoch474-unterkunft` | 3 | drehbuch ×3 |
| `ue-r2` | 2 | drehbuch ×2 |
| `uh-r3` | 2 | drehbuch ×2 |

## Ancres apparentées hors périmètre (information)

| Ancre | Où |
|---|---|
| `kraftstoff.anfrage.unterkunft-pruefung` | src/modules/kraftstoff/components/LeitstandAnfragen.jsx:375 |
| `kraftstoff.anfrage.unterkunft-pruefung.andere-baustelle` | src/modules/kraftstoff/components/LeitstandAnfragen.jsx:393 |
| `kraftstoff.anfrage.unterkunft-pruefung.geprueft` | src/modules/kraftstoff/components/LeitstandAnfragen.jsx:399 |
| `kraftstoff.anfrage.unterkunft-pruefung.wahl` | src/modules/kraftstoff/components/LeitstandAnfragen.jsx:572 |
| `kraftstoff.anfragen.unterkunft-hinweise` | src/modules/kraftstoff/components/LeitstandAnfragen.jsx:765 |
| `wochenplan.unterkunft-berechtigt` | src/legacy/App.jsx:10850 |
| `wochenplan.unterkunft-pruefen` | src/legacy/App.jsx:10929 |
| `wochenplan.unterkunft-pruefen-block` | src/legacy/App.jsx:10927 |
| `wochenplan.unterkunft-pruefen.grund` | src/legacy/App.jsx:10931 |
