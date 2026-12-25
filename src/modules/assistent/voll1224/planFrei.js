// S2, 24.12.2026 (COORD d'après le Chef, examen de Z0) — DER PLAN, WIE MAN IHN SAGT. « pack den bruno montag auf testdorf », « Setze Enno am Donnerstag von sieben bis fünfzehn Uhr als Sakra ein », « nimm Sverre Montag raus »,
// « elif 3 Nächte Modellingen Mo bis Mi » : la phrase devient celle que le plan sait lire (nom entier, date écrite, Baustelle, fonction). La porte, ses contrôles et le « Ja » restent les siens ; ici rien n'est écrit, rien n'est deviné.
import { txt, klein, datumZahlen, tagLesen, maVon, orteImSatz, orteIm } from "../handelnBueroHilfe.js"; import { genannte } from "./kartenWache.js"; import { alsFunktion } from "./funktionsWorte.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { effektiveZelle } from "../../../lib/schichtKern.js"; import { schicht } from "./planWorte.js"; import { spurDer } from "../../../lib/assistent/planOrdre1224.js";

const ZAHL = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn", "zwanzig", "einundzwanzig", "zweiundzwanzig", "dreiundzwanzig", "vierundzwanzig"];
const ZW = ZAHL.slice().sort((a, b) => b.length - a.length).join("|"), STUNDE = `(?:halb\\s+)?(?:${ZW}|ein|\\d{1,2}(?:[:.][0-5]\\d)?)`;
const stunde = (w) => { const h = /^halb\s+/iu.test(w), r = klein(w).replace(/^halb\s+/u, ""), i = r === "ein" ? 1 : ZAHL.indexOf(r), n = i >= 0 ? i : null; if (n != null) return h ? `${String((n + 23) % 24).padStart(2, "0")}:30` : `${String(n % 24).padStart(2, "0")}:00`; const m = /^(\d{1,2})(?:[:.](\d{2}))?$/u.exec(r); return m && +m[1] <= 24 ? (h ? `${String(m[1] - 1).padStart(2, "0")}:30` : `${m[1].padStart(2, "0")}:${m[2] || "00"}`) : null; };
/** « von sieben bis fünfzehn Uhr », « 22 bis 6 », « ab halb sieben bis drei » → { von, bis } ; une date n'est pas une heure. */
export function uhrzeitIm(satz) {
  const s = datumZahlen(satz).replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " # "), m = new RegExp(`(?:^|\\s)(?:von\\s+|ab\\s+)?(${STUNDE})\\s*(?:uhr\\s*)?(?:bis|-|–)\\s*(${STUNDE})(?:\\s*uhr)?(?=$|[\\s,.!])`, "iu").exec(s); if (!m) return null; const von = stunde(m[1]), bis = stunde(m[2]); return von && bis ? { von, bis } : null;
}
/** « als Sakra », « als SA … statt als SI » : la fonction voulue, pas celle d'avant. */
export const funktionIm = (satz) => (alsFunktion(satz) || {}).funktion || null;

const TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], KURZ = { mo: 0, di: 1, mi: 2, do: 3, fr: 4, sa: 5, so: 6 };
const voll = (s) => s.replace(/(^|[\s,])(mo|di|mi|do|fr|sa|so)(\s*(?:bis|-|–|und|,|\+)\s*)(mo|di|mi|do|fr|sa|so)(?=$|[\s,.!])/giu, (_, v, a, m, b) => `${v}${TAGE[KURZ[klein(a)]]}${m}${TAGE[KURZ[klein(b)]]}`).replace(/\b(am|ab|für)\s+(mo|di|mi|do|fr)(?=$|[\s,.!])/giu, (_, v, a) => `${v} ${TAGE[KURZ[klein(a)]]}`).replace(/\bheut\b/giu, "heute");
const TAG = "(?:heute|übermorgen|morgen|(?:nächsten?\\s+|kommenden?\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)|silvester|neujahr|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?)";
const lies = (w, jetzt) => { const j = berlinTag(jetzt).slice(0, 4), k = klein(w); return k === "silvester" ? `${j}-12-31` : k === "neujahr" ? `${Number(j) + 1}-01-01` : tagLesen(k.replace("sonnabend", "samstag"), jetzt); };
/** Les jours dits : un, « Montag und Dienstag », « Montag bis Mittwoch » (sept au plus). */
export function tageIm(satz, jetzt) {
  const s = voll(datumZahlen(satz)), p = new RegExp(`(?:^|[\\s,])(${TAG})\\s*(?:bis(?:\\s+zum)?|-|–)\\s*(${TAG})(?=$|[\\s,.!?])`, "iu").exec(s); if (p) { const a = lies(p[1], jetzt); let b = lies(p[2], jetzt); if (a && b && b < a && !/\d/u.test(p[2])) b = berlinTagPlus(b, 7); if (!a || !b || b < a) return []; const l = []; for (let d = a; d <= b && l.length < 8; d = berlinTagPlus(d, 1)) l.push(d); return l; }
  return [...new Set([...s.matchAll(new RegExp(`(?:^|[\\s,])(${TAG})(?:nacht|abend|früh|mittag|s)?(?=$|[\\s,.!?])`, "giu"))].map((m) => lies(m[1], jetzt)).filter(Boolean))];
}
const de = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

