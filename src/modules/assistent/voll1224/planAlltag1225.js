// ============================================================
//  JOSAN · LE PLAN, COMME ON LE DIT AU BUREAU (A1, 25.12.2026, liste de Z0 wily-fehler/A-COTE-161 et 282, partie A1) : clé `josan:zwilling_eins_1223`.
//  « Arvid vertritt Elif am Dienstag », « der Kunde will in Testdorf nur noch einen SI », « Modellingen Dienstag ist gestorben » : une phrase
//  que le plan sait déjà lire, avec les noms et le jour du plan. Rien n'est écrit ici : la carte et le « Ja » viennent après, comme toujours.
//  PUR. Chaque règle demande que TOUS les mots de la phrase soient connus : un mot de trop, et la phrase reste comme elle est.
// ============================================================
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { txt, klein, orteIm, kwVon } from "../handelnBueroHilfe.js";
import { tage, funktionen } from "./planWorte.js";
import { leute, orte, teile, schichtenDer, namenDort, planWochen, FUELL } from "./planOrdres.js";

const FREMD = /\b(?:bescheid|nachricht|adresse|unterkunft|zimmer|bett|bus|auto|fahrzeug\p{L}*|urlaub\p{L}*|krank\p{L}+|rechnung\p{L}*|aufgabe\p{L}*|termin\p{L}*|material\p{L}*|lohn\p{L}*|nicht\s+dass)(?!\p{L})/iu;
const KUNDE = "(?:der\\s+)?(?:kunde|auftraggeber|bauherr|ag)", ZAHLWORT = { ein: 1, eine: 1, einen: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6 };
const NIEMAND = new RegExp(`^${KUNDE}\\s+(?:will|braucht|möchte|wünscht)\\s.*\\b(?:niemanden|keinen|keine\\s+leute|keinen\\s+mehr)(?!\\p{L})`, "iu"), NUR_NOCH = new RegExp(`^${KUNDE}\\s+(?:zahlt|bezahlt|will|braucht|möchte)\\s.*\\bnur\\s+(?:noch\\s+)?(ein(?:en|e|er)?|zwei|drei|vier|fünf|\\d{1,2})(?!\\p{L})`, "iu"), WILL = new RegExp(`^${KUNDE}\\s+(?:will|braucht|möchte|verlangt|wünscht|bestellt)\\s`, "iu");
const VERTRITT = /^(.+?)\s+(?:vertritt|ersetzt|übernimmt\s+für)\s+(.+)$/iu, ZUGESAGT = /^(.+?)\s+(?:kommt|arbeitet|macht\s+mit)\s+(.+?),?\s+(?:das\s+)?hat\s+(?:er|sie)\s+(?:(?:mir|uns|gerade|eben|schon|am\s+telefon|telefonisch|per\s+whatsapp)\s+)*(?:gesagt|bestätigt|zugesagt)$/iu;
const NICHT_DABEI = /^(.+?)\s+(?:ist|is|steht)\s+(.+?)\s+nicht\s+(?:mit\s+)?(dabei|da|verfügbar|zur\s+verfügung|einsetzbar)$|^(.+?)\s+(?:ist|is|steht)\s+nicht\s+(dabei|da|verfügbar|zur\s+verfügung|einsetzbar)\s+(.+)$/iu;
const HAB_KEINEN = /^(?:ich\s+)?(?:hab|habe|haben|finde|find)\s+(?:wir\s+|ich\s+)?(?:keinen|keine|niemanden|niemand)\s+(?:ersatz\s+)?für\s+(.+?)(?:,\s*(?:hilf|hilfst|was|such|finde?)\b.*)?$/iu, KEIN_ERSATZ = /^(.+?)[,.]?\s+(?:und\s+)?(?:wir\s+)?(?:brauch\p{L}*\s+(?:da\s+|dafür\s+)?(?:keinen?|kein)\s+ersatz|ohne\s+ersatz|ersatz\s+brauch\p{L}*\s+(?:wir\s+)?(?:nicht|keinen))$/iu;
const WEG = /\b(?:fällt|fehlt|kommt|ist|is|bleibt)(?!\p{L})/iu, WEG_WORT = /^(?:fällt|fehlt|kommt|nicht|ist|is|bleibt|aus|weg|raus|zuhause|daheim|hat|verschlafen|abgesagt|doch|leider)$/iu;
const AUSFALL_SCHICK = /^(.+?)\s+(?:hat\s+(?:verschlafen|abgesagt|sich\s+abgemeldet)|kommt\s+(?:doch\s+)?nicht|fällt\s+aus|ist\s+(?:raus|weg|ausgefallen))(?:\s+(.*?))?[,.]\s*(?:bitte\s+)?(?:dann\s+)?(?:schick|nimm|setz|hol|lass)\S*\s+(?:mal\s+|doch\s+)?(.+)$/iu;
const LIEBER = /^(?:bitte\s+)?(?:nimm|setz|plan|schick)\S*\s+(.+?)\s+(?:als|statt|anstatt|anstelle\s+von)\s+(.+)$/iu, HOER = /^(?:bitte\s+)?hör\S*\s+(?:dich|mal|dich\s+mal)\s+(?:um|rum),?\s+(?:wer|ob\s+(?:jemand|wer))\s+(.+)$/iu;
const GESTORBEN = /^(.+?)\s+(?:ist|is|hat\s+sich)\s+(?:gestorben|geplatzt|abgeblasen|gecancelt|hinfällig|erledigt|vom\s+tisch|gestrichen)$/iu, AB_UND = /^(?:bitte\s+)?(?:sag|blas)\S*\s+(.+?)\s+ab\s+und\s+(?:schick|setz|bring|versetz|pack)\S*\s+(?:die\s+(?:leute|jungs|mannschaft|truppe)|alle|das\s+team)\s+(?:nach|auf|in|zu)\s+(.+)$/iu;
const PLAN_RAUS = /^(?:bitte\s+)?(?:den\s+)?(?:wochen|einsatz|dienst|schicht)?plan\s+(?:für\s+)?(?:(diese|nächste|kommende)\s+woche\s+|(?:der\s+)?kw\s*(\d{1,2})\s+)?(?:bitte\s+)?(?:raus|hinaus|rausschicken|verschicken|senden)(?:\s+an\s+(?:alle|die\s+(?:leute|jungs|mannschaft)))?$/iu, KOPIER = /^(?:bitte\s+)?kopier\S*\s+(?:(?:mir|uns|bitte|mal)\s+)*(?:die|diese)\s+woche\s+(?:(?:rüber|hinüber|komplett|einfach)\s+)*(?:auf|in)\s+(?:die\s+)?nächste(?:\s+woche)?$/iu;
const KRANK_RAUS = /^(.+?)\s+(?:ist|is)\s+krank,?\s+(?:und\s+)?(?:bitte\s+)?(?:nimm|hol|streich|plan)\S*\s+(?:ihn|sie|den|die|en|se)\s+(?:bitte\s+)?(?:raus|heraus|weg|aus)\s+(?:bis\s+)(.+)$/iu, wochentag = (jetzt) => new Date(`${berlinTag(jetzt)}T12:00:00Z`).getUTCDay() || 7;
const GESEHEN = /^(?:haben|hat)\s+(?:schon\s+)?(?:alle|jeder)\s+(?:schon\s+)?den\s+(?:wochen|einsatz|dienst|schicht)?plan\s+(?:(?:für|von)\s+(?:die\s+|der\s+)?)?(?:(diese|dieser|nächste|nächster|kommende)\s+woche\s+)?(?:schon\s+)?(?:gesehen|gelesen|geöffnet|aufgemacht|angeschaut)(?:,?\s+(?:und\s+|oder\s+)?wer\s+(?:hat\s+(?:ihn|es|das|den)\s+(?:noch\s+)?nicht\s+(?:gesehen|gelesen|geöffnet|aufgemacht|angeschaut)|(?:noch\s+)?nicht))?$/iu;
const WER_WAR = /^wer\s+(?:war|hat)\s+(?:alles\s+)?(?:(?:die\s+)?(?:letzte|vergangene|vorige)\s+woche\s+(?:alles\s+)?(?:in|auf|bei)\s+(.+?)|(?:in|auf|bei)\s+(.+?)\s+(?:die\s+)?(?:letzte|vergangene|vorige)\s+woche)(?:\s+(?:gearbeitet|dabei|im\s+einsatz|eingesetzt))?(?:,\s*(?:ich\s+)?(?:brauch\p{L}*|will|möchte)?\s*(?:nur\s+)?die\s+namen?)?$/iu;
const AUFSCHREIBEN = /^(?:bitte\s+)?(?:(?:schreib|notier|trag|halt|vermerk)\S*)(?:\s+(?:das|es|mal|bitte|dir))*(?:\s+(?:auf|fest|ein|rein))?\s*[,:]?\s+(?:in|auf|bei)\s+(.+?)\s+(?:(heute|gestern|vorgestern)\s+)?(?:ist|sind|hat|haben|wurden?)\s+(?:(heute|gestern|vorgestern)\s+)?(?:ein\p{L}{0,2}\s+)?(.+)$/iu, GESCHEHEN = /(?:^|\s)(?:um|ab|herunter|runter|hin|ein)?(?:gefallen|gekippt|gestürzt|gerutscht|gebrochen|gerissen|gebrannt)(?!\p{L})|(?:^|\s)(?:beschädigt|gestohlen|geklaut|zusammengestoßen)(?!\p{L})/iu, KEINER = /(?:^|\s)(?:niemand|keiner|keine?)\s+(?:(?:ist|wurde|war)\s+)?verletz\p{L}*/iu;
/** « Schreib auf, in Musterstadt ist ein Absperrgitter umgefallen, niemand verletzt » : ein Vorfall. Wer verletzt ist, geht zum Unfall ; wer einen Namen nennt, bleibt beim alten Weg (der Genannte würde sonst um eine Stellungnahme gebeten). */
function vorfallSatz(s, welt, jetzt) {
  const m = AUFSCHREIBEN.exec(s); if (!m || !GESCHEHEN.test(m[4]) || /abgebrochen/iu.test(m[4]) || (/verletz/iu.test(m[4]) && !KEINER.test(m[4]))) return null; const l = leute(s, welt), O = orte(m[1], welt); if (l.personen.length || l.mehrdeutig.length || O.length !== 1 || !teile(m[1]).every((w) => FUELL.test(w) || teile(O[0]).includes(w))) return null;
  const wann = klein(m[2] || m[3]), n = wann === "gestern" ? 1 : wann === "vorgestern" ? 2 : 0; return `Erfasse einen Vorfall in ${O[0]}: ${m[4][0].toUpperCase()}${m[4].slice(1)}${n ? `, am ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), -n))}` : ""}`;
}
const STUNDEN = /^wie\s*viele?\s+stunden\s+(?:hat|hot)\s.*\b(?:die|diese|in\s+dieser)\s+woche(?!\p{L})/iu, STUNDEN_WORT = /^(?:wie|viele?|wieviele?|stunden|hat|die|diese|dieser|woche|schon|bisher|gearbeitet|gemacht|auf|dem|buckel|kreuz|zusammen)$/iu;
const RAUS_DAFUER = /^(.+?)\s+(?:raus|weg|frei|runter|krank),?\s+(?:und\s+)?dafür\s+(.+)$/iu, MITFAHRT = /^fahrgemeinschaft[,:]?\s+(?:der\s+|die\s+|den\s+)?(.+?)\s+nimmt\s+.*\bmit$/iu;
const GENUG = /^(?:hab|habe|haben)\s+(?:ich|wir)\s.*\bgenug\s+(?:leute|personal|mann)(?:\s+oder\s+(?:nicht|net|nich))?$|^(?:reichen|reicht)\s.*\b(?:leute|personal)(?:\s+oder\s+nicht)?$/iu, DOPPELT = /^(?:hab|habe|haben)\s+(?:ich|wir)\s.*\b(?:wen|jemand\p{L}*|leute)\s+doppelt(?:\s+(?:drin|geplant|eingeplant|verplant))?$|^(?:ist|sind)\s.*\b(?:jemand|wer|einer|leute)\s+doppelt\s+(?:drin|dran|geplant|eingeplant|verplant)(?:\s.*)?$/iu;
const SCHIEBT = /^(?:bitte\s+)?(?:die\s+)?(?:(?:nacht|früh|spät|tag)?schicht\s+)?(?:in\s+|von\s+)?(.+?)\s+vo[nm]\s+(\S+)\s+auf\s+(?:den\s+)?(\S+)\s+(?:ver)?(?:schieben|legen)$/iu, TAGNAME = /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)$/iu;

