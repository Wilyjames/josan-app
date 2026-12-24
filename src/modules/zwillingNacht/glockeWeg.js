// ============================================================
//  24.12.2026 · T5 lot 6d (COORD, 22:20) — « LA CLOCHE SE RETIRE SEULE QUAND L'ERSATZ EST TROUVÉ ».
//  Le poste qui a la cloche « Ersatz jetzt entscheiden » dans sa liste regarde le plan qu'il tient déjà : la case n'est plus tenue par la personne
//  absente (ou la Schicht a disparu) → la cloche est retirée, chez tout le monde, par la porte existante. Aucune lecture au serveur.
//  Semaine pas chargée, ou cloche sans la personne absente : on ne sait pas, elle reste.
// ============================================================
const L = (v) => (Array.isArray(v) ? v : []), txt = (v) => (v == null ? "" : String(v).trim());
export const EILT_TYP = "ersatz_eilt";
const ID = /^ersatz-eilt:(.+):(\d+):(\d+):(\d+)$/;

/** Les ids à retirer. `zelle(week, { block, tag, pi })` → l'id de la personne qui tient la case, "" si personne ou plus de case. */
export function erledigteGlocken(glocken, weeks, zelle) {
  return [...new Set(L(glocken).filter((n) => n && n.typ === EILT_TYP && !n.zurueckgezogenAm).map((n) => {
    const m = ID.exec(txt(n.id)), weg = txt(n.weg || (n.daten && n.daten.weg)), w = m && L(weeks).find((x) => x && x.tag === m[1]);
    return w && weg && txt(zelle(w, { block: +m[2], tag: +m[3], pi: +m[4] })) !== weg ? n.id : null;
  }).filter(Boolean))];
}
const teileEcht = async () => {
  const [Q, R, P] = await Promise.all([import("../../data/queryClient.js"), import("../notifications/repository.js"), import("../../lib/ketten/planErsatz.js")]);
  return { liste: () => Q.queryClient.getQueriesData({ queryKey: ["notifications"] }).flatMap(([, d]) => (Array.isArray(d) ? d : [])),
    zelle: (w, o) => { const z = P.zelleVon(w, o) || {}; return z.abgerechnet ? z.abMaId || z.abgerechnet : z.maId; }, weg: (ids) => R.notificationsRepository.zurueckziehenAlle(ids) };
};
// retirée une fois, par cloche ET par heure : « Rückgängig » la fait sonner de nouveau sous le même id, avec une heure neuve ; elle doit alors pouvoir se retirer encore,
// même si la liste de cet appareil n'a pas été relue entre-temps
const schon = new Set();
export async function glockenRaeumen(weeks, { teile = teileEcht } = {}) {
  const T = await teile(), liste = T.liste(), am = (i) => L(liste).filter((n) => n && n.id === i).map((n) => txt(n.created_at)).sort().pop() || "", merk = (i) => `${i}|${am(i)}`;
  const ids = erledigteGlocken(liste, weeks, T.zelle).filter((i) => !schon.has(merk(i))); if (!ids.length) return [];
  const m = ids.map(merk); m.forEach((i) => schon.add(i)); try { await T.weg(ids); } catch (e) { m.forEach((i) => schon.delete(i)); throw e; } return ids;
}
/** Un passage calme toutes les 30 s, tant que la coque prête son plan. */
export const RAEUM_MS = 30000;
let uhr = null;
export function raeumenStarten(weeksJetzt, { ms = RAEUM_MS, ...o } = {}) {
  if (uhr) return; uhr = setInterval(() => { const w = weeksJetzt(); if (!w) { clearInterval(uhr); uhr = null; return; } glockenRaeumen(w, o).catch((e) => console.warn("[ersatz] Glocke blieb stehen", e)); }, ms);
}
/** Bancs seulement. */
export function _bancRaeumenLeeren() { if (uhr) clearInterval(uhr); uhr = null; schon.clear(); }
