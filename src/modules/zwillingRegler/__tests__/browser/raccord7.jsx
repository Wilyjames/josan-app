// ============================================================
//  Z1 · RACCORDEMENT 7 (13.12.2026) — SCÈNE « une seule voix » (captures). DONNÉES INVENTÉES, aucun réseau.
//  Les VRAIS composants sous la VRAIE feuille de l'app ; le poids et la voix sont CALCULÉS sur un monde inventé.
//  ?v=lage|stimme|ma|ma-tiroir|schicht|urlaub   ?auf=1 (aperçu ouvert)   ?dark=1   ?an=0 (clé éteinte : rien)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingAccueil from "../../raccord7/ZwillingAccueil.jsx";
import MaZwilling, { MaZwillingDarstellung } from "../../raccord7/MaZwilling.jsx";
import ImpaktVorschau from "../../etape5/ImpaktVorschau.jsx";
import JosanTiroir from "../../../smart/components/JosanTiroir.jsx";
import MeinZwilling from "../../../tagesbericht/components/MeinZwilling.jsx";
import { zwillingMelden } from "../../etape5/zwillingStand.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const an = q.get("an") !== "0";
_readFromFuerBank({ "entscheidungen:tausch_offen": "an", ...(an ? { "zwilling:raccord_7_1213": "an" } : {}), ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });   // Z1 D1 : ?prem=1
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const v = q.get("v") || "lage";
const JETZT = "2026-12-13T08:00:00.000Z";
const WELT = { jetzt: JETZT, tauschOffen: [{ id: "t1", tag: "2026-12-12" }, { id: "t2", tag: "2026-12-11" }], bestaetigungOffen: 4,
  problemSchichten: [{ block: 0, tag: 1, status: "Problem" }, { block: 1, tag: 2, status: "Problem" }] };
const A = (regel, text, extra = {}) => ({ id: regel + (extra.n || ""), regel, text, rang: 1, aktion: { view: "plan" }, ...extra });
const KOMPASS = { gelesen: true, stumm: [], aufgaben: [A("schicht_problem", "Schicht ohne Besetzung", { anzahl: 2 }), A("einweisung_fehlt", "Einweisung fehlt"), A("schicht_unbestaetigt", "Schicht unbestätigt", { anzahl: 3 })] };
const DATEN = { heute: "2026-12-13",
  funktionen: [{ funktion_id: "f1", name: "Disposition Nord", als: "titular" }, { funktion_id: "f2", name: "Einsatzplanung Ost", als: "vertretung" }],
  schritte: [{ aufgabe_id: "s1", name: "Neue Baustelle", nr: 2, anzahl: 5, titel: "Team für Baustelle Ost einplanen", funktion: "Disposition Nord", frist: "2026-12-15", naechster: { name: "Einsatzplanung Ost", funktion_id: "f2" } },
    { aufgabe_id: "s2", name: "Ersatz", nr: 1, anzahl: 3, titel: "Ersatz für Schicht Mi 16.12. finden", funktion: "Einsatzplanung Ost", frist: "2026-12-14" }],
  auftraege: [{ id: "a1", titel: "Fahrgemeinschaft Baustelle Nord prüfen", funktion: "Disposition Nord", frist: "2026-12-16" }],
  signale: [{ typ: "schicht_unbestaetigt", funktion: "Disposition Nord" }],
  vertretung: { ich_vertrete: [{ funktion_id: "f2", funktion: "Einsatzplanung Ost", datum: "2026-12-13", titular: "Testperson D" }], mich_vertreten: [{ funktion_id: "f1", funktion: "Disposition Nord", rang: 1, name: "Testperson E" }] } };
const MZ = (p) => // eslint-disable-line react-refresh/only-export-components -- scène de banc, aucun rafraîchissement à chaud
  <MeinZwilling {...p} start={DATEN} ich={{ kontoId: "k1", name: "Testperson F", drole: "einsatzleiter" }} heute="2026-12-13" lesen={async () => DATEN} />;
