// Erfundener Betrieb für die Sätze der Ressourcen (Z1, 25.12.2026) ; dieselbe Übungswelt wie in der App.
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { bueroBefehl } from "../../../modules/assistent/handelnBuero.js"; import { unterwegs } from "../../../modules/assistent/unterwegs.js"; import fs from "node:fs";
const KARTE = { "josan:zwilling_eins_1223": "an" }; export const an = () => schalterLeserSetzen(() => KARTE);
export const jetzt = new Date("2026-12-25T10:00:00Z"), N = ["Linus Tannreich", "Cleo Musterfeld", "Dario Beispiel", "Enno Sandmark", "Alba Testmann", "Bruno Probst-Probe", "Joris Fernbach", "Ida Fantasius", "Sverre Morgental", "Falk Demowski", "Arvid Brachfeld", "Elif Übungsberg", "Piet Entwurf", "Nico Versuch", "Gesa Platzhalter"].map((name, i) => ({ id: `m${i}`, name }));
const halter = (v) => (v ? N.find((x) => x.name.startsWith(v)).id : null), T = (t) => ({ titles: Array(7).fill(t), days: Array(7).fill({ schichten: [] }) });
export const F = [["Kastenwagen 1", "XX-UE 100", "Enno"], ["Kastenwagen 2", "XX-UE 101"], ["Kombi 3", "XX-UE 102", "Arvid"], ["Kombi 4", "XX-UE 103", "Joris"], ["Bus 5", "XX-UE 104"], ["Bus 6", "XX-UE 105", "Sverre"], ["Kleinwagen 7", "XX-UE 106", "Ida"], ["Kleinwagen 8", "XX-UE 107"]].map(([n, kennzeichen, p], i) => ({ id: `f${i}`, name: `${n} (Übung)`, kennzeichen, mitarbeiterId: halter(p) }));
const art = (id, name, bestand, mindestbestand) => ({ id, name: `${name} (Übung)`, bestand, mindestbestand, einheit: "Stück" });
export const MATERIAL = { inventar: [art("a1", "Absperrgitter", 30, 10), art("a2", "Warnleuchte", 12, 8), art("a3", "Rottenwarngerät", 3, 2), art("a4", "Handlampe", 1, 6), art("a5", "Absperrbake", 0, 8)], bewegungen: [], rueckgaben: [], miete: [["Bauzaun (Übung)", "Musterstadt Gbf"], ["Lichtmast (Übung)", "Testdorf BÜ"]].map(([bezeichnung, baustelle], i) => ({ id: `mm${i}`, bezeichnung, menge: 1, vermieter: { name: "Erfundener Verleih" }, baustelle, beginn: "2026-12-10", rueckgabeGeplant: "2027-01-04", preisArt: "tag", preis: 2 })) };
export const welt = { wissen: { r_fuhrpark: { fahrzeuge: F }, r_material: MATERIAL }, file: {}, data: { stammdaten: { mitarbeiter: N, kunden: [] }, weeks: [{ tag: "KW52", monday: "2026-12-21T12:00:00Z", blocks: ["Probeheim Strecke", "Musterstadt Gbf", "Testdorf BÜ"].map(T) }] } };
/** Ein getippter Satz bis zu seiner Karte oder Rückfrage, wie im Gespräch (ohne Netz, ohne Schreiben). */
export function sag(q, drole, faden = []) {
  const kontext = { drole, person: { name: "Eva Probe" } }, o = { welt, kontext, jetzt }, ordre = (s) => !!bueroBefehl(s, o); let s = q;
  for (let i = 0; i < 3; i += 1) { const u = unterwegs(s, { ...o, faden: i ? [] : faden, ordre, karte: (x) => ((bueroBefehl(x, o) || {}).buero || {}).id || null, kennt: () => false }, i > 0); if (!u) break; if (u.f) return { satz: s, frage: u.f }; if (!u.satz) break; s = u.satz; }
  const b = bueroBefehl(s, o); return { satz: s, karte: b, titel: b ? b.titel : "", id: b && b.buero ? b.buero.id : null };
}
/** Die Sätze einer Liste : « @erwarteter Titel », darunter die Sätze. */
export const saetze = (name) => { let t = ""; return fs.readFileSync(new URL(`./${name}.txt`, import.meta.url), "utf8").split("\n").flatMap((z) => { if (z.startsWith("@")) { t = z.slice(1); return []; } return z.trim() ? [{ t, s: z }] : []; }); };
export const richtig = (r, t) => { const kopf = r.frage ? (r.frage.saetze || []).map((x) => x && x.text).join(" ") : r.titel; return new RegExp(`^(?:${t})`).test(kopf || ""); };
