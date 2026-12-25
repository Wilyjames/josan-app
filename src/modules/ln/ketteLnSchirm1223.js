// ============================================================
//  K2 · 23.12.2026 — « NACHGEWIESEN » DIT CE QUE DIT L'ÉCRAN LN.
//  Clé `fix:kette_ln_schirm_1223` (AUS par défaut ; fiche docs/schalter/fix-kette-ln-schirm-1223.md). AUS : rien n'est appelé.
//
//  LE DÉFAUT : la chaîne de l'heure (maillon 5) lit l'état brut du jour dans `state:ln` et la croix LN du plan. L'écran LN, lui, juge avec
//  `lnManagementListe` : période couverte par un autre Nachweis, Kasten accepté, pièce dérivée du plan, croix sans document « zu prüfen ».
//  Une acceptation écrit `geprueft`, que la chaîne ne connaît pas : sans la croix du plan, l'heure prouvée restait « offen », et le
//  Beobachter mettait son estimation à la place.
//  LA RÈGLE : une seule, celle de l'écran. Elle est rendue à la chaîne là où elle sait déjà la lire : la croix du jour, sur une COPIE des
//  semaines. Rien n'est écrit ; `lnState` ne change pas. PUR.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { lnVorhanden } from "./logic.js";
import { lnManagementListe } from "./management.js";

export const KETTE_LN_SCHIRM_SCHALTER = "fix:kette_ln_schirm_1223";
export function ketteLnSchirmAn() { try { return schalterAn(KETTE_LN_SCHIRM_SCHALTER) === true; } catch { return false; } }

/** Les semaines, la croix LN de chaque jour posée ou retirée d'après l'écran LN. Une semaine illisible reste telle quelle. */
export function wochenMitLnSchirm(weeks, lnState, stamm = null, dokumente = null) {
  if (!Array.isArray(weeks) || !lnState || typeof lnState !== "object") return weeks;
  return weeks.map((w) => {
    if (!w || !Array.isArray(w.blocks)) return w;
    let liste; try { liste = lnManagementListe(w, lnState, stamm, dokumente); } catch { return w; }
    const je = new Map(liste.map((e) => [`${e.bi}|${e.d}`, e.lnStatus]));
    // JUMEAU-3 (25.12.2026) : la croix seule disait « angenommen » dans la ville pour un Nachweis à peine rempli depuis le plan. L'heure de la chaîne ne change pas (516) ; `lnSchirm` dit laquelle des deux choses c'est.
    const tag = (D, k) => { if (!D || !je.has(k)) return D; const st = je.get(k), ln = lnVorhanden(st) ? "X" : "", offen = st === "abgeleitet" || st === "unterschrieben"; return String(D.ln || "") !== ln || offen ? { ...D, ln, ...(offen ? { lnSchirm: st } : {}) } : D; };
    return { ...w, blocks: w.blocks.map((b, bi) => (b && Array.isArray(b.days) ? { ...b, days: b.days.map((D, d) => tag(D, `${bi}|${d}`)) } : b)) };
  });
}
