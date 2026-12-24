// S5, 24.12.2026 (Smart zu Ende) — WEN JOSAN FRAGEN KANN : zu einer Sache der Liste die Personen, von denen etwas fehlt. PUR : nichts wird gelesen, nichts gesendet.
// Eine Frage : { art, name, id, sache }. `id` = die Nummer aus dem Fakt, null = nur der Name (der Knopf sucht sie in den Stammdaten). Gesendet wird erst nach « Senden » (smart/components/JosanTat.jsx).
import { geheim } from "./nachweisName.js";
import { istNachweis } from "./nachweisZeile.js";
import { kurzSatz } from "../entscheidung/worte.js";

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
  if (x && LEER.has(x.sorte)) return einspringenAus(x);
  const art = ART[x && x.sorte]; if (!art) return [];
  const l = L(x.personen).length ? x.personen.map((p) => [p && p.name, p && p.objekt]) : x.personId ? [[x.person, `mitarbeiter:${x.personId}`]] : [];
  return l.filter(([n]) => s(n)).map(([n, o]) => ({ art, name: s(n), id: /^mitarbeiter:/.test(s(o)) ? s(o).slice(12) : null, sache: null }));
}
const LEER = new Set(["Niemand eingeteilt", "Stelle unbesetzt"]);
/** Eine Stelle ist leer : die Personen, die der Rechenkern für GENAU diese Schicht als möglich ansieht, die Vorgeschlagenen zuerst. Ob sie wirklich können, wissen nur sie. */
function einspringenAus(x) {
  const key = s(x.rechnung && x.rechnung.kand), beginn = s(x.fristIso).slice(0, 16); if (!key || !s(x.baustelle) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(beginn)) return [];
  const rang = (p) => (p.stand === "vorgeschlagen" ? Number(p.option) || 9 : 99);
  return L(x.ersatz && x.ersatz.personen).filter((p) => p && s(p.personId) && s(p.person)).map((p, i) => [rang(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([, , p]) => ({ art: "einspringen", name: s(p.person), id: s(p.personId), sache: null, schicht: { key, baustelle: s(x.baustelle), beginn, funktion: s(p.funktion) ? kurzSatz(p.funktion) : "" } }));
}
/** Je Person eine Anfrage, auch wenn drei Papiere fehlen. Rend { art, personen: [{ name, id, sachen, mehr }] } oder null ; gemischte Arten : die erste. */
export function frageVon(e) {
  const l = L(e && e.fragen); if (!l.length) return null;
  const art = l[0].art, je = new Map(), schicht = l[0].schicht || null;   // zwei leere Stellen in einer Karte : gefragt wird für die erste, die Anfrage nennt sie
  for (const f of l) { if (f.art !== art || (schicht && (!f.schicht || f.schicht.key !== schicht.key))) continue; const k = (f.id || f.name).toLowerCase(), p = je.get(k) || { name: f.name, id: f.id, sachen: [], mehr: 0 }; if (f.sache) { if (!p.sachen.includes(f.sache)) p.sachen.push(f.sache); } else if (art === "nachweis") p.mehr += 1; je.set(k, p); }
  return { art, personen: [...je.values()].map((p) => (schicht ? { ...p, schicht } : p)) };
}
