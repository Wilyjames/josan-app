// ZWILLING-SMART-1, 25.12.2026 : ein Satz, gelesen wie im Bildschirm (AssistentFrage.jsx#stellen), ohne ihn zu montieren : dieselben Türen, dieselbe Reihenfolge. Gibt die Karte zurück, nichts wird geschrieben. Erfundene Namen.
import { bueroBefehl } from "../../modules/assistent/handelnBuero.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js"; import { alsBefehl } from "../../lib/assistent/hoeflich1224.js";
import { katalogOrdre } from "../../lib/assistent/katalogOrdre1224.js"; import { nurFrage } from "../../lib/assistent/wissen/planbar1224.js"; import { planFrage } from "../../modules/assistent/handelnBuero.js"; import { frageStellen } from "../../lib/assistent/faktenraum.js";
import { auftragAusSatz } from "../../lib/assistent/auftragAusSatz.js"; import { empfaengerBefehl, satzDeutsch } from "../../modules/assistent/handelnEmpfaenger.js"; import { woerterDerWelt } from "../../lib/assistent/faktenraum.js";
const TUEREN = Object.fromEntries("gehZu sende planSchreiben krankMelden materialMelden".split(" ").map((n) => [n, () => true]));
export const NAMEN = ["Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Bruno Probst-Probe", "Arvid Brachfeld", "Joris Fernbach", "Linus Tannreich", "Piet Entwurf", "Enno Sandmark", "Alba Testmann", "Sverre Morgental"];
const t7 = (x) => Array.from({ length: 7 }, () => x); export const JETZT = new Date("2026-12-24T09:00:00Z");
const WAGEN = [["Kastenwagen 1", "XX-UE 100"], ["Kastenwagen 2", "XX-UE 101"], ["Bus 6", "XX-UE 105"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen }));
export const WELT = { wissen: { r_fuhrpark: { fahrzeuge: WAGEN } }, data: { weeks: ["2026-12-21", "2026-12-28"].map((monday, i) => ({ tag: `w${i}`, monday, blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke", "Beispielhausen Bf"].map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00" }), pers: [] })) })), stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] } } };
/** { id, satz, text } : `id` = Nummer der Karte, « kat:… » (Bildschirm), « antwort » (Wily fragt oder sagt etwas), « frage:… » (Wissen), « offen » (nicht verstanden). */
export function lies(roh, drole, { faden = [], welt = WELT, jetzt = JETZT } = {}) {
  const kontext = { drole, person: { name: "Kim Büro" } }, o = { welt, kontext, jetzt }, karte = (s) => ((bueroBefehl(s, o) || {}).buero || {}).id || null, ordre = (s) => !!(katalogOrdre(s) || bueroBefehl(s, o));
  const kennt = (s) => { const y = frageStellen(s, kontext, welt); return !!y.erkannt && !y.refus && !y.praezisierung && ((y.frageStand && y.frageStand.id) || true); };
  let q = roh, kat = null;
  for (let i = 0; i < 4; i++) { const qs = alsBefehl(q) || q; kat = katalogOrdre(qs); if (kat) break; const u = i < 3 ? unterwegs(q, { ...o, faden: i ? [] : faden, ordre, karte, kennt }, i > 0) : null; if (!u) break; if (u.f) return { id: "antwort", satz: q, text: ((u.f.saetze || []).map((x) => x.text).join(" ") + " " + (u.f.frage || "")).trim(), f: u.f }; if (u.oeffne) return { id: "kat:oeffne", satz: q, text: JSON.stringify(u.oeffne) }; if (!u.satz || u.satz === q) break; q = u.satz; }
  const qs = alsBefehl(q) || q, b = nurFrage(qs, drole) && !planFrage(qs, kontext) ? null : bueroBefehl(qs, o) || (kat && !kat.genau ? bueroBefehl(kat.satz, o) : null);
  if (b) return { id: (b.buero && b.buero.id) || `plan:${b.titel}`, satz: qs, text: b.titel, fremd: !!(b.buero && b.buero.fremd) }; if (kat) return { id: `kat:${kat.id}`, satz: qs, text: "" };
  if (/^⇢/u.test(q)) return { id: `frage:${/^⇢(\S+)/u.exec(q)[1]}`, satz: q, text: "" };
  if (!nurFrage(qs, drole)) { const d = satzDeutsch(qs, welt), n = empfaengerBefehl(auftragAusSatz(d, { erkannt: false, tueren: TUEREN, woerter: woerterDerWelt(welt), jetzt: jetzt.toISOString() }), d, { welt, jetzt }); if (n) return { id: `nachricht:${n.gruppe || (n.empfaenger && n.empfaenger.art) || (n.auftrag && n.auftrag.id) || n.titel}`, satz: d, text: n.titel || "" }; }
  const y = frageStellen(q, kontext, welt); return { id: y.erkannt && !y.praezisierung ? `frage:${(y.frageStand && y.frageStand.id) || y.frage}` : "offen", satz: q, text: "" };
}
