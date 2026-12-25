// ============================================================
//  S5, 25.12.2026 (Chef : « Wily propose les valeurs manquantes en boutons, pas en question ouverte ») — WAS NOCH FEHLT, STEHT ALS KNOPF AUF DER KARTE.
//  « An welchem Tag? » : [Heute] [Morgen] [Montag, 28.12.] ; « Welche Rechnung? » : [UE-1] [UE-2] ; « Für wen? » : die Leute, bei denen es geht.
//  Ein Knopf trägt den GANZEN Satz mit dem Wert darin. Jeder Satz wird vorher wie ein getippter gelesen (`lies`) : steht nur da, wenn die Karte damit
//  weiterkommt. Hier wird nichts geschrieben ; nach dem Knopf kommt dieselbe Karte mit ihrem einen « Ja ».
// ============================================================
import { euroGesagt } from "../../lib/format.js";
import { berlinTag, berlinTagPlus, anzeigeTag, isoWeek } from "../../lib/dates.js";
import { woerterDerWelt } from "../../lib/assistent/faktenraum.js";

const txt = (x) => String(x ?? "").trim(), klein = (x) => txt(x).toLowerCase();
const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const wt = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
const MAX = 4, PROBEN = 60;

/** Der Grund, warum die Karte steht : die letzte Prüfung, die sie anhält. */
export const haltText = (b) => txt(((b && b.pruefungen) || []).filter((p) => p && !p.laeuft && p.art !== "autonomie" && (p.art === "halt" || p.stand === "verweigert" || /\?|\bfehlt\b/u.test(txt(p.text)))).map((p) => p.text).join(" "));
const kernVon = (t) => txt(t).split(/\bZum Beispiel\b|\bz\. B\./u)[0];
const ART = [
  ["uhrzeit", /\bvon wann bis wann hast du\b|\bdeine zeit\b/iu], ["mitWem", /\bmit wem\b/iu],
  ["tagVorbei", /\bwelcher tag ist falsch\b/iu], ["tag", /\ban welchem tag\b|\bwelche[rn]? tag\b|\bbraucht\b[^.]*\b(?:einen|den) tag\b|\bab wann\b|\bden beginn\b|\bseit wann\b/iu],
  ["zeitraum", /\bvon wann bis wann\b|\bwelcher zeitraum\b|\bbraucht\b[^.]*\bden zeitraum\b|\bbraucht\b[^.]*\bdie tage\b/iu],
  ["betrag", /\bwie viel brauchst du\b|\bwelcher betrag\b/iu], ["monat", /\bwelcher monat\b|\bbraucht\b[^.]*\bden (?:ersten )?monat\b/iu],
  ["person", /\bfür wen\b|\bwer fehlt\b|\bwen soll\b|\bbraucht\b[^.]*\b(?:die|eine|genau eine) person(?:en)?\b|\bes fehlt ein name\b/iu],
  ["woche", /\bwelche woche\b/iu],
  ["ort", /\b(?:auf|für) welche baustelle\b|\bbraucht\b[^.]*\bbaustelle\b/iu],
  ["grund", /\bwarum möchtest du tauschen\b|\bwas stimmt nicht\b/iu], ["liste", /\bwelche[rns]?\b[^?]*\?|\bbraucht\b/iu],
];
export const fehlArt = (halt) => { const k = kernVon(halt); if (!k) return null; if (/von wann bis wann(?! hast du)/iu.test(k) && !/deine zeit/iu.test(k)) return "zeitraum"; return (ART.find(([, re]) => re.test(k)) || [null])[0]; };

/** Der Wert kommt vor « : … » oder « weil … », sonst ans Ende. */
const hinein = (satz, wert) => { const s = txt(satz).replace(/[\s.!?]+$/u, ""), m = /^(.*?)(\s*:\s.*|,?\s+weil\s.*)$/isu.exec(s); return m ? `${m[1]} ${wert}${m[2]}` : `${s} ${wert}`; };
const datum = (iso) => iso.split("-").reverse().join(".");
const zeilenVon = (b) => ((b && b.entwurf && b.entwurf.zeilen) || []).filter((z) => Array.isArray(z) && txt(z[1]));
const inListe = (b) => zeilenVon(b).filter(([k, w]) => !/^(?:Person|Antrag|Schicht|Satz|Was|Tag|Grund|Zeitraum|Betrag|Woche)$/u.test(txt(k)) && !/fehlt|^keine?\b|noch keins/iu.test(txt(w)))
  .flatMap(([, w]) => txt(w).split(/\s+·\s+|,\s+(?=\p{Lu})/u)).map(txt).filter((w) => w && !/^(?:und\s+)?\d+\s+weitere$/iu.test(w));
