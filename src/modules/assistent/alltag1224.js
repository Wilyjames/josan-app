// ============================================================
//  WILY IM ALLTAG (A5, 24.12.2026) : ce qu'on demande à un téléphone. PUR : aucune lecture, aucun envoi ; le geste « link » ne part que si la personne appuie.
//  Mesuré dans l'app montée : « Wie spät ist es? », « Welche Kalenderwoche haben wir? », « Wie viel ist 17 mal 23? », « Ist morgen ein Feiertag? » finissaient
//  tous par « Diese Frage kenne ich nicht », « Wie heißt du? » citait un manuel, « Stell einen Wecker auf 5 Uhr » n'était pas un ordre.
//  La phrase ENTIÈRE doit correspondre : une question sur la maison garde son chemin. Appelé par unterwegs.js (bureau et téléphone).
//  → null · { f } la réponse · { satz } la phrase que Wily sait déjà préparer (rappel, tâches du jour, numéro de téléphone).
// ============================================================
import { berlinTag, berlinTagPlus, anzeigeTag, dayDate, isoDay } from "../../lib/dates.js";
import { feiertageJahr, feiertagKalenderNamen } from "../../lib/feiertagListe.js";
import { kwVon } from "../../lib/hotfixLesbar1215.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { treffpunktRoute, treffpunktOhneWort } from "../../lib/treffpunkt.js"; import { weekEinsaetze } from "../../lib/woche.js";
import { txt, klein, datumZahlen, tagLesen, sdVon, maVon, orteIm, orteImSatz, TAGWORT } from "./handelnBueroHilfe.js"; import { personenImSatz } from "./handelnEmpfaenger.js"; import { ansichtenVon } from "../../lib/roles.js";

const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const wochentag = (iso) => TAGE[new Date(`${iso}T12:00:00Z`).getUTCDay()];
const lang = (iso) => `${wochentag(iso)}, ${anzeigeTag(iso)}`;
const F = (kopf, { mehr = [], gesten = [], chips = [] } = {}) => ({ f: { sprache: "de", art: "antwort", kurz: true, saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).map((text) => ({ text }))], gesten, ...(chips.length ? { vorschlaege: chips } : {}) } });
const link = (id, text, href) => ({ id, art: "link", text, href });
const karte = (was) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(was)}`;
const VERKEHR = "https://www.google.com/maps/@?api=1&map_action=map&layer=traffic";
const uhr = (d) => new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(d);
const zahl = (n) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 4 }).format(n);
const WILY = "(?:josan|w[iy]l+(?:[iy]e?|ey))";

/** « Hey Wily, wie spät ist es denn? » → « wie spät ist es » */
const kern = (q) => klein(q).replace(/[?!.\s]+$/gu, "").replace(new RegExp(`^(?:(?:hey|hallo|hi|ok(?:ay)?|du)[\\s,]+)?${WILY}[\\s,:]+`, "iu"), "").replace(new RegExp(`[\\s,]+${WILY}$`, "iu"), "")
  .replace(/^(?:bitte|und|also|sag mal|sag mir(?: mal)?(?: bitte)?|weißt du|kannst du mir sagen)[\s,]+/u, "").replace(/\s+(?:denn|eigentlich|bitte|mal(?!\s+(?:\d|null|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf))|nochmal|genau|gerade|jetzt|noch)(?=\s|$)/gu, "").replace(/\s+/gu, " ").trim();

// ---- l'heure et le jour ------------------------------------------------------
const FEST = { silvester: "12-31", neujahr: "01-01", heiligabend: "12-24", weihnachten: "12-25", nikolaus: "12-06", halloween: "10-31", valentinstag: "02-14" };
const NAME = { ostern: ["Ostermontag", -1], ostersonntag: ["Ostermontag", -1], ostermontag: ["Ostermontag", 0], karfreitag: ["Karfreitag", 0], pfingsten: ["Pfingstmontag", -1], pfingstmontag: ["Pfingstmontag", 0],
  "christi himmelfahrt": ["Christi Himmelfahrt", 0], himmelfahrt: ["Christi Himmelfahrt", 0], vatertag: ["Christi Himmelfahrt", 0], fronleichnam: ["Fronleichnam", 0], "tag der arbeit": ["Tag der Arbeit", 0], "tag der deutschen einheit": ["Tag der Deutschen Einheit", 0], rosenmontag: ["Ostermontag", -49] };
const FESTTAG = [...Object.keys(NAME), ...Object.keys(FEST)].sort((a, b) => b.length - a.length).join("|");
/** Le prochain jour de cette fête (aujourd'hui compte), ou celui de l'année dite. */
function festTag(wort, heute, jahr = null) {
  const in_ = (j) => { if (FEST[wort]) return `${j}-${FEST[wort]}`; const [n, plus] = NAME[wort] || []; const t = Object.entries(feiertagKalenderNamen(j)).find(([, x]) => x === n); return t ? berlinTagPlus(t[0], plus) : null; };
  if (jahr) return in_(jahr); const j = Number(heute.slice(0, 4)), a = in_(j); return a && a >= heute ? a : in_(j + 1);
}
const TAG = "(heute|morgen|übermorgen|gestern|vorgestern|(?:am |an |nächste[nr]? |kommende[nr]? |diese[nr]? )*(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:am |der |den )?\\d{1,2}\\.\\s?\\d{1,2}\\.(?:\\s?\\d{2,4})?)";
function tagIso(wort, jetzt) {
  const w = klein(wort).replace(/^(?:(?:am|an|der|den|diese[nr]?) )+/u, "").replace(/\.\s+/gu, "."), heute = berlinTag(jetzt); if (w === "gestern") return berlinTagPlus(heute, -1); if (w === "vorgestern") return berlinTagPlus(heute, -2);
  if (w === "heute") return heute; const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/u.exec(w); if (m) { const iso = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`, d = new Date(`${iso}T12:00:00Z`); return !isNaN(d) && d.toISOString().slice(0, 10) === iso ? iso : null; }
  const t = tagLesen(w, jetzt); return t === heute && /^(?:nächste|kommende)/u.test(w) ? berlinTagPlus(heute, 7) : t;
}
const abstand = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
const montagDer = (jahr, kw) => { const j4 = `${jahr}-01-04`, w = (new Date(`${j4}T12:00:00Z`).getUTCDay() + 6) % 7; return berlinTagPlus(j4, -w + (kw - 1) * 7); };
const wannWort = (n) => (n === 0 ? "Das ist heute." : n === 1 ? "Das ist morgen." : n > 0 ? `Das ist in ${n} Tagen.` : n === -1 ? "Das war gestern." : `Das war vor ${-n} Tagen.`);

