// ============================================================
//  M10-B3 (04.12) · SCÈNE DE LA PORTE VISUELLE — les écrans que le lot B3 touche, sous la VRAIE feuille de l'app et la
//  carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an) plus
//  les clés des écrans (projekte:nachtrag_zahlung, projekte:nachtrag_tracker). DONNÉES INVENTÉES, aucun réseau.
//  ?s=zahlung | nachweis | antrag | parameter | checkliste | pdf-projekt | pdf-nachtrag   ?dark=1 : html[data-theme=dark].
//  Les dépôts sont simulés (rien n'est écrit). Les PDF : window.__pdf = octets en base64.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { emptyBlock } from "../../../../lib/woche.js";
import { checklisteGrappen } from "../../../../lib/checkliste.js";
import { pdfBytes } from "../../../../lib/export/pdf.js";
import { projekteRepository } from "../../repository.js";
import { projektDokument, nachtragDokument } from "../../export.js";
import { budgetStand } from "../../logic.js";
import NachtragZahlung from "../../components/NachtragZahlung.jsx";
import NachtragNachweis from "../../components/NachtragNachweis.jsx";
import TrackerAntrag from "../../components/TrackerAntrag.jsx";
import TrackerParameter from "../../components/TrackerParameter.jsx";
import Checkliste from "../../components/Checkliste.jsx";

const KARTE = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  "projekte:nachtrag_zahlung": "an", "projekte:nachtrag_tracker": "an" };
const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
setDemo(true); schalterLeserSetzen(() => KARTE); _readFromFuerBank(KARTE);
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
window.__rufe = [];
projekteRepository.nachtragZahlung = async (a) => { window.__rufe.push(["nachtragZahlung", a]); return {}; };
projekteRepository.nachtragNachweisSetzen = async (a) => { window.__rufe.push(["nachtragNachweisSetzen", a]); return {}; };
projekteRepository.nachtragErfassen = async (a) => { window.__rufe.push(["nachtragErfassen", a]); return { id: "nt-b3", nr: "N-012", ...a }; };

const NT = { id: "nt-b3-1", nr: "N-007", projektId: "p-b3", status: "abgerechnet", betreff: "Mehrstunden Sicherungsposten KW 45", typ: "budget",
  betrag: 4000, betragBeantragt: 20000, positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz Sicherungsaufsicht", einheit: "h", preis: 40, menge: 500, mengeGenehmigt: 100 }],
  zahlungen: [{ id: "z1", betrag: 1500, datum: "2026-11-20", hinweis: "Abschlag" }], rechnungNr: "RE-2026-0412",
  dateien: [{ dateiId: "f1", name: "Stundenzettel-KW45.pdf", typ: "application/pdf" }, { dateiId: "f2", name: "Foto-Baustelle.jpg", typ: "image/jpeg" }],
  einsaetze: ["SID-4471"], lnIds: ["LN-2026-118"], ts: "2026-11-02T08:00:00.000Z",
  verlauf: [{ von: "eingereicht", nach: "genehmigt", akteur: "GF (erfunden)", notiz: "Kunde: 100 h", ts: "2026-11-10T09:00:00.000Z" }] };
const pos = (n) => Array.from({ length: n }, (_, i) => ({ nr: `01.01.00${String(i + 1).padStart(2, "0")}`, kurztext: `[h] Leistung ${i + 1} (erfunden)`, einheit: "h", preis: 38 + i }));
const losT = (n) => ({ positionen: pos(n).map((p, i) => ({ nr: p.nr, kurztext: p.kurztext, preis: p.preis, gesamt: 400, mengeBezahlt: 330, rest: 70, restAnteil: 0.175,
  status: i === 0 ? "Alarm – NT beantragen" : i === 1 ? "Achtung" : "OK", ntVorschlag: i === 0 ? 130 : 0, ntBedarf: i === 1 ? 20 : 0 })), kpi: { budget: 52000, restNetto: 9100, restAnteil: 0.175, statusKurz: "Alarm" } });
