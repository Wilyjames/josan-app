// WILY · « BIS WANN REICHEN DIE ABSPERRGITTER ? » (Z1, 26.12.2026, Auftrag COORD) — der letzte Tag, an dem das Lager den Wochenplan noch deckt. PUR.
// Gerechnet wird mit der Rechnung des Bildschirms Material (materialEngpass) : hier wird der Plan nur Tag für Tag länger, bis etwas fehlt. Kein geschätzter Verbrauch : was nicht im Plan steht, wird gesagt.
import { materialEngpass, artikelStand } from "../../../../../modules/material/logic.js";
import { mengeMitEinheit } from "../../../../../modules/material/lagerBedarf.js";
import { dayDate, isoDay } from "../../../../dates.js";
import { satz, zahlWort, txt, liste, tagWort, plusTage, ding } from "../werkzeug.js";
const MAT = { view: "material" }, klein = (s) => txt(s).toLowerCase(), menge = (n, e) => mengeMitEinheit(n, e || "Stück");
/** Derselbe Plan, nur bis zu diesem Tag. */
const planBis = (weeks, tag) => weeks.map((w) => (w ? { ...w, blocks: liste(w.blocks).map((b) => (b ? { ...b, mat: liste(b.mat).filter((m) => { const d = m && dayDate(w.monday, m.tag ?? 0); return d && isoDay(d) <= tag; }) } : b)) } : w));
/** → { bis, ab, fehlt, orte } : ab wann der Artikel fehlt ; `ab` leer : er reicht für den ganzen Plan. `tage` : die geplanten Tage, aufsteigend. */
export function reichtBis({ inventar, bewegungen, weeks, jetzt, heute, artikelId, tage }) {
  const fehlt = (tag) => materialEngpass(inventar, bewegungen, planBis(weeks, tag), { now: jetzt }).filter((p) => p.artikelId === artikelId && !p.einheitKonflikt && +p.fehlt > 0);
  if (!tage.length || !fehlt(tage[tage.length - 1]).length) return { bis: tage[tage.length - 1] || "", ab: "", fehlt: 0, orte: [] };
  let u = 0, o = tage.length - 1; while (u < o) { const m = (u + o) >> 1; if (fehlt(tage[m]).length) o = m; else u = m + 1; }   // was heute fehlt, fehlt morgen auch : der erste Tag steht nach wenigen Rechnungen fest
  const l = fehlt(tage[u]); return { ab: tage[u], bis: tage[u] > heute ? plusTage(tage[u], -1) : "", fehlt: Math.round(l.reduce((n, p) => n + +p.fehlt, 0) * 100) / 100, orte: [...new Set(l.map((p) => txt(p.baustelle)).filter(Boolean))] };
}
export function reichtAntwort(x, { plan, inventar, name, artikel = "" }) {
  const m = x.q.material, wahl = inventar.filter((a) => !artikel || klein(name(a)) === klein(artikel)), alle = materialEngpass(m.inventar, m.bewegungen, x.weeks, { now: x.jetzt, alle: true });
  const l = wahl.map((a) => {
    const P = alle.filter((p) => p.artikelId === a.id), namen = new Set([klein(name(a)), ...P.flatMap((p) => liste(p.planNamen).map(klein)), ...P.map((p) => klein(p.name))]), Z = plan.filter((r) => r.dateIso >= x.heute && (r.artikelId === a.id || namen.has(klein(r.name)))), tage = [...new Set(Z.map((r) => r.dateIso))].sort();
    return { a, n: name(a), e: txt(a.einheit), tage, unklar: P.some((p) => p.einheitKonflikt), lager: artikelStand(a, liste(m.bewegungen)).imLager, ...(tage.length ? reichtBis({ inventar: m.inventar, bewegungen: m.bewegungen, weeks: x.weeks, jetzt: x.jetzt, heute: x.heute, artikelId: a.id, tage }) : { ab: "", bis: "", fehlt: 0, orte: [] }) };
  });
  const da = l.filter((e) => e.tage.length).sort((a, b) => (a.ab || "9").localeCompare(b.ab || "9") || a.n.localeCompare(b.n, "de")), knapp = da.filter((e) => e.ab), ziel = { ziel: MAT, grenze: "Gerechnet mit dem Wochenplan und dem Bestand im Lager. Was nicht geplant ist, zählt nicht mit." };
  const tat = (e) => (e.unklar ? "die Einheit im Plan passt nicht zum Lager, bitte prüfen" : e.ab ? `${e.bis ? `reicht bis ${tagWort(e.bis)}` : "reicht heute schon nicht"}. ${e.bis ? `Ab ${tagWort(e.ab)} ${e.fehlt === 1 ? "fehlt" : "fehlen"}` : e.fehlt === 1 ? "Es fehlt" : "Es fehlen"} ${menge(e.fehlt, e.e)}${e.orte.length ? ` (${e.orte.join(", ")})` : ""}` : `reicht für alles, was geplant ist, bis ${tagWort(e.bis)}`), zeile = (e) => ({ text: `${e.n}: ${tat(e)}. Im Lager: ${menge(e.lager, e.e)}`, ziel: MAT, ...ding(txt(e.a.id) && `artikel:${txt(e.a.id)}`, e.n) });
  if (artikel) { const [e] = l; return !e ? null : !e.tage.length ? satz(`${e.n}: Im Plan steht ab heute nichts davon. Bis wann es reicht, lässt sich so nicht sagen.`, [{ text: `Im Lager: ${menge(e.lager, e.e)}`, ziel: MAT }], ziel) : satz(`${e.n}: ${tat(e)}.`, [{ text: `Im Lager: ${menge(e.lager, e.e)}`, ziel: MAT }], ziel); }
  if (!da.length) return satz("Im Plan steht ab heute kein Material. Bis wann es reicht, lässt sich so nicht sagen.", [], ziel);
  const [erst] = knapp; return satz(erst ? `${erst.bis ? `Das Material reicht bis ${tagWort(erst.bis)}` : "Das Material reicht heute schon nicht"}. ${zahlWort(knapp.length, "Artikel wird", "Artikel werden")} knapp.` : `Das Material reicht für alles, was geplant ist, bis ${tagWort(da.map((e) => e.bis).sort().pop())}.`, (erst ? knapp : da).map(zeile), ziel);
}
