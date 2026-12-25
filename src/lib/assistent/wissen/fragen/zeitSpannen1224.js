// ============================================================
//  WILY · DIE ZEIT, WIE MAN SIE SAGT (MA-1, 25.12.2026) — aufgerufen von erkennen.js#zeitLesen, für alle Fragen.
//
//  Z0 hat es gemessen (Prüfung, Durchgang 2) : « seit Montag » war der kommende Montag, « von Montag bis Mittwoch » nur der Montag, « bis Ende Januar »
//  der ganze Januar, « vorgestern » und « die nächsten 14 Tage » gar nichts. Hier steht je Redeweise eine Regel. Rein : nichts wird gelesen oder geschrieben.
//  Rückgabe : null (die alte Lesung bleibt) · { tag } · { von, bis, wort }.
// ============================================================
import { berlinTagPlus } from "../../../dates.js";

const TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], WT = `(${TAGE.join("|")}|sonnabend)`;
const MONATE = ["januar", "februar", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], MO = `(${MONATE.join("|")}|janner|jan|feb|aug|sept|okt|nov|dez)`;
const ZAHL = { ein: 1, eine: 1, einer: 1, einem: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, zehn: 10, vierzehn: 14, dreissig: 30, paar: null };
const ORD = ["", "ersten", "zweiten", "dritten", "vierten", "funften", "sechsten", "siebten", "achten", "neunten", "zehnten", "elften", "zwolften", "dreizehnten", "vierzehnten", "funfzehnten", "sechzehnten", "siebzehnten", "achtzehnten", "neunzehnten", "zwanzigsten", "einundzwanzigsten", "zweiundzwanzigsten", "dreiundzwanzigsten", "vierundzwanzigsten", "funfundzwanzigsten", "sechsundzwanzigsten", "siebenundzwanzigsten", "achtundzwanzigsten", "neunundzwanzigsten", "dreissigsten", "einunddreissigsten"];
const N = `(\\d{1,3}|${Object.keys(ZAHL).filter((k) => ZAHL[k]).join("|")})`, D = "(\\d{1,2})\\.\\s?(\\d{1,2})\\.?(?:\\s?(\\d{4}|\\d{2})(?!\\d))?", ORDW = `(\\d{1,2}\\.|${ORD.filter(Boolean).join("|")})`;
const zahl = (w) => (/^\d+$/.test(w) ? +w : ZAHL[w] || null), z2 = (x) => String(x).padStart(2, "0"), dmj = (iso) => iso.split("-").reverse().join("."), mittag = (iso) => new Date(`${iso}T12:00:00`);
const wtag = (w) => (w === "sonnabend" ? 5 : TAGE.indexOf(w)), monat = (w) => (w === "janner" ? 1 : MONATE.findIndex((m) => m.startsWith(w.slice(0, 3) === "mar" ? "marz" : w)) + 1), ord = (w) => (/^\d/.test(w) ? parseInt(w, 10) : ORD.indexOf(w));
const letzter = (j, m) => new Date(j, m, 0, 12).getDate(), gueltig = (j, m, t) => m >= 1 && m <= 12 && t >= 1 && t <= letzter(j, m);
const spanne = (von, bis) => (von <= bis ? { von, bis, wort: `${dmj(von)} bis ${dmj(bis)}` } : null);
/** Ein Tag ohne Jahr : das Jahr, das ihn heute am nächsten legt. */
const nahe = (m, t, heute) => [-1, 0, 1].map((d) => +heute.slice(0, 4) + d).filter((j) => gueltig(j, m, t)).map((j) => `${j}-${z2(m)}-${z2(t)}`).sort((a, b) => Math.abs(mittag(a) - mittag(heute)) - Math.abs(mittag(b) - mittag(heute)))[0] || null;
const tagAus = (t, m, j, heute) => (j ? (gueltig(+(j.length === 2 ? `20${j}` : j), +m, +t) ? `${j.length === 2 ? `20${j}` : j}-${z2(m)}-${z2(t)}` : null) : nahe(+m, +t, heute));
const montagVon = (iso) => berlinTagPlus(iso, -((mittag(iso).getDay() + 6) % 7));

