// ============================================================
//  24.12.2026 · T5, lot 6c — CE QUI NE PEUT PLUS ATTENDRE. PUR (sauf la petite mémoire d'écran en bas).
//  Parmi les pannes déjà là (schon.js), celles dont un remplaçant est prêt et dont la Schicht commence trop tôt pour que Wily agisse seul :
//  la Lage les montre devant « Bei dir », avec « Übernehmen ». Seulement au niveau 4 : plus bas, une personne décide toujours, et la liste
//  « Schon ausgefallen » le dit déjà.
// ============================================================
import { einspruchStundenFuer } from "./frist.js";
import { ersatzAuftraege } from "./sofortStufe.js";

const L = (v) => (Array.isArray(v) ? v : []);
const gleicheZelle = (a, b) => ["weekTag", "block", "tag", "pi"].every((k) => a[k] === b[k]);
/** `andere` : les mêmes Schichten avec quelqu'un d'autre (probe.js, andereWege). → [{ key, panne, eilt: [{ schluessel, ctx }], beginn }], la Schicht la plus proche d'abord. Une Schicht déjà annoncée (`offen` : clés d'ordres) n'y est pas. */
export function eiltAus(schon, { jetzt = Date.now(), offen = [] } = {}) {
  if (!schon || !schon.gelesen) return [];
  const weeks = L(schon.stand && schon.stand.weeks), da = new Set(offen);
  return L(schon.plaene).map((p) => {
    const eilt = ersatzAuftraege(p, weeks).filter((x) => Number.isFinite(x.ctx.beginn) && einspruchStundenFuer(x.ctx.beginn, jetzt) == null && !da.has(x.schluessel));
    const andere = L(p.andere).map((o) => ({ eilt: ersatzAuftraege({ ...p, option: o }, weeks).filter((x) => eilt.some((y) => gleicheZelle(x.ctx, y.ctx))) })).filter((o) => o.eilt.length === eilt.length);
    return eilt.length ? { key: p.key, ...(andere.length ? { andere } : {}), panne: { art: p.art, id: p.id, tag: p.tag, bis: p.bis || p.tag }, eilt, beginn: Math.min(...eilt.map((x) => x.ctx.beginn)) } : null;
  }).filter(Boolean).sort((a, b) => a.beginn - b.beginn);
}

// La ligne « Ersatzpläne » calcule, la carte devant « Bei dir » montre : une seule lecture pour les deux.
let stand = []; const hoerer = new Set();
export const eiltStand = () => stand;
export function eiltSetzen(l) { if (!l.length && !stand.length) return; stand = l; for (const f of [...hoerer]) f(); }
export function eiltAbonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
// Lot 6f : la carte vient de changer le plan ; la ligne « Schon ausgefallen » dit encore l'ancien état. Elle écoute ce compteur et relit.
let getan = 0; const leser = new Set();
export const eiltGetan = () => getan;
export function eiltGetanMelden() { getan += 1; for (const f of [...leser]) f(); }
export function eiltGetanAbonnieren(f) { leser.add(f); return () => { leser.delete(f); }; }
