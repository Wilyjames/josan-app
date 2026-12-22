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
import { ortWahl } from "./auswahl.js";
import { portenBauen } from "./anschluss.js";
import { stundeAnlegen } from "../../plan1222/stunde/anschluss.js";
import * as REGLER from "../../plan1222/regler/index.js";

/** La réserve commune de la ville ; null tant que le catalogue n'est pas branché (alors : l'écran d'avant, seul). */
export function lageVon(app) {
  if (!app || !app.reglerPorten) return null;
  if (!app._e22 || app._e22.porten !== app.reglerPorten) Object.defineProperty(app, "_e22", { value: lageBauen(app.reglerPorten), configurable: true, enumerable: false });
  stilSetzen(); designSetzen();
  return app._e22;
}
export const einfachGelesen = (app) => { const l = app && app._e22; if (l) l.gelesen(); };

/** L'élément de la fiche ouverte (id du socle : g3, prof.qm, bed.fahrzeug…). */
const REGLER_ORT = { "org.haende": "regler", "org.regler": "regler", "zw.tuerme": "regler" };   // là où l'on règle ce que le Zwilling fait seul
const offenerOrt = () => { try { const s = window.PL_SEITE && window.PL_SEITE.stand(), z = s && !s.karte && s.zeile != null ? window.PL.kat()[s.zeile] : null; const k = (s && s.karte) || null; return REGLER_ORT[k] || k || (z && z.id ? `kat.${z.id}` : null); } catch { return null; } };   // une ligne du catalogue : « kat.<id> » (distribution, autonomie)

/**
 * La page dans la question « Einstellen », et les réglages du lieu dans l'onglet « Einstellen » d'une fiche. `seite` : le tiroir.
 * Un observateur remet notre nœud après chaque redessin ; ce qui était là (la liste, le composant O5 et sa racine) est
 * seulement déplacé dans un repli, jamais démonté.
 */
export function platzHalten(app, dok = typeof document !== "undefined" ? document : null) {
  const seite = dok && dok.querySelector(".ps1215 .pl-seite");
  if (!seite || !lageVon(app) || seite._e22) return;
  const teile = { frage: null, blatt: null };
  // chaque lecture redessine le panneau : la place dans la page, le focus et le repli ouvert restent, sinon le doigt tombe à côté
  const stelle = { frage: {}, blatt: {} };
  const falten = (titel, knoten, st) => { const d = dok.createElement("details"), s = dok.createElement("summary"); d.className = "e22-alle"; s.textContent = titel; d.append(s, ...knoten); d.open = !!st.auf; d.addEventListener("toggle", () => { if (d.isConnected) st.auf = d.open; }); return d; };
  const zurueck = (art, was) => { const st = stelle[art], k = teile[art].k, rolle = k.closest(".pl-blatt-i");
    if (rolle && st.oben) rolle.scrollTop = st.oben;
    if (st.fokus && k.contains(st.fokus) && dok.activeElement !== st.fokus) st.fokus.focus({ preventScroll: true });
    st.was = was; };
  const frisch = (art, was) => { if (stelle[art].was !== was) stelle[art] = {}; return stelle[art]; };
  seite.addEventListener("scroll", (e) => { for (const art of ["frage", "blatt"]) { const t = teile[art]; if (t && t.k.isConnected && t.k.closest(".pl-blatt-i") === e.target) stelle[art].oben = e.target.scrollTop; } }, true);
  const platz = (art) => { if (!teile[art]) { const k = dok.createElement("div"); k.className = "e22-platz"; teile[art] = { k, w: createRoot(k) }; k.addEventListener("focusin", (e) => { stelle[art].fokus = e.target; }); k.addEventListener("focusout", () => queueMicrotask(() => { if (k.isConnected && !k.contains(dok.activeElement)) stelle[art].fokus = null; })); } return teile[art]; };
  const legen = () => {
    if (app.zeit && app.zeit.jetzt === false) return;   // hors « Jetzt » : la ville reste en lecture seule
    const lage = lageVon(app); if (!lage) return;
    const f = seite.querySelector('.pl-frage[data-f="stellen"] .pl-blatt-i');
    if (f && !f.querySelector(".e22-platz")) { const p = platz("frage"); p.w.render(createElement(Betrieb, { lage })); const st = frisch("frage", "frage"); f.replaceChildren(p.k, falten("Alle Einstellungen, nach Ort", [...f.childNodes], st)); zurueck("frage", "frage"); }
    const o5 = seite.querySelector(".pl-blatt .pl-o5"), ort = o5 && offenerOrt();
    if (!f) stelle.frage = {}; if (!o5) stelle.blatt = {};   // fermé : la prochaine ouverture commence en haut
    if (o5 && lage.porten.oeffnen) lage.porten.oeffnen();   // ce que la ville ne lit pas ; à l'arrivée, legen repasse
    if (o5 && ort && !o5.closest(".pl-blatt-i").querySelector(".e22-platz") && ortWahl(lage.porten, ort).zuerst.length) {
      const p = platz("blatt"); p.w.render(createElement(OrtRegler, { key: ort, lage, ort, titel: "" }));
      const d = falten("Alle Einstellungen an diesem Ort", [], frisch("blatt", ort)); o5.replaceWith(p.k, d); d.append(o5); zurueck("blatt", ort);
    }
  };
  Object.defineProperty(app, "_e22Legen", { value: legen, configurable: true, writable: true });
  seite._e22 = new MutationObserver(legen);
  seite._e22.observe(seite, { childList: true, subtree: true });
  legen();
}

/** Le catalogue réel et l'état commun de l'heure, branchés sur la ville. */
export function katalogAnlegen(app, R = REGLER) {
  stundeAnlegen(app);
  app.reglerPorten = portenBauen(app, R, { neuLaden: (q) => neuLaden(app, q), geaendert: () => { einfachGelesen(app); if (app._e22Legen) app._e22Legen(); } });
  return app;
}

/** La ville reprend des lectures déjà faites (aucune de plus) ; un « Ja » d'ailleurs relit toujours tout (`voll`). */
async function neuLaden(app, q) {
  const S = await import("../../spaet.js"), { neuMalen } = await import("../../neuMalen.js");
  await S.appDatenLaden(app, app._profil, Object.assign(async () => ({ ...q, _teil: new Set() }), { voll: S.quellenLesen }));
  neuMalen();
}

/** La porte (plan1222/tor.js, clé AN) : après chaque lecture (l'hôte réécrit app.einstellen), la page se pose et se relit. */
export function einfachAnlegen(app) {
  if (!app || app._e22Hoert) return app;
  if (!app.reglerPorten) katalogAnlegen(app);   // un banc pose le sien avant
  let wert = app.einstellen;
  const danach = () => { platzHalten(app); einfachGelesen(app); };
  Object.defineProperty(app, "einfach", { value: true, configurable: true });   // la ville (plan/p4-blatt.js) tait alors ses textes de technique
  Object.defineProperty(app, "_e22Hoert", { value: true, configurable: true });
  Object.defineProperty(app, "einstellen", { configurable: true, enumerable: true, get: () => wert, set: (v) => { wert = v; queueMicrotask(danach); } });
  if (wert) danach();
  return app;
}
