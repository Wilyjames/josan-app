// 25.12.2026 · DIE RUHIGE ANTWORT — was in welcher Spalte steht. PUR : aus den Blöcken von lesart.js#gliedern, kein Wort erfunden, keines verloren.
import { BLOCK_TITEL } from "../../../lib/assistent/lesart.js";
import { lesartSatz } from "../fadenRegeln.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const DANACH = new Set(["was_jetzt", "loesung"]);
const WORT = /^([^:.!?„“]{2,30}): (.+)$/s;

/** « A · B · C » oder « A, B, C » in seine Stücke ; `trenner` setzt sie wieder zusammen, wenn es keine Spalten gibt. Mehr als drei Kommas, ein Punkt mitten im Text : ein Satz, kein Datensatz. */
function stuecke(zeile) {
  if (!zeile) return { teile: [], trenner: " · " }; if (zeile.includes("\n")) return { teile: [zeile], trenner: " · " };
  if (zeile.includes(" · ")) return { teile: zeile.split(" · ").map(txt).filter(Boolean), trenner: " · " };
  const k = zeile.split(", "); return k.length > 1 && k.length < 4 && k.every((x) => x.length < 34) && !/[.!?] \p{Lu}/u.test(zeile) ? { teile: k, trenner: ", " } : { teile: [zeile], trenner: ", " };
}
/** Erst die Angaben, dann « Was jetzt? » und die Frage dazu. */
export const geordnet = (bloecke) => [...bloecke.filter((b) => !DANACH.has(b.id)), ...bloecke.filter((b) => DANACH.has(b.id))];
/** « Fakten » sagt nichts : die Zeilen stehen ohne Überschrift. */
export const titelVon = (b) => (b.titel && b.titel !== BLOCK_TITEL.fakten ? b.titel : "");
/** Eine Zeile je Ding : { name, teile, pille, tun }. `teile` sind die Stücke zwischen « · » : jedes bekommt seine Spalte. */
export function zeilenVon(b) {
  const karten = (b.karten || []).map((k) => { return { name: txt(k.name), ...stuecke(txt(k.zeile)), pille: txt(k.pastille), tun: null }; });
  const namen = (b.liste || []).map((n) => ({ name: txt(n), teile: [], trenner: "", pille: "", tun: null }));
  const saetze = (b.saetze || []).map((s) => { const m = WORT.exec(txt(s.text)); return m ? { name: m[1], ...stuecke(txt(m[2])), pille: "", tun: s.tun || null, wort: true } : { name: "", teile: [txt(s.text)], trenner: "", pille: "", tun: s.tun || null }; });
  return [...karten, ...namen, ...saetze];
}
/** Wie viele Spalten : zwei oder drei nur, wenn jede Zeile des Blocks gleich viele Stücke hat ; sonst eine, die Stücke mit « · ». */
export function spaltenVon(zeilen) {
  const n = zeilen.length ? zeilen[0].teile.length : 0;
  return n > 1 && n < 4 && zeilen.every((z) => z.name && z.teile.length === n) ? n : 1;
}

const kern = (s) => txt(s).toLocaleLowerCase("de").replace(/[\s.,;:!?„“"']+/gu, " ").trim();
/** Hat Wily etwas angenommen ? Dann der Satz, den er wirklich gelesen hat ; sonst "". */
export function angenommen(eintrag) {
  if (!eintrag || eintrag.briefing || eintrag.denkt) return "";
  const satz = txt(lesartSatz(eintrag)); return satz && kern(satz) !== kern(eintrag.text) ? satz : "";
}
/** Die ganze Antwort als Text (Kopieren) : Satz, Zeilen, Hinweise. */
export function alsText(g) {
  const l = []; if (g.kopf) l.push(txt(g.kopf.text));
  for (const b of geordnet(g.bloecke)) { l.push(""); if (titelVon(b)) l.push(`${titelVon(b)}:`); for (const z of zeilenVon(b)) l.push(`– ${[z.name, z.teile.join(z.trenner), z.pille].filter(Boolean).join(z.wort ? ": " : " · ")}`); }
  if (g.hinweise.length) l.push("", ...g.hinweise.map((s) => txt(s.text))); if (g.rueckfrage) l.push("", txt(g.rueckfrage.text));
  return l.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
