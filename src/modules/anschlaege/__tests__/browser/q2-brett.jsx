// ============================================================
//  Z1 · Q2 (13.12.2026) — SCÈNE « Schwarzes Brett : Schichten in Gefahr » (captures). DONNÉES INVENTÉES, aucun réseau.
//  ?q2=1 (zwilling:q2_konzept_1213) · ?dark=1 · ?auf=1 (la liste « ohne Lesebestätigung » dépliée)
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo, sSet } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { ANSCHLAEGE_KEY, LESUNGEN_KEY } from "../../repository.js";
import SchwarzesBrett from "../../components/SchwarzesBrett.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:design": "an", ...(q.get("q2") === "1" ? { "zwilling:q2_konzept_1213": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const mo = (() => { const d = new Date(`${heute}T12:00:00Z`); return plus(heute, -((d.getUTCDay() + 6) % 7)); })();
const leer = (uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const NAMEN = ["Person A (erfunden)", "Person B (erfunden)", "Person C (erfunden)", "Person D (erfunden)", "Person E (erfunden)"];
const block = (titel, tage, namen) => ({ titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? titel : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => leer(tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: namen.map((n) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: n, funktion: "100" }])) })) });
const plan = [0, 7, 14].map((k, i) => ({ tag: `KW-q2-${i}`, monday: plus(mo, k), blocks: [
  block("Baustelle Nord · Gleis 3", [0, 1, 2, 3], NAMEN.slice(0, 3)), block("Baustelle Süd · Weiche 12", [2, 3, 4], NAMEN.slice(2, 5)) ] }));
const MA = NAMEN.map((n, i) => ({ id: `ma-${i}`, name: n, funktion: "100" }));
const Q = { mitarbeiter: MA, droles: ["einsatzleiter", "lohn"] };
const ts = Date.now() - 86400000;
await sSet(ANSCHLAEGE_KEY, { items: [
  { id: "an-1", titel: "Neue Sicherheitsregel an der Weiche 12", text: "Ab sofort gilt an der Weiche 12 die erweiterte Sperrzone. Bitte vor der nächsten Schicht lesen und bestätigen.", zielgruppe: "alle", gueltigBis: plus(heute, 30), von: "Büro", vonRolle: "einsatzleiter", ts },
  { id: "an-2", titel: "Betriebsversammlung", text: "Kurzer Hinweis zur Versammlung am Monatsende.", zielgruppe: "alle", gueltigBis: plus(heute, 2), von: "Büro", vonRolle: "einsatzleiter", ts },
] });
await sSet(LESUNGEN_KEY, { "an-1": { "ma-1": new Date(ts + 3600000).toISOString() }, "an-2": { "ma-0": new Date(ts + 3600000).toISOString(), "ma-2": new Date(ts + 3600000).toISOString(), "ma-3": new Date(ts + 3600000).toISOString() } });

const qc = new QueryClient();
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}><div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <SchwarzesBrett leser={{ istDispo: true, drole: "einsatzleiter", id: "d:buero", name: "Büro" }} darfVerwalten gesamtMitarbeiter={5} empfaengerQuellen={Q} risikoPlanStart={plan} toast={() => {}} />
  </div></main></div></QueryClientProvider>,
);
if (q.get("auf") === "1") setTimeout(() => { for (const b of document.querySelectorAll(".an-offene .linkbtn")) b.click(); }, 600);