function zeit(k, { jetzt, welt }) {
  const heute = berlinTag(jetzt); let m;
  if (/^(?:wie spät(?: ist| haben wir)?(?: es)?|wie ?viel uhr(?: ist| haben wir)?(?: es)?|(?:die |aktuelle )*uhrzeit|was ist die uhrzeit|welche uhrzeit(?: ist| haben wir)(?: es)?)$/u.test(k)) return F(`Es ist ${uhr(jetzt)} Uhr.`);
  const heuteSatz = () => F(`Heute ist ${lang(heute)}.`, { mehr: [`KW ${kwVon(heute)}.`] });
  if (/^(?:(?:welche[rsn]?|was für ein) (?:wochen)?tag(?: ist| haben wir)?(?: heute| es)?(?: heute)?|welches datum(?: ist| haben wir)?(?: heute| es)?(?: heute)?|(?:das )?datum(?: von)? heute|den wievielten(?: haben wir)?(?: heute)?|der wievielte ist(?: heute)?|was ist heute(?: für ein tag)?)$/u.test(k)) return heuteSatz();
  if ((m = new RegExp(`^(?:welche[rsn]?|was für ein) (?:wochentag|tag|datum) (?:ist|war|haben wir|ist das)(?: das)? ${TAG}$`, "u").exec(k)) || (m = new RegExp(`^(?:auf )?welche[nr]? (?:wochen)?tag fällt(?: der)? ${TAG}$`, "u").exec(k))) { const t = tagIso(m[1], jetzt); return t ? F(`${lang(t)}.`, { mehr: [`KW ${kwVon(t)}. ${wannWort(abstand(heute, t))}`] }) : null; }
  if ((m = /^(?:welche|was für eine|in welcher|die wievielte) (?:kw|kalenderwoche|woche)(?: ist| haben wir| sind wir)?(?: es| das)?(?: heute| (diese|nächste|letzte|übernächste) woche)?$/u.exec(k))) {
    const t = berlinTagPlus(heute, { nächste: 7, letzte: -7, übernächste: 14 }[m[1]] || 0), a = berlinTagPlus(t, -((new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7)); return F(`${m[1] && m[1] !== "diese" ? `${m[1][0].toUpperCase()}${m[1].slice(1)} Woche ist` : "Wir haben"} KW ${kwVon(t)}.`, { mehr: [`${anzeigeTag(a)} bis ${anzeigeTag(berlinTagPlus(a, 6))}.`] });
  }
  if ((m = /^(?:wann (?:ist|beginnt|fängt|war)|von wann bis wann (?:ist|geht)) (?:die )?(?:kw|kalenderwoche) ?(\d{1,2})(?: an)?(?: (20\d{2}))?$/u.exec(k))) {
    const n = Number(m[1]), j0 = Number(heute.slice(0, 4)); if (n < 1 || n > 53) return null; let j = m[2] ? Number(m[2]) : j0; if (!m[2] && berlinTagPlus(montagDer(j, n), 6) < heute && !/war/u.test(k)) j += 1;
    const a = montagDer(j, n); return kwVon(a) === n ? F(`KW ${n}: ${anzeigeTag(a)} bis ${anzeigeTag(berlinTagPlus(a, 6))}.`) : F(`Das Jahr ${j} hat keine KW ${n}.`);
  }
  if ((m = new RegExp(`^(?:wann (?:ist|war)|an welchem tag ist|auf welchen tag fällt)(?: dieses jahr| nächstes jahr)? (?:der |das |die )?(${FESTTAG})(?: (20\\d{2}|dieses jahr|nächstes jahr))?$`, "u").exec(k))) { const j = /nächstes jahr/u.test(k) ? Number(heute.slice(0, 4)) + 1 : /^20/u.test(m[2] || "") ? Number(m[2]) : /dieses jahr/u.test(k) ? Number(heute.slice(0, 4)) : null, t = festTag(m[1], heute, j); return t ? F(`${lang(t)}.`, { mehr: [wannWort(abstand(heute, t))] }) : null; }
  if ((m = new RegExp(`^(?:wie (?:viele tage|lange)(?: sind| ist| dauert)?(?: es)? bis(?: zum| zu| zur)?|in wie ?vielen tagen ist)(?: der| das)? (?:(${FESTTAG})|${TAG})$`, "u").exec(k))) { const t = m[1] ? festTag(m[1], heute) : tagIso(m[2], jetzt); if (!t || t < heute) return null; const n = abstand(heute, t); return F(n === 0 ? "Das ist heute." : n === 1 ? "Noch ein Tag." : `Noch ${n} Tage.`, { mehr: [`${lang(t)}.`] }); }
  const sd = sdVon(welt), frei = (iso) => feiertageJahr(sd, iso.slice(0, 4)).tage.find((t) => t.datum === iso);
  if ((m = new RegExp(`^(?:ist|haben wir|war) ${TAG}(?: ein)?(?: gesetzlicher)? feiertag$`, "u").exec(k))) {
    const t = tagIso(m[1], jetzt); if (!t) return null; const x = frei(t), ein = t.slice(5); return x ? F(`Ja, ${lang(t)}${x.name ? `: ${x.name}` : ""}.`) : F(`Nein, ${lang(t)} ist kein Feiertag.`, { mehr: [ein === "12-24" || ein === "12-31" ? `${ein === "12-24" ? "Heiligabend" : "Silvester"} ist kein gesetzlicher Feiertag.` : ""] });
  }
  if (/^(?:wann ist|was ist|welcher ist)(?: der)? nächste feiertag$|^welche[rs]? feiertag(?: ist| kommt)(?: als)? nächste[rs]?$/u.test(k)) { const j = Number(heute.slice(0, 4)), x = [...feiertageJahr(sd, j).tage, ...feiertageJahr(sd, j + 1).tage].find((t) => t.datum > heute); return x ? F(`${x.name || "Feiertag"}: ${lang(x.datum)}.`, { mehr: [wannWort(abstand(heute, x.datum))] }) : null; }
  if ((m = /^(?:welche|wann sind(?: die)?|was sind die) feiertage(?: gibt es| haben wir| sind)?(?: (?:in |im jahr )?(20\d{2})| (dieses|nächstes) jahr)?$/u.exec(k))) {
    const j = m[1] ? Number(m[1]) : Number(heute.slice(0, 4)) + (m[2] === "nächstes" ? 1 : 0), l = feiertageJahr(sd, j).tage; return l.length ? F(`${j} hat ${l.length} Feiertage.`, { mehr: l.map((t) => `${t.name || "Feiertag"}: ${lang(t.datum)}`) }) : null;
  }
  return null;
}

// ---- compter -----------------------------------------------------------------
const num = (s) => { const t = /^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/u.test(s) ? s.replace(/\./gu, "").replace(",", ".") : s.replace(",", "."); return /^\d+(?:\.\d+)?$/u.test(t) ? Number(t) : NaN; };
const ZAHLWORT = { null: 0, ein: 1, eins: 1, eine: 1, einer: 1, einem: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, fünfzehn: 15, zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, hundert: 100, tausend: 1000 };
/** Points avant traits, de gauche à droite ; `null` : ce n'est pas un calcul. */
function rechnen(s) {
  const teile = s.replace(/(\d)\s*(?:×|x|\*)\s*(?=\d)/gu, "$1 * ").replace(/\bmal\b|×/gu, "*").replace(/\bgeteilt durch\b|\bdurch\b|÷/gu, "/").replace(/(\d)\s*[:/]\s*(?=\d)/gu, "$1 / ").replace(/\bplus\b/gu, "+").replace(/\bminus\b|–/gu, "-").replace(/(\d)\s*([+-])\s*(?=\d)/gu, "$1 $2 ").replace(/\s*(?:prozent|%)/gu, "%").split(" ").filter(Boolean);
  if (teile.length < 3 || teile.length % 2 === 0) return null; const w = [], op = [];
  for (let i = 0; i < teile.length; i++) { if (i % 2) { if (!/^[*/+-]$/u.test(teile[i])) return null; op.push(teile[i]); } else { const p = teile[i].endsWith("%"), r = teile[i].replace(/%$/u, ""), n = Object.hasOwn(ZAHLWORT, r) ? ZAHLWORT[r] : num(r); if (Number.isNaN(n) || (p && i !== teile.length - 1)) return null; w.push({ n, p }); } }
  if (w.at(-1).p) { if (!/^[+-]$/u.test(op.at(-1))) return null; const davor = rechnenRoh(w.slice(0, -1).map((x) => x.n), op.slice(0, -1)); return davor === null ? null : davor * (1 + (op.at(-1) === "+" ? 1 : -1) * w.at(-1).n / 100); }
  return rechnenRoh(w.map((x) => x.n), op);
}
function rechnenRoh(w, op) {
  const z = [w[0]], o = []; for (let i = 0; i < op.length; i++) { if (op[i] === "*") z.push(z.pop() * w[i + 1]); else if (op[i] === "/") { if (w[i + 1] === 0) return Infinity; z.push(z.pop() / w[i + 1]); } else { o.push(op[i]); z.push(w[i + 1]); } }
  return o.reduce((s, x, i) => (x === "+" ? s + z[i + 1] : s - z[i + 1]), z[0]);
}
const minuten = (h, m) => Number(h) * 60 + Number(m || 0);
function zahlen(k) {
  let m = /^(?:wie ?viel(?:e)? (?:ist|sind|macht|ergibt|gibt)|was (?:ist|sind|macht|ergibt|gibt)|rechne?(?: aus)?|berechne)?\s*(\S+) ?(?:prozent|%) von (\S+?)(?: euro| €)?$/u.exec(k);
  if (m) { const a = Object.hasOwn(ZAHLWORT, m[1]) ? ZAHLWORT[m[1]] : num(m[1]), b = num(m[2]); return Number.isNaN(a) || Number.isNaN(b) ? null : F(`${zahl(a)} Prozent von ${zahl(b)} sind ${zahl(a * b / 100)}.`); }
  m = /^(?:wie ?viele? stunden (?:sind|ist)(?: es| das)?|wie lange ist(?: es| das)?|rechne?) von (\d{1,2})(?:[:.](\d{2}))?(?: uhr)? bis (\d{1,2})(?:[:.](\d{2}))?(?: uhr)?(?:,? (?:mit|minus|abzüglich|ohne)(?: den| der)? (\d{1,3}) minuten(?: pause)?)?$/u.exec(k);
  if (m) { const a = minuten(m[1], m[2]), b = minuten(m[3], m[4]); if (a > 1440 || b > 1440 || Number(m[2] || 0) > 59 || Number(m[4] || 0) > 59) return null; const d = (b > a ? b - a : b + 1440 - a) - Number(m[5] || 0); return d <= 0 ? null : F(`${zahl(Math.round(d / 60 * 100) / 100)} Stunden${d % 60 ? `, also ${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}` : ""}.`, { mehr: [m[5] ? `${m[5]} Minuten Pause sind schon abgezogen.` : "", b <= a ? "Über Mitternacht gerechnet." : ""] }); }
  m = /^wie ?viele? (minuten|stunden) (?:sind|haben) (\S+) (stunden?|minuten?|tage?)$/u.exec(k);
  if (m) { const n = Object.hasOwn(ZAHLWORT, m[2]) ? ZAHLWORT[m[2]] : num(m[2]), von = m[3].startsWith("tag") ? 1440 : m[3].startsWith("stunde") ? 60 : 1, zu = m[1] === "stunden" ? 60 : 1; return Number.isNaN(n) || von === zu ? null : F(`${zahl(Math.round(n * von / zu * 100) / 100)} ${zu === 60 ? "Stunden" : "Minuten"}.`); }
  const s = k.replace(/^(?:wie ?viel(?:e)? (?:ist|sind|macht|ergibt|gibt)|was (?:ist|sind|macht|ergibt|gibt)|rechne?(?: aus)?:?|berechne|ergebnis von)\s+/u, "").replace(/\s*=$/u, ""), n = rechnen(s); if (n === null) return null;
  return Number.isFinite(n) ? F(`Das macht ${zahl(Math.round(n * 1e4) / 1e4)}.`) : F("Durch null lässt sich nicht teilen.");
}

// ---- Wily lui-même -----------------------------------------------------------
const WITZE = ["Warum nehmen Gleise nie Urlaub? Sie wollen auf der Strecke bleiben.", "Was sagt der Bagger zur Schaufel? Ohne dich komme ich nicht tiefer.", "Warum ist der Wochenplan so ruhig? Er hat für jeden Tag einen Kasten."];
const BEGRIFF = [
  [/^(?:sicherungsposten|sipos?|si)$/u, "Ein Sicherungsposten warnt die Leute im Gleis vor fahrenden Zügen."],
  [/^(?:sicherungsaufsicht|sicherungsaufsichtskraft)$/u, "Eine Sicherungsaufsicht leitet und überwacht die Sicherung der Leute am Gleis."],
  [/^(?:büps?|bahnübergangsposten)$/u, "Ein Bahnübergangsposten sichert einen Bahnübergang, wenn die Technik dort nicht sichert."],
  [/^(?:azk|arbeitszeitkonto)$/u, "Auf dem Arbeitszeitkonto stehen Stunden, die mehr oder weniger gearbeitet als bezahlt wurden."],
];
function ich(k, { jetzt }) {
  let m;
  if (/^(?:wie heißt du|was ist dein name|wie ist dein name|sag mir deinen namen|hast du einen namen)$/u.test(k)) return F("Ich heiße Wily.", { mehr: ["Ich bin der Assistent in deiner App."] });
  if (/^bist du (?:ein |eine |der |die )?(?:echter |richtiger )?(?:mensch|person|roboter|maschine|computer|ki|künstliche intelligenz|echt|siri|alexa|chatgpt|programm)$/u.test(k)) return F(/roboter|maschine|computer|\bki\b|künstlich|programm/u.test(k) ? "Ja, ich bin ein Programm." : "Nein, ich bin ein Programm.", { mehr: ["Ich heiße Wily und helfe dir bei der Arbeit."] });
  if (/^(?:wie alt bist du|wann (?:bist|wurdest) du geboren)$/u.test(k)) return F("Ich bin ein Programm. Einen Geburtstag habe ich nicht.");
  if (/^(?:hörst du mich|kannst du mich hören|bist du(?: noch)? da|hallo hörst du|verstehst du mich)$/u.test(k)) return F("Ja, ich bin da. Was brauchst du?");
  if (/^(?:du bist|das (?:ist|war)|bist du) (?:echt |sehr |wirklich |so |richtig )?(?:toll|super|gut|klasse|der beste|die beste|spitze|genial|klug|schlau)$|^(?:gut gemacht|gute arbeit|ich mag dich|ich liebe dich|bravo)$/u.test(k)) return F("Danke, das freut mich.");
  if (/^du bist (?:echt |sehr |wirklich |so |richtig )?(?:dumm|doof|blöd|schlecht|nutzlos|langsam|nervig)$/u.test(k)) return F("Das tut mir leid.", { mehr: ["Sag mir, was gefehlt hat. Dann versuche ich es noch einmal."] });
  if (/^(?:(?:erzähl|sag|kennst du)(?: mir| uns)?(?: noch)? (?:einen|noch einen|nen|deinen besten) (?:guten |anderen |neuen )?witz|bring mich zum lachen|mach (?:einen|nen) witz|noch (?:ein|einen) witz)$/u.test(k)) return F(WITZE[Math.floor(jetzt.getTime() / 60000) % WITZE.length]);
  if ((m = /^(?:was (?:ist|macht|bedeutet|heißt)|erklär mir)(?: (?:ein|eine|einen|der|die|das|den))? (\S+)$/u.exec(k))) { const b = BEGRIFF.find(([re]) => re.test(m[1])); if (b) return F(b[1]); }
  return null;
}

// ---- réveil, minuteur, jour --------------------------------------------------
const dauer = (s) => { const t = klein(s).replace(/^(?:eine[rn]? |einem )?dreiviertelstunde$/u, "45 minuten").replace(/^(?:eine[rn]? |einem )?(?:halben? stunde)$/u, "30 minuten").replace(/^(?:eine[rn]? )?viertelstunde$/u, "15 minuten").replace(/^(?:eineinhalb|anderthalb|1,5) stunden$/u, "90 minuten"), m = /^(\S+) (min(?:uten?)?|stunden?|h|std)$/u.exec(t); if (!m) return null;
  const n = Object.hasOwn(ZAHLWORT, m[1]) ? ZAHLWORT[m[1]] : /^\d{1,3}$/u.test(m[1]) ? Number(m[1]) : NaN; return n > 0 ? `${n} ${/^min/u.test(m[2]) ? "Minuten" : n === 1 ? "Stunde" : "Stunden"}` : null; };
const LAENGE = "(?:(?:eine[rn]?|einem) )?(?:halben? stunde|viertelstunde|dreiviertelstunde)|\\S+ (?:min(?:uten?)?|stunden?|h|std)";
function erinnern(k, q) {
  let m = new RegExp(`^(?:(?:stell|starte?|mach|setz)e?(?: mir)?(?: (?:einen|den|nen))? (?:timer|kurzzeitwecker|countdown|wecker)|timer)(?: (?:auf|von|für|in|mit))? (${LAENGE})$`, "u").exec(k) || new RegExp(`^weck mich in (${LAENGE})$`, "u").exec(k);
  if (m) { const d = dauer(m[1]); return d ? { satz: `Erinnere mich in ${d}: ${/weck/u.test(k) ? "Wecker" : `Der Timer ist um (${d})`}` } : null; }
  m = /^(?:(?:stell|mach|setz)e?(?: mir)?(?: (?:einen|den|nen))? wecker|wecker|weck mich)((?: (?:heute|morgen|übermorgen|früh|(?:am |nächsten )?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)))*)(?: (?:auf|um|für))? (\d{1,2})(?:[:.](\d{2}))?(?: uhr)?(?: (\d{2}))?( morgen| morgen früh)?$/u.exec(k);
  if (m) { const tag = txt(`${m[1] || ""}${m[5] ? " morgen" : ""}`).replace(/(?:^| )früh/gu, ""); return Number(m[2]) > 23 ? null : { satz: `Erinnere mich ${tag ? `${tag.trim()} ` : ""}um ${Number(m[2])}:${m[3] || m[4] || "00"} Uhr: Wecker` }; }
  m = new RegExp(`^(\\s*(?:bitte\\s+)?erinner\\S*\\s+mich\\b.*?\\bin\\s+)(${LAENGE})(?=$|[\\s,.!:])`, "iu").exec(q);
  if (m) { const d = dauer(m[2]); if (d && klein(m[2]) !== klein(d) && !/^\d/u.test(m[2])) return { satz: `${txt(m[1])} ${d}${q.slice(m[0].length)}` }; }
  return null;
}

