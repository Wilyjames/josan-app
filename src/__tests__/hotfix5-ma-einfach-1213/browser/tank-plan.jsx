// ============================================================
//  J2 · 13.12.2026 (Z1, concept ch. 6) — SCÈNE : « Nach deinem Plan » (Tank), la VRAIE carte TankPlanVorschlag sous la
//  vraie feuille, dans la coque du MA. ?z=betrag (montant) · ?z=offen (motif, pas de chiffre) · ?dark=1. Aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import TankPlanVorschlag from "../../../modules/maB3/TankPlanVorschlag.jsx";
import { naechsteFahrtVorschlag } from "../../../modules/kraftstoff/naechsteFahrt.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
const F = (datumIso, schichtId, km, eur, grund = "") => ({ datumIso, schichtId, baustelle: "BS Karlsruhe Gbf", km, eur, grund });
const Z = { fahrten: [F("2026-12-14", "s1", 186, 32.4), F("2026-12-16", "s3", null, null, "Adresse fehlt")] };
const heute = q.get("z") === "offen" ? "2026-12-15" : "2026-12-13";
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="tank"><div className="mx-page">
    <TankPlanVorschlag vorschlag={naechsteFahrtVorschlag(Z, { heute })} onAnfrage={() => {}} />
  </div></div></div></div>);
setTimeout(() => { window.__bereit = true; }, 300);
