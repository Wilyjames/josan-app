// ============================================================
//  N4 · 13.12.2026 — ligne 135 du tableau final (organe « propositions classées pour le régulateur » : les propositions
//  de Material rangées par leur effet, comme celles du Planungsassistent). Clé zwilling:q3_konzept_1213 (une seule clé, Z1 14:32 ; l'ancienne material_klassement_1213 n'allume plus rien), AUS.
//
//  L'effet d'un Vorschlag du radar = les Schichten PLANIFIÉES qu'il touche dans les 14 prochains jours, en heures :
//   · rueckgabe_faellig / ausgeben_geplant : les Schichten du chantier qu'il nomme ;
//   · nachbestellen : les Schichten des chantiers dont le plan prévoit cet article (planListeJeBaustelle).
//  Même mesure que le reste du Zwilling (conceptReste/plan.js : heures nettes du plan) et même tri
//  (conceptReste/effekt.js#nachEffektSortieren : plus d'heures d'abord, inconnu après, ordre du radar à égalité).
//  Un Vorschlag dont rien n'est planifié dit « keine geplante Schicht » (0, mesuré) ; un plan non lu : null, jamais 0.
//  Pur. Aucun montant.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { planSchichten } from "../zwillingRegler/conceptReste/plan.js";
import { nachEffektSortieren } from "../zwillingRegler/conceptReste/effekt.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { normName } from "./logic.js";
import { planListeJeBaustelle } from "./radarPlan.js"; import { leerSatz, QUELLE } from "../../lib/planUngelesen.js";

export const MATERIAL_KLASSEMENT_SCHALTER = "zwilling:q3_konzept_1213";   // t3 · 135 : la clé Q3 ; `material_klassement_1213` retirée de la pose
export function materialKlassementAn() { try { return schalterAn(MATERIAL_KLASSEMENT_SCHALTER) === true; } catch { return false; } }
export const EFFEKT_TAGE = 14;

const R1 = (x) => Math.round((Number(x) || 0) * 10) / 10;

/** Les chantiers (normName) que touche un Vorschlag. `planListe` : planListeJeBaustelle(...). */
export function baustellenDesVorschlags(v, planListe) {
  if (!v) return [];
  if (v.baustelle) return [normName(v.baustelle)];
  if (v.typ === "nachbestellen" && v.artikelId && planListe instanceof Map) {
    const out = [];
    for (const [bs, zeilen] of planListe) if ((zeilen || []).some((z) => z && z.artikelId === v.artikelId)) out.push(bs);
    return out;
  }
  return [];
}

/**
 * → les Vorschläge, triés par effet, chacun avec `wirkung` :
 *   { schichten, stunden, ab, baustellen } (mesuré) | null (plan non lu).
 * `weeks` null = plan non lu : aucun tri, aucune heure (la liste d'hier, `wirkung` null).
 */
export function materialVorschlaegeNachWirkung(vorschlaege, { weeks = null, inventar = [], bewegungen = [], heute = "" } = {}) {
  const liste = Array.isArray(vorschlaege) ? vorschlaege : [];
  if (!Array.isArray(weeks) || !/^\d{4}-\d{2}-\d{2}$/.test(String(heute || ""))) return liste.map((v) => ({ ...v, wirkung: null }));
  const bis = berlinTagPlus(heute, EFFEKT_TAGE - 1);
  const schichten = planSchichten(weeks).filter((s) => s.geplant && s.iso >= heute && s.iso <= bis);
  const planListe = planListeJeBaustelle(weeks, inventar, bewegungen);
  const mit = liste.map((v) => {
    const orte = baustellenDesVorschlags(v, planListe);
    const t = schichten.filter((s) => orte.includes(normName(s.baustelle)));
    const ab = t.map((s) => s.iso).sort()[0] || null;
    return { ...v, wirkung: { schichten: t.length, stunden: R1(t.reduce((a, s) => a + (s.stunden || 0), 0)), ab, baustellen: orte.length } };
  });
  return nachEffektSortieren(mit, (x) => (x.wirkung ? x.wirkung.stunden : null));
}

/** La phrase de l'effet, en allemand. */
export function wirkungText(w) {
  if (!w) return "Wirkung nicht gemessen — der Plan ist nicht geladen";
  if (!w.schichten) return leerSatz(`Keine geplante Schicht in den nächsten ${EFFEKT_TAGE} Tagen`, QUELLE.plan);
  const tag = w.ab ? `${w.ab.slice(8, 10)}.${w.ab.slice(5, 7)}.` : "";
  return `Betrifft ${w.schichten} ${w.schichten === 1 ? "Schicht" : "Schichten"} · ${String(w.stunden).replace(".", ",")} Std.${tag ? ` · ab ${tag}` : ""}`;
}

/** Le crochet de l'écran : clé AUS → la liste du radar telle quelle (sans `wirkung`). */
export function mitWirkung(liste, ctx) { return materialKlassementAn() ? materialVorschlaegeNachWirkung(liste, ctx) : liste; }