const NICHTS = /\?\s*$|^(?:wer|wen|wem|wie|wo|wann|warum|was|welche\S*|ist|sind|hat|kann|darf|gibt|zeig\S*|sag\S*|schreib\S*|schick\S*|frag\S*|informier\S*|erinner\S*|such\S*|find\S*|tausch\S*|kopier\S*|fordere?|prüf\S*|bereite|genehmig\S*|lehn\S*)\b|:\s/iu;
const FREMD = /(?:\b|\B(?=[äöüÄÖÜ]))(?:fahr\p{L}*|\p{L}*auto|bus|kombi|\p{L}*wagen|unterkunft|haus|zimmer|bett|pension|hotel|wohnung|aufgabe|urlaub|krank\p{L}*|abwesen\p{L}*|schulung|unterweisung|termin|audit|\p{L}*unterlage\p{L}*|akte|nachweis\p{L}*|schein|stunden|überstunden|std|stundensatz|vorschuss|lohn|zulage|pause|notiz|bescheid|nachricht|gruppe|team|projekt\p{L}*|bedarf|material|gerät|lampe\p{L}*|\p{L}*warngerät|tauschen|recht\p{L}*|konto|zugang|tank\p{L}*|beleg\p{L}*|mangel|maßnahme\p{L}*|kontrolle|foto|scan|leistungsnachweis\p{L}*|ln)\b/iu;
/** « Trag für Cleo Erste Hilfe ein, gültig bis … », « Trag Schlechtwetter für Bruno ein » : ein Eintrag, keine Schicht (S2 25.12). */
const PAPIER = /\bgültig\b|\berste\s+hilfe\b|schein(?!\p{L})|\bausweis|\bschlechtwetter|\bkurzarbeit|\bzugesagt|\bzusage/iu;
const REIN = /\b(?:setz\S*|pack\S*|steck\S*|teil\S*|plan\S*|tu|stell\S*|trag\S*|nimm|schieb\S*|mach\S*|hau\S*|einplanen|einsetzen|einteilen|rein|eintragen|soll|geht|kommt|arbeitet|macht)\b|\b(?:nacht|nächte|früh|spät)(?:schicht\S*)?\b/iu;
const RAUS = /^(?!.*\b(?:zugriff|zugang|rechte?|berechtigung)\b)(?:bitte\s+)?(?:nimm|hol|streich|entfern\S*|tu|schmeiß|mach|trag|plan\S*|setz\S*)\b.*(?:\b(?:raus|heraus|runter|weg|frei)\b|\baus\s+(?:dem|der)\s+(?:\p{L}*plan|\p{L}*schicht)\b|\baus)[\s.!]*(?:$|[,.]|\bhat\b|\bder\b|\bdie\b|(?:\b|\B(?=[äöüÄÖÜ]))(?:am|heute|morgen|übermorgen)\b)|\b(?:raus|runter|weg)\s*nehmen\b|\b(?:nicht\s+einplanen|ausplanen|frei\s+machen|frei\s+geben)\b/iu, NACHSATZ = /[,.;]\s*(?:der|die|er|sie|weil|denn|hat|ist|is)\b.*$|\s+(?:hat|weil|denn)\s+(?:genug|schon|heute|frei|sich)\b.*$/iu;
const FAELLT_AUS = /\b(?:kommt|kann|schafft|darf|will)\b.*\b(?:nicht|nich|net|ned)\b|\bfällt\b.*\baus\b|\bfehlt\b|\babgesagt\b/iu, ERSATZ = /\bsuch|\bfind|\bersatz\b|\bbrauch|\b(?:jemand|wen|wem)\s+ander/iu;
/** Wer in der Zelle wirklich steht : „abgerechnet als“ zuerst, sonst „gemeldet als“ (Wortlaut 436) — wer ersetzt wurde, steht nicht mehr da. */
const steht = (z, name) => klein(effektiveZelle(z).name) === klein(name);
const WO = /\b(?:in|nach|auf|zu[rm]?|bei|an)\b/iu;

