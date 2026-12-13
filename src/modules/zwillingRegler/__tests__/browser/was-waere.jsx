// ============================================================
//  Z1 · Konzept Zeile 201 (13.12.2026) — SCÈNE « Was wäre wenn? » dans la bande (captures). DONNÉES INVENTÉES, aucun réseau.
//  La VRAIE bande et le VRAI panneau sous la feuille de l'app, dans la coque (.shell > main > .content).
//  ?v=plan|unterkunft|koord|datencenter|lohnmonat   ?an=0 (clé zwilling:was_waere_ueberall_1213 éteinte)   ?zu=1 (panneau fermé)
//  ?prem=1 (bande premium)   ?dark=1   ?art=<sorte>   ?verweigert=1 (« Büro fehlt » refusé par le serveur)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import * as W from "../hotfix-regler-1213.welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", ...(q.get("an") === "0" ? {} : { "zwilling:was_waere_ueberall_1213": "an" }), ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const v = q.get("v") || "plan";
const HEUTE = "2026-12-13";
const f = (id, x) => ({ id, schwere: "orange", impakt: "termin", anzahl: 1, beleg: {}, nichtGemessen: false, ziel: v, anker: null, ...x });
const FAELLE = {
  plan: [f("e1", { regel: "einweisung_fehlt", schwere: "rot", text: "Einweisung fehlt", ursache: "Für die Schicht ist keine Einweisung eingetragen.", baustelle: "Baustelle Nord · Gleis 3", tag: "2026-12-14" })],
  unterkunft: [f("u1", { regel: "unterkunft_fehlt", text: "Unterkunft fehlt", baustelle: "Baustelle Süd · Weiche 12", tag: "2026-12-16", anzahl: 2 })],
  koord: [f("k1", { regel: "aufgabe_offen", text: "Abweichung ohne Aufgabe", baustelle: "Baustelle Nord · Gleis 3" })],
  datencenter: [f("d1", { regel: "dokument_offen", text: "Dokument ohne Anfrage" })],
  lohnmonat: [f("l1", { regel: "monat_nicht_abschliessbar", text: "Monat lässt sich so nicht abschließen", anzahl: 4 })],
};
const NETZ = { modelle: [], funktionen: [{ id: "f-dispo", name: "Disposition" }, { id: "f-lohn", name: "Lohnbuchhaltung" }, { id: "f-sipo", name: "Sicherungsplanung" }], laufend: [], zuordnungen: [] };
const vorschau = q.get("verweigert") === "1" ? { fehler: true, code: "42501" } : W.vorschau("vertretung", { abwesend: ["verwaltung"] });
const start = { weeks: W.planWochen(HEUTE), netz: NETZ, vorschau, ...(q.get("art") ? { art: q.get("art") } : {}) };
const quellen = { start, plan: async () => start.weeks, netz: async () => NETZ, vorschau: async (art, e) => (q.get("verweigert") === "1" ? { fehler: true, code: "42501" } : W.vorschau(art, e)) };
createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">
      <ZwillingModulBand view={v} drole={v === "datencenter" ? "verwaltung" : "chefin"} welt={{}} ansichten={[v, "plan", "tagesberichte_team"]} go={() => {}} faelle={FAELLE[v] || []} jetzt="2026-12-13T08:00:00Z"
        wasWaereOffen={q.get("zu") !== "1"} wasWaereQuellen={quellen} />
      <div style={{ height: 200, borderRadius: 14, border: "1px dashed var(--linie)", display: "grid", placeItems: "center", color: "var(--tx-muted)", fontSize: "var(--fs-sm)" }}>Bildschirm des Moduls</div>
    </div></main>
  </div>,
);
