// ============================================================
//  Z1 · ÉTAPE 5 (13.12.2026) — SCÈNE « la bande Zwilling » (captures). DONNÉES INVENTÉES, aucun réseau.
//  La VRAIE bande sous la VRAIE feuille de l'app, dans la coque (.shell > main > .content), au-dessus d'un écran factice.
//  ?v=plan|unterkunft|lohnmonat|material   ?an=0 (clé éteinte : rien)   ?dark=1   ?liste=1 (la liste ouverte) ?warum=1 (et le premier « Warum? » ouvert)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "smart.verbunden_alle": "ein", ...(q.get("an") === "0" ? {} : { "zwilling:modul_band_1213": "an" }), ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}), ...(q.get("sim") === "1" ? { "zwilling:q6_konzept_1213": "an" } : {}) });   // Z1 D1 : ?prem=1 · Q6 l.87 : ?sim=1
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const v = q.get("v") || "plan";
const f = (id, x) => ({ id, schwere: "orange", impakt: "termin", anzahl: 1, beleg: {}, nichtGemessen: false, ziel: v, anker: null, ...x });
const FAELLE = {
  plan: [
    f("e1", { regel: "einweisung_fehlt", schwere: "rot", text: "Einweisung fehlt", ursache: "Für die Schicht ist keine Einweisung eingetragen.", sid: "s1", baustelle: "Baustelle Nord", tag: "2026-12-14", beginn: "2026-12-14T05:00:00Z", beleg: { autor: "Dispo (erfunden)", zeit: "12.12.2026 17:30" } }),
    f("e2", { regel: "schicht_problem", text: "Schicht auf Problem-Status", ursache: "Die Schicht wurde als Problem markiert.", sid: "s2", baustelle: "Baustelle Süd", tag: "2026-12-15", stunden: 24 }),
    f("e3", { regel: "rechnung_fehlt", text: "Rechnung fehlt", ursache: "Für die aktive Baustelle der Woche liegt keine Rechnung vor.", baustelle: "Baustelle West", anzahl: 2 }),
    f("e4", { regel: "ma_nicht_planbar", text: "Mitarbeiter nicht planbar", ursache: "Ein Nachweis fehlt oder ist abgelaufen.", anzahl: 3 }),
    f("e5", { regel: "pflicht_vor_einsatz", text: "Pflicht nicht gedeckt vor dem Einsatz", nichtGemessen: true }),
  ],
  unterkunft: [f("u1", { regel: "unterkunft_fehlt", text: "Unterkunft fehlt", ursache: "Für die geplante Schicht ist keine Unterkunft reserviert.", baustelle: "Baustelle Nord", tag: "2026-12-16", anzahl: 2 })],
  lohnmonat: [f("l1", { regel: "monat_nicht_abschliessbar", text: "Monat lässt sich so nicht abschließen", ursache: "Offene Abschlusspunkte ab dem 25.", anzahl: 4 })],
  material: q.get("sim") === "1" ? [f("m1", { regel: "material_nicht_bereit", text: "Material nicht bereit", ursache: "Für die Baustelle ist kein Material reserviert.", baustelle: "Baustelle Nord", anzahl: 1 })] : [],
};
createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">
      <ZwillingModulBand view={v} drole="chefin" welt={{}} ansichten={["plan", "unterkunft", "material", "lohnmonat", ...(q.get("sim") === "1" ? ["zwilling_regler"] : [])]} go={() => {}} faelle={FAELLE[v]} jetzt="2026-12-13T08:00:00Z" listeOffen={q.get("liste") === "1" || q.get("warum") === "1"} />
      <div style={{ height: 240, borderRadius: 14, border: "1px dashed var(--linie)", display: "grid", placeItems: "center", color: "var(--tx-muted)", fontSize: 13 }}>Bildschirm des Moduls</div>
    </div></main>
  </div>,
);
if (q.get("warum") === "1") setTimeout(() => { const d = document.querySelector(".zmb-warum"); if (d) d.open = true; }, 50);
