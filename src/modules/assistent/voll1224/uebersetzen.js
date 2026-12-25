// JOSAN HANDELN 14 (24.12.2026, kom-a3, ordre du Chef) — « Übersetz das für Max Muster: … », « Schick dem Team in Hanau eine Nachricht in seiner Sprache: … ».
// La traduction passe par `kiUebersetzen` (ki.js) : la fonction et les protections de l'assistant, noms et données remplacés avant l'envoi, remis après. La personne lit
// l'allemand ET la traduction sur la carte, puis « Ja » ; le message part avec les deux textes. Pas de traduction sûre : rien ne part dans cette langue, et la carte le dit.
import { txt, klein, maVon, homonym, nachrichten, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { personenImSatz, teamAmTag } from "../handelnEmpfaenger.js"; import { ortImSatz, orteAm } from "../unterwegs.js"; import { woerterDerWelt } from "../../../lib/assistent/faktenraum.js"; import { berlinTag, anzeigeTag } from "../../../lib/dates.js"; import { antwortBauen } from "./rechnen.js";

export const SPRACHE = Object.freeze({ de: "Deutsch", fr: "Französisch", en: "Englisch", tr: "Türkisch", pl: "Polnisch", ro: "Rumänisch" });
const WORT = [["fr", /\bfranzösisch/iu], ["en", /\benglisch/iu], ["tr", /\btürkisch/iu], ["pl", /\bpolnisch/iu], ["ro", /\brumänisch/iu]];
const GRUND = { aus: "Die Übersetzung ist gerade ausgeschaltet.", zu_lang: "Der Text ist zu lang für die Übersetzung. Bitte höchstens 600 Zeichen.", nicht_da: "Die Übersetzung antwortet gerade nicht. Versuch es gleich noch einmal.", unsicher: "Die Übersetzung war nicht sicher: ein Name oder eine Zahl fehlte. Schreib den Text bitte einfacher." };
const BSP = "Zum Beispiel: Übersetze für Max Muster: Treffpunkt ist um 6 Uhr";
/** Une même phrase ne se traduit qu'une fois : ce que la personne a lu est exactement ce qui part (la relecture au « Ja » comprise). */
const DA = new Map();
async function einmal(text, ziel, woerter, uebersetze) {
  const k = `${ziel}|${text}`; if (!DA.has(k)) { const r = await uebersetze(text, ziel, woerter); if (!r || !r.text) return r || { grund: "nicht_da" }; if (DA.size > 60) DA.clear(); DA.set(k, r); } return DA.get(k);
}
export const uebersetzungVergessen = () => DA.clear();

async function uebersetzenLesen(o) {
  const i = o.satz.search(/:\s/u), kopf = i > 0 ? o.satz.slice(0, i) : o.satz, text = i > 0 ? txt(o.satz.slice(i + 1)) : ""; const gesagt = (WORT.find(([, re]) => re.test(kopf)) || [])[0] || null;
  const alle = maVon(o.welt), P = personenImSatz(kopf, alle); if (P.mehrdeutig.length) return { halt: homonym(P.mehrdeutig) }; let leute = P.personen; const zeilen = [];
  if (!leute.length && /\b(?:team|kolonne|trupp)\b/iu.test(kopf)) {
    const t = new RegExp(`(?:^|\\s)(${TAGWORT})(?=$|[\\s,.])`, "iu").exec(kopf), iso = (t && tagLesen(t[1], o.jetzt)) || berlinTag(o.jetzt), O = ortImSatz(kopf, orteAm(o.welt, iso)); if (!O.ort) return { halt: `Welches Team? Nenn bitte die Baustelle, so wie sie im Plan steht. Zum Beispiel: Schick dem Team in Hanau eine Nachricht in seiner Sprache: Treffpunkt ist um 6 Uhr` };
    leute = teamAmTag(o.welt, O.ort, iso) || []; zeilen.push(["Team", `${O.ort}, ${anzeigeTag(iso)}`]);
  }
  if (!text) return { halt: leute.length ? `Welcher Text? ${BSP.replace("Max Muster", leute[0].name)}` : `Für wen, und welcher Text? ${BSP}`, zeilen: leute.length === 1 ? [["Person", leute[0].name], ["Sprache in der App", SPRACHE[spr(leute[0], alle)] || "nicht eingetragen"]] : [["Person", "nicht genannt"]] };
  const uebersetze = o.lesen.uebersetzen, woerter = woerterDerWelt(o.welt);
  if (!leute.length) {
    if (!gesagt) return { halt: `Für wen, oder in welche Sprache? ${BSP}` }; const r = await einmal(text, gesagt, woerter, uebersetze);
    return r.text ? { antwort: antwortBauen(r.text, { mehr: [`Das ist ${SPRACHE[gesagt]}, automatisch übersetzt. Es ist nichts gesendet`] }) } : { halt: GRUND[r.grund] || GRUND.nicht_da };
  }
  const nach = new Map(); for (const p of leute) { const z = gesagt || spr(p, alle) || "de"; nach.set(z, [...(nach.get(z) || []), p]); }
  const offen = [], bereit = []; zeilen.push(["Text", text]); const ohne = leute.filter((p) => !gesagt && !SPRACHE[spr(p, alle)]).map((p) => p.name); if (ohne.length) offen.push(`Keine Sprache eingetragen, bekommt den deutschen Text: ${ohne.join(", ")}.`);
  for (const [z, l] of nach) {
    if (z === "de") { bereit.push(...l.map((p) => ({ ...p, text }))); continue; } const r = await einmal(text, z, woerter, uebersetze);
    if (!r.text) { if (nach.size === 1) return { halt: GRUND[r.grund] || GRUND.nicht_da, zeilen }; offen.push(`${GRUND[r.grund] || GRUND.nicht_da} Bekommt den deutschen Text: ${l.map((p) => p.name).join(", ")}.`); bereit.push(...l.map((p) => ({ ...p, text }))); continue; }
    zeilen.push([`Auf ${SPRACHE[z]}`, r.text]); bereit.push(...l.map((p) => ({ ...p, text: `${r.text}\n\nDeutsch: ${text}` })));
  }
  if (zeilen.some(([n]) => /^Auf /u.test(n))) offen.push("Automatisch übersetzt. Lies beide Texte, bevor du Ja sagst. Der deutsche Text geht mit."); const N = nachrichten(bereit, { kontext: o.kontext, welt: o.welt, zeilen, mitText: false });
  if (N.halt) return N; return { ...N, zeilen: [...zeilen, [bereit.length === 1 ? "An" : `An (${bereit.length})`, bereit.map((p) => p.name).join(", ")]], offen: [...offen, ...(N.offen || [])] };
}
const spr = (p, alle) => { const m = alle.find((x) => (p.maId ? txt(x.id) === p.maId : klein(x.name) === klein(p.name))) || {}, s = klein(m.sprache).slice(0, 2); return SPRACHE[s] ? s : null; };

export const UEBERSETZEN_GESTEN = Object.freeze([{ id: "uebersetzen", titel: "Nachricht übersetzen", auftrag: "nachricht-senden", ansichten: ["msgs"], lesen: uebersetzenLesen,
  re: /^(?:bitte\s+)?(?:übersetze?(?=[\s,])|das\s.*(?:\b|\B(?=[äöüÄÖÜ]))übersetzen\b|(?:schick|schreib|send|sag)\S*\s[^:]*\b(?:(?:auf|in)\s+(?:französisch|englisch|türkisch|polnisch|rumänisch)|in\s+(?:seiner|ihrer|deren|der\s+eigenen)\s+sprache)(?![\p{L}]))/iu }]);
export const UEBERSETZEN_LESEN = Object.freeze({ uebersetzen: async (text, ziel, woerter) => (await import("../ki.js")).kiUebersetzen(text, ziel, { woerter }) });
