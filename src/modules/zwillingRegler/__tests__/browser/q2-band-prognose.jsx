// ============================================================
//  Z1 · Q2 ligne 83 (13.12.2026) — SCÈNE « la bande Zwilling avec sa prévision » (captures). DONNÉES INVENTÉES, aucun réseau.
//  La VRAIE bande dans la coque, la prévision déposée comme le Vorausblick la dépose.
//  ?v=plan|dokumente|abwesenheiten   ?vb=0 (rien de déposé : « noch nicht berechnet »)   ?prem=1   ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import { vorausblickMelden } from "../../q2/bandPrognose.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", "zwilling:q2_konzept_1213": "an", ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

if (q.get("vb") !== "0") vorausblickMelden({
  abdeckung: { stand: "gemessen", fehlend: [], wochen: [
    { kw: 51, isoJahr: 2026, bedarf: 40, kapazitaet: 40, defizit: 0, funktionen: [], unsicher: 0, ton: "ok" },
    { kw: 52, isoJahr: 2026, bedarf: 42, kapazitaet: 39, defizit: 3, funktionen: [{ funktion: "Sicherungsposten", defizit: 2 }, { funktion: "Bahnerder", defizit: 1 }], unsicher: 0, ton: "gefahr" }] },
  ablauf: { stand: "gemessen", treffer: [{ id: "d1", stueck: "Nachweis A", gueltigBis: "2026-12-20", schichten: 2, ersteTag: "2026-12-21", funktionen: [] }] },
  abwesenheit: { stand: "gemessen", planGelesen: true, wochen: [{ kw: 51, sicher: { personen: 2, tage: 6 }, moeglich: { personen: 1 }, schichten: 3 }] },
});
const v = q.get("v") || "plan";
const f = (id, x) => ({ id, schwere: "orange", impakt: "termin", anzahl: 1, beleg: {}, nichtGemessen: false, ziel: v, anker: null, ...x });
const FAELLE = [
  f("e1", { regel: "einweisung_fehlt", schwere: "rot", text: "Einweisung fehlt", ursache: "Für die Schicht ist keine Einweisung eingetragen.", sid: "s1", baustelle: "Baustelle Nord", tag: "2026-12-14" }),
  f("e2", { regel: "schicht_problem", text: "Schicht auf Problem-Status", ursache: "Die Schicht wurde als Problem markiert.", sid: "s2", baustelle: "Baustelle Süd", tag: "2026-12-15" }),
];
createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">
      <ZwillingModulBand view={v} drole="chefin" welt={{}} ansichten={["plan", "dokumente", "abwesenheiten", "lage"]} go={() => {}} faelle={FAELLE} jetzt="2026-12-13T08:00:00Z" />
      <div style={{ height: 200, borderRadius: 14, border: "1px dashed var(--linie)", display: "grid", placeItems: "center", color: "var(--tx-muted)", fontSize: 13 }}>Bildschirm des Moduls</div>
    </div></main>
  </div>,
);
