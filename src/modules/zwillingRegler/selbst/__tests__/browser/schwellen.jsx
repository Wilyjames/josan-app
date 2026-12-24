// Z4 (24.12.2026) — scène : l'onglet « Selbstständigkeit » avec la carte des trois nombres. DONNÉES INVENTÉES, aucun réseau.
// ?an=1 (clé) · ?darf=0 (autre profil) · ?refus=1 (le serveur refuse) · ?lesen=0 (pas lu) · ?dark=1. window.__rufe : les appels.
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { ReglerPanel } from "../../../etape7/ReglerSeite.jsx";

const q = new URLSearchParams(location.search); setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:regler_1213": "an", "zwilling:regler_premium_1213": "an", ...(q.get("an") === "1" ? { "zwilling:schwellen_admin_1224": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const std = { stufe3_faelle: 10, stufe4_faelle: 30, stufe5_faelle: 5 }, werte = { ...std }, fehler = (code) => { throw Object.assign(new Error("x"), { code }); };
window.__rufe = [];
const schwellenRpc = async (name, a) => { window.__rufe.push([name, a]); if (name === "zwilling_schwelle_setzen") { if (q.get("refus") === "1") fehler("42501"); werte[a.p_schluessel] = a.p_wert; return { wert: a.p_wert }; }
  if (q.get("lesen") === "0") fehler("57014"); return { darf: q.get("darf") !== "0", zahlen: Object.keys(std).map((k) => ({ schluessel: k, wert: werte[k], standard: std[k] })) }; };
const zeile = (id, e, stufe, a) => { const z3 = werte.stufe3_faelle, z4 = werte.stufe4_faelle; return { id, e, b: "Einsatz", m: "planung", d: "einsatz", art: "aktion", stufe, grenze: 4,
  verlauf: { ausgefuehrt: a, korrigiert: 0, fehler: 0, erlaubt: a >= z4 ? 4 : a >= z3 ? 3 : 2, ...(z3 !== 10 || z4 !== 30 ? { faelle_3: z3, faelle_4: z4 } : {}) } }; };
const P = { schwellenRpc, autonomieLesen: async () => ({ darf_autonomie: true, zeilen: [zeile("a1", "Erinnerung an eine offene Bestätigung (erfunden)", 2, 8), zeile("a2", "Aufgabe weitergeben (erfunden)", 3, 24)] }), autonomieSetzen: async () => ({}) };
P.lesen = async () => ({ ziele: [], matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true, tag: "2026-12-24" });
createRoot(document.getElementById("root")).render(<div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content"><ReglerPanel porten={P} tabStart="autonomie" seite /></div></main></div>);
