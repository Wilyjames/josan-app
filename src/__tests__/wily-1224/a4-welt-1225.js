// Die Übungswelt der Sätze von A4 (a4-saetze-1225.tsv). Alles erfunden.
import fs from "node:fs";
const NAMEN = ["Sverre Morgental", "Joris Fernbach", "Bruno Probst-Probe", "Dario Beispiel", "Alba Testmann", "Arvid Brachfeld", "Cleo Musterfeld", "Linus Tannreich", "Lasse Attrappe", "Gesa Platzhalter", "Kira Vorlage", "Enno Sandmark", "Hanno Scheinbar", "Piet Entwurf", "Nico Versuch", "Max Muster", "Oda Leerstein", "Ida Übungsfeld", "Elif Fantasius", "Mila Erfunden"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name })), t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const ORTE = ["Testdorf BÜ", "Musterstadt Gbf", "Probeheim Strecke", "Modellingen Hbf", "Übungstal Tunnel", "Beispielhausen Bf", "Hanau"], U = ["Haus Übungsblick", "Haus Muster", "Pension Probe", "Wohnung Modell"].map((name, i) => ({ id: `u${i}`, name }));
const PJ = [["P-9001", "Projekt Übung Eins"], ["P-9002", "Projekt Übung Zwei"], ["P-9003", "Projekt Übung Drei"]].map(([nummer, name], i) => ({ id: `p${i}`, nummer, name, titel: name }));
export const welt = { wissen: { r_unterkuenfte: U, r_projekte: PJ }, file: { unterkuenfte: U }, unterkuenfte: U, projekte: PJ, data: { projekte: PJ, stammdaten: { mitarbeiter: MA, kunden: ["Kunde Eins", "Kunde Zwei", "Kunde Drei"] }, weeks: ["2026-12-21", "2026-12-28", "2027-01-04"].map((monday) => ({ tag: monday, monday, blocks: ORTE.map((o) => ({ titles: t7(() => o), days: t7(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) })), unterkuenfte: U } }, JETZT = new Date("2026-12-25T09:00:00Z");
/** Der ganze Weg eines Satzes wie im Schirm : lesen, umschreiben (bis dreimal), Karte. */
export function karteVon(satz, drole, { bueroBefehl, unterwegs }) {
  const kontext = { drole, person: { name: "Eva Probe" } }, B = (s) => bueroBefehl(s, { welt, kontext, jetzt: JETZT }); let s = satz;
  for (let i = 0; i < 3; i += 1) { const u = unterwegs(s, { welt, kontext, faden: [], ordre: (x) => !!B(x), karte: (x) => { const b = B(x); return b && b.buero ? b.buero.id : null; }, kennt: () => false, jetzt: JETZT }, i > 0); if (!u) break; { const g = /^⇢g:([\w-]+)\s/u.exec(u.satz || ""); if (g) return g[1]; } if (!u.satz || u.satz.startsWith("⇢")) return "Antwort"; s = u.satz; }
  const b = B(s); return b && b.buero ? b.buero.id : "nichts";
}
/** Derselbe Weg, aber der gelesene Satz : was auf der Karte steht. */
export function satzVon(satz, drole, { bueroBefehl, unterwegs }) { const gelesen = []; karteVon(satz, drole, { bueroBefehl, unterwegs: (...a) => { const u = unterwegs(...a); if (u && u.satz) gelesen.push(u.satz); return u; } }); return gelesen.at(-1) || satz; }
export const saetze = (bereich) => { const l = new Map(); for (const z of fs.readFileSync(new URL("./a4-saetze-1225.tsv", import.meta.url), "utf8").split("\n")) { const [c, r, q] = z.split("\t"); if (!q || c.startsWith("#") || !bereich.test(c)) continue; if (!l.has(c)) l.set(c, []); l.get(c).push([r, q]); } return [...l]; };
