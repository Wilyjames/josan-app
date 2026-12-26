// Z1, 25.12.2026 — ein Name aus den Daten darf jedes Zeichen tragen (« Neustadt (Nord Saarburg) », « Halle [K+F »). In der Testumgebung antwortete Wily deshalb auf KEINEN Satz mehr :
// « Invalid regular expression … Unmatched ')' » (mundLager1225.js, ein Baustellenname kam ungeschützt in ein Muster).
import { it, expect, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as L from "./_lies1225.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js"; import { orteIm } from "../../modules/assistent/handelnBueroHilfe.js"; import { PROFILE as ALLE_BUERO } from "./_repertoire1225.js"; import { brueche, bruecheLeeren } from "../../modules/assistent/fest1225.js"; import fs from "node:fs"; import path from "node:path";
const K = { ...L.KARTE, "josan:wissen_voll_1213": "an" }, ANHANG = " (Nord Saarburg) [K+F *";
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); L.firmaSetzen(); await L.laden(); }, 60000);
/** Dieselbe Welt, jeder dieser Namen mit Anhang (Werte und Schlüssel). */
export function mitZeichen(x, namen, gesehen = new Map()) {
  if (typeof x === "string") return namen.has(x) ? x + ANHANG : x; if (!x || typeof x !== "object" || x instanceof Date) return x; if (gesehen.has(x)) return gesehen.get(x);
  if (Array.isArray(x)) { const a = []; gesehen.set(x, a); for (const y of x) a.push(mitZeichen(y, namen, gesehen)); return a; }
  if (Object.getPrototypeOf(x) !== Object.prototype) return x; const o = {}; gesehen.set(x, o); for (const [k, v] of Object.entries(x)) o[namen.has(k) ? k + ANHANG : k] = mitZeichen(v, namen, gesehen); return o;
}
const sammeln = (x, l = new Set(), da = new Set()) => { if (!x || typeof x !== "object" || da.has(x)) return l; da.add(x); for (const [k, v] of Object.entries(x)) { if (typeof v === "string" && /^(?:name|bezeichnung|kunde|kundeName|baustelle|ort|standort|artikel|kennzeichen|modell|lager|lieferant)$/u.test(k) && v.length > 2) l.add(v); else sammeln(v, l, da); } return l; };
it("jeder Satz bekommt seine Antwort, auch wenn Baustelle, Kunde, Person, Artikel oder Wagen Klammern und Zeichen tragen", () => {
  const w = L.weltJetzt(), namen = sammeln(w); for (const o of orteIm(w)) namen.add(o); const welt = mitZeichen(w, namen); L.weltSetzen(welt); expect(orteIm(welt).some((o) => o.includes("Saarburg)"))).toBe(true);
  const SAETZE = process.env.EIN ? fs.readFileSync(process.env.EIN, "utf8").split("\n").filter(Boolean) : ["Neue Aufgabe für mich: Lampe holen", "Wer ist morgen krank?", "Kette Probeheim weiterschalten, und Testdorf auch", "Pack ma die Schicht vom Bruno von Dienstach auf Donnerstach, wa.",
    "Reservier 6 Baken für Tunnel", "Schreib Ben, dass er morgen um 6 da sein soll", "Gib Piet Urlaub frei und Cleo auch", "Trag Alba für morgen in Testdorf ein", "Schutzhose Größe M) für Cleo", "Vermerk, dass Ben zu spät am Treffpunkt war"];
  bruecheLeeren(); const kaputt = [], wirft = (f, wo) => { try { f(); } catch (e) { kaputt.push(`${wo} : ${String(e.message).slice(0, 160)} @ ${(String(e.stack).split("\n").find((z) => /src\/(?!__tests__)/.test(z)) || "").trim().replace(/^.*src\//u, "")}`); } };
  for (const drole of process.env.EIN ? ALLE_BUERO : ["chefin", "einsatzleiter", "material"]) for (const q of SAETZE) wirft(() => { L.lies(q, drole); unterwegs(q, { welt, kontext: { drole, person: { name: "Muster Büro" } }, jetzt: L.jetzt, faden: [] }); }, `${drole} « ${q} »`);
  if (process.env.ZEIG) console.log(kaputt.length, [...new Set(kaputt.map((x) => x.split(" : ")[1] + (x.split("@")[1] || "")))].slice(0, 20));
  expect(kaputt.slice(0, 5)).toEqual([]); expect(brueche()).toEqual([]);   // das Netz (fest1225.js) fängt auf, hier darf nichts hineinfallen
}, 1200000);
/** Ein Name (« wer », « ort », « .name », das erste Wort eines Namens) in `new RegExp(…)` geht durch alsMuster (handelnBueroHilfe.js). */
it("kein Name aus den Daten steht ungeschützt in einem Muster", () => {
  const NAME = /\.name\b|\.wer2?\b|\.ort2?\b|\.kunde\b|\.wagen2?\b|\.titles?\b|\.kennzeichen\b|\.split\(|\bvor\(|\bnach\(|\borte?\[|^(?:name|wer|kunde|artikel|titel|baustelle|vorname|nachname)$/u, SCHUTZ = /alsMuster\(|replace\(\/\[|\besc\w*\(|\bfest\(|\bmuster\(|\bwort\(|\brx\(|\bflucht\(|\bteile\(|normalisieren\(|\[\^\\p\{L\}/u;
  const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? (x.name === "__tests__" ? [] : dateien(path.join(d, x.name))) : /\.jsx?$/u.test(x.name) ? [path.join(d, x.name)] : [])), offen = [];
  for (const f of [...dateien("src/modules/assistent"), ...dateien("src/lib/assistent"), ...dateien("src/modules/wilyChat1225"), ...dateien("src/modules/planenSmart")]) for (const [i, z] of fs.readFileSync(f, "utf8").split("\n").entries()) for (const m of z.matchAll(/new RegExp\(`((?:[^`\\]|\\.)*)`/gu)) {
    for (const e of ausdruecke(m[1])) if (NAME.test(e) && !SCHUTZ.test(e) && !/^MON\b/u.test(e) && !(e === "name" && f.endsWith("sueddeutsch1225.js")) /* dort nur noch Buchstaben */) offen.push(`${f}:${i + 1} \${${e}}`); }
  expect(offen).toEqual([]);
});
/** Die `${…}` einer Vorlage, mit ihren inneren Klammern. */
function ausdruecke(t) { const l = []; for (let i = t.indexOf("${"); i >= 0; i = t.indexOf("${", i)) { let n = 1, j = i + 2; while (j < t.length && n) { if (t[j] === "{") n += 1; if (t[j] === "}") n -= 1; j += 1; } l.push(t.slice(i + 2, j - 1)); i = j; } return l; }
