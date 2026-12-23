// ============================================================
//  PLANSPIEL EN DIRECT · 23.12.2026 — LE CONTRAT D'UN PROJET, UNE SEULE FOIS POUR TOUTES LES MAISONS.
//  Écart trouvé sur le banc : la maison Projekte comparait les heures PLANIFIÉES des semaines chargées, la maison Projektmanager lisait
//  le champ « Budget » saisi à la main (« Kein Vertragswert eingetragen »), et l'écran Projekte montrait l'Auftragswert du LV et les
//  heures Ist / Soll. Les deux maisons prennent maintenant la fonction de l'écran, déjà celle des Finanzen
//  (wirtschaftModell1222.js#vertragVon → projekte/projektPremium.js#pjpZahlen). Aucune règle de calcul neuve. LECTURE SEULE.
// ============================================================
import { vertragVon } from "./wirtschaftModell1222.js";

/** Les factures et leurs affectations (l'« Abgerufen » d'un projet à LV), par la lecture de l'écran ; une lecture tombée → null. */
export async function lvDatenLesen() {
  const [P, R, F] = await Promise.all([import("../../projekte/projektPremium.js"), import("../../ln/rechnungRepository.js"), import("../../../lib/leseFehler.js")]);
  const d = await P.lvDatenLaden();
  return F.leseFehlerFuer(["state:rechnreg", R.RECHNUNG_ZUORDNUNG_KEY]) ? null : d;
}

/** PUR : (projet) → les chiffres de l'écran Projekte, ou null. `w` = { projekte, nachtraege, kataloge, weeks } ; ce qui n'est pas lu vaut null. */
export function projektVertrag(w, { lvDaten = null, heute = null } = {}) {
  return (p) => {
    if (!w || !p) return null;
    try { return vertragVon(p, { weeks: Array.isArray(w.weeks) && w.weeks.length ? w.weeks : null, kataloge: w.kataloge || null, nachtraege: Array.isArray(w.nachtraege) ? w.nachtraege : null, lvDaten, heute }); } catch { return null; }
  };
}

/** PUR : les heures seules, sans aucun montant (la maison Projekte n'en montre pas) → [{ id, ist, soll, mehr }]. */
export function projektStundenFlach(w, heute) {
  if (!w || !Array.isArray(w.projekte) || !Array.isArray(w.weeks)) return null;
  const von = projektVertrag(w, { heute });
  return w.projekte.filter((p) => p && p.id && !p.geloescht).map((p) => { const v = von(p); return v && v.stundenIst != null ? { id: String(p.id), ist: v.stundenIst, soll: v.stundenSoll, mehr: v.mehr } : null; }).filter(Boolean);
}
