// ============================================================
//  JOSAN: WAS DER TEAMLEITER VON DER BAUSTELLE SAGT (MA-1, 24.12.2026). Clé `josan:zwilling_eins_1223` ; unterwegs.js l'appelle en dernier.
//  Trente phrases posées au téléphone : « Wir sind fertig um vier », « Ich brauche noch zwei Leute morgen », « Die Schienenzange fehlt »,
//  « Wir brauchen Diesel », « Wann fangen wir morgen an? » n'avaient pas de réponse, ou une autre.
//
//  RIEN N'EST ÉCRIT ICI : une réponse courte et UNE question ; la tâche ou la nouvelle passe par la carte de Josan et attend le « Ja ».
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { berlinTag, dayDate, isoDay, anzeigeTag } from "../../lib/dates.js";
import { ANDERER_KRANK_SATZ, anAlle } from "../../lib/assistent/kolonneSatz1224.js";
import { txt, darf, maVon } from "./handelnBueroHilfe.js"; import { istBuero } from "../../lib/einsatzbereich.js";
import { MA_WORTE } from "./unterwegsMa.js";

const { FERTIG, NICHT_FERTIG, LEUTE, TANKEN, DING_FEHLT, URLAUB, WUNSCH_URLAUB } = MA_WORTE;
const FRAGE = /\?\s*$|^(?:wer|wen|wem|wie|wieviel\S*|was|wann|wo|wohin|warum|welche\S*|gibt|hat|haben|ist|sind|kann|können|darf|soll|muss|müssen|reicht)\b/iu;
const WIR_WANN = /^(?:wann|um\s+wie\s*viel\s+uhr)\b.*\b(?:wir|ihr|es)\b.*\b(?:an|anfangen|beginnen|starten|los|losgeht|da\s+sein|arbeiten)\s*\??$/iu, WIR_WO = /^wo(?:hin)?\s+(?:müssen|sollen|fahren|gehen|arbeiten|sind)\s+wir\b(?:\s+(?:heute|morgen|übermorgen|am\s+\S+))*(?:\s+(?:hin|eingesetzt|eingeteilt|arbeiten|eingeplant))*\s*\??$/iu;
const LANG = /\b(?:woche|monat|jahr|kw)\b/iu;
const EINSPRINGEN = /^wer\s+(?:kann|könnte)\b(?!.*\b(?:für|ihn|ihm)\b).*\beinspringen\b/iu;
const ZEITEN_FUER = /^(?:bitte\s+)?(?:trag\S*|schreib\S*|erfass\S*|notier\S*)\b.*\b(?:für\s+(?:alle|uns|jeden|die\s+(?:kolonne|leute|jungs|mannschaft|kollegen)|das\s+team)|allen|uns)\b.*\b(?:stunden?|zeit(?:en)?|std)\b/iu;
const GERAET = /\b((?:\p{L}*(?:zangen?|funkgeräte?|funk|warnbaken?|baken?|signalhorn|signalhörner|hörner|westen?|lampen?|leuchten?|helme?|leitern?|schlüssel(?:satz)?|aggregate?|generator(?:en)?|kabel|batterien?|akkus?|megafone?|absperrungen?|schilder|schild|tafeln?|handschuhe|werkzeuge?|geräte?|fahnen?|flaggen?|kellen?|erdungsstangen?|stangen?|messgeräte?|bohrmaschinen?|kisten?|koffer))|material)\b/iu;
const BELEG = /\b(?:beleg\S*|quittung\S*|bon|karten?|tankkarten?|anfragen?|kosten|preis\S*|rechnung\S*)\b/iu;
const ZAHL = /\b(\d{1,2}|ein(?:en)?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+(?:weitere\S*\s+)?(leute|mann|kollegen?|helfer|sipos?|sicherungsposten|person(?:en)?)\b/iu;

/** @param h les outils d'unterwegs.js : { F, tagIm, tagWort, orteAm, ortImSatz, wahl, nachricht } */
export function unterwegsBaustelle(q, z, h) {
  const { welt, kontext, jetzt } = z, { F } = h, heute = berlinTag(jetzt), { iso } = h.tagIm(q, jetzt), t = h.tagWort(iso, heute), rolle = txt(kontext && kontext.drole);
  const auftrag = (an, was, bis = heute) => `Weise ${an} eine Aufgabe zu: ${was}, bis ${anzeigeTag(bis)}`;
  const teamWahl = (kopf, frage, satz, mehr = []) => {
    const orte = h.orteAm(welt, iso), O = h.ortImSatz(q, orte), l = O.ort ? [O.ort] : O.mehrere || orte; if (!l.length) return { f: F(kopf, { mehr: [...mehr, `Im Wochenplan steht ${t} kein Team, oder er ist nicht gelesen.`] }) };
    return { f: F(kopf, { mehr, frage, chips: l.slice(0, 6).map((o) => ({ text: l.length === 1 ? `Ja, ${o}` : o, frage: satz(o) })) }) };
  };

  const krank = /\bals\s+(?:ab|an)wesend\s+ein\b/iu.test(q) ? null : ANDERER_KRANK_SATZ.exec(q);   // MA-3 25.12 : « Trag Alba am 23.12.2026 als abwesend ein: krank » ist die Anwesenheit an jenem Tag
  if (krank && /\b(?:bis|ab|seit|von\s+\S+\s+bis)\b/iu.test(q)) return null;   // ein Zeitraum : die Karte « Krankmeldung » nimmt beide Tage (A6, 24.12.), hier ginge das Ende verloren
  if (krank) { const wer = txt(krank[1]).replace(/^(?:den|die|der|herrn?|frau)\s+/iu, "").replace(new RegExp(`\\s*(?:ab\\s+|für\\s+)?(?:\\b|\\B(?=[äöüÄÖÜ]))(?:heute|morgen|übermorgen)\\b`, "giu"), "").replace(/\s*\b(?:am|für)\s+(?:den\s+)?\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/giu, "").trim();
    return h.kennt(wer, welt) ? { satz: `${wer} ist ${iso === heute ? "heute" : `am ${anzeigeTag(iso)}`} krank` } : { f: F(`Den Namen „${wer}“ finde ich nicht.`, { frage: "Wer ist krank? Sag bitte Vor- und Nachnamen.", weiter: `Krank ist ${iso === heute ? "heute" : `am ${anzeigeTag(iso)}`} ` }) }; }
  if (anAlle(q)) return teamWahl("Verstanden, eine Nachricht an ein Team.", "Welches Team meinst du?", (o) => h.anTeam(q, o, iso));

  if (WIR_WANN.test(q) && !LANG.test(q) && !/\b(?:projekt|kunde\p{L}*|auftrag)\b|\B(?=ü)übung\s+(?:eins|zwei|drei|vier|\d)/iu.test(q) || WIR_WO.test(q)) return { f: beginn(welt, iso, t, F, h) };
  if (EINSPRINGEN.test(q)) return darf(["plan"], kontext) ? { satz: `Für welche Posten kann ${iso === heute ? "heute" : `am ${anzeigeTag(iso)}`} jemand einspringen` } : { f: frei(welt, iso, t, F, h) };   // S1 24.12 (COORD2) : wer den Plan sieht, bekommt die offenen Posten des Tages und je Posten, wer mit der Funktion frei ist (plan-f32)
  if (ZEITEN_FUER.test(q)) return teamWahl("Die Stunden trägt jeder selbst in seiner App ein.", "Welches Team soll ich daran erinnern?", (o) => `Schick dem Team von ${o} am ${anzeigeTag(iso)} eine Nachricht: Bitte tragt eure Stunden in der App ein.`);
  if (FRAGE.test(q)) return null;
  if (/\bwir\b|^(?:feierabend|fertig|schluss|sind|schicht)\b/iu.test(q) && FERTIG.test(q) && !NICHT_FERTIG.test(q) && !/\bfertig\s+mit\b|\bmit\b.*\bfertig\b/iu.test(q)) return teamWahl("Verstanden, ihr seid fertig.", "Welches Team soll ich an den Feierabend erinnern?", (o) => `Schick dem Team von ${o} am ${anzeigeTag(iso)} eine Nachricht: Bitte meldet in der App euren Feierabend.`, ["Feierabend meldet jeder selbst in seiner App."]);
  if (LEUTE.test(q) && /^(?:fehl(?:t|en)|brauch(?:e|en))\s+(?:mir|uns|ich|wir)\s/iu.test(q) && !ZAHL.test(q) && kontext && kontext.drole) return { satz: `Wo fehlen uns Leute ${iso === heute ? "heute" : `am ${anzeigeTag(iso)}`}?` };   // Z0 25.12 : « fehlen mir am 4.1. noch leute » fragt
  if (LEUTE.test(q) && !/\b(?:urlaub\S*|antrag|krankmeldung)\b/iu.test(q) && /\b(?:ich|wir|mir|uns)\b|^(?:es\s+fehl\S*|brauch\S*|zu\s+wenig)/iu.test(q)) {
    const n = ZAHL.exec(q), was = n ? `${n[1]} ${n[2]}`.replace(/^ein(?:en)?\b/iu, "ein") : "Leute", kopf = `Verstanden, ${t} ${n && !/^(?:1|ein)\b/iu.test(was) || !n ? "fehlen" : "fehlt"} ${was}.`;
    if (darf(["plan"], kontext)) return { f: F(kopf, { frage: "Soll ich zeigen, wer frei ist?", chips: [{ text: "Ja, zeigen", frage: `Wer hat ${iso === heute ? "heute" : `am ${anzeigeTag(iso)}`} frei?` }] }) };
    return teamWahl(kopf, "Für welche Baustelle soll ich die Einsatzleitung fragen?", (o) => auftrag("der Einsatzleitung", `Für ${o} am ${anzeigeTag(iso)} ${/\bfehlt\b/u.test(kopf) ? "fehlt" : "fehlen"} noch ${was}. Bitte einteilen`));
  }
  if (TANKEN.test(q) && !BELEG.test(q) && /\b(?:brauch\S*|muss|müssen|leer|kein\S*)\b/iu.test(q) && rolle !== "kraftstoff") return { f: F("Geld zum Tanken beantragt der Fahrer in seiner App, im Bereich Tank.", { frage: "Soll ich der Kraftstoff-Abteilung Bescheid geben?", chips: [{ text: "Ja, Bescheid geben", frage: auftrag("der Kraftstoffabteilung", "Wir brauchen Kraftstoff, bitte bei mir melden") }] }) };
  const g = !/^(?:fehlt|fehlen)\s.*(?:\sf(?:ü|ue)r\s|\?)/iu.test(q) && !/^(?:bitte\s+)?(?:leg|erfass|verläng|verlänger|setz|änder|trag|zieh|lehn|schließ|öffne|eröffn|weis|storn)\p{L}*\s[^:]+:\s/iu.test(q) && DING_FEHLT.test(q) && !/\bfehlt\s+(?:heute|morgen)\s+auf\b/iu.test(q) ? GERAET.exec(q) : null;
  if (g && rolle !== "material" && !/\bbefund/iu.test(q)) { const kaputt = /\b(?:kaputt|defekt|leer)\b/iu.test(q), ding = g[1][0].toUpperCase() + g[1].slice(1); return { f: F(`Verstanden: ${ding} ${kaputt ? "geht nicht mehr" : "fehlt"}.`, { frage: "Soll ich der Materialwirtschaft Bescheid geben?", chips: [{ text: "Ja, Bescheid geben", frage: auftrag("der Materialwirtschaft", `${ding} ${kaputt ? "ist kaputt" : "fehlt"}, bitte Ersatz bereitstellen`) }] }) }; }
  if ((URLAUB.test(q) || WUNSCH_URLAUB.test(q)) && !/\bbrauch\S*\s+(?:die|den|das|eine)\b/iu.test(q)) return { satz: "Melde Urlaub" };   // l'ordre que Josan prépare : il ouvre le formulaire, envoyé là-bas seulement
  return null;
}

/** Qui n'a ni Schicht ni absence ce jour-là. La raison d'une absence ne se dit pas ; ce qui n'est pas lu se dit. */
function frei(welt, iso, t, F, h) {
  const alle = maVon(welt).filter((m) => m && txt(m.name) && m.aktiv !== false && !m.archiviert && !m.ausgetreten && !m.deletedAt && !istBuero(m)), stand = alle.map((m) => ({ name: txt(m.name), ...h.tagVon({ name: txt(m.name), maId: txt(m.id) }, iso) }));
  if (!alle.length || stand.some((x) => x.schichten === null)) return F(`Der Wochenplan ${t} ist nicht gelesen.`);
  const l = stand.filter((x) => !x.schichten.length && !x.weg).map((x) => x.name).sort((a, b) => a.localeCompare(b, "de")), T = t[0].toUpperCase() + t.slice(1), gesten = h.zumPlan(null);
  if (!l.length) return F(`${T} ist niemand frei.`, { gesten, tag: iso });
  return F(`${T} ${l.length === 1 ? "ist 1 Person" : `sind ${l.length} Personen`} ohne Schicht.`, { mehr: [`${l.slice(0, 12).join(", ")}${l.length > 12 ? ` und ${l.length - 12} weitere` : ""}.`], grenze: `Ruhezeit und Nachweise sind hier nicht geprüft.${stand.some((x) => x.weg === undefined) ? " Die Abwesenheiten sind gerade nicht gelesen." : ""}`, gesten, tag: iso });
}

/** Quand et où les équipes commencent ce jour-là, d'après le Wochenplan. */
function beginn(welt, iso, t, F, h) {
  const w = ((welt && welt.data && welt.data.weeks) || []).find((x) => x && Array.from({ length: 7 }, (_, i) => isoDay(dayDate(x.monday, i))).includes(iso)); if (!w) return F(`Der Wochenplan ${t} ist nicht gelesen.`);
  const gesten = h.zumPlan(w.tag), orte = new Map();
  for (const e of weekEinsaetze(w)) { if (!e || !txt(e.name) || isoDay(dayDate(w.monday, e.tag)) !== iso) continue; const k = `${txt(e.von)}|${txt(e.baustelle)}`; orte.set(k, (orte.get(k) || new Set()).add(txt(e.maId) || txt(e.name))); }
  const l = [...orte].map(([k, s]) => { const [von, ort] = k.split("|"); return { von, ort, n: s.size }; }).sort((a, b) => (a.von || "99").localeCompare(b.von || "99") || a.ort.localeCompare(b.ort, "de")); const T = t[0].toUpperCase() + t.slice(1);
  if (!l.length) return F(`${T} steht keine Schicht im Wochenplan.`, { gesten });
  const zeiten = [...new Set(l.map((x) => x.von))], zeile = (x) => `${x.ort}: ${x.von ? `${x.von} Uhr` : "Uhrzeit nicht eingetragen"}, ${x.n === 1 ? "1 Person" : `${x.n} Personen`}.`;
  return F(zeiten.length === 1 && zeiten[0] ? `${T} beginnt die Arbeit um ${zeiten[0]} Uhr.` : zeiten.filter(Boolean).length ? `${T} beginnt die Arbeit je nach Baustelle.` : `${T} ist keine Uhrzeit eingetragen.`, { mehr: l.map(zeile), gesten, tag: iso });
}
