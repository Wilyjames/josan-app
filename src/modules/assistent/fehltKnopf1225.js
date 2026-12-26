// ============================================================
//  S5, 25.12.2026 (Chef : « Wily propose les valeurs manquantes en boutons, pas en question ouverte ») — WAS NOCH FEHLT, STEHT ALS KNOPF AUF DER KARTE.
//  « An welchem Tag? » : [Heute] [Morgen] [Montag, 28.12.] ; « Welche Rechnung? » : [UE-1] [UE-2] ; « Für wen? » : die Leute, bei denen es geht.
//  Ein Knopf trägt den GANZEN Satz mit dem Wert darin. Jeder Satz wird vorher wie ein getippter gelesen (`lies`) : steht nur da, wenn die Karte damit
//  weiterkommt. Hier wird nichts geschrieben ; nach dem Knopf kommt dieselbe Karte mit ihrem einen « Ja ».
// ============================================================
import { maReichB } from "./voll1224/maReichB1225.js"; import { maSagt } from "./voll1224/maSagt1226.js"; import { weiterKnoepfe } from "./voll1224/werMacht.js"; import { maReich, maZeug } from "./voll1224/maReich1225.js"; import { eigeneMeldung } from "./voll1224/aufgabeWahl1225.js"; import { euroGesagt } from "../../lib/format.js";
import { berlinTag, berlinTagPlus, anzeigeTag, isoWeek } from "../../lib/dates.js";
import { woerterDerWelt } from "../../lib/assistent/faktenraum.js"; import { BEGINN, EIGEN, FRAGT, korrigiert } from "./korrektur1224.js"; import { notfallStufe } from "./notfall1225.js"; import { smart1Satz } from "./voll1224/smart1Saetze1225.js"; import { ganzerGeldSatz } from "./voll1224/mundGeld1225.js"; import { ganzerAmtSatz } from "./voll1224/auftragAmt1225.js"; import { ganzerLohnSatz } from "./voll1224/lohnSaetze1225.js"; import { personenImSatz } from "./handelnEmpfaenger.js"; import { maVon } from "./handelnBueroHilfe.js"; import { fehltWort } from "../../lib/assistent/auftragAusSatz.js";

const txt = (x) => String(x ?? "").trim(), klein = (x) => txt(x).toLowerCase();
const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const wt = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
const MAX = 4, PROBEN = 60;

/** Der Grund, warum die Karte steht : die letzte Prüfung, die sie anhält. */
const ohneAuftrag = (b) => !!b && !b.auftrag && (b.fehlt || []).length > 0 && b.fehlt.every((f) => ["person", "zeit", "ort"].includes(f));
export const haltText = (b) => (ohneAuftrag(b) ? b.fehlt.map(fehltWort).join(" ") : txt(((b && b.pruefungen) || []).filter((p) => p && !p.laeuft && p.art !== "autonomie" && (p.art === "halt" || p.stand === "verweigert" || /\?|\bfehlt\b/u.test(txt(p.text)))).map((p) => p.text).join(" ")));
const kernVon = (t) => txt(t).split(/\bZum Beispiel\b|\bz\. B\./u)[0];
const ART = [
  ["uhrzeit", /\bvon wann bis wann hast du\b|\bdeine zeit\b/iu], ["mitWem", /\bmit wem\b/iu],
  ["tagVorbei", /\bwelcher tag ist falsch\b/iu], ["tag", /\ban welchem tag\b|\bwelche[rnm]? tag\b|\bbraucht\b[^.]*\b(?:einen|den) tag\b|\bab wann\b|\bden beginn\b|\bseit wann\b|\bes fehlt (?:ein|der) tag\b/iu], ["woche", /\bin welcher woche\b|\bwelche woche\b|\bbraucht\b[^.]*\bdie woche\b/iu], ["kunde", /\bbraucht\b[^.]*\bden kunden\b/iu],
  ["zeitraum", /\bvon wann bis wann\b|\bwelcher zeitraum\b|\bbraucht\b[^.]*\bden zeitraum\b|\bbraucht\b[^.]*\bdie (?:tage|nächte)\b/iu],
  ["betrag", /\bwie viel brauchst du\b|\bwelcher betrag\b/iu], ["monat", /\bwelcher monat\b|\bbraucht\b[^.]*\bden (?:ersten )?monat\b/iu],
  ["person", /\bfür wen\b|\bwer fehlt\b|\bwen soll\b|\bbraucht\b[^.]*\b(?:die|eine|genau eine) person(?:en)?\b|\bes fehlt ein name\b|\bempfänger unbekannt\b|\bnenn\b[^.]*\bperson\b/iu],
  ["ort", /\b(?:auf|für) welche baustelle\b|\bbraucht\b[^.]*\bbaustelle\b|\bes fehlt eine baustelle\b|\bwelches team\b/iu], ["fahrzeug", /\bwelches fahrzeug\b|\bbraucht\b[^.]*\b(?:kennzeichen|fahrzeug)\b/iu], ["abteilung", /\bfehlt die abteilung\b/iu],
  ["grund", /\bwarum möchtest du tauschen\b|\bwas stimmt nicht\b/iu], ["liste", /\bwelche[rns]?\b[^?]*\?|\bbraucht\b/iu],
];
export const fehlArt = (halt) => { const k = kernVon(halt); if (!k) return null; if (/von wann bis wann(?! hast du)/iu.test(k) && !/deine zeit/iu.test(k)) return "zeitraum"; return arten(k)[0] || null; };
/** Alles, was die Karte nennt, in der Reihenfolge des Fragens : zuerst wer, dann worauf, dann wann. */
const arten = (k) => { const l = ART.filter(([, re]) => re.test(k)).map(([a]) => a), vor = /\bbraucht\b/iu.test(k) ? ["person", "ort", "kunde", "fahrzeug"].filter((a) => l.includes(a)) : []; return [...vor, ...l.filter((a) => !vor.includes(a))]; };