/** Où quelqu'un travaille ce jour-là : { ort, funktion, uhrzeit } ; `uhrzeitDort` : les heures des Schichten d'une Baustelle. */
const amTag = (welt, iso) => ((welt && welt.data && welt.data.weeks) || []).flatMap((w) => { const mo = w && w.monday ? berlinTag(new Date(w.monday)) : null, t = mo ? [0, 1, 2, 3, 4, 5, 6].find((i) => berlinTagPlus(mo, i) === iso) : undefined; return t === undefined ? [] : (w.blocks || []).map((b) => ({ ort: txt((b.titles || [])[t]), uhrzeit: txt(((b.days || [])[t] || {}).uhrzeit), pers: (b.pers || []).map((z) => (z && z.perDay ? z.perDay[t] : null)).filter(Boolean) })).filter((x) => x.ort); });
export const uhrzeitDort = (welt, iso, ort) => amTag(welt, iso).filter((x) => klein(x.ort) === klein(ort)).map((x) => uhrzeitIm(x.uhrzeit.replace(/[–—]/gu, "-"))).filter(Boolean);
/** Steht die Person an dem Tag schon woanders, ist ein Wechsel gemeint ; hat die Baustelle an dem Tag keine Schicht, kommt die zuerst. */
function schonDort(name, tag, ort, f, u, welt) {
  const l = amTag(welt, tag); if (!l.length) return null; const da = l.find((x) => x.pers.some((z) => steht(z, name))), ziel = l.some((x) => klein(x.ort) === klein(ort));
  if (ziel) return !da ? null : klein(da.ort) === klein(ort) ? { frage: `${name} steht am ${de(tag)} schon in ${ort} im Plan. Es ist nichts zu tun.` } : { satz: `Verschieb ${name} am ${de(tag)} nach ${ort}` };
  const alle = ((welt.data || {}).weeks || []).flatMap((w) => (w && w.blocks) || []), dort = alle.flatMap((b) => (b.titles || []).map((x, i) => (klein(x) === klein(ort) ? uhrzeitIm(txt(((b.days || [])[i] || {}).uhrzeit).replace(/[–—]/gu, "-")) : null))).filter(Boolean)[0], h = u || dort, z = alle.flatMap((b) => b.pers || []).flatMap((p) => (p && p.perDay) || []).find((c) => c && steht(c, name) && txt(c.funktion)), k = f || (z ? txt(z.funktion).replace(/^\d+\s*/u, "") : "");
  return { frage: `In ${ort} ist am ${de(tag)} noch keine Schicht.${h && k ? " Soll ich sie zuerst planen? Danach setze ich " + name + " ein." : " Sag mir zuerst, von wann bis wann dort gearbeitet wird und mit wem, zum Beispiel: Plane " + ort + " am " + de(tag) + " von 7 bis 15 Uhr mit einer SA"}`, wahl: h && k ? [["Schicht planen", `Plane ${ort} am ${de(tag)} von ${h.von} bis ${h.bis} Uhr mit ${/^(?:SA|SAS)$/u.test(k) ? "einer" : "einem"} ${k}`]] : null };
}
const zeileDer = (x, name) => x.pers.find((z) => steht(z, name));
/** « nimm Enno Montag raus und pack Bruno dafür rein », « Bruno statt Enno », « statt Enno den Bruno », « bei Enno … Bruno statt ihm » : wer hinter « statt » genannt ist, geht ; steht dort ein Fürwort, ist es der zuerst Genannte. */
function stattdessen(s, namen, welt, jetzt) {
  if (!/\b(?:raus|weg|runter)\b.*\b(?:rein|dafür|stattdessen|hin|ein)\b|\bersetz\S*\b.*\bdurch\b|\b(?:an)?statt(?:dessen)?\b/iu.test(s)) return null; const tag = tageIm(s, jetzt); if (tag.length !== 1) return null;
  const ord = namen.map((n) => [n, s.toLowerCase().search(new RegExp(`(?:^|[^\\p{L}])${klein(n).split(" ")[0]}`, "u"))]).sort((x, y) => x[1] - y[1]).map((x) => x[0]), nach = (/\b(?:an)?statt\s+(?:de[rnms]\s+)?(\p{L}+)/iu.exec(s) || [])[1], weg = (nach && ord.find((n) => klein(n).split(/[\s-]+/u).includes(klein(nach).replace(/s$/u, "")) || klein(n).split(/[\s-]+/u).includes(klein(nach)))) || ord[0], neu = ord.find((n) => n !== weg), O = orteImSatz(s, welt), da = amTag(welt, tag[0]).map((x) => ({ ...x, z: zeileDer(x, weg) })).find((x) => x.z);
  if (O.length === 1 && /\bstatt\b/iu.test(s) && (!da || klein(da.ort) !== klein(O[0]))) return { frage: `${weg} steht am ${de(tag[0])} ${da ? `in ${da.ort}, nicht in ${O[0]}` : "nicht im Plan"}. Soll ${neu} trotzdem nach ${O[0]}?`, wahl: [[`${neu} nach ${O[0]}`, `Setz ${neu} am ${de(tag[0])} nach ${O[0]}`]] };
  if (da && !amTag(welt, tag[0]).some((x) => zeileDer(x, neu))) return { satz: `Ersetze ${weg} am ${de(tag[0])} durch ${neu}` };   // A1 : ein Auftrag, ein Ja
  if (!da) return { frage: `${weg} steht am ${de(tag[0])} nicht im Plan. Es gibt nichts zu tauschen.` }; 
  const woNeu = amTag(welt, tag[0]).find((x) => zeileDer(x, neu)), dort = klein(woNeu.ort) === klein(da.ort) ? "auch dort" : `schon in ${woNeu.ort}`;   // zwei Wege, jeder ein Auftrag mit einem Ja
  return { frage: `${neu} arbeitet am ${de(tag[0])} ${dort}${woNeu.uhrzeit ? `, ${woNeu.uhrzeit}` : ""}. Sollen die beiden tauschen, oder nehme ich nur ${weg} aus dem Plan?`, wahl: [["Die beiden tauschen", `Tausche ${weg} und ${neu} am ${de(tag[0])}`], [`Nur ${weg} herausnehmen`, `Nimm ${weg} am ${de(tag[0])} aus dem Plan`]] };
}
/** « von Dienstag auf Donnerstag », « Dienstag statt Montag » : eine Schicht wechselt den Tag, das liest planOrdres.js (A1). */
const ZWEI_TAGE = new RegExp(`\\bvo[nm]\\s+${TAG}\\s+(?:auf|nach|zu)\\s+(?:den\\s+)?${TAG}(?=$|[\\s,.!])|\\b(?:an)?statt\\s+(?:am\\s+|den\\s+)?${TAG}(?=$|[\\s,.!])`, "iu");
const gleich = (neu, q) => (klein(neu) === klein(q.replace(/[.!]+$/u, "")) ? null : { satz: neu });
/** Ce que la phrase veut du plan : `null` (autre chose), { satz } (à relire comme un ordre), ou { frage, wahl } quand il manque la Baustelle. */
/** Wer nicht fahren kann, fehlt am Steuer, nicht in der Schicht : das liest die Fahrgemeinschaft. */
const LENKT = /\b(?:(?:am|ans|hinterm)\s+steuer|(?:der|wer|jemand)\s+fährt|\p{L}*fahrer)\b/iu;
export function planFrei(roh, { welt = null, jetzt = new Date() } = {}) {
  const q = txt(roh); if (!q || q.length > 220 || (NICHTS.test(q) && !/^schick\S*\s[^:]*\s(?:an)?statt\s/iu.test(q))) return null; const s = voll(datumZahlen(q)).replace(NACHSATZ, "").trim(); if (FREMD.test(s) || PAPIER.test(s) || ZWEI_TAGE.test(s)) return null;
  const P = genannte(s, maVon(welt)); if (P.length === 2 && P.every((x) => x.length === 1)) return stattdessen(s, P.map((x) => x[0]), welt, jetzt); if (P.length !== 1 || P[0].length !== 1) return null; const name = P[0][0], tage = tageIm(s, jetzt); if (FAELLT_AUS.test(q)) return !LENKT.test(q) && ERSATZ.test(q) && tage.length <= 1 ? gleich(`Such einen Ersatz für ${name} am ${de(tage[0] || berlinTag(jetzt))}`, q) : null; const orte = orteImSatz(s, welt), f = funktionIm(s), als = alsFunktion(s);
  if (/\bsoll\S*\b.*\b(?:nicht|nich|net)\b/iu.test(s)) return tage.length && tage.length <= 4 && /\b(?:nach|in|auf|arbeiten|kommen|hin)\b/iu.test(s) ? { satz: tage.map((t) => `Nimm ${name} am ${de(t)} aus dem Plan`).join(". Dann ") } : null;   // « soll am Mittwoch nicht nach … » heißt raus, nicht rein (A1)
  if (RAUS.test(s)) { if (orte.length) return null; if (!tage.length || tage.length > 4) return null; return gleich(tage.map((t) => `Nimm ${name} am ${de(t)} aus dem Plan`).join(". Dann "), q); }
  if (!REIN.test(s) && !(f && orte.length)) return null; if (!tage.length && !orte.length) return null; if (!tage.length) return f && orte.length === 1 ? { frage: `An welchem Tag soll ${name} in ${orte[0]} arbeiten?` } : null; if (tage.length > 4) return { frage: "Mehr als vier Tage auf einmal plane ich nicht. Welche vier zuerst?" };
  if (als && als.fremd && REIN.test(s) && !maVon(welt).some((m) => klein(m && m.name).includes(klein(als.fremd)))) return { frage: `„${als.fremd}“ gibt es in der App nicht als Funktion. Als was soll ${name} arbeiten?`, wahl: ["SI", "SA", "SAS", "BAE"].map((k) => [k, s.replace(new RegExp(`\\bals\\s+(?:eine[rnms]?\\s+)?${als.fremd}`, "iu"), `als ${k}`)]) };
  if (orte.length > 1) return null; const u = uhrzeitIm(s), sch = schicht(s);
  if (!u && orte.length === 1 && /^[NS]$/u.test(sch) && tage.some((d) => { const l = uhrzeitDort(welt, d, orte[0]); return l.length > 0 && !l.some((x) => spurDer(`${x.von}-${x.bis}`) === sch); })) return null;   // « macht die Nachtschicht in Testdorf », dort läuft nur der Tag : planOrdres.js fragt (A1)
  if (!orte.length && !f && !u && !/\b(?:einplanen|einsetzen|einteilen|ein|rein)\b/iu.test(s)) return null;
  const tagSatz = (t, ort) => `Plane ${name} am ${de(t)}${u ? ` von ${u.von} bis ${u.bis} Uhr` : ""} in ${ort}${f ? ` als ${f}` : ""} ein`, satz = (ort) => tage.map((t) => tagSatz(t, ort)).join(". Dann ");
  if (!orte.length) { const da = orteIm(welt && welt.data ? { data: { weeks: (welt.data.weeks || []).filter((w) => w) } } : welt); return WO.test(s.replace(new RegExp(`\\b(?:an|zu|in|auf)\\s+${TAG}`, "giu"), "")) && !/\bals\b/iu.test(s) ? null : { frage: `Auf welche Baustelle soll ${name}?`, tag: tage[0], wahl: da.map((o) => [o, satz(o)]) }; }
  const anders = u ? tage.map((d) => [d, uhrzeitDort(welt, d, orte[0])]).find(([, l]) => l.length && !l.some((x) => x.von === u.von && x.bis === u.bis)) : null;   // die genannten Stunden sind nicht die der Schicht : das sagt Wily vorher
  if (anders) { const ohne = tage.map((d) => { const r = schonDort(name, d, orte[0], f, null, welt); return r && r.satz ? r.satz : `Plane ${name} am ${de(d)} in ${orte[0]}${f ? ` als ${f}` : ""} ein`; }).join(". Dann ");
    return { frage: `Die Schicht in ${orte[0]} läuft am ${de(anders[0])} von ${anders[1][0].von} bis ${anders[1][0].bis} Uhr, nicht von ${u.von} bis ${u.bis} Uhr. Soll ${name} in diese Schicht?`, wahl: [["Ja, in diese Schicht", ohne], ...(tage.length === 1 ? [["Eigene Schicht planen", `Plane ${orte[0]} am ${de(tage[0])} von ${u.von} bis ${u.bis} Uhr mit ${/^(?:SI|BÜP|HELFER)$/u.test(f || "") ? "einem" : "einer"} ${f || "SA"}`]] : [])] }; }
  const je = tage.map((d) => schonDort(name, d, orte[0], f, u, welt)), halt = je.find((r) => r && r.frage); if (halt) return halt;
  return gleich(je.some(Boolean) ? tage.map((d, i) => (je[i] ? je[i].satz : tagSatz(d, orte[0]))).join(". Dann ") : satz(orte[0]), q);
}
