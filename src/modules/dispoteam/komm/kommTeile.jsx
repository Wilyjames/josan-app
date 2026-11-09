// 08.11.2026 · KOMM-DESIGN-3 — les petites pièces de la maquette partagées par KommTeam et ses rubriques.
import { createElement, useEffect, useState } from "react"; import { createPortal } from "react-dom";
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
/** FIX-TEAM 09.11 (ordre de Wilfrid, relayé par A) : un service = un rond de SA couleur et son pictogramme blanc (src/lib/abteilungIkonen.js), jamais d'initiales. */
export function AbtAv({ ik, cls = "" }) {
  return <span className={"av km-abt " + cls} data-ikone={ik.motiv} style={{ "--ab": ik.farbe }}><svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d={ik.pfad} fill="currentColor" /></svg></span>;
}
/** Le fil d'un service ouvert dans Team (DispoFaden, gardé tel quel : DispoChatFaeden.jsx ne se touche pas, banc ma-chat-sprache-ui ⑥)
 *  porte un 💬 dans son en-tête : on y pose le rond du service, par portail, dans ce même emplacement (.sec-n). */
export function FadenKopfAv({ ik, wurzel }) {
  const [ziel, setZiel] = useState(null);
  useEffect(() => {
    const finde = () => { const w = document.querySelector(wurzel); const n = w && w.querySelector(".sec-h .sec-n"); setZiel((alt) => (alt === n ? alt : n || null)); };
    finde(); const w = document.querySelector(wurzel); if (!w || typeof MutationObserver !== "function") return undefined;
    const mo = new MutationObserver(finde); mo.observe(w, { childList: true, subtree: true }); return () => mo.disconnect();
  }, [wurzel]);
  return ziel ? createPortal(<AbtAv ik={ik} cls="sm km-abt-kopf" />, ziel) : null;
}
/** `tick(st)` de la maquette : gesendet ✓ · zugestellt ✓✓ · gelesen ✓✓ (couleur). */
export function Tick({ stand }) {
  if (stand === "gelesen") return <span className="read"><Ic n="checks" /></span>;
  return <Ic n={stand === "zugestellt" ? "checks" : "check"} />;
}

