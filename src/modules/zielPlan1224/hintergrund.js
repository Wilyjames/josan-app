// ============================================================
//  ZIEL → PLAN · zielPlan1224/hintergrund.js (ZWILLING-SMART-4, T4, 24.12.2026 ; ordre de COORD) — LES TROIS PLANS HORS DU FIL DE L'ÉCRAN.
//  Même forme que einsatzsteuerung/besterPlan/rechnen.js : le même code (`dreiPlaeneSchritte`) tourne dans un Worker, l'écran ne se fige pas.
//  Chaque plan arrive dès qu'il est trouvé. Un but changé arrête le calcul d'avant tout de suite (le Worker est fermé).
//  Pas de Worker, entrée qui ne se copie pas, panne, silence : `ausfall()` — l'appelant calcule dans la page, comme avant. Même résultat.
//  Le droit aux montants est jugé ICI, par la page qui connaît le profil ; sans droit, le Worker masque avant de rendre.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js"; import { werDaPaket } from "../../lib/verfuegbarkeit/wirksam1226.js";
import { v2Werkzeuge } from "../v2/anschluss/werkzeugTor.js";
import { betraegeDarf } from "../v2/ansicht/inverse/reelSchalter.js";
import { lehreMeine } from "../../lib/erfahrung/lehreMeine1224.js";
import { uhrVon } from "./uhr.js";
import { dreiPlaene, wocheDesZiels } from "./dreiPlaene.js";
import { zielNachweiseAn } from "./nachweise1226.js"; import { nachweiseVorab } from "./nachweiseVorab1226.js";

export const STILL_MAX_MS = 30000;   // aucun plan pendant ce temps : la page reprend le calcul
let fabrik = () => new Worker(new URL("./dreiPlaene.worker.js", import.meta.url), { type: "module" });
/** Pour les essais : la fabrique du Worker ; null = pas de Worker. Rend la fonction qui remet l'ancienne. */
export function _workerFabrik(f) { const alt = fabrik; fabrik = f; return () => { fabrik = alt; }; }

/** Les distances des personnes du plan, lues par la page ; une fonction ne passe pas dans un Worker. null : la matrice n'est pas lue. */
export function wegeAus(anfahrt, stand) {
  if (typeof anfahrt !== "function") return null;
  const leute = (stand && stand.sd && Array.isArray(stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : []).filter((m) => m && m.id != null);
  return leute.map((m) => { const id = String(m.id); let e; try { e = anfahrt(id); } catch { e = null; } return [id, e ? { km: e.km ?? null, grund: e.grund || "", ...(e.gelernt ? { gelernt: true } : {}) } : null]; });
}

/**
 * @param o     { heute, ziel, rolle, anfahrt, lehren } comme pour `dreiPlaeneSchritte`
 * @param je    (resultat) à chaque plan trouvé ; le dernier porte `fertig: true`
 * @param ausfall (stand, o) une seule fois, si le Worker n'a pas rendu le résultat entier : ce avec quoi la page calcule elle-même
 * @returns () => void   arrête tout
 */
export function schritteImHintergrund(stand, o = {}, je, ausfall) {
  if (!zielNachweiseAn() || !stand || !Array.isArray(stand.weeks)) return rechnenHinten(stand, o, je, () => ausfall(stand, o));
  //  zwilling:ziel_nachweise_1226 : d'abord les Nachweise que ce profil a le droit de lire, puis le même calcul
  let halt = null, aus = false; const z = o.ziel || {};
  Promise.resolve().then(() => nachweiseVorab(stand, wocheDesZiels(z, o.heute).montag)).catch((e) => { console.warn("[ziel] Nachweise nicht gelesen", e); return { stand: { ...stand, maDokumente: null, dokumentTypen: null }, nachweise: { ungeprueft: [] } }; })
    .then((n) => { if (aus) return; const o2 = { ...o, nachweise: n.nachweise }; halt = rechnenHinten(n.stand, o2, je, () => ausfall(n.stand, o2)); });
  return () => { aus = true; if (halt) halt(); };
}
function rechnenHinten(stand, { heute, ziel = {}, rolle = null, anfahrt = null, lehren = null, erfahrung = null, nachweise = null } = {}, je, ausfall) {
  let w = null, uhr = null, aus = false;
  const zu = () => { aus = true; clearTimeout(uhr); if (w) try { w.terminate(); } catch { /* déjà parti */ } w = null; };
  const weg = () => { if (aus) return; zu(); ausfall(); };
  const wach = () => { clearTimeout(uhr); uhr = setTimeout(weg, STILL_MAX_MS); };
  if (!fabrik || typeof Worker === "undefined") { uhr = setTimeout(weg, 0); return zu; }
  try {
    w = fabrik(); wach();
    w.onmessage = (e) => { if (aus) return; const d = e.data || {}; if (d.fehler || !d.wert) { weg(); return; } if (d.wert.fertig) zu(); else wach(); je(d.wert); };
    w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); weg(); }; w.onmessageerror = weg;
    w.postMessage({ stand, o: { heute, uhrJetzt: uhrVon(heute), ziel, rolle, ...(nachweise ? { nachweise } : {}), erfahrung, lehren: Array.isArray(lehren) ? lehren.map((l) => (lehreMeine(l) ? { ...l, meine: true } : l)) : null }, betraege: betraegeDarf(rolle) === true, wege: wegeAus(anfahrt, stand), karte: { ...readFromKarte() }, ...(werDaPaket() ? { werDa: werDaPaket() } : {}), werkzeuge: Object.keys(v2Werkzeuge()) });
  } catch (e) { console.warn("[ziel] ohne Worker gerechnet", e); clearTimeout(uhr); uhr = setTimeout(weg, 0); }
  return zu;
}

/** Pour qui n'attend que la fin (Wily) : le résultat entier ; sans Worker, le même calcul ici. */
export const dreiPlaeneHinten = (stand, o) => new Promise((gut, schlecht) => {
  schritteImHintergrund(stand, o, (x) => { if (x.fertig) gut(x); }, (s, o2) => { try { gut(dreiPlaene(s, o2)); } catch (e) { schlecht(e); } });
});
