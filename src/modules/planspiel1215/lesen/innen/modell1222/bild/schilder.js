// C2-PS-INTERIEURS-3 · 22.12.2026 — LA PLACE DES ÉTIQUETTES. Demande du 22.12 : « chaque étiquette au-dessus de SON objet sans en cacher un
// autre ». PUR (aucun DOM) : on donne les tailles mesurées, on reçoit une place par étiquette, ou null (elle se replie en son signe ; un
// toucher, un survol ou le zoom la rouvre). Une étiquette qui a dû s'écarter est reliée à son objet par un trait.
import { PFAD_Y, U } from "./geometrie.js";

const schnitt = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.u, b.u) - Math.max(a.o, b.o) > 1;
export const KOPF = 44;   // hauteur d'un objet dessiné, en unités du plan

/** La boîte d'un objet dressé au point (x, y) de l'écran. */
export const dingKasten = (x, y, f, id = null) => ({ id, l: x - 32 * f, r: x + 32 * f, o: y - (KOPF - 6) * f, u: y + 13 * f });

/** L'objet le plus proche d'un doigt, à `weit` points au plus de son bord ; aucun : null. `ziele` : [{ id, k: boîte de l'écran }]. */
export function naechstesDing(x, y, ziele, weit = 14) {
  let best = null, d0 = weit;
  for (const { id, k } of ziele) { const d = Math.hypot(Math.max(k.left - x, 0, x - k.right), Math.max(k.top - y, 0, y - k.bottom)); if (d <= d0) { d0 = d; best = id; } }
  return best;
}

/** Ce qu'une étiquette ne doit pas couvrir dans une pièce : les meubles du mur et la porte. `ort(x, y, z)` → [px, py]. */
export function raumKaesten(r, ort, f) {
  const aus = [], b = U * f;
  for (let x = r.x0 + 0.4; x < r.x1 - 0.5; x += 1) { const [px, unten] = ort(x + 0.5, 0.7, 0), [, oben] = ort(x + 0.5, 0.05, 2.6); aus.push({ l: px - b * 0.6, r: px + b * 0.6, o: oben, u: unten }); }
  if (r.zu) { const [px, unten] = ort(r.x1, PFAD_Y, 0), [, oben] = ort(r.x1, PFAD_Y, 2.25); aus.push({ l: px - b, r: px + b, o: oben, u: unten }); }
  return aus;
}

/** Le trait d'une étiquette à son objet : du bord le plus proche à la tête de l'objet (à son pied, si l'étiquette est dessous). */
function strichVon(k, s, f) {
  const zy = k.o > s.y ? s.y + 12 * f : s.y - KOPF * f * 0.8, ax = Math.min(k.r - 8, Math.max(k.l + 8, s.x)), ay = Math.min(k.u, Math.max(k.o, zy));
  return Math.hypot(ax - s.x, ay - zy) > 16 * Math.max(f, 0.6) ? [[ax, ay], [s.x, zy]] : null;
}
/** Le trait traverse-t-il un AUTRE objet ? */
const quert = (t, dinge, s) => { if (!t) return false; const [[ax, ay], [bx, by]] = t; for (let i = 0; i <= 12; i += 1) { const x = ax + (bx - ax) * i / 12, y = ay + (by - ay) * i / 12; if (dinge.some((d) => (d.id !== s.id) && x > d.l && x < d.r && y > d.o && y < d.u)) return true; } return false; };

/**
 * @param schilder [{ id, x, y, b, h, rang }] : pied de l'objet, taille ; rang 0 (arrêté) d'abord
 * @param fest les boîtes à ne pas couvrir ; `feld` { b, h } ; `weit` la distance permise
 * @returns Map id → { l, o, strich: [[x, y], [x, y]] | null } ou null
 */
export function schilderSetzen(schilder, fest, feld, f, weit = 170) {
  // une étiquette repliée garde son signe au-dessus de son objet : les autres lui laissent cette place (au plus quelques tours)
  const zu = new Set(); let aus = new Map();
  for (let i = 0; i < 6; i += 1) {
    const zeichen = schilder.filter((s) => zu.has(s.id) && !s.id.startsWith("tuer:")).map((s) => ({ l: s.x - 11, r: s.x + 11, o: s.y - KOPF * f - 21, u: s.y - KOPF * f + 1 }));
    aus = runde(schilder.filter((s) => !zu.has(s.id)), [...fest, ...zeichen], feld, f, weit);
    const neu = [...aus].filter(([, p]) => !p).map(([id]) => id); if (!neu.length) break; neu.forEach((id) => zu.add(id));
  }
  for (const id of zu) aus.set(id, null);
  return aus;
}
function runde(schilder, fest, feld, f, weit0) {
  const aus = new Map(), belegt = fest.slice(), dinge = fest.filter((x) => x.id), kopf = KOPF * f;
  for (const s of schilder.slice().sort((a, b) => a.rang - b.rang || a.x - b.x)) {
    let best = null; const weit = s.id.startsWith("tuer:") ? Math.max(260, weit0) : weit0;
    for (let dy = -weit; dy <= weit; dy += 8) for (let dx = -weit; dx <= weit; dx += 12) {
      const u = s.y - kopf - 5 + dy, l = s.x - s.b / 2 + dx, k = { l, r: l + s.b, o: u - s.h, u };
      if (k.l < 4 || k.o < 4 || k.r > feld.b - 4 || k.u > feld.h - 4) continue;
      const kosten = Math.abs(dx) * 0.8 + Math.abs(dy) + (dy > 0 ? 24 : 0);
      if (best && kosten >= best.kosten) continue;
      if (kosten > weit * (s.rang < 1 ? 1.4 : 0.9) || belegt.some((x) => schnitt(k, x)) || quert(strichVon(k, s, f), dinge, s)) continue;
      best = { ...k, kosten };
    }
    if (!best) { aus.set(s.id, null); continue; }
    belegt.push({ l: best.l - 3, r: best.r + 3, o: best.o - 3, u: best.u + 3 });
    aus.set(s.id, { l: best.l, o: best.o, strich: strichVon(best, s, f) });
  }
  return aus;
}