/** « Modellinge » : im Dialekt fällt das n weg. Nur, wenn so eine Baustelle im Plan steht. */
const ortVoll = (s, welt) => { const da = new Set(orteIm(welt).map((x) => teile(x)[0]).filter((x) => x && x.length > 6)); return s.replace(/\p{L}{6,}e(?!\p{L})/gu, (w) => (!da.has(klein(w)) && da.has(`${klein(w)}n`) ? `${w}n` : w)); };
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return berlinTagPlus(iso, -((d.getUTCDay() + 6) % 7)); };
const und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`);
/** → la phrase que le plan lit, ou null. */
export function planAlltag(q, { welt, jetzt = new Date() } = {}) {
  const s = ortVoll(txt(q).replace(/[\s.!?]+$/u, "").replace(/\s+/gu, " "), welt); if (!s || s.length > 160) return null; const vf = vorfallSatz(s, welt, jetzt); if (vf) return vf; if (/:\s*\S/u.test(s) || FREMD.test(s)) return null; const weeks = planWochen({ welt }); if (!weeks) return null;
  const L = leute(s, welt); if (L.mehrdeutig.length) return null; const P = L.personen, O = orte(s, welt), T = tage(s, jetzt), tag = T && T.iso.length === 1 ? T.iso[0] : null, am = tag ? `am ${anzeigeTag(tag)}` : "";
  const da = new Set([...P.flatMap((p) => teile(p.name)), ...O.flatMap(teile)]), nur = (text, re) => teile(text).every((w) => da.has(w) || FUELL.test(w) || (re && re.test(w))), eins = (text) => { const l = leute(text || "", welt).personen; return l.length === 1 ? l[0] : null; }, dort = (p) => !!tag && schichtenDer(weeks, p, tag).length > 0;
  let m;
  if (DOPPELT.test(s) && !P.length && nur(s, /^(?:hab|habe|haben|ich|wir|wen|jemand\p{L}*|wer|einer|leute|doppelt|drin|dran|geplant|eingeplant|verplant|ist|sind)$/iu)) return `Wer hat ${/\bnächste\s+woche\b/iu.test(s) ? "nächste Woche" : /\bdiese\s+woche\b/iu.test(s) ? "diese Woche" : am} zwei Schichten am selben Tag?`.replace(/\s+/gu, " ");
  if (!P.length && !O.length && (m = PLAN_RAUS.exec(s))) { const w = m[1] ? klein(m[1]) : m[2] ? "" : wochentag(jetzt) >= 4 ? "nächste" : "diese"; return `Schick den Plan für ${m[2] ? `KW ${m[2]}` : `${w} Woche`} an alle`; }   // ab Donnerstag ist die nächste Woche gemeint ; die Karte nennt sie
  if (!P.length && !O.length && KOPIER.test(s)) { const w = weeks.find((x) => { const d = txt(x && x.monday).slice(0, 10), h = berlinTag(jetzt), mo = x && x.monday ? berlinTag(new Date(x.monday)) : d; return mo && h >= mo && h <= berlinTagPlus(mo, 6); }); if (w) return `Kopiere die Woche ${kwVon(w)} auf die nächste`; }
  if (P.length === 1 && !O.length && (m = KRANK_RAUS.exec(s)) && nur(m[1])) { const bis = tage(m[2], jetzt), h = berlinTag(jetzt), e = bis && bis.iso.length === 1 ? bis.iso[0] : null; if (e && nur(m[2])) return `Melde ${P[0].name} krank bis ${anzeigeTag(e)}. Dann Nimm ${P[0].name} ${e > h ? `vom ${anzeigeTag(h)} bis ${anzeigeTag(e)}` : `am ${anzeigeTag(h)}`} aus dem Plan`; }
  if (!P.length && !O.length && (m = GESEHEN.exec(s))) return `Wer hat den Plan für ${(m[1] ? !/^diese/iu.test(m[1]) : wochentag(jetzt) >= 4) ? "nächste" : "diese"} Woche noch nicht gesehen oder bestätigt?`;   // geöffnet wird nirgends gemessen : die Antwort (plan-f4) sagt das dazu
  if (!P.length && O.length === 1 && (m = WER_WAR.exec(s)) && nur(m[1] || m[2])) return `Wer hat letzte Woche in ${O[0]} gearbeitet?`;
  if (P.length === 1 && !O.length && STUNDEN.test(s) && nur(s, STUNDEN_WORT)) return `Wie viele Stunden hat ${P[0].name} diese Woche gearbeitet?`;
  if (P.length === 2 && !O.length && T && T.iso.length > 1 && T.iso.length < 5 && (m = RAUS_DAFUER.exec(s)) && nur(m[1]) && nur(m[2])) { const [weg] = leute(m[1], welt).personen, [neu] = leute(m[2], welt).personen; if (weg && neu && T.iso.every((i) => schichtenDer(weeks, weg, i).length)) return T.iso.map((i) => `Ersetze ${weg.name} am ${anzeigeTag(i)} durch ${neu.name}`).join(". Dann "); }
  if (P.length > 1 && T && T.iso.length && (m = MITFAHRT.exec(s))) { const f = eins(m[1]), i = T.iso[0], l = f ? schichtenDer(weeks, f, i) : [], ziel = O.length === 1 ? O[0] : l.length === 1 ? l[0].ort : null, mit = P.filter((p) => f && p.name !== f.name); if (f && ziel && nur(s, /^(?:fahrgemeinschaft|nimmt|mit)$/iu)) return `Leg eine Fahrt am ${anzeigeTag(i)} nach ${ziel} an, Fahrer ${f.name}, Mitfahrer ${und(mit.map((p) => p.name))}`; }
  if (!tag) return null;
  if (O.length === 1 && !P.length) {
    if (GENUG.test(s) && nur(s, /^(?:hab|habe|haben|ich|wir|genug|leute|personal|mann|oder|nicht|net|nich|reicht|reichen)$/iu)) return `Welche Posten sind ${am} in ${O[0]} offen?`;
    if (NIEMAND.test(s) && nur(s, /^(?:kunde|auftraggeber|bauherr|ag|will|braucht|möchte|wünscht|niemanden|keinen|keine|leute|mehr)$/iu)) return `Sag die Schicht in ${O[0]} ${am} ab, der Kunde braucht niemanden`;
    const F = funktionen(s), fn = F.length === 1 ? F[0] : null, wer = fn ? fn.funktion.replace(/^\d+\s+/u, "") : "", kundeWort = /^(?:kunde|auftraggeber|bauherr|ag|zahlt|bezahlt|will|braucht|möchte|verlangt|wünscht|bestellt|nur|leute|mann|person(?:en)?|ein\p{L}{0,2}|zwei|drei|vier|fünf|sechs|sipos?|si|sakras?|sa|sas|büp|helfer|sicherungsposten|sicherungsaufsicht|zusätzlich|extra|mehr)$/iu;
    if ((m = NUR_NOCH.exec(s)) && F.length < 2 && nur(s, kundeWort)) return `In ${O[0]} reicht ${am} ${ZAHLWORT[klein(m[1])] || m[1]} ${wer || "Person"}`;
    if (WILL.test(s) && fn && !/\b(?:nur|weniger|kein\p{L}*)\b/iu.test(s) && nur(s, kundeWort)) return `In ${O[0]} brauchen wir ${am} noch ${fn.anzahl} ${wer}`;
    if ((m = GESTORBEN.exec(s)) && nur(m[1])) return `Sag die Schicht in ${O[0]} ${am} ab`;
  }
  if (!P.length && (m = AB_UND.exec(s))) { const a = orte(m[1], welt), b = orte(m[2], welt), n = a.length === 1 ? namenDort(weeks, a[0], tag) : [], rein = (text, l) => teile(text).every((w) => FUELL.test(w) || teile(l[0]).includes(w)); if (a.length === 1 && b.length === 1 && a[0] !== b[0] && n.length && rein(m[1], a) && rein(m[2], b)) return `Versetze ${und(n)} ${am} nach ${b[0]}. Dann Sag die Schicht in ${a[0]} ${am} ab`; }
  if ((m = HOER.exec(s)) && !P.length && nur(m[1], /^(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|arbeiten|würde|könnte|kann|will|möchte|mag|zeit|lust|hat|hätte|einspringen|frei|ist)$/iu)) return `Frag alle, wer ${am} arbeiten kann`;
  if (P.length === 1 && !O.length) {
    const p = P[0]; if ((m = NICHT_DABEI.exec(s)) && nur(m[1] || m[4]) && nur(m[2] || m[6])) return !/verf|einsetz/iu.test(m[3] || m[5]) && dort(p) ? `Nimm ${p.name} ${am} aus dem Plan` : `${p.name} kann ${am} nicht`;
    if ((m = ZUGESAGT.exec(s)) && nur(m[1]) && nur(m[2])) return `Trag die Zusage von ${p.name} ${am} ein`;
    if ((m = HAB_KEINEN.exec(s)) && nur(m[1])) return `Such einen Ersatz für ${p.name} ${am}`;
    if ((m = KEIN_ERSATZ.exec(s)) && WEG.test(m[1]) && nur(m[1], WEG_WORT)) return `Nimm ${p.name} ${am} aus dem Plan`;
  }
  if (P.length === 2) {
    const tausch = (weg, neu) => (weg && neu && weg.name !== neu.name && dort(weg) ? `Ersetze ${weg.name} ${am} durch ${neu.name}` : null);
    if (!O.length && (m = VERTRITT.exec(s)) && nur(m[1]) && nur(m[2])) { const r = tausch(eins(m[2]), eins(m[1])); if (r) return r; }
    if (!O.length && (m = AUSFALL_SCHICK.exec(s)) && nur(m[1]) && nur(m[3], /^(?:rein|hin|los|dafür|stattdessen|mal|doch)$/iu)) { const r = tausch(eins(m[1]), eins(m[3])); if (r) return r; }
    if ((m = LIEBER.exec(s)) && O.length < 2 && nur(m[1], /^lieber$/iu) && nur(m[2])) { const r = tausch(eins(m[2]), eins(m[1])); if (r) return r; }
  }
  return null;
}
/** « Die Schicht in Modellingen vom Dienstag auf Freitag schieben » : le vendredi APRÈS ce mardi-là, pas celui d'avant. */
export function planSchiebt(q, { welt, jetzt = new Date() } = {}) {
  const s = txt(q).replace(/[\s.!?]+$/u, ""), m = SCHIEBT.exec(s); if (!m || !TAGNAME.test(m[2]) || !TAGNAME.test(m[3]) || leute(s, welt).personen.length) return null; const O = orte(m[1], welt), a = tage(m[2], jetzt), b = tage(m[3], jetzt); if (O.length !== 1 || !a || !b || a.iso.length !== 1 || b.iso.length !== 1 || !teile(m[1]).every((w) => FUELL.test(w) || teile(O[0]).includes(w))) return null;
  const von = a.iso[0], auf = montag(b.iso[0]) < montag(von) ? berlinTagPlus(b.iso[0], 7) : b.iso[0]; return von === auf ? null : `Verschieb ${O[0]} vom ${anzeigeTag(von)} auf den ${anzeigeTag(auf)}`;
}
