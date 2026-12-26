// Z2, 25.12.2026 — der Weg eines Satzes wie in der App (unterwegs, dann die Karte) und die 20 Weisen je Auftrag (scripts/wily-geld-1225/weisen.txt). Erfundene Namen.
import { nichtLuecke } from "../../modules/assistent/voll1224/nichtWache1225.js"; import { nurFrage } from "../../lib/assistent/wissen/planbar1224.js"; import fs from "node:fs"; import path from "node:path";
export const JETZT = new Date("2026-12-25T10:00:00Z");
const t7 = (x) => Array.from({ length: 7 }, () => x), NAMEN = ["Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Arvid Brachfeld", "Joris Fernbach", "Enno Sandmark"];
const ORTE = ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke", "Beispielhausen Bf"];
export const WELT = { file: {}, wissen: {}, antraege: [], data: { weeks: ["2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"].map((monday, i) => ({ tag: `w${i}`, monday, blocks: ORTE.map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00", kunde: "Kunde Eins", anr: "A-9001" }), pers: [] })) })),
  stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: ["Kunde Eins", "Kunde Zwei"].map((name, i) => ({ id: `k${i}`, name })) } } };
export function weisen(datei = "weisen.txt") {
  const l = []; let kopf = null; for (const z of fs.readFileSync(path.join(process.cwd(), `scripts/wily-geld-1225/${datei}`), "utf8").split("\n")) {
    if (!z.trim() || z.startsWith("#")) continue; if (z.startsWith("==")) { const [id, drole, w] = z.slice(2).split("|").map((x) => x.trim()); kopf = { id, drole, muss: w }; continue; }
    const [satz, eigen] = z.split("||").map((x) => x.trim()); l.push({ ...kopf, satz, fragt: eigen === "?", muss: (eigen || kopf.muss).split(";").map((x) => x.trim()).filter((x) => x && x !== "-" && x !== "?") });
  } return l;
}
export function weg(satz, drole, { unterwegs, bueroBefehl }) {
  const kontext = { drole, person: { name: "Eva Probe" } }, o = { welt: WELT, kontext, jetzt: JETZT }, karte = (s) => { const b = bueroBefehl(s, o); return b ? (b.buero ? b.buero.id : `:${b.titel}`) : null; };
  let s = satz, u = null; for (let i = 0; i < 3; i += 1) { u = unterwegs(s, { ...o, faden: [], ordre: (x) => !!karte(x), karte, kennt: () => false }, i > 0); if (!u || !u.satz) break; s = u.satz; }
  const fragt = u && !u.satz && u.f ? u.f : null; if (!fragt && nurFrage(s)) return { satz: s, f: null, id: "frage" };   // wie AssistentFrage.jsx : ein Satz, der als Frage gilt, bekommt keine Karte
  const b = fragt ? null : bueroBefehl(s, o); if (b && nichtLuecke([satz, s], b, `${b.titel} ${s}`, o)) return { satz: s, f: null, id: "nicht" };   // die Wache vor jeder Karte (kartenWache.js) : was sie anhält, zählt hier nicht als verstanden
  return { satz: s, f: fragt, id: !fragt ? karte(s) : /die Pause auf \d/u.test(JSON.stringify(fragt)) ? "dk_feld" : `antwort:${String(fragt.kopf || fragt.text || "").slice(0, 60)}` };   // die Frage mit Knöpfen, die zur Karte führen, zählt als diese Karte
}
