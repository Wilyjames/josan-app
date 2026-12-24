// ============================================================
//  24.12.2026 · T3, lot 2 — LE MONTAGE de la feuille « Ersatzplan für … » dans la coque de l'app (ses couleurs), une seule à la fois.
//  Sans droit sur le Wochenplan : rien.
// ============================================================
import { createRoot } from "react-dom/client";
import { aktuellerLeser } from "../v2/anschluss/sicht.js";
import { Sofort } from "./Sofort.jsx";

let offen = null;
export function sofortZeigen(quelle, d = globalThis.document) {
  if (!d || !aktuellerLeser().darf.plan) return false;
  if (offen) offen();
  const ort = d.createElement("div"); ort.setAttribute("data-zwilling-ersatzplan", ""); (d.querySelector(".shell") || d.body).appendChild(ort);
  const root = createRoot(ort), zu = () => { if (offen === zu) offen = null; try { root.unmount(); } catch { /* déjà parti */ } ort.remove(); };
  offen = zu; root.render(<Sofort quelle={quelle} onZu={zu} />);
  return true;
}