// ---- la route et le téléphone ------------------------------------------------
const ORTE = "tankstelle|apotheke|werkstatt|krankenhaus|arzt|supermarkt|bäckerei|bäcker|restaurant|imbiss|hotel|raststätte|toilette|bank|geldautomat|baumarkt|parkplatz|ladesäule|post|polizei|waschanlage|bahnhof";
function unterwegsHin(k, q, { welt }) {
  let m = new RegExp(`^(?:wo (?:ist|finde ich|gibt es|kann ich)|zeig(?: mir)?|such(?:e)?(?: mir)?|navigier\\S*(?: mich)? zu[mr]?|bring mich zu[mr]?)(?: hier)?(?: (?:die|der|das|den|eine|einen|ein))?(?: (?:nächste[nrs]?|nächstgelegene[nrs]?))? (${ORTE})(?: in der nähe| hier)?$`, "u").exec(k);
  if (m && /nächst|nähe|hier|gibt es/u.test(k)) { const w = m[1][0].toUpperCase() + m[1].slice(1); return F("Die Karte zeigt dir, was in deiner Nähe ist.", { gesten: [link("karte", `${w} auf der Karte zeigen`, karte(w))] }); }
  if (/^(?:wie (?:ist|sieht)(?: es mit)?(?: der| dem)? (?:verkehr|stau)|gibt es(?: einen)? staus?|ist(?: viel)? (?:stau|verkehr)|staumeldungen|verkehrslage)(?: .{2,40})?$/u.test(k)) return F("Den Verkehr zeigt dir die Karte.", { gesten: [link("verkehr", "Verkehr auf der Karte zeigen", VERKEHR)] });
  if ((m = /^(?:navigier\S*|bring|führ\S*|fahr)(?: mich)?(?: bitte)? (?:nach|zu|zur|zum|auf die|in die) (.{2,60})$/u.exec(k) || /^(?:zeig(?: mir)?|starte?)(?: (?:den|die))? (?:weg|route|navigation) (?:nach|zu|zur|zum) (.{2,60})$/u.exec(k) || /^wie komme ich (?:nach|zu|zur|zum) (.{2,60})$/u.exec(k)) && !/^(?:meiner?|der|die|unserer?) /u.test(m[1]) && !/ und | dann |schicht$|lohn|hause$/u.test(m[1])) {
    const wort = m[1].replace(/^(?:baustelle|adresse) /u, ""), orte = orteIm(welt).filter((o) => klein(o) === wort), nah = orte.length ? orte : orteIm(welt).filter((o) => klein(o).startsWith(wort)), i = klein(q).indexOf(wort), gesagt = i >= 0 ? txt(q.slice(i, i + wort.length)) : wort;
    if (nah.length > 1) return F("Das passt auf mehrere Baustellen. Welche meinst du?", { chips: nah.slice(0, 6).map((o) => ({ text: o, frage: `Navigiere nach ${o}` })) });
    const ort = nah[0] || gesagt, adr = nah[0] ? baustellenAdresse((sdVon(welt) || {}).baustellenAdr || {}, ort) : "", href = treffpunktRoute("", adr || ort); if (!href) return null;
    return F(adr ? `${ort}: ${adr}.` : `Der Weg nach ${ort}.`, { mehr: [nah[0] && !adr ? "Für diese Baustelle ist keine Adresse eingetragen. Die Karte sucht nach dem Namen." : ""], gesten: [link("route", "Route öffnen", href)] });
  }
  if (/^(?:wie (?:ist|wird)(?: das| es)?(?: heute| morgen| übermorgen| am \S+)? (?:das )?wetter|wetter|wetterbericht|(?:regnet|schneit) es|(?:ist|gibt es|kommt|haben wir)(?: heute| morgen| übermorgen| am \S+)? (?:regen|schnee|sturm|frost|gewitter)|wird es|wie (?:warm|kalt) (?:ist|wird) es|brauche ich(?: heute| morgen)? einen (?:regen)?schirm)(?: (?:heute|morgen|übermorgen|am \S+|kalt|warm|regnen|schneien|draußen|in \S+(?: \S+)?))*$/u.test(k)) return F("Das Wetter steht nicht in der App. Hier ist die Vorhersage.", { gesten: [link("wetter", "Wetter öffnen", "https://www.dwd.de/")] });
  if (/^(?:mach|schalt|dreh)\S*(?: bitte)?(?: das| die| den)? (?:licht|heizung|musik|radio|fernseher|klimaanlage|taschenlampe|wlan|bluetooth)(?: \S+){0,3}$|^spiel\S*(?: mir)?(?: ein| etwas| die)? (?:musik|lied|song)\b.*$/u.test(k)) return F("Geräte steuert dein Handy selbst. Ich kümmere mich um die Arbeit.", { mehr: ["Zum Beispiel: „Was muss ich heute tun?“ oder „Schick Max Muster eine Nachricht“."] });
  return null;
}
const HEUTE_TUN = /^(?:was ist(?: für mich)? heute(?: für mich)?(?: besonders)? (?:wichtig|dran|zu tun|los bei mir)|was ist(?: für mich)? (?:wichtig|dringend)|was steht(?: für mich)? heute(?: bei mir| für mich)?(?: alles)? an|was steht(?: heute)? (?:in|auf) mein(?:em|er) (?:kalender|liste|tagesplan)(?: heute)?|wie sieht mein tag(?: heute)? aus|was liegt heute an|(?:habe ich|hab ich) heute (?:termine|etwas zu tun|was zu tun)|womit (?:soll|fange) ich(?: heute)? (?:anfangen|an))$/u;

