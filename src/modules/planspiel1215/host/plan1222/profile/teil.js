// PLANSPIEL 1222 · profile/ (C2-PLAN-PROFILE) — plan B du concept : boucles de profil, fonctions, modules, lignes, charge.
import { PROFILE, haeltVon } from "./daten.js";
import { modellFuer } from "./quellen1222.js";
import { spielStand } from "./spiel.js";

const ZUSTAND = { gruen: "gut", teils: null, orange: "achtung", rot: "rot", nicht_gelesen: null };
/** Les 15 points « prof.<key> », leurs liens vers ce qu'ils tiennent, et le passage des lignes d'un absent. PUR (lit k). */
export function modell(k) {
  const s = spielStand(), m = modellFuer(k, s.spiel, s.funktionen), an = (p) => `prof.${p}`;
  const punkte = m.kreise.kreise.map((x) => ({ id: an(x.profil), an: an(x.profil), titel: x.name, text: `${x.haeltText} · ${x.verlustText}`, zustand: ZUSTAND[x.zustand], stunden: x.verlust, ziel: an(x.profil) }));
  const linien = [];
  for (const p of PROFILE) {
    for (const h of haeltVon(p)) linien.push({ von: an(p), nach: h.art === "glied" ? `g${h.nr}` : `bed.${h.key}`, text: "hält", art: "haelt" });
    const l = m.last && m.last[p];
    if (l && l.an) linien.push({ von: an(p), nach: an(l.an), text: `${l.abgegeben} Zeilen`, art: "vertretung", gestrichelt: true });
  }
  return { punkte, linien };
}
/** Pose le plan B dans les panneaux de la ville (« Mein Platz », fiches prof.*, fn.*, mod.*, kat.*) ; appelé à chaque lecture. */
export const montieren = (app) => import("./stadt.jsx").then((m) => m.stadtMontieren(app)).catch((e) => { console.error(e); });
export default { id: "profile", modell, stadt: montieren };
