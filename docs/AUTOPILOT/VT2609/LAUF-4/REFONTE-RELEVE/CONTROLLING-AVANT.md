# Controlling (Statistik, Rentabilität, Kosten-Zuordnung, Kostenmodell, Wirtschaft, Kosten & Erlöse) — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `controlling` · source : `git show 40211a70b:…` / `git archive 40211a70b src` uniquement (aucun checkout). Données complètes : `CONTROLLING-AVANT.json` (même dossier).

But : référence AVANT de la refonte canvas v32 — après refonte, aucune ancre ci-dessous ne doit disparaître ni changer de nom, et les recettes d'écran listées doivent rejouer.

## Comptes

| Mesure | Nombre |
|---|---|
| Entrées d'ancre du périmètre (éléments) | 102 (100 noms distincts) |
| … dont dynamiques (gabarit `${…}`) | 10 |
| … dont `data-testid` | 8 |
| … dont posées par prop (`<StufenKarte anker=…>`) | 6 |
| Noms concrets rendus (instances de gabarits + `.blatt` JosanWahl compris) | 126 |
| `data-geste` du périmètre | 0 |
| Recettes d'écran du domaine | 8 |
| … toutes ancres nommées présentes à 40211a70b | 8 |
| … sans aucune ancre nommée (sélecteurs CSS / texte seuls) | 7 |
| Lectures Drehbuch du domaine (écran ou ancre) | 722 (54 ancres distinctes) |
| … visant une ancre du domaine | 164 |
| … sur un écran du domaine, ancre hors périmètre ou absente | 558 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 27 (539 citations) |

Par fichier : `StatistikBereich.jsx` 7, `KundenAuswertung.jsx` 1, `WirtschaftCockpit.jsx` 12, `Wirtschaft.jsx` 79, `App.jsx` 3.

Écrans à **zéro ancre nommée** à 40211a70b : `statzuord` (KostenInventar + ZuordnungTab), `statkosten` (KostenTab), et dans `rentab` les blocs RechnungZeitraumVorschlag, DatevEinstellungen, KraftstoffModusPastille, NachtragErloesStreifen, le tableau Rentabilität lui-même (seuls les boutons Herkunft et trois hints portent un nom). FinanzenView n'a que 3 `data-testid`. Toute recette sur ces zones vise du CSS ou du texte : la refonte doit garder classes et libellés (`.sec-t`, `.st-form`, `.zr-cell`, `.uk-fakten`, `.frage-box`, `tr[data-baustelle]`, textes « EIGENE KOSTEN ERFASSEN », « LEISTUNGSZEITRAUM (VORSCHLAG) », « Regeln ändern », « Entscheidung vorschlagen »…).

## Périmètre