const HILF = /^(?:(?:kannst|könntest) du mir(?: mal)? helfen|hilf mir|ich brauche hilfe|ich weiß nicht weiter|was (?:kann|soll) ich (?:dich )?(?:hier )?(?:fragen|sagen)|alles,? was (?:ich|du) kann(?:st)?)$/u;
const UNKLAR = /^(?:(?:ich )?versteh(?:e)?(?: ich)?(?: das| es)? nicht(?: ganz| so)?|das versteh(?:e)? ich nicht|erklär(?:e)?(?: mir)? (?:das|es)(?: (?:einfacher|besser|genauer|nochmal))?|was (?:heißt|bedeutet|meinst du damit|soll) ?(?:das|damit)?|wie meinst du das|hä|häh|wie bitte)$/u;
const SCHIEF = /^(?:was (?:ist|lief|läuft|ging|geht)(?: heute| gestern| diese woche)?(?: alles)? (?:schief(?: ?gelaufen| ?gegangen)?|nicht gut|falsch|nicht rund))$/u;
const PLANEN = /^(?:(?:mach|erstell|bau|schreib)\S*(?: mir| uns)?(?: (?:einen|den|nen))? (?:wochenplan|dienstplan|schichtplan|plan)(?: (?:für|von))?(?: die| der)? (nächste|kommende|diese|übernächste)r? woche|plan\S*(?: (?:bitte|mir))?(?: die)? (nächste|kommende|diese|übernächste) woche(?: automatisch| für mich| komplett| durch)*)$/u;
/** « Merk dir: … », « Notier dir, dass … » : une chose à garder devient un rappel, il ne manque que l'heure. */
const NOTIZ = /^(?:bitte\s+)?(?:merk\S*\s+dir|notier\S*(?:\s+(?:dir|mir))?|schreib\S*\s+(?:dir|mir)\s+auf)\s*(?:bitte\s*)?[:,]?\s*(?:dass\s+)?(\S.{3,})$/iu;
const notiz = (q) => { const m = NOTIZ.exec(q); if (!m || /^das\s+wort\b/iu.test(m[1]) || /^(?:diese|die)\s+variante/iu.test(m[1])) return null; const was = m[1].replace(/[.!?\s]+$/u, "").replace(/^(?:mal|bitte|dir|kurz)\s+/iu, ""), satz = `Erinnere mich: ${was}`; return { f: { ...F("Dann erinnere ich dich daran.", { chips: [{ text: "Morgen um 8 Uhr", frage: `${satz} morgen um 8 Uhr` }, { text: "In einer Stunde", frage: `${satz} in 1 Stunde` }] }).f, art: "praezisierung", saetze: [{ text: `Notiert ist: ${was}.`, kopf: true }, { text: "Wann soll ich dich daran erinnern?" }], weiter: `${satz} ` } }; };
/** Eine Frage, die niemand gelesen hat (AssistentFrage.jsx, statt « Diese Frage kenne ich nicht » und einer Liste von neun Fragen) : was als Nächstes geht. Ein Satz mit einem Namen aus der App geht nicht ins Internet. */
export function offeneAntwort(f, roh, { welt = null, eigen = false } = {}) {
  const q = txt(roh), k = klein(q), sd = sdVon(welt) || {}, namen = [...(sd.mitarbeiter || []).flatMap((m) => klein(m && m.name).split(/\s+/u)), ...orteIm(welt).map(klein), ...(sd.kunden || []).map((x) => klein((x && x.name) || x))].filter((x) => x.length > 2);
  const intern = eigen || /^(?:und|oder|aber|auch|ja|nein)(?![\p{L}])/u.test(k) || k.split(" ").length < 3 || /\d{4,}|@/u.test(q) || namen.some((n) => ` ${k.replace(/[^\p{L}\p{N}]+/gu, " ")} `.includes(` ${n.replace(/[^\p{L}\p{N}]+/gu, " ")} `));
  return { ...f, saetze: [{ text: "Dazu habe ich in der App nichts gefunden.", kopf: true }, { text: "Sag es mir mit anderen Worten, oder nenn den Namen und den Tag dazu." }], gesten: intern ? [] : [link("netz", "Im Internet suchen", `https://www.google.com/search?q=${encodeURIComponent(q)}`)], vorschlaege: [{ text: "Was muss ich heute tun?", frage: "Was muss ich heute tun?" }, { text: "Was kannst du alles?", frage: "Was kannst du alles?" }] };
}
// ---- auf dem Weg zur Arbeit : was ein Mitarbeiter seinem Telefon sagt -------------
const frag = (kopf, frage, chips) => ({ f: { ...F(kopf, { chips }).f, art: "praezisierung", saetze: [{ text: kopf, kopf: true }, { text: frage }] } });
function fuerMich(k, { welt, kontext, jetzt }, roh) {
  const person = (kontext && kontext.person) || null, buero = !!(kontext && kontext.drole); let m; if (!person || !txt(person.name)) return null;
  if (/^(?:mir (?:geht es|geht's|ist)(?: heute| grad)?(?: so| echt| sehr| gar| ganz)? (?:nicht (?:so |sehr )?gut|schlecht|übel|schwindl?ig)|ich fühle? mich(?: heute)?(?: so| echt| sehr)? (?:nicht (?:so )?gut|nicht wohl|krank|schlecht)|ich hab(?:e)? (?:hohes |starke |starkes )?(?:fieber|grippe|corona|durchfall|kopfschmerzen|bauchschmerzen|rückenschmerzen)|ich bin erkältet)$/u.test(k)) return frag("Das tut mir leid. Gute Besserung.", "Willst du dich für heute krankmelden?", [{ text: "Ja, krankmelden", frage: "Melde mich heute krank" }, ...(buero ? [] : [{ text: "Nur der Dispo schreiben", frage: "Schreib der Dispo, dass ich heute nicht komme" }])]);
  if (!buero && /^(?:ich hab(?:e)?|hab|wir haben) (?:den|meinen|die|unseren) (?:zug|bus|bahn|s-bahn|anschluss|flieger) verpasst$/u.test(k)) return { satz: `Schreib der Dispo: ${txt(roh).replace(/[.!\s]+$/u, "")} und komme später` };
  if (!buero && (m = /^(?:kann|darf|könnte) ich (heute |morgen |am \S+ )?(?:(heute|morgen) )?(früher|eher|später) (?:gehen|weg|los|schluss machen|feierabend machen|kommen|anfangen|raus)$/u.exec(k))) { const w = txt(m[1] || m[2] || "heute").replace(/^am (\S)/u, (_, c) => `am ${c.toUpperCase()}`), spaet = /kommen|anfangen/u.test(k); return frag("Das entscheidet das Büro.", "Soll ich dort fragen?", [{ text: "Ja, Büro fragen", frage: `Frag das Büro nach ${spaet ? "einem späteren Beginn" : "einem früheren Feierabend"} ${w}`, sofort: true }]); }
  if (!buero && /^(?:ruf|telefonier)\S*(?: bitte)?(?: mit)? (?:(?:die|das|den|der|dem|im|in der) )?(?:dispo|disposition|büro|zentrale|einsatzleitung|chef|chefin|verwaltung|firma)(?: an)?$/u.test(k)) return frag("Eine Nummer vom Büro steht nicht in der App.", "Soll ich um einen Rückruf bitten?", [{ text: "Ja, um Rückruf bitten", frage: "Schreib der Dispo: Bitte ruft mich zurück" }]);
  if (!buero && /^(?:ist|hab(?:e)? ich) (?:heute|morgen|übermorgen|am \S+) (?:arbeit|schicht|dienst)$/u.test(k)) return { satz: `Arbeite ich ${k.replace(/^(?:ist|hab(?:e)? ich) | (?:arbeit|schicht|dienst)$/gu, "")}?` };
  if (!buero && /^(?:hat sich|ist)(?: heute| bei mir)? (?:was|etwas|irgendwas)(?: bei mir)? (?:geändert|neues|neu)$/u.test(k)) return { satz: "Hat sich mein Plan geändert?" };
  if (!buero && /^(?:der|die|unser|mein) (?:kunde|bauleiter|bauleitung|ansprechpartner|auftraggeber) (?:ist|kommt|geht|meldet sich)(?: heute| hier| noch)* nicht(?: da| ran| ans telefon)?$/u.test(k)) return { satz: "Wer ist mein Ansprechpartner?" };
  if (!buero && (/^mein(?:e|en)? (?:dienst)?(?:handy|telefon|tablet|schlüssel|spind|spindschlüssel|zimmerschlüssel|autoschlüssel|tankkarte|karte|portemonnaie|rucksack)(?: (?:ist|sind|wurde|wurden|geht|gehen))(?: \S+)? (?:kaputt|weg|gestohlen|geklaut|verloren|defekt|nicht mehr|nicht)$/u.test(k) || /^(?:ich )?hab(?:e)? (?:mein(?:e|en)?|die|den|das) (?:dienst)?(?:handy|telefon|tablet|schlüssel|spindschlüssel|zimmerschlüssel|autoschlüssel|tankkarte|karte|ausweis)(?: \S+)? (?:verloren|vergessen|kaputt gemacht)$/u.test(k))) return frag("Das ist ärgerlich.", "Soll ich es der Dispo schreiben?", [{ text: "Ja, schreiben", frage: `Schreib der Dispo: ${txt(roh).replace(/[.!\s]+$/u, "")}` }]);
  if (/^(?:navigier\S*|bring|führ\S*|fahr|zeig)(?: mir| mich)?(?: (?:den|die))?(?: (?:weg|route))? (?:zu|zur|zum|auf die) (?:meiner |meinem |der |nächsten )*(?:baustelle|arbeit|schicht|einsatz|einsatzort|treffpunkt)$/u.test(k)) {
    const heute = berlinTag(jetzt), l = (((welt && ((welt.data && welt.data.weeks) || welt.maWochen)) || [])).filter((w) => w && w.monday).flatMap((w) => weekEinsaetze(w).map((e) => ({ e, iso: isoDay(dayDate(w.monday, e.tag)) }))).filter(({ e, iso }) => iso >= heute && (person.maId && txt(e.maId) ? txt(e.maId) === txt(person.maId) : klein(e.name) === klein(person.name))).filter(({ e, iso }) => iso > heute || !e.bis || txt(e.bis) < txt(e.von) || txt(e.bis) > uhr(jetzt)).sort((a, b) => a.iso.localeCompare(b.iso) || txt(a.e.von).localeCompare(txt(b.e.von)));
    if (!l.length) return F("Im Plan steht gerade keine kommende Schicht für dich."); const { e, iso } = l[0], ort = txt(e.baustelle), adr = baustellenAdresse((sdVon(welt) || {}).baustellenAdr || {}, ort), href = treffpunktRoute(txt(e.tp), adr || ort);
    return F(`${ort}, ${iso === heute ? "heute" : lang(iso)}${e.von ? ` um ${txt(e.von)} Uhr` : ""}.`, { mehr: [e.tp ? `Treffpunkt: ${treffpunktOhneWort(txt(e.tp))}` : ""], gesten: href ? [link("route", "Route öffnen", href)] : [] });
  }
  return null;
}
// ---- ce que Wily règle lui-même : lire à voix haute, l'écran ; et des ordres dits autrement --------
const VOR = /^(?:lies|les|sag|sprich)(?: es| das| mir| mir das| mir die antwort| die antwort| das bitte| das mir)*(?: noch(?: ?mal| einmal)| nochmals)?(?: laut)?(?: vor)?$/u;
/** Ce qui parle de la réponse affichée et pas d'une chose à ouvrir : lu ici, avant la suite de conversation. */
export const vorFolge = (q) => { const k = kern(q); return UNKLAR.test(k) || (/\b(?:vor|laut|sag)\b/u.test(k) && VOR.test(k)); };
const MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const VORMONAT = /(?:\b(?:von|vom|im|aus|für|des)\s+)?(?:dem\s+|den\s+|des\s+)?(?:\b(?:letzte[mns]|vorige[mns]|vergangene[mns])\s+monats?\b|\bvormonats?\b)/iu;
const gross = (s) => `${txt(s)[0].toUpperCase()}${txt(s).slice(1)}`;
const sieht = (kontext, ansicht) => (ansichtenVon(kontext && kontext.drole) || []).includes(ansicht);
const nummer = (s) => txt(s).replace(/\D/gu, "").replace(/^(?:0049|49|0)/u, "");
const DRUCKEN = /^(?:(?:druck|exportier|speicher|erstell|mach|zeig|gib|öffne)\S*(?: mir)? (?:den |einen |bitte )*(?:wochen|einsatz)?plan\b.*\b(?:pdf|aus|drucken|ausdrucken)|druck\S*(?: mir)? (?:den )?(?:wochen|einsatz)?plan\b.*|(?:wochen|einsatz)?plan(?: .*)? (?:als pdf|drucken|ausdrucken|exportieren))$/u;
const AUSTRITT = /^(?:bitte\s+)?(?:kündig(?:e|en|t|st)?|entlass(?:e|en|t)?|feuer(?:e|n)?)\s|\b(?:verlässt\s+(?:uns|die\s+firma|den\s+betrieb)|hat\s+(?:zum\s+\S+\s+)?gekündigt|hört\s+(?:zum\s+\S+\s+|am\s+\S+\s+)?(?:bei\s+uns\s+)?auf|scheidet\s.*aus|ist\s+(?:zum\s+\S+\s+|am\s+\S+\s+)?ausgeschieden|geht\s+zum\s+\d)(?![^?]*\?)/iu;
function anders(k, q, { welt, kontext, jetzt, faden }) {
  const davor = (faden || []).at(-1), buero = !!(kontext && kontext.drole); let m;
  if (vorFolge(q) && !UNKLAR.test(k)) return davor && davor.f ? { vorlesen: true } : F("Es steht noch keine Antwort da, die ich vorlesen kann.");
  if ((m = /^(?:(?:schalt|mach|stell)\S*(?: bitte)?(?: mir)?(?: (?:den|das|die|es|auf))?(?: (?:app|anzeige|bildschirm))?(?: auf)? )?(dunkelmodus|dunkel|dark ?mode|nachtmodus|hell|hellmodus|heller modus|tagmodus)(?: (?:ein|an|aus|machen|schalten|stellen))?$/u.exec(k))) { const aus = / aus$/u.test(k), dunkel = /dunkel|dark|nacht/u.test(m[1]) !== aus; return { anzeige: dunkel ? "dunkel" : "hell" }; }
  if ((m = /^(?:mach\S* |stell\S* )?(?:die )?(?:schrift|schriftgröße|buchstaben|text)(?: (?:bitte|etwas|viel|ein bisschen))* (größer|kleiner)(?: machen| stellen)?$/u.exec(k)) || (m = /^(größere|kleinere) schrift$/u.exec(k)) || (/^ich kann (?:das|die schrift|es) (?:nicht|kaum|schlecht) lesen$/u.test(k) && (m = [k, "größer"]))) return { anzeige: m[1].startsWith("größer") ? "groesser" : "kleiner" };
  if (VORMONAT.test(q) && !/\bals\s+(?:(?:im|in|den|am|der|zum)\s+)*(?:letzte|vorige|vergangene|vormonat)/iu.test(q) && !/:\s/u.test(q) && (buero || !/^(?:warum|wieso)\b/iu.test(q))) { const h = berlinTag(jetzt), j = Number(h.slice(0, 4)), n = Number(h.slice(5, 7)) - 1; return { satz: txt(q.replace(VORMONAT, ` im ${MONAT[(n + 11) % 12]} ${n ? j : j - 1} `)).replace(/\s+([?.!,])/gu, "$1") }; }
  if ((m = /^(?:bitte\s+)?übersetz\S*\s+(?:mir\s+|bitte\s+)*(?!(?:das\s+)?(?:für|an)\s)[„"]?(.+?)["“”]?\s+(?:auf|ins?)\s+(\p{L}*(?:isch|ische))[.!?]*$/iu.exec(q)) && !/:/u.test(q)) return { satz: `Übersetze auf ${gross(m[2]).replace(/e$/u, "")}: ${m[1]}` };
  if ((m = /^was (?:heißt|bedeutet) (.+) auf (\S+isch)$/u.exec(k))) return { satz: `Übersetze auf ${gross(m[2])}: ${txt(q.replace(/^\S+\s+\S+\s+/u, "").replace(/\s+auf\s+\S+$/iu, "")).replace(/[„“”"]/gu, "")}` };
  if (/^(?:öffne |zeig\S* |geh (?:in|zu) )?(?:mir )?(?:die |den |zu den |meine )?(?:einstellungen|app-einstellungen|optionen)(?: öffnen| zeigen)?$/u.test(k)) return frag("Das kann ich gleich für dich einstellen.", "Was möchtest du ändern?", [{ text: "Dunkel", frage: "Schalte den Dunkelmodus ein" }, { text: "Hell", frage: "Mach die Anzeige hell" }, { text: "Schrift größer", frage: "Mach die Schrift größer" }, { text: "Schrift kleiner", frage: "Mach die Schrift kleiner" }]);
  if (!buero) return null;
  if (sieht(kontext, "plan") && DRUCKEN.test(k)) { const w0 = berlinTag(jetzt), plus = /übernächst/u.test(k) ? 14 : /nächst|kommend/u.test(k) ? 7 : /letzt|vorig/u.test(k) ? -7 : 0, kwM = /\b(?:kw|kalenderwoche) ?(\d{1,2})\b/u.exec(k), kwW = kwM ? montagDer(kwM && Number(kwM[1]) < 10 && w0.slice(5, 7) === "12" ? Number(w0.slice(0, 4)) + 1 : Number(w0.slice(0, 4)), Number(kwM[1])) : null, tag = kwW || berlinTagPlus(w0, plus), weeks = (welt && welt.data && welt.data.weeks) || [];
    const w = weeks.find((x) => { const mo = x && x.monday ? berlinTag(new Date(x.monday)) : null; return mo && tag >= mo && tag <= berlinTagPlus(mo, 6); }); if (!w) return F(`Der Wochenplan für KW ${kwVon(tag)} ist nicht angelegt.`);
    return F(`Der Wochenplan KW ${kwVon(tag)} ist bereit.`, { mehr: ["Ein Tipp öffnet ihn. Dort druckst du ihn oder speicherst ihn als PDF."], gesten: [{ id: "plan-pdf", art: "tun", text: "Plan als PDF", tun: async () => { const { printEinsatzplan } = await import("../../legacy/App.jsx"); printEinsatzplan(w, null, weeks); } }] }); }
  { const g = AUSTRITT.exec(q) && !/\b(?:vertr\S*|mietvertr\S*|unterkunft|pension|hotel|haus|hostel|apartment|gasthof|gasthaus|monteurzimmer|ferienwohnung|wohnung|zimmer|versicherung|police|abo)\b/iu.test(q) ? personenImSatz(q, maVon(welt)).personen : []; if (g.length === 1) { const n = g[0].name, t = new RegExp(`(?:^|\\s)(${TAGWORT})(?=[\\s,.!]|$)`, "iu").exec(datumZahlen(q)), iso = t ? tagLesen(t[1], jetzt) : null;
    if (!iso || iso <= berlinTag(jetzt)) return { satz: `Entferne den Mitarbeiter ${n}` };   // l'Austritt vaut le jour même : l'écran demande le mot LÖSCHEN
    return frag(`${n} geht zum ${anzeigeTag(iso)}.`, "Was soll ich dafür vorbereiten?", [{ text: "Aufgabe an die Verwaltung", frage: `Weise der Verwaltung eine Aufgabe zu: Austritt von ${n} zum ${anzeigeTag(iso)} vorbereiten, bis ${anzeigeTag(iso)}` }, { text: "Mich erinnern", frage: `Erinnere mich am ${anzeigeTag(iso)} um 8 Uhr: Austritt von ${n} eintragen` }, { text: "Ersatz suchen", frage: `Such Ersatz für ${n} am ${anzeigeTag(berlinTagPlus(iso, 1))}` }]); } }
  if ((m = /^(?:wem|zu wem) gehört (?:die |diese )?(?:nummer|telefonnummer|handynummer) (.+)$|^(?:wer hat|wessen ist) (?:die |diese )?(?:nummer|telefonnummer|handynummer) (.+)$/u.exec(k)) && sieht(kontext, "stamm")) { const z = nummer(m[1] || m[2]), l = z.length < 6 ? [] : maVon(welt).filter((x) => nummer(x && x.tel).endsWith(z)); return z.length < 6 ? F("Sag mir bitte die ganze Nummer.") : l.length ? F(`Die Nummer gehört ${l.map((x) => txt(x.name)).join(" und ")}.`, { chips: [{ text: "Nachricht schreiben", frage: `Schick ${txt(l[0].name)} eine Nachricht` }] }) : F("Diese Nummer steht bei keiner Person in den Stammdaten."); }
  if (kontext.drole !== "kraftstoff" && (/^(?:wie ?viel geld|welches geld|was) (?:bekommen|kriegen|fehlt|schulden)(?: (?:wir|uns))?(?: die)?(?: kunden)?(?: uns)?(?: noch)?(?: von den kunden)?$/u.test(k) || /^wer (?:schuldet|muss)(?: uns)? (?:geld|bezahlen|zahlen)$/u.test(k))) return { satz: "Welche Rechnungen sind offen?" };
  if ((m = /^mahn\S*\s+(?:bitte\s+)?(?:die\s+|alle\s+)?((?:offenen?\s+|überfälligen?\s+)?rechnung(?:en)?)(?:\s+(\S*\d\S*))?(?:\s+an)?[.!]*$/iu.exec(q)) || (m = /^(?:schick|schreib|send)\S*\s+.*\bmahnung(?:en)?\b.*?(rechnung(?:en)?)(?:\s+(\S*\d\S*))?[.!]*$/iu.exec(q))) return { satz: `Weise der Verwaltung eine Aufgabe zu: ${m[2] ? `Rechnung ${m[2]}` : "Überfällige Rechnungen"} beim Kunden anmahnen, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 3))}` };
  const p = personenImSatz(q, maVon(welt)).personen, wo = orteImSatz(q, welt);
  if (p.length === 1 && wo.length === 1 && /^(?:bitte\s+)?(?:trag|schreib|setz|pack|teil)\S*\s.*\bein[.!]*$/iu.test(q) && !/\b(?:urlaub|krank|stunden|abzug|bett|unterkunft|haus|auto|fahr\S*)\b/iu.test(q)) { const t = new RegExp(`(?:^|[\\s])(${TAGWORT})(?=[\\s,.!]|$)`, "iu").exec(q), iso = t ? tagLesen(t[1], jetzt) : null; if (iso) return { satz: `Plane ${p[0].name} am ${anzeigeTag(iso)} in ${wo[0]} ein` }; }
  if (p.length === 1 && (m = /^(?:mach|vereinbar|leg|trag|setz|organisier)\S*\s+(?:mir\s+)?(?:einen\s+|ein\s+)?(?:termin|treffen|besprechung|gespräch)\s+mit\s+(.+?)[.!]*$/iu.exec(q))) {
    const rest = txt(m[1].replace(p[0].name, " ").replace(/\s+(?:aus|an|ein|fest)$/iu, "")), wann = rest || null; if (!wann) return { f: { ...frag(`Ein Termin mit ${p[0].name}.`, "An welchem Tag und um wie viel Uhr?", []).f, weiter: `Mach einen Termin mit ${p[0].name} ` } };
    return frag(`Ein Termin mit ${p[0].name}, ${wann}.`, "Soll ich die Person fragen?", [{ text: "Ja, Nachricht schicken", frage: `Schick ${p[0].name} eine Nachricht: Können wir uns ${wann} treffen? Bitte antworte kurz.` }, { text: "Nur mich erinnern", frage: `Erinnere mich ${wann} an den Termin mit ${p[0].name}` }]);
  }
  return null;
}
const WELT = /^(?:wie ?viele einwohner hat .+|was ist die hauptstadt (?:von|der|des) .+|wie (?:heißt|lautet) die hauptstadt (?:von|der|des) .+|wie (?:hoch|tief|groß|lang|alt) ist (?:der|die|das) (?:mond|sonne|erde|eiffelturm|zugspitze|mount everest|rhein|main|bundeskanzler\S*|weltall)|wer (?:hat|erfand) .+ erfunden|wer ist (?:der |die )?(?:bundes\S+|papst|präsident\S*|könig\S*) ?.*|wie (?:hat|haben|spielt|spielen) .+ (?:gespielt|bundesliga)|wie steht (?:der dax|der euro|die aktie .+))$/u;
export function alltag(roh, o = {}) {
  const q = txt(roh), z = { jetzt: new Date(), ...o }, k = kern(q); if (!k || q.length > 160) return null; const buero = !!(z.kontext && z.kontext.drole); if (!buero && /\bwecker\b|^weck mich\b/u.test(k) && !/\b(?:in|für)\b/u.test(k)) return null;   // den Mitarbeiter weckt sein Telefon (« Wecker laden », voll1224/ma6.js), keine Nachricht in der App
  if (buero && HEUTE_TUN.test(k)) return { satz: "Was muss ich heute tun?" };
  const davor = (z.faden || []).at(-1); if (HILF.test(k)) return { satz: "Was kannst du alles?" };
  if (UNKLAR.test(k)) return davor && davor.f && davor.f.art === "antwort" ? { satz: "Warum?" } : { satz: "Was kannst du alles?" };
  if (buero && SCHIEF.test(k)) return { satz: "Welche Abweichungen sind offen?" };
  if (buero && /^wie läuft(?: es in)?(?: die| der)? (?:firma|laden|betrieb|geschäft)(?: gerade| heute)?$|^wie läuft der (?:laden|betrieb)$/u.test(k)) return { satz: "Wie ist die Lage?" };
  if (buero && /^(?:und )?wie läuft(?:s| es)(?: denn| so)?(?: heute| gerade| jetzt)?(?: so)?$|^wie ist (?:der|dein) tag$/u.test(k)) return { satz: "⇢plan-f28 tageslage heute" };   // S2 25.12 : der Tag in einem Satz, nicht nur die offenen Fälle
  if (WELT.test(k) && !personenImSatz(q, maVon(z.welt)).personen.length && !orteImSatz(q, z.welt).length) return F("Das steht nicht in der App.", { mehr: ["Im Internet findest du es mit einem Tipp."], gesten: [link("netz", "Im Internet suchen", `https://www.google.com/search?q=${encodeURIComponent(q)}`)] });   // Allgemeinwissen
  const pl = buero ? PLANEN.exec(k) : null; if (pl) return { satz: `Füll die offenen Posten ${pl[1] || pl[2]} Woche` };
  const im = /^(?:such\S*|google|schau)(?: mir)?(?: bitte)?(?: mal)? (?:im internet|im netz|bei google|online)?(?: ?(?:nach|:))? ?(.{2,})$/u.exec(k); if (im && /internet|netz|google|online/u.test(k)) { const w = txt(im[1]); return F(`Hier ist die Suche nach „${w}“.`, { gesten: [link("netz", "Im Internet suchen", `https://www.google.com/search?q=${encodeURIComponent(w)}`)] }); }
  if (/^mach\S*(?: mir)?(?: ein| einen| eine)? (?:foto|bild|selfie|video|screenshot)$/u.test(k)) return F("Die Kamera öffnest du selbst. Ein Foto als Beleg oder Nachweis hängst du in der App direkt an die Sache an.");
  const an = anders(k, q, z); if (an) return an; const n = z.ordre && z.ordre(q) ? null : notiz(q); if (n) return n;
  const er = erinnern(k, q) || fuerMich(k, z, q); if (er) return er; const neben = zeit(k, z) || zahlen(k) || ich(k, z); if (neben) return { ...neben, nebenbei: true };   // « Wie spät ist es? » zwischendurch : « Und am Samstag? » gehört noch zur Frage davor
  return unterwegsHin(k, q, z);
}
