# Assistenz / Lage / Briefing / Prüfassistent — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `assistenz` · source : `git show 40211a70b:…` / `git archive 40211a70b` uniquement (AST Babel). Données complètes : `ASSISTENZ-AVANT.json` (même dossier).

Usage : après la refonte (canvas v32) de ce domaine, chaque nom ci-dessous doit encore être rendu, au même endroit logique et sous la même condition ; les recettes listées doivent rejouer ; les lectures Drehbuch doivent trouver leur ancre.

## Comptes

| Mesure | Nombre |
|---|---|
| Entrées d'ancre du périmètre (élément × nom) | 256 |
| Noms distincts | 244 |
| … `data-anker` (littéraux, const résolues, expressions) | 248 |
| … `data-testid` / `data-geste` | 0 |
| … posées par prop (`anker=` vers Stat / Fehlt / Bericht) | 8 |
| … dynamiques (gabarit ou `{anker}` de prop) | 10 |
| Recettes d'écran du domaine | 3 |
| … toutes ancres présentes à 40211a70b | 3 |
| Lectures Drehbuch du domaine (sur 13622 au total) | 439 (43 ancres distinctes) |
| … sur une ancre du domaine | 342 |
| … sur un écran du domaine, ancre d'un autre domaine | 97 |
| … dont ancre présente | 436 |
| Citations `rezept.anker`/`schritte` des gestes du domaine | 145 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 2 |

Gabarits dynamiques : `assistent.geste-${x.id}`, `assistent.reiter-${id}`, `assistent.verstanden-${x.feld}`, `herkunft.stand-${herkunft.stand}`, `katalog-domaene-${g.id}`, `katalog-satz-${e.id}`, `lohn-pruef-nach-${k}` ; plus `{anker}` (props de `Stat` Lage.jsx:84, `Fehlt` Kompass.jsx:36, `Bericht` AuftragKarte.jsx:24 — leurs valeurs sont les entrées `prop:anker`).

Noms résolus par constante (absents du relevé littéral `codeAnker`, mais rendus) : `assistent.antwort`, `assistent.praezisierung`, `assistent.refus` (AssistentFrage.jsx:225, `const anker = f.art === …`).

## Périmètre

- `src/components/Kompass.jsx` — lage › Kompass — 29 entrée(s)
- `src/legacy/App.jsx` — lage (Dispo › view lage) [lignes [[5683, 5698]]]; assistent (Dispo › view assistent) [lignes [[5969, 6010]]]; ma-tab:heute (MA › LageMitarbeiter) [lignes [[19961, 19963]]] — 6 entrée(s)
- `src/modules/assistent/anker.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/assistent/components/AssistentFrage.jsx` — assistent (+ champ du Wochenplan) — 51 entrée(s)
- `src/modules/assistent/components/AuftraegeListe.jsx` — assistent / lage › Aufträge — 13 entrée(s)
- `src/modules/assistent/components/AuftragKarte.jsx` — assistent › Befehl — 11 entrée(s)
- `src/modules/assistent/components/HeuteReiter.jsx` — assistent › Reiter Heute — 12 entrée(s)
- `src/modules/assistent/components/RueckmeldungLeiste.jsx` — assistent › Rückmeldung — 7 entrée(s)
- `src/modules/assistent/index.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/assistent/ki.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/assistent/kiFluss.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/assistent/stimme.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/assistent/verstanden.css.txt` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/lohn/components/PruefassistentPanel.jsx` — lohnauto › Prüfassistent — 14 entrée(s)
- `src/modules/lohn/pruefassistent.css.txt` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/lohn/pruefassistent.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/notifications/components/PushEinladung.jsx` — lage / lage-ma (PushEinladung) — 4 entrée(s)
- `src/modules/smart/anker.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/smart/bilanz.css.txt` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/smart/components/BilanzSchirm.jsx` — lage › Bilanz (BilanzWoche › BilanzSchirm) — 7 entrée(s)
- `src/modules/smart/components/BilanzWoche.jsx` — lage › Bilanz (lage.bilanz-tor) — 5 entrée(s)
- `src/modules/smart/components/Herkunft.jsx` — lage (Herkunft, composant partagé) — 9 entrée(s)
- `src/modules/smart/components/JosanBand.jsx` — lage (JosanSatz › Satz, partagé avec la bande — COQUE) [fonctions ['Satz', 'JosanSatz', 'JosanMarke']] — 8 entrée(s)
- `src/modules/smart/components/KatalogSchirm.jsx` — assistent › Katalog (katalog.tor) — 7 entrée(s)
- `src/modules/smart/components/Lage.jsx` — lage — 46 entrée(s)
- `src/modules/smart/components/LageMitarbeiter.jsx` — ma-tab:heute (lage-ma) — 24 entrée(s)
- `src/modules/smart/components/LageZiele.jsx` — lage › Ziele der Abteilung — 3 entrée(s)
- `src/modules/smart/components/StartIcon.jsx` — lage / lage-ma (icône) — 0 entrée(s)
- `src/modules/smart/herkunft.css.txt` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/smart/katalog.css.txt` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/smart/lage-ma.css.txt` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/smart/lageZiele.js` — logique / styles / table (aucun rendu) — 0 entrée(s)