const MA_S = {
  schicht: [{ id: "schicht:1", bereich: "schichten", titel: "Schicht bestätigen", detail: "15.12.2026 · Baustelle Nord", zustand: "zu bestätigen", ton: "orange", am: "ma", wer: "Du", seit: "2026-12-12" }],
  aufgaben: [{ id: "schicht:1", bereich: "schichten", titel: "Schicht bestätigen", detail: "15.12.2026 · Baustelle Nord", zustand: "zu bestätigen", ton: "orange", am: "ma", wer: "Du", seit: "2026-12-12" },
    { id: "dok:1", bereich: "dokumente", titel: "Unterweisung Baustelle Nord", detail: "", zustand: "zu unterschreiben", ton: "orange", am: "ma", wer: "Du", seit: "2026-12-11" }],
  betrifft: [{ id: "antrag:u1", bereich: "antraege", titel: "Urlaub", detail: "28.12.2026 – 30.12.2026", zustand: "wartet auf Entscheidung", ton: "blau", am: "buero", wer: "Geschäftsführung", seit: "2026-12-10" },
    { id: "kf:1", bereich: "kraftstoff", titel: "Tankbeleg", detail: "09.12.2026", zustand: "in Prüfung", ton: "blau", am: "buero", wer: "Kraftstoff", seit: "2026-12-09" }],
  naechste: null, nichtLesbar: ["Abläufe"], laedt: 0 };
MA_S.naechste = MA_S.aufgaben[0];
const NAECHSTE = { datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" };

let inhalt;
if (v === "lage") inhalt = <section className="lage start-seite sx">{an ? <ZwillingAccueil drole="einsatzleiter" kompass={KOMPASS} onGehZu={() => {}} welt={WELT} MeinZwillingKomponente={MZ} mitMeinZwilling /> : null}</section>;
else if (v === "stimme") {
  zwillingMelden({ profil: "einsatzleiter", view: "lage", welt: WELT, band: null });
  inhalt = <JosanTiroir offen onZu={() => {}} beruf="Josan" kontext={[{ id: "schirm", wort: "Schirm", wert: "Lage" }, { id: "woche", wort: "Woche", wert: "KW 51" }]}
    beifahrer={{ gelesen: true, saetze: [], weitere: 0, anderswo: 0, grund: null }} onGehZu={() => {}} onLage={() => {}} onGanz={() => {}} />;
} else if (v === "ma" || v === "ma-tiroir") inhalt = an ? <div style={{ maxWidth: 720 }}><MaZwillingDarstellung s={MA_S} naechste={NAECHSTE} offen={v === "ma-tiroir"} /></div> : <MaZwilling daten={{ weeks: [] }} me={{ id: "m1" }} name="Testperson A" />;
else if (v === "schicht") inhalt = <section className="sec"><div className="sec-b"><div className="k2-teamwrap"><table className="k2-team"><thead><tr><th>Funktion</th><th>Gemeldet als</th><th>Abgerechnet als</th></tr></thead>
  <tbody><tr><td>100 SI</td><td>Testperson A</td><td></td></tr><tr><td>150 SA</td><td>Testperson B</td><td></td></tr></tbody></table>
  <button className="btn-addp">+ Mitarbeiter</button><ImpaktVorschau geste="schicht_besetzung" schicht={{ baustelle: "Baustelle Nord", datum: "2026-12-14", uhrzeit: "07:00-15:30", sid: "sid-7", personen: 2 }} welt={WELT} profil="einsatzleiter" lektionen={[{ id: "l1", stand: "treffen", baustelle: "Baustelle Nord", text: "Zufahrt nur über das Nordtor — die Südeinfahrt ist ab 7 Uhr gesperrt." }]} /></div></div></section>;
else inhalt = <section className="sec"><div className="sec-b"><div className="kf-item orange"><div><b>🏖 Urlaub · Testperson A</b> · Di 15.12. – Fr 18.12.</div>
  <div className="antrag-btns"><button className="ok">✓ Genehmigen</button><button className="no">Ablehnen</button>
  <ImpaktVorschau geste="urlaub" antrag={{ id: "u1", typ: "urlaub", name: "Testperson A", von: "2026-12-15", bis: "2026-12-18" }}
    einsaetze={[{ baustelle: "Baustelle Nord", datum: "2026-12-15", uhrzeit: "07:00-15:30" }, { baustelle: "Baustelle Nord", datum: "2026-12-16", uhrzeit: "07:00-15:30" }, { baustelle: "Baustelle Ost", datum: "2026-12-17", uhrzeit: "22:00-06:00" }]}
    welt={WELT} profil="verwaltung" lektionen={[]} /></div></div></div></section>;

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">{inhalt}</div></main>
  </div>,
);
if (q.get("auf") === "1") setTimeout(() => { for (const d of document.querySelectorAll(".ziv, .zp-impakt")) d.open = true; }, 80);
