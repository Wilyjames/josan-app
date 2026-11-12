# QM — Nichtkonformitäten, Audit-Mappe, Befunde, QM-Freigabe, Lehren, Rückmeldungen — relevé AVANT refonte (révision 40211a70b)

Généré le 2026-11-05 · domaine `QM` · source : `git show 40211a70b:…` / `git archive 40211a70b` uniquement (AST Babel). Données complètes : `QM-AVANT.json` (même dossier).

Usage : après la refonte (canvas v32) de ce domaine, chaque nom ci-dessous doit encore être rendu, au même endroit logique et sous la même condition ; les recettes listées doivent rejouer ; les lectures Drehbuch doivent trouver leur ancre.

## Comptes

| Mesure | Nombre |
|---|---|
| Entrées d'ancre du périmètre (élément × nom) | 256 |
| Noms distincts | 237 |
| … `data-anker` (littéraux, const résolues, expressions) | 196 |
| … `data-testid` / `data-geste` | 6 |
| … posées par prop (`anker=` vers Wert / Geste / Feld / PanelRahmen / Stand) | 54 |
| … dynamiques (gabarit ou `{anker}` de prop) | 10 |
| Recettes d'écran du domaine | 22 |
| … toutes ancres présentes à 40211a70b | 22 |
| Lectures Drehbuch du domaine (sur 13622 au total) | 339 (68 ancres distinctes) |
| … sur une ancre du domaine | 332 |
| … sur un écran du domaine, ancre d'un autre domaine | 7 |
| … dont ancre présente | 333 |
| Citations `rezept.anker`/`schritte` des gestes du domaine | 248 |
| Ancres citées absentes à 40211a70b (`fehlend`) | 3 |

Gabarits dynamiques et leurs instances connues :

- `nk.filter.${f.code}` → `nk.filter.offen`, `nk.filter.wirksamkeit`, `nk.filter.nicht_wirksam`, `nk.filter.geschlossen`, `nk.filter.alle`
- `nk.fehlt.${f}` → `nk.fehlt.bewertung`, `nk.fehlt.sofortmassnahme`, `nk.fehlt.ursache`, `nk.fehlt.ursache_unvollstaendig`, `nk.fehlt.massnahmen`, `nk.fehlt.korrektur`, `nk.fehlt.wirksamkeit`, `nk.fehlt.abschluss`
- `nk.panel.warum.${i + 1}` → `nk.panel.warum.1`, `nk.panel.warum.2`, `nk.panel.warum.3`, `nk.panel.warum.4`, `nk.panel.warum.5`
- `NachfassMarke {anker}` → `nachfassen.marke (défaut)`, `antr.nachgefasst (App.jsx:13541)`, `kraftstoff.anfrage.nachgefasst (LeitstandAnfragen.jsx:498)`

`{anker}` = prop rendue telle quelle par `Wert` / `Geste` / `Feld` / `PanelRahmen` (NkRegister.jsx:107/108/123/549/564), `Stand` (AuditMappe.jsx:88) et `NachfassMarke` (NachfassMarke.jsx:40) : leurs valeurs sont les entrées `prop:anker` du tableau.

## Périmètre

- `src/hooks/useQmQuellen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/legacy/App.jsx` — qmcockpit (Dispo › view qmcockpit : hôte de QmUebersicht) [lignes [[5709, 5709]]]; auditmappe (Dispo › view auditmappe : hôte de AuditMappe) [lignes [[5711, 5712]]]; abweichungen (Dispo › view abweichungen : hôte de NkRegister) [lignes [[6011, 6015]]]; ma-tab:heute (MA › MaAbweichungMelden, hôte) [lignes [[19991, 19991]]]; ma-tab:antr (MA › MaNkErklaerungen, montage) [lignes [[20042, 20042]]] — 4 entrée(s)
- `src/lib/audit/auditMappe.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/audit/db-anforderungen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/audit/kennzahlen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/audit/nichtkonformitaeten.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/audit/nkLage.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/audit/probe.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/audit/quellen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/erfahrung/lehren.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/lib/smart/qmQuellen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/components/AuditMappe.jsx` — auditmappe (Audit-Mappe) — 43 entrée(s)
- `src/modules/audit/components/MaAbweichungMelden.jsx` — ma-tab:heute (Abweichung melden) — 17 entrée(s)
- `src/modules/audit/components/MaNkErklaerungen.jsx` — ma-tab:antr (NK-Erklärungen du MA) — 7 entrée(s)
- `src/modules/audit/components/NachfassMarke.jsx` — partagé (marque de relance : antr / kraftstoff › Leitstand) — 1 entrée(s)
- `src/modules/audit/components/NkRegister.jsx` — abweichungen (Nichtkonformitäten & Maßnahmen : NkRegister) — 89 entrée(s)
- `src/modules/audit/components/QmUebersicht.jsx` — qmcockpit (QM-Übersicht) — 50 entrée(s)
- `src/modules/audit/hooks.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/index.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/maMeldung.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/mappeQuellen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/nachfassen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/nachfassenRepository.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/nkGeste.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/qmLage.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/audit/rechte.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/erfahrung/anker.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx` — Erfahrung / Lehren (carte montée dans LnwTab, MaterialVorschlaege, UnterkunftEntscheidung) — 35 entrée(s)
- `src/modules/erfahrung/hooks.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/erfahrung/lageQuellen.js` — logique / styles / table (aucun rendu) — 0 entrée(s)
- `src/modules/projekte/components/KontrolleVorbereiten.jsx` — kontrolle (PhaseC › KontrolleVorbereiten : bloc version / QM-Freigabe) [lignes [[341, 410]]] — 10 entrée(s)
- `src/modules/projekte/qmFreigabe.js` — logique / styles / table (aucun rendu) — 0 entrée(s)

