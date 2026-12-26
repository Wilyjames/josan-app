// ============================================================
//  DAS GANZE WORT (S5, 25.12.2026) : ein Satz, wie ihn das Diktat zerlegt (« kleo », « da rio », « absperr gitter », « okto ber ») oder die Mundart spricht (« Donnerstaach »), in den Wörtern der Firma.
//  Nur für die zweite Chance (zweiteChance1225.js) : die Karte hatte schon nach etwas gefragt. Kein Treffer, kein Wechsel ; zwei mögliche Namen, kein Wechsel.
// ============================================================
import { txt, maVon } from "../handelnBueroHilfe.js"; import { klang, zahlWort } from "../../../lib/assistent/namen1224.js"; import { fahrzeugRufname } from "../../../lib/assistent/fahrzeugImSatz.js"; import { schriftlich } from "../../../lib/assistent/gesprochen.js"; import { woerterDerWelt } from "../../../lib/assistent/faktenraum.js";

const L = (x) => (Array.isArray(x) ? x : []), MONATE = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(" "), TAGE = "Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag".split(" ");
/** Fachwörter, die ein Diktat zerlegt. */
const FACH = "Vorschuss Krankmeldung Krankenschein Führerschein Bürokondition Bürostunden Büromonat Bürozeit Zeitkonto Arbeitszeit Arbeitszeiten Nachbestellung Absperrgitter Absperrbake Absperrbaken Warnleuchte Warnleuchten Warnweste Warnwesten Rottenwarngerät Rottenwarngeräte Handlampe Handlampen Fahrzeuganfrage Tankbeleg Leistungsnachweis Leistungsnachweise Wohnung Unterkunft Sonderfall Vorschlag Verlust Werkstatt Reparatur Vertrag Dokumentation Versicherung vorlegen eintragen genehmigt berichtigen vorbereiten herausgeben storniere Kastenwagen Kleinwagen".split(" ");
/** Zu kurz oder zu gewöhnlich, um ein Name zu sein. */
const ALLTAG = new Set("ich du er sie es wir ihr der die das den dem des ein eine einen einem einer mein dein sein und oder aber doch noch nur schon mal bitte alle alles heute morgen gestern jetzt nicht kein keine ist sind war hat haben wird soll kann muss gib nimm setz trag mach leg sag schick lösch für mit von vom zum zur bei beim auf aus an am im in um ab bis nach vor über unter weg raus rein frei neu neue alt ende bis wer was wie wann wo auto wagen haus tag woche monat stunde stunden uhr euro ja nein ok okay bus kombi lkw bett zimmer dann da so zu".split(" "));
const TAG_MUNDART = [["Montag", "m(?:o|oa|å|ä|u)n[dt]?(?:aa?|o|i|ä|e)?(?:ch|g|k|sch)"], ["Dienstag", "d(?:ie|i|ee|ei|ii)ns(?:ch)?[dt](?:aa?|o|i|ä|e)?(?:ch|g|k|sch)"], ["Mittwoch", "mi[dt]{1,3}wo+ch|mittwuch|middewoch"], ["Donnerstag", "d(?:o|u|a)n+(?:er|a|erra)s(?:ch)?[dt](?:aa?|o|i|ä|e)?(?:ch|g|k|sch)"], ["Freitag", "fr(?:ei|ai|i|ie|ee)[dt](?:aa?|o|i|ä|e)(?:ch|g|k|sch)"], ["Samstag", "s(?:a|o|å)ms(?:ch)?[dt](?:aa?|o|i|ä|e)?(?:ch|g|k|sch)"], ["Sonntag", "s(?:o|u)n+[dt]?(?:aa?|o|i|ä|e)(?:ch|g|k|sch)"]].map(([t, r]) => [t, new RegExp(`(^|[^\\p{L}])(?:${r})(?=[^\\p{L}]|$)`, "giu")]);
/** « zwei und zwanzigsten » → « zweiundzwanzigsten ». */
const ZAHL_ZWEITEILIG = /(^|[^\p{L}])(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)\s+und\s+((?:zwanzig|dreißig|dreissig|vierzig|fünfzig|sechzig|siebzig|achtzig|neunzig)\p{L}*)/giu;
const ORD = { erst: 1, zweit: 2, dritt: 3, viert: 4, fünft: 5, sechst: 6, siebt: 7, siebent: 7, acht: 8, neunt: 9, zehnt: 10, elft: 11, zwölft: 12, dreizehnt: 13, vierzehnt: 14, fünfzehnt: 15, sechzehnt: 16, siebzehnt: 17, achtzehnt: 18, neunzehnt: 19, zwanzigst: 20, dreißigst: 30, dreissigst: 30 };
["ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"].forEach((w, i) => { ORD[`${w}undzwanzigst`] = 21 + i; if (!i) { ORD.einunddreißigst = 31; ORD.einunddreissigst = 31; } });
const OW = `(${Object.keys(ORD).sort((a, b) => b.length - a.length).join("|")})e[nrs]?`, VOLL = new RegExp(`(^|[^\\p{L}])${OW}\\s+${OW}(?=[^\\p{L}]|$)`, "giu"), MIT_MONAT = new RegExp(`(^|[^\\p{L}])${OW}\\s+(${MONATE.join("|")})(?=[^\\p{L}]|$)`, "giu"), SPANNE = new RegExp(`(^|[^\\p{L}])${OW}(\\s+bis\\s+(?:zum\\s+)?)(\\d{1,2})\\.(\\d{1,2})\\.`, "giu"), z2 = (n) => String(n).padStart(2, "0");
/** « fünfundzwanzigster bis neunundzwanzigster Januar » → « 25.01. bis 29.01. ». */
export function tageGesagt(satz) {
  let s = txt(satz).replace(ZAHL_ZWEITEILIG, (_, v, a, b) => `${v}${a}und${b}`);
  s = s.replace(VOLL, (g, v, a, b) => (ORD[b.toLowerCase()] <= 12 ? `${v}${z2(ORD[a.toLowerCase()])}.${z2(ORD[b.toLowerCase()])}.` : g)).replace(MIT_MONAT, (_, v, a, m) => `${v}${z2(ORD[a.toLowerCase()])}.${z2(MONATE.findIndex((x) => x.toLowerCase() === m.toLowerCase()) + 1)}.`);
  s = s.replace(/(\d{2}\.\d{2}\.)\s+(20\d\d)(?!\d)/gu, "$1$2");
  return s.replace(SPANNE, (g, v, a, bis, t, m) => (ORD[a.toLowerCase()] ? `${v}${z2(ORD[a.toLowerCase()])}.${z2(m)}.${bis}${z2(t)}.${z2(m)}.` : g));
}
/** « zwoa Punkte », « sieba Schtunde », « fümf Euro » : die Zahl steht als Ziffer vor ihrer Einheit. */
const MUNDZAHL = { oans: 1, oa: 1, oane: 1, ene: 1, een: 1, zwoa: 2, zwoi: 2, zwee: 2, zwo: 2, twee: 2, zwoo: 2, droi: 3, drui: 3, dree: 3, drai: 3, veer: 4, viere: 4, veete: 4, fümf: 5, fümpf: 5, fenf: 5, finf: 5, fünwe: 5, fünfe: 5, fief: 5, sechse: 6, sächs: 6, söss: 6, siebe: 7, sieba: 7, siem: 7, siwwe: 7, söven: 7, siebn: 7, achte: 8, aacht: 8, nei: 9, neine: 9, nüün: 9, neune: 9, zehne: 10, zeh: 10, zehn: 10, teihn: 10, elfe: 11, zwelf: 12, zwölfe: 12, zwelfe: 12 };
const EINHEIT = "(punkte?|stück|s(?:ch)?tunde?n?|std|euro|€|betten?|better|uhr|liter|minuten?|tage?n?|däch|dääch|mann|leute|kombi|bus|kleinwagen|kastenwagen)";
export function zahlGesagt(satz) {
  const zahl = (w) => { const k = w.toLowerCase(); return MUNDZAHL[k] ?? zahlWort(k); };
  let s = txt(satz).replace(new RegExp(`(^|\\s)(\\p{L}+)(\\s+)${EINHEIT}(?!\\p{L})`, "giu"), (g, v, w, l, e) => { const n = zahl(w); return n > 0 && !/^(?:ein|eine|einen|en)$/iu.test(w) ? `${v}${n}${l}${/^sch/iu.test(e) ? "Stunden" : /^dä/iu.test(e) ? "Tage" : e}` : g; });
  s = s.replace(/(^|\s)(kombi|bus|kleinwagen|kastenwagen|kastenwage|kleinwage)\s+(\p{L}+)(?!\p{L})/giu, (g, v, a, w) => { const n = zahl(w); return n > 0 && n < 100 && !/^(?:ein|eine|einen)$/iu.test(w) ? `${v}${a} ${n}` : g; });
  return s.replace(/zweitausend\s+(\p{L}+)\s+und\s+(zwanzig|dreißig|vierzig)/giu, (g, e, z) => `20${String(zahlWort(`${e}und${z}`) || "")}`).replace(/zweitausend(\p{L}+und(?:zwanzig|dreißig|vierzig))/giu, (g, e) => (zahlWort(e) ? `20${zahlWort(e)}` : g));
}
/** Die Wörter der Firma : { klang → Wort }, je Klang nur eines. */
function wortschatz(o) {
  const w = (o.welt && o.welt.wissen) || {}, leute = maVon(o.welt), namen = new Map(), dinge = new Map(), rein = (m, wort) => { for (const k of new Set([klang(wort), klang(flach(wort))])) { if (k.length < 3) continue; if (m.has(k) && m.get(k) !== wort) m.set(k, null); else m.set(k, wort); } };
  for (const p of leute) for (const t of txt(p && p.name).split(/\s+/u)) if (t.length >= 3) rein(namen, t);
  for (const x of [...FACH, ...MONATE, ...TAGE]) rein(dinge, x);  dinge.set(klang("Nowember"), "November");
  const orte = new Map(); for (const b of L(((((o.welt || {}).data || {}).weeks || [])[0] || {}).blocks)) { const w = txt(L(b.titles)[0]).split(/\s+/u); if (w[0] && w[0].length >= 5) rein(orte, w[0]); for (const x of w.slice(1)) if (x.length >= 3 && !/^(?:strecke|bahnhof|hbf|bhf|nord|süd|ost|west|gleis)$/iu.test(x)) { const k = klang(x); if (orte.has(k)) orte.set(k, null); else orte.set(k, w.join(" ")); } }
  for (const b of L(((((o.welt || {}).data || {}).weeks || [])[0] || {}).blocks)) rein(dinge, txt(L(b.titles)[0]).split(/\s+/u)[0]);
  for (const u of L(w.r_unterkuenfte)) rein(dinge, txt(u && u.name)); for (const f of L((w.r_fuhrpark || {}).fahrzeuge)) rein(dinge, fahrzeugRufname(f)); for (const a of L((w.r_material || {}).artikel || (w.r_material || {}).inventar)) rein(dinge, txt(a && a.name));
  return { namen, dinge, orte };
}
const flach = (w) => txt(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/gu, "");
/** Ein einzelnes Wort : « Ibungsdal » ist Übungstal, « Tunnel » die Baustelle Übungstal Tunnel, « rottenwarngerat » das Gerät. Steht der ganze Name schon da, bleibt das Wort. */
function einzeln(wort, k, orte, dinge, satz) {
  const o1 = orte.get(k) || (/er$/iu.test(wort) && orte.get(klang(wort.slice(0, -2)))) || null; if (o1 && o1 !== wort && !` ${flach(satz).replace(/[^\p{L}\d]+/gu, " ")} `.includes(` ${flach(o1)} `) && (!o1.includes(" ") || !flach(satz).includes(flach(o1.split(" ")[0])))) return o1;
  if (wort.length < 6) return null; const d = dinge.get(k); return d && d !== wort && d.toLowerCase() !== wort.toLowerCase() ? d : null;
}
/** Der Satz mit den ganzen Wörtern ; unverändert, wenn nichts zu richten ist. */
export function glatt(satz, o) {
  const { namen, dinge, orte } = wortschatz(o); let s = zahlGesagt(satz).replace(/(^|\s)(?:äh+m?|ehm|hm+)(?=[\s,]|$),?/giu, "$1").trim();
  for (const [tag, re] of TAG_MUNDART) s = s.replace(re, (_, v) => `${v}${tag}`);
  const i = s.search(/:\s/u), kopf = i > 0 ? s.slice(0, i) : s, rest = i > 0 ? s.slice(i) : "", t = kopf.split(/\s+/u), aus = [];
  for (let k = 0; k < t.length; k += 1) {
    let hit = null;
    for (let n = Math.min(4, t.length - k); n >= 1 && !hit; n -= 1) {
      const teile = t.slice(k, k + n), ende = (/[,.;!?]+$/u.exec(teile[n - 1]) || [""])[0]; if (teile.slice(0, -1).some((x) => /[,.;!?]$/u.test(x)) || teile.some((x) => /\d/u.test(x) && n > 1)) continue; const wort = teile.join("").replace(/[,.;!?]+$/u, ""), kk = klang(wort); if (wort.length < 3) continue;
      if (n === 1) { if (ALLTAG.has(wort.toLowerCase())) continue; const p = namen.get(kk) || einzeln(wort, kk, orte, dinge, s), genitiv = !p && /s$/iu.test(wort) ? namen.get(klang(wort.slice(0, -1))) : null; if (p || genitiv) hit = { n, w: p || genitiv, ende }; }
      else { const p = namen.get(kk) || dinge.get(kk); if (p && klang(teile[0]).length && !(teile.length === 2 && namen.get(klang(teile[0])) && wort.length < 6)) hit = { n, w: p, ende }; }
    }
    if (hit) { aus.push(hit.w + hit.ende); k += hit.n - 1; } else aus.push(t[k]);
  }
  return tageGesagt(aus.join(" ")) + rest;
}
/** Was hinter dem Doppelpunkt steht, hat die Person so geschrieben : es bleibt Wort für Wort (« Probe am Tor drei » wurde « Probeheim am Tor drei », und die Aufgabe bekam drei fremde Leute dazu). SMART-1, 26.12. */
const textBleibt = (vorher, neu) => { const i = vorher.search(/:\s/u), j = neu.search(/:\s/u); return i > 0 && j > 0 ? neu.slice(0, j) + vorher.slice(i) : neu; };
/** Zuerst die eigenen Wörter der Firma, dann das allgemeine Ohr (gesprochen.js). */
export function glattDann(satz, o) { const a = glatt(satz, o); let b = a; try { b = textBleibt(a, txt(schriftlich(a, woerterDerWelt(o.welt), o.kontext && o.kontext.drole))); } catch { /* bleibt a */ } return [...new Set([a, b])].filter((x) => x && x !== txt(satz) && !/^⇢/u.test(x)); }
const ZEHN_ZWEITEILIG = /(^|[^\p{L}])(drei|vier|fünf|sech|sieb|acht|neun)\s+(zehn(?:t\p{L}{1,2})?)(?!\p{L})/giu, HUNDERT = /(^|[^\p{L}])(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zwölf|fünfzehn)\s+(hundert)(?!\p{L})/giu, VON_BIS_MUND = /(^|\s)(von\s+)(\p{L}{3,})(\s+bis\s+(?:um\s+)?)(\p{L}{3,})(?!\p{L})/giu;
/** Z0 26.12 : das Diktat zerlegt die Zahl (« acht und zwanzigster », « fünf zehnten », « sechs hundert »), die Mundart beugt die Uhrzeit (« von achte bis um sechse »). Nur zusammengefügt, sonst bleibt der Satz. */
export const zahlGanz = (satz) => String(satz == null ? "" : satz).replace(ZAHL_ZWEITEILIG, (_, v, a, b) => `${v}${a}und${b}`).replace(ZEHN_ZWEITEILIG, (_, v, a, b) => `${v}${a}${b}`).replace(HUNDERT, (_, v, a, b) => `${v}${a}${b}`)
  .replace(VON_BIS_MUND, (g, v, von, a, bis, b) => { const x = MUNDZAHL[a.toLowerCase()], y = MUNDZAHL[b.toLowerCase()]; return x && y ? `${v}${von}${x}${bis}${y} Uhr` : g; });
