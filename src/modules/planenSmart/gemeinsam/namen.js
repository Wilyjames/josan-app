// S6-PLANEN — les noms dans une phrase, communs à la planification et à la paie. PUR.
import { normalisieren } from "../../../lib/assistent/lesehilfe.js";
import { clean } from "../../../lib/format.js";

export const norm = (s) => normalisieren(String(s || ""));
const flucht = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const wort = (n, w) => !!w && new RegExp(`(^|[^a-z0-9])${flucht(w)}($|[^a-z0-9])`).test(n);
const wo = (n, w) => { const m = new RegExp(`(^|[^a-z0-9])${flucht(w)}($|[^a-z0-9])`).exec(n); return m ? m.index : -1; };

/** Les personnes nommées, dans l'ordre de la phrase. Un prénom porté par deux personnes n'en désigne aucune : `mehrdeutig`. */
export function personenIm(text, stammdaten) {
  const n = norm(text), leute = ((stammdaten && stammdaten.mitarbeiter) || []).filter((m) => m && clean(m.name)).map((m) => ({ name: clean(m.name), id: m.id, voll: norm(m.name) }));
  const da = leute.filter((l) => wort(n, l.voll)).map((l) => ({ ...l, ab: wo(n, l.voll) }));
  const rest = da.reduce((s, l) => s.split(l.voll).join(" ".repeat(l.voll.length)), n), teile = new Map();
  for (const l of leute) for (const t of new Set(l.voll.split(/\s+/).filter((x) => x.length >= 3))) teile.set(t, [...(teile.get(t) || []), l]);
  const mehrdeutig = [];
  for (const [t, ls] of teile) { if (!wort(rest, t)) continue; if (ls.length === 1) { if (!da.some((x) => x.id === ls[0].id)) da.push({ ...ls[0], ab: wo(rest, t) }); } else mehrdeutig.push(ls.map((x) => x.name)); }
  return { personen: da.sort((a, b) => a.ab - b.ab).map(({ name, id }) => ({ name, id })), mehrdeutig };
}
