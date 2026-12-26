// ============================================================
//  S2, 24.12.2026 (examen de Z0, ordre de COORD) — PASST DIE KARTE ZUM SATZ ? Une seule garde devant TOUTES les cartes, écrite une fois.
//  Une carte se montre seulement si elle porte ce que la phrase nomme : la personne, l'argent, le jour, et le verbe (löschen, ablehnen, freigeben …).
//  Sinon pas de carte : une phrase calme dit ce qui a été compris et ce qui manque, et que rien n'est fait. Rien ne s'écrit ici.
// ============================================================
import { nebensache } from "./ganzeSache1226.js";
import { probeStatt } from "./nurProbe1226.js"; import { ausserVerkehrt } from "./ausser1226.js"; import { maOhneGefahr } from "./gefahr1225.js"; import { mundart } from "./klartextWorte.js"; import { verbessert } from "../../../lib/assistent/freieSaetze1225.js"; import { RUF, txt, klein, datumZahlen, tagLesen, TAGWORT, maVon, orteImSatz } from "../handelnBueroHilfe.js"; import { antwortBauen } from "./rechnen.js"; import { ohneVerworfenes, selbstKorrektur } from "./selbstKorrektur.js"; import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js"; import { uhrzeitIm, uhrzeitDort } from "./planFrei.js"; import { besser, deckung, wege, TACH } from "./kartenDeckung1225.js"; import { richtigRum, GEGEN_TITEL } from "./gegenteil1225.js"; import { nichtLuecke } from "./nichtWache1225.js"; import { tageGesagt } from "./angaben1225.js"; import { mitWagen } from "./ressourcenWort1225.js"; import { tagFragen } from "./wochentagHeute1225.js"; import { zahlGanz } from "./ganzesWort1225.js"; import { zeitraumKlar } from "./tagDerWoche1226.js";