const LOSE = [{ los: { id: "los_A", projektNr: "G0115-A", titel: "Los A · Nordkopf (erfunden)", positionen: pos(5) }, losT: losT(5) },
  { los: { id: "los_B", projektNr: "G0115-B", titel: "Los B · Südkopf (erfunden)", positionen: pos(3) }, losT: losT(3) }];
const PROJEKT = { id: "p-b3", titel: "Gleiserneuerung Musterstrecke (erfunden)", kunde: "Bahnbau Muster AG (erfunden)", pnr: "G0115", anrs: ["A-4711"],
  budget: { gesamt: 5000 }, vertrag: { auftraggeber: "Bahnbau Muster AG", vergabeNr: "V-2026-77", massnahme: "Gleiserneuerung" },
  tracker: { alarm: 0.25, warn: 0.4 }, lose: [{ id: "los_A", projektNr: "G0115-A", kurz: "Nord", bestellNr: "4711", budgetNetto: 52000, positionen: pos(5) }, { id: "los_B", projektNr: "G0115-B", kurz: "Süd", positionen: pos(3) }] };
const W = (() => {
  const b = emptyBlock();
  for (const d of [0, 1, 2, 3, 4]) {
    b.titles[d] = "Musterstrecke km 12–14 (erfunden)";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Bahnbau Muster AG", anr: d < 2 ? "A-4711" : "A-4712", pnr: "G0115", z: { eigentum: { massnahme: "josan", material: "josan", personal: "josan" } } };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 5 ? { gemeldet: "Max Beispiel (erfunden)", funktion: "150 SA" } : {})) }];
  b.mat = [];
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
})();

const s = q.get("s") || "zahlung";
const rahmen = (kind) => <main className="content"><div className="kf-lt stk" data-b3-szene={s}><section className="sec"><div className="sec-b">{kind}</div></section></div></main>;
let inhalt = null;
if (s === "zahlung") inhalt = rahmen(<NachtragZahlung n={NT} akteur="PM (erfunden)" darfSchreiben toast={() => {}} />);
if (s === "nachweis") inhalt = rahmen(<NachtragNachweis n={NT} akteur="PM (erfunden)" darfSchreiben toast={() => {}} />);
if (s === "antrag") inhalt = <main className="content"><TrackerAntrag projekt={PROJEKT} lose={LOSE} losId="los_A" param={{ mwst: 0.19 }} nachtraege={[]} akteur="GF (erfunden)" darf toast={() => {}} /></main>;
if (s === "parameter") inhalt = <main className="content"><TrackerParameter projekt={PROJEKT} darf onSpeichern={async () => {}} /></main>;
if (s === "checkliste") { const g = { ...checklisteGrappen({ weeks: [W] })[0], nurAnr: "A-4712" };
  inhalt = <main className="content"><Checkliste weeks={[W]} gruppe={g} aktenRegister={null} projekte={[]} darfZeitraum onZeitraum={() => {}} /></main>; }
if (s.startsWith("pdf-")) {
  const ist = { gesamtStunden: 40, ohnePreisStunden: 40, verbraucht: 0, schichten: 5, perioden: { kw: [{ label: "KW 45", schichten: 5, stunden: 40, verbraucht: 0 }] } };
  const dok = s === "pdf-projekt" ? projektDokument({ projekt: PROJEKT, ist, budget: budgetStand(PROJEKT, ist, []) }) : nachtragDokument({ projekt: PROJEKT, nachtrag: { ...NT, status: "genehmigt" } });
  pdfBytes(dok).then((b) => { let t = ""; for (const x of b) t += String.fromCharCode(x); window.__pdf = btoa(t); }, (e) => { window.__pdf = "FEHLER " + e.message; });
  inhalt = <main className="content"><p>PDF</p></main>;
}
createRoot(document.getElementById("root")).render(inhalt);
window.__bereit = true;
