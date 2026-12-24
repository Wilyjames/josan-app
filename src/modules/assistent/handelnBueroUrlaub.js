// ============================================================
//  JOSAN HANDELN · URLAUB UND KRANKMELDUNG IM BÜRO (A6, 24.12.2026) : clé `josan:zwilling_eins_1223` (appelé par handelnBuero.js seulement).
//  « Genehmige », « Lehne ab », « Storniere », « Trag … ein », « Melde … krank » : Josan zeigt, was man dafür wissen muss, und öffnet den Schirm.
//  Entschieden und geschrieben wird dort, von der Person. Der Grund einer Abwesenheit steht nie auf der Karte.
// ============================================================
import { personenImSatz } from "./handelnEmpfaenger.js"; import { STUFE } from "../../lib/assistent/auftraege.js"; import { anzeigeTag, berlinTag } from "../../lib/dates.js";
import { txt, klein, homonym, maVon, periodeLesen } from "./handelnBueroHilfe.js"; import { schichten, schichtZeile } from "./handelnBueroMehr.js";

const oeffnen = (view, text) => ({ porte: "gehZu", args: { ziel: view, view }, text });
const spanne = (v) => (v.von === v.bis ? anzeigeTag(v.von) : `${anzeigeTag(v.von)} bis ${anzeigeTag(v.bis)}`), tage = (a) => ({ von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10) });
const kurz = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(" · ")} · und ${l.length - n} weitere` : l.join(" · "));
function person(o) { const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); return mehrdeutig.length ? { halt: homonym(mehrdeutig) } : personen.length > 1 ? { halt: "Bitte nur eine Person nennen." } : { person: personen[0] || null }; }
const UNGELESEN = { halt: "Die Anträge sind nicht gelesen." };
/** Wer in diesen Tagen auch fehlt : die Namen, nie der Grund. */
async function auchWeg(roh, name, v) {
  const { antragInKraft } = await import("../zeitbefund/adapter.js"), l = roh.filter((x) => x && !x.deletedAt && antragInKraft(x) && ["urlaub", "krank", "abwesend"].includes(x.typ) && klein(x.name) !== klein(name) && tage(x).von <= v.bis && tage(x).bis >= v.von);
  const n = [...new Set(l.map((x) => txt(x.name)))]; return ["Gleichzeitig abwesend", n.length ? kurz(n) : "niemand"];
}
const urlaubVon = (roh, p) => roh.filter((a) => a && a.typ === "urlaub" && !a.deletedAt && a.von && (!p || klein(a.name) === klein(p.name))).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));

async function entscheidenLesen(o) {
  const p = person(o); if (p.halt) return p; const roh = await o.lesen.antraege(); if (!Array.isArray(roh)) return UNGELESEN;
  const { antragWartetAufEntscheidung } = await import("../antraege/logic.js"), l = urlaubVon(roh, p.person).filter((a) => antragWartetAufEntscheidung(a.status));
  if (!l.length) return { halt: p.person ? `Von ${p.person.name} wartet kein Urlaubsantrag auf eine Entscheidung.` : "Kein Urlaubsantrag wartet auf eine Entscheidung." };
  const a = l[0], v = tage(a);
  return { zeilen: [["Offen", String(l.length)], ["Nächster von", txt(a.name)], ["Zeitraum", spanne(v)], schichtZeile(schichten(o, a.name, v.von, v.bis)), await auchWeg(roh, a.name, v)],
    schritt: oeffnen("urlaubverw", `Die Urlaubsanträge öffnen; ${/^(?:bitte\s+)?lehn/iu.test(o.satz) ? "ablehnen" : "genehmigen"} tust du dort`) };
}
async function stornoLesen(o) {
  const p = person(o); if (p.halt) return p; if (!p.person) return { halt: "Josan braucht die Person. Zum Beispiel: Storniere den Urlaub von Max Muster" };
  const roh = await o.lesen.antraege(); if (!Array.isArray(roh)) return UNGELESEN;
  const { antragInKraft } = await import("../zeitbefund/adapter.js"), heute = berlinTag(o.jetzt), l = urlaubVon(roh, p.person).filter((a) => antragInKraft(a) && tage(a).bis >= heute);
  if (!l.length) return { halt: `Für ${p.person.name} ist ab heute kein genehmigter Urlaub eingetragen.` };
  return { zeilen: [["Person", p.person.name], ["Genehmigter Urlaub", kurz(l.map((a) => spanne(tage(a))))]], schritt: oeffnen("urlaubverw", "Die Urlaubsanträge öffnen; stornieren tust du dort") };
}
const eintragenLesen = (beispiel, mitAnderen) => async (o) => {
  const p = person(o); if (p.halt) return p; const v = periodeLesen(o.satz, o.jetzt), zeilen = [...(p.person ? [["Person", p.person.name]] : []), ...(v ? [["Zeitraum", spanne(v)]] : [])];
  if (!p.person || !v) return { halt: `Josan braucht die Person und den Zeitraum. Zum Beispiel: ${beispiel}`, zeilen };
  const roh = mitAnderen ? await o.lesen.antraege() : null; if (mitAnderen && !Array.isArray(roh)) return { ...UNGELESEN, zeilen };
  return { zeilen: [...zeilen, schichtZeile(schichten(o, p.person.name, v.von, v.bis)), ...(roh ? [await auchWeg(roh, p.person.name, v)] : [])], schritt: oeffnen("abwesenheiten", "Die Abwesenheiten öffnen; eintragen tust du dort") };
};

const BITTE = "^(?:bitte\\s+)?", URLAUB = "\\b.*\\burlaub(?!s?(?:tag|konto|konten|anspruch|art|liste|plan))", re = (verben, rest) => new RegExp(`${BITTE}(?:${verben})${rest}`, "iu");
/** « Lehn die Aufgabe „Urlaub planen“ ab » gehört den Aufgaben. */
const passt = (s) => !/\b(?:aufgabe|abweichung|frist|erinnerung|schulung)/iu.test(s);
const g = (id, titel, ansicht, recht, muster, lesen) => ({ id, titel, stufe: STUFE.ZEIGEN, auftrag: "oeffnen", ansichten: [ansicht], recht, alle: true, passt, re: muster, lesen });
export const URLAUB_GESTEN = Object.freeze([
  g("urlaub_entscheiden", "Urlaub entscheiden", "urlaubverw", ["antraege", "verwaltung"], re("genehmig\\S*|bewillig\\S*|bestätig\\S*|entscheide|lehn\\S*", URLAUB), entscheidenLesen),
  g("urlaub_stornieren", "Urlaub stornieren", "urlaubverw", ["antraege", "verwaltung"], re("stornier\\S*|widerruf\\S*|lösch\\S*|streich\\S*|nimm", URLAUB), stornoLesen),
  g("urlaub_eintragen", "Urlaub eintragen", "abwesenheiten", ["abwesenheit", "antraege"], re("trag\\S*|erfass\\S*|gib|beantrag\\S*|buch\\S*", URLAUB), eintragenLesen("Trag für Max Muster Urlaub ein, vom 04.01. bis 08.01.", true)),
  g("krank_eintragen", "Krankmeldung vorbereiten", "abwesenheiten", ["abwesenheit", "antraege"], re("trag\\S*", "\\b.*\\bkrank(?=\\s.*\\bein\\b)"), eintragenLesen("Trag Max Muster von heute bis Freitag krank ein", false)),
]);
