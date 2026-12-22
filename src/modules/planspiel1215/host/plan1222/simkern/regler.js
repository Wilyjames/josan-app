// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — UN RÉGLAGE, JOUÉ (Soll, Frist, Verteilung, Vertretung, Autonomie). N'ÉCRIT RIEN.
//  L'effet est calculé par le catalogue des réglages (regler/ `reglerWirkung` : rejeu sur 4 semaines de faits réels) ; il est ASYNCHRONE
//  et reçu ici par `wirkung`. Ce fichier le met dans la forme des autres simulations (kette, marken, summe) pour que l'écran compare.
//  Ce que disent les heures d'un réglage (regler/wirkung.js, `sinn`) : "ziel" = ce que le Ziel demande de plus ; "frueher_bemerkt" = des heures
//  en retard vues plus tôt. Aucune n'est une heure gagnée : `summe` et `kette` restent null, le chiffre est rendu dans `hinweisStunden`.
//  Pas calculable = dit, sans aucun chiffre. Lohn et Lexoffice : `regler.fest`, jamais joués.
// ============================================================
import { GLIEDER } from "../stunde/_vertrag.js";
import { SIMKERN_VERTRAG } from "./_vertrag.js";
import { liste } from "./lesen.js";
import { vorzeichen } from "./wirkung.js";
import { stundenText } from "./worte.js";

/** @returns Promise<{ vertrag, schreibt:false, gelesen, grund, regler:{id,name}, wert, saetze[], faelle, kette[7]|null, marken[], summe|null, geschaetzt }> */
export async function reglerRechnen(regler, wert, { wirkung, quellen = null, stand = null, porten } = {}) {
  const kopf = { vertrag: SIMKERN_VERTRAG, schreibt: false, regler: regler ? { id: regler.id, name: regler.name } : null, wert };
  const nichts = (grund) => ({ ...kopf, gelesen: false, grund, saetze: [], faelle: null, kette: null, marken: [], summe: null, geschaetzt: false });
  if (!regler) return nichts("Diese Einstellung gibt es nicht.");
  if (regler.fest) return nichts(regler.fest.satz);
  let rechne = wirkung;
  if (rechne === undefined) { try { rechne = (await import("../regler/index.js")).reglerWirkung; } catch { rechne = null; } }
  if (typeof rechne !== "function") return nichts("Wirkung nicht berechenbar.");
  let w; try { w = await rechne(regler, wert, { quellen: quellen || {}, stand, ...(porten ? { porten } : {}) }); } catch { return nichts("Die Wirkung ist gerade nicht lesbar."); }
  if (!w || w.berechenbar !== true) return nichts([w && w.satz, w && w.grund].filter(Boolean).join(": ") || "Wirkung nicht berechenbar.");
  // un réglage n'est compté qu'à SON maillon ; s'il agit sur plusieurs, l'écart total est rendu sans être réparti (rien n'est inventé)
  const glieder = liste(regler.wirktAuf).filter((o) => /^g[1-7]$/.test(o)), sinn = (w.stunden && w.stunden.sinn) || null, diff = w.stunden && Number.isFinite(w.stunden.differenz) ? Math.round(w.stunden.differenz * 60) : null, h = !sinn && w.stunden && Number.isFinite(w.stunden.differenz) ? Math.round(-w.stunden.differenz * 60) : null;
  const kette = h == null || glieder.length !== 1 ? null : GLIEDER.map((g) => { const m = `g${g.nr}` === glieder[0] ? h : 0; return { nr: g.nr, key: g.key, label: g.label, profil: g.profil, minuten: m, stunden: m / 60, text: vorzeichen(m) }; });
  const hinweisStunden = !sinn || diff == null ? null : { sinn, minuten: diff, text: diff === 0 ? "keine Änderung" : sinn === "ziel" ? `Das Ziel verlangt ${stundenText(Math.abs(diff))} ${diff > 0 ? "mehr" : "weniger"}` : `${stundenText(Math.abs(diff))} ${diff > 0 ? "früher" : "später"} bemerkt` };
  return { ...kopf, gelesen: true, grund: null, saetze: liste(w.saetze).length ? w.saetze : [w.satz].filter(Boolean), faelle: w.faelle || null, kette, andere: liste(w.andere),
    marken: liste(regler.wirktAuf).map((an) => ({ an, zustand: h == null || h === 0 ? "achtung" : h < 0 ? "gut" : "rot", text: hinweisStunden ? hinweisStunden.text : h == null ? "ändert sich" : vorzeichen(h) })),
    hinweisStunden, summe: h == null ? null : { minuten: h, stunden: h / 60, text: vorzeichen(h) }, geschaetzt: !!(w.stunden && w.stunden.art !== "gemessen") };
}
