// ZIEL → PLAN · zielPlan1224/nachweiseVorab1226.js (ZWILLING-SMART-4, 26.12.2026 ; clé zwilling:ziel_nachweise_1226) — LA LECTURE, dans la page seulement :
//  séparée du calcul (nachweise1226.js), pour que le Worker n'emporte ni le dépôt ni l'application (garde arbeiter-ohne-datenbank-1224).
//  La part médicale est jugée ICI, par les réponses oui / non du serveur ; le Worker n'en reçoit que « fermé ce jour, pour cette fonction ».
import { funktionsCode, EINGEBAUTE_CODES, eigeneFunktionen } from "../../lib/funktionen.js";
import { maPlanbarHilfen, voraussetzungsFunktionen } from "../v2/anschluss/juges/dokumente.js";
import { MEDIZIN_QUELLE } from "../einsatzsteuerung/besterPlan/sicht.js";
import { qualisAusLesung, qualisGelesen } from "../../lib/qualisStand.js";
import { plusTage } from "../v2/kern/index.js";
import { medizinSchluessel, mittagAm } from "./nachweise1226.js";

const L = (v) => (Array.isArray(v) ? v : null);

/** Le registre (state:qualis), quand la page ne l'a pas encore : relu une fois. Lecture tombée : null, et le plan écrit « Nachweise nicht gelesen ». */
async function registerLesen() {
  try { const S = await import("../../lib/storage.js"), v = await S.sGet("state:qualis", null); return qualisAusLesung(v, S.frischGelesen("state:qualis")); } catch { return null; }
}

/** Les réponses du serveur → les clés fermées (personne, jour, fonction), et s'il en manque une. PUR (M : verwaltung/medizinUrteil.js). */
export function medizinFelder(M, stand, montag) {
  const typen = stand.dokumentTypen.filter(M.serverTyp), sd = stand.sd || null, zu = []; let fehlt = false;
  if (!typen.length) return { zu, fehlt };
  const codes = [...new Set([...EINGEBAUTE_CODES, ...eigeneFunktionen().map((f) => funktionsCode(f.code) || f.code), ...typen.flatMap(voraussetzungsFunktionen)])];
  for (const m of L(sd && sd.mitarbeiter) || []) {
    if (!m || m.id == null) continue; const maId = String(m.id);
    for (let i = 0; i <= 7; i += 1) {
      const datum = plusTage(montag, i), u = M.urteilLesen({ maId, datum }).urteil;
      if (!u) { fehlt = true; continue; }
      if (!u.planbar) for (const c of codes) if (!M.maPlanbarVerdeckt([], typen, [c], mittagAm(datum), sd, { maId }, maPlanbarHilfen).planbar) zu.push(medizinSchluessel(maId, datum, c));
    }
  }
  return { zu, fehlt };
}

/** La lecture de « Der beste Plan » (elle rend l'état avec `nachweise` dedans) sous la forme { stand, urteile, ungeprueft }. La clé de cette page décide seule ; seuls les jours de la semaine du but sont demandés. */
async function ausBesterPlan(s, montag) {
  const { nachweiseFuerPlan } = await import("../einsatzsteuerung/besterPlan/nachweise1226.js"), nurTage = Array.from({ length: 8 }, (_, i) => plusTage(montag, i));   // les jours que lit medizinFelder
  const { nachweise, ...stand } = await nachweiseFuerPlan(s, { montag, immer: true, nurTage });
  return { stand, urteile: (nachweise && nachweise.urteile) || null, ungeprueft: (nachweise && nachweise.ungeprueft) || [] };
}

/** Avant le calcul : l'état avec les pièces que ce profil reçoit. → { stand, nachweise: { ungeprueft: [Quelle], medizin: [clé fermée] } } */
export async function nachweiseVorab(stand, montag, { lesen = null, fuerPlan = null, medizin = null, register = registerLesen } = {}) {
  let s = qualisGelesen(stand.qualis) ? stand : { ...stand, qualis: await register() };
  if (!L(s.maDokumente) || !L(s.dokumentTypen)) {
    const vw = await (lesen || (await import("../../lib/storage.js")).sGet)("state:verwaltung", null).catch(() => null);
    s = { ...s, maDokumente: L(s.maDokumente) || L(vw && vw.maDokumente), dokumentTypen: L(s.dokumentTypen) || L(vw && vw.dokumentTypen) };
  }
  const N = await (fuerPlan || ausBesterPlan)(s, montag);
  if (!N.urteile || !L(N.stand.dokumentTypen)) return { stand: N.stand, nachweise: { ungeprueft: N.ungeprueft, medizin: [] } };
  const M = medizin || await import("../verwaltung/medizinUrteil.js"), f = medizinFelder(M, N.stand, montag);
  return { stand: { ...N.stand, dokumentTypen: N.stand.dokumentTypen.filter((t) => !M.serverTyp(t)) }, nachweise: { ungeprueft: f.fehlt ? [MEDIZIN_QUELLE] : [], medizin: f.zu } };
}
