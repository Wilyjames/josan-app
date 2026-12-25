// ============================================================
//  Z0 · 25.12.2026 (240 Fragen der Leitung, die niemand kannte : Tage 3 von 20) — EINE FRAGE AN DEN PLAN, AUS IHREN TEILEN GELESEN.
//  Nicht der Satz wird gesucht, sondern was darin steht : WAS (welcher Tag, wann wieder, wie viele, wer, wo, wie viel Uhr, wie lange am Stück, im Schnitt, ja oder nein)
//  × WORAUF (Nacht, Funktion, Baustelle, Person, Wochentag, Feiertag) × WANN (ein Tag, zwei Tage, Woche, Monat, Jahr).
//  Die Regel, die sie sicher macht : JEDES Wort muss verstanden sein. Bleibt ein Wort übrig (« Umsatz », « Urlaub », « eingestempelt »), ist es nicht diese Frage : null, und der Weg von gestern gilt.
//  PUR : liest nichts, rechnet nichts. Die Antwort steht in wissen/fragen/leser/planFrage1225.js.
// ============================================================
import { berlinTag, berlinTagPlus } from "../dates.js"; import { ohneGerede } from "./tagesFrage1225.js";

const WT = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const plus = berlinTagPlus, zwei = (n) => String(n).padStart(2, "0"), gross = (w) => w[0].toUpperCase() + w.slice(1), de = (iso) => iso.split("-").reverse().join("."), wt = (iso) => (new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7, montag = (iso) => plus(iso, -wt(iso));
const ende = (mk) => { const [j, m] = mk.split("-").map(Number); return `${mk}-${zwei(new Date(Date.UTC(j, m, 0)).getUTCDate())}`; };
export const kwVon = (iso) => { const d = new Date(`${plus(montag(iso), 3)}T12:00:00Z`), j = Date.UTC(d.getUTCFullYear(), 0, 1); return Math.floor((d - j) / 6048e5) + 1; };
const tagZ = (iso) => ({ art: "tag", von: iso, bis: iso, wort: `${gross(WT[wt(iso)])}, ${de(iso)}` }), wocheZ = (mo) => ({ art: "woche", von: mo, bis: plus(mo, 6), wort: `KW ${kwVon(mo)} (${de(mo)} bis ${de(plus(mo, 6))})` });
const monatZ = (mk) => ({ art: "monat", von: `${mk}-01`, bis: ende(mk), wort: `${gross(MON[+mk.slice(5) - 1])} ${mk.slice(0, 4)}` }), spanneZ = (von, bis, wort = "") => ({ art: "spanne", von, bis, wort: wort || `${de(von)} bis ${de(bis)}` });

/** Wie es klingt : ein Buchstabe mehr oder weniger, « w » für « v », « k » für « c » machen keinen anderen Namen. */
export const klang = (w) => String(w).toLowerCase().replace(/ß/gu, "ss").normalize("NFD").replace(/[\u0300-\u036f]/gu, "").replace(/[^a-z0-9]/gu, "").replace(/ph/gu, "f").replace(/ie|y/gu, "i").replace(/th|dt/gu, "t").replace(/ck|c/gu, "k").replace(/w/gu, "v").replace(/([a-z])\1/gu, "$1");
function abstand(a, b) { if (Math.abs(a.length - b.length) > 3) return 9; let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i += 1) { const n = [i]; for (let j = 1; j <= b.length; j += 1) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; }
const nah = (a, b) => a === b || (Math.min(a.length, b.length) >= 5 && abstand(a, b) <= (Math.min(a.length, b.length) >= 9 ? 2 : 1));

// ---- die Wörter, die nichts entscheiden
const LEER = new Set(`der die das den dem des ein eine einen einem einer eines es sie er wir uns unser unsere unseren unserem unserer unsrer unsre unsere leit ihr man ich du mir mich dir bei bai beim im in ins am an auf uff aufn um zu zum zur von vom für fürs mit und oder aber als wie wo da dort dann denn doch mal eigentlich eig
 überhaupt noch no schon scho schonmal jetzt jetz grad gerade eben halt so also ähm äh öh ja bitte sag sagt mal gell gel etwa genau gesamt insgesamt zusammen alle alles allen aller überall überal komplett ist is isch sind san seid war waren warn wars wird werden wurde wurden sein gewesen gwesen
 hat haben hatte hatten hab ham hamma hammer hamm habn kann können könnt könnte könnten muss müssen musste mussten soll sollen sollte darf dürfen will gibt gab gabs gibts geht gehen ging steht stehen läuft laufen kommt kommen mein meine nämlich wirklich tatsächlich selber selbst auch nur eher ungefähr circa etwa rund
 laut plan planung plans wochenplan dienstplan einsatzplan drin drinnen geplant geplante geplanten planmäßig firma josan wily betrieb wieder jeweils pro je diese dieser dieses diesen diesem jene hier her hin raus ran los dran bis ab seit über der dessen was welche welcher welches welchen welchem s n nen ne ma mer wa wenn ob irgendwie irgendwo irgendwas
 trotzdem trotz heißt gemeint davon darunter dabei bisher bislang na nu tja mei gell oda odr orte ort stelle stellen vorgesehen verplant angesetzt drauf drauff eins einmal feiertag feiertage dass daß rein da's gehts geht's isses ists hinaus rüber weg de stecken hinstecken hinschicken`.split(/\s+/u));
/** Arbeiten, auf der Baustelle sein : davon handelt der Plan. */
const ARBEIT = /^(?:arbeit(?:e[tn]?|et|eten|en|stag|stage|stagen)?|gearbeitet|schaff(?:e[tn]?|t|en)|gschafft|geschafft|gschaffa|eingeteilt|einteilt|eideilt|eingeplant|eingesetzt|eingesetz|einsatz|einsätze|einsätzen|schichte?n?|dienste?n?|draußen|draussen|baustellen?|unterwegs|besetzt|raus|ran|dran|geschickt|rausgeschickt|machen|macht|gemacht|gewesen|arbeitstage?n?|belegt|tätig|dienstlich|ausrücken|fahren)$/u;
const LEUTE = /^(?:leute?n?|leuten?|männer|mann|personen|person|köpfe?n?|kopf|mitarbeiter[ns]?|kollegen|jemand(?:en)?|einer|irgendwer|irgendjemand|irgendeiner|jungs|mannschaft|verschiedene|verschiedenen|unterschiedliche|unterschiedlichen|personal)$/u, NIEMAND = /^(?:niemand(?:en)?|keiner|keinen|koiner|garkeiner)$/u;
const STUNDEN = /^(?:stunden|std|stund|arbeitsstunden)$/u, SCHICHT = /^(?:schichten|einsätze|dienste|einsätzen)$/u, NACHT = /^(?:nachts?|nachtschicht(?:en)?|nachtdienste?|nachtarbeit|nachtstunden|nächte|mitternacht|nachteinsatz|nachteinsätze)$/u, TAGS = /^(?:tagsüber|tagschicht(?:en)?|tagdienst)$/u, FRUEH = /^frühschicht(?:en)?$/u, SPAET = /^spätschicht(?:en)?$/u;
const FUNKTION = [["100", /^(?:si|sis|sipos?|sicherungsposten|sicherungsleute|posten)$/u], ["150", /^(?:sa|sas?kras?|sakras?|sicherungsaufsicht(?:en)?|aufsicht(?:en)?)$/u], ["300", /^sas$/u], ["325", /^(?:büps?|bueps?|bahnübergangsposten)$/u], ["200", /^helfer$/u]];
const VIEL = /^(?:(?:aller)?meisten?|meiste[nrs]?|längsten?|öftesten|häufigsten|stärksten|vollsten)$/u, WENIG = /^(?:wenigsten?|geringsten|kleinsten|ruhigsten|kürzesten|schwächsten)$/u, OFT = /^(?:öftesten|häufigsten|oft)$/u, LANG = /^(?:längste[nrs]?|kürzeste[nrs]?|lange?|lang)$/u;
const ANFANG = /^(?:beginn(?:t|en)?|anfang(?:en)?|fängt|fangen|fangt|angefangen|start(?:et|en)?|losgehen|losgeht|startzeit|erste[rn]?|frühesten?|treffen)$/u, SCHLUSS = /^(?:feierabend|schluss|schluß|fertig|ende|endet|enden|aufhören|aufhört|hört|heim|heimkommen|letzten?|letztn|letzter)$/u, UHR = /^(?:uhr|uhrzeit)$/u;
const TAGWORT = /^(?:tage?n?|datum|wochentag)$/u, FREI = /^(?:frei|freie[nr]?|daheim|zuhause)$/u;
const VERGANGEN = /(?:^|\s)(?:war|waren|warn|wars|hatte|hatten|gab|gabs|gestern|gewesen|gwesen|gearbeitet|gschafft|geschafft|gemacht|(?:hat|hab|haben|ham|hamma|hammer)\s.*(?:eingeteilt|eingesetzt|gebraucht|gehabt|ge\p{L}+t))(?!\p{L})/u;
const KORREKTUR = /(?:^|\s)(?:nein|nee|ne|nö|warte|quatsch|besser gesagt|vielmehr|halt nein)(?!\p{L})/u;

// ---- die Zeit
const W = `(?:${WT.join("|")})`, M = `(?:${MON.join("|")}|jänner|feber)`, VOR = "(?:(?:am|den|der|dem|an|im|in|vom|für|fürs|von|zum|über|übers|das|die|bis|jetzt|also|ganzen?|gesamten?|kompletten?|komplette)\\s+)*", LETZT = "(?:letzte[nrsm]?|letztes|vorige[nrsm]?|vergangene[nrsm]?|letztn)", NAECHST = "(?:nächste[nrsm]?|kommende[nrsm]?|naechste[nrsm]?|nächstn|nächst)", DIES = "(?:diese[nrsm]?|laufende[nrsm]?|aktuelle[nrsm]?|jetzige[nrsm]?)";
const NACH = "(?![\\p{L}\\d])", VORN = "(^|[\\s,(])", Z = (re) => new RegExp(`${VORN}${VOR}${re}${NACH}`, "gu"), KWZ = { eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, einundfünfzig: 51, zweiundfünfzig: 52, dreiundfünfzig: 53 };
/** Der bare Wochentag, der Monat ohne Jahr : zurück, wenn der Satz von Gewesenem spricht, sonst der nächste. */
function monatNah(m, H, zurueck) { const j = +H.slice(0, 4), c = +H.slice(5, 7), l = [j - 1, j, j + 1].map((y) => ({ mk: `${y}-${zwei(m)}`, ab: (y - j) * 12 + m - c })); const p = l.filter((x) => (zurueck ? x.ab <= 0 : x.ab >= -8)).sort((a, b) => Math.abs(a.ab) - Math.abs(b.ab) || b.ab - a.ab); return p[0].mk; }
const ZEITEN = [
  [Z("zwischen\\s+weihnachten\\s+und\\s+(?:neujahr|silvester)|zwischen\\s+den\\s+jahren"), (_m, H) => { const j = +H.slice(0, 4) - (H.slice(5, 7) === "01" ? 1 : 0); return spanneZ(`${j}-12-27`, `${j}-12-31`); }],
  [Z("(?:vom\\s+)?(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})?\\s*(?:bis|-|–)\\s*(?:zum\\s+)?(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})?"), (m, H, v) => { const b = tagNah(+m[5], +m[6], m[7], H, v), a = tagNah(+m[2], +m[3], m[4] || (b || "").slice(0, 4), H, v); return a && b && a <= b ? spanneZ(a, b) : null; }],
  [Z(`(?:${W}[\\s,]+(?:(?:den|dem|der)\\s+)?)?(\\d{1,2})\\.\\s?(\\d{1,2})(?:\\.(?:\\s?(\\d{4}))?)?`), (m, H, v) => { const t = tagNah(+m[2], +m[3], m[4], H, v); return t && tagZ(t); }],
  [Z(`(?:${W}[\\s,]+(?:(?:den|dem|der)\\s+)?)?(\\d{1,2})\\.?\\s+(${M})(?:\\s+(\\d{4}))?`), (m, H, v) => { const t = tagNah(+m[2], monatNr(m[3]), m[4], H, v); return t && tagZ(t); }],
  [Z("(?:heilig\\s?abend|heiligen\\s+abend)"), (_m, H, v) => tagZ(tagNah(24, 12, null, H, v))],
  [Z("(?:zweite[nr]?|2\\.)\\s+weihnachts(?:feier)?tag"), (_m, H, v) => tagZ(tagNah(26, 12, null, H, v))], [Z("(?:erste[nr]?|1\\.)\\s+weihnachts(?:feier)?tag"), (_m, H, v) => tagZ(tagNah(25, 12, null, H, v))],
  [Z("(?:weihnachten|weihnachtstage?n?|weihnachtsfeiertage?n?)"), (_m, H, v) => { const a = tagNah(24, 12, null, H, v); return spanneZ(a, plus(a, 2)); }], [Z("(?:den\\s+)?jahreswechsel"), (_m, H) => { const a = tagNah(31, 12, null, H, false); return spanneZ(a, plus(a, 1)); }],
  [Z("[sz][iy]lvester(?:nacht|abend)?"), (m, H, v) => ({ ...tagZ(tagNah(31, 12, null, H, v)), ...(/nacht/u.test(m[0]) ? { nacht: true } : {}) })], [Z("neujahr(?:stag)?"), (_m, H, v) => tagZ(tagNah(1, 1, null, H, v))], [Z("(?:heilige\\s+)?drei\\s?könige?(?:stag)?"), (_m, H, v) => tagZ(tagNah(6, 1, null, H, v))],
  [Z("vorgestern"), (_m, H) => tagZ(plus(H, -2))], [Z("gestern(?:\\s+(?:abend|nacht|früh))?"), (m, H) => ({ ...tagZ(plus(H, -1)), ...(/nacht/u.test(m[0]) ? { nacht: true } : {}) })], [Z("übermorgen"), (_m, H) => tagZ(plus(H, 2))], [Z("morgen\\s+nacht|morgen(?:\\s+früh)?"), (m, H) => ({ ...tagZ(plus(H, 1)), ...(/nacht/u.test(m[0]) ? { nacht: true } : {}) })],
  [Z("(?:heute|heut|heit|heint)(?:\\s+(?:abend|nacht|früh))?"), (m, H) => ({ ...tagZ(H), ...(/nacht/u.test(m[0]) ? { nacht: true } : {}) })],
  [Z(`(?:die\\s+)?(?:nächsten?|kommenden?|folgenden?)\\s+(\\d{1,2}|${Object.keys(KWZ).join("|")}|paar)\\s+(tage?n?|wochen?)`), (m, H) => { const n = +m[2] || KWZ[m[2]] || 3, t = /^w/u.test(m[3]) ? n * 7 : n; return spanneZ(plus(H, 1), plus(H, t), `Die nächsten ${n} ${/^w/u.test(m[3]) ? "Wochen" : "Tage"}, ${de(plus(H, 1))} bis ${de(plus(H, t))}`); }],
  [Z(`(?:die\\s+)?(?:letzten?|vergangenen?|vorigen?)\\s+(\\d{1,2}|${Object.keys(KWZ).join("|")}|paar)\\s+(tage?n?|wochen?)`), (m, H) => { const n = +m[2] || KWZ[m[2]] || 3, t = /^w/u.test(m[3]) ? n * 7 : n; return spanneZ(plus(H, 1 - t), H, `Die letzten ${n} ${/^w/u.test(m[3]) ? "Wochen" : "Tage"}, ${de(plus(H, 1 - t))} bis ${de(H)}`); }],
  [Z(`${LETZT}\\s+(${W})`), (m, H) => { let d = plus(H, -1); while (WT[wt(d)] !== m[2]) d = plus(d, -1); return tagZ(d); }],
  [Z(`${NAECHST}\\s+woche\\s+(?:am\\s+)?(${W})`), (m, H) => tagZ(plus(montag(H), 7 + WT.indexOf(m[2])))], [Z(`${LETZT}\\s+woche\\s+(?:am\\s+)?(${W})`), (m, H) => tagZ(plus(montag(H), WT.indexOf(m[2]) - 7))],
  [Z(`(${W})\\s+davor`), (m, _H, _v, vor) => { if (!vor || vor.art !== "tag") return null; let d = plus(vor.von, -1); while (WT[wt(d)] !== m[2]) d = plus(d, -1); return tagZ(d); }], [Z(`(${W})\\s+danach`), (m, _H, _v, vor) => { if (!vor || vor.art !== "tag") return null; let d = plus(vor.von, 1); while (WT[wt(d)] !== m[2]) d = plus(d, 1); return tagZ(d); }],
  [Z(`${LETZT}\\s+wochenende?`), (_m, H) => { const s = plus(montag(H), wt(H) === 6 ? -2 : -2); return spanneZ(s, plus(s, 1), `Wochenende ${de(s)} und ${de(plus(s, 1))}`); }], [Z(`${NAECHST}\\s+wochenende?`), (_m, H) => { const s = plus(montag(H), wt(H) >= 5 ? 12 : 5); return spanneZ(s, plus(s, 1), `Wochenende ${de(s)} und ${de(plus(s, 1))}`); }],
  [Z(`${DIES}\\s+wochenende?|wochenende`), (m, H, v) => { const s = plus(montag(H), v && wt(H) < 5 && !/dies/u.test(m[0]) ? -2 : 5); return spanneZ(s, plus(s, 1), `Wochenende ${de(s)} und ${de(plus(s, 1))}`); }],
  [Z(`${LETZT}\\s+woche|vorwoche`), (_m, H) => wocheZ(plus(montag(H), -7))], [Z(`woche\\s+davor`), (_m, H, _v, vor) => wocheZ(plus(montag(vor ? vor.von : H), -7))], [Z(`${NAECHST}\\s+woch(?:e)?`), (_m, H) => wocheZ(plus(montag(H), 7))], [Z("übernächste[nr]?\\s+woche|in\\s+(?:zwei|2)\\s+wochen"), (_m, H) => wocheZ(plus(montag(H), 14))], [Z(`${DIES}\\s+woche|die\\s+woche(?!\\s+über)`), (_m, H) => wocheZ(montag(H))],
  [Z("(?:kw|ka\\s+we|kalenderwoche|woche)\\s+(\\d{1,2}|" + Object.keys(KWZ).join("|") + ")"), (m, H, v) => { const n = +m[2] || KWZ[m[2]], l = Array.from({ length: 53 }, (_, i) => plus(montag(H), (i - 26) * 7)).filter((mo) => kwVon(mo) === n).sort((a, b) => (v ? (a > H) - (b > H) : 0) || Math.abs(Date.parse(a) - Date.parse(H)) - Math.abs(Date.parse(b) - Date.parse(H))); return l.length ? wocheZ(l[0]) : null; }],
  [Z(`${LETZT}\\s+monat|vormonat`), (_m, H) => monatZ(plus(`${H.slice(0, 7)}-01`, -1).slice(0, 7))], [Z(`${NAECHST}\\s+monat`), (_m, H) => monatZ(plus(ende(H.slice(0, 7)), 1).slice(0, 7))], [Z(`(?:${DIES}|den)\\s+monat|monat`), (_m, H) => monatZ(H.slice(0, 7))],
  [Z(`${LETZT}\\s+jahr`), (_m, H) => ({ art: "jahr", von: `${+H.slice(0, 4) - 1}-01-01`, bis: `${+H.slice(0, 4) - 1}-12-31`, wort: String(+H.slice(0, 4) - 1) })], [Z(`(?:neue[nms]?|${NAECHST})\\s+jahr`), (_m, H) => ({ art: "jahr", von: `${+H.slice(0, 4) + 1}-01-01`, bis: `${+H.slice(0, 4) + 1}-12-31`, wort: String(+H.slice(0, 4) + 1) })], [Z("heuer|(?:dies(?:es|em)?|dies|das|laufende[ns]?)\\s+jahr|jahr"), (_m, H) => ({ art: "jahr", von: `${H.slice(0, 4)}-01-01`, bis: `${H.slice(0, 4)}-12-31`, wort: H.slice(0, 4) })],
  [Z(`(${M})(?:\\s+(20\\d\\d))?`), (m, H, v) => monatZ(m[3] ? `${m[3]}-${zwei(monatNr(m[2]))}` : monatNah(monatNr(m[2]), H, v))],
  [Z(`(${W})`), (m, H, v) => { let d = H; const w = WT.indexOf(m[2]); if (v) while (wt(d) !== w) d = plus(d, -1); else while (wt(d) !== w) d = plus(d, 1); return tagZ(d); }],
];
const monatNr = (w) => (w === "jänner" ? 1 : w === "feber" ? 2 : MON.indexOf(w) + 1);
function tagNah(t, m, j, H, zurueck) { if (!(t >= 1 && t <= 31 && m >= 1 && m <= 12)) return null; const J = +H.slice(0, 4), l = (j ? [+j] : [J - 1, J, J + 1]).map((y) => `${y}-${zwei(m)}-${zwei(t)}`).filter((x) => { const d = new Date(`${x}T12:00:00Z`); return !isNaN(d) && d.getUTCDate() === t; }); if (!l.length) return null; if (j) return l[0]; if (zurueck) return l.filter((x) => x <= H).at(-1) || l[0]; return l.find((x) => x >= plus(H, -60)) || l.at(-1); }
/** Alle Zeiten im Satz, der Reihe nach, und der Satz ohne sie. « am Montag, nee, am Mittwoch » : die verbesserte gilt. */
export function zeitenIm(satz, heute, zurueck = false) {
  const T = []; let s = satz;
  for (const [re, lies] of ZEITEN) s = s.replace(re, (...a) => { const m = a.slice(0, a.findIndex((x) => typeof x === "number")), i = a[m.length], vor = T.filter((t) => t.i < i).sort((x, y) => y.i - x.i)[0]; const z = lies(m, heute, zurueck, vor); if (!z) return m[0]; const w = m[0].trim(), rand = /^(?:ab|seit)\s/u.test(w) ? "ab" : ""; T.push({ ...z, i, l: m[0].length, roh: w, ...(rand ? { rand } : {}) }); return `${m[1] || ""}${"§".repeat(Math.max(1, m[0].length - (m[1] || "").length))}`; });
  T.sort((a, b) => a.i - b.i); const raus = new Set();
  for (let i = 1; i < T.length; i += 1) { const dazwischen = s.slice(T[i - 1].i + T[i - 1].l, T[i].i), danach = s.slice(T[i].i + T[i].l, T[i].i + T[i].l + 14); if (KORREKTUR.test(dazwischen) || (/^\s*(?:mein(?:e|te)?\s+ich|meint\s+ich)/u.test(danach) && !/\sund\s/u.test(dazwischen))) raus.add(T[i - 1]); }
  for (const t of T) { const v = /(?:^|\s)(ab|nach|vor|seit|bis)\s+(?:dem\s+|zum\s+|den\s+)?$/u.exec(s.slice(0, t.i + (/^\s/u.test(satz.slice(t.i)) ? 1 : 0))); if (v && !t.rand) { t.rand = v[1]; } if (/^bis\s/u.test(t.roh)) t.rand = "bis"; }
  let L = T.filter((t) => !raus.has(t));
  { const tag = L.filter((t) => t.art === "tag"), wo = L.filter((t) => t.art === "woche"); if (tag.length === 1 && wo.length === 1 && WT.some((x) => tag[0].roh.endsWith(x)) && !(tag[0].von >= wo[0].von && tag[0].von <= wo[0].bis) && !/als/u.test(s)) { Object.assign(tag[0], tagZ(plus(wo[0].von, wt(tag[0].von)))); } }   // « Dienstag nächste Woche »
  L = L.filter((t, i) => !L.some((u, k) => k !== i && !u.rand && !t.rand && u.von >= t.von && u.bis <= t.bis && (u.von !== t.von || u.bis !== t.bis || k < i)));   // « am Samstag und am Sonntag, also das Wochenende » : das Größere sagt nichts Neues
  return { zeiten: L.map((t) => { const o = { ...t }; delete o.i; delete o.l; delete o.roh; return o; }), rest: s.replace(/§+/gu, " § ").replace(/ {2,}/gu, " ").replace(KORREKTUR.source ? new RegExp(KORREKTUR.source, "gu") : /$^/u, raus.size ? " " : "$&") };
}

// ---- die Namen
const ORTSART = /^(?:gbf|hbf|bf|bahnhof|hauptbahnhof|güterbahnhof|strecke|heimstrecke|tunnel|tunell|bü|bue|bahnübergang)$/u;
/** Die Baustelle im Satz, auch zerteilt oder nach Gehör geschrieben, und die Wörter ohne sie. Zwei verschiedene : beide. */
function orteFinden(w, orte) {
  const O = orte.map((o) => { const l = o.split(/[\s\-/]+/u).filter(Boolean); return { o, erst: klang(l[0]), ganz: klang(l.join("")) }; }).filter((x) => x.erst.length >= 4), da = []; let L = [...w];
  for (let n = 4; n >= 1; n -= 1) for (let i = 0; i + n <= L.length; i += 1) {
    const teil = L.slice(i, i + n); if (teil.some((x) => x.startsWith("§") || (x.length < 3 && n > 1) || /^\d|,/u.test(x)) || (n > 1 && ZEITWORT.test(teil[0])) || (n === 1 && (LEER.has(teil[0]) || ARBEIT.test(teil[0]) || teil[0].length < 5))) continue; const k = klang(teil.join("")); if (k.length < 5) continue;
    const t = O.filter((x) => k === x.ganz || k === x.erst), f = t.length ? t : O.filter((x) => (n > 1 && nah(k, x.ganz)) || nah(k, x.erst)); if (new Set(f.map((x) => x.o)).size !== 1) continue;
    da.push(f[0].o); L.splice(i, n, "§o"); while (L[i + 1] && ORTSART.test(L[i + 1])) L.splice(i + 1, 1); }
  if (!da.length && L.some((x) => /^tunn?ell?$/u.test(x))) { const t = orte.filter((o) => /tunnel/iu.test(o)); if (t.length === 1) { da.push(t[0]); L = L.map((x) => (/^tunn?ell?$/u.test(x) ? "§o" : x)); } }
  return { orte: [...new Set(da)], w: L };
}
const ZEITWORT = new RegExp(`^(?:${WT.join("|")}|${MON.join("|")}|heute?|morgen|übermorgen|(?:vor)?gestern|nächste[nrsm]?|letzte[nrsm]?|woche|monat|jahr|erste[nrsm]?|zweite[nrsm]?|meisten|wenigsten|mitwoch|abend|nacht|nachts)$`, "u");
/** « Fällt » ist nicht Falk, « miete » nicht Mila : Wörter, die einem Vornamen nur ähneln. */
const KEIN_NAME = /^(?:fällt|falls|fall|halb|also|alte?|alles|eine[nrms]?|kein|gern[e]?|genau|links?|lohn|paar|darf|dabei|ihnen|jahre?|jede[nr]?|kurz|liste|mal|miete|mitte|offen|plan|preis|quer|sauer|teuer|unter|viele|wann|weil|zelt|bruder|leis(?:e|tung)|spät|spart|hallo|hammer|hanne?|spaß|größe)$/u;
function personenFinden(w, personen) {
  const P = personen.map((p) => { const l = p.split(/\s+/u).filter(Boolean); return { p, vor: klang(l[0]), nach: klang(l.slice(1).join("")) }; }).filter((x) => x.vor.length >= 3), da = [], L = [...w];
  const eins = (l) => (new Set(l.map((x) => x.p)).size === 1 ? l[0] : null);
  for (let i = 0; i < L.length; i += 1) {
    const x = L[i]; if (x.startsWith("§") || LEER.has(x) || ARBEIT.test(x) || LEUTE.test(x) || ZEITWORT.test(x)) continue; const k = klang(x), kurz = k.replace(/s$/u, "");
    const v = P.filter((y) => y.vor === k || y.vor === kurz), f = v.length ? v : KEIN_NAME.test(x) ? [] : P.filter((y) => y.vor.length >= 4 && k.length >= 4 && k[0] === y.vor[0] && abstand(k, y.vor) <= 1);
    if (f.length) { for (let n = 3; n >= 1; n -= 1) { const t = L.slice(i + 1, i + 1 + n); if (t.length < n || t.some((y) => y.startsWith("§"))) continue; const nk = klang(t.join("")), g = f.filter((y) => y.nach && (nk === y.nach || nk === `${y.nach}s` || (nk.length >= 6 && abstand(nk, y.nach) <= 3 && nk[0] === y.nach[0]))); if (eins(g)) { da.push(g[0].p); L.splice(i, n + 1, "§p"); break; } } if (L[i] === "§p") continue; const e = eins(f); if (!e) return null; da.push(e.p); L[i] = "§p"; continue; }
    for (let n = 3; n >= 1; n -= 1) { const t = L.slice(i, i + n); if (t.length < n || t.some((y) => y.startsWith("§"))) continue; const nk = klang(t.join("")); if (nk.length < 5) continue; const e = eins(P.filter((y) => y.nach.length >= 5 && (nk === y.nach || (n === 1 && nah(nk, y.nach)) || (n > 1 && abstand(nk, y.nach) <= 1)))); if (e) { da.push(e.p); L.splice(i, n, "§p"); break; } }
  }
  return { personen: [...new Set(da)], w: L };
}

const FEHLT = /^(?:fehlen|fehlt|fehlte|offene?[nr]?|unbesetzte?[nr]?|unbesetzt|lücken?|gesucht)$/u, WAGEN = /^(?:autos?|wagen|fahrzeuge?|karren?|busse?)$/u;
/** Zerteilte und schnell getippte Wörter des Plans. */
const GANZ = [[/\bfeier\s+abend/gu, "feierabend"], [/\bnacht\s+schicht/gu, "nachtschicht"], [/\b(früh|spät|tag)\s+schicht/gu, "$1schicht"], [/\bbau\s?stell(?:e|n|en|)?(?!\p{L})/gu, "baustelle"], [/\bsicherungs?\s?auf\s?sicht/gu, "sicherungsaufsicht"], [/\bein\s+(geteilt|geplant|gesetzt)/gu, "ein$1"], [/\bdurch\s+gearbeitet/gu, "gearbeitet"], [/\bwieviele?(?!\p{L})/gu, "wie viele"], [/\bwie\s+viele?\s+uhr|\bwiefiel\s+uhr/gu, "wie viele uhr"], [/\bmitwoch/gu, "mittwoch"], [/\bwochende/gu, "wochenende"], [/\bwochhe/gu, "woche"], [/\bdraus+en/gu, "draußen"], [/\blängschd?en/gu, "längsten"], [/\bnächschd?te?/gu, "nächste"], [/\bnächsten?\s+mal/gu, "nächste mal"], [/\bmitter\s+nacht/gu, "mitternacht"], [/\bdrei\s+königs?\s?tag/gu, "dreikönigstag"], [/\bletzte\s+(?=mal)/gu, "letzte "], [/(^|\s)letztes?\s+wochende/gu, "$1letztes wochenende"]];
const IDEE = (s, re) => re.test(` ${s} `);

/**
 *  @returns null : keine Frage an den Plan, oder ein Wort blieb unverstanden · sonst
 *  { was, einheit, zeiten, ort, person, nacht, funktion, wtag, feiertag, tagsArt … }
 */
export function planFrage(satz, { orte = [], personen = [], jetzt = new Date() } = {}) {
  let s = ohneGerede(String(satz || "").trim()); if (!s || s.length > 220 || s.startsWith("⇢") || /["„“»«]|:\s/u.test(s)) return null;
  s = ` ${s.toLowerCase().replace(/[?!;]+/gu, " ").replace(/,(?!\d)/gu, " , ").replace(/(\p{L})\.(?=\s|$)/gu, "$1 ").replace(/\s+/gu, " ").trim()} `; for (const [re, z] of GANZ) s = s.replace(re, z);
  const roh0 = s.split(/\s+/u).filter(Boolean), O = orteFinden(roh0, orte), P = personenFinden(O.w, personen); if (!P || O.orte.length > 1 || P.personen.length > 1) return null; s = ` ${P.w.map((x) => (x === "§o" ? "ºo" : x === "§p" ? "ºp" : x)).join(" ")} `;   // die Namen zuerst : « Morgen thal » ist nicht morgen
  const H = berlinTag(jetzt), zurueck = VERGANGEN.test(s), Z = zeitenIm(s, H, zurueck); let w = Z.rest.replace(/[^\p{L}\d§º.\s]/gu, " ").replace(/\.(?!\d)/gu, " ").split(/\s+/u).filter(Boolean);
  const umUhr = /(?:^|\s)um\s+(\d{1,2}|ein|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|mitternacht)(?:[:.](\d{2}))?(?:\s+uhr)?(?:\s+(nachts|früh|morgens|abends|nachmittags|mittags))?(?=\s)/u.exec(` ${w.join(" ")} `); let um = ""; if (umUhr && /uhr|nachts|früh|morgens|abends|mittags|mitternacht/u.test(umUhr[0]) && !/ (?:wie viele uhr|wann) /u.test(` ${w.join(" ")} `)) { let h = umUhr[1] === "mitternacht" ? 0 : umUhr[1] === "ein" ? 1 : /^\d/u.test(umUhr[1]) ? +umUhr[1] : KWZ[umUhr[1]]; if (/abends|nachmittags/u.test(umUhr[3] || "") && h < 12) h += 12; if (h < 24) { um = `${zwei(h)}:${umUhr[2] || "00"}`; w = ` ${w.join(" ")} `.replace(umUhr[0], " ").split(/\s+/u).filter(Boolean); } }
  // Wendungen, bevor die Wörter einzeln gelesen werden
  let t = ` ${w.join(" ")} `; const nimm = (re) => { const h = re.test(t); if (h) t = t.replace(new RegExp(re.source, `${re.flags.replace("g", "")}g`), " ¤ "); return h; };
  const amStueck = nimm(/ (?:am stück|hintereinander|hinter einander|in folge|nacheinander)(?= )/u) | nimm(/ ohne (?:einen? |auch nur einen )?(?:freien )?(?:tag )?(?:pause|frei)(?= )/u), schnitt = nimm(/ (?:im |am |der )?(?:schnitt|durchschnitt(?:lich)?)(?= )/u), jeSchicht = nimm(/ (?:pro|je) (?:schicht|tag)(?= )/u), mitWem = nimm(/ mit wem(?= )/u);
  const letztMal = nimm(/ (?:das |s |'s )?(?:letzte[sn]?|letscht) ?mal(?= )| zuletzt(?= )| (?:der |den |am )?letzte[rn]? (?:tag|arbeitstag|werktag|schicht|einsatz|dienst|nachtschicht)(?= )/u), naechstRoh = !/ uhr /u.test(t) && nimm(/ (?:das |s |'s )?(?:nächste[sn]?|erste[sn]?) ?mal(?= )| als nächstes(?= )| (?:der |die |den |am )?(?:nächste[rn]?|nächst|erste[rn]?) (?:tag|arbeitstag|werktag|schicht|einsatz|dienst|nachtschicht|feiertag)(?= )| (?:der |die )?erste wo(?= )/u);
  const naechstMal = naechstRoh; const nacht0 = / (?:letzte[rn]?|nächste[rn]?|erste[rn]?) nachtschicht /u.test(Z.rest.replace(/\s+/gu, " ")), los = nimm(/ (?:(?:am )?wenigsten|meisten|mehr|viel|weniger) los(?= )/u) ? / wenig/u.test(` ${w.join(" ")} `) ? "wenig" : "viel" : "", gehtLos = nimm(/ gehts? (?:es )?(?:denn |da |dann )*(?:wieder )?(?:richtig )?los(?= )| (?:mit der )?erste[nr]? schicht(?= )/u);
  const nurOder = nimm(/ nur nachts(?: oder (?:auch |a |au )?tagsüber)?(?= )| (?:nachts oder tagsüber|tagsüber oder nachts|tags oder nachts)(?= )/u), kommOhne = nimm(/ (?:gar|überhaupt) (?:keiner|niemand|koiner)(?= )/u); nimm(/ (?:nicht|net|ned) die stunden sondern(?: die)?(?= )/u); nimm(/ (?:der |die )?(?:sich )?(?:da |dort )?(?:gut )?auskennt?(?= )/u); const davonMehr = nimm(/ mehr(?: leute)?(?= )/u) ? "mehr" : nimm(/ weniger(?= )/u) ? "weniger" : ""; nimm(/ (?:ich mein(?:e|te)?|mein ich|meint ich|quasi|sozusagen)(?= )/u); nimm(/ gleich viele?(?= )/u);
  const oft = nimm(/ wie oft(?= )/u), kein = nimm(/ (?:noch )?keine?[nrms]?(?= (?:sicherungs|aufsicht|sa |sakra|si |sipo|büp|helfer|sas |leute|schicht|nachtschicht|einsatz|dienst))/u); nimm(/ (?:oder|od[ae]r) (?:noch |no |a |auch |schon )*(?:nicht|net|ned|nix|nichts|nit)(?= )/u);
  const immer = nimm(/ (?:an )?(?:einem|den|die|nem|n) feiertag(?:en)?(?= )| feiertags?(?= )/u); w = t.split(/\s+/u).filter((x) => x && x !== "¤");
  // jedes übrige Wort hat einen Platz
  const hat = (re) => w.some((x) => re.test(x)), f = {}; for (const x of w) { const c = FUNKTION.find(([, re]) => re.test(x)); if (c && !(c[0] === "100" && x === "posten")) { if (f.funktion && f.funktion !== c[0]) return null; f.funktion = c[0]; } }
  const wtagW = / (?:an )?(?:einem|nem|n|jedem) §/u.test(Z.rest) && Z.zeiten.length ? Z.zeiten.find((z) => z.art === "tag" || /Wochenende/u.test(z.wort || "")) : null, werktag = hat(/^werktags?$/u);
  const bekannt = (x) => x.startsWith("§") || x === "ºo" || x === "ºp" || LEER.has(x) || [FEHLT, WAGEN, ARBEIT, LEUTE, NIEMAND, STUNDEN, SCHICHT, NACHT, TAGS, FRUEH, SPAET, VIEL, WENIG, OFT, LANG, ANFANG, SCHLUSS, UHR, TAGWORT, FREI].some((re) => re.test(x)) || FUNKTION.some(([, re]) => re.test(x)) || /^(?:wer|wen|wem|wann|wohin|viele?|viel|werktags?|mehr|weniger|häufig|oft|einzige[nr]?|ganzen?|ganze|vorher|danach|erst|zurzeit|momentan|außerdem|zwischen|jeder|jeden|sonst|geben|gebraucht|brauchen|braucht|gehabt|arbeitenden?|haben|wochentags?|zeitpunkt|nachher|bleiben|bleibt|müssma|müss|posten|gleichzeitig|ab|nach|vor|seit|bis|wäre|dafür|fall(?:en|t)|fällt)$/u.test(x);
  const fremd = w.filter((x) => !bekannt(x)); if (fremd.length) return null;
  const nacht = nacht0 || hat(NACHT) || Z.zeiten.some((z) => z.nacht), wieViele = oft || IDEE(t, / wie viele? /u) || hat(/^viele?$/u) && / wie /u.test(t), uhr = hat(UHR), std = hat(STUNDEN) || / nachtstunden /u.test(t), leute = hat(LEUTE), schichten = hat(SCHICHT), frei = hat(FREI) || (hat(/^(?:hin)?stecken$|^hinschicken$/u) && / (?:kann|könnt|könnte|können) /u.test(t)), wer = hat(/^(?:wer|wen)$/u), wann = hat(/^wann$/u), keiner = kommOhne || hat(NIEMAND);
  const max = los || (hat(VIEL) || hat(/^längste[nrs]?$/u) ? "viel" : hat(WENIG) ? "wenig" : ""), welchTag = / (?:welche[rnms]?|was für (?:ein|einem|einen)) (?:\S+ )?(?:tage?n?|datum|wochentag)(?= )/u.test(t) || (/ (?:welche[rnms]?) /u.test(t) && hat(/^tage?n?$|^werktag$/u)), welcheTage = / (?:tage|tagen) /u.test(t) && welchTag, baust = / (?:welche[rnms]?|was für) (?:\S+ )?baustellen?(?= )/u.test(t) || / welche[rnms]? orte?n? /u.test(t), wo = / wo(?:hin)? /u.test(t), arbeit = hat(ARBEIT) || leute || nacht || schichten || !!f.funktion;
  const zeiten = Z.zeiten.filter((z) => z !== wtagW), basis = { zeiten, ort: O.orte[0] || null, person: P.personen[0] || null, nacht, tagsueber: hat(TAGS), frueh: hat(FRUEH), spaet: hat(SPAET), funktion: f.funktion || null, wtag: wtagW ? (wtagW.art === "tag" ? [wt(wtagW.von)] : [5, 6]) : werktag ? [0, 1, 2, 3, 4] : null, feiertag: !!immer || / welcher feiertag /u.test(t) || / feiertag /u.test(t) && naechstMal, zurueck, heute: H };
  const einheit = std ? "stunden" : schichten ? "schichten" : (oft || / (?:tage|nächte) /u.test(t)) && wieViele ? "tage" : "personen", R = (was, mehr = {}) => ({ ...basis, was, einheit, ...mehr });
  const nurTag = zeiten.length === 1 && zeiten[0].art === "tag" && !zeiten[0].rand;
  const fehlt = hat(FEHLT), wagen = hat(WAGEN); if (fehlt && wagen) return null;
  if (um) return !fehlt && !wagen && !basis.person && !max && zeiten.length < 2 && (wer || wieViele || leute || arbeit) && (!zeiten.length || nurTag) ? R("um", { um, nacht: false, zeiten: zeiten.length ? (zeiten[0].nacht && um < "07:00" ? [tagZ(plus(zeiten[0].von, 1))] : zeiten) : [tagZ(H)] }) : null;
  if (wagen) return basis.ort && zeiten.length === 1 && !max && !frei && !keiner && !kein && !letztMal && !naechstMal && !uhr && / (?:welche[rnms]?|was für|wie viele?) /u.test(t) && !/ (?:wer|wen) /u.test(t) ? R("wagen") : null;
  if (fehlt) return !basis.person && !wer && !keiner && !kein && !uhr && !letztMal && !basis.feiertag && zeiten.length === 1 && (leute || schichten || nacht || basis.funktion || hat(ARBEIT) || hat(/^posten$/u)) ? R("fehlt", { je: max ? (welchTag || wann ? "tagMax" : wo || baust ? "ortMax" : "") : welchTag || wann ? "tag" : wo || baust ? "ort" : "", wenig: max === "wenig" }) : null;
  if (kein && !(welchTag && zeiten.length && arbeit)) return null; if (kein) return R("tageOhne");
  if (basis.feiertag && !letztMal && !naechstMal) return null;
  if (nurOder) return basis.ort || basis.person ? R("nachtTag", { nacht: false, tagsueber: false }) : null;
  if (amStueck) return basis.person && (wieViele || / wie lange? /u.test(t)) ? R("stueck") : null;
  if (mitWem) return basis.person && zeiten.length === 1 && arbeit ? R("mitWem") : null;
  if (jeSchicht && !schnitt) return basis.ort && (wieViele || basis.funktion) && !std ? R("jeTag") : null;
  if (schnitt) return (wieViele || leute || schichten || std) && !basis.person ? R("schnitt") : null;
  // zwei Zeiten : zählen und vergleichen
  if (zeiten.length === 2 && !zeiten.some((z) => z.rand) && !welchTag && !uhr && (davonMehr || wieViele || los || max)) return arbeit || los ? R("vergleich", { zwei: true, ...(wo || max || davonMehr ? { mehr: davonMehr === "weniger" || max === "wenig" ? "weniger" : "mehr" } : {}) }) : null;
  if (zeiten.length > 1 || davonMehr) return null;
  // die Uhrzeit eines Tages
  const an = gehtLos || hat(ANFANG), aus = hat(SCHLUSS) || / bis wann | bis wie viele uhr /u.test(t); if ((uhr || (wann && (an || aus) && (nurTag || nacht && zeiten.length))) && !letztMal && !naechstMal && !max && !welchTag && zeiten.length && zeiten[0].bis <= plus(zeiten[0].von, 1) && (an || aus || uhr)) return R("uhr", { anfang: !!an || !aus, schluss: !!aus });
  if (uhr) return null;
  if (welchTag || (max && wann)) {
    if (frei && basis.person) return R(welcheTage || !naechstMal ? "tageFrei" : "naechstFrei"); if (frei) return null;
    if (max) return R("tagMax", { wenig: max === "wenig", ...(hat(LANG) ? { einheit: "stunden" } : {}) }); if (keiner) return R("tagKeiner", { rueck: !!letztMal || zurueck });
    if (letztMal) return R("letzt"); if (naechstMal || / wieder /u.test(t)) return R("naechst"); if (!arbeit && !basis.person && !basis.ort) return null; return zeiten.length ? R("tage") : null;
  }
  if (frei && basis.person && zeiten.length === 1 && !nurTag && (wann || wo)) return R("tageFrei"); if (frei) return null;
  if (keiner && wann) return R("tagKeiner", { rueck: !!letztMal || zurueck });
  if (letztMal && (wann || wo || basis.person)) return arbeit || basis.person || basis.ort ? R("letzt") : null;
  if ((naechstMal && (wann || wo || basis.person || basis.feiertag)) || (wann && / wieder /u.test(t)) || (wann && !zurueck && basis.person && arbeit && !zeiten.length)) return arbeit || basis.person || basis.ort || basis.feiertag ? R("naechst") : null;
  if (naechstMal || letztMal || wann || aus && !arbeit) return null;
  if (baust || wo) { if (keiner) return zeiten.length ? R("ortKeiner") : null; if (max) return zeiten.length ? R("ortMax", { wenig: max === "wenig", einheit: std ? "stunden" : leute ? "personen" : "schichten" }) : null; return zeiten.length && (!nurTag || nacht || basis.funktion) && !basis.ort ? R("wo") : null; }
  if (wer) { if (keiner || / noch nie | nie /u.test(t)) return null; if (max) return !std && (zeiten.length || basis.ort) ? R("werMax", { wenig: max === "wenig", einheit: hat(LANG) ? "stunden" : "schichten" }) : null; return zeiten.length && arbeit && (nacht || basis.funktion || basis.tagsueber || !nurTag) && !basis.person ? R("wer") : null; }
  if (wieViele) return zeiten.length && arbeit && !(basis.person && einheit !== "tage") && !(einheit === "stunden" && !nurTag && !nacht) ? R("anzahl") : null;
  if (/ welche schichten /u.test(t) && nacht && zeiten.length) return R("wer");
  // ohne Fragewort : « Hat Max gestern gearbeitet » fragt, « Max hat gestern gearbeitet wie geplant » meldet (der Teamleiter bestätigt so die Stunden)
  if (!/\?/u.test(satz) && !/^\s*(?:und |aber |also |na |sag mal )?(?:ob|hat|hatte|haben|habt|hast|ist|isch|sind|war|waren|wird|werden|gibt|gibts|arbeitet|arbeiten|schafft|schaffen|läuft|kommt|kommen|steht|stehen|fährt|muss|müssen|soll|geht|gab|gabs)(?=[\s'’])/iu.test(ohneGerede(satz)) && (zurueck || / (?:hat|haben|war|waren|ist|sind|gemacht|gearbeitet) /u.test(` ${String(satz).toLowerCase()} `))) return null;
  if (basis.person && zeiten.length === 1 && arbeit && !max) return R("obPerson");
  if (!basis.person && nurTag && (arbeit || hat(/^baustelle$/u)) && !max && !wer && !/ (?:was|wie|welche[rnms]?|warum|wieso) /u.test(t)) return R("obTag");
  return null;
}
