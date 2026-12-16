// ============================================================
//  FIX-CHIFFRES 16.12.2026 — LA règle du goulot et la clé hotfix:eine_quelle_1216, dans un module FEUILLE (aucun import
//  du Leitstand) : le Leitstand premium (leitstandPremium/modell.js) l'emploie sans cycle d'import ; zahlenQuelle1216.js
//  la réexporte (même objet). Fiche : docs/schalter/hotfix-eine-quelle-1216.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { GLIEDER } from "../stundenKette.js";
import { engpassNachSoll } from "../q1Konzept/q1Konzept.js";

export const EINE_QUELLE_SCHALTER = "hotfix:eine_quelle_1216";
export function eineQuelleAn() {
  try { return schalterAn(EINE_QUELLE_SCHALTER) === true; } catch { return false; }
}

const R1 = (x) => Math.round(x * 10) / 10;
const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

export const ENGPASS_REGEL = Object.freeze({
  unter_soll: "am weitesten unter seinem Soll (Std.)",
  verlust: "verliert die meisten Stunden (kein Soll messbar)",
});

/**
 * LE goulot (une seule définition pour Leitstand, Lage, Regler, Planspiel).
 * @returns { nr, label, profil, regel: "unter_soll"|"verlust", stunden, satz } | null
 */
export function engpassEinheitlich(kette, soll = {}) {
  if (!kette || !Array.isArray(kette.glieder)) return null;
  const s = engpassNachSoll(kette, soll || {});
  let nr = s.engpass, regel = "unter_soll", stunden = s.luecke_h;
  if (nr == null) {
    const hatSoll = kette.glieder.some((g) => g && g.nr > 1 && g.gemessen && !g.geschaetzt && soll && soll[g.nr] && num(soll[g.nr].wert) > 0);
    if (hatSoll) return null;   // un Soll existe et tout le tient : aucun goulot
    let best = null;
    for (const g of kette.glieder) if (g && g.nr > 1 && g.gemessen && !g.geschaetzt && num(g.verlust) > 0 && (!best || g.verlust > best.verlust)) best = g;
    if (!best) return null;
    nr = best.nr; regel = "verlust"; stunden = R1(best.verlust);
  }
  const g = GLIEDER[nr - 1];
  return { nr, label: g.label, profil: g.profil, regel, stunden, satz: `„${g.label}“ ${ENGPASS_REGEL[regel]}` };
}
