// 24.12.2026 (Gegenprobe C4 ; COORD 19:48 : « garde son jour + seit dem Abschluss geändert ») — ein Kosten behält seinen Tag, auch wenn er erst nach dem
//  Monatsabschluss kommt : eine Panne wird später beziffert, Material kommt Monate später zurück. Der geschlossene Monat zeigt dann eine andere Zahl als am Tag
//  des Abschlusses. Das wird gezählt und gesagt ; keine Zahl ändert sich. Nur die Anzahl, kein Betrag.
import { clean } from "../../lib/format.js"; import { berlinTag } from "../../lib/dates.js";

const tag = (x) => { const s = String(x || ""); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : s ? berlinTag(s) : null; };
/** [{ tag, am }] : welcher Tag sich wann geändert hat. */
export function kostenAenderungen({ fuhrpark = {}, verwaltung = {}, material = {}, eigene = [], finanzen = {} } = {}) {
  const l = (x) => (Array.isArray(x) ? x.filter((k) => k && !k.geloescht) : []), out = [];
  for (const k of [...l(fuhrpark && fuhrpark.kfzKosten), ...l(verwaltung && verwaltung.kostenPositionen), ...l(eigene), ...l(finanzen && finanzen.ausgaben)]) if (+k.betrag) out.push({ tag: tag(k.datum), am: k.createdAt });
  for (const e of l(fuhrpark && fuhrpark.ereignisse)) if (+e.kosten > 0) out.push({ tag: tag(e.datum), am: e.kostenAm || e.createdAt });
  const offen = new Map(), zeit = [...l(material && material.bewegungen)].sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  for (const b of zeit) {   // eine Rückgabe senkt den Tag IHRER Ausgabe, die älteste zuerst (sammler.js#kostenAusMaterial)
    const k = `${b.artikelId}|${clean(b.baustelle).toLowerCase()}`;
    if (b.typ === "ausgabe") offen.set(k, [...(offen.get(k) || []), { rest: +b.menge || 0, tag: tag(b.ts) }]);
    else if (b.typ === "rueckgabe" && clean(b.zustand).toLowerCase() !== "defekt") {
      let m = +b.menge || 0; for (const a of offen.get(k) || []) { if (!(m > 0)) break; const n = Math.min(m, a.rest); if (n > 0) { m -= n; a.rest -= n; out.push({ tag: a.tag, am: b.ts }); } }
    }
  }
  return out.filter((x) => x.tag && x.am);
}
/** { "2026-10": 2 } : je geschlossenem Monat, wie viele Kosten danach kamen oder sich änderten. */
export function nachAbschluss(aenderungen, abschluss) {
  const out = {};
  for (const { tag: t, am } of aenderungen || []) { const a = abschluss && abschluss[t.slice(0, 7)]; if (a && a.status === "geschlossen" && a.geschlossenAm && Date.parse(am) > Date.parse(a.geschlossenAm)) out[t.slice(0, 7)] = (out[t.slice(0, 7)] || 0) + 1; }
  return out;
}