const worte = (s) => txt(s).split(/[^\p{L}\d'-]+/u).filter(Boolean);
/** Les personnes dites : nom entier, prénom (aussi au génitif), « Herr/Frau X ». Un prénom porté par plusieurs : l'une d'elles suffit. → [[noms possibles], …] */
export function genannte(satz, leute) {
  const l = (leute || []).filter((m) => m && txt(m.name) && !m.deletedAt).map((m) => txt(m.name)), k = ` ${worte(satz).join(" ").toLowerCase()} `, out = [], w = worte(satz);
  const ganz = l.filter((n) => n.includes(" ") && k.includes(` ${worte(n).join(" ").toLowerCase()} `)); for (const n of new Set(ganz)) out.push([n]);
  const vor = new Set(ganz.flatMap((n) => worte(n).map((x) => x.toLowerCase())));
  for (const [i, roh] of w.entries()) {
    const x = roh.toLowerCase(), herr = /^(?:herrn?|frau)$/iu.test(w[i - 1] || ""); if (x.length < 3 || vor.has(x)) continue; const passt = (y) => l.filter((n) => { const t = worte(n).map((z) => z.toLowerCase()); return herr ? t.at(-1) === y : t[0] === y; });
    let r = passt(x); if (!r.length && x.length >= 4 && x.endsWith("s")) r = passt(x.slice(0, -1)); if (r.length) { out.push([...new Set(r)]); vor.add(x); }
  }
  return out;
}
const zahl = (s) => { const t = String(s).replace(/\.(?=\d{3}(?!\d))/gu, "").replace(",", "."); return Number.isFinite(Number(t)) ? Number(t) : null; };
const EURO = /(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)\s*(?:€|euros?(?!\p{L})|eur(?!\p{L}))/giu, KOMMA = /(?:^|[^\d.,:])(\d{1,5},\d{2})(?![\d,]|\s*(?:km|liter|l|m|kg|std|stunden|%)(?!\p{L}))/giu;
const zahlen = (s) => new Set([...txt(s).matchAll(/\d+(?:[.,]\d+)*/gu)].map((m) => zahl(m[0])).filter((x) => x != null));
export const betraege = (satz) => { const s = txt(satz).replace(/(^|\s)(\d{1,3})\s*(?:euro|€)\s+(\d{2})(?!\d|\s*(?:stunden?|std|h|uhr|%)(?!\p{L})|[.,:]\d)/giu, "$1$2,$3 Euro"), l = [...txt(s).matchAll(EURO), ...txt(s).matchAll(KOMMA)].map((m) => ({ wort: txt(m[0]).replace(/^[^\d]+/u, ""), n: zahl(m[1]) })); return l.filter((x, i) => x.n != null && l.findIndex((y) => y.n === x.n) === i); };

/** Was die Karte sagt : Titel, Zeilen, Schritte. Ein Entwurf ohne Zeilen sagt nur seinen Titel. */
export function kartenText(b) {
  const a = (b && b.auftrag) || {}; const teil = (x) => (x == null ? [] : typeof x === "object" ? Object.values(x).flatMap(teil) : RUF.test(String(x)) ? [] : [String(x)]);
  return [b && b.titel, a.titel, ...teil(b && b.entwurf && b.entwurf.zeilen), ...(a.schritte || []).flatMap((s) => [s && s.text, ...teil(s && s.args)]), ...(a.vorschau || []), ...teil(((b && b.pruefungen) || []).map((p) => p && p.text))].filter(Boolean).join(" · ");
}
const NACHRICHT = (b) => /^(?:nachricht-senden|erinnern)/u.test(txt(b && b.auftrag && b.auftrag.id)) && /^(?:nachricht|erinner)/iu.test(txt(b.titel));
const SAGT = /nachricht|bescheid|schreib|schrieb|\b(?:sag|sende?|mail|whats|sms|frag|bitte|info|grüß|dank|warn|antwort|ruf)|erinner|informier|benachrichtig|\bmeld|\bteil\S*\s.*\bmit\b|mitteil|richt\S*\s.*\baus\b|mahn|forder|gratulier|übersetz|\b(?:tell|write|send|message|remind|napisz|scrie|yaz)/iu;
/** « die Adresse », « seine Novemberabrechnung nochmal » : eine Sache, kein Satz an jemanden. */
const SACHE = /^(?:die|den|das|der|seine?n?|ihre?n?|als)\s+[^,.:!?]*[.!]*$/iu;
const SCHICKT = /\bschick/iu, SCHICKT_SACHE = /\bschick\S*\s.*\bzurück\b/iu;

/** Ein Verb, das etwas beendet oder entscheidet, öffnet nie die Karte eines anderen Verbs. */
const VERB = Object.freeze([
  ["löschen", /\b(?:lösch\S*|gelöscht)/iu, /lösch|entfern|zurück|storn|wegnehm|austrag|absag|aufheb|streich|heraus|aus\s+dem\s+plan/iu],
  ["stornieren", /\b(?:stornier\S*|storno)/iu, /storn|absag|aufheb|lösch|zurück|entfern/iu],
  ["ablehnen", /\b(?:ablehnen|abgelehnt|ablehnt)\b|\blehne?\b.*\bab\b/iu, /ablehn|abgelehnt|\blehn|nicht genehmig|zurückweis|zurückgewiesen|entscheid|schicht absagen/iu],
  ["freigeben", /\bfreigeben\b|\bfreigegeben\b|\bgib\b.*\bfrei\b|\bgenehmig/iu, /freigeb|freigeg|freigabe|vorleg|\bfrei\b|genehmig|annehm|bestätig|entscheid|akzeptier|wieder\s+verfügbar/iu],
  ["kündigen", /\bkündig/iu, /kündig|beend|\bende/iu]]);
const VERGANGEN = /\b(?:gestern|vorgestern|letzte[nrsm]?|vergangene[nrsm]?|vorige[nrsm]?|war|waren|hatte|nachträglich|nachtrag\S*|rückwirkend|seit)\b/iu;
const TAGE_RE = new RegExp(`(?:^|[\\s,(])(bis\\s+(?:zum\\s+)?|ab\\s+(?:dem\\s+)?)?(${TAGWORT})(?=$|[\\s,.!?)])`, "giu");
const kurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
/** Die Tage im Satz mit ihrem Wort ; ein Wort, das keinen Tag ergibt, zählt nicht. */
/** « nicht heute, morgen früh » : gemeint ist nur der zweite Tag (A6 25.12). */
const TW = "(?:heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)", NICHT_TAG = new RegExp(`\\b(?:nicht|nich|net|ned)\\s+(?:am\\s+)?${TW}\\s*,?\\s*(?:sondern\\s+|erst\\s+)?(?=(?:am\\s+)?${TW})`, "giu");
function tage(satz, jetzt) { return [...datumZahlen(satz).replace(NICHT_TAG, " ").replace(/\b(?:jeden|am|diesen)\s+morgen\b/giu, " ").matchAll(TAGE_RE)].map((m) => ({ vor: klein(m[1] || "").split(" ")[0], wort: txt(m[2]), iso: /\d/u.test(m[2]) ? null : tagLesen(m[2], jetzt), zahl: /^(\d{1,2})\.(\d{1,2})\./u.exec(m[2]) })).map((t) => ({ ...t, tm: t.zahl ? `${t.zahl[1].padStart(2, "0")}.${t.zahl[2].padStart(2, "0")}.` : t.iso ? kurz(t.iso) : null })).filter((t) => t.tm); }
const tmIn = (s) => new Set([...txt(s).matchAll(/(?:^|[^\d.])(\d{1,2})\.(\d{1,2})(?:\.(?!\d{3}(?!\d))|(?=\s*(?:·|$)))/gu)].map((m) => `${m[1].padStart(2, "0")}.${m[2].padStart(2, "0")}.`).concat([...txt(s).matchAll(/\b\d{4}-(\d{2})-(\d{2})\b/gu)].map((m) => `${m[2]}.${m[1]}.`)));

/** App des Mitarbeiters (MA-3 25.12) : « die Stunden von Dienstag » ist der letzte Dienstag, « Freitag frei », gesagt an einem Freitag, der nächste ; die Karte zeigt das Datum, und es ist derselbe Wochentag. */
const RUECKSCHAU = /^(?:ln_|ln-prio$|ist-|tankbeleg-|kb_|bs_|sonderfall-|klaerung-|zeit-notiz$|zeiten-freigeben$|stunden-|abrechnung-|praesenz$|durchfuehrung$|checkin_)/u;   // hier ist der Tag schon gewesen
const gleicherWochentag = (t, b, k) => /^(?:ma_|ist-(?:aendern|frei|nach-plan)$|ln_(?:ausnahme|ja|nein|frei_weg|erhalten)$|ln-prio$|tankbeleg-|bs_|sonderfall-|klaerung-|zeit-notiz$|zeiten-freigeben$|stunden-abrechnen$|abrechnung-|praesenz$|durchfuehrung$|checkin_|k[befg]_|kb_|rr_beleg|fz_(?:arbeit|schaden|kaputt|bussgeld|kosten)$)/u.test(txt(b.buero && b.buero.id)) && /(?:tag|mittwoch)$/iu.test(t.wort) && [...k.matchAll(/\b(\d{2})\.(\d{2})\.(\d{4})\b/gu)].some((m) => new Date(`${m[3]}-${m[2]}-${m[1]}T12:00:00Z`).getUTCDay() === new Date(`${t.iso}T12:00:00Z`).getUTCDay());
/** « Mittwoch bis Freitag », gesagt an einem Donnerstag : der Freitag nach dem Mittwoch, nicht der morgige (A1). */
const hatWochentag = (t, k) => [...k.matchAll(/\b(\d{2})\.(\d{2})\.(\d{4})\b/gu)].some((m) => new Date(`${m[3]}-${m[2]}-${m[1]}T12:00:00Z`).getUTCDay() === new Date(`${t.iso}T12:00:00Z`).getUTCDay());
/**
 *  @param saetze  was die Person gesagt hat (der Satz, und davor ihre eigenen Worte, wenn Wily ihn umgeschrieben hat)
 *  @returns `null` : die Karte passt · sonst was fehlt, als Satz
 */
/** « Im Plan ausführen » heißt « oeffnen », aber ihr « Ja » führt im Plan aus : die Wache liest sie wie jede andere (« Linus sei Urlaub isch ok » hätte offene Posten gefüllt). */
const tutImPlan = (b) => ((b.auftrag || {}).schritte || []).some((x) => x && x.args && x.args.ja === true);
const NUR_WERT = new Set(["ort", "tag", "fahrzeug", "zahl", "artikel", "person", "betrag"]);
const spanneOder = (x) => zeitraumKlar(x) || x;   // « vom 28. bis 3. Februar » : der 28. Januar (Z0 26.12)
export function kartenLuecke(saetze, b, o = {}) { if (!b || !b.auftrag || b.blockiert || (b.buero && (b.pruefungen || []).some((p) => p && p.art === "halt")) || (b.buero && b.buero.fremd) || b.antwort || (b.schirm && !b.gruppe && !tutImPlan(b))) return null; saetze = (saetze || []).map((x) => (x ? spanneOder(zahlGanz(txt(x))).replace(TACH, "$1tag").replace(/\s*\(Bereich [^)]*\)/giu, "").replace(/(\bKW\s*\d{1,2})\s*\([^)]*\)/giu, "$1").replace(/\b(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag),?\s+(?:de[nm]\s+)?(?=\d{1,2}\.\d{1,2}\.\d{4})/giu, "") : x)); saetze = saetze.map((x) => (x ? ohneVerworfenes(x, berlinTag(o.jetzt || new Date())) : x)); const roh = saetze.filter(Boolean).at(-1); saetze = saetze.map((x) => (x ? selbstKorrektur(x, o.welt || null) || x : x)); const neu = () => deckung(saetze, b, { ...o, roh, leute: leuteDort(o.welt), genannte }); const url = /^urlaub-beantragen/u.test(txt(b.auftrag.id)); if (url && !besser(saetze.filter(Boolean).at(-1), o.welt, o.jetzt).some((x) => /vom \d/u.test(x.frage))) return neu(); const alt = alteLuecke(saetze.map((x) => (x ? mundart(x) : x)), b, o); return alt && (/^(?:empfaenger|bescheid)$/u.test(alt.art) || /^Wache/u.test(txt(b.titel))) ? alt : neu() || alt; }   // Z0 25.12 : dazu alles andere, was der Satz nennt (kartenDeckung1225.js)
const leuteDort = (welt) => (welt && welt.ma && Array.isArray(welt.ma.stamm) ? welt.ma.stamm : maVon(welt));
function alteLuecke(saetze, b, { welt = null, jetzt = new Date() } = {}) {
  if (/^(?:oeffnen|zeigen)|:vorbereitet$/u.test(txt(b.auftrag.id)) && !tutImPlan(b)) return null; const s = (saetze || []).map(txt).filter(Boolean).join(" . "), k = ((x) => `${x} · ${mundart(x)}`)(kartenText(b)), kk = klein(k); if (!s) return null;   // une carte encore fermée dit elle-même ce qui lui manque : elle ne fait rien
 
  if (/\b(?:dem|der)\s+fahrer(?:in)?\b/iu.test(s) && !/\bder\s+fahrer\s+(?:und|oder)/iu.test(s) && (b.auftrag.schritte || []).filter((x) => x && x.args && /^ma:/u.test(txt(x.args.an))).length > 1) return { art: "empfaenger", text: "Du meinst eine Person, ich habe mehrere gefunden." };
  if (NACHRICHT(b)) {
    if (!SAGT.test(s) && !(SCHICKT.test(s) && !SCHICKT_SACHE.test(s))) return { art: "verb", text: "Ich hätte daraus nur eine Nachricht gemacht, und das hast du nicht gesagt." };
    const selbst = (saetze || []).map(txt).filter(Boolean).at(-1), offen = !/:\s*\S/u.test(selbst), was = txt((((b.entwurf || {}).zeilen || []).find((z) => Array.isArray(z) && z[0] === "Text") || [])[1]);
    if (/\b(?:schick|send|gib|mach)\S*\s+(?:mir|uns)\b|\ban\s+mich\b/iu.test(s)) return { art: "empfaenger", text: `Du willst es selbst bekommen, die Nachricht ginge an ${txt((((b.entwurf || {}).zeilen || []).find((z) => Array.isArray(z) && /^An/u.test(z[0])) || [])[1]) || "jemand anderen"}.` };
    if (SCHICKT.test(selbst) && offen && !/\bdass\b/iu.test(selbst) && SACHE.test(was)) return { art: "sache", text: `Verschicken würde ich nur die Worte „${was.replace(/[.!]+$/u, "")}“, nicht die Sache selbst.` };
  } else for (const [name, re, ok] of VERB) if (re.test(s) && !ok.test(k) && !(name === "löschen" && /auflös/iu.test(k) && /fahrgemeinschaft|besatzung|\bfahrt\b/iu.test(s))) return { art: "verb", text: `Du sagst „${name}“, gelesen habe ich „${txt(b.titel) || "etwas anderes"}“.` };
  const plan = /^plan-schreiben/u.test(txt(b.auftrag.id)), mitWem = plan ? (saetze || []).map(txt).filter((x) => !orteImSatz(x, welt).length).map((x) => /\bmit\s+(?:de[mr]\s+)?(\p{L}+)(?!\p{L}).*\bzusammen/iu.exec(x)).find(Boolean) : null;   // « Kira Montag mit Joris zusammen » : die Karte zeigt die Baustelle von Joris (A1)
  const vonWem = /^mt_defekt$/u.test(txt(b.buero && b.buero.id)) ? klein((/\bvo[nm]\s+(?:de[mr]\s+)?(\p{L}+)/iu.exec(s) || [])[1]) : "";   // « Die Lampe von Joris ist hin » : die Lampe ist kaputt, mit Joris passiert nichts
  const nurTat = /^(?:fz_arbeit|fz_tuev(?:_neu)?|fz_kosten|fz_werkstatt|mm_defekt)$/u.test(txt(b.buero && b.buero.id)) && /(?:^|\s)(?:hat|hot|hod|hatte)(?!\p{L})/iu.test(s);   // Z1 25.12 : « Dario hat den Kastenwagen durch den TÜV gebracht » : Dario hat es getan, die Karte betrifft nur den Wagen
  const streit = /^uk_bett$/u.test(txt(b.buero && b.buero.id)) && /(?:^|\s)(?:vertragen|verstehen|streiten|mögen|riechen)(?!\p{L})/iu.test(s);   // A4 26.12 : « Cleo und Linus verstehen sich nicht, steck den Linus in Zimmer 2 » : Cleo ist nur der Grund
  for (const n of genannte(s, maVon(welt))) if (!streit && !nurTat && !(vonWem && n.some((x) => klein(x).split(/\s+/)[0] === vonWem)) && !(mitWem && n.some((x) => klein(x).split(/\s+/)[0] === klein(mitWem[1]))) && !n.some((x) => kk.includes(klein(x)) || kk.includes(klein(x).split(/\s+/)[0]))) return { art: "person", text: `Was mit ${n[0].split(/\s+/).length && n.length === 1 ? n[0] : n[0].split(/\s+/)[0]} passieren soll, habe ich nicht verstanden.` };
  if (/^Wache/u.test(txt(b.titel)) && !/\b(?:wenn|sobald|falls|solange|wache|achte|pass\S*\s+auf|when|if)\b/iu.test(s)) return { art: "verb", text: "Ich hätte mir nur etwas vorgemerkt, gemeldet wäre damit nichts." };
  const Z = zahlen(k); for (const g of betraege(s)) if (!Z.has(g.n)) return { art: "betrag", text: `Den Betrag ${g.wort} finde ich in „${txt(b.titel)}“ nicht wieder.` };
  const T = tmIn(`${k} ${k.split(/ · |: /u).map(datumZahlen).join(" · ")}`), D = tage(s, jetzt), heute = berlinTag(jetzt);
  for (const t of D) {
    /* « bis Freitag » an einem Freitag : in sieben Tagen (entschieden am 22.11., faktenraum.js) */ const wie = [t.tm, t.wort, ...(t.iso === heute ? ["heute", "sofort", "jetzt"] : t.iso === berlinTagPlus(heute, 1) ? ["morgen"] : [])]; if (t.iso === heute && NACHRICHT(b) && /^[^:]*\s(?:heute|jetzt|sofort)\s[^:]*:\s*\S/iu.test(s) && !/(?:^|\s)heute(?!\p{L})/iu.test(s.replace(/^[^:]*:/u, ""))) continue; /* « Schreib Enno heute eine Nachricht: … » : gleich nach dem « Ja » ist heute (S1 26.12) */ if (t.iso === heute && /passwort/iu.test(txt(b.titel))) continue; /* « kommt seit heute früh nicht rein » ist der Grund, kein Termin */ if (t.iso === heute && !T.size && /^(?:fz_|fm_|mm_|mt_|k[a-g]_)/u.test(txt(b.buero && b.buero.id))) continue;   /* Z1 25.12 : « ab heute in der Werkstatt » : die Karte ohne Tag gilt sofort */ if (!T.has(t.tm) && !(t.iso === heute && !t.zahl && /tag$|^mittwoch$/iu.test(t.wort) && T.has(kurz(berlinTagPlus(heute, 7)))) && !wie.some((w) => kk.includes(klein(w))) && !(t.iso && gleicherWochentag(t, b, k)) && !(t.iso && D.some((x) => x.zahl) && hatWochentag(t, k)) && !(t.iso && /letzte[nr]?\s+\p{L}+(?:tag|woch)/iu.test(s) && hatWochentag(t, k)) && !(plan && t.vor === "bis" && t.iso && hatWochentag(t, k))) return { art: "tag", text: `„${t.vor ? `${t.vor} ` : ""}${t.wort}“ finde ich in „${txt(b.titel)}“ nicht wieder.` };
    if (t.vor === "bis" && !D.some((x) => x.tm === t.tm && x.vor === "ab") && new RegExp(`\\bab\\s+(?:dem\\s+)?${t.tm.replace(/\./gu, "\\.")}`, "iu").test(k) && !new RegExp(`\\bbis\\s+(?:zum\\s+)?${t.tm.replace(/\./gu, "\\.")}`, "iu").test(k)) return { art: "tag", text: `Du sagst „bis ${anzeigeTag(t.wort)}“, gelesen habe ich „ab“.` };
  }
  if (/^plan-schreiben/u.test(txt(b.auftrag.id)) && !VERGANGEN.test(s) && !D.some((t) => t.zahl)) { const a = ((b.auftrag.schritte || [])[0] || {}).args || {}, iso = txt(a.iso || (a.zeit && a.zeit.iso)); if (/^\d{4}-\d{2}-\d{2}$/u.test(iso) && iso < heute) return { art: "vorbei", text: `Der ${anzeigeTag(iso)} ist vorbei.` }; }
  if (/^plan-schreiben/u.test(txt(b.auftrag.id))) for (const x of b.auftrag.schritte || []) {   // « von 22 bis 6 » auf einer Schicht, die von 6 bis 14 läuft : die Karte hätte es verschwiegen
    const a = (x && x.args) || {}, d = a.zeit && a.zeit.datum, iso = d ? `${d.jahr || heute.slice(0, 4)}-${String(d.monat).padStart(2, "0")}-${String(d.tag).padStart(2, "0")}` : txt(a.iso); if (a.was !== "plane" || !iso) continue; const u = uhrzeitIm(s), l = u ? uhrzeitDort(welt, iso, a.ort) : [];
    if (l.length && !l.some((y) => y.von === u.von && y.bis === u.bis)) return { art: "zeit", text: `Die Schicht in ${txt(a.ort)} läuft am ${anzeigeTag(iso)} von ${l[0].von} bis ${l[0].bis} Uhr, nicht von ${u.von} bis ${u.bis} Uhr.` };
  }
  if (/\b(?:sag|gib|geb)\S*\s+(?!mir\b|uns\b)[^.]*\bbescheid\b/iu.test(s) && !NACHRICHT(b) && !b.zusammen && !/nachricht|bescheid|senden an|weitergeben|aufgabe|anfrage|benachrichtig|informier|gemeldet|melden|erfährt|frage|bekommt die neue|bekommen die neue/iu.test(k)) return { art: "bescheid", text: `„${txt(b.titel)}“ würde ich eintragen, aber Bescheid bekäme dabei niemand.` };
  return null;
}
/** Die Karte, oder an ihrer Stelle die Rückfrage. Dieselbe Karte (dasselbe Objekt), wenn alles passt. */
export function gewacht(saetze0, b, o = {}) {
  const saetze = o.kontext && !o.kontext.drole ? [saetze0].flat().map((s) => { const g = s && maOhneGefahr(txt(s), { jetzt: o.jetzt || new Date() }); return typeof g === "string" ? g : s; }) : saetze0;   // MA-1 26.12 : « null eins fünf … » ist die Nummer auf der Karte, « sechste Februar » ihr Tag
  { const p = probeStatt(saetze, b); if (p) return { ...b, blockiert: true, antwort: antwortBauen(p.kopf, { mehr: p.mehr }) }; }   // Z2 26.12 : « nur zum Gucken », « was wäre, wenn » : nie eine Karte, die schreibt (nurProbe1226.js)
  { let v; try { v = ausserVerkehrt(saetze, b, o.welt, maVon); } catch { v = null; } if (v) return { ...b, blockiert: true, antwort: antwortBauen(v.kopf, { mehr: v.mehr }) }; }   // S1 26.12 : « alle außer Hanno » bereitete die Karte für Hanno vor (ausser1226.js)
  { let n; try { n = nichtLuecke(saetze, b, kartenText(b), o); } catch { n = null; } if (n) return { ...b, blockiert: true, antwort: antwortBauen(n.kopf, { mehr: n.mehr }) }; }   // A1 25.12 : « nicht », « keinen », « lieber nicht » : nie die Karte für das Gegenteil (nichtWache1225.js)
  { const id = txt(b && b.buero && b.buero.id), roh = [saetze].flat().filter(Boolean).at(-1), da = id && !b.antwort && !b.buero.fremd && !/^⇢/u.test(txt(roh)) ? richtigRum(id, roh) : id; if (da !== id) return { ...b, blockiert: true, antwort: antwortBauen("Da bin ich nicht sicher. Es ist nichts passiert", { mehr: [`Gelesen habe ich „${txt(b.titel)}“, dein Satz klingt nach „${GEGEN_TITEL[da]}“.`, "Was soll ich tun?"], chips: [{ text: GEGEN_TITEL[da], frage: `⇢g:${da} ${txt(roh)}` }, ...(richtigRum(id, b.buero.satz) === id ? [{ text: txt(b.titel), frage: txt(b.buero.satz) }] : [])] }) }; }   // S5 25.12 : gegenteil1225.js
  if (b && b.auftrag && !b.blockiert && !b.antwort && !/^nachricht-senden/u.test(txt(b.auftrag.id)) && !RUECKSCHAU.test(txt(b.buero && b.buero.id))) { const roh = [saetze].flat().filter(Boolean).at(-1), f = roh && !VERGANGEN.test(roh) ? tagFragen(roh, kartenText(b), o.jetzt || new Date()) : null; if (f) return { ...b, blockiert: true, antwort: f }; }   // « Freitag », gesagt an einem Freitag : heute oder in einer Woche? (wochentagHeute1225.js)
  let l = null; try { l = kartenLuecke([saetze].flat().map((s) => (s ? tageGesagt(verbessert(mitWagen(o.kontext && o.kontext.drole ? s : nebensache(s, b && b.titel), o.welt)), o.jetzt || new Date()) : s)), b, o); } catch { l = null; } if (!l || (NUR_WERT.has(l.art) && (b.pruefungen || []).some((p) => p && p.art === "halt"))) return b;   // 25.12. : eine angehaltene Karte tut nichts und sagt selbst, was fehlt ; ein Wert, den sie noch nicht trägt, macht sie nicht falsch
  let W = []; try { const S = [saetze].flat().filter(Boolean); W = l.wege || wege(S.at(-1), { ...o, dazu: besser(S.at(-1), o.welt, o.jetzt, o.kontext && o.kontext.drole) }); } catch { W = []; }
  return { ...b, blockiert: true, antwort: antwortBauen("Da bin ich nicht sicher. Es ist nichts passiert", { mehr: [l.text, W.length ? "Was soll ich tun?" : "Sag es mir bitte noch einmal: wer, was und wann."], chips: W }) };
}
