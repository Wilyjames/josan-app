// ============================================================
//  Z1 · Q3 · ligne 138 / O6 (13.12.2026, clé zwilling:q3_konzept_1213 ; AUS : rien n'est appelé) — la Bilanz « Gerettete
//  Stunden » comptait des CAS dès qu'un fait fermé ne portait pas ses heures. Ici, les heures sont MESURÉES sur le plan avec
//  la règle unique du jumeau (`stundenFuerFakt`, conceptReste/effekt.js — celle du drill-down et du tri par effet) :
//  le fait porte ses heures → elles ; sinon les heures planifiées des Schichten qu'il nomme (sid, betroffen, personne,
//  chantier + jour). Aucune Schicht trouvée → le cas reste compté « ohne messbare Stunden », jamais un zéro, jamais estimé.
//  Plan non lu → la Bilanz d'hier (heures des faits seulement), et la carte le dit. Pur.
// ============================================================
import { stundenFuerFakt } from "../conceptReste/effekt.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const R1 = (x) => Math.round(x * 10) / 10;
const zahlText = (h) => String(R1(h)).replace(".", ",");

/**
 *  `bilanz` : bilanzDerWoche(...) ; `vorher` : la photo (ses faits) ; `schichten` : planSchichten(...) | null (non lu).
 *  → { gemessen, faelle, mitStunden, stunden, ausFakt: { n, h }, ausPlan: { n, h }, ohne, planGelesen }
 *  (mêmes champs que `gerettet` d'hier, plus le détail : la phrase et la carte premium d'hier s'en servent telles quelles).
 */
export function gerettetMitPlan(bilanz, vorher = null, schichten = null) {
  const a = bilanz && bilanz.angenommen;
  const planGelesen = Array.isArray(schichten);
  const leer = { n: 0, h: 0 };
  if (!a || !a.gelesen || !Array.isArray(a.liste)) return { gemessen: false, faelle: null, mitStunden: 0, stunden: null, ausFakt: leer, ausPlan: leer, ohne: 0, planGelesen };
  const jeId = new Map((Array.isArray(vorher) ? vorher : []).filter((e) => e && e.id).map((e) => [txt(e.id), e]));
  const ausFakt = { n: 0, h: 0 }, ausPlan = { n: 0, h: 0 };
  let ohne = 0;
  for (const e of a.liste) {
    // le fait tel que la photo l'a gardé (il nomme sa Schicht, sa personne, son chantier) ; l'entrée de la Bilanz sinon
    const f = { ...(jeId.get(txt(e && e.id)) || {}), ...(e && typeof e === "object" ? Object.fromEntries(Object.entries(e).filter(([, v]) => v != null && v !== "")) : {}) };
    const im = stundenFuerFakt(f, planGelesen ? schichten : [], {});
    if (im && im.quelle === "fakt") { ausFakt.n += 1; ausFakt.h += im.h; }
    else if (im && im.quelle === "plan") { ausPlan.n += 1; ausPlan.h += im.h; }
    else ohne += 1;
  }
  const mit = ausFakt.n + ausPlan.n;
  return { gemessen: true, faelle: a.liste.length, mitStunden: mit, stunden: mit ? R1(ausFakt.h + ausPlan.h) : null,
    ausFakt: { n: ausFakt.n, h: R1(ausFakt.h) }, ausPlan: { n: ausPlan.n, h: R1(ausPlan.h) }, ohne, planGelesen };
}

/** La ligne du détail, en allemand ; null quand il n'y a rien à dire (rien de mesuré, rien d'ouvert). */
export function planHerkunftText(g) {
  if (!g || !g.gemessen || !g.faelle) return null;
  if (!g.planGelesen) return "Wochenplan nicht gelesen — nur Stunden, die die Fälle selbst tragen";
  const teile = [];
  if (g.ausFakt.n) teile.push(`${zahlText(g.ausFakt.h)} Std. aus ${g.ausFakt.n} ${g.ausFakt.n === 1 ? "Fall" : "Fällen"} selbst`);
  if (g.ausPlan.n) teile.push(`${zahlText(g.ausPlan.h)} Std. aus den Schichten des Plans (${g.ausPlan.n} ${g.ausPlan.n === 1 ? "Fall" : "Fälle"})`);
  if (g.ohne) teile.push(`${g.ohne} ${g.ohne === 1 ? "Fall" : "Fälle"} ohne Schicht im Plan — nicht messbar`);
  return teile.length ? `Gemessen: ${teile.join(" · ")}` : null;
}
