// S5, 24.12.2026 (Smart zu Ende) — WEN JOSAN FRAGEN KANN : zu einer Sache der Liste die Personen, von denen etwas fehlt. PUR : nichts wird gelesen, nichts gesendet.
// Eine Frage : { art, name, id, sache }. `id` = die Nummer aus dem Fakt, null = nur der Name (der Knopf sucht sie in den Stammdaten). Gesendet wird erst nach « Senden » (smart/components/JosanTat.jsx).
import { geheim } from "./nachweisName.js";
import { istNachweis } from "./nachweisZeile.js";

const s = (x) => String(x ?? "").trim();
const L = (x) => (Array.isArray(x) ? x : []);
const NUMMER = [/:dokument:(?:person-)?([^:|]+):/i, /:([^:|]+)\|madokument\|/i];
/** Die Nummer der Person in der Nummer des Fakts. */
export const personAusFakt = (id) => { for (const r of NUMMER) { const m = r.exec(s(id)); if (m) return m[1]; } return null; };

/** Ein Nachweis fehlt oder ist abgelaufen : die Person kann ihn schicken. Ein medizinischer oder unbekannter Name geht nicht in die Anfrage : alle im Büro lesen sie mit. */
export function fragenAusFakt(f, regel) {
  if (!istNachweis(regel) || !s(f.person)) return [];
  const roh = s(L(f.objekte)[0]), offen = roh && roh !== s(f.person) && !geheim(roh);
  return [{ art: "nachweis", name: s(f.person), id: personAusFakt(f.id), sache: offen ? roh : null }];
}
const ART = Object.freeze({ "Zusage fehlt": "bestaetigung", "Tankbeleg fehlt": "beleg" });
/** Ein gerechneter Fall : alle Personen, die nicht geantwortet haben, nicht nur die erste. */
export function fragenAusFall(x) {
  const art = ART[x && x.sorte]; if (!art) return [];
  const l = L(x.personen).length ? x.personen.map((p) => [p && p.name, p && p.objekt]) : x.personId ? [[x.person, `mitarbeiter:${x.personId}`]] : [];
  return l.filter(([n]) => s(n)).map(([n, o]) => ({ art, name: s(n), id: /^mitarbeiter:/.test(s(o)) ? s(o).slice(12) : null, sache: null }));
}
/** Je Person eine Anfrage, auch wenn drei Papiere fehlen. Rend { art, personen: [{ name, id, sachen, mehr }] } oder null ; gemischte Arten : die erste. */
export function frageVon(e) {
  const l = L(e && e.fragen); if (!l.length) return null;
  const art = l[0].art, je = new Map();
  for (const f of l) { if (f.art !== art) continue; const k = (f.id || f.name).toLowerCase(), p = je.get(k) || { name: f.name, id: f.id, sachen: [], mehr: 0 }; if (f.sache) { if (!p.sachen.includes(f.sache)) p.sachen.push(f.sache); } else if (art === "nachweis") p.mehr += 1; je.set(k, p); }
  return { art, personen: [...je.values()] };
}
