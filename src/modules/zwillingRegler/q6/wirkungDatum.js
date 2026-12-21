// ============================================================
//  AUTO-TERRAIN · HOTFIX 15.12.2026 — « wirkt auf » JOINT PAR DATE (clé hotfix:wirkung_datum_1215).
//  Revue externe (bus travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md, point 5) : anteileAusHistorie rendait, par maillon,
//  une liste de parts SANS lundi ; wirkungGemessen (et les deux taux de transmission, lernen.js#querwirkung et
//  modellVoll.js#querWirkung) alignaient deux maillons par la fin (slice(-n)). Une semaine absente d'un côté décale tout :
//  Bestätigt S1–S5 = 75/90/75/90/75 %, Nachgewiesen S2–S6 = 35/60/35/60/35 % → r = +1 annoncé ; sur les semaines
//  communes S2–S5, r = −1.
//  Sous la clé :
//   · chaque série garde ses lundis (propriété `wochen`, NON énumérable : la forme { [nr]: [part…] } que lisent les autres
//     appelants ne change pas) ;
//   · deux maillons ne se comparent que sur leurs semaines COMMUNES (jointure par lundi), et le nombre de ces semaines
//     est rendu ; sous MIN_WOCHEN semaines communes : « zu wenig Verlauf », rien n'est mesuré ;
//   · les mots disent un lien statistique (« hängt zusammen mit », n Wochen), jamais un effet : ce qu'une Stellschraube
//     fait se vérifie à part (Nachspielen, vorher/nachher).
//  AUS (clé absente, ≠ « an », carte illisible) : rien n'est attaché, les fonctions d'hier tournent telles quelles.
//  Pur. Aucun nom.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const WIRKUNG_DATUM_SCHALTER = "hotfix:wirkung_datum_1215";
export function wirkungDatumAn() {
  try { return schalterAn(WIRKUNG_DATUM_SCHALTER) === true; } catch { return false; }
}

/** Attache le lundi `montag` à la série `liste` (propriété non énumérable `wochen`, même longueur que la série). */
export function wocheMerken(liste, montag) {
  if (!Array.isArray(liste)) return liste;
  if (!Array.isArray(liste.wochen)) Object.defineProperty(liste, "wochen", { value: [], enumerable: false, writable: false, configurable: false });
  liste.wochen.push(String(montag));
  return liste;
}

/** La série datée d'un maillon : [{ montag, wert }] (anciennes d'abord) ; null si la série n'a pas ses lundis. */
export function datiert(anteile, nr) {
  const l = anteile ? anteile[nr] : null;
  if (!Array.isArray(l) || !Array.isArray(l.wochen) || l.wochen.length !== l.length) return null;
  return l.map((v, i) => ({ montag: l.wochen[i], wert: Number(v) })).filter((x) => Number.isFinite(x.wert));
}

/** Jointure par lundi : { x, y, wochen } sur les semaines où les deux séries ont une valeur (anciennes d'abord). */
export function gemeinsam(a, b) {
  const by = new Map((b || []).map((p) => [p.montag, p.wert]));
  const x = [], y = [], wochen = [];
  for (const p of a || []) if (by.has(p.montag)) { x.push(p.wert); y.push(by.get(p.montag)); wochen.push(p.montag); }
  return { x, y, wochen };
}

/**
 * wirkungGemessen, joint par date. `k` : { korrelation, MIN_WOCHEN, SCHWELLE } de q6/wirkung.js (pas d'import circulaire).
 * → { datiert: true, gemessen: true, wirkt: [{ nr, n? }, { nr, r, n }…], zuWenig: [{ nr, n }], flach?: [{ nr, n }] }
 *   { datiert: true, gemessen: false, wirkt: [{ nr }…], grund: "zu_wenig_verlauf" | "flach", n, nArt?: "eigene" | "gemeinsam",
 *     flach?, zuWenig? }
 *   (« eigene » : la série du maillon réglé a elle-même moins de MIN_WOCHEN semaines ; « gemeinsam » : semaines communes)
 * REPRISE 15.12 (correction 4, R47) : une paire CONSTANTE sur ses semaines communes (Pearson indéfini) n'est pas « mesurée
 * sans lien » : elle est non interprétable, nommée dans `flach` ; si aucune paire n'est mesurable, rien n'est mesuré
 * (gemessen: false, grund « flach »). Un zéro mesuré reste une valeur ; une semaine sans mesure n'entre pas dans la jointure.
 */
