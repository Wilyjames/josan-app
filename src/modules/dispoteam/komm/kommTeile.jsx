// 08.11.2026 · KOMM-DESIGN-3 — les petites pièces de la maquette partagées par KommTeam et ses rubriques.
import { createElement } from "react";
import { IC, RIC } from "./kommIcons.js";

/** `ic(n, c)` de la maquette. */
export function Ic({ n, c = "" }) {
  return <svg className={"i " + c} viewBox="0 0 24 24" aria-hidden="true">{(IC[n] || []).map(([t, a], i) => createElement(t, { key: i, ...a }))}</svg>;
}
/** `ro(k)` du rail de la maquette. */
export function Ro({ n }) {
  return <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">{(RIC[n] || []).map(([t, a], i) => createElement(t, { key: i, ...a }))}</svg>;
}
/** `pav` / `cav` de la maquette. */
export function Av({ z, cls = "" }) {
  if (z.art === "grp") return <span className={"av grp " + cls} style={{ "--ab": z.farbe }}><Ic n={z.ikone} /></span>;
  return <span className={"av " + cls} style={{ "--ab": z.farbe }}>{z.ini}</span>;
}
/** `tick(st)` de la maquette : gesendet ✓ · zugestellt ✓✓ · gelesen ✓✓ (couleur). */
export function Tick({ stand }) {
  if (stand === "gelesen") return <span className="read"><Ic n="checks" /></span>;
  return <Ic n={stand === "zugestellt" ? "checks" : "check"} />;
}

