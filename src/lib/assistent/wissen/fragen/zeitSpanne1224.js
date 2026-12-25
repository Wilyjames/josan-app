// ============================================================
//  JOSAN · VON WANN BIS WANN (S1, 25.12.2026, dritte Prüfung von Z0 : « mauvais jour ou mauvaise période »). PUR.
//  « Montag und Dienstag » behielt nur den Montag, « vom 16. bis 18.12. » nur den 18., « dieses Jahr » war die Woche. Hier steht jede Art, eine Zeitspanne zu sagen,
//  einmal für alle Leser : zeitLesen (erkennen.js) fragt zuerst hier. null = der Satz nennt keine Spanne, dann gilt die Lesart von erkennen.js (Tag, Woche, Monat, Fest, Quartal).
//  spanneLesen(n, heute, vorbei) : n = der Satz klein und ohne Akzente ; → null | { von, bis, wort, nur? } ; `nur` : genau diese Tage (« Montag und Mittwoch », ohne den Dienstag).
// ============================================================
import { berlinTagPlus, isoWeek, isoJahr } from "../../../dates.js";

const WT = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], MON = ["januar", "februar", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const MKURZ = { jan: 1, jaenner: 1, feb: 2, maerz: 3, mrz: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, okt: 10, nov: 11, dez: 12 }, WKURZ = { mo: 0, di: 1, mi: 2, do: 3, fr: 4, sa: 5, so: 6, sonnabend: 5 };
const ZAHL = { ein: 1, eine: 1, einem: 1, einer: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwolf: 12, vierzehn: 14, dreissig: 30, paar: 3 };
const zwei = (v) => String(v).padStart(2, "0"), mittag = (iso) => new Date(`${iso}T12:00:00`), dmj = (iso) => iso.split("-").reverse().join(".");
const montagVon = (iso) => berlinTagPlus(iso, -((mittag(iso).getDay() + 6) % 7)), letzter = (j, m) => new Date(j, m, 0, 12).getDate();
const monatPlus = (iso, k) => { const [j, m, t] = iso.split("-").map(Number), d = new Date(j, m - 1 + k, 1, 12), J = d.getFullYear(), M = d.getMonth() + 1; return `${J}-${zwei(M)}-${zwei(Math.min(t, letzter(J, M)))}`; };
const abstand = (a, b) => Math.abs(mittag(a) - mittag(b));
const monatJahr = (m, heute, vorbei) => { const j = +heute.slice(0, 4), l = [j - 1, j, j + 1].map((y) => `${y}-${zwei(m)}-15`); return +((vorbei ? l.filter((x) => x.slice(0, 7) <= heute.slice(0, 7)) : l).sort((a, b) => abstand(a, heute) - abstand(b, heute))[0].slice(0, 4)); };
const kwMontag = (kw, heute, jahr) => { const j = +heute.slice(0, 4), von = (y) => berlinTagPlus(montagVon(`${y}-01-04`), (kw - 1) * 7); return jahr ? von(jahr) : [j - 1, j, j + 1].map(von).sort((a, b) => abstand(a, heute) - abstand(b, heute))[0]; };

const MW = `${MON.join("|")}|${Object.keys(MKURZ).join("|")}`, WW = `${WT.join("|")}|sonnabend`;
/** Ein Zeitpunkt im Satz : ein Datum, ein Wochentag, ein Monat, eine Kalenderwoche, heute und seine Nachbarn. */
const PUNKT = `(?:\\d{1,2}\\. ?(?:\\d{1,2}\\.?(?: ?(?:20)?\\d{2}(?!\\d|\\.))?|(?:${MW})\\b(?: 20\\d{2})?)?|(?:${WW})\\b|vorgestern|gestern|heute|ubermorgen|morgen|(?:(?:anfang|mitte|ende) )?(?:${MON.join("|")}|dez|nov|okt|sept?)\\b(?: 20\\d{2})?|(?:kw|kalenderwoche) ?\\d{1,2}|(?:letzte[nr]?|diese[rn]?|nachste[rn]?) woche|(?:letzte[nr]|diese[nm]|nachste[nr]) monat|monatsende|jahresende|ende (?:des monats|des jahres|der woche)|wochenende)`;
const VOR = "(?:(?:einschliesslich|zum|zur|dem|den|der|am|in|im|auch|noch) )*";
const PAAR = new RegExp(`(?:\\b(?:von|vom|zwischen|am|im|ab|in) )?${VOR}\\b(${PUNKT}) ?(bis|und|-|–|\\+|&) ?${VOR}(${PUNKT}|\\d{1,2}\\b)`);

/** Der Zeitpunkt als Spanne { von, bis, art } ; `mit` : was ein anderer Punkt ergänzt (Monat, Jahr, Woche). */
function punkt(t, heute, vorbei, mit = {}) {
  let m; const nah = (w) => ({ vorgestern: -2, gestern: -1, heute: 0, morgen: 1, ubermorgen: 2 })[w], tag = (iso) => ({ von: iso, bis: iso, art: "tag" });
  if (nah(t) != null) return tag(berlinTagPlus(heute, nah(t)));
  if ((m = /^(\d{1,2})\. ?(?:(\d{1,2})\.?|([a-z]+))?(?: ?(\d{2,4}))?$/.exec(t)) || (m = /^(\d{1,2})$/.exec(t))) {
    const d = +m[1], mo = m[2] ? +m[2] : m[3] ? MON.indexOf(m[3]) + 1 || MKURZ[m[3]] : mit.monat, jahr = m[4] ? (+m[4] < 100 ? 2000 + +m[4] : +m[4]) : mit.jahr; if (d < 1 || d > 31 || (mo && mo > 12)) return null;
    const alle = jahr && mo ? [`${jahr}-${zwei(mo)}`] : mo ? [-1, 0, 1].map((k) => `${+heute.slice(0, 4) + k}-${zwei(mo)}`) : [-1, 0, 1].map((k) => monatPlus(`${heute.slice(0, 7)}-01`, k).slice(0, 7));
    const l = alle.filter((k) => d <= letzter(...k.split("-").map(Number))).map((k) => `${k}-${zwei(d)}`), g = mo ? l : l.filter((x) => (vorbei ? x <= heute : x >= heute)); const x = (g.length ? g : l).sort((a, b) => abstand(a, heute) - abstand(b, heute))[0];
    return x ? { ...tag(x), monat: mo || null, jahr: jahr || null } : null;
  }
  if ((m = /^(?:kw|kalenderwoche) ?(\d{1,2})$/.exec(t))) { const mo = kwMontag(+m[1], heute, mit.jahr); return +m[1] >= 1 && +m[1] <= 53 ? { von: mo, bis: berlinTagPlus(mo, 6), art: "woche" } : null; }
  const wt = t === "sonnabend" ? 5 : WT.indexOf(t); if (wt >= 0) { let iso = berlinTagPlus(mit.montag || montagVon(heute), wt); if (!mit.montag) { if (vorbei && iso > heute) iso = berlinTagPlus(iso, -7); if (!vorbei && iso < heute) iso = berlinTagPlus(iso, 7); } return { ...tag(iso), wt }; }
  if ((m = /^(?:(anfang|mitte|ende) )?([a-z]+)(?: (20\d{2}))?$/.exec(t)) && (MON.includes(m[2]) || MKURZ[m[2]])) { const mo = MON.indexOf(m[2]) + 1 || MKURZ[m[2]], j = +m[3] || mit.jahr || monatJahr(mo, heute, vorbei), k = `${j}-${zwei(mo)}`; return { von: `${k}-${m[1] === "mitte" ? "11" : m[1] === "ende" ? "21" : "01"}`, bis: `${k}-${m[1] === "anfang" ? "10" : m[1] === "mitte" ? "20" : letzter(j, mo)}`, art: m[1] ? "teil" : "monat", teil: m[1], name: `${MONWORT[mo - 1]} ${j}`, monat: mo }; }
  if ((m = /^(letzt|dies|nachst)e[nrm]? (woche|monat)$/.exec(t))) { const k = m[1] === "letzt" ? -1 : m[1] === "nachst" ? 1 : 0; if (m[2] === "woche") { const mo = berlinTagPlus(montagVon(heute), k * 7); return { von: mo, bis: berlinTagPlus(mo, 6), art: "woche" }; } const x = monatPlus(`${heute.slice(0, 7)}-01`, k), [j, mo] = x.split("-").map(Number); return { von: x, bis: `${x.slice(0, 7)}-${letzter(j, mo)}`, art: "monat", name: `${MONWORT[mo - 1]} ${j}` }; }
  if (t === "monatsende" || t === "ende des monats") { const [j, mo] = heute.split("-").map(Number), e = `${heute.slice(0, 7)}-${letzter(j, mo)}`; return { von: `${heute.slice(0, 7)}-21`, bis: e, art: "teil" }; }
  if (t === "jahresende" || t === "ende des jahres") return { von: `${heute.slice(0, 4)}-12-21`, bis: `${heute.slice(0, 4)}-12-31`, art: "teil" };
  if (t === "ende der woche" || t === "wochenende") { const so = berlinTagPlus(montagVon(heute), 6); return { von: t === "wochenende" ? berlinTagPlus(so, -1) : so, bis: so, art: "teil" }; }
  return null;
}
const MONWORT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"], WTWORT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const wtVon = (iso) => WTWORT[(mittag(iso).getDay() + 6) % 7], kwVon = (iso) => isoWeek(mittag(iso));
const vonBis = (von, bis) => (von === bis ? dmj(von) : `${dmj(von)} bis ${dmj(bis)}`);
/** Zwei Zeiten, die der Satz gegeneinander hält, sind ein Vergleich und keine Spanne. */
const VERGLEICH = /\b(vergleich\w*|gegenuber|gegen|statt|unterschied\w*|mehr|weniger|versus|vs|hoher|niedriger|besser|schlechter|verandert)\b/;

export function spanneLesen(satz, heute, vorbei = false) {
  const n = ` ${String(satz).replace(/['’]/g, " ").replace(/\s+/g, " ").replace(/\b(letzte[nr]?|diese[rn]?) (und|bis) (diese[rn]?|nachste[rn]?) (woche|monat)\b/g, "$1 $4 $2 $3 $4")} `; let m;
  const wocheWort = /\b(ubernachste[rn]?|vorletzte[rn]?|nachste[rn]?|kommende[rn]?|letzte[rn]?|vergangene[rn]?|vorige[rn]?|diese[rn]?) woche\b/.exec(n), kwEin = /\b(?:kw|kalenderwoche) ?(\d{1,2})\b/.exec(n), wo = wocheWort && wocheWort[1];
  const montag = wo ? berlinTagPlus(montagVon(heute), /^uber/.test(wo) ? 14 : /^vorletz/.test(wo) ? -14 : /^(nach|kom)/.test(wo) ? 7 : /^dies/.test(wo) ? 0 : -7) : kwEin ? kwMontag(+kwEin[1], heute) : null;
  // ---- zwei Zeitpunkte : « vom … bis … », « … und … »
  if ((m = PAAR.exec(n.replace(/(\d{1,2})\. ?(?:-|–) ?(\d{1,2}\.)/g, "$1. bis $2").replace(/\b(mo|di|mi|do|fr|sa|so) ?(-|–|bis|und) ?(mo|di|mi|do|fr|sa|so)\b/g, (_, a, w, b) => `${WT[WKURZ[a]]} ${w === "und" ? "und" : "bis"} ${WT[WKURZ[b]]}`)))) {
    let [, a, w, b] = m; const und = /und|\+|&/.test(w) && !/\bzwischen\b/.test(n), kwPaar = /^(?:kw|kalenderwoche)/.test(a); if (kwPaar && /^\d{1,2}$/.test(b)) b = `kw ${b}`;
    if (/^\d{1,2}$/.test(b) && !/^\d/.test(a)) b = null;
    const B = b && punkt(b, heute, vorbei, { montag }), A = B && punkt(a, heute, vorbei, { montag, ...(B.art === "tag" ? { monat: B.monat, jahr: B.jahr } : {}) });
    if (A && B && !(und && VERGLEICH.test(n) && (A.art !== "tag" || B.art !== "tag"))) {
      let { von } = A, { bis } = B;
      if (A.wt != null && B.wt != null && !montag && !vorbei && B.von === heute && A.wt < B.wt) von = berlinTagPlus(heute, A.wt - B.wt); else   // S5 25.12 : « von Montag bis Mittwoch », gesagt an einem Mittwoch : diese Tage, nicht die der nächsten Woche
      if (A.wt != null && B.wt != null && von > B.von) { if (montag) return null; if (vorbei) von = berlinTagPlus(von, -7); else bis = berlinTagPlus(bis, 7); }
      else if (A.wt != null && von > bis) von = berlinTagPlus(von, -7); else if (B.wt != null && von > bis) bis = berlinTagPlus(bis, 7); else if (von > bis && A.name) { bis = `${+bis.slice(0, 4) + 1}${bis.slice(4)}`; B.name = `${B.name.slice(0, -4)}${bis.slice(0, 4)}`; } else if (von > bis && !(A.jahr || B.jahr)) { if (vorbei) von = `${+von.slice(0, 4) - 1}${von.slice(4)}`; else bis = `${+bis.slice(0, 4) + 1}${bis.slice(4)}`; }
      if (von > bis) return null;
      if (und && A.art === "tag" && B.art === "tag") { const t1 = von, t2 = bis; return { von: t1, bis: t2, ...(berlinTagPlus(t1, 1) < t2 ? { nur: [t1, t2] } : {}), wort: `${wtVon(t1)}, ${dmj(t1)} und ${wtVon(t2)}, ${dmj(t2)}` }; }
      if (A.art === "woche" && B.art === "woche") { const fern = und && berlinTagPlus(A.von, 7) < B.von; return { von, bis, ...(fern ? { nur: [A, B].flatMap((p) => [0, 1, 2, 3, 4, 5, 6].map((k) => berlinTagPlus(p.von, k))) } : {}), wort: `KW ${kwVon(von)} ${und ? "und" : "bis"} ${kwVon(bis)} (${vonBis(von, bis)})`, wochen: true }; }
      if (A.name && B.name) return { von, bis, wort: `${A.name.slice(-4) === B.name.slice(-4) ? A.name.slice(0, -5) : A.name} ${und ? "und" : "bis"} ${B.name}`, monate: true };
      return { von, bis, wort: vonBis(von, bis) };
    }
  }
  // ---- seit, ab, bis zu einem Zeitpunkt
  if ((m = new RegExp(`\\bseit ${VOR}(${PUNKT})`).exec(n))) { const p = punkt(m[1], heute, true, { montag }); if (p && p.von <= heute) return { von: p.von, bis: heute, wort: p.von === heute ? `Heute, ${dmj(heute)}` : `Seit ${p.name || dmj(p.von)}`, seit: true }; }
  if ((m = new RegExp(`\\bab (?:(?:dem|den) )?(${PUNKT})`).exec(n))) { const p = punkt(m[1], heute, false, { montag }); if (p) return { von: p.von, bis: berlinTagPlus(p.von, 365), wort: `Ab ${p.name || dmj(p.von)}`, ab: true }; }
  if (/\bbis (?:zum )?(?:monatsende|ende des monats)\b/.test(n) && /\b(kost\w*|verbrauch\w*|ausgeb\w*|umsatz|gewinn|stunden|verdien\w*)\b/.test(n)) { const p = punkt("diesen monat", heute); return { von: p.von, bis: p.bis, wort: p.name }; }   // eine Summe bis Monatsende ist die des ganzen Monats
  if ((m = new RegExp(`\\bbis (?:spatestens )?${VOR}(${PUNKT})`).exec(n))) { const p = punkt(m[1], heute, false, { montag }); if (p && p.bis > heute) return { von: heute, bis: p.bis, wort: `Bis ${dmj(p.bis)}`, bisWann: true }; }
  // ---- die nächsten, die letzten n Tage, Wochen, Monate
  if ((m = /\b(nachste[nr]?|kommende[nr]?|letzte[nr]?|vergangene[nr]?) (\d{1,3}|[a-z]+) (tage?n?|wochen?|monate?n?)\b/.exec(n))) {
    const k = +m[2] || ZAHL[m[2]], vor = /^(nach|kom)/.test(m[1]); if (k) { const E = m[3][0], ziel = E === "m" ? monatPlus(heute, vor ? k : -k) : berlinTagPlus(heute, (vor ? 1 : -1) * (k * (E === "w" ? 7 : 1) - (vor ? 0 : 1))); return { von: vor ? heute : ziel, bis: vor ? ziel : heute, wort: `${vor ? "Die nächsten" : "Die letzten"} ${k} ${E === "m" ? "Monate" : E === "w" ? "Wochen" : "Tage"} (${vonBis(vor ? heute : ziel, vor ? ziel : heute)})` }; }
  }
  if ((m = /\b(in|vor) (\d{1,2}|[a-z]+) (tagen|wochen|woche)\b/.exec(n)) && (+m[2] || ZAHL[m[2]]) && !/\b(?:alter|langer|mehr|weniger|spatestens|innerhalb)\b/.test(n)) {
    const k = (+m[2] || ZAHL[m[2]]) * (m[1] === "in" ? 1 : -1); if (/^tag/.test(m[3])) return { tag: berlinTagPlus(heute, k) }; return { montag: berlinTagPlus(montagVon(heute), k * 7) };
  }
  if (wo && /^(uber|vorletz)/.test(wo)) return { montag };
  if (/\bvorgestern\b/.test(n)) return { tag: berlinTagPlus(heute, -2) };
  // ---- Anfang, Mitte, Ende eines Monats
  if ((m = new RegExp(`\\b((?:anfang|mitte|ende) (?:${MON.join("|")})(?: 20\\d{2})?)\\b`).exec(n))) { const p = punkt(m[1], heute, vorbei); if (p) return { von: p.von, bis: p.bis, wort: `${p.teil[0].toUpperCase()}${p.teil.slice(1)} ${p.name} (${vonBis(p.von, p.bis)})` }; }
  // ---- ein Jahr
  if (!new RegExp(`\\b(${MON.join("|")}|woche|monat|quartal|halbjahr|kw|tag|heute|gestern|morgen|${WW})\\b|\\d\\.`).test(n)) {
    const j = +heute.slice(0, 4), jahr = /\b(letzte[ns]?|vorige[ns]?|vergangene[ns]?) jahr\b/.test(n) ? j - 1 : /\b(nachste[ns]?|kommende[ns]?) jahr\b/.test(n) ? j + 1 : /\b(diese[sm]?|dies|laufende[ns]?|ganze[ns]?) jahr\b/.test(n) ? j : +(/\b(?:jahr|in|fur|seit|von) (20[2-3]\d)\b/.exec(n) || [])[1] || 0;
    if (jahr) return { von: `${jahr}-01-01`, bis: `${jahr}-12-31`, wort: String(jahr), jahr };
  }
  return null;
}