export function wirkungDatiert(anteile, nr, hebel = {}, k) {
  const geschrieben = (Array.isArray(hebel.wirkt) ? hebel.wirkt : [nr]).map((x) => ({ nr: x }));
  const q = (datiert(anteile, nr) || []).slice(-12);
  if (q.length < k.MIN_WOCHEN) return { datiert: true, gemessen: false, wirkt: geschrieben, grund: "zu_wenig_verlauf", n: q.length, nArt: "eigene" };
  const qw = q.map((p) => p.wert);
  if (k.korrelation(qw, qw) == null) return { datiert: true, gemessen: false, wirkt: geschrieben, grund: "flach", n: q.length };
  const aval = [], zuWenig = [], flach = [];
  let geprueft = 0;
  for (const z of Object.keys(anteile || {}).map(Number).filter((x) => x > nr).sort((a, b) => a - b)) {
    const s = datiert(anteile, z);
    if (!s) continue;
    const j = gemeinsam(q, s);
    if (j.x.length < k.MIN_WOCHEN) { if (j.x.length) zuWenig.push({ nr: z, n: j.x.length }); continue; }
    const r = k.korrelation(j.x, j.y);
    if (r == null) { flach.push({ nr: z, n: j.x.length }); continue; }   // R47 : constante sur ces semaines — non interprétable, nommée
    geprueft += 1;
    if (r >= k.SCHWELLE) aval.push({ nr: z, r: Math.round(r * 100) / 100, n: j.x.length });
  }
  if (!geprueft && flach.length) return { datiert: true, gemessen: false, wirkt: geschrieben, grund: "flach", n: Math.max(...flach.map((x) => x.n)), nArt: "gemeinsam", flach, zuWenig };
  if (!geprueft) return { datiert: true, gemessen: false, wirkt: geschrieben, grund: "zu_wenig_verlauf", n: zuWenig.reduce((m, x) => Math.max(m, x.n), 0), nArt: "gemeinsam" };
  aval.sort((a, b) => b.r - a.r || a.nr - b.nr);
  return { datiert: true, gemessen: true, wirkt: [{ nr }, ...aval], zuWenig, n: q.length, ...(flach.length ? { flach } : {}) };
}

/** lernen.js#querwirkung, joint par date (le maillon 1 vaut 1). `k` : { median, R3 }. */
export function querwirkungDatiert(anteile, g, k) {
  const out = {};
  const wochen = {};   // { [j]: semaines communes } — non énumérable : la forme { [j]: taux } ne change pas
  Object.defineProperty(out, "wochen", { value: wochen, enumerable: false });
  const rg = g === 1 ? null : (datiert(anteile, g) || []);   // un maillon sans série : aucun taux (comme hier, n = 0)
  for (let j = g + 1; j <= 7; j += 1) {
    const rj = datiert(anteile, j);
    if (!rj || !rj.length) continue;
    const t = [];
    if (rg) { const m = gemeinsam(rg, rj); m.x.forEach((a, i) => { if (a > 0) t.push(Math.min(1, m.y[i] / a)); }); }
    else rj.forEach((p) => t.push(Math.min(1, p.wert)));
    if (t.length) { out[j] = k.R3(k.median(t)); wochen[j] = t.length; }
  }
  return out;
}

/** modellVoll.js#querWirkung, joint par date (les 4 dernières semaines de la source). `k` : { GLIEDER, R2 }. */
export function querWirkungDatiert(anteile, nr, k) {
  const quelle = (datiert(anteile, nr) || []).slice(-4);
  if (quelle.length < 2) return null;
  const out = [];
  for (const g of k.GLIEDER) {
    if (g.nr <= nr) continue;
    const ziel = datiert(anteile, g.nr);
    if (!ziel) continue;
    const m = gemeinsam(quelle, ziel);
    if (m.x.length < 2) continue;
    const r = m.y.reduce((s, v, i) => s + (m.x[i] > 0 ? Math.min(1, v / m.x[i]) : 0), 0) / m.x.length;
    out.push({ nr: g.nr, label: g.label, pkt: k.R2(r), n: m.x.length });
  }
  return out.length ? out : null;
}