/** Der Wert kommt vor « : … » oder « weil … », sonst ans Ende. */
const hinein = (satz, wert) => { const s = txt(satz).replace(/[\s.!?]+$/u, ""), m = /^(.*?)(\s*:\s.*|,?\s+weil\s.*)$/isu.exec(s); return m ? `${m[1]} ${wert}${m[2]}` : `${s} ${wert}`; };
/** « eine Person », « einer Baustelle », « eines Autos » im Satz der App : dort gehört der Wert hin. */
const PLATZ = { person: "(?:eine[rnms]?|die|der)\\s+(?:ausgefallenen?\\s+|neuen?\\s+)?(?:person|autos)|mehrere\\s+personen(?:\\s+und\\s+nächte)?", ort: "(?:eine[rnms]?|die|der|dem|den|seiner|dieselbe|in)\\s+(?:baustelle|auftrags?|team|zeile|projekts?)", fahrzeug: "ein(?:em|en|es)?\\s+(?:fahrzeug|auto)s?", kunde: "eine[nm]?\\s+kunden?", woche: "eine[r]?\\s+(?:kalender)?woche", abteilung: "eine[r]?\\s+(?:andere\\s+)?abteilung", tag: "eine[mn]\\s+(?:anderen\\s+)?tag", zeitraum: "eine[r]?\\s+(?:woche|kalenderwoche)|mehrere\\s+tage" };
const DAVOR = /^(.*\S)(\s+(?:vor|an|ein|ab|zu|aus|auf|zurück|um|mit|durch|fest|nach|zusammen))[\s.!?]*$/isu;
function anPlatz(art, satz, wert) {
  const s = txt(satz).replace(/[\s.!?]+$/u, ""), l = [], P = PLATZ[art === "liste" ? "ort" : art];
  if (P) { const re = new RegExp(`(^|\\s)(?:(für|zu|auf|in|aus|an|nach|bei|von)\\s+)?(${P})(?![\\p{L}])`, "iu"), m = re.exec(s); if (m) { const mit = (w) => `${s.slice(0, m.index)}${m[1]}${w}${s.slice(m.index + m[0].length)}`; if (m[2]) l.push(mit(`${m[2]} ${wert}`), mit(`in ${wert}`)); l.push(...(art === "fahrzeug" ? [mit(`das Fahrzeug ${wert}`), mit(wert)] : art === "abteilung" ? [mit(`der ${wert}`), mit(`die ${wert}`), mit(wert)] : art === "person" ? [mit(`von ${wert}`), mit(wert)] : [mit(wert), mit(`für ${wert}`), mit(`von ${wert}`)])); } }
  const d = DAVOR.exec(s); if (d && !/\s:\s|:/u.test(s)) l.push(...(art === "person" || art === "liste" || art === "ort" ? ["für ", "von ", "zu ", ""] : ["", "für "]).map((v) => `${d[1]} ${v}${wert}${d[2]}`));
  return [...new Set(l)];
}
const datum = (iso) => iso.split("-").reverse().join(".");
const zeilenVon = (b) => ((b && b.entwurf && b.entwurf.zeilen) || []).filter((z) => Array.isArray(z) && txt(z[1]));
const inListe = (b) => zeilenVon(b).filter(([k, w]) => !/^(?:Person|Antrag|Schicht|Satz|Was|Tag|Grund|Zeitraum|Betrag|Woche|Projekt|Nummer|Kunde|Los|Baustelle|Auftrag|Abweichung|Fahrzeug|Sprache in der App|Gilt für den Kunden)$/u.test(txt(k)) && !/fehlt|^keine?\b|noch keins/iu.test(txt(w)))
  .flatMap(([, w]) => txt(w).split(/\s+·\s+|,\s+(?=\p{Lu})/u)).map(txt).filter((w) => w && !/^(?:und\s+)?\d+\s+weitere$/iu.test(w));
