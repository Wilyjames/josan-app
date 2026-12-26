// ============================================================
//  WILY · WAS zeitSpanne1224.js (S1) NOCH NICHT LIEST, und die Tür für die gesprochenen Regeln (MA-1, 25.12.2026). PUR.
//  zeitLuecken(n, heute) : n = der Satz klein und ohne Akzente ; → null | { tag } | { monat } | { von, bis, wort }. erkennen.js#zeitLesen fragt zuerst hier.
//  mitZeitstueck : eine Regel, die « nächste Woche » kennt, kennt damit jede Zeit (« bis Ende Januar », « über die Feiertage »).
// ============================================================
import { anlauf } from "../../anlauf1226.js"; import { berlinTagPlus } from "../../../dates.js";

const TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], WT = `(${TAGE.join("|")}|sonnabend)`, MONATE = ["januar", "februar", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], MO = `(${MONATE.join("|")})`;
const ORD = ["", "ersten", "zweiten", "dritten", "vierten", "funften", "sechsten", "siebten", "achten", "neunten", "zehnten", "elften", "zwolften", "dreizehnten", "vierzehnten", "funfzehnten", "sechzehnten", "siebzehnten", "achtzehnten", "neunzehnten", "zwanzigsten", "einundzwanzigsten", "zweiundzwanzigsten", "dreiundzwanzigsten", "vierundzwanzigsten", "funfundzwanzigsten", "sechsundzwanzigsten", "siebenundzwanzigsten", "achtundzwanzigsten", "neunundzwanzigsten", "dreissigsten", "einunddreissigsten"];
const z2 = (x) => String(x).padStart(2, "0"), dmj = (iso) => iso.split("-").reverse().join("."), mittag = (iso) => new Date(`${iso}T12:00:00`), letzter = (j, m) => new Date(j, m, 0, 12).getDate();
const montagVon = (iso) => berlinTagPlus(iso, -((mittag(iso).getDay() + 6) % 7)), wtag = (w) => (w === "sonnabend" ? 5 : TAGE.indexOf(w));
const nahe = (m, t, heute) => [-1, 0, 1].map((d) => +heute.slice(0, 4) + d).filter((j) => t <= letzter(j, m)).map((j) => `${j}-${z2(m)}-${z2(t)}`).sort((a, b) => Math.abs(mittag(a) - mittag(heute)) - Math.abs(mittag(b) - mittag(heute)))[0] || null;
const seit = (von, h, wort) => ({ von, bis: h, wort: `Seit ${wort || dmj(von)}`, seit: true });

export function zeitLuecken(n0, h) {
  const n = ` ${String(n0 || "").replace(/ß/g, "ss").replace(/\s+/g, " ")} `, da = (s) => new RegExp(`(?:^|[^a-z\\d])${s}(?![a-z\\d])`, "u").exec(n); let m;
  m = da(`${WT} (?:in (?:einer|1) woche|in acht tagen|in 8 tagen)`); if (m) { const iso = berlinTagPlus(montagVon(h), wtag(m[1])); return { tag: berlinTagPlus(iso, iso < h ? 14 : 7) }; }
  m = da(`${WT} vor (?:einer|1) woche`); if (m) return { tag: berlinTagPlus(montagVon(h), wtag(m[1]) - 7) };
  if (da("seit (?:dem )?(?:anfange? (?:des|vom|diese[sn]) jahre?s?|jahresanfang|jahresbeginn)")) return seit(`${h.slice(0, 4)}-01-01`, h);
  if (da("seit (?:dem )?(?:letzten?m?|vergangene[nm]|vorige[nm]) monat")) { const [j, mo] = h.split("-").map(Number); return seit(mo === 1 ? `${j - 1}-12-01` : `${j}-${z2(mo - 1)}-01`, h); }
  if (da("jahreswechsel")) { const j = +h.slice(0, 4) - (h.slice(5) < "07-01" ? 1 : 0); return { von: `${j}-12-31`, bis: `${j + 1}-01-03`, wort: `Jahreswechsel (31.12.${j} bis 03.01.${j + 1})` }; }
  if (da("weihnachtswoche")) { const j = +h.slice(0, 4) - (h.slice(5) < "07-01" ? 1 : 0), mo = montagVon(`${j}-12-25`), so = berlinTagPlus(mo, 6); return { von: mo, bis: so, wort: `Weihnachtswoche (${dmj(mo)} bis ${dmj(so)})` }; }
  m = da(`(${ORD.filter(Boolean).join("|")}) ${MO}(?: (20\\d\\d))?`); if (m && !/ (?:bis|seit|ab|von|vom|zwischen) /.test(n)) { const t = ORD.indexOf(m[1]), mo = MONATE.indexOf(m[2]) + 1, iso = m[3] ? (t <= letzter(+m[3], mo) ? `${m[3]}-${z2(mo)}-${z2(t)}` : null) : nahe(mo, t, h); if (iso) return { tag: iso }; }
  m = da(`${MO} (?:letztes|voriges|vergangenes) jahr`); if (m) return { monat: `${+h.slice(0, 4) - 1}-${z2(MONATE.indexOf(m[1]) + 1)}` };
  m = da(`(?:letzten|vergangenen) ${MO}`); if (m) { const mo = MONATE.indexOf(m[1]) + 1; return { monat: `${+h.slice(0, 4) - (z2(mo) >= h.slice(5, 7) ? 1 : 0)}-${z2(mo)}` }; }
  return null;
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
anlauf([STUECK]);   // Z2 26.12 : in Ruhe vorbereitet, nicht erst beim ersten Satz (anlauf1226.js)
