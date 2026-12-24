// S5 (24.12.2026) — SCÈNE des trois listes, DONNÉES INVENTÉES, aucun réseau. ?v=gf|koord  ?dark=1  ?p=0 (Kompass d'hier)
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../styles.js";
import { setDemo } from "../../lib/storage.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { gfKennzahlen, abteilungsKacheln } from "../../modules/koordination/logic.js";
import { ZahlenCockpit } from "../../modules/koordination/components/GfCockpit.jsx";
import EntscheidungsSicht from "../../modules/koordination/components/EntscheidungsSicht.jsx";
import { lohnMinuten, zeilenVon } from "../../lib/entscheidungZeilen.js";
import { radarSicht } from "../../modules/koordination/sichten.js";
import { lohnMonatWunsch } from "../../modules/lohn/monatWunsch1223.js";

const q = new URLSearchParams(location.search), P = q.get("p") !== "0";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = P ? { "zwilling:premium_ueberall_1213": "an" } : {};
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const NAMEN = ["Anna Muster", "Bert Beispiel", "Cora Probe", "Dirk Erfunden", "Edda Beispiel"], ORTE = ["Baustelle Nord", "Baustelle Süd", "Baustelle Hafen"];
const abw = (n, monat, plus) => Array.from({ length: n }, (_, i) => ({ sid: `s-${monat}-${plus ? "p" : "m"}-${i}`, id: `ist_abweichung_${monat}_${plus}_${i}`, title: NAMEN[i % 5], person: NAMEN[i % 5], baustelle: ORTE[i % 3], tag: `${monat}-${String((i % 28) + 1).padStart(2, "0")}`, stand: plus ? "mehr" : "weniger", minuten: plus ? 25 + (i % 7) * 10 : -40 }));
const welt = { jetzt: "2026-12-24T08:00:00Z",
  lohnIstAbweichung: [...abw(130, "2026-10", true), ...abw(8, "2026-10", false), ...abw(91, "2026-11", true), ...abw(5, "2026-11", false)],
  lnFehlt: Array.from({ length: 9 }, (_, i) => ({ baustelle: `Baustelle ${i + 1}` })), belegeFehlen: [{ id: "b1", title: "Bus 3" }, { id: "b2", title: "Bus 7" }], schichtProblem: [{ sid: "x1", title: "Baustelle Hafen", tag: "2026-12-24" }] };
const DIGEST = { unbestaetigt: 0, belegeFehlen: 0, dokAb: 3, maNichtPlanbar: 0, baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 };
const geh = (view, a) => { window.__ziel = { view, monat: lohnMonatWunsch(), regel: a && a.regel }; };
const r = radarSicht("chefin", welt);
const inhalt = q.get("v") === "koord"
  ? <section className="sec"><div className="sec-h"><span className="sec-t">ESKALATIONEN & RADAR ({zeilenVon(r.fakten).length})</span></div><div className="sec-b"><EntscheidungsSicht fakten={r.fakten} stumm={r.stumm} minuten={lohnMinuten(welt)} profil="teamleiter" istErreichbar={() => true} onOeffnen={geh} ankerBasis="teamleiter-koord-cockpit" /></div></section>
  : <ZahlenCockpit zahlen={{ kennzahlen: { ...gfKennzahlen({ erloese: 1000, lohn: 300, kraftstoff: 50, kfzKosten: 50, verwaltungKosten: 100 }) }, kacheln: abteilungsKacheln({}), stundenJeName: new Map(), fuelModus: {}, geldFehler: false, lohnFehlt: false, digest: DIGEST }} mitarbeiter={[]} noten={{}} ko={{ entscheidungAufschuebe: [] }} akteur="chefin" oeffne={geh} welt={welt} />;
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><div className="shell" style={{ display: "block" }}><main className="main"><div className="content">{inhalt}</div></main></div></QueryClientProvider>);