function tageVor(heute) { const l = [["Heute", "heute", heute], ["Morgen", "morgen", berlinTagPlus(heute, 1)]]; for (let i = 2; i < 8; i += 1) { const t = berlinTagPlus(heute, i); l.push([`${WOCHENTAG[wt(t)]}, ${anzeigeTag(t).replace(/\.\d{4}$/u, ".")}`, `am ${datum(t)}`, t]); } return l; }
function wochenVon(satz, heute) {
  const m = MONATE.findIndex((x) => new RegExp(`(?:^|[^\\p{L}])${x}(?![\\p{L}])`, "iu").test(satz)); let t = berlinTagPlus(heute, ((8 - wt(heute)) % 7) || 7); const l = [];
  if (m >= 0) { const j = +heute.slice(0, 4) + (m + 1 < +heute.slice(5, 7) ? 1 : 0), erst = `${j}-${String(m + 1).padStart(2, "0")}-01`; let e = erst; while (wt(e) !== 1) e = berlinTagPlus(e, 1); if (e > t) t = e; }
  for (let i = 0; i < 4; i += 1) { const von = berlinTagPlus(t, i * 7), bis = berlinTagPlus(von, 4); l.push([`${m < 0 && i === 0 ? "Nächste Woche, " : ""}${datum(von).slice(0, 6)} bis ${datum(bis).slice(0, 6)}`, `vom ${datum(von)} bis ${datum(bis)}`]); }
  return l;
}
/** Wer kein Büro ist, kennt nur seine eigenen Wochen : zuerst, wer dort mit ihm steht. */
function kollegen(welt) { const M = welt && welt.ma; if (!M || !Array.isArray(M.stamm)) return []; const ich = klein(M.name), da = (M.weeks || []).flatMap((w) => (w && w.blocks) || []).map((b) => klein(JSON.stringify((b && b.pers) || []))).filter((s) => ich && s.includes(ich)).join(" "); return M.stamm.map((m) => txt(m && m.name)).filter((n) => n && klein(n) !== ich).sort((a, b) => da.includes(klein(b)) - da.includes(klein(a))); }
/** Die Werte dieser Art : [Text des Knopfs, [Sätze zum Probieren, der beste zuerst]]. */
export function kandidaten(art, satz, b, { welt = null, jetzt = new Date() } = {}) {
  const heute = berlinTag(jetzt), W = woerterDerWelt(welt) || {}, ein = (w) => hinein(satz, w), namen = (l) => (l || []).map((x) => txt(x && x.name !== undefined ? x.name : x)).filter(Boolean), liste = inListe(b);
  const ding = (v) => { const m = /(?:^|\s)(?:rechnung|aufgabe|unterkunft|wohnung|haus|baustelle|projekt|fahrzeug|auto|beleg)(?![\p{L}])/iu.exec(satz); return [ein(v), ...(m ? [`${satz.slice(0, m.index + m[0].length)} ${v}${satz.slice(m.index + m[0].length)}`] : []), ein(`: ${v}`).replace(/\s+:/u, ":"), ein(`für ${v}`), ein(`von ${v}`)]; };
  if (art === "tag") return tageVor(heute).filter(([, , iso]) => wt(iso) !== 0 || !/werkstatt|tüv/iu.test(satz)).map(([t, w, iso]) => [t, [ein(w), ein(`am ${datum(iso)}`), ein(`ab ${datum(iso)}`)]]);
  if (art === "tagVorbei") return [["Heute", heute], ["Gestern", berlinTagPlus(heute, -1)], ...[2, 3, 4].map((n) => { const t = berlinTagPlus(heute, -n); return [`${WOCHENTAG[wt(t)]}, ${anzeigeTag(t).replace(/\.\d{4}$/u, ".")}`, t]; })].map(([t, iso]) => [t, [ein(`am ${datum(iso)}`), satz.replace(/\bstunden\b/iu, (x) => `${x} vom ${datum(iso)}`)]]);
  if (art === "zeitraum") return wochenVon(satz, heute).map(([t, w]) => [t, [ein(w), satz.replace(new RegExp(`\\s+(?:im\\s+|in\\s+)?(?:${MONATE.join("|")})(?![\\p{L}])`, "iu"), "") + ` ${w}`]]);
  if (art === "betrag") return [100, 200, 300, 500].map((n) => [`${euroGesagt(n, true)}`, [ein(`von ${euroGesagt(n)}`), ein(`${euroGesagt(n)}`)]]);
  if (art === "woche") return [0, -7, 7].map((n) => `KW ${isoWeek(new Date(`${berlinTagPlus(heute, n)}T12:00:00Z`))}`).map((x, i) => [`${["Diese Woche", "Letzte Woche", "Nächste Woche"][i]}, ${x}`, [ein(x), ein(`in ${x}`), ein(`für ${x}`)]]);
  if (art === "monat") { const l = [0, -1, 1].map((n) => { const d = new Date(Date.UTC(+heute.slice(0, 4), +heute.slice(5, 7) - 1 + n, 1)); return `${MONATE[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }); return l.map((x) => [x, [ein(`für ${x}`), ein(`im ${x}`), ein(`ab ${x}`)]]); }
  if (art === "uhrzeit") {
    const s = zeilenVon(b).filter(([k]) => k === "Schicht").map(([, w]) => txt(w))[0] || "", d = /\b\d{2}\.\d{2}\.\d{4}\b/u.exec(s), u = /(\d{2}):(\d{2})(?:\s*[–-]\s*(\d{2}:\d{2}))?/u.exec(s); if (!d || !u) return [];
    const Z = { acht: 8, neun: 9, zehn: 10, sechs: 6, sieben: 7, elf: 11, zwölf: 12 }, h = /(\d{1,2}|sechs|sieben|acht|neun|zehn|elf|zwölf)\s*(?:std|stunden?|h)(?![\p{L}])/iu.exec(satz), n = h ? Z[klein(h[1])] || +h[1] : 0;
    const plus = (min) => { const g = (+u[1] * 60 + +u[2] + min) % 1440; return `${String(Math.floor(g / 60)).padStart(2, "0")}:${String(g % 60).padStart(2, "0")}`; }, von = `${u[1]}:${u[2]}`, spaeter = (min) => { const [h1, m1] = u[3].split(":").map(Number), g = (h1 * 60 + m1 + min) % 1440; return `${String(Math.floor(g / 60)).padStart(2, "0")}:${String(g % 60).padStart(2, "0")}`; };   // wie im Plan, eine halbe und eine ganze Stunde länger : ist die Planzeit schon gemeldet, bleibt eine Wahl
    return [...new Set([...(n ? [plus(n * 60), plus(n * 60 + 30)] : []), ...(u[3] ? [u[3], ...(n ? [] : [spaeter(30), spaeter(60)])] : n ? [] : [plus(480), plus(510), plus(600)])])].map((bis) => [`${von} bis ${bis}${bis === u[3] ? " (wie im Plan)" : ""}`, [`Melde meine Ist-Zeiten für ${d[0]}: ${von} bis ${bis}`]]);
  }
  if (art === "person" || art === "mitWem") { const alle = namen(W.personen).length ? namen(W.personen) : kollegen(welt), da = [...new Set([...liste.filter((x) => !alle.length || alle.includes(x)), ...alle])]; return da.map((x) => [x, art === "mitWem" ? [ein(`mit ${x}`)] : [ein(x), ein(`für ${x}`), ein(`von ${x}`), `${x}: ${satz}`, `${x} fehlt heute`].slice(0, /fehlt|nicht da/iu.test(satz) ? 5 : 3)]); }
  if (art === "grund") return (/\bstunden\b/iu.test(satz) ? ["Zu wenig Stunden", "Das Ende stimmt nicht", "Die Pause stimmt nicht"] : ["Arzttermin", "Familie", "Termin beim Amt"]).map((x) => [x, [`${txt(satz).replace(/[\s.!?:]+$/u, "")}: ${x}`]]);
  if (art === "ort") return [...new Set([...liste, ...namen(W.baustellen)])].map((x) => [x, [ein(`in ${x}`), ein(`nach ${x}`), ein(`für ${x}`), ein(`auf ${x}`)]]);
  return liste.map((x) => [x, ding(x)]);
}
const zu = (b) => !b || !!b.blockiert || !!b.antwort || !b.auftrag, wissen = (b) => zeilenVon(b).filter(([, w]) => !/^fehlt$/iu.test(txt(w))).length;
/** Ist die Karte mit diesem Satz weiter? 2 : bereit ; 1 : dieser Wert steht, nur etwas anderes fehlt noch ; 0 : nein. */
function weiter(alt, neu, art) {
  if (!neu || neu.antwort || txt(neu.titel) !== txt(alt.titel)) return 0; if (!zu(neu)) return 2; const h = haltText(neu); if (!h || h === haltText(alt)) return 0; const a = fehlArt(h);
  return a && (a !== art || wissen(neu) > wissen(alt)) && a !== "liste" ? 1 : 0;
}
/** `lies(satz)` liest wie der Schirm. → [{ text, frage }], höchstens vier ; leer : die Karte bleibt, wie sie ist. */
export async function fehltKnoepfe(befehl, satz, { lies, welt = null, jetzt = new Date() } = {}) {
  if (!befehl || !befehl.blockiert || befehl.antwort || befehl.zusammen || (befehl.buero && befehl.buero.fremd) || (befehl.pruefungen || []).some((p) => p && p.fertig) || typeof lies !== "function") return [];
  const art = fehlArt(haltText(befehl)); if (!art) return []; const sicher = [], halb = []; let n = 0;
  let form = -1;   // die Satzform, die beim ersten Wert ging, zuerst
  for (const [text, saetze] of kandidaten(art, txt(satz), befehl, { welt, jetzt })) {
    if (sicher.length >= MAX || n >= PROBEN) break; let gut = 0;
    for (const i of [...saetze.keys()].sort((x, y) => (y === form) - (x === form))) { n += 1; let r; try { r = weiter(befehl, await lies(saetze[i]), art); } catch { r = 0; } if (r > gut) { gut = r; form = i; (r === 2 ? sicher : halb).push({ text, frage: saetze[i] }); } if (gut === 2) break; }
  }
  return (sicher.length ? sicher : halb.filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i)).slice(0, MAX);
}
/** Mitten im Satz gefragt (« azk linus stand jetz », « morgen ich arbeit oder frei », « resturlaub cleo ») : das ist die nächste Frage, kein Wert für die offene Karte. */
export const NEUE_FRAGE = /(?:^|\s)(?:oder (?:nicht|nein|frei|wie|was|doch|noch)|stand(?: jetzt?)?$|wieviel\p{L}*|wie viele?|welche[rsnm]?|resturlaub|zeitkonto|stundenkonto|adresse|telefonnummer)(?![\p{L}])|(?:^|\s)(?:wer|wo|wann|warum)$/iu;
/** Der Satz nennt jemand anderen als die Karte : er gehört nicht zu ihr (« weil Linus krank war » bleibt ein Grund). */
export function anderePerson(befehl, wert, art, welt) {
  if (art === "person" || art === "mitWem" || /^(?:weil|wegen|für|statt|mit)(?![\p{L}])/iu.test(wert)) return false; const da = klein(zeilenVon(befehl).filter(([k]) => /^(?:Person|Mitarbeiter|Für)/u.test(txt(k))).map(([, w]) => txt(w)).join(" ")); if (!da) return false;
  const worte = klein(wert).split(/[^\p{L}-]+/u); return ((woerterDerWelt(welt) || {}).personen || []).map((x) => klein(x && x.name !== undefined ? x.name : x).split(/\s+/u)).some((n) => n[0] && n[0].length > 2 && worte.includes(n[0]) && !da.includes(n[0]));
}
/** Sieht das wie ein Wert aus (« KW 52 », « Musterstadt », « am Freitag », « 300 Euro »), nicht wie eine Frage oder ein neuer Auftrag? */
export const istWert = (q) => { const s = txt(q).replace(/[.!\s]+$/u, ""); return !!s && s.split(/\s+/u).length < 7 && !/\?|^⇢/u.test(s) && !/^(?:ja|nein|nee|nö|ok|okay|doch|stopp?|abbrechen|danke|mach|und|wer|wen|wem|was|wie|wo|wohin|wann|warum|wieso|welche[rsnm]?|zeig|öffne|hat|hab|habe|haben|kann|darf|sind|gibts?|muss|soll|azk)(?![\p{L}])/iu.test(s) && !NEUE_FRAGE.test(s); };
const FORM = { woche: ["", "in ", "für "], tag: ["", "am ", "ab "], tagVorbei: ["am ", "vom ", ""], zeitraum: ["", "vom "], ort: ["in ", "nach ", "für ", "auf ", ""], person: ["", "für ", "von "], mitWem: ["mit ", ""], betrag: ["von ", ""], monat: ["für ", "im ", ""], grund: [": "], uhrzeit: ["von ", ""], liste: ["", "in ", "für ", "von ", ": "] };
/** Die Karte hat gefragt, die Person tippt nur den Wert : → der ganze Satz mit dem Wert, wenn die Karte damit weiterkommt ; sonst null (dann wird der Text wie immer gelesen). */
export async function wertAufKarte(befehl, satz, wert, { lies, welt = null } = {}) {
  if (befehl && !befehl.blockiert) return wertAufFertige(befehl, satz, wert, { lies, welt });
  if (!befehl || !befehl.blockiert || befehl.antwort || (befehl.buero && befehl.buero.fremd) || typeof lies !== "function" || !istWert(wert)) return null;
  const w = txt(wert).replace(/[.!\s]+$/u, ""), k = klein(w), knopf = (befehl.wahl || []).filter((x) => klein(x.text) === k || (k.length > 3 && klein(x.text).startsWith(k))); if (knopf.length === 1) return knopf[0].frage;
  const h = haltText(befehl), art = fehlArt(h) || "liste"; if (anderePerson(befehl, w, art, welt)) return null; const ort = ((woerterDerWelt(welt) || {}).baustellen || []).map((x) => txt(x && x.name !== undefined ? x.name : x)).filter((x) => k.length > 3 && klein(x).startsWith(k)), voll = ort.length === 1 ? ort[0] : w;
  const vor = /^(?:am|ab|vom|von|in|im|nach|für|auf|mit|bis|heute|morgen|gestern|übermorgen)(?![\p{L}])/iu.test(voll) ? ["", ": "] : [...new Set([...FORM[art], ...FORM.liste])]; let halb = null;
  for (const v of vor) { const s = (v === ": " ? `${txt(satz).replace(/[\s.!?:]+$/u, "")}: ${voll}` : hinein(satz, `${v}${voll}`)); let r; try { const neu = await lies(s); r = weiter(befehl, neu, art); if (!r && neu && !neu.antwort && txt(neu.titel) === txt(befehl.titel) && wissen(neu) > wissen(befehl)) r = 1; } catch { r = 0; } if (r === 2) return s; if (r === 1 && !halb) halb = s; }
  return halb;
}
const TAGWERT = "(?:heute|morgen|übermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?)", REIN = new RegExp(`^(?:(?:in |für |die )*(?:kw|kalenderwoche) ?\\d{1,2}|(?:am |ab |bis |für |erst )*${TAGWERT}|(?:um |ab )?\\d{1,2}(?::\\d{2}| uhr(?: \\d{2})?)|\\d+(?:[.,]\\d+)? ?(?:€|euro|stück))$`, "iu");
/** Die Karte ist fertig und wartet auf das Ja ; die Person sagt noch « KW 52 » oder « am Dienstag » : das meint diese Karte, nie eine ältere Frage. Steht es schon darauf, kommt dieselbe Karte wieder. */
async function wertAufFertige(befehl, satz, wert, { lies, welt }) {
  const w = txt(wert).replace(/[.!\s]+$/u, ""), k = klein(w), orte = ((woerterDerWelt(welt) || {}).baustellen || []).map((x) => klein(x && x.name !== undefined ? x.name : x)), ort = k.length > 3 && orte.filter((n) => n === k || n.startsWith(`${k} `)).length === 1; if (befehl.antwort || (befehl.buero && befehl.buero.fremd) || typeof lies !== "function" || !(REIN.test(w) || ort)) return null;
  const bild = (b) => klein(JSON.stringify(zeilenVon(b))), gut = (b) => !!b && !b.antwort && !b.blockiert && txt(b.titel) === txt(befehl.titel), nr = /kw|kalenderwoche/iu.test(w) ? Number(/\d{1,2}/.exec(w)[0]) : 0, lesen = async (s) => { try { return await lies(s); } catch { return null; } }; if (!nr && bild(befehl).includes(k)) return satz;
  for (const v of /^(?:am|ab|in|für|bis|um|heute|morgen|gestern|übermorgen)(?![\p{L}])/iu.test(w) ? [""] : nr || ort ? ["in ", "für ", ""] : ["", "am "]) {
    const s = hinein(satz, `${v}${w}`), neu = await lesen(s); if (!gut(neu)) continue; if (bild(neu) !== bild(befehl)) return s;
    if (nr) { const andere = await lesen(hinein(satz, `${v}KW ${nr > 1 ? nr - 1 : nr + 1}`)); if (gut(andere) && bild(andere) !== bild(befehl)) return s; }   // die Karte liest die Woche und zeigt sie schon
  }
  return null;
}
/** Dieselbe Quelle für alle Proben nur einmal lesen. */
export function einmalLesen(quellen) { const m = new Map(); return Object.fromEntries(Object.entries(quellen || {}).map(([k, f]) => [k, typeof f !== "function" ? f : (...a) => { const s = `${k}:${JSON.stringify(a)}`; if (!m.has(s)) m.set(s, f(...a)); return m.get(s); }])); }