function tageVor(heute) { const l = [["Heute", "heute", heute], ["Morgen", "morgen", berlinTagPlus(heute, 1)]]; for (let i = 2; i < 8; i += 1) { const t = berlinTagPlus(heute, i); l.push([`${WOCHENTAG[wt(t)]}, ${anzeigeTag(t).replace(/\.\d{4}$/u, ".")}`, `am ${datum(t)}`, t]); } return l; }
function wochenVon(satz, heute) {
  const m = MONATE.findIndex((x) => new RegExp(`(?:^|[^\\p{L}])${x}(?![\\p{L}])`, "iu").test(satz)); let t = berlinTagPlus(heute, ((8 - wt(heute)) % 7) || 7); const l = [];
  if (m >= 0) { const j = +heute.slice(0, 4) + (m + 1 < +heute.slice(5, 7) ? 1 : 0), erst = `${j}-${String(m + 1).padStart(2, "0")}-01`; let e = erst; while (wt(e) !== 1) e = berlinTagPlus(e, 1); if (e > t) t = e; }
  for (let i = 0; i < 4; i += 1) { const von = berlinTagPlus(t, i * 7), bis = berlinTagPlus(von, 4); l.push([`${m < 0 && i === 0 ? "Nächste Woche, " : ""}${datum(von).slice(0, 6)} bis ${datum(bis).slice(0, 6)}`, `vom ${datum(von)} bis ${datum(bis)}`]); }
  return l;
}
/** Krank ist man meist ab heute : die nahen Tage stehen vor den Wochen. */
function krankTage(heute) { const fr = berlinTagPlus(heute, (5 - wt(heute) + 7) % 7), l = [["Nur heute", heute], ["Heute und morgen", berlinTagPlus(heute, 1)], ...(fr > berlinTagPlus(heute, 1) ? [[`Bis Freitag, ${datum(fr).slice(0, 6)}`, fr]] : [])]; return l.map(([t, bis]) => [t, `vom ${datum(heute)} bis ${datum(bis)}`]); }
/** Wer kein Büro ist, kennt nur seine eigenen Wochen : zuerst, wer dort mit ihm steht. */
function kollegen(welt) { const M = welt && welt.ma; if (!M || !Array.isArray(M.stamm)) return []; const ich = klein(M.name), da = (M.weeks || []).flatMap((w) => (w && w.blocks) || []).map((b) => klein(JSON.stringify((b && b.pers) || []))).filter((s) => ich && s.includes(ich)).join(" "); return M.stamm.map((m) => txt(m && m.name)).filter((n) => n && klein(n) !== ich).sort((a, b) => da.includes(klein(b)) - da.includes(klein(a))); }
/** Die Werte dieser Art : [Text des Knopfs, [Sätze zum Probieren, der beste zuerst]]. */
export function kandidaten(art, satz, b, { welt = null, jetzt = new Date() } = {}) {
  const heute = berlinTag(jetzt), W = woerterDerWelt(welt) || {}, ein = (w) => hinein(satz, w), namen = (l) => (l || []).map((x) => txt(x && x.name !== undefined ? x.name : x)).filter(Boolean), liste = inListe(b);
  const ding = (v) => { const m = /(?:^|\s)(?:rechnung|aufgabe|unterkunft|wohnung|haus|baustelle|projekt|fahrzeug|auto|beleg)(?![\p{L}])/iu.exec(satz); return [ein(v), ...(m ? [`${satz.slice(0, m.index + m[0].length)} ${v}${satz.slice(m.index + m[0].length)}`] : []), ein(`: ${v}`).replace(/\s+:/u, ":"), ein(`für ${v}`), ein(`von ${v}`)]; };
  if (art === "tag") return tageVor(heute).filter(([, , iso]) => wt(iso) !== 0 || !/werkstatt|tüv/iu.test(satz)).map(([t, w, iso]) => [t, [ein(w), ein(`am ${datum(iso)}`), ein(`ab ${datum(iso)}`)]]);
  if (art === "tagVorbei") return [["Heute", heute], ["Gestern", berlinTagPlus(heute, -1)], ...[2, 3, 4].map((n) => { const t = berlinTagPlus(heute, -n); return [`${WOCHENTAG[wt(t)]}, ${anzeigeTag(t).replace(/\.\d{4}$/u, ".")}`, t]; })].map(([t, iso]) => [t, [ein(`am ${datum(iso)}`), satz.replace(/\bstunden\b/iu, (x) => `${x} vom ${datum(iso)}`)]]);
  if (art === "zeitraum") return [...(/krank/iu.test(satz) ? krankTage(heute) : []), ...wochenVon(satz, heute)].map(([t, w]) => [t, [ein(w), satz.replace(new RegExp(`\\s+(?:im\\s+|in\\s+)?(?:${MONATE.join("|")})(?![\\p{L}])`, "iu"), "") + ` ${w}`]]);
  if (art === "betrag") return [100, 200, 300, 500].map((n) => [`${euroGesagt(n, true)}`, [ein(`von ${euroGesagt(n)}`), ein(`${euroGesagt(n)}`)]]);
  if (art === "woche") return liste.some((x) => /^KW \d/u.test(x)) ? liste.filter((x) => /^KW \d/u.test(x)).map((x) => [x, [ein(`in ${x}`), ein(x)]]) : [0, -7, 7].map((n) => `KW ${isoWeek(new Date(`${berlinTagPlus(heute, n)}T12:00:00Z`))}`).map((x, i) => [`${["Diese Woche", "Letzte Woche", "Nächste Woche"][i]}, ${x}`, [ein(x), ein(`in ${x}`), ein(`für ${x}`)]]);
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
  if (art === "fahrzeug") return [...new Set([...((((welt || {}).data || {}).fuhrpark || {}).fahrzeuge || []).map((f) => txt(f && f.kennzeichen)).filter(Boolean), ...liste.map((x) => (/(?:\b|\B(?=[äöüÄÖÜ]))[A-ZÄÖÜ]{1,3}-[A-Z]{1,2} ?\d{1,4}\b/u.exec(x) || [""])[0]).filter(Boolean)])].map((x) => [x, [ein(`für ${x}`), ein(x)]]);
  if (art === "kunde") return [...new Set([...liste, ...namen(W.kunden)])].map((x) => [x, [ein(`für ${x}`), ein(`vom Kunden ${x}`)]]);
  if (art === "abteilung") return ["Einsatzleitung", "Verwaltung", "Lohnbuchhaltung", "Koordination"].map((x) => [x, [ein(`der ${x}`), ein(`für die ${x}`)]]);
  return liste.map((x) => [x, /:\s/u.test(x) ? [...ding(x), ...anPlatz(art, satz, x.split(/:\s/u)[0]), ein(`zu ${x.split(/:\s/u)[0]}`)] : ding(x)]);
}
/** Der Wert, wie er im Knopf steht, erst an seinem Platz im Satz, dann in den Formen von oben. */
const formen = (art, satz, text, saetze) => { const wert = art === "zeitraum" ? (/\bvom \d.*$/u.exec(saetze[0]) || [""])[0] : art === "woche" ? (/KW \d+$/u.exec(text) || [""])[0] : art === "tag" ? (/(?:am \d\S*|heute|morgen)$/u.exec(saetze[1] || "") || [""])[0] : ["person", "ort", "fahrzeug", "kunde", "abteilung", "liste"].includes(art) ? text : ""; return [...new Set([...(wert ? anPlatz(art, satz, wert) : []), ...saetze])]; };
const zu = (b) => !b || !!b.blockiert || !!b.antwort || !b.auftrag, wissen = (b) => zeilenVon(b).filter(([, w]) => !/^fehlt$/iu.test(txt(w))).length;
/** Ist die Karte mit diesem Satz weiter? 2 : bereit ; 1 : dieser Wert steht, nur etwas anderes fehlt noch ; 0 : nein. */
function weiter(alt, neu, art, wert = "") {
  if (!neu || neu.antwort || txt(neu.titel) !== txt(alt.titel)) return 0; if (!zu(neu)) return 2; const h = haltText(neu); if (!h) return 0; if (h === haltText(alt)) return wissen(neu) > wissen(alt) ? 1 : 0; const a = fehlArt(h);
  if (a && (a !== art || wissen(neu) > wissen(alt)) && a !== "liste") return 1;
  return /\?|\bWily braucht\b|\bZum Beispiel\b|\bEs fehlt\b/iu.test(h) && wert && zeilenVon(neu).some(([, w]) => klein(w).includes(klein(wert))) && wissen(neu) >= wissen(alt) ? 1 : 0;   // der Wert steht auf der Karte, gefragt ist nur noch der Rest
}
/** `lies(satz)` liest wie der Schirm. → [{ text, frage }], höchstens vier ; leer : die Karte bleibt, wie sie ist. */
export async function fehltKnoepfe(befehl, satz, { lies, welt = null, kontext = null, jetzt = new Date() } = {}) {
  if (!befehl || !(befehl.blockiert || ohneAuftrag(befehl)) || befehl.antwort || befehl.zusammen || (befehl.buero && befehl.buero.fremd) || (befehl.pruefungen || []).some((p) => p && p.fertig) || typeof lies !== "function") return [];
  if ((befehl.wahl || []).length) return befehl.wahl;   // Z0 26.12 : die Karte bringt ihre Wege selbst mit (Stunden auf einer anderen Baustelle, Tausch mit gesagtem Ziel)
  if (/ob sie für den Auftraggeber wesentlich ist/u.test(haltText(befehl))) { const z = Object.fromEntries(zeilenVon(befehl)), ort = txt(z.Abweichung).split(": ")[0], s = klein(z.Schwere), f = (x) => `Bewerte die Abweichung in ${ort} als ${x}`; if (ort && !/^fehlt$/iu.test(ort)) return (["gering", "mittel", "hoch"].includes(s) ? [`${s} und wesentlich`, `${s} und nicht wesentlich`] : ["gering und nicht wesentlich", "mittel und nicht wesentlich", "hoch und wesentlich"]).map((x) => ({ text: `${x[0].toUpperCase()}${x.slice(1)}`, frage: f(x) })); }   // MA-3 25.12 : der Knopf « Hoch » fragte dasselbe noch einmal
  { const w = weiterKnoepfe(haltText(befehl), { satz: txt(satz), kontext, jetzt }); if (w.length) return w; }   // das Profil darf es nicht : an wen es geht, als Knopf
  const schicht = /An diesem Tag hast du eine Schicht/u.test(haltText(befehl)) ? /(\d{1,2})\.(\d{1,2})\./u.exec(txt((zeilenVon(befehl).find(([k]) => k === "Schicht") || [])[1])) : null; if (schicht) return [{ text: "Diese Schicht absagen", frage: `Ich kann am ${schicht[1]}.${schicht[2]}. nicht kommen` }];   // MA-3 25.12 : die Karte fragt danach den Grund
  const steht = (re) => zeilenVon(befehl).some(([k, w]) => re.test(txt(k)) && !/^fehl(?:t|en)$|^nicht genannt$/iu.test(txt(w))), GEFUNDEN = { person: /^(?:Person|Personen|Bekommt)$/u, ort: /^(?:Baustelle|Auftrag|Projekt)$/u, fahrzeug: /^Fahrzeug$/u, kunde: /^Kunde$/u, zeitraum: /^Zeitraum$/u, tag: /^Tag$/u };
  for (const art of new Set([fehlArt(haltText(befehl)), ...arten(kernVon(haltText(befehl)))].filter(Boolean))) {
    if (/\bbraucht\b/iu.test(haltText(befehl)) && GEFUNDEN[art] && steht(GEFUNDEN[art])) continue;   // das steht schon auf der Karte : nach dem Nächsten fragen
    const sicher = [], halb = []; let form = "", n = 0, werte = 0;   // die Satzform, die beim ersten Wert ging, zuerst
    for (const [text, roh] of kandidaten(art, txt(satz), befehl, { welt, jetzt })) {
      if (sicher.length >= MAX || halb.length >= 3 * MAX || n >= PROBEN || (werte >= 12 && !sicher.length && !halb.length)) break; werte += 1; let gut = 0; const saetze = formen(art, satz, text, roh), form0 = (x) => x.replace(text, "\u0000");
      for (const s of [...saetze].sort((x, y) => (form0(y) === form) - (form0(x) === form))) { n += 1; let r; try { r = weiter(befehl, await lies(s), art, art === "liste" ? text.split(/:\s/u)[0] : ["person", "ort", "kunde", "fahrzeug", "abteilung"].includes(art) ? text : ""); } catch { r = 0; } if (r > gut) { gut = r; form = form0(s); (r === 2 ? sicher : halb).push({ text, frage: s }); } if (gut === 2) break; }
    }
    const da = sicher.length ? sicher : halb.filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i); if (da.length) return da.slice(0, MAX);
  }
  return [];
}
// ---- A5 25.12 : DIE ANTWORT AUF EINE KARTE, GETIPPT ODER GESPROCHEN -------------------------------------------------------------
/** « Welcher Text? » : « treffpunkt ist um sechs » gehört auf die Karte und ist keine neue Frage. Eine Frage, ein neuer Auftrag, ein Notfall, ein Ja, ein Nein oder ein Gruß ist nie die fehlende Angabe. */
const KLEINES = /^(?:ja|nein|nee|nö|ok(?:ay)?|gut|danke\S*|vielen\s+dank|hallo|hey|hi|moin|tschüss|stopp?|halt|abbrechen|zurück|weiter|hilfe|egal|weiß\s+(?:ich\s+)?nicht|keine\s+ahnung|vergiss\s+(?:es|das)|lass(?:\s+(?:es|das))?|mach(?:\s+(?:das|es))?|.*\brückgängig\b.*|lies\b.*|(?:das\s+)?noch\s*mal(?:\s+.*)?|wiederhol\S*(?:\s+.*)?|lauter|leiser|feierabend)(?:\s+bitte)?[\s.!]*$/iu;
/** ZWILLING-SMART-1 25.12 : « Hör mal beim Fuhrpark nach, ob … » ist ein ganzer eigener Auftrag, auch wenn noch eine Karte auf etwas wartet. */
const eigenerAuftrag = (s, welt = null) => txt(s).split(/\s+/u).length > 3 && !!(smart1Satz(s, { welt }) || {}).satz;
export function wartetAufAngabe(x) { const b = x && x.befehl; return !!b && x.stand === "offen" && !b.zusammen && !b.antwort && !(b.buero && b.buero.fremd) && (!!b.blockiert || ohneAuftrag(b)) && !(b.pruefungen || []).some((p) => p && (p.fertig || p.laeuft)) && /\?|\bWily braucht\b|\bZum Beispiel\b|\b[Ee]s fehlt\b|\bNenn\b|\bEmpfänger unbekannt\b/u.test(haltText(b)); }
/** « Wie heißt die neue Adresse? » : « falk und lasse tauschen die betten » ist keine. */
const keineAdresse = (b, s) => /neue Adresse/u.test(haltText(b)) && !/\d|stra(?:ß|ss)e|str\.|weg\b|platz|allee|gasse|ufer|bahnhof|hof\b|ring\b|damm\b/iu.test(s);
/** App des Mitarbeiters : ein Satz, der seine eigene Karte hat, ist nie der Rest der Karte davor (« urlaub vom 11.1. bis 15.1. » nach einem Unfall). */
export const neueBitteMa = (q, welt) => !!(welt && welt.ma) && (!!maReich(q, { ...maZeug({ welt }), nurRegel: true }) || eigeneSacheMa(q));
/** MA-3 26.12 (App) : « krank bis freitag schein kommt », « bin wieder da ab montag », « nummer vom teamleiter » hingen am Tausch davor. Ein Grund bleibt ein Grund : « bin krank », « muss zum Arzt ». */
const KRANK_JETZT = /^(?:ich\s+)?(?:bin\s+)?krank(?:geschrieben)?\s+(?:bis|ab|seit|von|vom|heute|morgen)\s|^(?:ich\s+bin\s+)?(?:mein\s+)?(?:rücken|knie|schulter|fuß|bein|arm|hand)\s+(?:ist\s+)?(?:kaputt|verrenkt|verstaucht)(?!\p{L})/iu;
const eigeneSacheMa = (q) => { const s = txt(q), w = s.split(/\s+/u).length; if (/^(?:die\s+|meine?\s+)?(?:handy|telefon)?(?:nummer|adresse)\s+(?:vom|von|der|des)\s/iu.test(s) && !/\d/u.test(s)) return true; if (KRANK_JETZT.test(s)) return true; if (w < 4) return false; const b = maReichB(s), g = maSagt(s); return typeof b === "string" && /^Ich bin (?:.*\s)?krank/u.test(b) || !!g && !(/^Schreib der Disposition: /u.test(g) && /(?:arzt|termin|amt|behörde|kita|schule)/iu.test(s)); };
export function istAngabe(q, x, { welt = null, ordre = null } = {}) {
  if (/(?:^|\s)ich\s+bestätige(?!\p{L})|^(?:ja|jo|ok|okay|passt)[\s,]+(?!(?:weil|wegen|denn|am|um|ab|bis|für|in|mit)(?!\p{L}))\S+(?:\s+\S+){2,}/iu.test(txt(q))) return false;   // MA-1 25.12 (S5) : « ja, den Montag nehme ich » wurde der Grund einer Absage
  if (EIGENER_SATZ(txt(q).replace(/[.!\s]+$/u, "")) && /beginn|tag|wann|betrag|uhr|bis/iu.test(haltText(x && x.befehl))) return false;
  if (eigeneMeldung(q, x)) return false;   // A5 25.12 : « material fehlt » ist kein Grund für den Tausch
  const s = txt(q); if (!wartetAufAngabe(x) || !s || s.length > 400 || KLEINES.test(s) || FRAGT.test(s) || NEUE_FRAGE.test(s) || EIGEN.test(s) || (BEGINN.exec(s) || [""])[0] || notfallStufe(s) || /^schreib\S*\s/iu.test(s) || eigenerAuftrag(s, welt)) return false;
  if (/^Wie viel\b|\bBetrag\b.*\?/u.test(haltText(x.befehl)) && !/\d|zwei|drei|vier|fünf|hundert|tausend|weil|wegen|für/iu.test(s)) return false;   // MA-1 25.12 : « Wie viel brauchst du? » schluckte « ich brauche eine Kopie von meinem Vertrag »
  if (/steht mit dir auf keiner Baustelle/u.test(haltText(x.befehl)) || neueBitteMa(s, welt)) return false;
  if (keineAdresse(x.befehl, s) || korrigiert(s, x, { welt })) return false;   // diesen Weg kennt korrektur1224.js schon
  if (x.befehl && x.befehl.buero && ganzerGeldSatz(s, { welt })) return false;   // Z2 25.12 : « der LN … braucht eine Korrektur » hing an der Frage davor
  if (x.befehl && x.befehl.buero && ganzerAmtSatz(s, { welt, ordre })) return false;   // K7 25.12 : « BÜP-Schein Joris ist ungültig » wurde der Grund der Karte davor
  if (x.befehl && x.befehl.buero && neuerAuftrag(s, x.befehl, welt)) return false;   // A6 25.12 : die Pfändung des einen stand als Grund auf der Karte der anderen
  if (/^(?:Von wann|Ab wann|Ab welchem Tag|An welchem Tag|Welcher Tag|Für welchen Tag|Um wie viel Uhr)/iu.test(haltText(x.befehl)) && s.split(/\s+/u).length > 3 && !/\d|tag(?!\p{L}*buch)|woche|monat|morgen|heute|gestern|früh|abend|mittag|nacht|uhr|halb|viertel|bis|ab\s|ende|anfang|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|silvester|neujahr|weihnacht|ostern|(?:^|\s)(?:ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)/iu.test(s)) return false;   // MA-3 25.12 (Z0) : « die bestellten akkus sind nie gekommen » ist kein Zeitraum für den Urlaub davor
  return !(ordre && ordre(s));
}
export const neuerAuftrag = (s, befehl, welt) => ganzerLohnSatz(s, { welt }) || fremderAuftrag(s, befehl, welt);
/** Ein Satz mit einer anderen Person und einem Befehl darin gehört nicht auf diese Karte ; außer sie fragt gerade nach einer Person. */
function fremderAuftrag(s, befehl, welt) {
  if (s.split(/\s+/u).length < 6 || !/(?:^|[\s,])(?:trag|buch|gib|nimm|mach|schreib|zieh|lösch|änder|stell|setz|hol|schick|heb|lehn|korrigier|notier|genehmig|meld|bestell|such|frag|sag)e?(?!\p{L})/iu.test(s) || /\bwe[rnm]\b|person|mitarbeiter|fahrer/iu.test(haltText(befehl))) return false;
  const auf = klein(zeilenVon(befehl).map((z) => z.join(" ")).join(" ")), l = personenImSatz(s, maVon(welt)).personen.map((p) => klein(p.name)); return l.length > 0 && l.every((n) => !auf.includes(n)) && /./u.test(auf);
}
const worteVon = (s) => klein(s).split(/[^\p{L}\d]+/u).map((w) => w.replace(/^0+(?=\d)/u, "")).filter((w) => /^\d+$/u.test(w) || w.length > 3);
/** Der ganze Auftrag mit der Angabe darin, vorher gelesen wie getippt ; `null` : die Karte kommt damit nicht weiter, der Satz geht seinen eigenen Weg. */
async function angabeSatz(q, befehl, satz, { lies } = {}) {
  const ende = (t) => (/\d\.\d{1,2}\.$/u.test(t) ? t : t.replace(/[\s.!]+$/u, "")), r = ende(txt(q)), s = txt(satz).replace(/[\s.!?]+$/u, ""), i = s.search(/:\s/u), kopf = i > 0 ? s.slice(0, i) : s, text = i > 0 ? s.slice(i + 1).trim() : "", halt = haltText(befehl), arten0 = [...new Set([fehlArt(halt), ...arten(kernVon(halt))].filter(Boolean))];
  const geld = /betrag|stundensatz|preis|kosten/iu.test(halt) && !/€|euro/iu.test(r) ? r.replace(/(^|[^\d.,])(\d{1,5}(?:[.,]\d{1,2})?)(?![\d.,]|\s*uhr)/u, (_, v, z) => `${v}${euroGesagt(z, true)}`) : r;
  const formen0 = (w) => [...(text ? [`${kopf}: ${text}, ${w}`, `${kopf} ${w}: ${text}`] : [`${kopf}: ${w.charAt(0).toUpperCase()}${w.slice(1)}`]), ...arten0.flatMap((a) => anPlatz(a, kopf, w).map((k) => (text ? `${k}: ${text}` : k))), ...(text ? [] : [`${kopf} ${w}`, `${kopf} für ${w}`])];
  const m = new Set(worteVon(r)); let best = null, wert = 0;
  for (const f of [...new Set([...formen0(r), ...(geld === r ? [] : formen0(geld))])].slice(0, 28)) {
    const n = await lies(f).catch(() => null); if (!n || n.antwort || txt(n.titel) !== txt(befehl.titel)) continue;
    const da = new Set(worteVon(zeilenVon(n).map((z) => z.join(" ")).join(" "))), teil = m.size ? [...m].filter((w) => da.has(w)).length / m.size : 0, plus = wissen(n) - wissen(befehl), fertig = !zu(n);
    if (!(teil > 0 || plus > 0) || (!fertig && plus <= 0 && haltText(n) === halt && !(teil === 1 && JSON.stringify(zeilenVon(n)) !== JSON.stringify(zeilenVon(befehl))))) continue;
    const p = (fertig ? 10 : 0) + 3 * Math.max(0, plus) + 2 * teil; if (p > wert) { wert = p; best = f; } if (fertig && teil === 1) break;
  }
  return best;
}
/** Mitten im Satz gefragt (« azk linus stand jetz », « morgen ich arbeit oder frei », « resturlaub cleo ») : das ist die nächste Frage, kein Wert für die offene Karte. */
export const NEUE_FRAGE = /^(?:krieg\p{L}*|bekomm\p{L}*|hab\p{L}*|darf|kann|muss|soll\p{L}*|bin)\s+(?:ich|wir)(?![\p{L}])|(?:^|\s)(?:oder (?:nicht|nein|frei|wie|was|doch|noch)|stand(?: jetzt?)?$|wieviel\p{L}*|wie viele?|welche[rsnm]?|resturlaub|zeitkonto|stundenkonto|adresse|telefonnummer)(?![\p{L}])|(?:^|\s)(?:wer|wo|wann|warum)$/iu;
/** Der Satz nennt jemand anderen als die Karte : er gehört nicht zu ihr (« weil Linus krank war » bleibt ein Grund). */
export function anderePerson(befehl, wert, art, welt) {
  if (art === "person" || art === "mitWem" || /^(?:weil|wegen|für|statt|mit)(?![\p{L}])/iu.test(wert)) return false; const da = klein(zeilenVon(befehl).filter(([k]) => /^(?:Person|Mitarbeiter|Für)/u.test(txt(k))).map(([, w]) => txt(w)).join(" ")); if (!da) return false;
  const worte = klein(wert).split(/[^\p{L}-]+/u); return ((woerterDerWelt(welt) || {}).personen || []).map((x) => klein(x && x.name !== undefined ? x.name : x).split(/\s+/u)).some((n) => n[0] && n[0].length > 2 && worte.includes(n[0]) && !da.includes(n[0]));
}
/** Sieht das wie ein Wert aus (« KW 52 », « Musterstadt », « am Freitag », « 300 Euro »), nicht wie eine Frage oder ein neuer Auftrag? */
/** S1 25.12 : « Cleo soll am Montag nicht arbeiten » ist ein eigener Auftrag und kein Wert (es wurde der Beginn des Stundensatzes davor). */
const EIGENER_SATZ = (s) => s.split(/\s+/u).length >= 5 && /^\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?\s+(?:soll|will|möchte|muss|braucht)\s/u.test(s) && /(?:heute|morgen|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|woche|\d)(?!\p{L})/iu.test(s) && /\s(?:nicht\s+)?(?:arbeiten|kommen|fahren|haben|frei|machen|mitfahren|raus|weg|bleiben|gehen)$/iu.test(s);
export const istWert = (q) => { const s = txt(q).replace(/[.!\s]+$/u, ""); return !!s && !EIGENER_SATZ(s) && !eigeneMeldung(s, null) && !eigenerAuftrag(s) && s.split(/\s+/u).length < 7 && !/\?|^⇢/u.test(s) && !/^(?:ja|nein|nee|nö|ok|okay|doch|stopp?|abbrechen|danke|mach|und|wer|wen|wem|was|wie|wo|wohin|wann|warum|wieso|welche[rsnm]?|zeig|öffne|hat|hab|habe|haben|kann|darf|sind|gibts?|muss|soll|azk)(?![\p{L}])/iu.test(s) && !NEUE_FRAGE.test(s); };
const FORM = { woche: ["", "in ", "für "], tag: ["", "am ", "ab "], tagVorbei: ["am ", "vom ", ""], zeitraum: ["", "vom "], ort: ["in ", "nach ", "für ", "auf ", ""], person: ["", "für ", "von "], mitWem: ["mit ", ""], betrag: ["von ", ""], monat: ["für ", "im ", ""], grund: [": "], uhrzeit: ["von ", ""], liste: ["", "in ", "für ", "von ", ": "] };
/** Die Karte hat gefragt, die Person tippt nur den Wert : → der ganze Satz mit dem Wert, wenn die Karte damit weiterkommt ; sonst null (dann wird der Text wie immer gelesen). */
export async function wertAufKarte(befehl, satz, wert, { lies, welt = null, angabe = false, kurz = true } = {}) {
  if (angabe) { const neu = typeof lies === "function" && !NEUE_FRAGE.test(txt(wert)) && !anderePerson(befehl, txt(wert), fehlArt(haltText(befehl)) || "liste", welt) ? await angabeSatz(wert, befehl, satz, { lies }).catch(() => null) : null; if (neu || !kurz) return neu; }   // A5 : auch « treffpunkt ist um sechs », nicht nur der nackte Wert
  if (befehl && !befehl.blockiert) return wertAufFertige(befehl, satz, wert, { lies, welt });
  if (!befehl || !befehl.blockiert || befehl.antwort || (befehl.buero && befehl.buero.fremd) || typeof lies !== "function" || !istWert(wert) || keineAdresse(befehl, wert)) return null;
  const w = txt(wert).replace(/[.!\s]+$/u, ""), k = klein(w), knopf = (befehl.wahl || []).filter((x) => klein(x.text) === k || (k.length > 3 && klein(x.text).startsWith(k))); if (knopf.length === 1) return knopf[0].frage;
  const h = haltText(befehl), art = fehlArt(h) || "liste"; if (anderePerson(befehl, w, art, welt)) return null; const ort = ((woerterDerWelt(welt) || {}).baustellen || []).map((x) => txt(x && x.name !== undefined ? x.name : x)).filter((x) => k.length > 3 && klein(x).startsWith(k)), voll = ort.length === 1 ? ort[0] : w;
  // A5 25.12 : « Lohn freigeben », dann « dezember » : dieselbe Karte für den Dezember, auch wenn sie dort noch etwas aufhält
  const zeitwert = REIN.test(w) || new RegExp(`^(?:im |für |für den )?(?:${MONATE.join("|")})(?: \\d{4})?$`, "iu").test(w), gesamt = (b) => klein(JSON.stringify([zeilenVon(b), haltText(b)]));
  const vor = /^(?:am|ab|vom|von|in|im|nach|für|auf|mit|bis|heute|morgen|gestern|übermorgen)(?![\p{L}])/iu.test(voll) ? ["", ": "].slice(0, zeitwert ? 1 : 2) : [...new Set([...FORM[art], ...FORM.liste])].filter((v) => !zeitwert || v !== ": "); let halb = null, anders = null;
  const kl = zeitwert ? /^([^:]*\S)\s+(frei|ein|an|ab|zu|vor|aus|raus|fest|um)[\s.!]*$/iu.exec(txt(satz)) : null, reihe = vor.flatMap((v) => (v === ": " ? [`${txt(satz).replace(/[\s.!?:]+$/u, "")}: ${voll}`] : [hinein(satz, `${v}${voll}`), ...(kl ? [`${kl[1]} ${v}${voll} ${kl[2]}`] : [])]));   // « Gib den Lohn von Gesa im Dezember frei » : der Wert vor dem letzten Wort
  for (const s of reihe) { let r, neuBild = false; try { const neu = await lies(s); neuBild = !!neu && !neu.antwort && txt(neu.titel) === txt(befehl.titel) && gesamt(neu) !== gesamt(befehl); r = weiter(befehl, neu, art); if (!r && neu && !neu.antwort && txt(neu.titel) === txt(befehl.titel) && wissen(neu) > wissen(befehl)) r = 1; } catch { r = 0; } if (r === 2) return s; if (r === 1 && !halb) halb = s; if (!r && !anders && zeitwert && neuBild) anders = s; }
  return halb || anders;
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
