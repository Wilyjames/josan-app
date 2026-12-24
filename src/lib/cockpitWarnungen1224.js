// A1 (24.12.2026) — Tagesübersicht, « Warnungen & Konflikte » : le même fait, de la même personne, sur plusieurs jours ne fait plus qu'UNE ligne avec ses jours (« Mo bis Fr »).
// Vu en production par la coordination : la même Doppelschicht prenait cinq cartes de suite. Une ligne garde son texte, sa couleur et son chemin ; rien n'est retiré, les jours sont tous nommés.
// Une ligne qui dépend d'un jour porte `tag` (0 à 6) ; les autres (Nachweis, message, anniversaire) passent telles quelles. Le rouge vient avant l'orange, l'ordre d'arrivée reste dans chaque couleur.
import { DAYS } from "./dates.js";
import { tageKurz } from "./tageKurz1224.js";

/** « … am Montag … » → la phrase autour du jour. Le nom d'une personne peut être « Freitag » : c'est la DERNIÈRE place du mot avant `bis` (les Baustellen) qui est le jour. */
function teile(w, t) {
  const wort = t(DAYS[w.tag]), ende = w.nach ? w.t.lastIndexOf(w.nach) : -1, i = w.t.lastIndexOf(wort, ende > 0 ? ende - 1 : undefined);
  return i < 0 ? null : [w.t.slice(0, i), w.t.slice(i + wort.length)];
}

export function warnungenBuendeln(warns, { t = (x) => x, rot = null } = {}) {
  const out = [], je = new Map();
  for (const w of Array.isArray(warns) ? warns : []) {
    const x = w && Number.isInteger(w.tag) && DAYS[w.tag] ? teile(w, t) : null;
    if (!x) { out.push(w); continue; }
    const k = [x[0], x[1], w.c].join("\u0000"), da = je.get(k);
    if (da) { da.tage.push(w.tag); continue; }
    const g = { w, x, tage: [w.tag] }; je.set(k, g); out.push(g);
  }
  const fertig = out.map((g) => (g && g.tage ? { ...g.w, t: new Set(g.tage).size > 1 ? `${g.x[0].replace(/ am $/, " ")}${tageKurz(g.tage, t)}${g.x[1]}` : g.w.t, tage: [...new Set(g.tage)] } : g));
  if (rot == null) return fertig;
  const rang = (w) => (w && w.ziel ? (w.c === rot ? 1 : 2) : 0);   // sans chemin : l'anniversaire, en tête comme avant
  return fertig.map((w, i) => [w, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).map(([w]) => w);
}

/** Les Baustellen d'une Doppelschicht : on lit OÙ, sans ouvrir le plan. */
export const doppelOrte = (d) => { const l = [...new Set(((d && d.list) || []).map((s) => String((s && s.baustelle) || "").trim()).filter(Boolean))]; return l.length ? ` — ${l.join(" + ")}` : ""; };
