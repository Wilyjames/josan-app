// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — L'ACCROCHE des lieux Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft et Material : la sortie
//  d'aujourd'hui (host/innen.js) reste ; clé planspiel:innen_modell_1222 AN, elle porte en plus `modell1222` (le bâtiment du lieu : pièces, objets,
//  portes, sortie, contenus d'aujourd'hui), la même forme que W1 et W3. AUS, refus, autre lieu, échec : le modèle reçu lui-même, rien n'est chargé.
//  `quellen` = les sources que innenLesen vient de lire (host/innenQuellenJe.js y ajoute celles de innenModellW2Lesen1222.js).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { innenModellAn } from "../../../lib/planspielInnenModell1222.js";
import { splitUhrzeit } from "../../../lib/format.js";
import { arbzgArbeitsMinuten } from "../../../lib/pauseRegel.js";
import { txt, liste, istObj, isoTag } from "../lesen/innen/_innen.js";
import { kwGrenzen } from "../lesen/innen/kw.js";

export const W2_MODELLE = Object.freeze({
  fuhrpark: () => import("../lesen/innen/modell1222/domaenen/fuhrpark.js"), kraftstoff: () => import("../lesen/innen/modell1222/domaenen/kraftstoff.js"),
  fahrgemeinschaft: () => import("../lesen/innen/modell1222/domaenen/fahrgemeinschaft.js"), unterkunft: () => import("../lesen/innen/modell1222/domaenen/unterkunft.js"),
  material: () => import("../lesen/innen/modell1222/domaenen/material.js"),
});

const min = (v) => { const m = /^(\d{2}):(\d{2})$/.exec(txt(v)); return m && +m[1] < 25 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
/** La fin et les heures de chaque Schicht : le Wochenplan écrit « 06:00–14:30 », la liste à plat n'en gardait que le début et la maison disait
 *  « Ende der Schichten: nicht gelesen ». Heures sans la pause, la règle des autres maisons (_w1.js). Rien d'écrit après le tiret : inchangé. */
export function mitSchichtende(quellen) {
  if (!istObj(quellen) || !Array.isArray(quellen.schichten) || !Array.isArray(quellen.weeks)) return quellen;
  const zeit = new Map();
  for (const w of quellen.weeks) {
    const g = istObj(w) ? kwGrenzen(isoTag(w.monday)) : null; if (!g) continue;
    liste(w.blocks).forEach((b, bi) => { for (let d = 0; istObj(b) && d < 7; d++) { const u = liste(b.days)[d]; if (!istObj(u)) continue; const [von, bis] = splitUhrzeit(u.uhrzeit), a = min(von), e = min(bis); if (a == null || e == null || a === e) continue; const lang = (e - a + 1440) % 1440; zeit.set(`${g.tage[d]}|${bi}`, { bis, stunden: Math.round((arbzgArbeitsMinuten(lang) / 60) * 100) / 100 }); } });
  }
  return { ...quellen, schichten: quellen.schichten.map((s) => { const z = istObj(s) && s.bis == null ? zeit.get(`${isoTag(s.datum)}|${s.kasten}`) : null; return z ? { ...s, ...z } : s; }) };
}

/** `modell` (la sortie d'aujourd'hui) avec `modell1222`, ou `modell` lui-même. */
export async function innenW2Modell1222(e, modell, quellen, { rechte = null, profil = null, heute = null, kw = null, selbst = null, an = schalterAn } = {}) {
  const ort = e && e.domaene;
  if (!Object.prototype.hasOwnProperty.call(W2_MODELLE, ort) || !innenModellAn(an) || !modell || modell.verweigert === true) return modell;
  try {
    const M = (await W2_MODELLE[ort]()).modell({ gelesen: mitSchichtende(quellen), alt: modell, heute, kw, rechte, profil, selbst });
    return M.verweigert ? modell : { ...modell, modell1222: M };
  } catch { return modell; }
}