Écrans : lage (Dispo, écran d'arrivée : Kompass, horizons, dimensions, « Zu erledigen » = todos de la Lage, Ziele, Aufträge, Bilanz) ; assistent (Josan-Assistent : briefing, fil, Reiter Heute, Befehle, Rückmeldung ; Katalog ; tor du Wörterbuch) ; ma-tab:heute › lage-ma (Lage du Mitarbeiter) ; lohnauto › Prüfassistent (PruefassistentPanel)

Hors périmètre / recoupements :

- src/legacy/App.jsx:10269 plan-assistent-knopf et src/modules/einsatzsteuerung/components/AssistentPanel.jsx (Planungsassistent du Wochenplan) : relevé DISPO
- WoerterbuchSchirm (monté sous woerterbuch.tor de l'écran assistent) : relevé KOMMUNIKATION ; seul le tor est ici
- JosanBand/JosanKnopf/JosanTiroir, DossierListe/DossierSchirm : relevé COQUE ; ici seuls JosanSatz/JosanMarke rendus dans la Lage
- écran todos/todosall (AufgabeSchirm, TodoEcke, module koordination) : hors périmètre ; les « Todos de la Lage » sont start.erledigen / start.aufgaben / lage.ziele / lage.auftraege
- src/modules/gemeinsam/JosanWahl.jsx (HeuteReiter) : aucune ancre posée dans ce périmètre (data-anker non transmis)
- PruefassistentPanel.jsx aussi au relevé LOHN
- JosanBand.jsx (JosanSatz) aussi au relevé COQUE
- Kompass.jsx, Herkunft.jsx, PushEinladung.jsx : composants partagés, rendus par la Lage

Méthode : git archive 40211a70b (src) puis AST @babel/parser : attributs data-anker / data-testid / data-geste, props anker= / ankerName= passés à un composant qui les rend ; identifiants const résolus, tables SMART_ANKER résolues, gabarits gardés tels quels (dynamisch). bedingung = chaîne des && / ?: / if / .map englobants jusqu'au composant.

Existence : présente à 40211a70b = nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur le git archive de 40211a70b, ou gabarit dynamique du domaine, ou résolution docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json vers une ancre présente.

Domaine : recette : schirm ∈ {lage, assistent} ou cite une ancre du domaine. Drehbuch : lesen[] dont l'ancre est du domaine (nom, gabarit ou registre) ou dont le schirm commence par « lage » / « assistent » ou nomme le Prüfassistent.

## Ancres (exhaustif)


### `src/components/Kompass.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `{anker}` | 36 | Fehlt | data-anker | &lt;span> {tt(wort)} |  | oui |  |
| `kompass-aufgabe` | 48 | Aufgabe | data-anker | &lt;li> &lt;div className="kp-a-kopf"> &lt;span className="kp-ic" aria-hidden="true">{a.ic}&lt;/span>  |  |  | data-regel={a.regel}, data-entscheidung={a.id} |
| `kompass-aufgabe-anzahl` | 54 | Aufgabe | data-anker | &lt;span> {a.anzahl} | a.anzahl != null && a.anzahl > 1 |  |  |
| `kompass-aufgabe-namen` | 65 | Aufgabe | data-anker | &lt;div> {namen.join(" · ")} | namen.length |  |  |
| `kompass-aufgabe-verantwortlich` | 71 | Aufgabe | data-anker | &lt;dd> {a.verantwortlichFehlt ? &lt;Fehlt anker="kompass-ohne-verantwortlichen" wort={OHNE_VERA |  |  |  |
| `kompass-ohne-verantwortlichen` | 73 | Aufgabe | prop:anker | &lt;Fehlt> | a.verantwortlichFehlt |  | wort={OHNE_VERANTWORTLICHEN} |
| `kompass-aufgabe-frist` | 77 | Aufgabe | data-anker | &lt;dd> {a.fristFehlt ? &lt;Fehlt anker="kompass-ohne-frist" wort={OHNE_FRIST} /> : anzeigeTag(a |  |  |  |
| `kompass-ohne-frist` | 79 | Aufgabe | prop:anker | &lt;Fehlt> | a.fristFehlt |  | wort={OHNE_FRIST} |
| `kompass-aufgabe-abschluss` | 83 | Aufgabe | data-anker | &lt;dd> {a.abschlussFehlt ? &lt;Fehlt anker="kompass-ohne-abschluss" wort={OHNE_ABSCHLUSS} /> :  |  |  |  |
| `kompass-ohne-abschluss` | 85 | Aufgabe | prop:anker | &lt;Fehlt> | a.abschlussFehlt |  | wort={OHNE_ABSCHLUSS} |
| `kompass-aufgabe-vertagt` | 92 | Aufgabe | data-anker | &lt;p> &lt;span>{tt("Vertagt bis")}&lt;/span> &lt;b>{anzeigeTag(vertagt.bis)}&lt;/b> &lt;span className="sm- | vertagt |  |  |
| `kompass-aufgabe-abgelehnt` | 98 | Aufgabe | data-anker | &lt;p> &lt;span>{tt("Abgelehnt — die Pflicht bleibt bestehen")}&lt;/span> &lt;span className="sm-sub"> | letzterRefus |  |  |
| `kompass-aufgabe-ablehnungen` | 102 | Aufgabe | data-anker | &lt;span> {refus.length} | letzterRefus · refus && refus.length > 1 |  |  |
| `kompass-aufgabe-oeffnen` | 108 | Aufgabe | data-anker | &lt;button> {tt("Öffnen")} | typeof onGehZu === "function" |  | data-entscheidung={a.id} |
| `kompass-aufgabe-vertagen` | 114 | Aufgabe | data-anker | &lt;button> {tt("Vertagen")} | typeof onVertagen === "function" |  | data-entscheidung={a.id} |
| `kompass-aufgabe-ablehnen` | 119 | Aufgabe | data-anker | &lt;button> {tt("Mit Grund ablehnen")} | typeof onAblehnen === "function" |  | data-entscheidung={a.id} |
| `kompass` | 137 | Kompass | data-anker | &lt;section> &lt;h3 className="kp-h">&lt;span>{tt(titel)}&lt;/span>&lt;/h3> &lt;div className="sm-stumm" dat | !kompass \|\| kompass.gelesen !== true |  |  |
| `kompass-ungelesen` | 139 | Kompass | data-anker | &lt;div> &lt;span className="sm-stumm-t">{tt("Entscheidungs-Warteschlange")}&lt;/span> &lt;em classNam | !kompass \|\| kompass.gelesen !== true |  |  |
| `kompass` | 149 | Kompass | data-anker | &lt;section> &lt;h3 className="kp-h"> &lt;span>{tt(titel)}&lt;/span> {aufgaben.length ? &lt;span classNam |  |  |  |
| `kompass-anzahl` | 153 | Kompass | data-anker | &lt;span> {aufgaben.length} | aufgaben.length |  |  |
| `kompass-luecken` | 160 | Kompass | data-anker | &lt;div> {kompass.ohneVerantwortlichen > 0 ? &lt;span data-anker="kompass-luecken-verantwortlich | kompass.ohneVerantwortlichen > 0 \|\| kompass.ohneFrist > 0 |  |  |
| `kompass-luecken-verantwortlich` | 162 | Kompass | data-anker | &lt;span> &lt;span className="sm-chip">{kompass.ohneVerantwortlichen}&lt;/span> {" "} {tt(OHNE_VERA | kompass.ohneVerantwortlichen > 0 \|\| kompass.ohneFrist > 0 · kompass.ohneVerantwortlichen > 0 |  |  |
| `kompass-luecken-frist` | 167 | Kompass | data-anker | &lt;span> &lt;span className="sm-chip">{kompass.ohneFrist}&lt;/span> {" "} {tt(OHNE_FRIST)} | kompass.ohneVerantwortlichen > 0 \|\| kompass.ohneFrist > 0 · kompass.ohneFrist > 0 |  |  |
| `kompass-liste` | 175 | Kompass | data-anker | &lt;ul> {aufgaben.map((a) => ( &lt;Aufgabe key={a.id} a={a} onGehZu={onGehZu} onVertagen={onVert | aufgaben.length |  |  |
| `kompass-leer` | 180 | Kompass | data-anker | &lt;p> {tt("Die Warteschlange wurde gelesen: für diese Rolle steht nichts offen.")} | !(aufgaben.length) |  |  |
| `kompass-vertagt-box` | 186 | Kompass | data-anker | &lt;details> &lt;summary> &lt;span>{tt("Vertagt")}&lt;/span> &lt;span className="sm-chip">{vertagt.length | vertagt.length |  |  |
| `kompass-stumm` | 201 | Kompass | data-anker | &lt;div> &lt;span className="sm-stumm-t">{tt("Nicht gemessen")}&lt;/span> {stumm.map((a) => ( &lt;span | stumm.length |  |  |
| `kompass-stumm-punkt` | 204 | Kompass | data-anker | &lt;span> {tt(a.text)} | stumm.length · je Element von stumm |  | data-regel={a.regel} |
| `kompass-aufschuebe-stumm` | 212 | Kompass | data-anker | &lt;div> &lt;span className="sm-stumm-t">{tt("Vertagungen und Ablehnungen")}&lt;/span> &lt;em classNam | kompass.aufschuebeGelesen === false |  |  |

### `src/legacy/App.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `lage.tor` | 5683 | Dispo | data-anker | &lt;div> &lt;LageSchirm drole={drole} name={akteurPerson(verlaufAkteur())\|\|""} jetzt={new Date() | view==="lage" |  |  |
| `lage.bilanz-tor` | 5688 | Dispo | data-anker | &lt;div> &lt;BilanzWoche wochen={bilanzW.wochen} fileJetzt={bilanzFile} verlauf={verlaufBilanzQ. | view==="lage" · bilanzSichtbar |  |  |
| `assistent.tor` | 5969 | Dispo | data-anker | &lt;div> &lt;AssistentFrage gross ki={kiUmschreiben} sprache={LANG} key={assistentStart.t} start | view==="assistent" |  |  |
| `katalog.tor` | 6006 | Dispo | data-anker | &lt;div> &lt;KatalogSchirm profil={drole} onOeffnen={(z)=>go(z.view,z.anker?{anker:z.anker}:unde | view==="assistent" |  |  |
| `woerterbuch.tor` | 6007 | Dispo | data-anker | &lt;div> &lt;WoerterbuchSchirm liste={smartWb.liste} nurLesen={false} onAnnehmen={async(id)=>{co | view==="assistent"&&istAdmin(drole) |  |  |
| `lage-ma.tor` | 19961 | MA | data-anker | &lt;div> &lt;LageMitarbeiter dimensionen={DIMENSIONEN} name={name} onPlan={()=>setTab("plan")} z | tab==="heute"&&!maDokId |  |  |

### `src/modules/assistent/components/AssistentFrage.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `assistent.block` | 115 | Block | data-anker | &lt;section> &lt;h4 className="ja-block-t"> &lt;span>{tt(b.titel)}&lt;/span> {b.zahl ? &lt;span className |  |  | data-block={b.id} |
| `assistent.satz` | 123 | Block | data-anker | &lt;li> &lt;span className="ja-karte-kopf"> &lt;b className="ja-name">{k.name}&lt;/b> {k.pastille ? &lt;s | karten.length · je Element von karten |  |  |
| `assistent.satz` | 134 | Block | data-anker | &lt;ul> {liste.map((n, i) => &lt;li key={i} className="ja-nam">{n}&lt;/li>)} | liste.length |  |  |
| `assistent.satz` | 138 | Block | data-anker | &lt;p> {s.text} | je Element von b.saetze |  |  |
| `assistent.mehr` | 140 | Block | data-anker | &lt;button> {offen ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (+${rest})`} | rest > 0 \|\| offen |  | type="button" |
| `assistent.quelle` | 145 | Block | data-anker | &lt;p> {tt("Quelle")} : {b.quellen.join(" · ")} | b.quellen.length |  |  |
| `assistent.verstanden` | 185 | VerstandenLeiste | data-anker | &lt;div> &lt;span className="ja-quelle">{tt("Verstanden")}&lt;/span> &lt;div className="ja-chips"> {li |  |  |  |
| `assistent.verstanden-ok` | 199 | VerstandenLeiste | data-anker | &lt;button> {tt("Übernehmen")} | je Element von liste · offen === i |  | type="button" |
| `assistent.verstanden-${x.feld}` | 203 | VerstandenLeiste | data-anker | &lt;button> &lt;span className="ja-vst-wort">{tt(FELD_WORT[x.feld] \|\| x.feld)}&lt;/span> {": "} {x. | je Element von liste · !(offen === i) | oui | type="button", title={tt("Falsch verstanden? Hier ändern.")} |
| `assistent.antwort` | 225 | Antwort | data-anker | &lt;article> &lt;header className="ja-antwort-kopf"> &lt;span className="ja-marke" aria-hidden="tru |  |  |  |
| `assistent.praezisierung` | 225 | Antwort | data-anker | &lt;article> &lt;header className="ja-antwort-kopf"> &lt;span className="ja-marke" aria-hidden="tru |  |  |  |
| `assistent.refus` | 225 | Antwort | data-anker | &lt;article> &lt;header className="ja-antwort-kopf"> &lt;span className="ja-marke" aria-hidden="tru |  |  |  |
| `assistent.vorlesen` | 231 | Antwort | data-anker | &lt;button> &lt;span aria-hidden="true">{spricht ? "■" : "🔊"}&lt;/span> | kannLesen |  | type="button", aria-pressed={spricht}, title={tt(spricht ? "Vorlesen stoppen" : "Antwort vorlesen")}, aria-label={tt(spr |
| `assistent.grenze` | 240 | Antwort | data-anker | &lt;p> {g.kopf.text} | g.kopf |  |  |
| `assistent.satz` | 240 | Antwort | data-anker | &lt;p> {g.kopf.text} | g.kopf |  |  |
| `assistent.quelle` | 243 | Antwort | data-anker | &lt;p> {tt("Quelle")} : {g.kopf.quelleText} | g.kopf && !g.bloecke.length && g.kopf.quelleText && f.art === "antwort" |  |  |
| `assistent.hinweise` | 247 | Antwort | data-anker | &lt;aside> &lt;h4 className="ja-hinweise-t">{tt("Zu beachten")}&lt;/h4> {g.hinweise.map((s, i) => &lt; | g.hinweise.length |  |  |
| `assistent.grenze` | 249 | Antwort | data-anker | &lt;p> {s.text} | g.hinweise.length · je Element von g.hinweise |  |  |
| `assistent.rueckfrage` | 253 | Antwort | data-anker | &lt;div> &lt;p className="ja-rueck-t">{g.rueckfrage.text}&lt;/p> {f.vorschlaege && f.vorschlaege.le | g.rueckfrage |  |  |
| `assistent.vorschlag` | 258 | Antwort | data-anker | &lt;button> {v.text} | g.rueckfrage · f.vorschlaege && f.vorschlaege.length · je Element von f.vorschlaege |  | type="button" |
| `assistent.verfeinern` | 266 | Antwort | data-anker | &lt;div> &lt;p className="ja-quelle">{tt("Verfeinern")}&lt;/p> &lt;div className="ja-chips"> {f.vorsch | !g.rueckfrage && f.vorschlaege && f.vorschlaege.length |  |  |
| `assistent.vorschlag` | 270 | Antwort | data-anker | &lt;button> {v.text} | !g.rueckfrage && f.vorschlaege && f.vorschlaege.length · je Element von f.vorschlaege |  | type="button" |
| `assistent.relais` | 280 | Antwort | data-anker | &lt;div> &lt;p className="ja-relais-t">{tt(relais.text)}&lt;/p> {relais.an.length ? ( &lt;> &lt;p classNa | relais |  |  |
| `assistent.relais-an` | 284 | Antwort | data-anker | &lt;p> {tt("Zuständig")} : {relais.anLabel.join(", ")} | relais · relais.an.length |  |  |
| `assistent.relais-ja` | 288 | Antwort | data-anker | &lt;button> {tt("Ja, fragen")} | relais · relais.an.length · typeof onRelais === "function" |  | type="button", disabled={laeuft} |
| `assistent.gesten` | 298 | Antwort | data-anker | &lt;div> {f.gesten.map((x, i) => ( &lt;button key={`${x.id}-${i}`} type="button" className="ja-b | f.gesten && f.gesten.length |  |  |
| `assistent.geste-${x.id}` | 300 | Antwort | data-anker | &lt;button> {x.text} {x.titelDossier ? ` · ${x.titelDossier}` : ""} | f.gesten && f.gesten.length · je Element von f.gesten | oui | type="button", disabled={laeuft \|\| !!x.refus}, title={x.refus ? tt(x.refus.text) : (x.titelDossier \|\| "")} |
| `assistent.feld` | 616 | AssistentFrage | data-anker | &lt;section> {gross ? ( &lt;header className="ja-buehne" data-anker="assistent.buehne"> &lt;span cl |  |  |  |
| `assistent.buehne` | 618 | AssistentFrage | data-anker | &lt;header> &lt;span className="ja-marke ja-marke-gross" aria-hidden="true">{tt("J")}&lt;/span> &lt;di | gross |  |  |
| `assistent.reiter` | 630 | AssistentFrage | data-anker | &lt;nav> {[["heute", "Heute"], ["gespraech", "Unterhaltung"], ["auftraege", "Aufträge"], ["fa | gross |  |  |
| `assistent.reiter-${id}` | 632 | AssistentFrage | data-anker | &lt;button> {tt(label)} | gross · je Element von [["heute", "Heute"], ["gespraech", "Unterhaltung"], ["auftraege", "Aufträge"], ["favoriten", "Favori… | oui | type="button", aria-pressed={reiter === id} |
| `assistent.favoriten` | 655 | AssistentFrage | data-anker | &lt;div> {favoriten === null ? &lt;p className="ja-stumm">{tt("Die Favoriten dieses Geräts sind  | gross && reiter === "favoriten" |  |  |
| `assistent.verlauf` | 669 | AssistentFrage | data-anker | &lt;div> {verlauf === null ? &lt;p className="ja-stumm">{tt("Der Verlauf dieses Geräts ist nicht | gross && reiter === "verlauf" |  |  |
| `assistent.verlauf-leeren` | 681 | AssistentFrage | data-anker | &lt;button> {tt("Verlauf auf diesem Gerät löschen")} | gross && reiter === "verlauf" · !(verlauf === null) · !(!verlauf.length) |  | type="button" |
| `assistent.faden` | 688 | AssistentFrage | data-anker | &lt;div> {gross && !faden.length ? ( &lt;div className="ja-start"> &lt;p className="ja-start-t"> {l | reiter === "gespraech" |  |  |
| `assistent.relais-antwort` | 704 | AssistentFrage | data-anker | &lt;div> {relaisAntworten.map((m, i) => ( &lt;p key={m.id \|\| i} className="ja-relais-zeile"> &lt;sp | reiter === "gespraech" · relaisAntworten.length |  |  |
| `assistent.briefing` | 716 | AssistentFrage | data-anker | &lt;p> {tt("Das Wichtigste für heute")} | reiter === "gespraech" · je Element von faden · gross && x.briefing |  |  |
| `assistent.frage` | 719 | AssistentFrage | data-anker | &lt;div> &lt;span className="ja-frage-t">{x.text}&lt;/span> &lt;button type="button" className={"ja-ic | reiter === "gespraech" · je Element von faden · gross && !x.briefing |  |  |
| `assistent.stern` | 721 | AssistentFrage | data-anker | &lt;button> &lt;span aria-hidden="true">{istFavorit(favoriten, x.text) ? "★" : "☆"}&lt;/span> | reiter === "gespraech" · je Element von faden · gross && !x.briefing |  | type="button", aria-pressed={istFavorit(favoriten, x.text)}, title={tt(istFavorit(favoriten, x.text) ? "Favorit entferne |
| `assistent.plan-satz` | 743 | AssistentFrage | data-anker | &lt;div> &lt;button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.plan-sat | reiter === "gespraech" · je Element von faden · !x.briefing && tueren && typeof tueren.gehZu === "function" && planSatz(x.text).erkannt |  |  |
| `assistent.plan-satz-oeffnen` | 744 | AssistentFrage | data-anker | &lt;button> {tt("Im Planungsassistenten als Entwurf öffnen")} | reiter === "gespraech" · je Element von faden · !x.briefing && tueren && typeof tueren.gehZu === "function" && planSatz(x.text).erkannt |  | type="button" |
| `assistent.ergebnis` | 766 | AssistentFrage | data-anker | &lt;p> {ergebnis.ok ? (ergebnis.art === "meldung" ? (ergebnis.spur === false ? tt("Die Anfrag | reiter === "gespraech" · je Element von faden · i === faden.length - 1 && ergebnis |  |  |
| `assistent.zustimmung` | 783 | AssistentFrage | data-anker | &lt;div> &lt;p>{tt("Für die Spracheingabe nutzt dein Browser seinen eigenen Dienst; er kann die  | zustimmung |  | role="dialog", aria-label={tt("Spracheingabe erlauben")} |
| `assistent.zustimmung-ja` | 786 | AssistentFrage | data-anker | &lt;button> {tt("Erlauben")} | zustimmung |  | type="button" |
| `assistent.beispiele` | 794 | AssistentFrage | data-anker | &lt;div> {liste.filter((id) => FRAGEN[id]).map((id) => ( &lt;button key={id} type="button" class | reiter === "gespraech" && liste.length && (!gross \|\| !faden.length \|\| !text) · gross |  |  |
| `assistent.beispiel` | 796 | AssistentFrage | data-anker | &lt;button> {tt(FRAGEN[id].beispiel)} | reiter === "gespraech" && liste.length && (!gross \|\| !faden.length \|\| !text) · gross · je Element von liste.filter((id) => FRAGEN[id]) |  | type="button" |
| `assistent.eingabe` | 805 | AssistentFrage | data-anker | &lt;input> |  |  | id="assistent-eingabe", value={text}, placeholder={hoert ? tt("Ich höre zu …") : eingabePh}, title={hoert ? undefined :  |
| `assistent.mikro` | 811 | AssistentFrage | data-anker | &lt;button> &lt;span aria-hidden="true">{hoert ? "■" : "🎤"}&lt;/span> | kannDiktieren |  | type="button", aria-pressed={hoert}, title={tt(hoert ? "Aufnahme beenden" : "Frage einsprechen")}, aria-label={tt(hoert  |
| `assistent.fragen` | 817 | AssistentFrage | data-anker | &lt;button> {tt("Fragen")} |  |  | type="button", disabled={!String(text).trim()} |
| `assistent.stimme-fehlt` | 825 | AssistentFrage | data-anker | &lt;p> {tt(STIMME_TEXT[stimmFehler] \|\| "Das Vorlesen ist nicht möglich.")} {stimmCode ? &lt;span | stimmFehler |  | role="alert" |
| `assistent.stimme-code` | 827 | AssistentFrage | data-anker | &lt;span> ( {stimmCode} ) | stimmFehler · stimmCode |  |  |

### `src/modules/assistent/components/AuftraegeListe.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `assistent.auftraege` | 53 | AuftraegeListe | data-anker | &lt;section> &lt;div className="jaa-kopf"> &lt;b className="jaa-t">{tt("Aufträge")}&lt;/b> {gelesen ?  |  |  |  |
| `assistent.auftraege.zahl` | 57 | AuftraegeListe | data-anker | &lt;span> {auftraege.length} | gelesen |  |  |
| `assistent.auftraege.wartet` | 64 | AuftraegeListe | data-anker | &lt;p> {tt("Etwas wartet seit gestern auf dein Ja.")} | gelesen && wartet.length |  |  |
| `assistent.auftraege.ungelesen` | 69 | AuftraegeListe | data-anker | &lt;p> {tt("nicht gemessen")} | !gelesen |  |  |
| `assistent.auftraege.leer` | 71 | AuftraegeListe | data-anker | &lt;p> {tt("Noch nichts aufgetragen.")} | !(!gelesen) · auftraege.length === 0 |  |  |
| `assistent.auftrag` | 79 | AuftraegeListe | data-anker | &lt;li> &lt;b className="jaa-zeile-t">{txt(a.titel)}&lt;/b> &lt;span className="jaa-p" data-anker="ass | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege |  | data-stand={txt(a.stand)}, data-stufe={txt(a.stufe)} |
| `assistent.auftrag.stufe` | 82 | AuftraegeListe | data-anker | &lt;span> {tt(STUFE_WORT[txt(a.stufe)] \|\| txt(a.stufe))} | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege |  |  |
| `assistent.auftrag.stand` | 84 | AuftraegeListe | data-anker | &lt;span> {tt(STAND_WORT[txt(a.stand)] \|\| txt(a.stand))} | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege |  |  |
| `assistent.auftrag.wer` | 86 | AuftraegeListe | data-anker | &lt;span> {txt(a.person)} | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege |  |  |
| `assistent.auftrag.zeit` | 87 | AuftraegeListe | data-anker | &lt;span> {uhr(a.zeit)} | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege |  |  |
| `assistent.auftrag.grund` | 91 | AuftraegeListe | data-anker | &lt;em> {tt(txt(a.grund))} | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege · txt(a.grund) |  |  |
| `assistent.auftrag.annehmen` | 96 | AuftraegeListe | data-anker | &lt;button> {tt("Ja, ausführen")} | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege · jaNoetig |  | type="button", disabled={busy \|\| !onAnnehmen}, title={onAnnehmen ? "" : tt("Dieser Bildschirm kann diesen Schritt nich |
| `assistent.auftrag.verwerfen` | 100 | AuftraegeListe | data-anker | &lt;button> {tt("Verwerfen")} | !(!gelesen) · !(auftraege.length === 0) · je Element von auftraege · jaNoetig |  | type="button", disabled={busy \|\| !onVerwerfen}, title={onVerwerfen ? "" : tt("Dieser Bildschirm kann diesen Schritt ni |

### `src/modules/assistent/components/AuftragKarte.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `{anker}` | 24 | Bericht | data-anker | &lt;ol> {bericht.map((b, i) => ( &lt;li key={i} className={"jab-schritt jab-" + b.stand}> &lt;span> |  | oui |  |
| `assistent.befehl` | 52 | AuftragKarte | data-anker | &lt;section> &lt;h4 className="jab-t">{tt(befehl.titel \|\| "Auftrag")}&lt;/h4> {!a ? ( &lt;div data-ank |  |  | data-auftrag={a ? a.id : (befehl.titel \|\| "")} |
| `assistent.befehl.fehlt` | 55 | AuftragKarte | data-anker | &lt;div> &lt;p className="ja-hinweis">{tt("Josan kann diesen Auftrag so noch nicht ausführen.")} | !a |  |  |
| `assistent.befehl.vorschau` | 62 | AuftragKarte | data-anker | &lt;ol> {a.vorschau.map((v, i) => &lt;li key={i}>{tt(v)}&lt;/li>)} | !(!a) |  |  |
| `assistent.befehl.ja` | 68 | AuftragKarte | data-anker | &lt;button> {tt("Ja, ausführen")} | !(!a) · stand === "offen" · typeof onJa === "function" |  | type="button", disabled={busy} |
| `assistent.befehl.nein` | 71 | AuftragKarte | data-anker | &lt;button> {tt("Nein")} | !(!a) · stand === "offen" · typeof onNein === "function" |  | type="button", disabled={busy} |
| `assistent.befehl.verworfen` | 75 | AuftragKarte | data-anker | &lt;p> {tt("Nicht ausgeführt: du hast Nein gesagt.")} | !(!a) · stand === "nein" |  |  |
| `assistent.befehl.bericht` | 81 | AuftragKarte | prop:anker | &lt;Bericht> | lauf |  | bericht={lauf.bericht \|\| []} |
| `assistent.befehl.zurueck-vorschau` | 86 | AuftragKarte | data-anker | &lt;div> &lt;p className="jab-sub">{tt("Rückgängig machen hieße:")}&lt;/p> &lt;ol className="jab-vorsc | lauf && widerrufbar && stand === "lauf" |  |  |
| `assistent.befehl.zurueck` | 90 | AuftragKarte | data-anker | &lt;button> {tt("Ja, rückgängig machen")} | lauf && widerrufbar && stand === "lauf" · typeof onZurueck === "function" |  | type="button", disabled={busy} |
| `assistent.befehl.zurueck-bericht` | 97 | AuftragKarte | prop:anker | &lt;Bericht> | zurueck |  | bericht={zurueck.bericht \|\| []} |

### `src/modules/assistent/components/HeuteReiter.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `assistent.heute` | 60 | HeuteReiter | data-anker | &lt;div> &lt;section className="jah-teil" data-anker="assistent.heute.morgen"> &lt;h4 className="ja |  |  |  |
| `assistent.heute.morgen` | 61 | HeuteReiter | data-anker | &lt;section> &lt;h4 className="jah-h">{tt("Das Wichtigste für heute")}&lt;/h4> {!morgen ? &lt;p classN |  |  |  |
| `assistent.heute.abend` | 75 | HeuteReiter | data-anker | &lt;section> &lt;h4 className="jah-h">{tt("Der Bericht des Abends")}&lt;/h4> &lt;ul className="jah-lis |  |  |  |
| `assistent.heute.dauer` | 87 | HeuteReiter | data-anker | &lt;section> &lt;h4 className="jah-h">{tt("Daueraufträge")}&lt;/h4> &lt;p className="jah-sub">{tt("Jos |  |  |  |
| `assistent.dauer.faellig` | 92 | HeuteReiter | data-anker | &lt;ul> {dauer.faellig.map((f) => ( &lt;li key={f.auftrag.id} className="jah-zeile jah-faellig"> | dauer && dauer.faellig.length |  |  |
| `assistent.dauer.vorbereiten` | 99 | HeuteReiter | data-anker | &lt;button> {tt("Jetzt vorbereiten")} | dauer && dauer.faellig.length · je Element von dauer.faellig · typeof onVorbereiten === "function" |  | type="button", disabled={busy} |
| `assistent.dauer` | 107 | HeuteReiter | data-anker | &lt;ul> {dauerListe.map((a) => ( &lt;li key={a.id} className={"jah-zeile jah-" + a.stand}> &lt;span | Array.isArray(dauerListe) && dauerListe.length |  |  |
| `assistent.dauer.pause` | 115 | HeuteReiter | data-anker | &lt;button> {tt(a.stand === DAUER_STAND.AKTIV ? "Pausieren" : "Fortsetzen")} | Array.isArray(dauerListe) && dauerListe.length · je Element von dauerListe · typeof onStand === "function" && a.stand !== DAUER_STAND.BEENDET |  | type="button" |
| `assistent.dauer.beenden` | 118 | HeuteReiter | data-anker | &lt;button> {tt("Beenden")} | Array.isArray(dauerListe) && dauerListe.length · je Element von dauerListe · typeof onStand === "function" && a.stand !== DAUER_STAND.BEENDET |  | type="button" |
| `assistent.dauer.leer` | 125 | HeuteReiter | data-anker | &lt;p> {tt("Noch kein Dauerauftrag auf diesem Gerät.")} | !(Array.isArray(dauerListe) && dauerListe.length) · Array.isArray(dauerListe) |  |  |
| `assistent.dauer.neu` | 127 | HeuteReiter | data-anker | &lt;div> &lt;input className="inp" value={satz} placeholder={tt("Was soll Josan regelmäßig vorbe | typeof onNeu === "function" && Array.isArray(dauerListe) |  |  |
| `assistent.dauer.anlegen` | 135 | HeuteReiter | data-anker | &lt;button> {tt("Anlegen")} | typeof onNeu === "function" && Array.isArray(dauerListe) |  | type="button", disabled={!satz.trim()} |

### `src/modules/assistent/components/RueckmeldungLeiste.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `assistent.rueckmeldung` | 30 | RueckmeldungLeiste | data-anker | &lt;div> &lt;span className="jar-f">{tt("War das hilfreich?")}&lt;/span> &lt;button type="button" clas |  |  |  |
| `assistent.rueckmeldung.hilfreich` | 32 | RueckmeldungLeiste | data-anker | &lt;button> {tt("Ja")} |  |  | type="button", aria-pressed={gewaehlt === URTEIL.HILFREICH}, disabled={busy \|\| !onUrteil}, title={onUrteil ? "" : tt(" |
| `assistent.rueckmeldung.nicht` | 39 | RueckmeldungLeiste | data-anker | &lt;button> {tt("Nein")} |  |  | type="button", aria-pressed={gewaehlt === URTEIL.NICHT}, disabled={busy \|\| !onUrteil}, title={onUrteil ? "" : tt("Dies |
| `assistent.rueckmeldung.dank` | 47 | RueckmeldungLeiste | data-anker | &lt;em> {tt("Danke, notiert.")} | gewaehlt |  |  |
| `assistent.kennzahl` | 54 | RueckmeldungLeiste | data-anker | &lt;span> {kennzahl.anteilHilfreich == null ? &lt;em data-anker="assistent.kennzahl.ohne">{tt("N | kennzahl |  |  |
| `assistent.kennzahl.ohne` | 56 | RueckmeldungLeiste | data-anker | &lt;em> {tt("Noch nichts beurteilt.")} | kennzahl · kennzahl.anteilHilfreich == null |  |  |
| `assistent.kennzahl.quelle` | 63 | RueckmeldungLeiste | data-anker | &lt;em> {tt("Diese Zahl zählt dieses Gerät.")} | kennzahl |  |  |

### `src/modules/lohn/components/PruefassistentPanel.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `lohn-pruef-beifahrer` | 132 | PruefassistentPanel | data-anker | &lt;div> &lt;span className="pa-marke">&lt;JosanMarke />&lt;b>{tt("Assistent")}&lt;/b>&lt;/span> {kopf.gesch |  |  |  |
| `lohn-pruef-beifahrer-geschlossen` | 134 | PruefassistentPanel | data-anker | &lt;span> {tt("Monat geschlossen")} {kopf.geschlossen.am ? ` ${tt("am")} ${kopf.geschlossen.a | kopf.geschlossen |  |  |
| `lohn-pruef-beifahrer-frei` | 136 | PruefassistentPanel | data-anker | &lt;span> {tt("Keine Auffälligkeiten — der Monat kann abgeschlossen werden.")} | !(kopf.geschlossen) · kopf.abschliessbar |  |  |
| `lohn-pruef-beifahrer-offen` | 137 | PruefassistentPanel | data-anker | &lt;span> {tt("Der Monat ist ohne diese Punkte nicht abschließbar — nur erzwungen („Trotzdem  | !(kopf.geschlossen) · !(kopf.abschliessbar) |  |  |
| `lohn-pa-stunden` | 152 | PruefassistentPanel | data-anker | &lt;div> &lt;b className="tnum">{zahlDe(sim.stunden)} h&lt;/b> {sim.abwesenheitStunden > 0 && &lt;smal |  |  |  |
| `lohn-pa-konstat-offen` | 181 | PruefassistentPanel | data-anker | &lt;div> ⏳ {konstatOffen} {tt("Schichten ohne Durchführungs-Konstat — nicht bezahlt bis geklä | konstatOffen > 0 \|\| (bstStand && bstStand.unbestaetigt > 0) · konstatOffen > 0 |  |  |
| `lohn-pa-unbestaetigt` | 181 | PruefassistentPanel | data-anker | &lt;div> ✋ {bstStand.unbestaetigt} {tt("Schichten nicht bestätigt — nicht bezahlt")} {bstStan | konstatOffen > 0 \|\| (bstStand && bstStand.unbestaetigt > 0) · bstStand && bstStand.unbestaetigt > 0 |  |  |
| `lohn-pruef-gruppierung` | 184 | PruefassistentPanel | data-anker | &lt;div> {[["ursache", "Nach Ursache"], ["person", "Nach Person"]].map(([k, w]) => ( &lt;button  | anomalien.length > 0 \|\| nullEuro.length > 0 |  | role="tablist" |
| `lohn-pruef-nach-${k}` | 186 | PruefassistentPanel | data-anker | &lt;button> {tt(w)} | anomalien.length > 0 \|\| nullEuro.length > 0 · je Element von [["ursache", "Nach Ursache"], ["person", "Nach Person"]] | oui | type="button", role="tab", aria-selected={nach === k ? "true" : "false"} |
| `lohn-pruef-ursachen` | 192 | PruefassistentPanel | data-anker | &lt;div> {gruppen.map((g) => { const inhalt = &lt;> &lt;span className={"kf-chip " + (g.blockiert ? | (anomalien.length > 0 \|\| nullEuro.length > 0) && nach === "ursache" |  |  |
| `lohn-pruef-ursache` | 200 | PruefassistentPanel | data-anker | &lt;div> &lt;div className="kf-item-h"> {g.ziel && onZiel ? &lt;button type="button" className="kf- | (anomalien.length > 0 \|\| nullEuro.length > 0) && nach === "ursache" · je Element von gruppen |  | data-ursache={g.key} |
| `lohn-pruef-gedaechtnis` | 314 | PruefassistentPanel | data-anker | &lt;div> &lt;div className="lbl">{tt("Kommt wieder")} &lt;span className="pa-erfahrung">· {tt("Erfa |  |  |  |
| `lohn-pruef-gedaechtnis-stumm` | 317 | PruefassistentPanel | data-anker | &lt;div> {tt("nicht gemessen")} | !gedaechtnis.gemessen |  |  |
| `lohn-pruef-wiederholt` | 321 | PruefassistentPanel | data-anker | &lt;div> &lt;div className="kf-item-h">&lt;b className="kf-item-t">👤 {w.name}&lt;/b>&lt;span className="g | !(!gedaechtnis.gemessen) · gedaechtnis.wiederholt.length · je Element von gedaechtnis.wiederholt |  |  |

### `src/modules/notifications/components/PushEinladung.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `start.push-installieren` | 49 | PushEinladung | data-anker | &lt;aside> &lt;span className="push-einladung-zeichen" aria-hidden="true">📲&lt;/span> &lt;div classNam | installHinweisZeigen(status, weg, iosOhneInstallation()) |  | aria-label={tt("Benachrichtigungen")} |
| `start.push-installieren.ja` | 56 | PushEinladung | data-anker | &lt;a> {tt("So geht’s")} | installHinweisZeigen(status, weg, iosOhneInstallation()) |  | href="/download/" |
| `start.push-einladung` | 85 | PushEinladung | data-anker | &lt;aside> &lt;span className="push-einladung-zeichen" aria-hidden="true">🔔&lt;/span> &lt;div classNam |  |  | aria-label={tt("Benachrichtigungen")} |
| `start.push-einladung.ja` | 93 | PushEinladung | data-anker | &lt;button> {busy ? "…" : tt("Benachrichtigungen aktivieren")} |  |  | type="button", disabled={busy} |

### `src/modules/smart/components/BilanzSchirm.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `bilanz-eintrag` | 26 | Eintrag | data-anker | &lt;li> &lt;span className="bz-was">{e.text ? tt(e.text) : (e.regel \|\| e.id)}&lt;/span> {e.grund && |  |  | data-id={e.id} |
| `bilanz` | 39 | BilanzSchirm | data-anker | &lt;section> &lt;h3 className="bz-t">{tt("Was hat Josan verhindert?")}&lt;/h3> &lt;p className="bz-lee | !bilanz \|\| bilanz.stand === BILANZ_STAND.NICHT_GELESEN |  |  |
| `bilanz-ungelesen` | 41 | BilanzSchirm | data-anker | &lt;p> {tt("nicht gemessen")} | !bilanz \|\| bilanz.stand === BILANZ_STAND.NICHT_GELESEN |  |  |
| `bilanz` | 46 | BilanzSchirm | data-anker | &lt;section> &lt;h3 className="bz-t">{tt("Was hat Josan verhindert?")}&lt;/h3> {bilanz.zeitraum ? &lt; |  |  |  |
| `bilanz-liste` | 54 | BilanzSchirm | data-anker | &lt;section> &lt;h4 className="bz-h"> &lt;span>{tt(l.titel)}&lt;/span> {x.gelesen ? &lt;span className="b | je Element von BILANZ_LISTEN |  | data-liste={l.id} |
| `bilanz-zahl` | 57 | BilanzSchirm | data-anker | &lt;span> {x.liste.length} | je Element von BILANZ_LISTEN · x.gelesen |  |  |
| `bilanz-stumm` | 61 | BilanzSchirm | data-anker | &lt;p> {tt("nicht gemessen")} | je Element von BILANZ_LISTEN · !x.gelesen |  |  |

### `src/modules/smart/components/BilanzWoche.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `bilanz.tor` | 38 | BilanzWoche | data-anker | &lt;section> {zeitraeume === null ? &lt;p className="bz-leer" data-anker="bilanz.wochen-ungelese |  |  | aria-label={tt("Was hat Josan verhindert?")} |
| `bilanz.wochen-ungelesen` | 40 | BilanzWoche | data-anker | &lt;p> {tt("Die Momentaufnahmen wurden nicht gelesen.")} | zeitraeume === null |  |  |
| `bilanz.wochen-leer` | 42 | BilanzWoche | data-anker | &lt;p> {tt("Noch keine Momentaufnahme: sie wird beim ersten Öffnen der Woche angelegt.")} | !(zeitraeume === null) · !zeitraeume.length |  |  |
| `bilanz.wochen` | 44 | BilanzWoche | data-anker | &lt;div> {zeitraeume.map((x) => ( &lt;button key={x.woche} type="button" role="tab" aria-selecte | !(zeitraeume === null) · !(!zeitraeume.length) |  | role="tablist", aria-label={tt("Woche")} |
| `bilanz.woche` | 46 | BilanzWoche | data-anker | &lt;button> {tt("KW")} {x.kw != null ? String(x.kw).padStart(2, "0") : x.woche} | !(zeitraeume === null) · !(!zeitraeume.length) · je Element von zeitraeume |  | type="button", role="tab", aria-selected={x === z}, data-woche={x.woche} |

### `src/modules/smart/components/Herkunft.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `herkunft.knopf` | 40 | Herkunft | data-anker | &lt;button> {tt("Warum?")} |  |  | type="button", aria-expanded={offen}, title={tt("Woher kommt diese Zahl?")} |
| `herkunft.blatt` | 47 | Herkunft | data-anker | &lt;div> &lt;header className="hk-kopf"> &lt;span className="hk-titel">{titel ? tt(titel) : tt("Woh | offen |  |  |
| `herkunft.stand-${herkunft.stand}` | 50 | Herkunft | data-anker | &lt;span> {tt(STAND_WORT[herkunft.stand] \|\| herkunft.stand)} | offen | oui |  |
| `herkunft.regel` | 56 | Herkunft | data-anker | &lt;p> {tt(herkunft.regel)} | offen · herkunft.regel |  |  |
| `herkunft.grund` | 60 | Herkunft | data-anker | &lt;p> {tt(herkunft.grund)} | offen · herkunft.grund |  |  |
| `herkunft.quellen` | 63 | Herkunft | data-anker | &lt;section> &lt;h4 className="hk-h">{tt("Quellen")}&lt;/h4> &lt;ul className="hk-liste"> {herkunft.qu | offen |  |  |
| `herkunft.rechnung` | 79 | Herkunft | data-anker | &lt;section> &lt;h4 className="hk-h">{tt("Rechnung")}&lt;/h4> &lt;ul className="hk-liste"> {herkunft.r | offen · herkunft.rechnung.length |  |  |
| `herkunft.fehlt` | 93 | Herkunft | data-anker | &lt;p> {tt("Diese Zahl wäre vollständig, sobald das gelesen ist:")} {" "} {fehlt.map((q) => t | offen · fehlt.length |  |  |
| `herkunft.simulation` | 100 | Herkunft | data-anker | &lt;button> {tt("Was wäre, wenn …")} | offen · typeof onSimulation === "function" |  | type="button" |

### `src/modules/smart/components/JosanBand.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `josan-satz` | 59 | Satz | data-anker | &lt;li> &lt;div className="jd-zeile"> &lt;span className="jd-dim" data-anker="josan-dimension" titl |  |  | data-regel={s.regel}, data-dimension={s.dimension}, data-entscheidung={s.id} |
| `josan-dimension` | 62 | Satz | data-anker | &lt;span> &lt;span aria-hidden="true">{d ? d.ic : ""}&lt;/span> {tt(dimensionWort(s.dimension))} |  |  | title={d ? tt(d.satz) : ""} |
| `josan-satz-anzahl` | 67 | Satz | data-anker | &lt;span> {s.anzahl} | s.anzahl != null |  |  |
| `josan-warum` | 71 | Satz | data-anker | &lt;button> {tt("Warum?")} |  |  | type="button", aria-expanded={offen} |
| `josan-erledigen` | 74 | Satz | data-anker | &lt;button> {tt("Erledigen")} | onGehZu && s.aktion && s.aktion.view |  | type="button" |
| `josan-spaeter` | 78 | Satz | data-anker | &lt;button> {tt("Später")} | onSpaeter |  | type="button" |
| `josan-warum-text` | 83 | Satz | data-anker | &lt;div> {s.ursache ? &lt;p>{tt(s.ursache)}&lt;/p> : null} {d ? &lt;p className="jd-warum-dim">{tt(d.s | offen |  |  |
| `josan-dossier` | 95 | Satz | data-anker | &lt;button> {tt("Dossier öffnen")} | offen · onDossier |  | type="button" |

### `src/modules/smart/components/KatalogSchirm.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `katalog` | 70 | KatalogSchirm | data-anker | &lt;section> &lt;header className="kat-kopf"> &lt;h2 className="kat-titel">{tt("Was kann ich dich f |  |  |  |
| `katalog-suche` | 79 | KatalogSchirm | data-anker | &lt;input> |  |  | type="search", value={suche}, placeholder={tt("Suchen …")}, aria-label={tt("Im Katalog suchen")} |
| `katalog-gesperrt` | 88 | KatalogSchirm | data-anker | &lt;label> &lt;input type="checkbox" checked={zeigeGesperrt} onChange={(e) => setZeigeGesperrt(e |  |  |  |
| `katalog-leer` | 99 | KatalogSchirm | data-anker | &lt;p> {tt("Kein Satz passt zu dieser Suche.")} | gruppen.length === 0 |  |  |
| `katalog-domaene-${g.id}` | 103 | KatalogSchirm | data-anker | &lt;section> &lt;h3 className="kat-gruppe-titel">{tt(g.titel)}&lt;/h3> &lt;ul className="kat-liste"> { | je Element von gruppen | oui |  |
| `katalog-satz-${e.id}` | 112 | KatalogSchirm | data-anker | &lt;li> &lt;span className={`kat-marke kat-marke-${e.art}`}>{marke}&lt;/span> {klickbar ? &lt;button t | je Element von gruppen · je Element von g.saetze | oui |  |
| `katalog-oeffnen` | 119 | KatalogSchirm | data-anker | &lt;button> {tt("Öffnen")} | je Element von gruppen · je Element von g.saetze · e.darf && e.zeigt && e.zeigt.anker && typeof onOeffnen === "function" |  | type="button" |

### `src/modules/smart/components/Lage.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `lage.dimension` | 59 | Dimension | data-anker | &lt;li> &lt;div className="lage-dim-kopf"> &lt;span className="lage-dim-ic" aria-hidden="true">{d.i |  |  | data-dimension={d.id}, data-gemessen={gemessen ? "ja" : "nein"} |
| `lage.dimension.zahl` | 65 | Dimension | data-anker | &lt;span> {d.zahl} | gemessen |  |  |
| `lage.dimension.stumm` | 66 | Dimension | data-anker | &lt;span> {tt("nicht gemessen")} | !(gemessen) |  | title={d.grund ? tt(d.grund) : ""} |
| `lage.dimension.oeffnen` | 72 | Dimension | data-anker | &lt;button> {tt("Öffnen")} | onGehZu && d.ziel |  | type="button" |
| `{anker}` | 84 | Stat | data-anker | &lt;div> &lt;b className="sx-stat-n">{ZAHL_FMT(zahl)}&lt;/b> &lt;span className="sx-stat-w">{tt(wort)} |  | oui |  |
| `start.heute` | 96 | Heute | data-anker | &lt;section> &lt;div className="sx-karte-kopf"> &lt;h3 className="sx-h" id="sx-heute-t">&lt;StartIcon  |  |  | aria-labelledby="sx-heute-t" |
| `start.heute.plan` | 99 | Heute | data-anker | &lt;button> {tt("Tagesplan öffnen")} &lt;StartIcon name="pfeil" groesse={16} /> | onPlan |  | type="button" |
| `start.heute.ohne-plan` | 103 | Heute | data-anker | &lt;p> {tt("Für diese Woche ist noch kein Plan angelegt.")} | !h.plan |  |  |
| `start.heute.leer` | 105 | Heute | data-anker | &lt;p> {tt("Heute ist niemand eingeplant.")} | !(!h.plan) · !h.schichten |  |  |
| `start.heute.zahlen` | 107 | Heute | data-anker | &lt;div> &lt;Stat zahl={h.leute} wort={h.leute === 1 ? "Person" : "Leute"} anker="start.heute.le | !(!h.plan) · !(!h.schichten) |  |  |
| `start.heute.leute` | 108 | Heute | prop:anker | &lt;Stat> | !(!h.plan) · !(!h.schichten) |  | zahl={h.leute}, wort={h.leute === 1 ? "Person" : "Leute"} |
| `start.heute.baustellen` | 109 | Heute | prop:anker | &lt;Stat> | !(!h.plan) · !(!h.schichten) |  | zahl={h.baustellen.length}, wort={h.baustellen.length === 1 ? "Baustelle" : "Baustellen"} |
| `start.heute.schichten` | 110 | Heute | prop:anker | &lt;Stat> | !(!h.plan) · !(!h.schichten) |  | zahl={h.schichten}, wort={h.schichten === 1 ? "Schicht" : "Schichten"} |
| `start.heute.beginn` | 111 | Heute | data-anker | &lt;div> &lt;b className="sx-stat-n">{h.beginn}&lt;/b> &lt;span className="sx-stat-w">{tt("erster Begi | !(!h.plan) · !(!h.schichten) · h.beginn |  |  |
| `start.heute.unbestaetigt` | 121 | Heute | data-anker | &lt;span> &lt;i aria-hidden="true" /> {b.unbestaetigt} {tt("unbestätigt")} | !(!h.plan) · !(!h.schichten) · je Element von liste · b.unbestaetigt |  |  |
| `start.heute.baustelle` | 125 | Heute | data-anker | &lt;li> {onPlan ? &lt;button type="button" className="sx-zeile" onClick={onPlan} title={b.namen. | !(!h.plan) · !(!h.schichten) · je Element von liste |  |  |
| `start.erledigen` | 142 | Erledigen | data-anker | &lt;section> &lt;div className="sx-karte-kopf"> &lt;h3 className="sx-h" id="sx-erl-t">&lt;StartIcon na |  |  | aria-labelledby="sx-erl-t" |
| `start.erledigen.meter` | 158 | Erledigen | data-anker | &lt;span> &lt;span className="sx-meter-bahn">&lt;span className="sx-meter-fuell" style={{ inlineSiz | je Element von zeilen · z.meter |  | role="img", aria-label={`${z.meter.wert} / ${z.meter.von} ${tt(z.meter.wort)}`} |
| `start.erledigen.zeile` | 168 | Erledigen | data-anker | &lt;li> {onGehZu ? &lt;button type="button" className="sx-tun-zeile" onClick={() => onGehZu({ vi | je Element von zeilen |  | data-id={z.id} |
| `lage.schirm` | 223 | Lage | data-anker | &lt;section> &lt;header className="lage-kopf sx-kopf" data-anker="lage.kopf"> &lt;div className="sx |  |  |  |
| `lage.kopf` | 224 | Lage | data-anker | &lt;header> &lt;div className="sx-kopf-text"> &lt;p className="sx-wo" data-anker="start.datum"> &lt;St |  |  |  |
| `start.datum` | 226 | Lage | data-anker | &lt;p> &lt;StartIcon name={nachts ? "mond" : "sonne"} groesse={16} /> &lt;span>{startDatum(zeit)}&lt;/ |  |  |  |
| `start.kw` | 229 | Lage | data-anker | &lt;b> {kw} | kw |  |  |
| `start.gruss` | 231 | Lage | data-anker | &lt;h2> {tt(grussFuer(zeit))} {vn ? `, ${vn}` : ""} |  |  |  |
| `start.satz` | 233 | Lage | data-anker | &lt;p> {tt("Heute arbeiten")} &lt;b>{heute.leute}&lt;/b> {tt(heute.leute === 1 ? "Person" : "Leute" | heute && heute.plan && heute.schichten |  |  |
| `start.stand` | 239 | Lage | data-anker | &lt;p> &lt;span className="sx-live" aria-hidden="true" /> {tt("Aktualisiert")} {startStand(zeit) |  |  |  |
| `start.aufgaben` | 250 | Lage | data-anker | &lt;section> &lt;div className="sx-karte-kopf"> &lt;h3 className="sx-h start-aufgaben-kopf" id="sx- |  |  | aria-labelledby="sx-auf-t" |
| `start.aufgaben.zahl` | 253 | Lage | data-anker | &lt;span> {offen} | offen !== null |  |  |
| `lage.nicht-gelesen` | 255 | Lage | data-anker | &lt;p> {tt("Die Warteschlange wurde nicht gelesen.")} | offen === null |  |  |
| `start.kacheln` | 257 | Lage | data-anker | &lt;ul> {gruppen.map((g) => { const ton = SCHWERE_TON[g.schwere] \|\| "info"; const e = g.erste | !(offen === null) · gruppen.length |  | aria-label={tt("Nach Art")} |
| `start.kachel` | 273 | Lage | data-anker | &lt;li> {geh ? &lt;button type="button" className="sx-tun-zeile" data-anker="start.dringend.oeff | !(offen === null) · gruppen.length · je Element von gruppen |  | data-regel={g.regel} |
| `start.dringend.oeffnen` | 274 | Lage | data-anker | &lt;button> {inhalt} | !(offen === null) · gruppen.length · je Element von gruppen · geh |  | type="button" |
| `start.aufgaben.stumm` | 284 | Lage | data-anker | &lt;p> &lt;span className="sm-stumm-t">{tt("Nicht gemessen")}&lt;/span> {" "} {[...new Set(k.stumm. | k && k.gelesen && Array.isArray(k.stumm) && k.stumm.length |  |  |
| `start.alle` | 290 | Lage | data-anker | &lt;details> &lt;summary className="start-alle-knopf sx-alle-knopf" data-anker="start.alle.oeffn |  |  | open={alleAuf} |
| `start.alle.oeffnen` | 292 | Lage | data-anker | &lt;summary> &lt;span>{tt(alleAuf ? "Aufgaben einklappen" : "Alle Aufgaben")}&lt;/span> {offen !==  |  |  |  |
| `lage.kompass` | 296 | Lage | data-anker | &lt;div> &lt;Kompass kompass={l.kompass} titel="Kompass" onGehZu={onGehZu ? (v, anker) => onGehZ |  |  |  |
| `start.mehr` | 307 | Lage | data-anker | &lt;details> &lt;summary className="sx-mehr-knopf">&lt;span className="sx-mehr-t">{tt("Mehr")}&lt;/spa |  |  |  |
| `lage.horizonte` | 310 | Lage | data-anker | &lt;section> &lt;div className="lage-tabs" role="tablist"> {HORIZONTE.map((h) => ( &lt;button key={ |  |  | aria-label={tt("Vorschau")} |
| `lage.horizont` | 313 | Lage | data-anker | &lt;button> &lt;span>{tt(HORIZONT_WORT[h])}&lt;/span> {l.gelesen ? &lt;span className="sm-chip">{l.hor | je Element von HORIZONTE |  | type="button", role="tab", aria-selected={horizont === h}, data-horizont={h} |
| `lage.horizont.leer` | 328 | Lage | data-anker | &lt;p> {tt("Für diesen Horizont steht nichts an.")} | !(!l.gelesen) · !(saetze.length) |  |  |
| `lage.dossiers` | 334 | Lage | data-anker | &lt;section> &lt;h3 className="lage-h">{tt("Deine Dossiers")}&lt;/h3> {dossiers && dossiers.gelesen | typeof onDossiers === "function" |  | aria-label={tt("Deine Dossiers")} |
| `lage.dossiers.oeffnen` | 339 | Lage | data-anker | &lt;button> &lt;span className="lage-dossier-zahl">{dossiers.zahlen[k]}&lt;/span> &lt;span className=" | typeof onDossiers === "function" · dossiers && dossiers.gelesen · je Element von [["offen", "Offen"], ["aufgeschoben", "Aufgeschoben"], ["erledigt", "Erledigt"]] |  | type="button", data-stapel={k} |
| `lage.dimensionen` | 352 | Lage | data-anker | &lt;section> &lt;h3 className="lage-h">{tt("Die sieben Dimensionen")}&lt;/h3> &lt;ul className="lage-d |  |  | aria-label={tt("Die sieben Dimensionen")} |
| `lage.bilanz` | 359 | Lage | data-anker | &lt;section> {bilanz} | bilanz |  |  |
| `lage.auftraege` | 361 | Lage | data-anker | &lt;section> &lt;h3 className="lage-h">{tt("Deine Aufträge an Josan")}&lt;/h3> &lt;p className="lage-b |  |  | aria-label={tt("Deine Aufträge an Josan")} |
| `lage.beruf` | 363 | Lage | data-anker | &lt;p> &lt;JosanMarke /> &lt;span>{tt(berufFuer(drole))}&lt;/span> |  |  |  |

### `src/modules/smart/components/LageMitarbeiter.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `lage-ma-horizont` | 49 | Horizont | data-anker | &lt;li> &lt;span className="lma-h-t">{tt(h.wort)}&lt;/span> {h.stand === LAGE_STAND.NICHT_GELESEN ? |  |  | data-horizont={h.id} |
| `lage-ma-offen` | 59 | Horizont | data-anker | &lt;span> &lt;b>{h.offen ?? h.kompass.punkte.length}&lt;/b> {tt("offen")} | !(h.stand === LAGE_STAND.NICHT_GELESEN) · !(h.stand === LAGE_STAND.LEER) · h.kompass.gelesen \|\| h.unbestaetigt |  |  |
| `lage-ma-punkt` | 71 | Horizont | data-anker | &lt;li> &lt;span aria-hidden="true">{p.ic \|\| "•"}&lt;/span> {tt(p.text \|\| "")} {p.baustelle ? &lt;span | !(h.stand === LAGE_STAND.NICHT_GELESEN) · !(h.stand === LAGE_STAND.LEER) · h.kompass.punkte.length · je Element von h.kompass.punkte.slice(0, MAX_PUNKTE) |  | data-regel={p.regel} |
| `lage-ma-nachweis` | 82 | Horizont | data-anker | &lt;li> &lt;span aria-hidden="true">🔭&lt;/span> {tt((d && d.stueck && d.stueck.name) \|\| "Nachweis") | !(h.stand === LAGE_STAND.NICHT_GELESEN) · !(h.stand === LAGE_STAND.LEER) · h.nachweise.liste.length · je Element von h.nachweise.liste.slice(0, MAX_PUNKTE) |  |  |
| `start.ma.countdown` | 150 | Begruessung | data-anker | &lt;span> {tt(cd.wort)} {cd.wert ? ` ${cd.wert}` : ""} | n · cd |  |  |
| `start.ma` | 170 | Begruessung | data-anker | &lt;section> &lt;header className="sx-kopf sx-kopf-ma"> &lt;div className="sx-kopf-text"> &lt;p classN |  |  |  |
| `start.ma.kw` | 173 | Begruessung | data-anker | &lt;b> {startKw(zeit)} | startKw(zeit) |  |  |
| `start.ma.stand` | 176 | Begruessung | data-anker | &lt;p> &lt;span className="sx-live" aria-hidden="true" /> {tt("Aktualisiert")} {startStand(zeit) |  |  |  |
| `start.ma.naechste` | 181 | Begruessung | data-anker | &lt;button> {naechsteInhalt} | planGelesen · typeof onPlan === "function" |  | type="button" |
| `start.ma.naechste` | 182 | Begruessung | data-anker | &lt;div> {naechsteInhalt} | planGelesen · !(typeof onPlan === "function") |  |  |
| `start.ma.heute` | 183 | Begruessung | data-anker | &lt;section> &lt;div className="sx-karte-kopf"> &lt;h3 className="sx-h" id="sx-ma-tun">&lt;StartIcon n | planGelesen |  | aria-labelledby="sx-ma-tun" |
| `start.ma.tun` | 201 | Begruessung | data-anker | &lt;li> {z.tuer ? &lt;button type="button" className="sx-tun-zeile" onClick={z.tuer}>{inhalt}&lt;/b | planGelesen · tun.length · je Element von tun |  | data-id={z.id} |
| `start.ma.alles` | 207 | Begruessung | data-anker | &lt;p> &lt;StartIcon name="kreishaken" /> {tt(zurUnterschrift && zurUnterschrift.gemessen && Arr | planGelesen · !(tun.length) |  |  |
| `start.ma.ohne-plan` | 212 | Begruessung | data-anker | &lt;p> {tt("Dein Plan wurde noch nicht geladen.")} | !(planGelesen) |  |  |
| `start.ma.woche` | 214 | Begruessung | data-anker | &lt;section> &lt;div className="sx-karte-kopf"> &lt;h3 className="sx-h" id="sx-ma-woche">&lt;StartIcon | woche |  | aria-labelledby="sx-ma-woche" |
| `start.ma.woche.zahl` | 217 | Begruessung | data-anker | &lt;span> {woche.reduce((s, t) => s + t.schichten.length, 0)} | woche |  |  |
| `start.ma.tag` | 223 | Begruessung | data-anker | &lt;li> &lt;span className="sx-tag-kopf">&lt;span className="sx-tag-wt">{t.kurz}&lt;/span>&lt;b className | woche · je Element von woche |  | data-tag={t.tag} |
| `lage-ma` | 246 | LageMitarbeiter | data-anker | &lt;section> &lt;h3 className="lma-t">{tt("Deine Lage")}&lt;/h3> &lt;p className="lma-leer" data-anker | !lage |  |  |
| `lage-ma-stumm` | 248 | LageMitarbeiter | data-anker | &lt;p> {tt("nicht gemessen")} | !lage |  |  |
| `start.ma.mehr` | 254 | LageMitarbeiter | data-anker | &lt;details> &lt;summary className="sx-mehr-knopf">&lt;span className="sx-mehr-t">{tt("Deine Lage") |  |  |  |
| `lage-ma` | 256 | LageMitarbeiter | data-anker | &lt;section> &lt;h3 className="lma-t">{tt("Deine Lage")}&lt;/h3> &lt;ul className="lma-horizonte"> {la |  |  |  |
| `lage-ma-dimension` | 273 | LageMitarbeiter | data-anker | &lt;li> {typeof onDimension === "function" && d.gemessen ? &lt;button type="button" className="l | je Element von lage.dimensionen.filter((d) => d.gemessen \|\| d.grund !== OHNE_QUELLE) |  | data-dimension={d.id}, title={d.gemessen ? (t && t.satz ? tt(t.satz) : "") : tt(d.grund \|\| "")} |
| `lage-ma-dimension-oeffnen` | 277 | LageMitarbeiter | data-anker | &lt;button> {inhalt} | je Element von lage.dimensionen.filter((d) => d.gemessen \|\| d.grund !== OHNE_QUELLE) · typeof onDimension === "function" && d.gemessen |  | type="button" |
| `lage-ma-grund` | 297 | LageMitarbeiter | data-anker | &lt;p> {namen.join(", ")} {" · "} {tt(grund \|\| "nicht gemessen")} | je Element von [...je.entries()] |  |  |

### `src/modules/smart/components/LageZiele.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `lage.ziele` | 26 | LageZieleTafel | data-anker | &lt;section> &lt;h3 className="lage-h">&lt;StartIcon name="ziel" />{tt("Deine Ziele")} &lt;span classN |  |  | aria-label={tt("Deine Ziele")} |
| `lage.ziel` | 32 | LageZieleTafel | data-anker | &lt;li> &lt;b>{z.titel}&lt;/b> &lt;span className="fns">· {tt(z.periode === "tag" ? "heute" : "diese W | je Element von offen.slice(0, 5) |  |  |
| `lage.ziele.oeffnen` | 37 | LageZieleTafel | data-anker | &lt;button> {tt("Alle Ziele öffnen")} | onGehZu |  | type="button" |

## Recettes d'écran (scripts/v10/lauf4/ecran/rezepte)

| Recette | Écran | Portes | Ancres citées | Toutes présentes |
|---|---|---|---|---|
| `tor-bilanzRepository-wochenbildVormerken` | lage | bilanzRepository.wochenbildVormerken | aucune (geh ['lage'], 0 pas CSS) | oui |
| `tor-woerterbuchRepository-ablehnen` | assistent | woerterbuchRepository.ablehnen | `woerterbuch-ablehnen`, `woerterbuch-grund`, `woerterbuch-vorschlag` | oui |
| `tor-woerterbuchRepository-annehmen` | assistent | woerterbuchRepository.annehmen | `woerterbuch-annehmen`, `woerterbuch-vorschlag` | oui |

Les deux recettes Wörterbuch passent par l'écran `assistent` mais citent les ancres de `WoerterbuchSchirm` (relevé KOMMUNIKATION) ; la recette Bilanz s'écrit à la seule arrivée sur `lage` (aucune ancre).

## Lectures Drehbuch par ancre

| Ancre | Lectures | Gestes | Présente | Comment | Du domaine | Écrans |
|---|---|---|---|---|---|---|
| `lage` | 219 | 218 | oui | ANKER-RESOLUTION-LAUF3 -> lage.schirm | oui | lage 219 |
| `dossier.geste` | 46 | 40 | oui | code-anker src/modules/smart/components/DossierSchirm.jsx:220 |  | lage 46 |
| `schale-glocke-panel` | 22 | 22 | oui | code-anker src/modules/notifications/components/NotificationBell.jsx:287 |  | lage › lage 17, lage 5 |
| `assistent.tor` | 16 | 16 | oui | code-anker src/legacy/App.jsx:5969 | oui | assistent 15, telefon-hochformat-474 1 |
| `bilanz` | 16 | 16 | oui | code-anker src/modules/smart/components/BilanzSchirm.jsx:39 | oui | bilanz 15, telefon-hochformat-474 1 |
| `lohn-pruef-ursachen` | 11 | 9 | oui | code-anker src/modules/lohn/components/PruefassistentPanel.jsx:192 | oui | lohnmonat 4, lohn 3, lohnauto 3, loehne 1 |
| `bilanz.tor` | 8 | 7 | oui | code-anker src/modules/smart/components/BilanzWoche.jsx:38 | oui | lage 8 |
| `dossier.tor` | 8 | 7 | oui | code-anker src/legacy/App.jsx:5652 |  | lage 8 |
| `woerterbuch-ablehnen` | 7 | 6 | oui | code-anker src/modules/smart/components/WoerterbuchSchirm.jsx:73 |  | assistent 7 |
| `woerterbuch-annehmen` | 7 | 6 | oui | code-anker src/modules/smart/components/WoerterbuchSchirm.jsx:63 |  | assistent 7 |
| `assistent.befehl` | 5 | 4 | oui | code-anker src/modules/assistent/components/AuftragKarte.jsx:52 | oui | assistent-befehl 3, assistent-heute 1, assistent 1 |
| `lohn-pruef-ursache` | 5 | 5 | oui | code-anker src/modules/lohn/components/PruefassistentPanel.jsx:201 | oui | lohnauto › Prüfassistent 4, lohnauto › Lohnabzüge 1 |
| `assistent.ergebnis` | 4 | 4 | oui | code-anker src/modules/assistent/components/AssistentFrage.jsx:766 | oui | assistent 4 |
| `assistent.kennzahl` | 4 | 4 | oui | code-anker src/modules/assistent/components/RueckmeldungLeiste.jsx:54 | oui | assistent 4 |
| `assistent.quelle` | 4 | 4 | oui | code-anker src/modules/assistent/components/AssistentFrage.jsx:145 | oui | assistent 4 |
| `bilanz-liste` | 4 | 3 | oui | code-anker src/modules/smart/components/BilanzSchirm.jsx:54 | oui | lage › lage 4 |
| `bilanz.woche` | 4 | 2 | oui | code-anker src/modules/smart/components/BilanzWoche.jsx:48 | oui | lage › lage 4 |
| `lage-ma.tor` | 4 | 4 | oui | code-anker src/legacy/App.jsx:19961 | oui | ma-heute 3, ma-tab:heute 1 |
| `lage.dimensionen` | 4 | 4 | oui | code-anker src/modules/smart/components/Lage.jsx:352 | oui | lage › lage 3, lage 1 |
| `assistent.antwort` | 3 | 3 | oui | releve | oui | assistent 3 |
| `josan-band` | 3 | 3 | oui | code-anker src/modules/smart/components/JosanBand.jsx:137 |  | lage 3 |
| `josan-satz` | 3 | 3 | oui | code-anker src/modules/smart/components/JosanBand.jsx:59 | oui | lage 2, entscheidungen 1 |
| `lohn-pruef-gruppierung` | 3 | 3 | oui | code-anker src/modules/lohn/components/PruefassistentPanel.jsx:184 | oui | lohnmonat 1, lohnauto 1, loehne 1 |
| `lohn-pruefassistent` | 3 | 3 | NON | None | oui | lohnauto 2, lohnmonat 1 |
| `schale-glocke` | 3 | 3 | oui | code-anker src/modules/notifications/components/NotificationBell.jsx:235 |  | lage › lage 2, lage 1 |
| `kompass-gfcockpit` | 2 | 2 | oui | code-anker src/modules/koordination/components/GfCockpit.jsx:500 | oui | gfcockpit 2 |
| `lage.dimension` | 2 | 2 | oui | code-anker src/modules/smart/components/Lage.jsx:59 | oui | lage 2 |
| `lage.horizonte` | 2 | 2 | oui | code-anker src/modules/smart/components/Lage.jsx:310 | oui | lage › lage 2 |
| `lage.kompass` | 2 | 2 | oui | code-anker src/modules/smart/components/Lage.jsx:296 | oui | lage › lage 2 |
| `lage.schirm` | 2 | 2 | oui | code-anker src/modules/smart/components/Lage.jsx:223 | oui | lage 2 |
| `assistent.briefing` | 1 | 1 | oui | code-anker src/modules/assistent/components/AssistentFrage.jsx:716 | oui | lage 1 |
| `assistent.eingabe` | 1 | 1 | oui | code-anker src/modules/assistent/components/AssistentFrage.jsx:805 | oui | assistent 1 |
| `assistent.heute.morgen` | 1 | 1 | oui | code-anker src/modules/assistent/components/HeuteReiter.jsx:61 | oui | assistent › assistent-heute 1 |
| `assistent.kennzahl.quelle` | 1 | 1 | oui | code-anker src/modules/assistent/components/RueckmeldungLeiste.jsx:63 | oui | assistent 1 |
| `assistent.satz` | 1 | 1 | oui | code-anker src/modules/assistent/components/AssistentFrage.jsx:123 | oui | assistent 1 |
| `assistent.vorlesen` | 1 | 1 | oui | code-anker src/modules/assistent/components/AssistentFrage.jsx:231 | oui | assistent 1 |
| `bilanz.wochen` | 1 | 1 | oui | code-anker src/modules/smart/components/BilanzWoche.jsx:44 | oui | lage › lage 1 |
| `josan-spaeter` | 1 | 1 | oui | code-anker src/modules/smart/components/JosanBand.jsx:78 | oui | lage 1 |
| `josan-tiroir` | 1 | 1 | oui | code-anker src/modules/smart/components/JosanTiroir.jsx:50 |  | assistent 1 |
| `josan-warum` | 1 | 1 | oui | code-anker src/modules/smart/components/JosanBand.jsx:71 | oui | entscheidungen 1 |
| `lage.bilanz` | 1 | 1 | oui | code-anker src/modules/smart/components/Lage.jsx:359 | oui | lage › lage 1 |
| `lage.dossiers` | 1 | 1 | oui | code-anker src/modules/smart/components/Lage.jsx:334 | oui | lage › lage 1 |
| `lage.kopf` | 1 | 1 | oui | code-anker src/modules/smart/components/Lage.jsx:224 | oui | lage › lage 1 |

### Citations `rezept` des gestes du domaine

| Ancre | Citations | Présente | Comment |
|---|---|---|---|
| `lage` | 68 | oui | ANKER-RESOLUTION-LAUF3 -> lage.schirm |
| `dossier.geste` | 40 | oui | code-anker src/modules/smart/components/DossierSchirm.jsx:220 |
| `bilanz.tor` | 7 | oui | code-anker src/modules/smart/components/BilanzWoche.jsx:38 |
| `dossier.tor` | 6 | oui | code-anker src/legacy/App.jsx:5652 |
| `woerterbuch-ablehnen` | 6 | oui | code-anker src/modules/smart/components/WoerterbuchSchirm.jsx:73 |
| `woerterbuch-annehmen` | 6 | oui | code-anker src/modules/smart/components/WoerterbuchSchirm.jsx:63 |
| `assistent.befehl` | 2 | oui | code-anker src/modules/assistent/components/AuftragKarte.jsx:52 |
| `einsatzleiter-plan-kasten-poser` | 2 | NON | None |
| `assistent.tor` | 1 | oui | code-anker src/legacy/App.jsx:5969 |
| `bilanz` | 1 | oui | code-anker src/modules/smart/components/BilanzSchirm.jsx:39 |
| `einsatzleiter-plan-material-auto` | 1 | oui | code-anker src/legacy/App.jsx:10574 |
| `josan-spaeter` | 1 | oui | code-anker src/modules/smart/components/JosanBand.jsx:78 |
| `lage-ma.tor` | 1 | oui | code-anker src/legacy/App.jsx:19961 |
| `lage.dimensionen` | 1 | oui | code-anker src/modules/smart/components/Lage.jsx:352 |
| `lage.schirm` | 1 | oui | code-anker src/modules/smart/components/Lage.jsx:223 |
| `lohn-pruefassistent` | 1 | NON | None |

Propositions (`rezept.ankerVorschlag`, pas des ancres, hors `fehlend`) : `einsatzleiter-plan-kasten-poser` (2, absente), `assistent-befehl` (1, présente), `assistent-heute` (1, présente), `assistent.stimme` (1, absente), `bilanz` (1, présente), `einsatzleiter-plan-material-auto` (1, présente), `lage` (1, présente), `pruefassistent` (1, absente)

## Absentes à 40211a70b (`fehlend`)

| Ancre | Lectures Drehbuch | Citations rezept | Recettes | Du domaine | Écrans |
|---|---|---|---|---|---|
| `lohn-pruefassistent` | 3 | 1 |  | oui | lohnauto 2, lohnmonat 1 |
| `einsatzleiter-plan-kasten-poser` | 0 | 2 |  | non |  |

- `lohn-pruefassistent` : nom de fiche (seiten-abdeckung), jamais posé ; le Prüfassistent rend `lohn-pruef-*` / `lohn-pa-*`. Absent AVANT : la refonte n'a pas à le créer, mais ne doit pas le compter comme régression.
- `einsatzleiter-plan-kasten-poser` : ancre Dispo (Wochenplan), citée par deux gestes `#deckung` dont le `rezept.schirm` est `assistent` ; absente à 40211a70b (déjà au relevé DISPO).

