// 25.12.2026 · DIE RUHIGE ANTWORT — was in welcher Spalte steht. PUR : aus den Blöcken von lesart.js#gliedern, kein Wort erfunden, keines verloren.
import { BLOCK_TITEL } from "../../../lib/assistent/lesart.js";
import { lesartSatz } from "../fadenRegeln.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const DANACH = new Set(["was_jetzt", "loesung"]);
const WORT = /^([^:.!?„“,]{2,60}): (.+)$/s;
/** « Zeit, einen Tankbeleg zu prüfen: 96 Stunden » : steht nach dem Doppelpunkt eine Zahl, darf der Name ein Komma haben. */
const WERT = /^([^:.!?„“]{2,60}): (\d[^,]{0,70})$/su;
/** « Montag, 21.12.2026, Musterstadt Gbf, 07:00–15:00: Enno …, Alba … » : ein Tag, ein Ort, seine Leute, seine Zeit. */
const SCHICHT = /^((?:Mon|Diens|Donners|Frei|Sams|Sonn)tag|Mittwoch), (\d{2}\.\d{2}\.)\d{4}, ([^:]{2,60}), (\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}): (.+)$/su;
const GELD = /^-?[\d.]+,\d{2} €(?: Minus)?$/u;
/** Was von einem langen Fall sofort zu lesen ist ; der Rest steht hinter « Einzelheiten ». */
const ZUERST = /^(?:Frist|Weg A):/u, KURZ_GENUG = 4;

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
  const karten = (b.karten || []).map((k) => {
    const zeile = txt(k.zeile), l = zeile.split("\n").map(txt).filter(Boolean), z = { name: txt(k.name), pille: txt(k.pastille), tun: null };
    if (l.length < 2) return { ...z, ...stuecke(zeile) };
    const vorn = l.length <= KURZ_GENUG ? l : l.filter((t, i) => i === 0 || ZUERST.test(t)), kurz = l.length <= KURZ_GENUG || vorn.length > 1 ? vorn : l.slice(0, 3);
    return { ...z, teile: [zeile], trenner: "", kurz, mehr: l.filter((t) => !kurz.includes(t)) };
  });
  const namen = (b.liste || []).map((n) => ({ name: txt(n), teile: [], trenner: "", pille: "", tun: null }));
  const saetze = (b.saetze || []).map((s) => { const w = SCHICHT.exec(txt(s.text)); if (w) return { gruppe: `${w[1]}, ${w[2]}`, name: w[3], teile: [w[5], w[4]], trenner: ", ", pille: "", tun: s.tun || null, ganz: txt(s.text) }; const m = WORT.exec(txt(s.text)) || WERT.exec(txt(s.text)); return m ? { name: m[1], ...stuecke(txt(m[2])), pille: "", tun: s.tun || null, wort: true } : { name: "", teile: [txt(s.text)], trenner: "", pille: "", tun: s.tun || null }; });
  return [...karten, ...namen, ...saetze];
}
/** Wie viele Spalten : zwei oder drei nur, wenn jede Zeile des Blocks gleich viele Stücke hat ; sonst eine, die Stücke mit « · ». */
export function spaltenVon(alle) {   // ein Satz ohne Namen geht über die ganze Breite und zählt nicht mit
  const zeilen = alle.filter((z) => z.name && !z.kurz), n = zeilen.length ? zeilen[0].teile.length : 0;
  return n > 1 && n < 4 && zeilen.every((z) => z.teile.length === n) ? n : 1;
}

/** Lauter Beträge ? Dann stehen sie untereinander, rechts. */
export const nurGeld = (zeilen) => zeilen.length > 1 && zeilen.every((z) => z.name && z.teile.length === 1 && GELD.test(z.teile[0]));
/** « 16.772,65 € Minus » → « Minus 16.772,65 € » : die Zahlen bleiben untereinander. */
export const betrag = (t) => t.replace(/^(.+ €) Minus$/u, "Minus $1");
/** Eine Aufzählung (« Enno … (150 SA), Alba … (100 SI) ») : jeder Name bleibt zusammen. */
export const aufgezaehlt = (t) => { const l = txt(t).split(", "); return l.length > 1 && l.every((x) => x.length < 34) ? l : null; };

/** « Erinnern: Arvid Brachfeld » gehört in die Zeile von Arvid Brachfeld, nicht als langer Knopf unter die Antwort. → { inZeile: Map(name → [{ g, wort }]), unten: [g] } */
export function verteilen(gesten, zeilen) {
  const inZeile = new Map(), unten = [], namen = new Set(zeilen.map((z) => z.name).filter((n) => n && zeilen.filter((z) => z.name === n).length === 1));
  for (const g of gesten) {
    const i = txt(g.text).indexOf(": "), wort = i > 0 ? g.text.slice(0, i) : "", name = i > 0 ? txt(g.text.slice(i + 2)) : "";
    if (wort && namen.has(name)) inZeile.set(name, [...(inZeile.get(name) || []), { g, wort }]); else unten.push(g);
  }
  return { inZeile, unten };
}

const kern = (s) => txt(s).toLocaleLowerCase("de").replace(/[\s.,;:!?„“"']+/gu, " ").trim();
/** Hat Wily etwas angenommen ? Dann der Satz, den er wirklich gelesen hat ; sonst "". */
export function angenommen(eintrag) {
  if (!eintrag || eintrag.briefing || eintrag.denkt) return "";
  const satz = txt(lesartSatz(eintrag)); return satz && !satz.startsWith("⇢") && kern(satz) !== kern(eintrag.text) ? satz : "";
}
/** Die ganze Antwort als Text (Kopieren) : Satz, Zeilen, Hinweise. */
export function alsText(g) {
  const l = []; if (g.kopf) l.push(txt(g.kopf.text));
  for (const b of geordnet(g.bloecke)) { l.push(""); if (titelVon(b)) l.push(`${titelVon(b)}:`); for (const z of zeilenVon(b)) l.push(z.ganz ? `– ${z.ganz}` : `– ${[z.name, z.teile.join(z.trenner), z.pille].filter(Boolean).join(z.wort ? ": " : " · ")}`); }
  if (g.hinweise.length) l.push("", ...g.hinweise.map((s) => txt(s.text))); if (g.rueckfrage) l.push("", txt(g.rueckfrage.text));
  return l.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Endet jede Zeile kurz (eine Uhrzeit, ein Datum, eine Zahl) ? Dann steht die letzte Spalte am rechten Rand, untereinander. */
export function rechtsVon(alle, n) {
  const l = alle.filter((z) => z.name && !z.kurz); return l.length > 1 && l.every((z) => { const t = n > 1 ? z.teile[z.teile.length - 1] : z.teile.join(z.trenner); return !t || (t.length <= 24 && /\d/u.test(t)); });
}