Écrans : qmcockpit (QM-Übersicht : QmUebersicht — six espaces, phases, faits, relances qm.nachfassen / qm.nachfassen-urlaub) ; abweichungen (Abweichungen & Maßnahmen : NkRegister — file, filtres, dossier NK, gestes nk.geste.*, panneaux nk.panel.*) ; auditmappe (Audit-Mappe : AuditMappe — périmètre, Gleissicherung, Befunde, lacunes, retrait/restauration) ; ma-tab:heute (MaAbweichungMelden : le MA signale une Abweichung) et ma-tab:antr (MaNkErklaerungen : le MA répond à une demande d'explication) ; Erfahrung / Lehren (ErfahrungAbschnitt : carte des leçons montée par LnwTab, MaterialVorschlaege, UnterkunftEntscheidung) ; kontrolle (PhaseC › KontrolleVorbereiten : bloc version + QM-Freigabe, lignes 341-410) ; NachfassMarke (marque de relance partagée, montée par App.jsx:13541 antr et LeitstandAnfragen.jsx:498)

Hors périmètre / recoupements :

- src/modules/statistik/befunde.js (befundRepository) : ses écrans sont Wirtschaft › Befunde (wirtschaft.befund*), relevé CONTROLLING ; ici seulement logique citée
- src/modules/projekte/components/AkteAnsicht.jsx akte.audit-* (Nachweis-Paket de l'Akte) : relevé LN
- src/modules/assistent/components/RueckmeldungLeiste.jsx (Rückmeldung du Josan-Assistent) : relevé ASSISTENZ ; src/modules/bestaetigung/rueck*.js (Rückmeldung de la semaine du MA) : relevé DISPO
- Les NK lues ailleurs (BaustellenPostfach, GfCockpit, TeamleiterBereich) : relevés FUHRPARK/LN, KOORDINATION, ASSISTENZ ; leurs ancres ne sont pas NK-spécifiques
- Entrées de menu QUALITÄT (App.jsx:3497 qmcockpit / abweichungen / auditmappe) : rendues par la coque (nav.*), relevé COQUE ; src/lib/tutorial/kapitel/qm.js : tutorial.*, relevé COQUE
- erfahrung.wirt : porte posée par chaque hôte autour de la carte (LnwTab.jsx:510, MaterialVorschlaege, UnterkunftEntscheidung), relevés LN / MATERIAL ; comptée présente ici
- MaAbweichungMelden.jsx, MaNkErklaerungen.jsx et heute.abweichung.tor (App.jsx:19991) : aussi au relevé MAAPP
- NachfassMarke.jsx : aussi au relevé KOORDINATION
- KontrolleVorbereiten.jsx (kontrolle.freigabe / kontrolle.freigeben / kontrolle.freigabe-zurueckziehen) : aussi au relevé DISPO

Méthode : git archive 40211a70b (src) puis AST @babel/parser : attributs data-anker / data-testid / data-geste, props anker= passées à un composant qui les rend (Wert, Geste, Feld, PanelRahmen, Stand) ; identifiants const résolus, gabarits gardés tels quels (dynamisch) avec leurs instances connues (instanzen). bedingung = chaîne des && / ?: / if / .map englobants jusqu'au composant (heuristique, à relire au fichier:ligne).

Existence : présente à 40211a70b = nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur le git archive de 40211a70b (3345 noms), ou nom/instance du relevé du domaine, ou gabarit dynamique du domaine, ou résolution docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json vers une ancre présente. Un sélecteur [data-anker="X"]… est ramené à X.

Domaine : recette : schirm ∈ {qmcockpit, abweichungen, auditmappe} ou cite une ancre du domaine (nom, gabarit, préfixe nk. qm. qmcockpit auditmappe abweichungen ma.abweichung ma.nk- erfahrung. nachfassen. kontrolle.freigabe/freigeben heute.abweichung hoch474-qmcockpit/abweichungen/auditmappe). Drehbuch : lesen[] dont l'ancre est du domaine ou dont la tête de schirm est qmcockpit, abweichungen, auditmappe, qm-uebersicht, nk-register, ma-abweichung.

## Ancres (exhaustif)


### `src/legacy/App.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `qmcockpit.tor` | 5709 | Dispo | data-anker | &lt;div> &lt;QmUebersicht welt={menueWelt} profil={drole} onGehZu={(v)=>go(v)} anfragen={bilanzL | view==="qmcockpit" |  |  |
| `auditmappe.tor` | 5711 | Dispo | data-anker | &lt;div> &lt;AuditMappe drole={drole} schreibRechte={(data.stammdaten&&data.stammdaten.schreibre | view==="auditmappe" |  |  |
| `abweichungen.tor` | 6011 | Dispo | data-anker | &lt;div> &lt;NkRegister drole={drole} person={akteurPerson(verlaufAkteur())?{name:akteurPerson(v | view==="abweichungen" |  |  |
| `heute.abweichung.tor` | 19991 | MA | data-anker | &lt;div> &lt;MaAbweichungMelden me={me} weeks={data.weeks} toast={toast} nurLesen={nurLesen}/> | tab==="heute"&&!maDokId |  |  |

### `src/modules/audit/components/AuditMappe.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `{anker}` | 88 | Stand | data-anker | &lt;span> {tt(kurz \|\| STAND_WORT[stand] \|\| "nicht gemessen")} |  | oui | data-stand={stand} |
| `auditmappe.gleis` | 145 | GleisFormular | data-anker | &lt;div> &lt;b className="amp-gleis-t">{tt("Gleissicherung")}&lt;/b> &lt;div className="amp-felder"> &lt; |  |  |  |
| `auditmappe.gleis.erwartet` | 150 | GleisFormular | data-anker | &lt;JosanWahl> &lt;option value="">{tt("nicht gemessen")}&lt;/option> {SICHERUNGSPLAN_FORMEN.map((f |  |  | value={sp.erwartet}, disabled={!darf} |
| `auditmappe.gleis.vorhanden` | 159 | GleisFormular | data-anker | &lt;JosanWahl> &lt;option value="">{tt("fehlt")}&lt;/option> {SICHERUNGSPLAN_FORMEN.map((f) => &lt;opt |  |  | value={sp.vorhanden}, disabled={!darf} |
| `auditmappe.gleis.falscheform` | 168 | GleisFormular | data-anker | &lt;p> {tt("Vorhanden")} : {spd.vorhanden} · {tt("Gefordert")} : {spd.erwartet} | spd && spd.stand === "falsche_form" |  |  |
| `auditmappe.gleis.posten` | 173 | GleisFormular | data-anker | &lt;ul> {posten.map((p, i) => { const u = urteil(i); return ( &lt;li key={p.id \|\| i} className=" |  |  |  |
| `auditmappe.gleis.person` | 177 | GleisFormular | data-anker | &lt;li> &lt;input className="amp-inp" value={p.name \|\| ""} disabled={!darf} aria-label={tt("Name | je Element von posten |  |  |
| `auditmappe.gleis.urteil` | 200 | GleisFormular | data-anker | &lt;span> &lt;span data-stand={u.fortbildung}>{tt(FORTBILDUNG_WORT[u.fortbildung] \|\| "nicht geme | je Element von posten · u |  |  |
| `auditmappe.gleis.hinzufuegen` | 218 | GleisFormular | data-anker | &lt;button> {tt("Person hinzufügen")} | darf |  | type="button" |
| `auditmappe.gleis.speichern` | 222 | GleisFormular | data-anker | &lt;button> {tt("Speichern")} | darf |  | type="button", disabled={busy} |
| `auditmappe.schirm` | 309 | AuditMappe | data-anker | &lt;div> &lt;div className="amp-stumm" data-anker="auditmappe.ungelesen"> &lt;b>{tt("Audit-Mappe")} | mappenQ.isError |  |  |
| `auditmappe.ungelesen` | 310 | AuditMappe | data-anker | &lt;div> &lt;b>{tt("Audit-Mappe")}&lt;/b> &lt;em>{tt("nicht gelesen")}&lt;/em> | mappenQ.isError |  |  |
| `auditmappe.schirm` | 318 | AuditMappe | data-anker | &lt;div> &lt;p className="amp-leer" data-anker="auditmappe.laedt">{tt("Wird geladen …")}&lt;/p> | !mappen |  |  |
| `auditmappe.laedt` | 319 | AuditMappe | data-anker | &lt;p> {tt("Wird geladen …")} | !mappen |  |  |
| `auditmappe.schirm` | 325 | AuditMappe | data-anker | &lt;div> &lt;header className="amp-kopf" data-anker="auditmappe.kopf"> &lt;h3 className="amp-h3"> { |  |  |  |
| `auditmappe.kopf` | 326 | AuditMappe | data-anker | &lt;header> &lt;h3 className="amp-h3"> {tt("Audit-Mappe")} &lt;span className="amp-info" tabIndex={ |  |  |  |
| `auditmappe.wahl` | 335 | AuditMappe | data-anker | &lt;JosanWahl> {mappen.map((m) => &lt;option key={m.id} value={m.id}>{m.titel}&lt;/option>)} | mappen.length |  | value={mappe ? mappe.id : ""}, aria-label={tt("Audit-Mappe")} |
| `auditmappe.version` | 341 | AuditMappe | data-anker | &lt;span> {tt("Version")} {mappe.version} | mappe |  |  |
| `auditmappe.meldung` | 347 | AuditMappe | data-anker | &lt;p> {meldung} | meldung |  | role="alert" |
| `auditmappe.nurlesen` | 348 | AuditMappe | data-anker | &lt;p> {grund} | !darf |  |  |
| `auditmappe.anlegen` | 351 | AuditMappe | data-anker | &lt;div> &lt;input className="amp-inp" value={titel} placeholder={tt("Titel")} aria-label={tt("T | darf |  |  |
| `auditmappe.zurueckgezogen` | 361 | AuditMappe | data-anker | &lt;div> {tt("Zurückgezogen")} : {mappe.zurueckgezogen.grund} {darf ? &lt;button type="button" c | mappe && mappe.zurueckgezogen |  |  |
| `auditmappe.wiederherstellen` | 364 | AuditMappe | data-anker | &lt;button> {tt("Wiederherstellen")} | mappe && mappe.zurueckgezogen · darf |  | type="button", disabled={busy} |
| `auditmappe.zurueckziehen` | 372 | AuditMappe | data-anker | &lt;details> &lt;summary>{tt("Audit-Mappe zurückziehen")}&lt;/summary> &lt;div className="amp-anlegen" | darfHier |  |  |
| `auditmappe.leer` | 389 | AuditMappe | data-anker | &lt;p> {tt("Noch keine Audit-Mappe angelegt.")} | !mappe |  |  |
| `auditmappe.umfang` | 391 | AuditMappe | data-anker | &lt;section> &lt;h4 className="amp-h4">&lt;span className="amp-n" aria-hidden="true">1&lt;/span>{tt("U | !(!mappe) |  |  |
| `auditmappe.umfang.stand` | 394 | AuditMappe | data-anker | &lt;p> {mappe.baustellen.map((b) => b.aNummer).join(", ")} {mappe.umfang.graine ? &lt;span class | !(!mappe) · mappe.umfang |  |  |
| `auditmappe.projekte.ungelesen` | 402 | AuditMappe | data-anker | &lt;p> {tt("Projekte")} · {tt("nicht gelesen")} | !(!mappe) · baustellen === null |  |  |
| `auditmappe.graine.neu` | 425 | AuditMappe | data-anker | &lt;button> {tt("Neu")} | !(!mappe) · darfHier && baustellen !== null |  | type="button" |
| `auditmappe.ziehen` | 429 | AuditMappe | data-anker | &lt;button> {tt("Umfang festlegen")} | !(!mappe) · darfHier && baustellen !== null |  | type="button", disabled={busy \|\| baustellen === undefined}, title={busy \|\| baustellen === undefined ? tt("Wird gelad |
| `auditmappe.kette` | 438 | AuditMappe | data-anker | &lt;section> &lt;h4 className="amp-h4">&lt;span className="amp-n" aria-hidden="true">2&lt;/span>{tt("N | !(!mappe) |  |  |
| `auditmappe.baustelle` | 450 | AuditMappe | data-anker | &lt;li> &lt;button type="button" className="amp-bs-kopf" aria-expanded={auf} data-anker="auditma | !(!mappe) · je Element von ketten |  | data-anummer={k.aNummer} |
| `auditmappe.baustelle.oeffnen` | 451 | AuditMappe | data-anker | &lt;button> &lt;b className="amp-bs-t">{k.aNummer}{k.baustelle ? " · " + k.baustelle : ""}&lt;/b> &lt; | !(!mappe) · je Element von ketten |  | type="button", aria-expanded={auf} |
| `auditmappe.glied` | 464 | AuditMappe | data-anker | &lt;li> &lt;span className="amp-glied-t">{tt(g.wort)}&lt;/span> &lt;Stand stand={g.stand} kurz={g.kurz | !(!mappe) · je Element von ketten · auf · je Element von k.glieder |  | data-glied={g.code} |
| `auditmappe.glied.stand` | 466 | AuditMappe | prop:anker | &lt;Stand> | !(!mappe) · je Element von ketten · auf · je Element von k.glieder |  | stand={g.stand}, kurz={g.kurz} |
| `auditmappe.glied.setzen` | 471 | AuditMappe | data-anker | &lt;JosanWahl> {Object.values(MAILLON_STAND).map((s) => &lt;option key={s} value={s}>{tt(STAND_W | !(!mappe) · je Element von ketten · auf · je Element von k.glieder · darfHier && g.herkunft !== "gemessen" |  | value={g.stand}, disabled={busy}, aria-label={tt(g.wort)} |
| `auditmappe.luecken` | 495 | AuditMappe | data-anker | &lt;section> &lt;h4 className="amp-h4">&lt;span className="amp-n" aria-hidden="true">3&lt;/span>{tt("L | !(!mappe) |  |  |
| `auditmappe.luecke` | 501 | AuditMappe | data-anker | &lt;li> &lt;b>{l.aNummer}&lt;/b> &lt;span className="amp-glied-t">{tt(l.wort)}&lt;/span> &lt;Stand stand={l. | !(!mappe) · !(!lueckenListe.length) · je Element von lueckenListe |  |  |
| `auditmappe.luecke.stand` | 504 | AuditMappe | prop:anker | &lt;Stand> | !(!mappe) · !(!lueckenListe.length) · je Element von lueckenListe |  | stand={l.stand} |
| `auditmappe.paket` | 510 | AuditMappe | data-anker | &lt;section> &lt;h4 className="amp-h4">&lt;span className="amp-n" aria-hidden="true">4&lt;/span>{tt("N | !(!mappe) |  |  |
| `auditmappe.paket.summe` | 513 | AuditMappe | data-anker | &lt;div> &lt;span className="amp-z">{pakete.summe.baustellen}&lt;/span> &lt;span>{tt("Baustellen")}&lt;/s | !(!mappe) · pakete |  |  |
| `auditmappe.paket.datencenter` | 522 | AuditMappe | data-anker | &lt;button> {tt("Zum Datencenter")} | !(!mappe) · onGehZu |  | type="button" |
| `auditmappe.versionen` | 526 | AuditMappe | data-anker | &lt;details> &lt;summary>{tt("Versionen")}&lt;/summary> &lt;ol className="amp-liste"> {mappe.versionen | !(!mappe) · mappe.versionen.length |  |  |

### `src/modules/audit/components/MaAbweichungMelden.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `ma.abweichung` | 154 | MaAbweichungMelden | data-anker | &lt;div> &lt;div className="mam-kopf"> &lt;b className="mam-t">{tt("Abweichung melden")}&lt;/b> &lt;span  |  |  |  |
| `ma.abweichung.zahl` | 157 | MaAbweichungMelden | data-anker | &lt;span> {meine.length} |  |  |  |
| `ma.abweichung.oeffnen` | 164 | MaAbweichungMelden | data-anker | &lt;button> {tt("Abweichung melden")} | !offen |  | type="button", disabled={nurLesen}, title={nurLesen ? tt("Nur-Lese-Modus: nichts wird geschrieben.") : ""} |
| `ma.abweichung.panel` | 169 | MaAbweichungMelden | data-anker | &lt;div> &lt;label className="mam-feld" data-anker="ma.abweichung.was"> &lt;span className="mam-fel | !(!offen) |  |  |
| `ma.abweichung.was` | 170 | MaAbweichungMelden | data-anker | &lt;label> &lt;span className="mam-feld-l">{tt("Was ist passiert?")}&lt;/span> &lt;input className="ma | !(!offen) |  |  |
| `ma.abweichung.wo` | 176 | MaAbweichungMelden | data-anker | &lt;label> &lt;span className="mam-feld-l">{tt("Wo?")}&lt;/span> &lt;input className="mam-inp" type="t | !(!offen) |  |  |
| `ma.abweichung.wo-quelle` | 187 | MaAbweichungMelden | data-anker | &lt;em> {tt("Aus deiner heutigen Schicht übernommen.")} | !(!offen) · vorschlag && ort === null |  |  |
| `ma.abweichung.wann` | 192 | MaAbweichungMelden | data-anker | &lt;label> &lt;span className="mam-feld-l">{tt("Wann?")}&lt;/span> &lt;DatumFeld className="mam-inp" v | !(!offen) |  |  |
| `ma.abweichung.text` | 197 | MaAbweichungMelden | data-anker | &lt;label> &lt;span className="mam-feld-l">{tt("Beschreibung")}&lt;/span> &lt;textarea className="mam- | !(!offen) |  |  |
| `ma.abweichung.foto` | 205 | MaAbweichungMelden | data-anker | &lt;label> &lt;span className="mam-feld-l">{tt("Foto (freiwillig)")}&lt;/span> &lt;input className="ma | !(!offen) · typeof onFoto === "function" |  |  |
| `ma.abweichung.abbrechen` | 215 | MaAbweichungMelden | data-anker | &lt;button> {tt("Abbrechen")} | !(!offen) |  | type="button", disabled={busy} |
| `ma.abweichung.senden` | 217 | MaAbweichungMelden | data-anker | &lt;button> {tt("Melden")} | !(!offen) |  | type="button", disabled={busy \|\| !kannSenden}, title={kannSenden ? "" : tt(grund)} |
| `ma.abweichung.meine` | 226 | MaAbweichungMelden | data-anker | &lt;div> {!gelesen ? &lt;p className="mam-leer" data-anker="ma.abweichung.ungelesen">{tt("nicht  |  |  |  |
| `ma.abweichung.ungelesen` | 228 | MaAbweichungMelden | data-anker | &lt;p> {tt("nicht gemessen")} | !gelesen |  |  |
| `ma.abweichung.keine` | 230 | MaAbweichungMelden | data-anker | &lt;p> {tt("Du hast noch nichts gemeldet.")} | !(!gelesen) · meine.length === 0 |  |  |
| `ma.abweichung.fall` | 233 | MaAbweichungMelden | data-anker | &lt;div> &lt;b className="mam-fall-t">{txt(n.titel)}&lt;/b> &lt;span className="mam-fall-o">{txt(n.zie | !(!gelesen) · !(meine.length === 0) · je Element von meine |  |  |
| `ma.abweichung.stand` | 236 | MaAbweichungMelden | data-anker | &lt;span> {tt(STATUS_WORT[nkStatus(n)] \|\| nkStatus(n))} | !(!gelesen) · !(meine.length === 0) · je Element von meine |  | data-stand={nkStatus(n)} |

### `src/modules/audit/components/MaNkErklaerungen.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `ma.nk-erklaerungen-ungelesen` | 44 | MaNkErklaerungen | data-anker | &lt;section> &lt;h3>{tt("Deine Erklärung ist gefragt")}&lt;/h3> &lt;p className="hint" role="alert">{t | q.isError |  |  |
| `ma.nk-erklaerungen` | 66 | MaNkErklaerungen | data-anker | &lt;section> &lt;h3>{tt("Deine Erklärung ist gefragt")}&lt;/h3> &lt;p className="hint">{tt("Das ist ke |  |  |  |
| `ma.nk-erklaerung-refus` | 69 | MaNkErklaerungen | data-anker | &lt;p> {tt(refus)} | refus |  | role="alert" |
| `ma.nk-erklaerung` | 71 | MaNkErklaerungen | data-anker | &lt;div> &lt;div className="kf-item-h">&lt;b className="kf-item-t">{x.titel}&lt;/b>&lt;/div> &lt;div classNa | je Element von liste |  | data-erklaerung={x.erklaerungId} |
| `ma.nk-erklaerung-gegeben` | 75 | MaNkErklaerungen | data-anker | &lt;div> ✓ {x.antwort} | je Element von liste · x.antwortAm |  |  |
| `ma.nk-erklaerung-text` | 77 | MaNkErklaerungen | data-anker | &lt;textarea> | je Element von liste · !(x.antwortAm) |  | rows={3}, value={text[x.erklaerungId] \|\| ""}, aria-label={tt("Deine Erklärung")}, disabled={nurLesen} |
| `ma.nk-erklaerung-senden` | 81 | MaNkErklaerungen | data-anker | &lt;button> {tt("Erklärung senden")} | je Element von liste · !(x.antwortAm) |  | type="button", disabled={nurLesen \|\| laeuft !== "" \|\| !(text[x.erklaerungId] \|\| "").trim()}, title={nurLesen ? tt( |

### `src/modules/audit/components/NachfassMarke.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `{anker}` | 40 | NachfassMarke | data-anker | &lt;span> 🔔 {tt("Nachgefasst")} · {tsLabel(eintrag.ts)} {eintrag.autor ? ` · ${eintrag.autor} |  | oui | data-nachgefasst={eintrag.ts} |

### `src/modules/audit/components/NkRegister.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `{anker}` | 107 | Wert | data-anker | &lt;span> {v} | v | oui |  |
| `{anker}` | 108 | Wert | data-anker | &lt;span> {tt("zu ergänzen")} |  | oui |  |
| `{anker}` | 120 | Geste | data-anker | &lt;button> {tt(wort)} |  | oui | type="button", disabled={!erlaubt \|\| busy}, title={grund} |
| `nk.schirm` | 220 | NkRegister | data-anker | &lt;div> &lt;header className="nk-kopf" data-anker="nk.kopf"> &lt;h3 className="nk-h3"> {tt("Abweic |  |  |  |
| `nk.kopf` | 221 | NkRegister | data-anker | &lt;header> &lt;h3 className="nk-h3"> {tt("Abweichungen & Maßnahmen")} &lt;span className="nk-info" |  |  |  |
| `nk.filter` | 229 | NkRegister | data-anker | &lt;nav> {FILTER.map((f) => ( &lt;button key={f.code} type="button" className={`nk-f${filter === |  |  | aria-label={tt("Abweichungen filtern")} |
| `nk.filter.${f.code}` | 231 | NkRegister | data-anker | &lt;button> &lt;span>{tt(f.wort)}&lt;/span> {zaehler ? &lt;span className="nk-f-z">{zaehler[f.code]}&lt;/ | je Element von FILTER | oui | type="button", aria-pressed={filter === f.code} |
| `nk.geste.erfassen` | 247 | NkRegister | prop:anker | &lt;Geste> |  |  | wort="Abweichung erfassen", stark=true, titel={tt("Eine Abweichung in das Register aufnehmen — aus einer Kontrolle, eine |
| `nk.refus` | 259 | NkRegister | data-anker | &lt;div> &lt;b>{tt("Abgelehnt")}&lt;/b> &lt;span>{tt(refus.text)}&lt;/span> {refus.grund ? &lt;span classNam | refus |  | role="alert", data-code={refus.code} |
| `nk.ungelesen` | 277 | NkRegister | data-anker | &lt;div> &lt;span className="nk-stumm-t">{tt("Register der Abweichungen")}&lt;/span> &lt;em className= | !gelesen |  |  |
| `nk.liste` | 282 | NkRegister | data-anker | &lt;ul> {sichtbar.map((n) => ( &lt;Dossier key={n.id} n={n} drole={drole} schreibRechte={schreib | !(!gelesen) · sichtbar.length |  |  |
| `nk.leer` | 303 | NkRegister | data-anker | &lt;p> {tt("Das Register wurde gelesen: zu diesem Filter steht nichts offen.")} | !(!gelesen) · !(sichtbar.length) |  |  |
| `nk.dossier` | 321 | Dossier | data-anker | &lt;li> &lt;div className="nk-d-kopf"> &lt;b className="nk-d-t">{n.titel}&lt;/b> &lt;span className="nk-p |  |  | data-nk={n.id}, data-stand={stand} |
| `nk.status` | 325 | Dossier | data-anker | &lt;span> {tt(STATUS_WORT[stand] \|\| stand)} |  |  |  |
| `nk.herkunft` | 329 | Dossier | data-anker | &lt;div> &lt;span>{tt(NK_HERKUNFT[n.herkunft && n.herkunft.art] \|\| "")}&lt;/span> {n.ziel && n.ziel |  |  |  |
| `nk.ergaenzungen` | 341 | Dossier | data-anker | &lt;ul> {n.ergaenzungen.map((e, i) => ( &lt;li key={i} className="nk-m" data-anker="nk.ergaenzun | Array.isArray(n.ergaenzungen) && n.ergaenzungen.length |  |  |
| `nk.ergaenzung` | 343 | Dossier | data-anker | &lt;li> &lt;span>&lt;b>{e.von \|\| ""}&lt;/b>{" · "}{tag(e.am)}&lt;/span> &lt;span className="nk-m-t">{e.besch | Array.isArray(n.ergaenzungen) && n.ergaenzungen.length · je Element von n.ergaenzungen |  |  |
| `nk.schwere` | 354 | Dossier | prop:anker | &lt;Wert> |  |  | wert={n.bewertung ? tt(SCHWERE_WORT[n.bewertung.schwere] \|\| n.bewertung.schwere) : ""… |
| `nk.wesentlich` | 361 | Dossier | data-anker | &lt;span> {tt("Ja")} | n.bewertung && n.bewertung.wesentlich === true |  |  |
| `nk.wesentlich` | 363 | Dossier | data-anker | &lt;span> {tt("Nein")} | !(n.bewertung && n.bewertung.wesentlich === true) · n.bewertung && n.bewertung.wesentlich === false |  |  |
| `nk.wesentlich` | 364 | Dossier | data-anker | &lt;span> {tt("zu ergänzen")} | !(n.bewertung && n.bewertung.wesentlich === true) · !(n.bewertung && n.bewertung.wesentlich === false) |  |  |
| `nk.sofort` | 369 | Dossier | prop:anker | &lt;Wert> |  |  | wert={n.sofortmassnahme ? n.sofortmassnahme.text : ""} |
| `nk.wirksamkeit` | 375 | Dossier | data-anker | &lt;span> {tt(nkWirksamkeitWort(n))} | n.wirksamkeit |  |  |
| `nk.wirksamkeit` | 378 | Dossier | data-anker | &lt;span> {tt("Nicht geprüft")} | !(n.wirksamkeit) |  |  |
| `nk.fehlt` | 387 | Dossier | data-anker | &lt;div> {fehlt.map((f) => ( &lt;span key={f} className="nk-fehlt-p" data-anker={`nk.fehlt.${f}` | fehlt.length |  |  |
| `nk.fehlt.${f}` | 389 | Dossier | data-anker | &lt;span> {tt(FEHLT_WORT[f] \|\| f)} | fehlt.length · je Element von fehlt | oui |  |
| `nk.massnahmen` | 397 | Dossier | data-anker | &lt;ul> {massnahmen.map((m) => ( &lt;li key={m.id} className="nk-m" data-anker="nk.massnahme" da | massnahmen.length |  |  |
| `nk.massnahme` | 399 | Dossier | data-anker | &lt;li> &lt;span className="nk-m-art">{tt(ART_WORT[m.art] \|\| m.art)}&lt;/span> &lt;span className="nk- | massnahmen.length · je Element von massnahmen |  | data-massnahme={m.id} |
| `nk.massnahme.stand` | 404 | Dossier | data-anker | &lt;span> {tt(m.gemeldetAm ? "Erledigt gemeldet" : "Offen")} | massnahmen.length · je Element von massnahmen |  |  |
| `nk.geste.korrektur` | 408 | Dossier | prop:anker | &lt;Geste> | massnahmen.length · je Element von massnahmen · !m.gemeldetAm && !geschlossen |  | wort="Erledigt melden", titel={tt("Melden, dass diese Maßnahme durchgeführt wurde. Das schließt das Dossier ni…, bereich |
| `nk.geste.zuruecknehmen` | 414 | Dossier | prop:anker | &lt;Geste> | massnahmen.length · je Element von massnahmen · !geschlossen |  | wort="Zurückziehen", titel={tt("Diese Maßnahme zurückziehen — mit Grund.")}, bereich={NK_BEREICH.massnahme}, drole={drol |
| `nk.erklaerungen` | 431 | Dossier | data-anker | &lt;ul> {n.erklaerungen.map((e) => ( &lt;li key={e.id} className="nk-m" data-anker="nk.erklaerun | Array.isArray(n.erklaerungen) && n.erklaerungen.length |  |  |
| `nk.erklaerung` | 433 | Dossier | data-anker | &lt;li> &lt;span>&lt;b>{e.name \|\| e.maId}&lt;/b>{" · "}{e.frage}&lt;/span> {e.zurueckgezogenAm ? &lt;span cl | Array.isArray(n.erklaerungen) && n.erklaerungen.length · je Element von n.erklaerungen |  | data-erklaerung={e.id} |
| `nk.erklaerung.zurueckgezogen` | 436 | Dossier | data-anker | &lt;span> {tt("Zurückgezogen")} {e.zurueckgezogenGrund ? " · " + e.zurueckgezogenGrund : ""} | Array.isArray(n.erklaerungen) && n.erklaerungen.length · je Element von n.erklaerungen · e.zurueckgezogenAm |  |  |
| `nk.erklaerung.antwort` | 439 | Dossier | data-anker | &lt;span> {e.antwort} | Array.isArray(n.erklaerungen) && n.erklaerungen.length · je Element von n.erklaerungen · !(e.zurueckgezogenAm) · e.antwortAm |  |  |
| `nk.erklaerung.offen` | 440 | Dossier | data-anker | &lt;span> {tt("Antwort ausstehend")} | Array.isArray(n.erklaerungen) && n.erklaerungen.length · je Element von n.erklaerungen · !(e.zurueckgezogenAm) · !(e.antwortAm) |  |  |
| `nk.geste.erklaerung-zurueck` | 442 | Dossier | prop:anker | &lt;Geste> | Array.isArray(n.erklaerungen) && n.erklaerungen.length · je Element von n.erklaerungen · !geschlossen && !e.antwortAm && !e.zurueckgezogenAm |  | wort="Frage zurückziehen", titel={tt("Die Frage zurückziehen — mit Grund. Sie bleibt im Dossier, als zurückgezoge…, bere |
| `nk.geste.bewerten` | 454 | Dossier | prop:anker | &lt;Geste> | !geschlossen && !n.bewertung |  | wort="Bewerten", stark=true, titel={tt("Schwere und Wesentlichkeit im Sinne des Auftraggebers festhalten.")}, bereich={N |
| `nk.geste.sofort` | 460 | Dossier | prop:anker | &lt;Geste> | !geschlossen && !n.sofortmassnahme |  | wort="Sofortmaßnahme", titel={tt("Was wurde sofort getan, um den Zustand zu beenden?")}, bereich={NK_BEREICH.massnahme}, |
| `nk.geste.ursache` | 466 | Dossier | prop:anker | &lt;Geste> | !geschlossen |  | wort="Ursachen festhalten", titel={tt("Die fünf Warum, geschrieben. Eine Ursachenanalyse ohne Worte ist keine.")}, berei |
| `nk.geste.erklaerung` | 472 | Dossier | prop:anker | &lt;Geste> | !geschlossen |  | wort="Erklärung anfordern", titel={tt("Eine Person um ihre Erklärung bitten. Das ist keine Sanktion: sie erklärt, …, ber |
| `nk.geste.massnahme` | 478 | Dossier | prop:anker | &lt;Geste> | !geschlossen |  | wort="Maßnahme hinzufügen", titel={tt("Eine Korrektur oder Vorbeugung mit verantwortlicher Person und Frist.")}, bereich |
| `nk.geste.wirksamkeit` | 495 | Dossier | prop:anker | &lt;Geste> | !geschlossen && (!n.wirksamkeit \|\| n.wirksamkeit.wirksam !== true) && nkAlleMassnahmenGemeldet(n) |  | wort="Wirksamkeit prüfen", stark=true, titel={tt("Mit Nachweis festhalten, ob die Maßnahme gewirkt hat — sie kann auch N |
| `nk.wirksamkeit-wartet` | 507 | Dossier | data-anker | &lt;span> {tt("Wirksamkeit prüfbar, sobald alle Maßnahmen erledigt gemeldet sind — offen bei: | !geschlossen && (!n.wirksamkeit \|\| n.wirksamkeit.wirksam !== true) && !nkAlleMassnahmenGemeldet(n) && nkSichtbareMassnahmen(n).length |  |  |
| `nk.geste.schliessen` | 513 | Dossier | prop:anker | &lt;Geste> | !geschlossen |  | wort="Dossier schließen", titel={tt("Schließen — nur mit bestätigter Wirksamkeit. Eine gemeldete Korrektur reich…, berei |
| `nk.geste.wiedereroeffnen` | 517 | Dossier | prop:anker | &lt;Geste> | !(!geschlossen) |  | wort="Wieder öffnen", titel={tt("Ein geschlossenes Dossier wieder öffnen — mit Grund.")}, bereich={NK_BEREICH.abschluss} |
| `{anker}` | 549 | Feld | data-anker | &lt;label> &lt;span className="nk-feld-l">{tt(label)}&lt;/span> {children} |  | oui |  |
| `{anker}` | 564 | PanelRahmen | data-anker | &lt;div> &lt;b className="nk-panel-t">{tt(titel)}&lt;/b> {children} &lt;div className="nk-panel-akt">  |  | oui |  |
| `nk.panel.abbrechen` | 568 | PanelRahmen | data-anker | &lt;button> {tt("Abbrechen")} |  |  | type="button", disabled={busy} |
| `nk.panel.senden` | 570 | PanelRahmen | data-anker | &lt;button> {tt(senden)} |  |  | type="button", disabled={busy \|\| !kannSenden}, title={kannSenden ? "" : tt(grund)} |
| `nk.panel.bewerten` | 595 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Schwere" anker="nk.panel.schwere"> &lt;JosanWahl className="nk-inp | geste === "bewerten" |  | titel="Bewerten", senden="Bewertung festhalten", busy={busy}, kannSenden={!!schwere && wesentlich !== ""}, grund="Schwer |
| `nk.panel.schwere` | 601 | GestenPanel | prop:anker | &lt;Feld> &lt;JosanWahl className="nk-inp" value={schwere} onChange={(e) => setSchwere(e.target. | geste === "bewerten" |  | label="Schwere" |
| `nk.panel.wesentlich` | 607 | GestenPanel | prop:anker | &lt;Feld> &lt;JosanWahl className="nk-inp" value={wesentlich} onChange={(e) => setWesentlich(e.t | geste === "bewerten" |  | label="Wesentlich im Sinne des Auftraggebers" |
| `nk.panel.begruendung` | 614 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={begruendung} onChange={(e) => setBegru | geste === "bewerten" |  | label="Begründung" |
| `nk.panel.sofort` | 624 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Was wurde sofort getan?" anker="nk.panel.sofort-text"> &lt;textare | geste === "sofort" |  | titel="Sofortmaßnahme", senden="Festhalten", busy={busy}, kannSenden={!!eins.trim()}, grund="Das Feld ist noch leer." |
| `nk.panel.sofort-text` | 628 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "sofort" |  | label="Was wurde sofort getan?" |
| `nk.panel.ursache` | 637 | GestenPanel | prop:anker | &lt;PanelRahmen> {warum.map((w, i) => ( &lt;Feld key={i} label="Warum?" anker={`nk.panel.warum.$ | geste === "ursache" |  | titel="Ursachenanalyse", senden="Ursachen festhalten", busy={busy}, kannSenden={warum.some((w) => w.trim())}, grund="Kei |
| `nk.panel.warum.${i + 1}` | 644 | GestenPanel | prop:anker | &lt;Feld> &lt;input className="nk-inp" type="text" value={w} onChange={(e) => setWarum(warum.map | geste === "ursache" · je Element von warum | oui | label="Warum?" |
| `nk.panel.ergebnis` | 649 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={ergebnis} onChange={(e) => setErgebnis | geste === "ursache" |  | label="Ergebnis" |
| `nk.panel.massnahme` | 659 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Art" anker="nk.panel.art"> &lt;JosanWahl className="nk-inp" value= | geste === "massnahme" |  | titel="Maßnahme hinzufügen", senden="Maßnahme festhalten", busy={busy}, kannSenden={!!eins.trim() && !!verantwortlich.tr |
| `nk.panel.art` | 666 | GestenPanel | prop:anker | &lt;Feld> &lt;JosanWahl className="nk-inp" value={art} onChange={(e) => setArt(e.target.value)}> | geste === "massnahme" |  | label="Art" |
| `nk.panel.massnahme-text` | 671 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "massnahme" |  | label="Maßnahme" |
| `nk.panel.verantwortlich` | 674 | GestenPanel | prop:anker | &lt;Feld> {(mitarbeiter \|\| []).length ? &lt;JosanWahl className="nk-inp" value={verantwortlich}  | geste === "massnahme" |  | label="Verantwortlich" |
| `nk.panel.frist` | 681 | GestenPanel | prop:anker | &lt;Feld> {/* 01.10.2026 · QM3 — LA DATE PASSE PAR LE CHAMP DE LA MAISON. J'avais posé un `in | geste === "massnahme" |  | label="Frist" |
| `nk.panel.erklaerung` | 703 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Person" anker="nk.panel.erklaerung-person"> &lt;JosanWahl classNam | geste === "erklaerung" |  | titel="Erklärung anfordern", senden="Frage senden", busy={busy}, kannSenden={!!wahl && !!eins.trim()}, grund="Person ode |
| `nk.panel.erklaerung-person` | 710 | GestenPanel | prop:anker | &lt;Feld> &lt;JosanWahl className="nk-inp" value={verantwortlich} onChange={(e) => setVerantwort | geste === "erklaerung" |  | label="Person" |
| `nk.panel.erklaerung-frage` | 717 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "erklaerung" |  | label="Frage" |
| `nk.panel.erklaerung-zurueck` | 726 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Grund" anker="nk.panel.erklaerung-zurueck-grund"> &lt;textarea cla | geste === "erklaerung-zurueck" |  | titel="Frage zurückziehen", senden="Zurückziehen", busy={busy}, kannSenden={!!eins.trim()}, grund="Ohne Grund: warum wir |
| `nk.panel.erklaerung-zurueck-grund` | 731 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "erklaerung-zurueck" |  | label="Grund" |
| `nk.panel.korrektur` | 740 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;p className="nk-panel-hinweis"> {tt("Eine gemeldete Korrektur schließt nich | geste === "korrektur" |  | titel="Erledigt melden", senden="Als erledigt melden", busy={busy} |
| `nk.panel.korrektur-text` | 746 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "korrektur" |  | label="Anmerkung" |
| `nk.panel.zuruecknehmen` | 755 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Grund" anker="nk.panel.ruecknahmegrund"> &lt;textarea className="n | geste === "zuruecknehmen" |  | titel="Maßnahme zurückziehen", senden="Zurückziehen", busy={busy}, kannSenden={!!eins.trim()}, grund="Das Feld ist noch  |
| `nk.panel.ruecknahmegrund` | 759 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "zuruecknehmen" |  | label="Grund" |
| `nk.panel.wirksamkeit` | 768 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Hat die Maßnahme gewirkt?" anker="nk.panel.wirksam"> &lt;JosanWahl | geste === "wirksamkeit" |  | titel="Wirksamkeit prüfen", senden="Prüfung festhalten", busy={busy}, kannSenden={wirksam !== "" && !!nachweis.trim()},  |
| `nk.panel.wirksam` | 774 | GestenPanel | prop:anker | &lt;Feld> &lt;JosanWahl className="nk-inp" value={wirksam} onChange={(e) => setWirksam(e.target. | geste === "wirksamkeit" |  | label="Hat die Maßnahme gewirkt?" |
| `nk.panel.nachweis` | 781 | GestenPanel | prop:anker | &lt;Feld> &lt;input className="nk-inp" type="text" value={nachweis} onChange={(e) => setNachweis | geste === "wirksamkeit" |  | label="Nachweis" |
| `nk.panel.wirksamkeit-text` | 785 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "wirksamkeit" |  | label="Anmerkung" |
| `nk.panel.schliessen` | 797 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;p className="nk-panel-hinweis"> {tt("Geschlossen wird nur mit bestätigter W | geste === "schliessen" |  | titel="Dossier schließen", senden="Schließen", busy={busy}, kannSenden={!offen.length \|\| !!begruendung.trim()}, grund= |
| `nk.panel.schliessen-offen` | 806 | GestenPanel | data-anker | &lt;p> {offen.map((k) => tt(NK_FEHLT_WORT[k] \|\| k)).join(" · ")} | geste === "schliessen" · offen.length |  |  |
| `nk.panel.schliessen-text` | 809 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "schliessen" |  | label="Anmerkung" |
| `nk.panel.schliessen-ausnahme` | 813 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={begruendung} onChange={(e) => setBegru | geste === "schliessen" · offen.length |  | label="Begründung der Ausnahme" |
| `nk.panel.wiedereroeffnen` | 823 | GestenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Grund" anker="nk.panel.oeffnungsgrund"> &lt;textarea className="nk | geste === "wiedereroeffnen" |  | titel="Wieder öffnen", senden="Wieder öffnen", busy={busy}, kannSenden={!!eins.trim()}, grund="Das Feld ist noch leer." |
| `nk.panel.oeffnungsgrund` | 827 | GestenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.targe | geste === "wiedereroeffnen" |  | label="Grund" |
| `nk.panel.erfassen` | 871 | ErfassenPanel | prop:anker | &lt;PanelRahmen> &lt;Feld label="Herkunft" anker="nk.panel.herkunft"> &lt;JosanWahl className="nk-i |  |  | titel="Abweichung erfassen", senden="Erfassen", busy={busy}, kannSenden={!!herkunft && !!titel.trim() && !!zielId.trim() |
| `nk.panel.herkunft` | 878 | ErfassenPanel | prop:anker | &lt;Feld> &lt;JosanWahl className="nk-inp" value={herkunft} onChange={(e) => setHerkunft(e.targe |  |  | label="Herkunft" |
| `nk.panel.ziel-art` | 886 | ErfassenPanel | prop:anker | &lt;Feld> &lt;JosanWahl className="nk-inp" value={zielArt} onChange={(e) => { setZielArt(e.targe |  |  | label="Bezug" |
| `nk.panel.ziel` | 892 | ErfassenPanel | prop:anker | &lt;Feld> {kandidaten.length ? &lt;JosanWahl className="nk-inp" value={zielId} onChange={(e) =>  |  |  | label="Welcher Bezug?" |
| `nk.panel.titel` | 901 | ErfassenPanel | prop:anker | &lt;Feld> &lt;input className="nk-inp" type="text" value={titel} onChange={(e) => setTitel(e.tar |  |  | label="Titel" |
| `nk.panel.beschreibung` | 904 | ErfassenPanel | prop:anker | &lt;Feld> &lt;textarea className="nk-inp" rows={3} value={beschreibung} onChange={(e) => setBesc |  |  | label="Beschreibung" |

### `src/modules/audit/components/QmUebersicht.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `qm.fakt` | 59 | Fakt | data-anker | &lt;li> &lt;span className="qmu-f-ic" aria-hidden="true">{e.ic}&lt;/span> &lt;span className="qmu-f-t" |  |  | data-regel={e.regel}, data-entscheidung={e.id} |
| `qm.fakt.anzahl` | 64 | Fakt | data-anker | &lt;span> {e.anzahl} | e.anzahl != null && e.anzahl > 1 |  |  |
| `qm.fakt.oeffnen` | 71 | Fakt | data-anker | &lt;button> {tt("Öffnen")} | typeof onGehZu === "function" |  | type="button", data-entscheidung={e.id} |
| `qm.nachfassen` | 164 | NachfassTankanfragen | data-anker | &lt;section> &lt;b className="qmu-rest-t">{tt("Offene Tankanfragen")}&lt;/b> {/* LA LIMITE EST ECRI |  |  |  |
| `qm.nachfassen.grenze` | 172 | NachfassTankanfragen | data-anker | &lt;p> {tt("Nachfassen erinnert — es entscheidet nicht.")} |  |  |  |
| `qm.nachfassen.verweigert` | 179 | NachfassTankanfragen | data-anker | &lt;p> {tt("Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben dar | !(darf) |  |  |
| `qm.nachfassen.laedt` | 182 | NachfassTankanfragen | data-anker | &lt;p> {tt("Wird gelesen …")} | anfragen == null |  |  |
| `qm.nachfassen.liste` | 184 | NachfassTankanfragen | data-anker | &lt;ul> {offene.map(({ a, lage }) => ( &lt;li key={a.id} className="qmu-f qmu-info" data-anker=" | !(anfragen == null) · offene.length |  |  |
| `qm.nachfassen.zeile` | 186 | NachfassTankanfragen | data-anker | &lt;li> {/* LES NOMS VOYAGENT HORS DU TEXTE : un salarie ne se traduit pas. */} &lt;span classNa | !(anfragen == null) · offene.length · je Element von offene |  | data-anfrage={a.id} |
| `qm.nachfassen.alter` | 191 | NachfassTankanfragen | data-anker | &lt;span> {lage.werkstunden == null ? "—" : Math.round(lage.werkstunden)} | !(anfragen == null) · offene.length · je Element von offene |  |  |
| `qm.nachfassen.ueberfaellig` | 194 | NachfassTankanfragen | data-anker | &lt;span> {tt("Überfällig")} | !(anfragen == null) · offene.length · je Element von offene · lage.ueberfaellig |  |  |
| `qm.nachfassen.knopf` | 198 | NachfassTankanfragen | data-anker | &lt;button> {tt("Nachfassen")} | !(anfragen == null) · offene.length · je Element von offene · darf |  | type="button", data-anfrage={a.id}, disabled={laeuft === String(a.id)} |
| `qm.nachfassen.leer` | 211 | NachfassTankanfragen | data-anker | &lt;p> {tt("Keine offene Tankanfrage gelesen — ob die Liste leer ist oder nicht antwortet, sa | !(anfragen == null) · !(offene.length) |  |  |
| `qm.nachfassen.meldung` | 214 | NachfassTankanfragen | data-anker | &lt;p> {tt(meldung.text)} | meldung |  |  |
| `qm.nachfassen-urlaub` | 282 | NachfassUrlaub | data-anker | &lt;section> &lt;b className="qmu-rest-t">{tt("Offene Urlaubsanträge")}&lt;/b> &lt;p className="qmu-re |  |  |  |
| `qm.nachfassen-urlaub.grenze` | 284 | NachfassUrlaub | data-anker | &lt;p> {tt("Nachfassen erinnert — es entscheidet nicht.")} |  |  |  |
| `qm.nachfassen-urlaub.verweigert` | 287 | NachfassUrlaub | data-anker | &lt;p> {tt("Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben dar | !(darf) |  |  |
| `qm.nachfassen-urlaub.laedt` | 290 | NachfassUrlaub | data-anker | &lt;p> {tt("Wird gelesen …")} | antraege == null |  |  |
| `qm.nachfassen-urlaub.liste` | 292 | NachfassUrlaub | data-anker | &lt;ul> {offene.map(({ a, lage }) => ( &lt;li key={a.id} className="qmu-f qmu-info" data-anker=" | !(antraege == null) · offene.length |  |  |
| `qm.nachfassen-urlaub.zeile` | 294 | NachfassUrlaub | data-anker | &lt;li> &lt;span className="qmu-f-n">{a.name \|\| a.maName \|\| a.maId}&lt;/span> {a.von ? &lt;span classN | !(antraege == null) · offene.length · je Element von offene |  | data-anfrage={a.id} |
| `qm.nachfassen-urlaub.alter` | 299 | NachfassUrlaub | data-anker | &lt;span> {lage.werkstunden == null ? "—" : Math.round(lage.werkstunden)} | !(antraege == null) · offene.length · je Element von offene |  |  |
| `qm.nachfassen-urlaub.ueberfaellig` | 302 | NachfassUrlaub | data-anker | &lt;span> {tt("Überfällig")} | !(antraege == null) · offene.length · je Element von offene · lage.ueberfaellig |  |  |
| `qm.nachfassen-urlaub.knopf` | 306 | NachfassUrlaub | data-anker | &lt;button> {tt("Nachfassen")} | !(antraege == null) · offene.length · je Element von offene · darf |  | type="button", data-anfrage={a.id}, disabled={laeuft === String(a.id)} |
| `qm.nachfassen-urlaub.leer` | 314 | NachfassUrlaub | data-anker | &lt;p> {tt("Kein offener Urlaubsantrag gelesen — ob die Liste leer ist oder nicht antwortet,  | !(antraege == null) · !(offene.length) |  |  |
| `qm.nachfassen-urlaub.meldung` | 317 | NachfassUrlaub | data-anker | &lt;p> {tt(meldung.text)} | meldung |  |  |
| `qm.schirm` | 329 | QmUebersicht | data-anker | &lt;div> &lt;header className="qmu-kopf" data-anker="qm.kopf"> &lt;h3 className="qmu-h3"> {tt("QM-Ü |  |  |  |
| `qm.kopf` | 330 | QmUebersicht | data-anker | &lt;header> &lt;h3 className="qmu-h3"> {tt("QM-Übersicht")} &lt;span className="qmu-info" tabIndex= |  |  |  |
| `qm.summe` | 339 | QmUebersicht | data-anker | &lt;div> &lt;span className="qmu-z" data-anker="qm.summe.offen">{lage.offen}&lt;/span> &lt;span>{tt("o | lage |  |  |
| `qm.summe.offen` | 340 | QmUebersicht | data-anker | &lt;span> {lage.offen} | lage |  |  |
| `qm.summe.stumm` | 342 | QmUebersicht | data-anker | &lt;span> {lage.stumm} | lage |  |  |
| `qm.ungelesen` | 349 | QmUebersicht | data-anker | &lt;div> &lt;span className="qmu-stumm-t">{tt("QM-Übersicht")}&lt;/span> &lt;em className="qmu-stumm-w | !lage |  |  |
| `qm.phasen` | 377 | QmUebersicht | data-anker | &lt;ol> {lage.phasen.map((p, i) => ( &lt;li key={p.code} className={`qmu-phase qmu-phase-${p.cod | !(!lage) |  |  |
| `qm.phase` | 379 | QmUebersicht | data-anker | &lt;li> &lt;div className="qmu-phase-kopf"> &lt;span className="qmu-phase-n" aria-hidden="true">{i  | !(!lage) · je Element von lage.phasen |  | data-phase={p.code} |
| `qm.phase.offen` | 384 | QmUebersicht | data-anker | &lt;span> {p.offen} | !(!lage) · je Element von lage.phasen |  |  |
| `qm.phase.leer` | 391 | QmUebersicht | data-anker | &lt;p> {tt("Gelesen: in dieser Phase steht nichts offen.")} | !(!lage) · je Element von lage.phasen · !(p.dringend) |  |  |
| `qm.phase.raeume` | 394 | QmUebersicht | data-anker | &lt;div> {p.raeume.map((r) => ( &lt;span key={r.code} className="qmu-phase-raum" data-raum={r.co | !(!lage) · je Element von lage.phasen · p.raeume.length |  |  |
| `qm.ohne-phase` | 411 | QmUebersicht | data-anker | &lt;section> &lt;b className="qmu-rest-t">{tt("Fakten, deren Regel keine Phase nennt")}&lt;/b> &lt;ul  | !(!lage) · lage.ohnePhase.length |  |  |
| `qm.raeume` | 420 | QmUebersicht | data-anker | &lt;ul> {lage.raeume.map((r) => ( &lt;li key={r.code} className="qmu-raum" data-anker="qm.raum"  | !(!lage) |  |  |
| `qm.raum` | 422 | QmUebersicht | data-anker | &lt;li> &lt;div className="qmu-raum-kopf"> &lt;b className="qmu-raum-t">{tt(r.wort)}&lt;/b> &lt;span clas | !(!lage) · je Element von lage.raeume |  | data-raum={r.code} |
| `qm.raum.offen` | 425 | QmUebersicht | data-anker | &lt;span> {r.offen} | !(!lage) · je Element von lage.raeume |  |  |
| `qm.raum.stumm` | 432 | QmUebersicht | data-anker | &lt;span> {r.nimmtStumme ? r.ungemessen : r.eigeneStumme.length} | !(!lage) · je Element von lage.raeume · r.nimmtStumme ? r.ungemessen : r.eigeneStumme.length |  |  |
| `qm.raum.aufgaben` | 440 | QmUebersicht | data-anker | &lt;div> &lt;span>{tt("Aufgabe")}&lt;/span> {r.aufgaben.map((n) => ( &lt;span key={n} className="qmu-z | !(!lage) · je Element von lage.raeume |  |  |
| `qm.raum.ohne-quelle` | 459 | QmUebersicht | data-anker | &lt;p> {tt("Keine Quelle für dieses Profil: dieser Raum wird von keiner sichtbaren Regel gesp | !(!lage) · je Element von lage.raeume · !(r.fakten.length) · r.ohneQuelle |  |  |
| `qm.raum.ungelesen` | 462 | QmUebersicht | data-anker | &lt;p> {tt("Nicht gelesen: die Quellen dieses Raums haben nicht geantwortet.")} | !(!lage) · je Element von lage.raeume · !(r.fakten.length) · !(r.ohneQuelle) · r.eigeneStumme.length |  |  |
| `qm.raum.leer` | 464 | QmUebersicht | data-anker | &lt;p> {tt("Gelesen: in diesem Raum steht nichts offen.")} | !(!lage) · je Element von lage.raeume · !(r.fakten.length) · !(r.ohneQuelle) · !(r.eigeneStumme.length) |  |  |
| `qm.raum.stumm-liste` | 467 | QmUebersicht | data-anker | &lt;div> &lt;span className="qmu-stumm-t">{tt("Quellen ohne Antwort")}&lt;/span> {(r.nimmtStumme ?  | !(!lage) · je Element von lage.raeume · (r.nimmtStumme ? r.stumm : r.eigeneStumme).length |  |  |
| `qm.stumm.punkt` | 470 | QmUebersicht | data-anker | &lt;span> {tt(e.text)} | !(!lage) · je Element von lage.raeume · (r.nimmtStumme ? r.stumm : r.eigeneStumme).length · je Element von r.nimmtStumme ? r.stumm : r.eigeneStumme |  | data-regel={e.regel} |
| `qm.ausserhalb` | 484 | QmUebersicht | data-anker | &lt;section> &lt;b className="qmu-rest-t">{tt("Zeigt die Warteschlange, gehört aber in keinen de | !(!lage) · lage.ausserhalb.length |  |  |
| `qm.ungeordnet` | 495 | QmUebersicht | data-anker | &lt;section> &lt;b className="qmu-rest-t">{tt("Regeln, die noch keinem Raum zugeordnet sind")}&lt;/ | !(!lage) · lage.ungeordnet.length |  |  |
| `qm.ungeordnet.punkt` | 501 | QmUebersicht | data-anker | &lt;span> {r ? tt(r.text) : code} | !(!lage) · lage.ungeordnet.length · je Element von lage.ungeordnet |  | data-regel={code} |

### `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `erfahrung.statistik` | 81 | Statistik | data-anker | &lt;div> &lt;span className="sm-stumm-t">{tt("Vergleichbare Dossiers")}&lt;/span> &lt;em className="sm | !s |  |  |
| `erfahrung.statistik` | 88 | Statistik | data-anker | &lt;div> {s.aussage ? &lt;p className="kp-a-kopf" data-anker="erfahrung.statistik-aussage"> &lt;spa |  |  |  |
| `erfahrung.statistik-aussage` | 90 | Statistik | data-anker | &lt;p> &lt;span className="kp-a-text">{tt("Vergleichbare Dossiers")}&lt;/span> &lt;span className="sm- | s.aussage |  |  |
| `erfahrung.statistik-keine-aussage` | 97 | Statistik | data-anker | &lt;p> &lt;span className="kp-a-text">{tt(KEINE_AUSSAGE[s.grund] \|\| KEINE_AUSSAGE_TEXT)}&lt;/span>  | !(s.aussage) |  |  |
| `erfahrung.statistik-umfang` | 101 | Statistik | data-anker | &lt;dl> &lt;dt>{tt("Dossiers")}&lt;/dt> &lt;dd>{s.faelle} / {s.fenster}&lt;/dd> &lt;dt>{tt("Zeitraum")}&lt;/dt> |  |  |  |
| `erfahrung.statistik-definition` | 109 | Statistik | data-anker | &lt;div> &lt;span>{tt("Vergleichbar heißt")}: &lt;/span> {s.definition.kriterien.map((k) => ( &lt;span |  |  |  |
| `erfahrung.statistik-grenzen` | 121 | Statistik | data-anker | &lt;ul> {s.grenzen.map((g) => ( &lt;li key={g.code} className="sm-sub"> {tt(GRENZE_TEXT[g.code]  | s.grenzen.length |  |  |
| `erfahrung.lehre-quelle-liste` | 136 | QuellenListe | data-anker | &lt;ul> {liste.map((q, i) => ( &lt;li key={(q.verlaufId \|\| q.dokumentId \|\| "q") + i} className=" |  |  |  |
| `erfahrung.kontakte` | 156 | Kontakte | data-anker | &lt;ul> {kontakte.length ? kontakte.map((k, i) => ( &lt;li key={(k.name \|\| "") + i}> &lt;span class |  |  |  |
| `erfahrung.lehre` | 179 | Lehre | data-anker | &lt;li> &lt;div className="kp-a-kopf"> &lt;span className="kp-ic" aria-hidden="true">✎&lt;/span> &lt;b cl |  |  | data-lehre={l.id} |
| `erfahrung.lehre-aktion` | 199 | Lehre | data-anker | &lt;button> {tt(def.label)} | aktionMoeglich |  | type="button", data-lehre={l.id} |
| `erfahrung.lehre-quelle` | 203 | Lehre | data-anker | &lt;button> {tt("Quelle öffnen")} |  |  | type="button", data-lehre={l.id}, aria-expanded={quelleAuf} |
| `erfahrung.lehre-schliessen` | 207 | Lehre | data-anker | &lt;button> {tt("Mit Grund schließen")} | typeof onSchliessen === "function" |  | type="button", data-lehre={l.id} |
| `erfahrung.festhalten` | 248 | Festhalten | data-anker | &lt;Huelle> {eingebettet ? null : &lt;summary>{tt("Lehre festhalten")}&lt;/summary>} &lt;label classNa |  |  |  |
| `erfahrung.festhalten-text` | 251 | Festhalten | data-anker | &lt;textarea> |  |  | id={"erf-text-" + erfahrung.bereich}, rows={3}, value={text} |
| `erfahrung.festhalten-geltung` | 257 | Festhalten | data-anker | &lt;input> | dims.length · je Element von dims |  | type="checkbox", checked={!!geltung[f]} |
| `erfahrung.festhalten-aktion` | 263 | Festhalten | data-anker | &lt;JosanWahl> &lt;option value="">{tt("keine")}&lt;/option> {aktionenHier.map(([code, a]) => &lt;opti |  |  | id={"erf-aktion-" + erfahrung.bereich}, value={aktion} |
| `erfahrung.festhalten-quelle` | 272 | Festhalten | data-anker | &lt;input> | kandidaten.length · je Element von kandidaten |  | type="checkbox", checked={!!gewaehlt[i]} |
| `erfahrung.refus` | 280 | Festhalten | data-anker | &lt;p> {tt(refus)} | refus |  | role="alert" |
| `erfahrung.festhalten-speichern` | 282 | Festhalten | data-anker | &lt;button> {tt("Lehre festhalten")} |  |  | type="button", disabled={laeuft} |
| `erfahrung.lehren` | 310 | ErfahrungInhalt | data-anker | &lt;div> &lt;span className="sm-stumm-t">{tt("Lehren")}&lt;/span> &lt;em className="sm-stumm-w">{tt("N | lehren == null |  |  |
| `erfahrung.lehren` | 315 | ErfahrungInhalt | data-anker | &lt;ul> {treffen.map(({ lehre }) => ( &lt;Lehre key={lehre.id} l={lehre} verlauf={erfahrung.verl | !(lehren == null) · treffen.length |  |  |
| `erfahrung.leer` | 320 | ErfahrungInhalt | data-anker | &lt;p> {tt("Für diese Vorbereitung gibt es keine Lehre.")} | !(lehren == null) · !(treffen.length) |  |  |
| `erfahrung.unklar` | 323 | ErfahrungInhalt | data-anker | &lt;div> &lt;span className="sm-stumm-t">{tt("Geltung hier nicht prüfbar")}&lt;/span> {lehren.unkla | lehren && lehren.unklar.length |  |  |
| `erfahrung.geschlossen` | 333 | ErfahrungInhalt | data-anker | &lt;details> &lt;summary> &lt;span>{tt("Geschlossene Lehren")}&lt;/span> &lt;span className="sm-chip">{le | lehren && lehren.geschlossen.length |  |  |
| `erfahrung.lehre-wiederoeffnen` | 348 | ErfahrungInhalt | data-anker | &lt;button> {tt("Mit Grund wieder öffnen")} | lehren && lehren.geschlossen.length · je Element von lehren.geschlossen · darfSchreiben && typeof onWiederoeffnen === "function" |  | type="button", data-lehre={lehre.id} |
| `erfahrung.karte` | 376 | ErfahrungKarte | data-anker | &lt;section> &lt;div className="erf-k-zeile" data-anker="erfahrung.ungelesen"> &lt;span className=" | kompakt && (!erfahrung \|\| erfahrung.gelesen !== true) |  |  |
| `erfahrung.ungelesen` | 377 | ErfahrungKarte | data-anker | &lt;div> &lt;span className="erf-k-titel">{tt(titel)}&lt;/span> &lt;span className="erf-k-leise">{tt(" | kompakt && (!erfahrung \|\| erfahrung.gelesen !== true) |  |  |
| `erfahrung.karte` | 386 | ErfahrungKarte | data-anker | &lt;section> &lt;h3 className="kp-h">&lt;span>{tt(titel)}&lt;/span>&lt;/h3> &lt;div className="sm-stumm" dat | !erfahrung \|\| erfahrung.gelesen !== true |  |  |
| `erfahrung.ungelesen` | 388 | ErfahrungKarte | data-anker | &lt;div> &lt;span className="sm-stumm-t">{tt("Erfahrungsgedächtnis")}&lt;/span> &lt;em className="sm-s | !erfahrung \|\| erfahrung.gelesen !== true |  |  |
| `erfahrung.karte` | 406 | ErfahrungKarte | data-anker | &lt;section> {darfFesthalten ? &lt;details className="erf-k-auf" data-anker="erfahrung.kompakt"> | kompakt && lehren && !treffen.length && !lehren.unklar.length && !lehren.geschlossen.length && !archivNichtGeladen(erfahrung) && erfahrung.bereich !== "ln" |  |  |
| `erfahrung.kompakt` | 408 | ErfahrungKarte | data-anker | &lt;details> &lt;summary className="erf-k-zeile">{zeile}&lt;/summary> &lt;Festhalten key={erfahrung.be | kompakt && lehren && !treffen.length && !lehren.unklar.length && !lehren.geschlossen.length && !archivNichtGeladen(erfahrung) && erfahrung.bereich !== "ln" · darfFesthalten |  |  |
| `erfahrung.karte` | 419 | ErfahrungKarte | data-anker | &lt;section> &lt;details className="erf-k-auf" data-anker="erfahrung.kompakt"> &lt;summary classNam | kompakt |  |  |
| `erfahrung.kompakt` | 420 | ErfahrungKarte | data-anker | &lt;details> &lt;summary className="erf-k-zeile"> &lt;span className="erf-k-titel">{tt(titel)}&lt;/spa | kompakt |  |  |
| `erfahrung.karte` | 433 | ErfahrungKarte | data-anker | &lt;section> &lt;h3 className="kp-h"> &lt;span>{tt(titel)}&lt;/span> {treffen.length ? &lt;span className |  |  |  |

### `src/modules/projekte/components/KontrolleVorbereiten.jsx`

| Ancre | Ligne | Composant | Art | Élément | Condition | Dyn. | Attributs |
|---|---|---|---|---|---|---|---|
| `kontrolle.konflikt` | 341 | KontrolleVorbereiten | data-anker | &lt;section> &lt;h4>{tt("Vorlagenstand")}&lt;/h4> &lt;div className="kvb-gitter"> &lt;div className="kvb- |  |  |  |
| `kvb-konflikt` | 341 | KontrolleVorbereiten | data-testid | &lt;section> &lt;h4>{tt("Vorlagenstand")}&lt;/h4> &lt;div className="kvb-gitter"> &lt;div className="kvb- |  |  |  |
| `kvb-freigabe-stand` | 358 | KontrolleVorbereiten | data-testid | &lt;span> {/* Wortlaut 270 ④ : le jour ET la main. Pas encore lue n'est pas « offen » (n°450) |  |  |  |
| `kontrolle.freigabe` | 377 | KontrolleVorbereiten | data-anker | &lt;div> {/* 01.10.2026, correction de le propriétaire relayee par la fenetre integratrice : « l'or r | freigabeGelesen && darfFreigeben && (onFreigeben \|\| onFreigabeZurueckziehen) |  |  |
| `kontrolle.freigeben` | 385 | KontrolleVorbereiten | data-anker | &lt;button> ✓ {tt("Vorlage freigeben")} · {tt("Version")} {konflikt.interneVersion} | freigabeGelesen && darfFreigeben && (onFreigeben \|\| onFreigabeZurueckziehen) · !konflikt.freigegeben && onFreigeben |  | type="button", disabled={freigabeLaeuft}, title={freigabeLaeuft ? tt("Wird gespeichert …") : ""} |
| `kvb-freigeben` | 385 | KontrolleVorbereiten | data-testid | &lt;button> ✓ {tt("Vorlage freigeben")} · {tt("Version")} {konflikt.interneVersion} | freigabeGelesen && darfFreigeben && (onFreigeben \|\| onFreigabeZurueckziehen) · !konflikt.freigegeben && onFreigeben |  | type="button", disabled={freigabeLaeuft}, title={freigabeLaeuft ? tt("Wird gespeichert …") : ""} |
| `kontrolle.freigabe-zurueckziehen` | 391 | KontrolleVorbereiten | data-anker | &lt;button> {tt("Freigabe zurückziehen")} | freigabeGelesen && darfFreigeben && (onFreigeben \|\| onFreigabeZurueckziehen) · konflikt.freigegeben && onFreigabeZurueckziehen |  | type="button", disabled={freigabeLaeuft}, title={freigabeLaeuft ? tt("Wird gespeichert …") : ""} |
| `kvb-freigabe-zurueckziehen` | 391 | KontrolleVorbereiten | data-testid | &lt;button> {tt("Freigabe zurückziehen")} | freigabeGelesen && darfFreigeben && (onFreigeben \|\| onFreigabeZurueckziehen) · konflikt.freigegeben && onFreigabeZurueckziehen |  | type="button", disabled={freigabeLaeuft}, title={freigabeLaeuft ? tt("Wird gespeichert …") : ""} |
| `kvb-freigabe-wer` | 401 | KontrolleVorbereiten | data-testid | &lt;p> {tt("Freigeben können")} : {freigabeRollen.map((r) => tt(DROLE_LABEL[r] \|\| r)).join(", | freigabeGelesen && !darfFreigeben && Array.isArray(freigabeRollen) && freigabeRollen.length > 0 |  |  |
| `kvb-vor-freigabe` | 405 | KontrolleVorbereiten | data-testid | &lt;p> {tt("Der vorhandene Bogen wurde vor der Freigabe vorbereitet. Neu vorbereiten, damit e | vorFreigabe |  |  |

## Recettes d'écran (scripts/v10/lauf4/ecran/rezepte)

| Recette | Écran | Portes | Ancres citées | Toutes présentes |
|---|---|---|---|---|
| `rz-nk-erklaerung-anfordern` | abweichungen | nichtkonformitaetenRepository.erklaerungAnfordern | `nk.geste.erklaerung` | oui |
| `rz-nk-erklaerung-zurueckziehen` | abweichungen | nichtkonformitaetenRepository.erklaerungZurueckziehen | `nk.geste.erklaerung-zurueck` | oui |
| `rz-nk-ursache-festhalten` | abweichungen | nichtkonformitaetenRepository.ursacheFesthalten | `nk.geste.ursache` | oui |
| `tor-auditMappeRepository-anlegen` | auditmappe | auditMappeRepository.anlegen | `auditmappe.anlegen` | oui |
| `tor-auditMappeRepository-befundSetzen` | auditmappe | auditMappeRepository.befundSetzen | `auditmappe.baustelle.oeffnen`, `auditmappe.baustelle`, `auditmappe.glied.setzen`, `auditmappe.glied`, `auditmappe.wahl` | oui |
| `tor-auditMappeRepository-gleisSetzen` | auditmappe | auditMappeRepository.gleisSetzen | `auditmappe.baustelle.oeffnen`, `auditmappe.baustelle`, `auditmappe.gleis.erwartet`, `auditmappe.gleis.hinzufuegen`, `auditmappe.gleis.person`, `auditmappe.gleis.speichern`, `auditmappe.gleis.vorhanden`, `auditmappe.wahl` | oui |
| `tor-auditMappeRepository-umfangSetzen` | auditmappe | auditMappeRepository.umfangSetzen | `auditmappe.umfang`, `auditmappe.wahl`, `auditmappe.ziehen` | oui |
| `tor-auditMappeRepository-wiederherstellen` | auditmappe | auditMappeRepository.wiederherstellen | `auditmappe.wahl`, `auditmappe.wiederherstellen` | oui |
| `tor-auditMappeRepository-zurueckziehen` | auditmappe | auditMappeRepository.zurueckziehen | `auditmappe.wahl`, `auditmappe.zurueckziehen` | oui |
| `tor-lehrenRepository-lehreSchreiben` | ln | lehrenRepository.lehreSchreiben | `erfahrung.festhalten-aktion`, `erfahrung.festhalten-speichern`, `erfahrung.festhalten-text`, `erfahrung.festhalten`, `lnw.baustelle-waehlen`, `lnw.schirm` | oui |
| `tor-nichtkonformitaetenRepository-bewerten` | abweichungen | nichtkonformitaetenRepository.bewerten | `nk.dossier`, `nk.filter.offen`, `nk.geste.bewerten`, `nk.panel.begruendung`, `nk.panel.schwere`, `nk.panel.senden`, `nk.panel.wesentlich` | oui |
| `tor-nichtkonformitaetenRepository-erfassen` | abweichungen | nichtkonformitaetenRepository.erfassen | `nk.geste.erfassen`, `nk.panel.beschreibung`, `nk.panel.herkunft`, `nk.panel.senden`, `nk.panel.titel`, `nk.panel.ziel-art`, `nk.panel.ziel` | oui |
| `tor-nichtkonformitaetenRepository-erklaerungAbgeben` | ma:antr | nichtkonformitaetenRepository.erklaerungAbgeben | `ma.nk-erklaerung-senden`, `ma.nk-erklaerung-text`, `ma.nk-erklaerung` | oui |
| `tor-nichtkonformitaetenRepository-korrekturMelden` | abweichungen | nichtkonformitaetenRepository.korrekturMelden | `nk.geste.korrektur`, `nk.massnahme`, `nk.panel.korrektur-text`, `nk.panel.senden` | oui |
| `tor-nichtkonformitaetenRepository-massnahmeHinzufuegen` | abweichungen | nichtkonformitaetenRepository.massnahmeHinzufuegen | `nk.dossier`, `nk.geste.massnahme`, `nk.panel.art`, `nk.panel.frist`, `nk.panel.massnahme-text`, `nk.panel.senden`, `nk.panel.verantwortlich` | oui |
| `tor-nichtkonformitaetenRepository-massnahmeZurueckziehen` | abweichungen | nichtkonformitaetenRepository.massnahmeZurueckziehen | `nk.dossier`, `nk.geste.zuruecknehmen`, `nk.massnahme`, `nk.panel.ruecknahmegrund`, `nk.panel.senden` | oui |
| `tor-nichtkonformitaetenRepository-schliessen` | abweichungen | nichtkonformitaetenRepository.schliessen | `nk.dossier`, `nk.geste.schliessen`, `nk.panel.schliessen-text`, `nk.panel.senden` | oui |
| `tor-nichtkonformitaetenRepository-sofortmassnahme` | abweichungen | nichtkonformitaetenRepository.sofortmassnahme | `nk.dossier`, `nk.geste.sofort`, `nk.panel.senden`, `nk.panel.sofort-text` | oui |
| `tor-nichtkonformitaetenRepository-wiedereroeffnen` | abweichungen | nichtkonformitaetenRepository.wiedereroeffnen | `nk.dossier`, `nk.filter.geschlossen`, `nk.geste.wiedereroeffnen`, `nk.panel.oeffnungsgrund`, `nk.panel.senden` | oui |
| `tor-nichtkonformitaetenRepository-wirksamkeitPruefen` | abweichungen | nichtkonformitaetenRepository.wirksamkeitPruefen | `nk.dossier`, `nk.filter.offen`, `nk.geste.wirksamkeit`, `nk.panel.nachweis`, `nk.panel.senden`, `nk.panel.wirksam`, `nk.panel.wirksamkeit-text` | oui |
| `tor-qmFreigabeRepository-freigabeErteilen` | postfach | qmFreigabeRepository.freigabeErteilen | `kontrolle.freigeben` | oui |
| `tor-qmFreigabeRepository-freigabeZurueckziehen` | postfach | qmFreigabeRepository.freigabeZurueckziehen | `kontrolle.freigabe-zurueckziehen` | oui |

Les deux recettes `tor-qmFreigabeRepository-*` passent par l'écran `postfach` (PhaseC › KontrolleVorbereiten) ; `tor-lehrenRepository-lehreSchreiben` par `ln` (LnwTab › ErfahrungAbschnitt) ; `tor-nichtkonformitaetenRepository-erklaerungAbgeben` par `ma:antr`. Les autres ancres citées (lnw.*) sont au relevé LN.

## Lectures Drehbuch par ancre

| Ancre | Lectures | Gestes | Présente | Comment | Du domaine | Écrans |
|---|---|---|---|---|---|---|
| `abweichungen.tor` | 44 | 44 | oui | code-anker src/legacy/App.jsx:6011 | oui | abweichungen 43, telefon-hochformat-474 1 |
| `qm.schirm` | 11 | 9 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:329 | oui | qmcockpit 9, qm-uebersicht 2 |
| `ma.abweichung.meine` | 9 | 8 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:226 | oui | ma-abweichung 5, ma:heute › ma-abweichung 3, ma:heute 1 |
| `qm.nachfassen.knopf` | 9 | 8 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:199 | oui | qmcockpit 9 |
| `qm.raeume` | 9 | 9 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:420 | oui | qm-uebersicht 6, qmcockpit 2, qmcockpit › qm-uebersicht 1 |
| `auditmappe.glied.setzen` | 8 | 7 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:472 | oui | auditmappe 8 |
| `erfahrung.lehre-wiederoeffnen` | 8 | 7 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:348 | oui | ln 8 |
| `kontrolle.freigabe-zurueckziehen` | 8 | 7 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:393 | oui | plan 7, kontrolle-vorbereiten 1 |
| `nk.geste.schliessen` | 8 | 7 | oui | code-anker src/modules/audit/components/NkRegister.jsx:513 | oui | abweichungen 7, nk-register 1 |
| `nk.geste.sofort` | 8 | 7 | oui | code-anker src/modules/audit/components/NkRegister.jsx:460 | oui | abweichungen 8 |
| `auditmappe.gleis.speichern` | 7 | 6 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:222 | oui | auditmappe 7 |
| `auditmappe.ziehen` | 7 | 6 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:429 | oui | auditmappe 7 |
| `auditmappe.zurueckziehen` | 7 | 6 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:372 | oui | auditmappe 7 |
| `erfahrung.festhalten-speichern` | 7 | 6 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:282 | oui | ln 7 |
| `erfahrung.lehre-schliessen` | 7 | 6 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:207 | oui | ln 7 |
| `kontrolle.freigeben` | 7 | 6 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:387 | oui | plan 6, kontrolle-vorbereiten 1 |
| `ma.nk-erklaerung-senden` | 7 | 6 | oui | code-anker src/modules/audit/components/MaNkErklaerungen.jsx:81 | oui | ma:antr 7 |
| `nk.geste.bewerten` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:454 | oui | abweichungen 7 |
| `nk.geste.erfassen` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:248 | oui | abweichungen 7 |
| `nk.geste.erklaerung-zurueck` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:442 | oui | abweichungen 7 |
| `nk.geste.korrektur` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:408 | oui | abweichungen 7 |
| `nk.geste.ursache` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:466 | oui | abweichungen 7 |
| `nk.geste.wiedereroeffnen` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:517 | oui | abweichungen 7 |
| `nk.geste.wirksamkeit` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:495 | oui | abweichungen 7 |
| `nk.geste.zuruecknehmen` | 7 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:414 | oui | abweichungen 7 |
| `auditmappe.anlegen` | 6 | 5 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:351 | oui | auditmappe 6 |
| `auditmappe.tor` | 6 | 6 | oui | code-anker src/legacy/App.jsx:5711 | oui | auditmappe 5, telefon-hochformat-474 1 |
| `auditmappe.wiederherstellen` | 6 | 5 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:364 | oui | auditmappe 6 |
| `nk.geste.erklaerung` | 6 | 5 | oui | code-anker src/modules/audit/components/NkRegister.jsx:472 | oui | abweichungen 6 |
| `nk.geste.massnahme` | 6 | 5 | oui | code-anker src/modules/audit/components/NkRegister.jsx:478 | oui | abweichungen 6 |
| `nk.schirm` | 6 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:220 | oui | nk-register 3, abweichungen 3 |
| `nk.status` | 6 | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:325 | oui | abweichungen 5, abweichungen › nk-register 1 |
| `qm.fakt` | 5 | 5 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:59 | oui | qm-uebersicht 5 |
| `qm.raum` | 5 | 4 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:422 | oui | qmcockpit › qm-uebersicht 4, qmcockpit 1 |
| `qmcockpit.tor` | 5 | 5 | oui | code-anker src/legacy/App.jsx:5709 | oui | qmcockpit 5 |
| `hoch474-qmcockpit` | 4 | 4 | NON | None | oui | qmcockpit 3, telefon-hochformat-474 1 |
| `qm.summe.offen` | 4 | 4 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:340 | oui | qmcockpit › qm-uebersicht 2, qmcockpit 2 |
| `kontrolle.freigabe` | 3 | 2 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:377 | oui | plan › kontrolle-vorbereiten 3 |
| `nk.dossier` | 3 | 3 | oui | code-anker src/modules/audit/components/NkRegister.jsx:321 | oui | abweichungen 3 |
| `nk.liste` | 3 | 3 | oui | code-anker src/modules/audit/components/NkRegister.jsx:282 | oui | abweichungen 2, abweichungen › nk-register 1 |
| `kontrolle.konflikt` | 2 | 2 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:341 | oui | kontrolle-vorbereiten 2 |
| `ma.abweichung` | 2 | 2 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:154 | oui | ma-abweichung 2 |
| `ma.abweichung.senden` | 2 | 2 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:217 | oui | ma-abweichung 2 |
| `nk.fehlt` | 2 | 2 | oui | code-anker src/modules/audit/components/NkRegister.jsx:387 | oui | abweichungen 1, abweichungen › nk-register 1 |
| `nk.massnahmen` | 2 | 2 | oui | code-anker src/modules/audit/components/NkRegister.jsx:397 | oui | abweichungen 1, abweichungen › nk-register 1 |
| `nk.refus` | 2 | 2 | oui | code-anker src/modules/audit/components/NkRegister.jsx:259 | oui | abweichungen 1, abweichungen › nk-register 1 |
| `nk.wirksamkeit` | 2 | 2 | oui | code-anker src/modules/audit/components/NkRegister.jsx:375 | oui | abweichungen 2 |
| `qm.phase.offen` | 2 | 2 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:384 | oui | qmcockpit › qm-uebersicht 2 |
| `qm.raum.offen` | 2 | 2 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:425 | oui | qmcockpit 1, qmcockpit › qm-uebersicht 1 |
| `qm.summe` | 2 | 2 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:339 | oui | qmcockpit 2 |
| `akte.audit-schirm` | 1 | 1 | oui | code-anker src/modules/projekte/components/AkteAnsicht.jsx:736 |  | auditmappe 1 |
| `auditmappe.schirm` | 1 | 1 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:309 | oui | auditmappe 1 |
| `auditmappe.version` | 1 | 1 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:341 | oui | auditmappe 1 |
| `erfahrung.karte` | 1 | 1 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:376 | oui | ln 1 |
| `erfahrung.lehren` | 1 | 1 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:310 | oui | ln 1 |
| `erfahrung.statistik` | 1 | 1 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:81 | oui | ln 1 |
| `erfahrung.statistik-keine-aussage` | 1 | 1 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:97 | oui | ln 1 |
| `erfahrung.unklar` | 1 | 1 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:323 | oui | ln 1 |
| `ma.abweichung.panel` | 1 | 1 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:169 | oui | ma-abweichung 1 |
| `nk-r4` | 1 | 1 | NON | None |  | nk-register 1 |
| `nk-r5` | 1 | 1 | NON | None |  | nk-register 1 |
| `nk.wesentlich` | 1 | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:361 | oui | abweichungen 1 |
| `qm.ausserhalb` | 1 | 1 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:484 | oui | qm-uebersicht 1 |
| `qm.raum.ungelesen` | 1 | 1 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:462 | oui | qm-uebersicht 1 |
| `tutorial.ende` | 1 | 1 | oui | code-anker src/modules/tutorial/TutorialSpieler.jsx:236 |  | abweichungen 1 |
| `tutorial.halo` | 1 | 1 | oui | code-anker src/modules/tutorial/TutorialSpieler.jsx:282 |  | abweichungen 1 |
| `tutorial.leiste` | 1 | 1 | oui | code-anker src/modules/tutorial/TutorialHost.jsx:48 |  | abweichungen 1 |
| `tutorial.stand` | 1 | 1 | oui | code-anker src/modules/tutorial/TutorialSpieler.jsx:297 |  | abweichungen 1 |

### Citations `rezept` des gestes du domaine

| Ancre | Citations | Présente | Comment |
|---|---|---|---|
| `nk.schirm` | 18 | oui | code-anker src/modules/audit/components/NkRegister.jsx:220 |
| `kontrolle.freigeben` | 14 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:387 |
| `nk.geste.schliessen` | 14 | oui | code-anker src/modules/audit/components/NkRegister.jsx:513 |
| `nk.geste.bewerten` | 10 | oui | code-anker src/modules/audit/components/NkRegister.jsx:454 |
| `nk.geste.sofort` | 9 | oui | code-anker src/modules/audit/components/NkRegister.jsx:460 |
| `qm.nachfassen.knopf` | 8 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:199 |
| `auditmappe.glied.setzen` | 7 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:472 |
| `erfahrung.lehre-wiederoeffnen` | 7 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:348 |
| `kontrolle.freigabe-zurueckziehen` | 7 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:393 |
| `ma.nk-erklaerung-senden` | 7 | oui | code-anker src/modules/audit/components/MaNkErklaerungen.jsx:81 |
| `nk.geste.massnahme` | 7 | oui | code-anker src/modules/audit/components/NkRegister.jsx:478 |
| `nk.geste.wirksamkeit` | 7 | oui | code-anker src/modules/audit/components/NkRegister.jsx:495 |
| `auditmappe.gleis.speichern` | 6 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:222 |
| `auditmappe.ziehen` | 6 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:429 |
| `auditmappe.zurueckziehen` | 6 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:372 |
| `erfahrung.festhalten-speichern` | 6 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:282 |
| `erfahrung.lehre-schliessen` | 6 | oui | code-anker src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:207 |
| `ma.abweichung.senden` | 6 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:217 |
| `nk.geste.erfassen` | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:248 |
| `nk.geste.erklaerung-zurueck` | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:442 |
| `nk.geste.korrektur` | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:408 |
| `nk.geste.ursache` | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:466 |
| `nk.geste.wiedereroeffnen` | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:517 |
| `nk.geste.zuruecknehmen` | 6 | oui | code-anker src/modules/audit/components/NkRegister.jsx:414 |
| `auditmappe.anlegen` | 5 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:351 |
| `auditmappe.wiederherstellen` | 5 | oui | code-anker src/modules/audit/components/AuditMappe.jsx:364 |
| `nk.geste.erklaerung` | 5 | oui | code-anker src/modules/audit/components/NkRegister.jsx:472 |
| `nk.panel.senden` | 5 | oui | code-anker src/modules/audit/components/NkRegister.jsx:572 |
| `qm.raeume` | 4 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:420 |
| `qm.schirm` | 4 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:329 |
| `nk.dossier` | 3 | oui | code-anker src/modules/audit/components/NkRegister.jsx:321 |
| `kontrolle.freigabe` | 2 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:377 |
| `ma.abweichung.meine` | 2 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:226 |
| `ma.abweichung.oeffnen` | 2 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:164 |
| `ma.abweichung.was` | 2 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:170 |
| `nk.wirksamkeit` | 2 | oui | code-anker src/modules/audit/components/NkRegister.jsx:375 |
| `abweichungen.tor` | 1 | oui | code-anker src/legacy/App.jsx:6011 |
| `auditmappe.tor` | 1 | oui | code-anker src/legacy/App.jsx:5711 |
| `hoch474-qmcockpit` | 1 | NON | None |
| `kontrolle.konflikt` | 1 | oui | code-anker src/modules/projekte/components/KontrolleVorbereiten.jsx:341 |
| `ma.abweichung` | 1 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:154 |
| `ma.abweichung.panel` | 1 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:169 |
| `ma.abweichung.text` | 1 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:197 |
| `ma.abweichung.wann` | 1 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:192 |
| `ma.abweichung.wo` | 1 | oui | code-anker src/modules/audit/components/MaAbweichungMelden.jsx:176 |
| `nk.panel.begruendung` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:614 |
| `nk.panel.massnahme-text` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:671 |
| `nk.panel.nachweis` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:781 |
| `nk.panel.schliessen-text` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:809 |
| `nk.panel.schwere` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:601 |
| `nk.panel.sofort-text` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:628 |
| `nk.panel.verantwortlich` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:674 |
| `nk.panel.wirksam` | 1 | oui | code-anker src/modules/audit/components/NkRegister.jsx:774 |
| `qm.ausserhalb` | 1 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:484 |
| `qm.fakt` | 1 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:59 |
| `qm.raum.ungelesen` | 1 | oui | code-anker src/modules/audit/components/QmUebersicht.jsx:462 |

Propositions (`rezept.ankerVorschlag`, pas des ancres, hors `fehlend`) : `nk.geste.schliessen` (4, présente), `nk.geste.bewerten` (3, présente), `nk.geste.sofort` (2, présente), `ma-abweichung` (1, présente), `ma.abweichung.senden` (1, présente), `ma.nk-erklaerung-senden` (1, présente), `nk-massnahme` (1, présente), `nk.geste.massnahme` (1, présente)

## Absentes à 40211a70b (`fehlend`)

| Ancre | Lectures Drehbuch | Citations rezept | Recettes | Du domaine | Écrans |
|---|---|---|---|---|---|
| `hoch474-qmcockpit` | 4 | 1 |  | oui | qmcockpit 3, telefon-hochformat-474 1 |
| `nk-r4` | 1 | 0 |  | non | nk-register 1 |
| `nk-r5` | 1 | 0 |  | non | nk-register 1 |

- `hoch474-qmcockpit` : nom de fiche du banc « Telefon hochformat 474 » (comme `hoch474-material`), jamais posé ; l'écran rend `qmcockpit.tor` / `qm.schirm`. Absent AVANT : la refonte n'a pas à le créer, mais ne doit pas le compter comme régression.
- `nk-r4`, `nk-r5` (drehbuch 2026-12-01.v3, schirm nk-register) : identifiants d'exigence, pas des ancres ; absents à 40211a70b.

