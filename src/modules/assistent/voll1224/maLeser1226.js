// ============================================================
// MA-1 26.12.2026 : APP DES MITARBEITERS, DER LESER VOR DEM GERATENEN (Schlüssel von Z0 `josan:wily_leser_vorn_1226`, aus = alles wie heute).
// An 1 777 neuen Fragen der Mitarbeiter gemessen : las keine Regel den Satz, bot Wily zwei feste Sätze an, die mit der Frage nichts zu tun hatten (« Das Gerät ist kaputt » auf « Wer fährt mich morgen hin? »),
// oder ein einziges Wort öffnete einen festen Text (« fehlt » → Materialwirtschaft). Hier gilt :
//   ① Gefahr, Unfall und 112 bleiben immer vorn, ebenso jede Karte, die der Satz klar bestellt.
//   ② Liest der Leser eine Frage sehr sicher, bekommt sie ihre Antwort. ③ Hat Wily nur geraten, stehen die zwei oder drei besten Lesarten des Lesers als Knöpfe da. PUR.
// ============================================================
import { txt } from "../handelnBueroHilfe.js"; import { vorrangAn } from "../vorrang1226.js"; import { istFrage } from "../trainiertWache1225.js";

const kopf = (uw) => txt(((((uw && uw.f) || {}).saetze || [])[0] || {}).text), alles = (uw) => ((((uw && uw.f) || {}).saetze) || []).map((s) => txt(s && s.text)).join(" ");
const GEFAHR = /112|gefahr|verletz|unfall|notruf|zuerst\s+helfen|gute\s+besserung/iu, GERATEN = /^Meinst du „/u, BRIEF = /^(?:g:)?(?:ma_nachricht|ma_anliegen|ma_frage|ma-buero|oeffnen|Nachricht an (?:das Büro|die Disposition)|Anliegen senden|Büro fragen)$/u;
const warnt = (uw) => !GERATEN.test(kopf(uw)) && GEFAHR.test(alles(uw));   // « Meinst du „Es gab einen Unfall“ … ? » ist geraten, keine Warnung
/** « Ich fragen Büro : … », « Ich bitte : … » : der Brief ist bestellt. */
const ANS_BUERO = /(?:^|[^\p{L}])(?:frag|schreib|sag|meld|gib|richt|leit|schick)\p{L}*(?:\s+\S+){0,3}\s+(?:büro|buero|dispo\p{L}*|chef\p{L}*|leitung)(?!\p{L})|^ich\s+bitte(?!\p{L})/iu;
/** Ab hier gilt die Lesart allein ; bei einem geratenen Vorschlag reicht weniger, denn dort gibt es nichts zu verlieren. */
export const MA_VORN = { sicher: 0.9, geraten: [0.7, 0.4], knopf: 0.12, wort: 0.25, darunter: 0.5 };
/** uw : was « unterwegs » sagt ; h : was die Regeln lesen (Zeichen) ; recht : die Regeln enden bei « gehört nicht zu deinem Bereich » ; L : lesarten(). → { satz } | { auswahl } | null */
export function maVorn(roh, { uw = null, h = "", recht: zu = false, L = [], offenLiest = null }) {
  const t = txt(roh), a = L[0]; if (!vorrangAn() || !a || warnt(uw) || (uw && (uw.ja || uw.nein || uw.geste || uw.statt || uw.zurueck))) return null;
  const recht = zu && !/^(?:g:|auftrag$|unterwegs$)/u.test(h), frage = /^ma-f(?!15$)\d+$/u.test(a.id), geraten = GERATEN.test(kopf(uw)), fest = !!(uw && uw.f && !uw.satz) && !geraten, brief = BRIEF.test(h) && !ANS_BUERO.test(t) && (istFrage(t) || frage), schwach = geraten || recht || brief || h === "offen", R = (x) => x.ruf || x.satz;
  if (!a.erste) {   // eine Karte, die zu einer Frage nicht passt, stand vorn : was der Leser danach las, ist besser als « kenne ich nicht »
    const n = (geraten || recht || h === "offen") && istFrage(t) && !(offenLiest && offenLiest()) ? L.filter((x) => /^ma-f\d+$/u.test(x.id) && x.passt === "ja" && x.sicher >= 0.05).slice(0, 2) : []; return n.length ? { auswahl: n.map(R) } : null;
  }
  if (frage && a.passt === "ja" && a.sicher >= MA_VORN.sicher && (schwach || fest)) return { satz: R(a) };
  if (frage && a.passt === "ja" && (geraten || recht || h === "offen") && a.sicher >= MA_VORN.geraten[0] && a.vor >= MA_VORN.geraten[1]) return { satz: R(a) };
  if (a.art === "auftrag" && !geraten && !recht) return null;   // eine Karte : dort bleibt, was der Leser schon tut
  const raten = geraten || recht, o = offenLiest && (raten || h === "offen") ? offenLiest() : null; if (o && !raten) return null; if (o && o.satz && a.sicher >= 0.6 && (a.art !== "auftrag" || (a.wort >= 0.7 && a.vor >= 0.4))) return { satz: o.satz };
  if (!schwach || (brief && a.sicher < 0.5) || a.sicher < MA_VORN.wort) return null;
  const l = []; for (const x of L) if (x.sicher >= MA_VORN.knopf && !l.some((y) => R(y) === R(x)) && l.length < 3) l.push(x); return { auswahl: l.map(R) };
}
/** ④ Die Antwort oder die Karte der Regel bleibt stehen, auch « geh weg von dort, 112 » ; las der Leser etwas anderes, steht seine Lesart als Knopf darunter. → { oder } | null */
export function maDarunter({ h = "", uw = null, L = [], gleich = (a, b) => a === b }) {
  const a = L[0]; if (!vorrangAn() || !a || !a.erste || a.sicher < MA_VORN.darunter || !/^ma-f\d+$/u.test(a.id) || !h || h === "offen" || gleich(h, a.id)) return null;
  if (uw && uw.f && !uw.satz && !GERATEN.test(kopf(uw)) && !warnt(uw) && a.sicher < 0.6) return null; return { oder: [a.ruf || a.satz] };
}
/** « Wo is'n die Baustelle, und wer hat da den Hut uff? » ist eine einzige Frage (ma-f20) : der Satz wird nicht geteilt. */
export const maGanz = (L) => !!(vorrangAn() && L[0] && L[0].erste && /^ma-f\d+$/u.test(L[0].id) && L[0].sicher >= 0.75);
/** « … gehört nicht zu deinem Bereich », « Abwesenheiten anderer: nicht freigegeben. » : beides heißt, die Regel sah eine Frage nach den anderen. */
export const keinRecht = (y) => !!y && (((y.refus || {}).code === "kein_recht") || /: nicht freigegeben\.$/u.test(txt((y.antwort || {}).kopf)));