- src/modules/statistik/** (hors __tests__) — composants : StatistikBereich.jsx, Wirtschaft.jsx, WirtschaftCockpit.jsx, KundenAuswertung.jsx, KostenInventar.jsx (0 ancre), DatevEinstellungen.jsx (0 ancre) ; les .js (logic, sammler, firmenkosten, wirtschaft, befunde, entscheidungen, repository…) ne rendent rien
- src/modules/rechnung*, src/modules/wirtschaft*, src/modules/kosten* : n'existent pas à 40211a70b (git ls-tree)
- src/legacy/App.jsx 3450 : groupe de menu STATISTIK (rentab « Rentabilität je Baustelle », statzuord « Kosten-Zuordnung », statkosten « Kostenmodell », defizit « Wirtschaft ») — entrées rendues par la coque (menue-eintrag-${id}, relevé COQUE)
- src/legacy/App.jsx 3445 : groupe STEUERUNG › finanzen « Kosten & Erlöse »
- src/legacy/App.jsx 5894 : view==="finanzen" → <FinanzenView>
- src/legacy/App.jsx 5912-5915 : ["statzuord","rentab","statkosten","defizit"].includes(view) → <StatistikBereich> (lazy, App.jsx:682)
- src/legacy/App.jsx 16937-17636 : LineChart, StackBars, BstManuell (Rechnungs-Register manuel), FinanzenView (onglets baustellen / blick / zeit / renta / bericht / daten)

Montage :

- StatistikBereich.jsx:2070 st.laedt → squelette (aucune ancre)
- StatistikBereich.jsx:2088 view statzuord → <KostenInventar> + <ZuordnungTab> (0 ancre nommée : recettes en CSS)
- StatistikBereich.jsx:2113 view rentab → <WirtschaftCockpit> (+ <BaustellenDetail> quand offenRow) + <RentabilitaetTab> (+ <RechnungZeitraumVorschlag>, <DatevEinstellungen>, <KraftstoffModusPastille>, <NachtragErloesStreifen>, <KundenAuswertung>)
- StatistikBereich.jsx:2117 view statkosten → <KostenTab> (0 ancre nommée)
- StatistikBereich.jsx:2125 view defizit → <div data-anker="statistik.wirtschaft"> <Wirtschaft> + <ErloesSchirm> (module ln, relevé LN)
- StatistikBereich.jsx:2129 tout autre view → <RentabilitaetTab>
- DefizitTab (StatistikBereich.jsx:1871) : plus monté depuis le 27.10.2026, 0 ancre

Hors périmètre (volontairement) :

- Verwaltung › Kosten (view kosten, VerwaltungBereich) : relevé PERSONAL
- Fuhrpark › Kfz-Kosten (fzkosten) : relevé FUHRPARK
- ErloesSchirm / RechnungAbgleich / rechnungRepository (module ln) : relevé LN
- Zahlen-Cockpit (gfcockpit, koordination/GfCockpit.jsx), Entscheidungen, Berichte : relevé KOORDINATION
- Cockpit (view cockpit, App.jsx:6223) et Monat & Statistik (view monat, App.jsx:12527) : groupe STEUERUNG hors liste du domaine, non relevés ici
- fahrgemeinschaft › statistik (FgStatistik) : relevé FUHRPARK ; erfahrung.statistik* (ErfahrungAbschnitt) : hors domaine

## Ancres par écran

### rentab › Rentabilität je Baustelle (6)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `statistik.rentabilitaet.herkunft-${sp}` *(dyn.)* → `statistik.rentabilitaet.herkunft-kraftstoff`, `statistik.rentabilitaet.herkunft-unterkunft`, `statistik.rentabilitaet.herkunft-sonstige` | StatistikBereich.jsx:982 | &lt;button> {wert} {auf?"▾":"▸"} | view==="rentab" (StatistikBereich.jsx:2113-2115 ; Rückfall :2129) · !(!(r.herkunft\|\|[]).some(h=>h.spalte===sp)) (sonst früher return) | type, aria-expanded |
| `renta-ohne-lohn` *(testid)* | StatistikBereich.jsx:1319 | &lt;div> ⚠ &lt;b>{tt("Ohne Lohnkosten — die Marge ist unvollständig.")}&lt;/b>{" "} {tt("Die Lohnd… | view==="rentab" (StatistikBereich.jsx:2113-2115 ; Rückfall :2129) · lohnUnbekannt&&!!res.zeilen.length | role |
| `renta-kleine-gruppe-hinweis` *(testid)* | StatistikBereich.jsx:1322 | &lt;div> ⚠ {tt(KLEINE_GRUPPE_HINWEIS)} — {tt("die Lohnsumme der mit ⚠ markierten Baustellen … | view==="rentab" (StatistikBereich.jsx:2113-2115 ; Rückfall :2129) · !lohnUnbekannt&&res.zeilen.some(r=>r.kleineGruppe) | role |
| `renta-aus-agregat` *(testid)* | StatistikBereich.jsx:1328 | &lt;div> ℹ {tt("Lohnkosten aus der hinterlegten Summe je Baustelle")} {} {agregatTs?" ("+ber… | view==="rentab" (StatistikBereich.jsx:2113-2115 ; Rückfall :2129) · ausAgregat&&!!res.zeilen.length |  |
| `renta-kleine-gruppe` *(testid)* | StatistikBereich.jsx:1371 | &lt;span> ⚠ | view==="rentab" (StatistikBereich.jsx:2113-2115 ; Rückfall :2129) · !!res.zeilen.length · je Element von res.zeilen · !lohnUnbekannt&&r.kleineGruppe |  |
| `statistik.rentabilitaet.herkunft` | StatistikBereich.jsx:1414 | &lt;div> &lt;b>{herkunftZeile.baustelle} · {tt(herkunftAuf.endsWith("\|unterkunft")?"Unterkunft"… | view==="rentab" (StatistikBereich.jsx:2113-2115 ; Rückfall :2129) · herkunftZeile |  |

### defizit (1)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `statistik.wirtschaft` | StatistikBereich.jsx:2125 | &lt;div> &lt;Wirtschaft ctx={ctx}/>&lt;ErloesSchirm data={data}rechnreg={rechnreg}fin={fin}drole={… | view==="defizit" (StatistikBereich.jsx:2125) |  |

### rentab › Rentabilität je Kunde (1)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `renta-je-kunde` *(testid)* | KundenAuswertung.jsx:28 | &lt;div> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("👥")}&lt;/span> &lt;span classN… | view==="rentab" · [Montage] RentabilitaetTab StatistikBereich.jsx:1427 · !(!zeilen.length) (sonst früher return) |  |

### rentab › Wirtschafts-Cockpit (3)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `statistiker-alarme` | WirtschaftCockpit.jsx:363 | &lt;div> &lt;span className={"wchip "+(a.prio==="wichtig"?"red":"amber")}> {a.baustelle\|\|tt("ge… | view==="rentab" (StatistikBereich.jsx:2114) · alarme.length>0\|\|doppel.length>0 · je Element von alarme | data-id |
| `statistiker-wirtschaftsregeln-aendern` | WirtschaftCockpit.jsx:462 | &lt;button> ✏ {tt("Regeln ändern")} | view==="rentab" (StatistikBereich.jsx:2114) · !regelForm · darfRegeln |  |
| `statistiker-wirtschaftsregeln-reset` | WirtschaftCockpit.jsx:463 | &lt;button> ↺ {tt("Auf Standard zurücksetzen")} | view==="rentab" (StatistikBereich.jsx:2114) · !regelForm · darfRegeln |  |

### rentab › Wirtschafts-Cockpit › Baustelle (9)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `wirtschaft-cockpit.erloes-stufen` | WirtschaftCockpit.jsx:717 | &lt;div> &lt;span>✅ {tt("Erlöse eingegangen")}: &lt;b>{betragWort(stufen.eingegangen)}&lt;/b>&lt;/span> … | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) |  |
| `statistiker-entscheidung-vorschlagen` | WirtschaftCockpit.jsx:756 | &lt;button> + {tt("Entscheidung vorschlagen")} | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) · darfVorschlagen |  |
| `entscheidung.${e.id}` *(dyn.)* | WirtschaftCockpit.jsx:763 | &lt;div> &lt;div className="uk-kopf"> &lt;b className="uk-name">{e.massnahme}&lt;/b> &lt;span className=… | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) · je Element von meine |  |
| `entscheidung.status-weiter` | WirtschaftCockpit.jsx:801 | &lt;button> → {tt(nextStatus(e.status))} | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) · je Element von meine · darfEntscheiden\|\|darfVorschlagen · darfEntscheiden · ["In Prüfung","Entschieden","In Umsetzung","Umgesetzt"].includes(nextStatus(e.status)) | data-id, data-wert |
| `entscheidung.wirkung` | WirtschaftCockpit.jsx:805 | &lt;button> 📏 {tt("Wirkung erfassen")} | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) · je Element von meine · darfEntscheiden\|\|darfVorschlagen · darfEntscheiden · !["Abgelehnt","Wirkung bestätigt","Ohne Wirkung"].includes(e.status) · ["In Umsetzung","Umgesetzt"].includes(e.status) | data-id |
| `entscheidung.ablehnen` | WirtschaftCockpit.jsx:806 | &lt;button> ✗ {tt("Ablehnen (mit Grund)")} | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) · je Element von meine · darfEntscheiden\|\|darfVorschlagen · darfEntscheiden · !["Abgelehnt","Wirkung bestätigt","Ohne Wirkung"].includes(e.status) | data-id, data-wert |
| `entscheidung.ablehnung-aufheben` | WirtschaftCockpit.jsx:809 | &lt;button> ↩ {tt("Ablehnung aufheben (mit Grund)")} | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) · je Element von meine · darfEntscheiden\|\|darfVorschlagen · darfEntscheiden · e.status==="Abgelehnt" | data-id, data-wert |
| `entscheidung.wirkung-korrigieren` | WirtschaftCockpit.jsx:812 | &lt;button> ✏ {tt("Messung korrigieren")} | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) · je Element von meine · darfEntscheiden\|\|darfVorschlagen · darfEntscheiden · ["Wirkung bestätigt","Ohne Wirkung"].includes(e.status) | data-id |
| `statistiker-simulation` | WirtschaftCockpit.jsx:891 | &lt;section> &lt;div className="sec-h">&lt;span className="sec-n">{secIkone("🧪")}&lt;/span> &lt;span cl… | view==="rentab" · offenRow && pilot.rows enthält offenRow (WirtschaftCockpit.jsx:437-440) |  |

### defizit › Wirtschaft › Erlöse in drei Stufen (8)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `${anker}` *(dyn.)* → `wirtschaft.erloes.fakturiert.beleg-betrag`, `wirtschaft.erloes.eingegangen.beleg-betrag`, `wirtschaft.erloes.erbracht.beleg-betrag`, `wirtschaft.erloes.forderung.beleg-betrag`, `wirtschaft.erloes.nicht-zugeordnet.beleg-betrag` | Wirtschaft.jsx:70 | &lt;span> {tt(betragWort(p))} | view==="defizit" · zeile · [Montage] StufenKarte offen, je Beleg (Wirtschaft.jsx:117) |  |
| `${anker}` *(dyn.)* → `wirtschaft.erloes.fakturiert`, `wirtschaft.erloes.eingegangen`, `wirtschaft.erloes.erbracht`, `wirtschaft.erloes.forderung`, `wirtschaft.erloes.nicht-zugeordnet` | Wirtschaft.jsx:84 | &lt;div> &lt;div className="wis-stufe-kopf"> &lt;span className="wis-stufe-titel">{tt(summe.titel\|… | view==="defizit" · zeile (Wirtschaft.jsx:347) · [Montage] je &lt;StufenKarte> Wirtschaft.jsx:411-417 |  |
| `${anker}.schaetzung` *(dyn.)* → `wirtschaft.erloes.fakturiert.schaetzung`, `wirtschaft.erloes.eingegangen.schaetzung`, `wirtschaft.erloes.erbracht.schaetzung`, `wirtschaft.erloes.forderung.schaetzung`, `wirtschaft.erloes.nicht-zugeordnet.schaetzung` | Wirtschaft.jsx:93 | &lt;div> {tt("Geschätzt")}: {euro(summe.schaetzung)} — {tt("kein fester Erlös")} | view==="defizit" · zeile (Wirtschaft.jsx:347) · [Montage] je &lt;StufenKarte> Wirtschaft.jsx:411-417 · !summe.fest&&summe.schaetzung>0 |  |
| `${anker}.vorbehalt` *(dyn.)* → `wirtschaft.erloes.fakturiert.vorbehalt`, `wirtschaft.erloes.eingegangen.vorbehalt`, `wirtschaft.erloes.erbracht.vorbehalt`, `wirtschaft.erloes.forderung.vorbehalt`, `wirtschaft.erloes.nicht-zugeordnet.vorbehalt` | Wirtschaft.jsx:97 | &lt;div> {tt(summe.vorbehalt)} | view==="defizit" · zeile (Wirtschaft.jsx:347) · [Montage] je &lt;StufenKarte> Wirtschaft.jsx:411-417 · summe.vorbehalt | role |
| `${anker}.herkunft-schalter` *(dyn.)* → `wirtschaft.erloes.fakturiert.herkunft-schalter`, `wirtschaft.erloes.eingegangen.herkunft-schalter`, `wirtschaft.erloes.erbracht.herkunft-schalter`, `wirtschaft.erloes.forderung.herkunft-schalter`, `wirtschaft.erloes.nicht-zugeordnet.herkunft-schalter` | Wirtschaft.jsx:101 | &lt;button> {offen?"▾":"▸"} {teile.length} {tt("Belege")} | view==="defizit" · zeile (Wirtschaft.jsx:347) · [Montage] je &lt;StufenKarte> Wirtschaft.jsx:411-417 | type, aria-expanded |
| `${anker}.herkunft` *(dyn.)* → `wirtschaft.erloes.fakturiert.herkunft`, `wirtschaft.erloes.eingegangen.herkunft`, `wirtschaft.erloes.erbracht.herkunft`, `wirtschaft.erloes.forderung.herkunft`, `wirtschaft.erloes.nicht-zugeordnet.herkunft` | Wirtschaft.jsx:107 | &lt;ul> &lt;li className="wis-formel">{tt("Formel")}: {tt(summe.formel\|\|"")}&lt;/li> {teile.length… | view==="defizit" · zeile (Wirtschaft.jsx:347) · [Montage] je &lt;StufenKarte> Wirtschaft.jsx:411-417 · offen |  |
| `${anker}.beleg` *(dyn.)* → `wirtschaft.erloes.fakturiert.beleg`, `wirtschaft.erloes.eingegangen.beleg`, `wirtschaft.erloes.erbracht.beleg`, `wirtschaft.erloes.forderung.beleg`, `wirtschaft.erloes.nicht-zugeordnet.beleg` | Wirtschaft.jsx:113 | &lt;li> &lt;span className="wis-beleg-art">{tt(t.art\|\|"Beleg")}&lt;/span> &lt;span className="wis-bel… | view==="defizit" · zeile (Wirtschaft.jsx:347) · [Montage] je &lt;StufenKarte> Wirtschaft.jsx:411-417 · offen · je Element von teile | data-beleg-art, data-beleg-id |
| `${anker}.beleg-betrag` *(dyn.)* *(prop)* | Wirtschaft.jsx:117 | &lt;Betrag> | view==="defizit" · zeile (Wirtschaft.jsx:347) · [Montage] je &lt;StufenKarte> Wirtschaft.jsx:411-417 · offen · je Element von teile |  |

### defizit › Wirtschaft (71)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `wirtschaft.ungelesen` | Wirtschaft.jsx:130 | &lt;div> {tt("nicht gemessen")} | view==="defizit" (StatistikBereich.jsx:2125-2126) · !ctx\|\|!ctx.rentab\|\|!ctx.rentab.res\|\|!ctx.rentab.geld |  |
| `wirtschaft.schirm` | Wirtschaft.jsx:348 | &lt;div> &lt;section className="sec">&lt;div className="sec-b"> &lt;div className="empty"data-anker="… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · !zeile |  |
| `wirtschaft.leer` | Wirtschaft.jsx:350 | &lt;div> &lt;span className="empty-ic"aria-hidden="true">🔎&lt;/span> {tt("Keine Baustellen mit Ak… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · !zeile |  |
| `wirtschaft.schirm` | Wirtschaft.jsx:359 | &lt;div> {} &lt;div className="wis-kopf"data-anker="wirtschaft.kopf"> &lt;div className="wis-kopf-… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.kopf` | Wirtschaft.jsx:362 | &lt;div> &lt;div className="wis-kopf-zeile"> &lt;h2 className="wis-titel">{tt("Wirtschaft")}&lt;/h2> … | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.baustelle-wahl` (+ `wirtschaft.baustelle-wahl.blatt`) | Wirtschaft.jsx:371 | &lt;JosanWahl> {zeilen.map(z=>&lt;option key={z.baustelle}value={z.baustelle}>{z.baustelle}&lt;/op… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.vollstaendigkeit` | Wirtschaft.jsx:380 | &lt;div> &lt;span className="wis-voll-zahl">{prozent(voll.prozent)}&lt;/span> &lt;span className="wis… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.luecken` | Wirtschaft.jsx:387 | &lt;ul> {voll.luecken.map((l,i)=>&lt;li key={l.art+i}className={l.sperrt?"wis-sperrt":""}data-a… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · voll.luecken.length>0 |  |
| `wirtschaft.luecke` | Wirtschaft.jsx:390 | &lt;li> {l.sperrt?"⛔":"•"} {tt(l.text)} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · voll.luecken.length>0 · je Element von voll.luecken | data-luecke-art |
| `wirtschaft.urteil` | Wirtschaft.jsx:399 | &lt;div> &lt;b>{tt(urteil.wort)}&lt;/b> &lt;span>{tt(urteil.satz)}&lt;/span> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) | role, data-urteil |
| `wirtschaft.erloes` | Wirtschaft.jsx:406 | &lt;h3> {tt("Erlöse in drei Stufen")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.erloes.fakturiert` *(prop)* | Wirtschaft.jsx:411 | &lt;StufenKarte> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.erloes.eingegangen` *(prop)* | Wirtschaft.jsx:412 | &lt;StufenKarte> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.erloes.erbracht` *(prop)* | Wirtschaft.jsx:413 | &lt;StufenKarte> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.erloes.forderung` *(prop)* | Wirtschaft.jsx:414 | &lt;StufenKarte> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.erloes.nicht-zugeordnet` *(prop)* | Wirtschaft.jsx:417 | &lt;StufenKarte> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · stufen.nichtZugeordnet&&stufen.nichtZugeordnet.teile.length>0 |  |
| `wirtschaft.kosten` | Wirtschaft.jsx:419 | &lt;div> &lt;span>{tt("Kosten")}&lt;/span>&lt;b>{euro(zeile.kosten)}&lt;/b> &lt;span>{tt("Ergebnis")}&lt;/span… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.beitraege` | Wirtschaft.jsx:430 | &lt;h3> {tt("Wer trägt die Lücke")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.beitraege.doppelt` | Wirtschaft.jsx:432 | &lt;p> {euro(beitraege.doppeltVermieden)} {tt("wurden NICHT zweimal gezählt — derselbe Euro … | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · beitraege.doppeltVermieden>0 |  |
| `wirtschaft.beitrag` | Wirtschaft.jsx:440 | &lt;li> &lt;span className={"wis-art wis-art-"+b.art}> {tt(b.art==="bestaetigt"?"Bestätigte Urs… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · je Element von beitraege.rang | data-beitrag-art |
| `wirtschaft.beitrag.vorschlagen` | Wirtschaft.jsx:450 | &lt;button> {tt("Als Befund")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · je Element von beitraege.rang | type |
| `wirtschaft.beitraege.ungedeckt` | Wirtschaft.jsx:458 | &lt;div> {euro(beitraege.ungedeckt)} {tt("der Lücke sind durch nichts erklärt.")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · beitraege.ungedeckt!=null&&beitraege.ungedeckt>0 |  |
| `wirtschaft.vergleich` | Wirtschaft.jsx:465 | &lt;h3> {tt("Vergleichbare Referenz")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.vergleich.nenner` | Wirtschaft.jsx:466 | &lt;div> {VERGLEICH_NENNER.map(n=>&lt;button key={n}type="button"className={"chip-pick wis-chip… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.vergleich.nenner-wahl` | Wirtschaft.jsx:471 | &lt;button> {tt(NENNER_WORT[n])} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · je Element von VERGLEICH_NENNER | type, aria-pressed, data-nenner |
| `wirtschaft.vergleich.kein` | Wirtschaft.jsx:477 | &lt;div> {tt(vergleich.grund)} — {tt("ohne belastbare Basis wird hier nichts verglichen.")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !vergleich.vergleichbar |  |
| `wirtschaft.vergleich.ergebnis` | Wirtschaft.jsx:480 | &lt;div> &lt;div>&lt;span>{tt("Diese Baustelle")}&lt;/span>&lt;b>{euro(vergleich.eigen)}&lt;/b>&lt;/div> &lt;div>… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(!vergleich.vergleichbar) |  |
| `wirtschaft.reihen` | Wirtschaft.jsx:494 | &lt;h3> {tt("Verlauf")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.reihen.achse` | Wirtschaft.jsx:495 | &lt;div> {REIHEN_ACHSEN.map(a=>&lt;button key={a}type="button"className={"chip-pick wis-chip"+(… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.reihen.achse-wahl` | Wirtschaft.jsx:500 | &lt;button> {tt(a==="kw"?"nach KW":"nach Monat")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · je Element von REIHEN_ACHSEN | type, aria-pressed, data-achse |
| `wirtschaft.reihen.tabelle` | Wirtschaft.jsx:508 | &lt;table> &lt;thead>&lt;tr> &lt;th>{tt(achse==="kw"?"KW":"Monat")}&lt;/th> &lt;th className="num">{tt("Erl… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(serie.punkte.length===0) |  |
| `wirtschaft.reihen.punkt` | Wirtschaft.jsx:517 | &lt;tr> &lt;td>{/^\d{4}-\d{2}$/.test(p.key)?`${p.key.slice(5)}.${p.key.slice(0,4)}`:p.key}&lt;/td>… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(serie.punkte.length===0) · je Element von serie.punkte | data-punkt |
| `wirtschaft.reihen.ohne-tagesbezug` | Wirtschaft.jsx:525 | &lt;tr> &lt;td>{tt("ohne Tagesbezug")}&lt;/td> &lt;td className="num">{euro(serie.ohneDatumSumme.fakt… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(serie.punkte.length===0) · serie.ohneDatum>0&&serie.ohneDatumSumme |  |
| `wirtschaft.reihen.ohne-datum` | Wirtschaft.jsx:535 | &lt;div> {serie.ohneDatum} {tt("Bewegungen ohne Datum — sie stehen in keiner Periode.")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · serie.ohneDatum>0 |  |
| `wirtschaft.budget` | Wirtschaft.jsx:539 | &lt;h3> {tt("Budget des Projekts")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.budget.kein` | Wirtschaft.jsx:541 | &lt;div> {tt(budget?budget.grund:"Kein Projekt für diese Baustelle")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !budget\|\|budget.zustand!=="gemessen" |  |
| `wirtschaft.budget.ergebnis` | Wirtschaft.jsx:544 | &lt;div> &lt;div>&lt;span>{tt("Budget")}&lt;/span>&lt;b>{euro(budget.budget)}&lt;/b>&lt;/div> &lt;div>&lt;span>{tt("… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(!budget\|\|budget.zustand!=="gemessen") |  |
| `wirtschaft.simulator` | Wirtschaft.jsx:557 | &lt;h3> {tt("Szenario")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.hinweis` | Wirtschaft.jsx:558 | &lt;p> {tt("Szenario — es wird nichts gebucht: kein Lohn, keine Rechnung, keine Kostenpositi… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.hotel` | Wirtschaft.jsx:562 | &lt;fieldset> &lt;legend>{tt("Hotelnächte statt Fahrten")}&lt;/legend> &lt;label className="field">&lt;s… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.naechte` | Wirtschaft.jsx:566 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.preis-nacht` | Wirtschaft.jsx:569 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.fahrten` | Wirtschaft.jsx:572 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.kosten-fahrt` | Wirtschaft.jsx:575 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.satz` | Wirtschaft.jsx:577 | &lt;fieldset> &lt;legend>{tt("Stundensatz ändert sich")}&lt;/legend> &lt;label className="field">&lt;spa… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.stunden` | Wirtschaft.jsx:581 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.satz-alt` | Wirtschaft.jsx:584 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.satz-neu` | Wirtschaft.jsx:587 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.rechnung` | Wirtschaft.jsx:589 | &lt;fieldset> &lt;legend>{tt("Fehlende Rechnung kommt")}&lt;/legend> &lt;label className="field">&lt;spa… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.re-betrag` | Wirtschaft.jsx:593 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.simulator.rechnen` | Wirtschaft.jsx:597 | &lt;button> {tt("Szenario rechnen")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) | type |
| `wirtschaft.simulator.ergebnis` | Wirtschaft.jsx:599 | &lt;div> &lt;div>&lt;span>{tt("Vorher")}&lt;/span>&lt;b>{euro(szErgebnis.vorher.ergebnis)}&lt;/b>&lt;/div> &lt;di… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · szErgebnis | role |
| `wirtschaft.simulator.schritt` | Wirtschaft.jsx:604 | &lt;li> {tt(s.label)} — &lt;span className="wis-formel">{s.formel}&lt;/span> → {euro(s.ergebnis)} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · szErgebnis · je Element von szErgebnis.schritte |  |
| `wirtschaft.simulator.abgelehnt` | Wirtschaft.jsx:609 | &lt;li> {tt(s.art\|\|"Szenario")}: {tt(s.grund)} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · szErgebnis · je Element von szErgebnis.abgelehnt |  |
| `wirtschaft.befunde` | Wirtschaft.jsx:619 | &lt;h3> {tt("Befunde und Aufgaben")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.befund.form` | Wirtschaft.jsx:621 | &lt;div> &lt;label className="field">&lt;span>{tt("Titel")}&lt;/span> &lt;GeduldigesFeld value={form.tit… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.befund.titel` | Wirtschaft.jsx:625 | &lt;GeduldigesFeld> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) | ankerName |
| `wirtschaft.befund.besitzer` (+ `wirtschaft.befund.besitzer.blatt`) | Wirtschaft.jsx:629 | &lt;JosanWahl> {BESITZER.map(r=>&lt;option key={r}value={r}>{tt(r)}&lt;/option>)} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.befund.frist` | Wirtschaft.jsx:633 | &lt;DatumFeld> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.befund.nachweis` | Wirtschaft.jsx:638 | &lt;GeduldigesFeld> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) | ankerName |
| `wirtschaft.befund.ursache` | Wirtschaft.jsx:639 | &lt;div> &lt;span className={"wis-art wis-art-"+formKandidat.ursacheArt}> {tt(formKandidat.ursa… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.aktionen` | Wirtschaft.jsx:649 | &lt;div> &lt;button type="button"className="btn wis-knopf"onClick={anlegen}disabled={!!formFehl… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) |  |
| `wirtschaft.befund.anlegen` | Wirtschaft.jsx:651 | &lt;button> {tt("Befund anlegen")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) | type, disabled |
| `wirtschaft.befunde.leer` | Wirtschaft.jsx:658 | &lt;div> {tt("Noch kein Befund auf dieser Baustelle.")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · befunde.length===0 |  |
| `wirtschaft.befunde.liste` | Wirtschaft.jsx:660 | &lt;ul> {befunde.map(b=>&lt;li key={b.id}className={"wis-befund wis-b-"+b.status}data-anker="wi… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(befunde.length===0) |  |
| `wirtschaft.befund` | Wirtschaft.jsx:663 | &lt;li> &lt;div className="wis-befund-kopf"> &lt;span className={"wis-art wis-art-"+b.ursacheArt}>… | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(befunde.length===0) · je Element von befunde | data-befund-status |
| `wirtschaft.befund.wirkung` | Wirtschaft.jsx:678 | &lt;div> {tt(b.wirkung.satz)} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(befunde.length===0) · je Element von befunde · b.wirkung |  |
| `wirtschaft.befund.aufgabe` | Wirtschaft.jsx:686 | &lt;button> {tt("Aufgabe anlegen")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(befunde.length===0) · je Element von befunde · !b.aufgabeId&&b.status!=="zurueckgenommen" | type |
| `wirtschaft.befund.aufgabe-id` | Wirtschaft.jsx:690 | &lt;span> {tt("Aufgabe")} {b.aufgabeId} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(befunde.length===0) · je Element von befunde · b.aufgabeId |  |
| `wirtschaft.befund.nachher` | Wirtschaft.jsx:696 | &lt;input> | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(befunde.length===0) · je Element von befunde · b.status!=="abgeschlossen"&&b.status!=="zurueckgenommen" |  |
| `wirtschaft.befund.abschliessen` | Wirtschaft.jsx:715 | &lt;button> {tt("Abschließen")} | view==="defizit" · ctx.rentab.res && ctx.rentab.geld (Wirtschaft.jsx:130) · zeile (Wirtschaft.jsx:347, sonst wirtschaft.leer) · !(befunde.length===0) · je Element von befunde · b.status!=="abgeschlossen"&&b.status!=="zurueckgenommen" | type, disabled |

### finanzen › baustellen (1)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `bst-renta-statistik` *(testid)* | App.jsx:17429 | &lt;button> {tt("Kosten & Gewinn")} {" → "}{tt("Statistik")} | tab==="baustellen" · je Element von rowsB · zurStatistik |  |

### finanzen › renta (1)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `finanzen-rentabilitaet-in-der-statistik` *(testid)* | App.jsx:17545 | &lt;div> &lt;span style={{flex:1}}>{tt("Gewinn und Marge je Baustelle, Kunde und Zeitraum rechn… | tab==="renta" |  |

### finanzen › daten (1)

| Ancre | Fichier:ligne | Élément | Condition | Attributs |
|---|---|---|---|---|
| `finanzen-ausgaben-nur-lesen` *(testid)* | App.jsx:17605 | &lt;div> {tt("Nur noch lesen — neue Ausgaben werden dort erfasst, wo sie entstehen; die Stat… | tab==="daten" |  |

Les conditions omettent le montage commun (App.jsx:5912 / 5894 et `!st.laedt`), présent dans le JSON.

## Recettes d'écran du domaine

| Recette | Écran | Ancres nommées | Pas CSS seuls | Rejouable (ancres) |
|---|---|---|---|---|
| tor-befundRepository-befundAnlegen | defizit | `wirtschaft.baustelle-wahl` ✓, `wirtschaft.beitrag.vorschlagen` ✓, `wirtschaft.befund.besitzer` ✓, `wirtschaft.befund.frist` ✓, `wirtschaft.befund.nachweis` ✓, `wirtschaft.befund.anlegen` ✓ | 0 | oui |
| tor-entscheidungRepository-vorschlagen | rentab | — | 12 | oui |
| tor-lohnkostenRepository-hinterlegen | rentab | — | 0 | oui |
| tor-statistikRepository-eigeneKostenSpeichern | statkosten | — | 7 | oui |
| tor-statistikRepository-rechnungZeitraumSetzen | rentab | — | 4 | oui |
| tor-statistikRepository-rechnungZeitraumZuruecksetzen | rentab | — | 3 | oui |
| tor-wirtschaftRegelnRepository-setzen | rentab | — | 4 | oui |
| tor-wirtschaftRegelnRepository-zuruecksetzen | rentab | — | 3 | oui |

## Lectures Drehbuch

Total 722 ; par écran : rentab 273, finanzen 125, statzuord 114, statkosten 78, defizit (Wirtschaft) 59, defizit 56, defizit › wirtschaft 10, wirtschaft 3, statzuord (Kosten-Zuordnung) 3, monat 1.

| Ancre | Lectures | Présente | Du domaine |
|---|---|---|---|
| `statistiker-vorschlag-entscheiden` | 91 | non | non |
| `statistiker-pilotage` | 88 | non | non |
| `statistiker-rentab-analysieren` | 80 | non | non |
| `wirtschaft.kosten` | 47 | oui | oui |
| `chefin-rentab-defizit` | 43 | non | non |
| `statistik.wirtschaft` | 34 | oui | oui |
| `statistiker-remontees` | 28 | non | non |
| `statzuord` | 28 | non | non |
| `pm-rentabilitaet` | 26 | non | non |
| `rentab` | 18 | non | non |
| `statistiker-leistungszeitraum` | 15 | non | non |
| `erloes-schirm` | 13 | oui | non |
| `statistiker-kostenmodell-aendern` | 12 | non | non |
| `statistiker-entscheidung-vorschlagen` | 11 | oui | oui |
| `statistiker-finanzen-rechnung` | 10 | non | non |
| `statistiker-entscheidung-korrigieren` | 9 | non | non |
| `statistiker-defizit` | 9 | non | non |
| `hoch474-rentab` | 9 | non | non |
| `statistiker-eigene-kosten-erfassen` | 8 | non | non |
| `statistiker-wirtschaftsregeln-reset` | 8 | oui | oui |
| `statistiker-eigene-kosten-wiederherstellen` | 8 | non | non |
| `entscheidung.status-weiter` | 8 | oui | oui |
| `statistiker-kostenmodell-standard` | 8 | non | non |
| `statistiker-wirtschaftsregeln-aendern` | 7 | oui | oui |
| `statistiker-eigene-kosten-loeschen` | 7 | non | non |
| `wirtschaft.befund.abschliessen` | 7 | oui | oui |
| `wirtschaft.befund.anlegen` | 7 | oui | oui |
| `statistiker-masse-ablehnen` | 7 | non | non |
| `statistiker-alle-zuruecksetzen` | 7 | non | non |
| `statistiker-leistungszeitraum-reset` | 6 | non | non |
| `wirtschaft.befund.aufgabe` | 6 | oui | oui |
| `wirtschaft.erloes` | 6 | oui | oui |
| `statistiker-periode` | 5 | non | non |
| `statkosten` | 5 | non | non |
| `finanzen` | 4 | non | non |
| `wirtschaft.budget` | 4 | oui | oui |
| `statistiker-simulation` | 3 | oui | oui |
| `hoch474-statzuord` | 3 | non | non |
| `hoch474-defizit` | 3 | non | non |
| `wirtschaft.erloes.fakturiert` | 3 | oui | oui |
| `wirtschaft.urteil` | 3 | oui | oui |
| `statistiker-alarme` | 2 | oui | oui |
| `statistiker-rentab-export` | 2 | non | non |
| `wirtschaft.vollstaendigkeit` | 2 | oui | oui |
| `schale-glocke-panel` | 2 | oui | non |
| `wirtschaft.befunde.liste` | 2 | oui | oui |
| `tutorial.leiste` | 1 | oui | non |
| `tutorial.halo` | 1 | oui | non |
| `tutorial.stand` | 1 | oui | non |
| `tutorial.ende` | 1 | oui | non |
| `wirtschaft.simulator.ergebnis` | 1 | oui | oui |
| `wirtschaft.befunde` | 1 | oui | oui |
| `wirtschaft.luecken` | 1 | oui | oui |
| `wirtschaft.befund` | 1 | oui | oui |

À noter : `statistik.wirtschaft` (13) et `wirtschaft.*` (12) sont lus par le Drehbuch sous l'écran `rentab`, alors qu'ils ne sont rendus qu'en `defizit` — écart de nom d'écran préexistant, pas une absence d'ancre.

## Ancres citées mais absentes à 40211a70b (`fehlend`)

| Ancre | Citations | Écrans |
|---|---|---|
| `statistiker-vorschlag-entscheiden` | 91 (drehbuch 91) | statzuord 70, statkosten 18, statzuord (Kosten-Zuordnung) 3 |
| `statistiker-pilotage` | 88 (drehbuch 88) | finanzen 85, rentab 3 |
| `statistiker-rentab-analysieren` | 80 (drehbuch 80) | rentab 80 |
| `chefin-rentab-defizit` | 43 (drehbuch 43) | rentab 42, defizit 1 |
| `statistiker-remontees` | 28 (drehbuch 28) | statkosten 26, statzuord 2 |
| `statzuord` | 28 (drehbuch 28) | statzuord 7, finanzen 21 |
| `pm-rentabilitaet` | 26 (drehbuch 26) | rentab 26 |
| `rentab` | 18 (drehbuch 18) | rentab 18 |
| `statistiker-leistungszeitraum` | 15 (drehbuch 15) | rentab 13, finanzen 2 |
| `statistiker-kostenmodell-aendern` | 12 (drehbuch 12) | statkosten 4, statzuord 8 |
| `statistiker-finanzen-rechnung` | 10 (drehbuch 10) | finanzen 10 |
| `statistiker-entscheidung-korrigieren` | 9 (drehbuch 9) | rentab 8, defizit 1 |
| `statistiker-defizit` | 9 (drehbuch 9) | defizit 9 |
| `hoch474-rentab` | 9 (drehbuch 9) | rentab 9 |
| `statistiker-eigene-kosten-erfassen` | 8 (drehbuch 8) | statkosten 8 |
| `statistiker-eigene-kosten-wiederherstellen` | 8 (drehbuch 8) | statkosten 8 |
| `statistiker-kostenmodell-standard` | 8 (drehbuch 8) | statzuord 7, statkosten 1 |
| `statistiker-eigene-kosten-loeschen` | 7 (drehbuch 7) | statkosten 7 |
| `statistiker-masse-ablehnen` | 7 (drehbuch 7) | statzuord 7 |
| `statistiker-alle-zuruecksetzen` | 7 (drehbuch 7) | statzuord 7 |
| `statistiker-leistungszeitraum-reset` | 6 (drehbuch 6) | rentab 6 |
| `statistiker-periode` | 5 (drehbuch 5) | rentab 4, statkosten 1 |
| `statkosten` | 5 (drehbuch 5) | statkosten 5 |
| `finanzen` | 4 (drehbuch 4) | finanzen 4 |
| `hoch474-statzuord` | 3 (drehbuch 3) | statzuord 3 |
| `hoch474-defizit` | 3 (drehbuch 3) | defizit 3 |
| `statistiker-rentab-export` | 2 (drehbuch 2) | rentab 2 |

Aucune recette du domaine ne cite d'ancre absente : les 27 manquants viennent tous du Drehbuch (vocabulaire des fiches `statistiker-*`, `chefin-*`, `pm-*`, `hoch474-*`, ou noms d'écran `rentab`/`statzuord`/`statkosten`/`finanzen` employés comme ancre). Aucun ne se résout par ANKER-RESOLUTION-LAUF3.json. La refonte peut les poser ; elle ne doit pas en tenir compte comme régressions.

## Voisins (non relevés ici)

- `erloes-schirm` — src/modules/ln/components/ErloesSchirm.jsx:82 — monté dans defizit (StatistikBereich.jsx:2126), propriétaire LN
- `erloes-schicht-${s.key}` — src/modules/ln/components/ErloesSchirm.jsx:102 — idem (dynamique)
- `erloes-geldeingang-je-baustelle` — src/modules/ln/components/ErloesSchirm.jsx:120 — idem
- `menue-eintrag-${id} (rentab, statzuord, statkosten, defizit, finanzen)` — src/legacy/App.jsx:5358 — porte des écrans du domaine, rendue par la coque (relevé COQUE)
- `toast (data-testid)` — coque — lecture des refus des écrans du domaine
- `machbarkeit.wirtschaft` — src/modules/projekte/components/MachbarkeitPanel.jsx:359 — nom voisin, écran projekte

## Méthode

- Ancres : parse Babel (JSX) de chaque fichier du périmètre lu par `git archive 40211a70b src` ; attributs `data-anker`, `data-testid`, `data-geste`, et props rendus (`anker`, `ankerName`) ; conditions = chaîne `&&` / ternaire / `.map` / `if … return` remontée jusqu'au composant, préfixée du montage.
- Existence : présente à 40211a70b = nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur un git archive de 40211a70b (data-anker/data-testid/data-geste littéraux, expressions, props rendus, tables gelées), ou instance concrète d'un gabarit du domaine (StufenKarte/Betrag, herkunft-${sp}, JosanWahl .blatt), ou résolution ANKER-RESOLUTION-LAUF3.json, ou préfixe d'une ancre calculée du code prolongé d'un seul mot.
- Recettes : `scripts/v10/lauf4/ecran/rezepte/*.json` (lues dans /root/wt-gs) dont l'écran est du domaine ou qui citent une ancre du domaine ; cibles = valeurs de `klick`/`warte`/`fuelle`/`waehle`/`lies` (nom nu selon `istSelektor`, ou `[data-anker|data-testid="…"]` dans un sélecteur).
