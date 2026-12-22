// ============================================================
//  EINSTELLEN EINFACH 1222 — LE MONTAGE dans la ville d'aujourd'hui (clé planspiel:plan_konzept_1222 ; AUS : rien n'est posé).
//   · la question « Einstellen » : la page de l'entreprise en tête du panneau ; la liste d'avant reste dessous, repliée ;
//   · l'onglet « Einstellen » d'une fiche : les réglages de ce lieu, puis tous ceux d'avant, repliés.
//  La ville refait son innerHTML à chaque redessin : la page garde SON nœud et le remet à sa place (l'état reste).
//  Le brouillon vit dans app._e22 (lage.js) : il passe d'une fiche à l'autre. Portes : app.reglerPorten (anschluss du catalogue).
// ============================================================
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { designSetzen } from "../../plan1222/design/index.js";
import { lageBauen } from "./lage.js";
import { stilSetzen } from "./stil.js";
import { Betrieb } from "./Betrieb.jsx";
import { OrtRegler } from "./Ort.jsx";
import { fuerOrt } from "./auswahl.js";

/** La réserve commune de la ville ; null tant que le catalogue n'est pas branché (alors : l'écran d'avant, seul). */
export function lageVon(app) {
  if (!app || !app.reglerPorten) return null;
  if (!app._e22 || app._e22.porten !== app.reglerPorten) Object.defineProperty(app, "_e22", { value: lageBauen(app.reglerPorten), configurable: true, enumerable: false });
  stilSetzen(); designSetzen();
  return app._e22;
}
export const einfachGelesen = (app) => { const l = app && app._e22; if (l) l.gelesen(); };

/** L'élément de la fiche ouverte (id du socle : g3, prof.qm, bed.fahrzeug…). */
const offenerOrt = () => { try { const s = window.PL_SEITE && window.PL_SEITE.stand(); return (s && s.karte) || null; } catch { return null; } };

/**
 * La page dans la question « Einstellen », et les réglages du lieu dans l'onglet « Einstellen » d'une fiche. `seite` : le tiroir.
 * Un observateur remet notre nœud après chaque redessin ; ce qui était là (la liste, le composant O5 et sa racine) est
 * seulement déplacé dans un repli, jamais démonté.
 */
export function platzHalten(app, dok = typeof document !== "undefined" ? document : null) {
  const seite = dok && dok.querySelector(".ps1215 .pl-seite");
  if (!seite || !lageVon(app) || seite._e22) return;
  const teile = { frage: null, blatt: null };
  const falten = (titel, knoten) => { const d = dok.createElement("details"), s = dok.createElement("summary"); d.className = "e22-alle"; s.textContent = titel; d.append(s, ...knoten); return d; };
  const platz = (art) => { if (!teile[art]) { const k = dok.createElement("div"); k.className = "e22-platz"; teile[art] = { k, w: createRoot(k) }; } return teile[art]; };
  const legen = () => {
    if (app.zeit && app.zeit.jetzt === false) return;   // hors « Jetzt » : la ville reste en lecture seule
    const lage = lageVon(app); if (!lage) return;
    const f = seite.querySelector('.pl-frage[data-f="stellen"] .pl-blatt-i');
    if (f && !f.querySelector(".e22-platz")) { const p = platz("frage"); p.w.render(createElement(Betrieb, { lage })); f.replaceChildren(p.k, falten("Alle Einstellungen, nach Ort", [...f.childNodes])); }
    const o5 = seite.querySelector(".pl-blatt .pl-o5"), ort = o5 && offenerOrt();
    if (o5 && ort && !o5.closest(".pl-blatt-i").querySelector(".e22-platz") && fuerOrt(lage.katalog(), ort).zuerst.length) {
      const p = platz("blatt"); p.w.render(createElement(OrtRegler, { key: ort, lage, ort, titel: "" }));
      const d = falten("Alle Einstellungen an diesem Ort", []); o5.replaceWith(p.k, d); d.append(o5);
    }
  };
  seite._e22 = new MutationObserver(legen);
  seite._e22.observe(seite, { childList: true, subtree: true });
  legen();
}

/** La porte (plan1222/tor.js, clé AN) : après chaque lecture (l'hôte réécrit app.einstellen), la page se pose et se relit. */
export function einfachAnlegen(app) {
  if (!app || app._e22Hoert) return app;
  let wert = app.einstellen;
  const danach = () => { platzHalten(app); einfachGelesen(app); };
  Object.defineProperty(app, "_e22Hoert", { value: true, configurable: true });
  Object.defineProperty(app, "einstellen", { configurable: true, enumerable: true, get: () => wert, set: (v) => { wert = v; queueMicrotask(danach); } });
  if (wert) danach();
  return app;
}
