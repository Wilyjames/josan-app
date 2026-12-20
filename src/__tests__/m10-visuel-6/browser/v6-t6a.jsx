// M10-V5 (04.12) porte visuelle 6, lot T6a (clé zwilling:signal_regler_1204) : la sous-partie « Schwellen in Tagen und Priorität »
// (SignalReglerTeil) dans la coque d'une carte du Cockpit, sous la vraie feuille, clés de PROD ; lectures simulées (aucun réseau),
// signaux génériques (TÜV, Führerschein, Beleg, Material) — DONNÉES INVENTÉES, aucun nom.
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import SignalReglerTeil from "../../../modules/tagesbericht/components/SignalReglerTeil.jsx";
import { PROD } from "../../m10-visuel-5/browser/_v5-prod.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => ({ "tagesbericht:netz": "an", "zwilling:rejeu_reglage_1203": "an", "zwilling:signal_schwelle_1204": "an", "zwilling:signal_regler_1204": "an", ...PROD }));
const TUEV = "fahrzeug_tuev_laeuft_ab";
const FS = "fuehrerschein_laeuft_ab";
const KATALOG = [
  { signal: TUEV, richtung: "vor", tage: [60, 30, 7], min: 1, max: 180, prio: ["info", "wichtig", "kritisch"], einstellbar: true, gesperrt_grund: null },
  { signal: FS, richtung: "vor", tage: [60, 30, 7], min: 1, max: 180, prio: ["info", "wichtig", "kritisch"], einstellbar: true, gesperrt_grund: null },
  { signal: "beleg_fehlt", richtung: "nach", tage: [3, 7, 14], min: 1, max: 60, prio: ["info", "wichtig", "kritisch"], einstellbar: false, gesperrt_grund: "kraftstoff_geld" },
  { signal: "material_rueckgabe_ueberfaellig", richtung: "nach", tage: [7], min: 1, max: 60, prio: ["wichtig"], einstellbar: false, gesperrt_grund: "faelle_nicht_gelesen" },
];
const LESEN = { katalog: KATALOG, regler: [{ signal: TUEV, tage: [90, 30, 7], prioritaet: "normal", version: 3 }],
  liste: [{ version: 3, art: "anwenden", signal: TUEV, alt: { tage: [60, 30, 7], prioritaet: "normal" }, neu: { tage: [90, 30, 7], prioritaet: "normal" }, zurueck_auf: null, quelle: "hand", grund: "früher planen", von_ich: true, gilt: true }] };
const LAGE = { stichtag: "2026-12-04", signale: { [TUEV]: { gelesen: true, tage: [-3, 0, 5, 20, 45, 75], ausserhalb: 0 }, [FS]: { gelesen: false },
  beleg_fehlt: { gelesen: false }, material_rueckgabe_ueberfaellig: { gelesen: false } } };
window.__rufe = [];
const repo = { lesen: async () => { window.__rufe.push("lesen"); return LESEN; }, lage: async () => { window.__rufe.push("lage"); return LAGE; },
  anwenden: async () => ({ version: 4, signal: TUEV }), zurueck: async () => ({ version: 5, signal: TUEV }) };
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const KARTE = { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
  border: "var(--bd)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" };
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <div style={KARTE} data-v6-karte="t6a"><SignalReglerTeil repo={repo} /></div>
    </div>
  </main>
);
