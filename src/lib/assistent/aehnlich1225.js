// ============================================================
//  WILY · WAS EINEM SATZ AM NÄCHSTEN IST (MA-1, 25.12.2026). 59 von 71 verfehlten Sätzen der Prüfung von Z0 (Durchgang 3) hatten dieselbe Ursache : keine Regel kannte
//  diese Wendung. Statt einer Regel je Satz : der Satz wird mit allen Sätzen des Satzbuchs verglichen (satzbuch1225.js), nach Ideen (woerterbuch1224.js), Wortstämmen und
//  Wortteilen ; ein seltenes Wort zählt mehr als ein häufiges. Ohne KI, ohne Netz. PUR : hier wird nichts gelesen und nichts geschrieben.
//  Zuerst gelten immer die genauen Regeln ; das hier kommt nur, wenn keine den Satz kennt. Klar vorn : die Frage. Nicht klar : zwei Vorschläge (« Meinst du … oder … ? »).
// ============================================================
import { SATZBUCH } from "./satzbuch1225.js"; import { ideen } from "./bueroVerstehen1224.js";

const STOP = new Set("der die das den dem des ein eine einen einem einer ist sind war hat haben ich du er sie es wir ihr und oder in im an am auf zu zur zum von vom mit fur bei als auch noch schon mal bitte so da dass sich mir mich uns es denn doch eigentlich uberhaupt".split(" "));
/** Der Tag sagt nicht, wonach gefragt wird : er zählt wenig. */
const ZEIT = /^(?:heute?|gestern|morgen|ubermorgen|vorgestern|woche|monat|jahr|diese[rnsm]?|nachste[rnsm]?|letzte[rnsm]?|kommende[rnsm]?|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|fruh|jetzt|gerade)$/;
const platt = (t) => String(t).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
/** Die Merkmale eines Satzes mit ihrem Gewicht : Ideen, Paare von Ideen, Wortstämme, Wortteile. */
function merkmale(text, woerter) {
  const m = new Map(), da = ideen(text, woerter), I = da && da.da ? [...da.da.keys()].sort() : [], setz = (k, g) => { if ((m.get(k) || 0) < g) m.set(k, g); };
  I.forEach((a, i) => { setz(`I:${a}`, 1); for (const b of I.slice(i + 1)) setz(`P:${a}+${b}`, 0.7); });
  for (const w of platt(text).match(/[a-z0-9]+/g) || []) { if (STOP.has(w)) continue; const t = /^\d+$/.test(w) ? "#" : w; if (ZEIT.test(t)) { setz(`S:${t.slice(0, 6)}`, 0.35); continue; } setz(`S:${t.slice(0, 6)}`, 1); if (t.length > 4) for (let k = 0; k + 4 <= t.length; k++) setz(`C:${t.slice(k, k + 4)}`, 0.4); }
  return m;
}
let BUCH = null;
/** Einmal je Sitzung : das Satzbuch als Verzeichnis Merkmal → Sätze. */
function buch() {
  if (BUCH) return BUCH; const saetze = [], df = new Map(), wo = new Map();
  const W = { personen: ["Dario Beispiel", "Max Muster", "Cleo Musterfeld", "Ida Fantasius", "Arvid Brachfeld", "Linus Tannreich", "Sverre Morgental", "Joris Fernbach", "Piet Entwurf", "Oda Skizze", "Enno Sandmark", "Bruno Probst-Probe", "Elif Muster-Test", "Alba Testmann", "Anna Musterfrau"], baustellen: ["Bahnhof Muster", "Modellingen Hbf", "Probeheim Strecke", "Musterstadt Gbf", "Beispielhausen Bf", "Testdorf BÜ"], kunden: ["Kunde Muster", "Kunde Eins", "Kunde Zwei", "Kunde Drei"], haeuser: ["Pension Probe", "Haus Muster"] };
  for (const z of SATZBUCH.trim().split("\n")) { const i = z.indexOf(": "), id = z.slice(0, i); for (const s of z.slice(i + 2).split(" | ")) { const m = merkmale(s, W); saetze.push({ id, m }); for (const k of m.keys()) df.set(k, (df.get(k) || 0) + 1); } }
  const n = saetze.length, idf = new Map([...df].map(([k, c]) => [k, Math.log((n + 1) / (c + 0.5))]));
  saetze.forEach(({ m }, i) => { let l = 0; for (const [k, g] of m) l += (g * idf.get(k)) ** 2; l = Math.sqrt(l) || 1; for (const [k, g] of m) { if (!wo.has(k)) wo.set(k, []); wo.get(k).push([i, (g * idf.get(k)) / l]); } });
  return (BUCH = { ids: saetze.map((s) => s.id), idf, wo, fremd: Math.log(n + 1) / 2 });
}
/** Der eigene Bereich eines Profils zählt ein wenig mehr : « wo hängt es bei der FWD » sagt der LN-Beauftragte über seine LN. */
const EIGEN = { lnb: "ln", lohn: "lohn", fuhrpark: "fz fuel", kraftstoff: "fuel", material: "mat", qm: "qm dok", verwaltung: "pers", unterkunft: "unt", fahrgemeinschaft: "fg", statistiker: "wi", projektmanager: "pro wi", master: "sys", einsatzleiter: "plan", teamleiter: "plan frei" };
const REIHE = [1, 0.5, 0.4, 0.3, 0.2];
/** Wörter, die weder das Satzbuch noch die Namen des Hauses kennen : « wer ist kran diese Woche ». Dann rät hier niemand, Wily fragt. */
function fremde(text, woerter, B) { const namen = new Set(Object.values(woerter || {}).flatMap((l) => (Array.isArray(l) ? l : [])).flatMap((n) => platt(n).match(/[a-z0-9]+/g) || [])); return (platt(text).match(/[a-z]{4,}/g) || []).filter((w) => !STOP.has(w) && !namen.has(w) && !namen.has(w.replace(/s$/, "")) && !B.idf.has(`S:${w.slice(0, 6)}`)).length; }
const woerterZahl = (text) => (platt(text).match(/[a-z0-9]{4,}|\d+/g) || []).filter((w) => !STOP.has(w)).length;
/** @returns [{ id, punkte }], die nächsten Fragen zuerst. `darf(id)` : das Recht des Profils. */
export function aehnlich(text, woerter = null, drole = null, darf = () => true) {
  const B = buch(), m = merkmale(text, woerter), fremd = fremde(text, woerter, B), kurz = woerterZahl(text) < 2, bekannt = woerterZahl(text) - fremd, summe = new Map(); let l = 0; const G = [];
  for (const [k, g] of m) { const w = B.idf.has(k) ? g * B.idf.get(k) : k[0] === "S" ? g * B.fremd : 0; l += w * w; if (w && B.wo.has(k)) G.push([k, w]); } l = Math.sqrt(l) || 1;
  for (const [k, w] of G) for (const [i, g] of B.wo.get(k)) summe.set(i, (summe.get(i) || 0) + (w * g) / l);
  const je = new Map(); for (const [i, p] of summe) { const id = B.ids[i]; if (!je.has(id)) je.set(id, []); je.get(id).push(p); }
  const eigen = (EIGEN[drole] || "").split(" "), aus = [];
  for (const [id, p] of je) aus.push({ id, fremd, kurz, bekannt, punkte: p.sort((a, b) => b - a).slice(0, 5).reduce((s, x, i) => s + x * REIHE[i], 0) + (eigen.includes(id.split("-")[0]) ? 0.1 : 0) });
  return aus.sort((a, b) => b.punkte - a.punkte).slice(0, 12).filter((x) => darf(x.id));
}
/** Fragen, die dasselbe beantworten : zwischen ihnen gibt es keinen Zweifel. */
const GLEICH = ["plan-f1 frei-f1 plan-f25", "wi-f10 wi-f30 wi-f14", "pers-f15 pers-f30", "pers-f1 pers-f31", "pers-f12 pers-f14", "plan-f10 dok-f20 dok-f3 sys-f2", "pers-f6 pers-f33", "fz-f8 fz-f20 fz-f10", "lohn-f14 lohn-f30", "wi-f31 wi-f35 wi-f8", "qm-f1 qm-f3 qm-f20", "plan-f6 plan-f7", "pro-f3 pro-f20 pro-f21", "pers-f36 pers-f8", "mat-f4 mat-f12", "nb-f2 plan-f45", "koo-f1 koo-f20 koo-f3", "fuel-f20 fuel-f4 fuel-f8 fz-f5"].map((z) => z.split(" "));
const gleich = (a, b) => GLEICH.some((g) => g.includes(a) && g.includes(b));
/** Die eine Frage, wenn sie klar vorn liegt ; sonst null. */
export function aehnlichSicher(liste) {
  const [a] = liste; if (!a || a.kurz) return null; const b = liste.find((x) => x !== a && !gleich(a.id, x.id));
  if (!a.fremd && a.punkte >= 0.85 && b && a.punkte >= 1.6 * b.punkte) return a.id;   // weit vorn, und jedes Wort ist bekannt
  if (a.punkte < (a.fremd > 1 ? 1.3 : a.fremd ? 1.1 : 1)) return null; return !b || a.punkte >= 1.12 * b.punkte ? a.id : null;
}
/** Nicht klar : die zwei nächsten, die nicht dasselbe fragen. Zu weit weg : keine. */
export function zweiNahe(liste) { const aus = []; if (liste[0] && liste[0].fremd && liste[0].bekannt < 2) return aus;   // « hat jemand Durst » : das einzige Sachwort ist fremd
  for (const x of liste) if (x.punkte >= 0.5 && !aus.some((y) => gleich(y, x.id))) { aus.push(x.id); if (aus.length === 2) break; } return aus; }