/** n : der Satz ohne Akzente, klein (« ß » ist « ss »). `z` : was die alte Lesung fand. `vorbei` : der Satz steht in der Vergangenheit. */
export function zeitSpannen(n0, z, vorbei = false) {
  const n = ` ${String(n0 || "").replace(/ß/g, "ss").replace(/\s+/g, " ")} `, h = z.heute, da = (s) => new RegExp(`(?:^|[^a-z\\d])${s}(?![a-z\\d])`, "u").exec(n); let m;
  // --- von … bis …
  m = da(`${D}\\s*(?:bis(?: zum)?|-|–)\\s*${D}`); if (m) { const a = tagAus(m[1], m[2], m[3] || (m[6] && +m[2] <= +m[5] ? m[6] : ""), h); let b = tagAus(m[4], m[5], m[6], h); if (a && b && b < a && !m[6]) b = tagAus(m[4], m[5], String(+a.slice(0, 4) + (+m[5] < +m[2] ? 1 : 0)), h); return a && b ? spanne(a, b) : null; }
  m = da(`(\\d{1,2})\\.?\\s*(?:bis(?: zum)?|-|–)\\s*${D}`); if (m) { const b = tagAus(m[2], m[3], m[4], h); if (b && gueltig(+b.slice(0, 4), +m[3], +m[1])) return spanne(`${b.slice(0, 8)}${z2(m[1])}`, b); }
  m = da(`${ORDW}\\s*(?:bis(?: zum)?|-|–)\\s*${ORDW}\\s*${MO}(?: (20\\d\\d))?`); if (m) { const b = tagAus(ord(m[2]), monat(m[3]), m[4], h); if (b && ord(m[1]) > 0) return spanne(`${b.slice(0, 8)}${z2(ord(m[1]))}`, b); }
  m = da(`${WT} (?:bis(?: einschliesslich| zum)?|und) ${WT}`); if (m) {
    const w = wtag(m[1]), lang = (wtag(m[2]) - w + 7) % 7; if (!lang || (/ und /.test(m[0]) && lang > 1)) return null;
    const inWoche = /\b(?:(?:nachste|letzte|kommende|vergangene|diese)[nr]? woche|kw ?\d)/.test(n); let a = berlinTagPlus(inWoche ? z.woche.montag : montagVon(h), w); if (!inWoche) { if (vorbei) a = a >= h ? berlinTagPlus(a, -7) : a; else if (a < h) a = berlinTagPlus(a, 7); } return spanne(a, berlinTagPlus(a, lang));
  }
  m = da(`kw ?(\\d{1,2}) ?(?:bis|und|-|–) ?(?:kw ?)?(\\d{1,2})`); if (m && z.genannt === "woche") { const n2 = +m[2] - +m[1]; if (n2 > 0 && n2 < 53 && (n2 === 1 || !/ und /.test(m[0]))) return spanne(z.woche.montag, berlinTagPlus(z.woche.montag, n2 * 7 + 6)); return null; }
  m = da(`${MO} bis (?:ende )?${MO}(?: (20\\d\\d))?`); if (m) { const a = monat(m[1]), b = monat(m[2]), ziel = m[3] ? `${m[3]}-${z2(b)}` : nahe(b, 15, h).slice(0, 7), j = +ziel.slice(0, 4); return spanne(`${a > b ? j - 1 : j}-${z2(a)}-01`, `${ziel}-${letzter(j, b)}`); }
  // --- die nächsten / letzten n Tage, Wochen, Monate
  m = da(`(nachsten?|kommenden?|folgenden?|letzten?|vergangenen?) ${N} (tagen?|wochen|monaten?)`); if (m) {
    const k = zahl(m[2]), vor = /^(?:letz|verg)/.test(m[1]); if (!k) return null;
    if (/^tag/.test(m[3])) return vor ? spanne(berlinTagPlus(h, -k), h) : spanne(h, berlinTagPlus(h, k)); if (/^woch/.test(m[3])) return vor ? spanne(berlinTagPlus(h, -7 * k), h) : spanne(h, berlinTagPlus(h, 7 * k));
    const [j, mo, t] = h.split("-").map(Number), x = new Date(j, mo - 1 + (vor ? -k : k), 1, 12), e = `${x.getFullYear()}-${z2(x.getMonth() + 1)}-${z2(Math.min(t, letzter(x.getFullYear(), x.getMonth() + 1)))}`; return vor ? spanne(e, h) : spanne(h, e);
  }
  if (da("seit (?:der )?(?:letzten?|vergangenen?|voriger?|letzter) woche")) return spanne(berlinTagPlus(montagVon(h), -7), h);
  if (da("seit (?:dem )?(?:letzten?m?|vergangenen|vorigen) monat")) { const [j, mo] = h.split("-").map(Number); return spanne(mo === 1 ? `${j - 1}-12-01` : `${j}-${z2(mo - 1)}-01`, h); }
  // --- ein Tag, anders gesagt
  if (da("vorgestern")) return { tag: berlinTagPlus(h, -2) };
  m = da(`${WT} (?:in (?:einer|1) woche|in acht tagen|in 8 tagen)`); if (m && z.tag) return { tag: berlinTagPlus(z.tag, 7) };
  m = da(`${WT} vor (?:einer|1) woche`); if (m) return { tag: berlinTagPlus(montagVon(h), wtag(m[1]) - 7) };
  if (!z.genannt) {
    m = da(`(in|vor) ${N} (tag(?:en)?|wochen?)`); if (m && !/\b(?:wie oft|mal|insgesamt|alles?)\b/.test(n)) { const k = zahl(m[2]); if (k && k < 200) return { tag: berlinTagPlus(h, (m[1] === "vor" ? -1 : 1) * k * (/^w/.test(m[3]) ? 7 : 1)) }; }
    m = da("(?:am|zum|den|dem|ab|bis|seit) (\\d{1,2})\\.(?! ?(?:\\d|stock|etage|klasse|gleis|platz|quartal))"); if (m && +m[1] >= 1 && +m[1] <= 31) { const [j, mo, t] = h.split("-").map(Number), k = +m[1]; for (const d of vorbei || /seit$/.test(m[0].trim().split(" ")[0]) ? [k <= t ? 0 : -1, -1, -2] : [k >= t ? 0 : 1, 1, 2]) { const x = new Date(j, mo - 1 + d, 1, 12); if (k <= letzter(x.getFullYear(), x.getMonth() + 1)) return bisSeit(n, { tag: `${x.getFullYear()}-${z2(x.getMonth() + 1)}-${z2(k)}` }, h, da); } }
    if (da("feiertage?n?")) { const j = +h.slice(0, 4) - (h.slice(5) < "01-07" ? 1 : 0); if (h.slice(5) >= "11-01" || h.slice(5) < "01-07") return spanne(`${j}-12-24`, `${j + 1}-01-01`); }
    if (da("weihnachtswoche")) { const j = +h.slice(0, 4) - (h.slice(5) < "07-01" ? 1 : 0), mo = montagVon(`${j}-12-25`); return spanne(mo, berlinTagPlus(mo, 6)); }
    if (da("bis (?:zum )?(?:ende (?:des|vom|diese[sn]) monats?|monatsende|ende monat)")) return spanne(h, `${h.slice(0, 8)}${letzter(+h.slice(0, 4), +h.slice(5, 7))}`);
    if (da("bis (?:zum )?(?:ende (?:des|vom|diese[sn]) jahre?s?|jahresende|ende jahr)")) return spanne(h, `${h.slice(0, 4)}-12-31`);
    if (da("seit (?:dem )?(?:anfange? (?:des|vom|diese[sn]) jahre?s?|jahresanfang|jahresbeginn)")) return spanne(`${h.slice(0, 4)}-01-01`, h);
  }
  if (z.genannt === "monat") {
    m = da(`${ORDW} ${MO}(?: (20\\d\\d))?`); if (m && ord(m[1]) > 1) { const t = tagAus(ord(m[1]), monat(m[2]), m[3], h); if (t) return bisSeit(n, { tag: t }, h, da); }
    if (z.monate.length === 1) {
      const alt = da(`(?:letzten|vergangenen) ${MO}`) && z.monat >= h.slice(0, 7), vorjahr = da("(?:letztes|vergangenes|voriges) jahr|vom letzten jahr|vorjahr|letzten jahres"), J = vorjahr ? +h.slice(0, 4) - 1 : +z.monat.slice(0, 4) - (alt ? 1 : 0), M = +z.monat.slice(5), k = `${J}-${z2(M)}`, ende = `${k}-${letzter(J, M)}`;
      const teil = da(`(anfange?|mitte|ende) (?:vom |von )?${MO}`), t = teil && teil[1], T = (t || "").startsWith("anfang") ? [`${k}-01`, `${k}-10`] : t === "mitte" ? [`${k}-11`, `${k}-20`] : t === "ende" ? [`${k}-21`, ende] : [`${k}-01`, ende];
      if (da(`seit (?:dem )?(?:(?:anfange?|mitte|ende|letzten|vergangenen|vom) )*${MO}`)) { const von = T[0] > h ? `${J - 1}${T[0].slice(4)}` : T[0]; return spanne(von, h); }
      if (da(`bis (?:zum )?(?:(?:anfange?|mitte|ende|einschliesslich|nachsten|kommenden) )*${MO}`)) return T[1] >= h ? spanne(h, T[1]) : null;
      if (t) return spanne(...T); if (alt || vorjahr) return { monat: k };
    }
  }
  return z.genannt === "tag" ? bisSeit(n, { tag: z.tag }, h, da) : null;
}
const VOR_TAG = `(?:(?:zum|zu|einschliesslich|inklusive|nachsten|kommenden|diesen|dem|letzten|vergangenen|am) )*(?:${WT}|\\d{1,2}\\.|${ORDW}|morgen|ubermorgen|gestern|vorgestern|silvester|neujahr|heiligabend)`;
/** « bis Freitag » : von heute bis dahin ; « seit Montag » : vom vergangenen Montag bis heute. */
function bisSeit(n, r, h, da) {
  if (da(`seit ${VOR_TAG}`)) { let von = r.tag; if (von > h) von = da(`seit (?:[a-z]+ )*?${WT}`) ? berlinTagPlus(von, -7) : `${+von.slice(0, 4) - 1}${von.slice(4)}`; return spanne(von, h); }
  if (da(`bis ${VOR_TAG}`) && !da("(?:von|vom|ab|wann|vertrag|befristet)") && r.tag > h) return spanne(h, r.tag);
  return r;
}

