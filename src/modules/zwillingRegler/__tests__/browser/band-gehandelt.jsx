// ============================================================
//  Z1 / F5b · Fähigkeit 9 (13.12.2026) — SCÈNE « Vom Zwilling erledigt » sur l'écran LN (captures). DONNÉES INVENTÉES,
//  aucun réseau : la VRAIE bande, avec le résultat de l'action posé par la scène (handelnSzene), la limite dite à côté
//  de « Rückgängig » (accord Z1).   ?dark=1   ?zurueck=1 (après Rückgängig)   ?a=fehlt (« LN anfordern », ligne ②)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import { LN_UNTERSCHRIFT, LN_FEHLT } from "../../verhalten/bandHandlungLn.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", "zwilling:band_handeln_1213": "an" });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const FAELLE = [{ id: "ln_unterschrift_fehlt:d-1", regel: "ln_unterschrift_fehlt", schwere: "orange", impakt: "geld", anzahl: 1, beleg: {},
  nichtGemessen: false, ziel: "ln", anker: "postfach", text: "Unterschrift oder Seite fehlt", ursache: "Der Rücklauf ist unvollständig.", baustelle: "Baustelle Nord · Gleis 3" }];
const H = q.get("a") === "fehlt" ? LN_FEHLT : LN_UNTERSCHRIFT;
const handeln = { text: H.text, grenze: H.grenze, rueckgaengig: async () => ({ zurueck: true }) };
createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">
      <ZwillingModulBand view="ln" drole="lnb" welt={{}} ansichten={["ln"]} go={() => {}} faelle={FAELLE} jetzt="2026-12-13T09:00:00Z" handelnSzene={handeln} />
      <div style={{ height: 200, borderRadius: 14, border: "1px dashed var(--linie)", display: "grid", placeItems: "center", color: "var(--tx-muted)", fontSize: "var(--fs-sm)" }}>Bildschirm des Moduls</div>
    </div></main>
  </div>);
if (q.get("zurueck") === "1") setTimeout(() => { const b = document.querySelector('[data-geste="rueckgaengig"]'); if (b) b.click(); }, 400);
