// ============================================================
//  M9 (02.12) · STUNDENKONTO ERKLÄRT (hier : demande de M3, capture de la propriétaire, Stunden → « Urlaub & Stundenkonto »).
//  « −43:06 h » ne se comprenait pas, et « Stand aus der Urlaubs-Verwaltung, nicht neu berechnet » se lisait sous le
//  Stundenkonto alors qu'elle ne parle que du congé (le Stundenkonto, lui, est recalculé à chaque affichage).
//
//  INTERRUPTEUR : `read_from["stunden:konto_erklaerung_1202"] = "an"` (lu par `schalterAn`, seul « an » allume).
//   AUS (défaut, clé absente, carte illisible) : l'écran d'hier, octet pour octet.
//   AN : la phrase Urlaub passe sous la barre du congé ; sous le Stundenkonto, une ligne « Gerechnet: … » avec les
//        chiffres DÉJÀ calculés par l'écran, et « Welche Wochen? » ouvre la liste des semaines du Konto.
//  AFFICHAGE SEUL : aucun calcul de paie, aucun Soll ni Saldo nouveau — la liste regroupe `teil.konto` par semaine.
//  Fiche : docs/schalter/stunden-konto-erklaerung-1202.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoDay, montagVonWeekTag } from "../../../lib/dates.js";

export const KONTO_ERKLAERUNG_SCHALTER = "stunden:konto_erklaerung_1202";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function kontoErklaerungAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(KONTO_ERKLAERUNG_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function kontoErklaerungSetzen(an) { forciert = an == null ? null : !!an; }

/** Le lundi (AAAA-MM-JJ) du jour `iso` (AAAA-MM-JJ), date calendaire locale. */
function montagVon(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return "";
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDay(d) || "";
}

/** Les semaines du Stundenkonto, PUR : `konto` = `teil.konto` (Einsätze avec `weekTag`, `sp.echt`, `sp.konstat`),
 *  regroupés par `weekTag` comme `stundenkontoSoll` les compte (une fois chacune) ; `sollStunden(montagIso)` = les heures
 *  hebdomadaires du contrat ce lundi-là (l'appelant passe la même règle que le Soll) ; `gutschriftTage` = `gs.tage` de
 *  `stundenkontoGutschrift` ({ tag, minuten }), seulement RANGÉS par lundi — aucune Gutschrift nouvelle.
 *  Rend, du plus ancien au plus récent, `[{ weekTag, montag, stunden, soll, ist, wartet, gutschrift, diff }]` en minutes ;
 *  `ist` sans l'attente de constat (comme le Konto), `diff` = ist + gutschrift − soll (APRÈS Gutschrift).
 *  M9 (02.12) r2 (hier : arrondi) : `stundenkontoSoll` arrondit la SOMME des heures (round(Σh × 60)). Ici chaque semaine
 *  prend round(Σ jusqu'à elle × 60) − round(Σ jusqu'à la précédente × 60) : la somme des semaines rend EXACTEMENT le
 *  Soll affiché (télescopage), et chaque semaine s'écarte de moins d'une minute de h × 60 (le reste d'arrondi va à la
 *  semaine où il tombe). Σ diff = kontoNet + gs.minuten − sk.sollMin = le Saldo. */
export function kontoWochen(konto, sollStunden, gutschriftTage = []) {
  const je = new Map();
  for (const e of konto || []) {
    if (!e || !e.weekTag) continue;
    const w = je.get(e.weekTag) || { weekTag: e.weekTag, ist: 0, wartet: 0 };
    const m = (e.sp && e.sp.echt) || 0;
    if (e.sp && e.sp.konstat) w.wartet += m; else w.ist += m;
    je.set(e.weekTag, w);
  }
  const gutschrift = new Map();
  for (const t of gutschriftTage || []) { const mo = t && montagVon(t.tag); if (mo) gutschrift.set(mo, (gutschrift.get(mo) || 0) + (Number(t.minuten) || 0)); }
  const liste = [...je.values()].map((w) => ({ ...w, montag: montagVonWeekTag(w.weekTag) }))
    .sort((a, b) => (a.montag ? a.montag.getTime() : 0) - (b.montag ? b.montag.getTime() : 0));
  let summe = 0, vorher = 0;
  return liste.map((w) => {
    const iso = isoDay(w.montag) || null;
    const stunden = Number(sollStunden(iso)) || 0;
    summe += stunden; const bis = Math.round(summe * 60); const soll = bis - vorher; vorher = bis;
    const gs = (iso && gutschrift.get(iso)) || 0;
    return { ...w, stunden, soll, gutschrift: gs, diff: w.ist + gs - soll };
  });
}

/** Les semaines groupées par heures de contrat, dans l'ordre où elles paraissent : `[{ stunden, n }]`. PUR. */
export function vertragGruppen(wochen) {
  const g = new Map();
  for (const w of wochen || []) g.set(w.stunden, (g.get(w.stunden) || 0) + 1);
  return [...g.entries()].map(([stunden, n]) => ({ stunden, n }));
}

/** Ce qui ne compte pas encore DANS le Konto (`teil.konto`, donc avant kontoBis), PUR, sans double compte : un jour
 *  retenu au constat (`sp.konstat`) va dans `wartet` (minutes) ; sinon, si `fehlt(e)` (Ist-Zeit fehlt), dans `ohneIst`
 *  (jours distincts). Rend `{ wartet, ohneIst }`. */
export function kontoLuecken(konto, fehlt) {
  let wartet = 0; const wTage = new Set(), oTage = new Set();
  for (const e of konto || []) {
    if (!e || !(e.date instanceof Date)) continue;
    const t = isoDay(e.date);
    if (e.sp && e.sp.konstat) { wartet += e.sp.echt || 0; wTage.add(t); } else if (fehlt(e)) oTage.add(t);
  }
  for (const t of wTage) oTage.delete(t);
  return { wartet, ohneIst: oTage.size };
}