// ---- die gesprochenen Regeln (gesprochen.js) kennen nur einige Zeitwörter ; jedes andere Zeitstück geht durch dieselbe Tür ----------------
const wt = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)", mo = "(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)", dt = "\\d{1,2}\\.\\s?(?:\\d{1,2}\\.?(?:\\s?\\d{4}|\\d{2})?|MO(?: \\d{4})?)?".replace("MO", mo);
const PUNKT = `(?:(?:anfange?|mitte|ende) (?:${mo}|(?:des|vom|diesen) monats?|(?:des|vom|dieses) jahres|nächster woche)|(?:nächste[nr]?|letzte[nrm]?|kommende[nr]?|diese[nr]?) (?:woche|monat|jahr|${wt})|${mo}(?: \\d{4})?|${wt}|${dt}|jahresende|monatsende|jahresanfang|silvester|neujahr|heiligabend|weihnachten|gestern|vorgestern|übermorgen|morgen)`;
const STUECK = new RegExp(`(?<v>^|\\s)(?<z>(?:von|vom) ${PUNKT} bis (?:zum )?${PUNKT}|(?:zwischen|ab) ${PUNKT} (?:und|bis) (?:dem )?${PUNKT}|${PUNKT} bis (?:zum )?${PUNKT}|(?:seit|bis)(?: zum| zur| dem| einschließlich)? ${PUNKT}|(?:in den |die |der )?(?:nächsten?|letzten?|kommenden?|vergangenen?) (?:\\d{1,3}|zwei|drei|vier|fünf|sechs|sieben|acht|zehn|vierzehn) (?:tagen?|wochen|monaten?)|(?:in|vor) (?:\\d{1,3}|einer|einem|zwei|drei|vier|fünf|sechs|acht|zehn) (?:tag(?:en)?|wochen?)|(?:anfange?|mitte|ende) ${mo}|${mo} letztes jahr|letzten ${mo}|(?:über|in|an|zu)? ?(?:die |den )?(?:feiertagen?|weihnachten|weihnachtstagen?)|in der weihnachtswoche|zwischen den jahren|(?:an |zu )?(?:heiligabend|silvester|neujahr)|(?:am|dieses|letztes|nächstes) wochenende|vorgestern|(?:in )?kw ?\\d{1,2} (?:und|bis) (?:kw ?)?\\d{1,2}|${wt} und ${wt}|am \\d{1,2}\\.(?:\\s?\\d{1,2}\\.(?:\\d{4}|\\d{2})?)?)(?=\\s|[?!,]|$)`, "iu");
/** `lesen` liest den Satz mit « nächste Woche » an der Stelle des Zeitstücks ; steht es im Ergebnis wieder, kommt das gesagte Stück zurück. Sonst null. */
export function mitZeitstueck(satz, lesen) {
  const m = STUECK.exec(String(satz || "")); if (!m) return null; const stueck = m.groups.z.trim(), an = m.index + m.groups.v.length, q = `${satz.slice(0, an)}nächste Woche${satz.slice(an + m.groups.z.length)}`.replace(/\s+/g, " "), r = lesen(q);
  return r && r.startsWith("⇢") && /nächste woche/iu.test(r) ? r.replace(/nächste woche/iu, () => stueck) : null;
}
/** Steht im Namen 〔…〕 ein Zeitstück ? */
export const nameMitZeit = (s) => { const m = /〔([^〕]*)〕/u.exec(String(s || "")); return !!m && STUECK.test(m[1]); };
