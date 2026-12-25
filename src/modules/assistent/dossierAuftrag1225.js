// S2, 25.12.2026 (DOSSIER-SMART-1225.md : « S2 + S5 : Wily parle du dossier ouvert ») — DIE KURZEN AUFTRÄGE ZUM OFFENEN DOSSIER, ohne KI. Die Fragen dazu liest dossierGespraech1225.js (S5).
//  « nimm B », « die zweite Lösung » : der Weg, den der Schirm unter B zeigt · « nur Samstag », « ohne Montag », « nur Enno », « alles wieder » : die Wahl im Dossier, die auch Smart und die Stadt sehen ·
//  « mach das », « regel das » : der erste Weg · « zeig mir vorher » : was danach anders ist · « zurück » : dorthin, wo das Dossier geöffnet wurde.
//  Geschrieben wird hier nichts : Wily zeigt genau diesen Knopf und fragt « Soll ich? » ; erst das « Ja » drückt ihn. In Probe und Vorschau gibt es keinen Knopf.
import { anzeigeTag } from "../../lib/dates.js"; import { knopfVon, loesungenFuer } from "../../lib/zwilling/loesen/register.js"; import { dingeRein } from "../../lib/zwilling/loesen/vertrag.js"; import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { dossierGewaehlt, dossierRein, dossierWahl } from "../../lib/zwilling/dossier1225.js"; import { dossierMerken } from "../../lib/zwilling/dossierSpeicher1225.js"; import { txt, klein, tagLesen, TAGWORT } from "./handelnBueroHilfe.js"; import { dossierInHand, gemerkt } from "./dossierGespraech1225.js";
const L = (x) => (Array.isArray(x) ? x : []), nackt = (q) => txt(q).replace(/[\s.!]+$/u, "").replace(/^(?:ok(?:ay)?|gut|also|bitte|dann|ja)[\s,]+(?=\S)/iu, "").replace(/\s+bitte$/iu, "").replace(/\s+/gu, " ");
const F = (kopf, { mehr = [], frage = "", chips = [], ...rest } = {}) => ({ sprache: "de", art: "antwort", kurz: true, saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).map((text) => ({ text })), ...(frage ? [{ text: frage }] : [])], gesten: [], ...(chips.length ? { vorschlaege: chips } : {}), ...rest });
const NRW = { a: 0, b: 1, c: 2, eins: 0, zwei: 1, drei: 2, 1: 0, 2: 1, 3: 2, erste: 0, zweite: 1, dritte: 2 }, WAHL = "(?:lösung|variante|möglichkeit|weg|vorschlag|plan)";
const WEG = [new RegExp(`^(?:(?:nimm|nehme?n?|mach|ich\\s+nehme?|wir\\s+nehmen|lieber|dann|mit)\\s+)+(?:(?:die|den|das)\\s+)?(?:${WAHL}\\s+)?(?:nummer\\s+)?(a|b|c|eins|zwei|drei|[123])$`, "iu"), new RegExp(`^${WAHL}\\s+(?:nummer\\s+)?(a|b|c|eins|zwei|drei|[123])$`, "iu"), new RegExp(`^(?:(?:nimm|mach|ich\\s+nehme?|lieber|dann)\\s+)*(?:die|den|das)\\s+(erste|zweite|dritte)n?\\s+${WAHL}$`, "iu")];
const MACH = /^(?:(?:mach|erledige?|regel|regle|löse?)\s+(?:das|es|den\s+fall|das\s+dossier)(?:\s+(?:jetzt|gleich|so|mal))*|los(?:\s+geht'?s)?|(?:setz|führ)\s+(?:das|es)\s+(?:um|aus))$/iu, VORHER = /^(?:zeig(?:e)?\s+(?:mir\s+)?(?:das\s+)?(?:vorher|erst(?:\s+mal)?|zuerst)(?:\s*,?\s*was\s+(?:passiert|du\s+machst))?|was\s+(?:ändert|passiert)\s+(?:sich\s+)?(?:da|dadurch|dabei))$/iu, ZURUECK = /^(?:(?:geh|bring\s+mich|wieder)\s+)?zurück(?:\s+(?:zum|ins?|in\s+den)\s+(?:dossier|smart|zwilling|fall))?$/iu, ALLE = /^(?:(?:nimm|doch|wieder)\s+)*(?:alle|alles)(?:\s+(?:wieder|zusammen|auf\s+einmal|dazu|tage))*$/iu;
const NUR = /^(?:(?:mach|nimm|aber|doch|bitte)\s+)*(nur|bloß|ohne|außer|nicht)\s+(?:(?:am|an|für|den|die|das|der|beim?)\s+)*(.+)$/iu;
/** Die Wege, wie der Schirm sie zeigt (Register) ; ohne Register die, die im Dossier stehen. */
function wege(d, dinge, wer) { let l = []; try { l = loesungenFuer(d.art, dinge, wer).map(knopfVon); } catch { /* das Dossier selbst */ } return l.length ? l : d.loesungen; }
const wort = (x) => [x.name, x.tag ? anzeigeTag(x.tag) : "", x.von && x.bis ? `${x.von}–${x.bis}` : "", x.funktion, L(x.namen).slice(0, 3).join(", ")].filter((y, i, l) => y && l.indexOf(y) === i).join(" · ");
/** Dieser Weg steht vorn, mit seinem Knopf ; braucht er noch eine Angabe, sagt Wily das und drückt nichts. */
function zeigen(d, k, kopf, mehr = []) {
  const dinge = dingeRein(dossierGewaehlt(d)); if (d.modus !== "jetzt") return F(kopf, { mehr: [...mehr, k ? k.wirkung : "", "Das ist eine Probe, hier wird nichts geändert."], dossier: d });
  const frei = k && !k.eingabe && !k.bestaetigen; return F(kopf, { mehr: [...mehr, k ? k.wirkung : ""], frage: !k ? "" : frei ? "Soll ich?" : "Dafür brauche ich noch eine Angabe. Tipp bitte auf den Knopf.", dossier: d, ...(dinge.length ? { loesen: { ursache: d.art, dinge, haupt: frei ? { id: k.id, knopf: k.knopf, wirkung: k.wirkung } : null } } : {}) });
}
/** Welche Dinge meint das Wort : ein Tag, ein Name, « der erste » ; `null` : keins davon, dann gehört der Satz nicht hierher. */
function gemeint(d, w, jetzt) {
  const tag = new RegExp(`^(?:${TAGWORT})$`, "iu").test(w) ? tagLesen(w, jetzt) : null; if (tag) { const l = d.dinge.filter((x) => x.tag === tag); return { l, sagt: `am ${anzeigeTag(tag)}` }; }
  const nr = /^(?:die|den|das)?\s*(erste|zweite|dritte|letzte)[nrs]?$/iu.exec(w); if (nr) { const i = /letzte/iu.test(nr[1]) ? d.dinge.length - 1 : NRW[klein(nr[1])]; return d.dinge[i] ? { l: [d.dinge[i]], sagt: "" } : { l: [], sagt: "dafür" }; }
  const k = klein(w); if (k.length < 3 || k.split(" ").length > 3) return null; const l = d.dinge.filter((x) => [x.name, x.funktion, ...L(x.namen)].some((n) => klein(n).split(/[^\p{L}\p{N}]+/u).includes(k) || klein(n) === k)); return l.length ? { l, sagt: "" } : null;
}
/** → null | { f } | { oeffne }. `dossier` : undefined : das offene aus Smart oder der Stadt. */
export function dossierAuftrag(q, { faden = [], jetzt = new Date(), dossier = undefined, wer = undefined } = {}) {
  const k = nackt(q); if (!k || k.length > 60 || /\?$/u.test(k)) return null; const letzt = L(faden).at(-1); if (letzt && ((letzt.befehl && letzt.stand === "offen") || (letzt.f && letzt.f.weiter))) return null;
  const weg = WEG.map((re) => re.exec(k)).find(Boolean), nur = NUR.exec(k), art = weg ? "weg" : MACH.test(k) ? "mach" : VORHER.test(k) ? "vorher" : ZURUECK.test(k) ? "zurueck" : ALLE.test(k) ? "alle" : nur ? "nur" : ""; if (!art) return null;
  const ich = wer === undefined ? werJetzt() : wer, d = dossierInHand(faden, dossier === undefined ? gemerkt(jetzt, ich) : dossier); if (!d) return null; const merke = (n) => { try { if (dossier === undefined) dossierMerken(n, ich); } catch { /* die Wahl gilt dann nur im Gespräch */ } return n; };
  if (art === "zurueck") return d.zurueck ? { oeffne: { view: d.zurueck.view, ...(d.zurueck.reiter ? { reiter: d.zurueck.reiter } : {}) } } : null;
  if (art === "alle" || art === "nur") {
    const g = art === "alle" ? { l: d.dinge } : gemeint(d, nur[2], jetzt); if (!g) return null; if (!g.l.length) return { f: F(`${g.sagt ? `${g.sagt[0].toUpperCase()}${g.sagt.slice(1)}` : "Dazu"} ist in diesem Dossier nichts offen.`, { mehr: d.dinge.slice(0, 4).map((x) => `${wort(x)}.`), dossier: d }) };
    const ids = g.l.map((x) => x.id), ohne = art === "nur" && !/^(?:nur|bloß)$/iu.test(nur[1]), n = dossierWahl(d, art === "alle" ? { alle: true } : ohne ? { ding: Object.fromEntries(ids.map((i) => [i, false])) } : { nur: ids }), da = dossierGewaehlt(n); if (!da.length) return { f: F("Dann bliebe nichts übrig. Ich lasse alles, wie es war.", { dossier: d }) };
    merke(n); return { f: zeigen(n, wege(n, dingeRein(da), ich)[0], da.length === d.dinge.length ? `Alle ${da.length} Sachen.` : da.length === 1 ? `Nur das: ${wort(da[0]) || n.titel}.` : `${da.length} von ${d.dinge.length} Sachen.`, da.length > 1 && da.length < d.dinge.length ? da.slice(0, 5).map((x) => `${wort(x)}.`) : []) };
  }
  const da = dossierGewaehlt(d), alle = da.length ? da : d.dinge, l = wege(d, dingeRein(alle), ich); if (!l.length) return { f: F("Für dieses Dossier gibt es noch keinen fertigen Weg.", { mehr: [d.titel ? `${d.titel}.` : ""], dossier: d }) };
  if (art !== "weg") { const i = letzt && letzt.f && letzt.f.loesen && letzt.f.loesen.haupt ? l.find((x) => x.id === letzt.f.loesen.haupt.id) : null, x = i || l[0]; return { f: zeigen(d, x, art === "vorher" ? "Noch ist nichts geändert." : `${x.knopf}.`, art === "vorher" ? [`${x.knopf}:`] : []) }; }
  const i = NRW[klein(weg[1])]; if (!l[i]) return { f: F(l.length === 1 ? "Hier gibt es nur einen Weg." : `Hier gibt es nur ${l.length} Wege.`, { mehr: l.slice(0, 3).map((x, j) => `${"ABC"[j]}: ${x.knopf}.`), dossier: d }) };
  const n = merke(dossierRein({ ...d, variante: "ABC"[i] })); return { f: zeigen(n, l[i], `${"ABC"[i]}: ${l[i].knopf}.`) };
}
