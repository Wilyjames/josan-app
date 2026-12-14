// ============================================================
//  J2 · 13.12.2026 (Z1, point f) — SCÈNE : le menu « Einreichen » (tuile Krankmeldung) et la feuille Krankmeldung,
//  VRAIS composants (C2Menu, C2Krank) dans la coque du MA et l'hôte de la feuille (ma-c2-hote), sous la vraie feuille. ?f=krank (la feuille) · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { C2Menu, C2Krank } from "../../../modules/ma-einreichen/MaC2Einreichen.jsx";
import "../../../modules/ma-einreichen/ma-c2-host.css";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
const nix = () => {};
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="team"><div className="ma-c2-hote ma-c2-fix">
    {q.get("f") === "krank" ? <C2Krank onAktion={nix} onSenden={nix} onFeld={nix} /> : <C2Menu onAktion={nix} />}
  </div></div></div></div>);
setTimeout(() => { window.__bereit = true; }, 400);
