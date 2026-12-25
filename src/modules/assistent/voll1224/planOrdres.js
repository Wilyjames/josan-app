// ============================================================
//  A1 · 24.12.2026 — ALLE PLAN-AUFTRÄGE, WIE MAN SIE SAGT (Prüfung von Z0, Aufgabe von COORD) : « pack den bruno montag auf testdorf »,
//  « elif 3 nächte modellingen mo bis mi 22 bis 6 », « mach cleo freitag frei », « verschieb die Schicht in … auf 6 Uhr », « zwei Sicherungsposten
//  als Bedarf », « streich die komplette Schicht … », « dario als sa statt als si », « such mir wen und setz den gleich rein », « frag ma rum, wer … ».
//  Hier wird nur gelesen und die Karte gebaut ; geschrieben wird nach dem Ja durch die eine Tür des Plans (lib/assistent/planTuer.js → planOrdre1224.js,
//  planRaus1224.js). Fehlt etwas oder passt es nicht zum Plan, sagt Wily, was dort steht, und bietet den nächsten passenden Satz an. Nichts wird geraten.
// ============================================================
import { txt, klein, maVon, orteImSatz, homonym, kwVon, rufNeu, nein as absage } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { fremdesWort } from "./haus-hilfe.js"; import { antwortBauen } from "./rechnen.js";
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { glatt, tage, schicht, uhr, funktionen } from "./planWorte.js";
import { ordreVorbereiten, wocheMit, wochenTag, schichtenAmTag, spurDer, ART } from "../../../lib/assistent/planOrdre1224.js"; import { rausVorbereiten } from "../../../lib/assistent/planRaus1224.js";

const NICHT = "Der Plan ist nicht gelesen. Es wird nichts geändert.", UNTERLAGEN = "Die Unterlagen für die Prüfung sind noch nicht gelesen. Es wird nichts geändert. Frag gleich noch einmal.";
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], wtag = (iso) => WT[new Date(`${iso}T12:00:00Z`).getUTCDay()], lang = (iso) => `${wtag(iso)}, ${anzeigeTag(iso)}`, kurzT = (iso) => `${wtag(iso).slice(0, 2)} ${anzeigeTag(iso)}`;
const punktWeg = (s) => txt(s).replace(/[\s.!]+$/u, ""), satzende = (t) => (/[.!?]$/u.test(txt(t)) ? txt(t) : `${txt(t)}.`), und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`), wochen = (o) => { const w = ((o.welt || {}).data || {}).weeks; return Array.isArray(w) ? w : null; };
/** Eine Rückfrage mit Knöpfen, statt einer Karte. */
const frage = (kopf, mehr = [], chips = []) => ({ zeilen: [], antwort: antwortBauen(kopf, { mehr, chips: chips.filter(Boolean).slice(0, 4).map((c) => (typeof c === "string" ? { text: c, frage: c } : c)) }) });
const halt = (text, zeilen = []) => ({ halt: satzende(text), zeilen });
const spanne = (iso) => (iso.length === 1 ? `am ${anzeigeTag(iso[0])}` : `vom ${anzeigeTag(iso[0])} bis ${anzeigeTag(iso.at(-1))}`);
const folgend = (iso) => iso.every((x, i) => !i || x === berlinTagPlus(iso[i - 1], 1)), wann = (iso) => (iso.length === 1 || folgend(iso) ? spanne(iso) : `am ${und(iso.map(anzeigeTag))}`);

// ---- was der Satz NICHT ist ---------------------------------------------------------------
const FRAGT = /\?\s*$|^(?:wer|wie|was|wann|wo|warum|wieso|welche\S*|gibt|hat|haben|ist|sind|kann|können|darf|soll|wird|zeig\S*|öffne)\b/iu;
const ANDERS = /\b(?:\p{L}*beleg\p{L}*|tank\p{L}*|\p{L}*anfrage\p{L}*|\p{L}*karten?|kilometer|euro|foto\p{L}*|zeile|fahr\p{L}*|abfahrt\p{L}*|autos?|bus|kastenwagen|kombi|fahrzeug\p{L}*|unterkunft\p{L}*|bett|zimmer|haus|wohnung|pension|hotel|gruppe|chat|verteiler|aufgabe\p{L}*|antrag|anträge|urlaub\p{L}*|abwesen\p{L}*|krank\p{L}*|attest|dokument\p{L}*|nachweis\p{L}*|termin\p{L}*|frist\p{L}*|nachricht\p{L}*|bescheid|adresse|material\p{L}*|bagger|rechnung\p{L}*|stundenzettel|abrechnung\p{L}*|lohn\p{L}*|schulung\p{L}*|unterweisung\p{L}*|besprechung|projekt\p{L}*|budget|kunde\p{L}*|vertrag\p{L}*|notier\p{L}*|bericht\p{L}*|liste|favorit\p{L}*|lehre|merk\p{L}*|treffpunkt|ist-?zeit\p{L}*|dass)\b/iu;
const nurPlan = (s) => { const k = ohneGrund(s).satz; return !FRAGT.test(s) && !ANDERS.test(k) && !/:\s\S/u.test(k); };
const leute = (s, welt) => personenImSatz(s, maVon(welt));
/** Baustellen im Satz ; das Wort danach (« Bf ») gehört dazu. */
const orte = (s, welt) => { const l = orteImSatz(s, welt); return l.filter((x) => !l.some((y) => y !== x && klein(y).includes(klein(x)))); };
const teile = (n) => klein(n).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const FUELL = /^(?:bitte|ma|mal|den|die|der|das|dem|einen?|eine|noch|dann|auch|gleich|wieder|am|ab|an|in|im|auf|nach|zu|zur|bei|für|als|von|vom|bis|zum|und|um|uhr|h|ein|einplanen|eintragen|einteilen|kommt|kommen|macht|machen|arbeitet|geht|gehen|soll|sollen|übernimmt|baustelle|schicht|schichten|nacht|nächte|nachtschicht|nachtschichten|früh|frühschicht|spät|spätschicht|tag|tage|tagschicht|heute|morgen|übermorgen|woche|diese|nächste|nächsten|kommenden?|kw|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|x|\d+)$/iu;
const nurFuell = (s, P, O) => { const da = new Set([...P.flatMap((p) => teile(p.name)), ...O.flatMap(teile)]), fn = new Set(funktionen(s).flatMap((f) => teile(f.funktion))); return teile(s).every((w) => FUELL.test(w) || da.has(w) || fn.has(w) || /^(?:sicherungsposten|sipos?|sakras?|helfer)$/u.test(w)); };
/** Vor dem Grund endet, was für Namen und Tage zählt. */
export const ohneGrund = (s) => { const m = /^(.*?)(?:,(?!\s*(?:und\b|(?:den\s+)?\d|(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|eine?\b|zwei|drei)))\s*|\s+(?:weil|denn|wegen|da)\s+|\s+(?=hat\s+(?:genug|sich)))(.+)$/iu.exec(txt(s)); return m && /\s/u.test(m[1]) ? { satz: m[1], grund: punktWeg(m[2].replace(/^(?:weil|denn|wegen|da|grund:?)\s+/iu, "")) } : { satz: txt(s), grund: "" }; };

// ---- gemeinsame Teile der Karten ----------------------------------------------------------
const kontextAm = (o, iso) => { const c = o.welt && typeof o.welt.ctxFuer === "function" ? o.welt.ctxFuer(new Date(`${iso}T12:00:00`)) : null; return (c && c.tuerKontext) || null; };
export async function richter(o, iso) {
  for (const i of iso) if (!kontextAm(o, i)) return null; const { darfEingeplantWerden, personDerZelle } = await import("../../einsatzsteuerung/logic.js"), sd = o.welt.data.stammdaten;
  return (n, dd, f, z = "") => darfEingeplantWerden(personDerZelle(sd, { gemeldet: n }).ma, { datum: dd, funktion: f, name: n, zweitfunktion: z }, kontextAm(o, berlinTag(dd)));
}
const jeWoche = (weeks, iso) => { const m = new Map(); for (const i of iso) { const t = wochenTag(weeks, i), k = t ? t.wi : `x${i}`; m.set(k, [...(m.get(k) || []), i]); } return [...m.values()]; };
/** Die Tage, an denen diese Baustelle rund um den gesagten Tag arbeitet : die nächsten zuerst. */
function naheTage(weeks, ort, iso, jetzt, filter = {}) {
  const heute = berlinTag(jetzt), l = weeks.flatMap((w) => Array.from({ length: 7 }, (_, d) => { const t = wocheTag(w, d); return t && t >= heute && t !== iso && schichtenAmTag(w, ort, d, filter).length ? t : null; })).filter(Boolean);
  const ab = (x) => Math.abs(Date.parse(x) - Date.parse(iso)); return [...new Set(l)].sort((a, b) => ab(a) - ab(b) || a.localeCompare(b)).slice(0, 2).sort();
}
const wocheTag = (w, d) => { try { const m = w && w.monday ? berlinTag(new Date(w.monday)) : null; return m ? berlinTagPlus(m, d) : null; } catch { return null; } };
/** « Testdorf steht an diesem Tag nicht im Plan » : sagen, wann es dort läuft, und den Satz mit dem Tag anbieten. */
function nichtDa(o, ort, iso, satz) {
  const l = naheTage(wochen(o), ort, iso, o.jetzt); return frage(`Am ${lang(iso)}, steht ${ort} nicht im Plan`, [l.length ? `Dort läuft es am ${und(l.map(lang))}. Meinst du einen dieser Tage?` : `Dort ist ab heute nichts geplant. Es ist nichts passiert`], satz ? l.map((t) => ({ text: `${lang(t)}`, frage: satz(t) })) : []);
}
const BRAUCHT_TAG = (bsp) => halt(`An welchem Tag? Zum Beispiel: ${bsp}`);
const plan = (args, text) => ({ porte: "planSchreiben", args: { ...args, text }, text });
/** Ruhezeit und Höchstdauer : derselbe Wächter wie beim Eintragen von Hand. → Grund oder "". */
async function arbzeit(o, weeks, wi, week, zellen, name) {
  const { arbzgZelle } = await import("../arbzgZelle.js"); const alle = weeks.map((w, i) => (i === wi ? week : w));
  for (const z of zellen) { const w = JSON.parse(JSON.stringify({ blocks: week.blocks })), c = w.blocks[z.bi].pers[z.pi].perDay[z.d]; for (const k of ["gemeldet", "abgerechnet", "maId", "abMaId"]) if (k in c) c[k] = ""; const a = arbzgZelle({ week: { ...week, blocks: w.blocks }, bi: z.bi, pi: z.pi, d: z.d, feld: "gemeldet", wert: name, drole: o.kontext && o.kontext.drole, wochen: alle }); if (!a.erlaubt) return txt(a.grund); }
  return "";
}

// ---- 1. einplanen, auch an mehreren Tagen und von einer anderen Baustelle weg ---------------
const SCHIEB = /^(?:bitte\s+)?(?:pack|setz|steck|tu|stell|schick|hol|nimm|bring|verschieb|versetz|verleg|schieb|zieh)\S*\s/iu, TRAG = /^(?:bitte\s+)?(?:plan|teil|trag|schreib)\S*\s/iu, RAUSWORT = /\b(?:raus|heraus|weg|frei|ab|aus\s+(?:dem|der))\s*[.!]*$|\bfrei\b/iu;
const vorOrt = (s, O) => new RegExp(`\\b(?:auf|in|nach|zu|zur|bei)\\s+(?:die\\s+|der\\s+|das\\s+)?(?:baustelle\\s+)?${teile(O)[0].replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}`, "iu").test(s);
function istEin(s, welt) {
  if (!nurPlan(s) || RAUSWORT.test(s) || funktionen(s).some((f) => f.statt)) return false; const k = ohneGrund(s).satz, P = leute(k, welt), O = orte(k, welt); if (O.length !== 1 || !(P.personen.length || P.mehrdeutig.length)) return false; const T = tage(k, new Date()), n = T ? T.iso.length : 0;
  if (SCHIEB.test(k)) return vorOrt(k, O[0]); if (TRAG.test(k)) return (n > 1 || P.personen.length > 1 || !/^(?:bitte\s+)?plan/iu.test(k) || !!uhr(k).von) && (vorOrt(k, O[0]) || /\bein\b/iu.test(k)); return P.personen.length > 0 && (n > 0 || !T) && nurFuell(k, P.personen, O);
}
async function einLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const { satz } = ohneGrund(o.satz), P = leute(satz, o.welt); if (P.mehrdeutig.length) return { halt: homonym(P.mehrdeutig) }; const [ort] = orte(satz, o.welt), bsp = `${P.personen[0].name} am Montag nach ${ort}`;
  const fremd = fremdesWort(glatt(satz).replace(/\b(?:silvester|baustelle|schicht\p{L}*|posten|\p{L}*schicht|einsatz|sipos?|sakra\p{L}*|helfer)\b/giu, " "), P.personen, { bekannt: [ort, ...funktionen(satz).map((f) => f.funktion), "SI", "SA", "SAS", "BÜP", "HIB", "BAE", "ARB"] }); if (fremd) return halt(`Wily findet „${fremd}“ weder bei den Personen noch auf den Baustellen. Schreib den Namen bitte so wie in der App`);
  const T = tage(satz, o.jetzt); if (!T) return halt("Diese Zeitspanne passt nicht. Nenn bitte den ersten und den letzten Tag"); if (!T.iso.length) return BRAUCHT_TAG(`Setz ${bsp}`); if (T.offen) return frage(`Ab ${lang(T.iso[0])}: bis wann?`, [`Sag zum Beispiel: Setz ${P.personen[0].name} vom ${anzeigeTag(T.iso[0])} bis ${anzeigeTag(berlinTagPlus(T.iso[0], 4))} nach ${ort}`], [1, 5].map((n) => { const e = berlinTagPlus(T.iso[0], n - 1); return { text: n === 1 ? "Nur dieser Tag" : `Bis ${lang(e)}`, frage: `Setz ${und(P.personen.map((p) => p.name))} ${n === 1 ? `am ${anzeigeTag(e)}` : `vom ${anzeigeTag(T.iso[0])} bis ${anzeigeTag(e)}`} nach ${ort}` }; }));
  if (T.zahl) return halt(`Du sagst ${T.zahl}, genannt sind aber ${T.iso.length} Tage. Nenn bitte die Tage genau`); const U = uhr(satz), sch = schicht(satz); let iso = T.iso; if (T.woche) { iso = iso.filter((i) => { const t = wochenTag(weeks, i); return t && schichtenAmTag(t.week, ort, t.d, { schicht: sch }).length; }); if (!iso.length) return nichtDa(o, ort, T.iso[0]); }
  const darf = await richter(o, iso); if (!darf) return { halt: UNTERLAGEN }; const F = funktionen(satz)[0], versetzen = SCHIEB.test(satz), sd = o.welt.data.stammdaten, schritte = [], zeilen = [["Person", und(P.personen.map((p) => p.name))], ["Baustelle", ort]], offen = new Set(); let stand = weeks;
  for (const p of P.personen) for (const l of jeWoche(stand, iso)) {
    const amt = ((kontextAm(o, l[0]) || {}).maFunktionen || {})[p.maId] || [], args = { was: "ordre", art: ART.EINPLANEN, person: p.name, iso: l, ort, funktion: F ? F.funktion : null, funktionen: amt, schicht: sch, beginn: U.von && U.bis ? U.von : "", ende: U.von && U.bis ? U.bis : "", versetzen };
    const satzMit = (verb, i) => `${verb} ${p.name} ${wann(i)} nach ${ort}${F ? ` als ${F.funktion}` : ""}${U.von && U.bis ? `, ${U.von} bis ${U.bis} Uhr` : ""}`, r = ordreVorbereiten({ weeks: stand, args, stammdaten: sd, darf });
    if (!r.ok) { if (r.refus.code === "keine_schicht" && r.iso) return nichtDa(o, ort, r.iso, l.length === 1 ? (t) => satzMit("Setz", [t]) : null); if (r.refus.code === "doppelt" && r.wo && !versetzen) return frage(r.refus.text, [`Soll ${p.name} von dort weg und nach ${ort}?`], [{ text: `Ja, nach ${ort} versetzen`, frage: satzMit("Versetze", iso) }]); return halt(/[.!?]$/u.test(r.refus.text) ? r.refus.text : `Nicht möglich, wegen: ${r.refus.text}`, zeilen); }
    const neu = wocheMit(stand[r.wi], r.l), a = await arbzeit(o, stand, r.wi, neu, r.info, p.name); if (a) return halt(`${p.name}: ${a}`, zeilen);
    for (const i of r.info) { zeilen.push([kurzT(i.iso), [P.personen.length > 1 ? p.name : "", i.uhr, i.funktion, i.alt && i.alt.length ? `kommt von ${i.alt[0].titel}` : ""].filter(Boolean).join(", ")]); if (i.dazu) offen.add("Dort war kein Platz frei: es kommt ein Posten dazu."); if (i.neu) offen.add(`Dort steht zu dieser Zeit noch keine Schicht: Wily legt sie an.`); if (i.alt && i.alt.length) offen.add("Der alte Platz ist danach frei und braucht Ersatz. Hatte die Person dort zugesagt, bekommt sie sofort Bescheid."); }
    schritte.push(plan({ ...args, stand: r.stand }, `${p.name} ${wann(l)} nach ${ort} einplanen`)); stand = stand.map((w, i) => (i === r.wi ? neu : w));
  }
  return { zeilen, offen: [...offen, "Die neue Schicht geht mit „Plan senden“ raus."], schritte };
}

// ---- 2. frei geben, auch an mehreren Tagen und mehrere Personen -----------------------------
const FREI = /^(?:bitte\s+)?(?:mach|gib|geb|lass)\S*\s.*\bfrei\b|^\p{L}+(?:\s\p{L}+)?\s+(?:hat|kriegt|bekommt|macht|soll|kann)\s.*\bfrei\b/iu, RAUS = /^(?!.*\b(?:zugriff|zugang|rechte?|berechtigung)\b)(?:bitte\s+)?(?:(?:nimm|hol\S*|trag\S*|plan\S*|setz\S*|schmeiß|tu)\s.*\b(?:raus|heraus|aus|weg|aus\s+(?:dem|der)\s+(?:wochen)?(?:plan|schicht))|(?:streich|entfern|lösch)\S*\s.+)$/iu;
const freigeben = (s) => /\b(?:zahlung|abschluss|freigabe|bericht|ausgabe|karte|platz|betrag)\b/iu.test(s);
/** « Gib … frei » heißt meist, eine Sache freizugeben : hier zählen nur Person, Tag und die kleinen Worte dazwischen. */
const FREI_WORT = /^(?:mach|gib|geb|lass|frei|hat|kriegt|bekommt|soll|kann|den|dem|ganzen?|tag|tage|doch|ja|frau|herrn?|okay|ok|danke)$/iu;
const nurFreiWorte = (k, P) => { const da = new Set(P.flatMap((p) => teile(p.name))); return teile(k).every((w) => FREI_WORT.test(w) || FUELL.test(w) || da.has(w) || da.has(w.replace(/s$/u, ""))); };
function istFrei(s, welt) { if (!nurPlan(s) || freigeben(s) || /^(?:er|sie|wer|ich|wir|heute|morgen)\b/iu.test(s)) return false; const k = punktWeg(ohneGrund(s).satz), P = leute(k, welt); if (!(P.personen.length || P.mehrdeutig.length)) return false; if (FREI.test(k)) return nurFreiWorte(k, P.personen); const T = tage(k, new Date()); return RAUS.test(k) && !!T && (T.iso.length > 1 || P.personen.length > 1); }
async function freiLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const { satz } = ohneGrund(o.satz), P = leute(satz, o.welt); if (P.mehrdeutig.length) return { halt: homonym(P.mehrdeutig) }; const T = tage(satz, o.jetzt), namen = und(P.personen.map((p) => p.name)), zeilen = [["Person", namen]];
  if (!T) return halt("Diese Zeitspanne passt nicht. Nenn bitte den ersten und den letzten Tag", zeilen); if (!T.iso.length) return BRAUCHT_TAG(`Mach ${P.personen[0].name} am Freitag frei`); if (T.offen) return halt(`Ab ${anzeigeTag(T.iso[0])}: bis wann? Zum Beispiel: Mach ${P.personen[0].name} vom ${anzeigeTag(T.iso[0])} bis ${anzeigeTag(berlinTagPlus(T.iso[0], 4))} frei`, zeilen);
  const [ort = null] = orte(satz, o.welt), schritte = [], frei = [];
  for (const p of P.personen) for (const iso of T.iso) {
    const args = { was: "raus", person: p.name, iso, ort, ziel: null, zeit: { iso } }, r = rausVorbereiten({ weeks, args, stammdaten: o.welt.data.stammdaten, jetzt: o.jetzt }); if (!r.ok) { if (r.refus.code === "nicht_geplant") { frei.push(`${P.personen.length > 1 ? `${p.name}, ` : ""}${kurzT(iso)}`); continue; } return halt(r.refus.text, zeilen); }
    const [weg] = r.seiten; zeilen.push([kurzT(iso), `${P.personen.length > 1 ? `${p.name}, ` : ""}${weg.baustelle} (${weg.funktion || "ohne Funktion"})`]); schritte.push(plan(args, `${p.name} am ${anzeigeTag(iso)} aus dem Plan nehmen (${weg.baustelle})`));
  }
  if (!schritte.length) return frage(`${namen} ${P.personen.length > 1 ? "sind" : "ist"} ${wann(T.iso)} nicht eingeplant und hat schon frei`.replace(/ sind (.*) und hat /u, " sind $1 und haben "), ["Am Plan ändert sich nichts"]);
  return { zeilen, offen: [...(frei.length && !T.woche ? [`Dort schon frei: ${frei.join(" · ")}`] : []), "Der Platz ist danach frei und braucht Ersatz.", "Wer schon zugesagt hatte, bekommt sofort Bescheid. Urlaub wird damit nicht eingetragen."], schritte };
}

// ---- 3. Posten und Schichten anlegen ---------------------------------------------------------
const BEDARF = /\b(?:bedarf|posten|brauch\p{L}*|dazu|zusätzlich\p{L}*|weitere\p{L}*|schicht|\p{L}+schicht)\b/iu, LEGT = /^(?:bitte\s+)?(?:trag|leg|mach|stell|füg|schreib|plan|setz|erstell|eröffne)\S*\s|^(?:ich|wir)\s+brauch|^(?:in|auf|für)\s.+\bbrauch|^brauch|^noch\s/iu;
function istPosten(s, welt) { if (!nurPlan(s) || FREI.test(s)) return false; const k = ohneGrund(s).satz, P = leute(k, welt), F = funktionen(k); return !P.personen.length && !P.mehrdeutig.length && F.length > 0 && !F.some((f) => f.als || f.statt) && orte(k, welt).length === 1 && (LEGT.test(k) || /\bbrauch/iu.test(k)) && BEDARF.test(k + (/^noch\s/iu.test(k) ? " posten" : "")); }
async function postenLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const { satz } = ohneGrund(o.satz), [ort] = orte(satz, o.welt), F = funktionen(satz), T = tage(satz, o.jetzt), was = und(F.map((f) => `${f.anzahl} × ${f.funktion}`)), kurzWas = und(F.map((f) => `${f.anzahl} ${f.funktion.replace(/^\d+\s+/u, "")}`)); let U = uhr(satz); const sch = schicht(satz) || (U.von ? spurDer(U.von) : ""), zeilen = [["Baustelle", ort], ["Posten", was]];
  if (!T) return halt("Diese Zeitspanne passt nicht. Nenn bitte den ersten und den letzten Tag", zeilen); if (!T.iso.length) return BRAUCHT_TAG(`Leg in ${ort} am Montag ${kurzWas} als Posten an`); if (T.offen) return halt(`Ab ${anzeigeTag(T.iso[0])}: bis wann?`, zeilen);
  const wort = { N: "Nachtschicht", F: "Frühschicht", S: "Spätschicht", T: "Tagschicht" }[sch] || "Schicht", satzMit = (iso, u) => `Leg in ${ort} am ${anzeigeTag(iso)} ${kurzWas} als Posten an${sch ? ` für die ${wort}` : ""}${u ? `, ${u.von} bis ${u.bis} Uhr` : ""}`; let gewoehnlich = false;
  const ohne = T.iso.filter((i) => { const t = wochenTag(weeks, i); return t && !schichtenAmTag(t.week, ort, t.d, { schicht: sch, ...(U.von && U.bis ? { beginn: U.von, ende: U.bis } : {}) }).length; });
  if (ohne.length && !(U.von && U.bis)) {   // die Zeit, die diese Baustelle für diese Schicht sonst hat ; sonst fragen
    const l = weeks.flatMap((w) => Array.from({ length: 7 }, (_, d) => schichtenAmTag(w, ort, d, { schicht: sch })).flat().map((x) => x.uhr)).filter((x) => /^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$/u.test(x)), oft = [...new Set(l)].sort((a, b) => l.filter((x) => x === b).length - l.filter((x) => x === a).length)[0];
    if (!oft) return frage(`Am ${lang(ohne[0])}, gibt es in ${ort} noch keine ${wort}. Von wann bis wann soll sie gehen?`, [`Dann legt Wily sie mit ${was} an`], (sch === "N" ? [{ von: "22:00", bis: "06:00" }, { von: "20:00", bis: "04:00" }] : [{ von: "06:00", bis: "14:00" }, { von: "07:00", bis: "15:00" }]).map((u) => ({ text: `${u.von} bis ${u.bis} Uhr`, frage: satzMit(ohne[0], u) })));
    const [von, bis] = oft.split("-").map(txt); U = { von, bis }; gewoehnlich = true;
  }
  const schritte = []; let stand = weeks, neu = false;
  for (const f of F) for (const l of jeWoche(stand, T.iso)) {
    const args = { was: "ordre", art: ART.POSTEN, ort, iso: l, funktion: f.funktion, anzahl: f.anzahl, schicht: sch, beginn: U.von && U.bis ? U.von : "", ende: U.von && U.bis ? U.bis : "" }, r = ordreVorbereiten({ weeks: stand, args }); if (!r.ok) return r.refus.code === "keine_schicht" && r.iso ? nichtDa(o, ort, r.iso, (t) => satzMit(t)) : halt(r.refus.text, zeilen);
    if (f === F[0]) for (const i of r.info) { zeilen.push([kurzT(i.iso), i.neu ? `neue ${wort}, ${i.uhr}` : i.uhr]); neu = neu || i.neu; } schritte.push(plan({ ...args, stand: r.stand }, `${f.anzahl} × ${f.funktion} in ${ort} ${wann(l)} als offene Posten anlegen`)); stand = stand.map((w, i) => (i === r.wi ? wocheMit(w, r.l) : w));
  }
  return { zeilen, offen: [...(neu ? [gewoehnlich ? `Die Schicht gibt es dort noch nicht. Wily legt sie zur üblichen Zeit dieser Baustelle an: ${U.von} bis ${U.bis} Uhr.` : "Die Schicht gibt es dort noch nicht. Wily legt sie an."] : []), "Die Posten bleiben offen, bis jemand eingeplant ist."], schritte };
}

// ---- 4. Uhrzeit einer Schicht ----------------------------------------------------------------
const ZEITVERB = /^(?:bitte\s+)?(?:verschieb|verleg|änder|setz|stell|mach|schieb|zieh|verlänger|verkürz|kürz)\S*\s/iu, ZEITWORT = /\b(?:schicht|\p{L}+schicht|uhrzeit|beginn|anfang|schichtbeginn|ende|schluss|einsatz|zeit|zeiten)\b/iu, FAENGT = /\b(?:fängt|fangen|beginnt|startet|start|geht|endet|läuft|dauert)\b/iu;
function istZeit(s, welt) { if (!nurPlan(s)) return false; const k = ohneGrund(s).satz, U = uhr(k), P = leute(k, welt); return !!(U.von || U.bis) && !P.personen.length && !P.mehrdeutig.length && !funktionen(k).length && orte(k, welt).length === 1 && ((ZEITVERB.test(k) && (ZEITWORT.test(k) || /\bauf\s+\d/iu.test(k))) || FAENGT.test(k)); }
async function zeitLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const { satz, grund } = ohneGrund(o.satz), [ort] = orte(satz, o.welt), U = uhr(satz), T = tage(satz, o.jetzt), zeilen = [["Baustelle", ort]], neu = U.von && U.bis ? `${U.von} bis ${U.bis} Uhr` : `${U.von || U.bis} Uhr`; if (!T) return halt("Diese Zeitspanne passt nicht. Nenn bitte den ersten und den letzten Tag", zeilen); if (!T.iso.length) return BRAUCHT_TAG(`Verschieb die Schicht in ${ort} am Montag auf ${neu}`); if (T.offen) return halt(`Ab ${anzeigeTag(T.iso[0])}: bis wann?`, zeilen);
  const nurBeginn = !U.bis && /\b(?:beginn|anfang|fängt|fangen|startet|schichtbeginn)\b/iu.test(satz), sch = /\bnacht/iu.test(satz) ? "N" : "", satzMit = (t) => `${U.von ? (nurBeginn ? "Setz den Beginn der Schicht" : "Verschieb die Schicht") : "Setz das Ende der Schicht"} in ${ort} am ${anzeigeTag(t)} ${U.von ? "auf" : "auf bis"} ${neu}`;
  const iso = T.woche ? T.iso.filter((i) => { const t = wochenTag(weeks, i); return t && schichtenAmTag(t.week, ort, t.d).length; }) : T.iso; if (!iso.length) return nichtDa(o, ort, T.iso[0]); const schritte = []; let menschen = 0;
  for (const l of jeWoche(weeks, iso)) {
    const args = { was: "ordre", art: ART.ZEIT, ort, iso: l, beginn: U.von || "", ende: U.bis || "", nurBeginn, schicht: sch, grund }, r = ordreVorbereiten({ weeks, args }); if (!r.ok) return r.refus.code === "keine_schicht" && r.iso ? nichtDa(o, ort, r.iso, satzMit) : r.refus.code === "schon" ? frage("Diese Uhrzeit steht dort schon", [`${ort}, ${wann(l)}: ${neu}`]) : halt(r.refus.text, zeilen);
    const w = wocheMit(weeks[r.wi], r.l); for (const i of r.info) { zeilen.push([kurzT(i.iso), `${i.vorher || "ohne Uhrzeit"} wird ${i.uhr}`]); for (const [pi, p] of (w.blocks[i.bi].pers || []).entries()) { const n = txt((p.perDay[i.d] || {}).abgerechnet) || txt((p.perDay[i.d] || {}).gemeldet); if (!n) continue; menschen += 1; const a = await arbzeit(o, weeks, r.wi, w, [{ bi: i.bi, pi, d: i.d }], n); if (a) return halt(`${n}: ${a}`, zeilen); } }
    schritte.push(plan({ ...args, stand: r.stand }, `${ort} ${wann(l)}: ${[...new Set(r.info.map((i) => i.uhr))].join(", ")}`));
  }
  return { zeilen, offen: [menschen ? "Wer schon zugesagt hat, bekommt die neue Uhrzeit sofort und muss neu bestätigen." : "Dort ist noch niemand eingeplant."], schritte };
}

// ---- 5. eine Schicht absagen -----------------------------------------------------------------
const STREICH = /^(?:bitte\s+)?(?:(?:streich|stornier|cancel|lösch|entfern|kipp)\S*\s.*\b(?:schicht\p{L}*|\p{L}+schicht|einsatz|einsätze|baustelle|alles)\b|(?:streich|stornier|cancel|kipp)\S*\s|sag\S*\s.*\bab\b)/iu, FAELLT = /\bfällt\b.*\baus\b|\bist\s+abgesagt\b|\bfindet\b.*\bnicht\s+statt\b/iu;
function istStorno(s, welt) { if (!nurPlan(s)) return false; const k = punktWeg(ohneGrund(s).satz), P = leute(k, welt), T = tage(k, new Date()); return !P.personen.length && !P.mehrdeutig.length && !funktionen(k).length && orte(k, welt).length === 1 && !!T && T.iso.length > 0 && (STREICH.test(k) || FAELLT.test(k)); }
async function stornoLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const { satz, grund } = ohneGrund(o.satz), [ort] = orte(satz, o.welt), T = tage(satz, o.jetzt), sch = schicht(satz), U = uhr(satz), zeilen = [["Baustelle", ort]]; const heute = berlinTag(o.jetzt), iso = T.iso.filter((i) => { const t = wochenTag(weeks, i); return !T.woche || (t && schichtenAmTag(t.week, ort, t.d, { schicht: sch }).length); }); if (!iso.length) return nichtDa(o, ort, T.iso[0]); if (iso.some((i) => i < heute)) return halt("Dieser Tag ist schon vorbei", zeilen);
  const satzMit = (t) => `Sag die ${sch === "N" ? "Nachtschicht" : "Schicht"} in ${ort} am ${anzeigeTag(t)} ab${grund ? `, ${grund}` : ""}`, schritte = [], namen = new Set(), karten = [];
  for (const l of jeWoche(weeks, iso)) { const args = { was: "ordre", art: ART.ABSAGEN, ort, iso: l, schicht: sch, ...(U.von && U.bis ? { beginn: U.von, ende: U.bis } : {}), grund }, r = ordreVorbereiten({ weeks, args }); if (!r.ok) return r.refus.code === "keine_schicht" && r.iso ? nichtDa(o, ort, r.iso, satzMit) : halt(r.refus.text, zeilen); for (const i of r.info) { karten.push([kurzT(i.iso), `${i.uhr || "ohne Uhrzeit"}${i.leute.length ? `, ${und(i.leute)}` : ", niemand eingeplant"}`]); i.leute.forEach((n) => namen.add(n)); } schritte.push(plan({ ...args, stand: r.stand }, `Die Schicht in ${ort} ${wann(l)} absagen`)); }
  if (!grund) return halt(`Es fehlt der Grund, er steht dann bei allen, die eingeplant sind. Zum Beispiel: ${satzMit(iso[0])}, die Sperrung fällt aus`, [...zeilen, ...karten]);
  return { zeilen: [...zeilen, ...karten, ["Grund", grund]], offen: [namen.size ? `${namen.size === 1 ? "Eine Person bekommt" : `${namen.size} Personen bekommen`} sofort die Absage mit dem Grund.` : "Dort ist niemand eingeplant, es geht keine Mitteilung raus.", "Die Schicht bleibt im Plan sichtbar, mit dem Status „Storniert“."], schritte };
}

// ---- 6. die Funktion einer Person ------------------------------------------------------------
function istFunktion(s, welt) { if (!nurPlan(s)) return false; const k = ohneGrund(s).satz, P = leute(k, welt), F = funktionen(k); return P.personen.length === 1 && F.length > 0 && (F.some((f) => f.statt) ? F.some((f) => !f.statt) : /\bfunktion\b/iu.test(k) && /^(?:bitte\s+)?(?:änder|setz|stell|mach|trag)/iu.test(k)); }
async function funktionLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const { satz } = ohneGrund(o.satz), p = leute(satz, o.welt).personen[0], O = orte(satz, o.welt), F = funktionen(satz), neu = (F.find((f) => f.als && !f.statt) || F.filter((f) => !f.statt).at(-1)).funktion, T = tage(satz, o.jetzt), zeilen = [["Person", p.name], ...(O[0] ? [["Baustelle", O[0]]] : [])], heute = berlinTag(o.jetzt);
  const { weekEinsaetze } = await import("../../../lib/woche.js"), alle = weeks.flatMap((w) => weekEinsaetze(w).filter((e) => e && (p.maId && txt(e.maId) ? txt(e.maId) === p.maId : klein(e.name) === klein(p.name)) && !/^Storniert|^Ausfall/iu.test(txt(e.status))).map((e) => ({ iso: wocheTag(w, e.tag), ort: txt(e.baustelle) }))).filter((x) => x.iso && x.iso >= heute);
  const dort = O[0] ? alle.filter((x) => klein(x.ort) === klein(O[0])) : alle; if (!dort.length) { const wo = [...new Set(alle.map((x) => x.ort))]; return frage(`${p.name} ist${O[0] ? ` in ${O[0]}` : ""} ab heute nicht eingeplant`, [wo.length ? `${p.name} steht in ${und(wo)}. Meinst du dort?` : "Es ist nichts passiert"], wo.slice(0, 2).map((w) => ({ text: w, frage: `Ändere die Funktion von ${p.name} in ${w} auf ${neu}` }))); }
  const bis = berlinTagPlus(heute, 13), iso = T && T.iso.length ? T.iso.filter((i) => !T.woche || dort.some((x) => x.iso === i)) : [...new Set(dort.map((x) => x.iso))].filter((i) => i <= bis).sort(); if (!iso.length) return halt(`${p.name} ist in dieser Zeit dort nicht eingeplant`, zeilen); const darf = await richter(o, iso); if (!darf) return { halt: UNTERLAGEN }; const schritte = [], l2 = [];
  for (const l of jeWoche(weeks, iso)) { const args = { was: "ordre", art: ART.FUNKTION, person: p.name, ort: O[0] || "", iso: l, funktion: neu }, r = ordreVorbereiten({ weeks, args, stammdaten: o.welt.data.stammdaten, darf }); if (!r.ok && r.refus.code === "schon") continue; if (!r.ok) return halt(/[.!?]$/u.test(r.refus.text) ? r.refus.text : `Nicht möglich, wegen: ${r.refus.text}`, [...zeilen, ["Neue Funktion", neu]]); l2.push(...r.info); schritte.push(plan({ ...args, stand: r.stand }, `${p.name} ${wann(l)} als ${neu} einplanen`)); }
  if (!schritte.length) return frage(`${p.name} steht dort schon als ${neu}`, ["Am Plan ändert sich nichts"]);
  return { zeilen: [...zeilen, ["Funktion", `${[...new Set(l2.map((i) => i.vorher || "ohne"))].join(", ")} wird ${neu}`], ["Tage", l2.map((i) => kurzT(i.iso)).join(", ")]], offen: [...(T && T.iso.length ? [] : ["Kein Tag genannt: es gilt für alle geplanten Tage der nächsten zwei Wochen."]), "Die Funktion zählt für den Nachweis und den Lohn."], schritte };
}

// ---- 7. jemand fällt aus : den besten Ersatz gleich eintragen ----------------------------------
const SUCHT = /\b(?:such|find|hol|besorg|nimm)\S*\s+(?:(?:mir|uns|bitte|ma|mal|gleich)\s+)*(?:wen\b|jemand\p{L}*|ersatz|einen\s+anderen|wen\s+anderen)/iu, SETZT = /\b(?:setz|plan|trag|teil)\S*\s+(?:.*\s)?(?:rein|ein|dafür)\b/iu, DURCH = /^(?:bitte\s+)?ersetz\S*\s+(.+?)\s+durch\s+(.+)$/iu;
function istErsatz(s, welt) { if (FRAGT.test(s) || /\b(?:fahrer|auto|bus|fahrzeug\p{L}*|mitnimmt|mitnehmen|mitfahr\p{L}*|bett|zimmer|unterkunft)\b/iu.test(s)) return false; const d = DURCH.exec(punktWeg(s)); if (d) return leute(d[1], welt).personen.length === 1 && leute(d[2], welt).personen.length === 1; return SUCHT.test(s) && SETZT.test(s.replace(/^.*?(?=\bund\b|,)/iu, "")) && leute(s, welt).personen.length === 1; }
async function ersatzLesenKarte(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const s = punktWeg(o.satz), d = DURCH.exec(s), wer = leute(d ? d[1] : s, o.welt).personen[0], fest = d ? leute(d[2], o.welt).personen[0] : null, T = tage(s, o.jetzt), zeilen = [["Fällt aus", wer.name]]; if (!T || !T.iso.length) return BRAUCHT_TAG(d ? `Ersetze ${wer.name} am Montag durch ${fest.name}` : `Such einen Ersatz für ${wer.name} am Montag und plan ihn ein`); const [iso] = T.iso; if (T.iso.length > 1) return halt("Bitte einen Tag nach dem anderen", zeilen);
  const weg = { was: "raus", person: wer.name, iso, ort: orte(s, o.welt)[0] || null, ziel: null, zeit: { iso } }, r = rausVorbereiten({ weeks, args: weg, stammdaten: o.welt.data.stammdaten, jetzt: o.jetzt }); if (!r.ok) return r.refus.code === "nicht_geplant" ? frage(`${wer.name} steht am ${lang(iso)}, nicht im Plan`, ["Es wird kein Ersatz gebraucht"]) : halt(r.refus.text, zeilen);
  const [seite] = r.seiten, week = weeks[r.wi], u = txt((week.blocks[seite.bi].days[r.tag] || {}).uhrzeit), nachts = /\bnacht\b/iu.test(glatt(s)) && u && spurDer(u) !== "N"; zeilen.push(["Schicht", `${kurzT(iso)}, ${u}, ${seite.baustelle}, ${seite.funktion}`]); const darf = await richter(o, [iso]); if (!darf) return { halt: UNTERLAGEN }; let l = fest ? [{ name: fest.name, offen: [], gut: [] }] : null, keiner = "";
  if (!l) { const { ersatzLesen } = await import("../handelnErsatz.js"), e = await (o.lesen && o.lesen.ersatz ? o.lesen.ersatz : ersatzLesen)({ welt: o.welt, person: wer.name, von: iso, bis: iso, jetzt: o.jetzt }); if (!e || !e.gelesen) return halt("Wer einspringen kann, ist gerade nicht gelesen. Frag gleich noch einmal", zeilen); const st = e.stellen.find((x) => klein(x.baustelle) === klein(seite.baustelle)) || e.stellen[0]; if (!st) return halt("Diese Schicht ist schon vorbei", zeilen); l = st.personen; keiner = st.keiner; }
  const ohne = weeks.map((w, i) => (i === r.wi ? { ...w, blocks: w.blocks.map((b, bi) => (bi !== seite.bi ? b : { ...b, pers: b.pers.map((p, pi) => (pi !== seite.pi ? p : { ...p, perDay: p.perDay.map((z, t) => (t !== r.tag ? z : { ...z, ...seite.patch })) })) })) } : w)); let letzter = "";
  for (const p of l.slice(0, 6)) { const args = { was: "ordre", art: ART.EINPLANEN, person: p.name, iso: [iso], ort: seite.baustelle, bi: seite.bi, funktion: seite.funktion || null }, e = ordreVorbereiten({ weeks: ohne, args, stammdaten: o.welt.data.stammdaten, darf }); if (!e.ok) { letzter = e.refus.text; continue; } const a = await arbzeit(o, ohne, e.wi, wocheMit(ohne[e.wi], e.l), e.info, p.name); if (a) { letzter = `${p.name}: ${a}`; continue; }
    const auch = l.filter((x) => x.name !== p.name).slice(0, 3).map((x) => x.name); return { zeilen: [...zeilen, ["Ersatz", p.name]], offen: [...(nachts ? [`Du sagst Nacht, geplant ist ${wer.name} ${u}.`] : []), ...((p.offen || []).length ? [`Vorher klären: ${p.offen.slice(0, 2).join("; ")}`] : []), ...(auch.length ? [`Sonst kommen in Frage: ${auch.join(", ")}`] : []), `Eine Krankmeldung für ${wer.name} wird damit nicht eingetragen.`, "Die neue Schicht geht mit „Plan senden“ raus."],
      schritte: [plan(weg, `${wer.name} am ${anzeigeTag(iso)} aus dem Plan nehmen (${seite.baustelle})`), plan({ ...args, stand: e.stand }, `${p.name} dafür einplanen, ${seite.funktion}`)] }; }
  return halt(`Es wird nichts geändert. ${fest || letzter ? letzter : keiner || "Im Moment passt niemand auf diese Schicht."}`, zeilen);
}

// ---- 8. in die Runde fragen --------------------------------------------------------------------
const RUNDE = /^(?:bitte\s+)?(?:frag|hör|horch)\S*\s+(?:.*\b)?(?:rum|herum|alle|leute|jeden|runde|mitarbeiter|jungs|kollegen)\b.*\b(?:wer|ob)\b.*\b(?:arbeit\p{L}*|kann|könn\p{L}*|will|möchte|lust|zeit|einspring\p{L}*|übernehm\p{L}*|schicht)\b/iu;
const istRunde = (s) => RUNDE.test(txt(s)) && !/\bder\s+(?:abteilung|verwaltung)\b/iu.test(s);
async function rundeLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const T = tage(o.satz, o.jetzt), sch = schicht(o.satz), [ort] = orte(o.satz, o.welt); if (!T || T.iso.length !== 1) return BRAUCHT_TAG("Frag alle, wer an Silvester nachts arbeiten will"); const [iso] = T.iso, t = wochenTag(weeks, iso);
  const { abwesendHeute, schichtenAm } = await import("../unterwegs.js"), { bittenBauen, fristVorschlag } = await import("../../planenSmart/gemeinsam/bitte.js"); const alle = maVon(o.welt).filter((m) => m && txt(m.id) && txt(m.name) && !m.deletedAt && !/^(?:inaktiv|ausgeschieden|gekündigt)$/iu.test(txt(m.status)) && m.aktiv !== false); let weg = 0, da = 0, unklar = false;
  const frei = alle.filter((m) => { const p = { maId: txt(m.id), name: txt(m.name) }, a = abwesendHeute(o.welt, p, iso); if (a === undefined) unklar = true; if (a) { weg += 1; return false; } if (t && (schichtenAm(o.welt, p, iso) || []).length) { da += 1; return false; } return true; }); if (!frei.length) return halt(`Am ${lang(iso)}, ist niemand frei, den Wily fragen könnte`);
  const wort = { N: "nachts", F: "früh", S: "spät", T: "tagsüber" }[sch] || "", text = `Möchtest du am ${lang(iso)}${wort ? `, ${wort}` : ","} arbeiten${ort ? ` (${ort})` : ""}?\nDas ist nur eine Frage. Eingeteilt bist du erst, wenn die Schicht in deinem Plan steht.`.replace(",, ", ", ").replace(", arbeiten", " arbeiten"), jetztMs = o.jetzt.getTime(), B = bittenBauen({ art: "einspringen", personen: frei.map((m) => ({ maId: txt(m.id), name: txt(m.name), schichten: [{ datum: iso, baustelle: ort || "" }] })), jetztMs });
  const fristIso = B.frist.iso.slice(0, 10) <= iso ? B.frist.iso : fristVorschlag(jetztMs - 864e5).iso, bitten = B.bitten.map((b) => ({ ...b, id: `${b.id}-r${sch || "x"}`.slice(0, 80), frist: fristIso, details: { text, bezug: { datum: iso, ...(ort ? { baustelle: ort } : {}) } } }));
  return { zeilen: [["Frage", text.split("\n")[0]], [`An (${bitten.length})`, bitten.length > 12 ? `${bitten.slice(0, 12).map((b) => b.name).join(", ")} und ${bitten.length - 12} weitere` : bitten.map((b) => b.name).join(", ")], ["Antwort bis", `${anzeigeTag(fristIso.slice(0, 10))}, 18:00 Uhr`]], offen: [...(da ? [`Nicht gefragt, weil schon eingeplant: ${da}`] : []), ...(weg ? [`Nicht gefragt, weil abwesend: ${weg}`] : []), ...(unklar ? ["Die Abwesenheiten sind gerade nicht gelesen. Es könnte jemand dabei sein, der frei hat."] : []), "Eingeteilt wird dadurch niemand. Die Antworten stehen bei den Anforderungen."], schritt: { porte: "bittenStellen", args: { bitten }, text: `Je eine Anfrage an ${bitten.length} Personen stellen` } };
}

// ---- 9. eine entfernte Schicht zurückholen -------------------------------------------------------
const ZURUECK = /\b(?:gelöscht\p{L}*|entfernt\p{L}*|gestrichen\p{L}*|rausgenommen\p{L}*|weggenommen\p{L}*)\b.*\b(?:schicht|einsatz|plan)\b.*\b(?:rückgängig|zurück|wieder|wiederherstell\p{L}*)|^(?:bitte\s+)?(?:hol|stell|bring|setz)\S*\s.*\b(?:schicht|einsatz)\b.*\b(?:wieder\s+(?:her|rein|zurück)|zurück)\b/iu;
const istZurueck = (s, welt) => !FRAGT.test(s) && !/\bunterkunft|\bfahr|\baufgabe|\burlaub|\brechnung/iu.test(s) && ZURUECK.test(s) && leute(s, welt).personen.length === 1;
async function zurueckLesen(o) {
  const weeks = wochen(o); if (!weeks) return { halt: NICHT }; const p = leute(o.satz, o.welt).personen[0], T = tage(o.satz, o.jetzt), heute = berlinTag(o.jetzt), zeilen = [["Person", p.name]]; const lies = o.lesen && o.lesen.entfernt ? o.lesen.entfernt : async () => (await import("../../../lib/verlauf.js")).verlaufListeGezielt({ aktionen: ["schicht_entfernt", "aus_schicht_entfernt", "schicht_zugewiesen"] }); let v; try { v = await lies(); } catch { v = null; } if (!Array.isArray(v) || (v.unvollstaendig && !v.length)) return halt("Der Verlauf ist gerade nicht gelesen. Es wird nichts geändert", zeilen);
  const gemeint = new Set(T ? T.iso.flatMap((i) => [i, berlinTagPlus(i, -7)]) : []), l = v.map((e) => { const d = (e && e.details) || {}, w = weeks.find((x) => x && x.tag === txt(d.woche || (e && e.ref && e.ref.weekTag) || (typeof (e || {}).ref === "string" ? e.ref : ""))); return { e, d, iso: w && Number.isInteger(Number(d.tag)) ? wocheTag(w, Number(d.tag)) : null, wann: Date.parse((e && (e.ts || e.am || e.zeit)) || 0) || 0 }; })
    .filter((x) => x.iso && /entfernt$/u.test(txt(x.e.aktion)) && (txt(x.d.maId) ? txt(x.d.maId) === p.maId : klein(x.e.vorher) === klein(p.name)) && (!gemeint.size || gemeint.has(x.iso))).sort((a, b) => b.wann - a.wann); const x = l[0];
  if (!x) { const stehen = [...gemeint].sort().filter((i) => { const t = wochenTag(weeks, i); return t && t.week.blocks.some((b) => ((b && b.pers) || []).some((q) => { const z = (q.perDay || [])[t.d] || {}; return klein(z.gemeldet) === klein(p.name) || klein(z.abgerechnet) === klein(p.name); })); }); return frage(`Für ${p.name}${T && T.iso.length ? ` ${stehen.length ? "am" : "an diesem Tag"} ${stehen.length ? und(stehen.map(lang)) : ""}`.trimEnd() : ""} ist im Verlauf keine gelöschte Schicht eingetragen`, [stehen.length ? `${p.name} steht dort noch im Plan` : "Es gibt nichts zurückzuholen"]); }
  const b = Number.isInteger(Number(x.d.block)) ? Number(x.d.block) : null, t = wochenTag(weeks, x.iso), ort = txt(x.d.baustelle) || (b != null && t.week.blocks[b] ? txt((t.week.blocks[b].titles || [])[t.d]) : ""), darf = await richter(o, [x.iso]); if (!darf) return { halt: UNTERLAGEN }; const args = { was: "ordre", art: ART.EINPLANEN, person: p.name, iso: [x.iso], ort, ...(b != null && t.week.blocks[b] && klein((t.week.blocks[b].titles || [])[t.d]) === klein(ort) ? { bi: b } : {}), funktion: txt(x.d.funktion) || null, funktionen: ((kontextAm(o, x.iso) || {}).maFunktionen || {})[p.maId] || [] };
  const r = ordreVorbereiten({ weeks, args, stammdaten: o.welt.data.stammdaten, darf }); if (!r.ok) return halt(/[.!?]$/u.test(r.refus.text) ? r.refus.text : `Nicht möglich, wegen: ${r.refus.text}`, [...zeilen, ["Tag", kurzT(x.iso)], ["Baustelle", ort]]);
  return { zeilen: [...zeilen, ["Tag", kurzT(x.iso)], ["Baustelle", ort], ["Schicht", [r.info[0].uhr, r.info[0].funktion].filter(Boolean).join(", ")]], offen: [...(x.iso < heute ? ["Der Tag ist schon vorbei. Der Eintrag zählt danach wieder für Stunden und Lohn."] : []), ...(r.info[0].dazu ? ["Der alte Platz ist inzwischen besetzt: es kommt ein Posten dazu."] : [])], schritte: [plan({ ...args, stand: r.stand }, `${p.name} am ${anzeigeTag(x.iso)} wieder nach ${ort} einplanen`)] };
}

// ---- 10. die Laufzeit einer Baustelle -------------------------------------------------------------
const LAUFZEIT = /^(?!.*\bprojekt)(?:bitte\s+)?(?:verlänger|verkürz)\S*\s.*\bbis\b/iu;   // « das Projekt X » hat seine eigene Tür (pj_feld)
 export const LAUFZEIT_TUER = "baustelleLaufzeit";
const istLaufzeit = (s, welt) => LAUFZEIT.test(s) && !leute(s, welt).personen.length && !uhr(s).bis && !/\b(?:unterkunft|vertrag|miete|haus|pension|krank\p{L}*|aufgabe|frist)\b/iu.test(s) && orte(s, welt).length === 1;
async function laufzeitLesen(o) {
  const [ort] = orte(o.satz, o.welt), T = tage(o.satz, o.jetzt), bis = T && T.iso.length ? T.iso.at(-1) : null, zeilen = [["Baustelle", ort]]; if (!bis) return BRAUCHT_TAG(`Verlängere die Baustelle ${ort} bis 22.01.`); const alle = await o.lesen.pjProjekte(); if (!alle) return halt("Die Projekte sind nicht gelesen. Es wird nichts geändert", zeilen);
  const { projektFinden, projektName } = await import("./projektHilfe.js"), f = projektFinden(o.satz, alle); if (!f.projekt) return halt(f.mehrere && f.mehrere.length > 1 ? `Zu ${ort} gibt es mehrere Projekte. Nenn bitte den Namen des Projekts` : `Zu ${ort} gibt es kein Projekt. Das Ende einer Baustelle steht im Projekt`, zeilen); const p = f.projekt, alt = txt((p.zeitraum || {}).bis).slice(0, 10); if (alt === bis) return frage(`${projektName(p)} endet schon am ${anzeigeTag(bis)}`, ["Es ändert sich nichts"]);
  if (alt && bis < alt && /^(?:bitte\s+)?verlänger/iu.test(o.satz)) return frage(`${projektName(p)} läuft schon bis ${anzeigeTag(alt)}. Mit dem ${anzeigeTag(bis)} wäre die Baustelle früher zu Ende`, ["Soll sie wirklich früher enden?"], [{ text: `Ja, bis ${anzeigeTag(bis)} verkürzen`, frage: `Verkürze die Baustelle ${ort} bis ${anzeigeTag(bis)}` }]);
  return { zeilen: [...zeilen, ["Projekt", projektName(p)], ["Ende", `${alt ? anzeigeTag(alt) : "offen"} wird ${anzeigeTag(bis)}`]], offen: ["Im Wochenplan kommen dadurch keine Schichten dazu."], schritt: { porte: LAUFZEIT_TUER, args: { id: p.id, bis, vorher: alt, ruf: rufNeu() }, text: `Das Ende von ${projektName(p)} auf ${anzeigeTag(bis)} setzen` } };
}
const projekte = async () => (await import("../../projekte/repository.js")).projekteRepository;
async function endeSetzen(id, von, zu, wer) { const r = await projekte(); let grund = null; await r.aendern(id, (p) => { if (txt((p.zeitraum || {}).bis).slice(0, 10) !== von) { grund = "x"; return {}; } return { zeitraum: { ...(p.zeitraum || {}), bis: zu || null } }; }, wer); return grund ? absage("geaendert", "Das Ende wurde inzwischen geändert. Es wird nichts überschrieben.") : { ok: true }; }
export const poTueren = () => ({ [LAUFZEIT_TUER]: ({ id, bis, vorher, von } = {}) => endeSetzen(id, vorher, bis, von), baustelleLaufzeitZurueck: ({ id, bis, vorher, von } = {}) => endeSetzen(id, bis, vorher, von) });

const PL = { auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"] }, G = (id, titel, passt, lesen, mehr = {}) => Object.freeze({ id, titel, ...PL, re: /./u, passt: (s, welt) => { try { return passt(glatt(s), welt); } catch { return false; } }, lesen: (o) => lesen({ ...o, satz: glatt(o.satz) }), ...mehr });
export const PO_GESTEN = Object.freeze([
  G("po_ersatz", "Ersatz einplanen", istErsatz, ersatzLesenKarte), G("po_zurueck", "Entfernte Schicht zurückholen", istZurueck, zurueckLesen), G("po_funktion", "Funktion ändern", istFunktion, funktionLesen), G("po_frei", "Aus dem Plan nehmen", istFrei, freiLesen), G("po_ein", "Im Plan einplanen", istEin, einLesen),
  G("po_storno", "Schicht absagen", istStorno, stornoLesen), G("po_zeit", "Uhrzeit der Schicht ändern", istZeit, zeitLesen), G("po_posten", "Posten im Plan anlegen", istPosten, postenLesen), G("po_runde", "Alle fragen, die frei sind", istRunde, rundeLesen, { auftrag: "verfuegbarkeit-fragen" }), G("po_laufzeit", "Baustelle verlängern", istLaufzeit, laufzeitLesen, { auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["projekte"] }),
]);
/** Ist der Satz einer dieser Aufträge ? Dann liest ihn kein anderer Teil von Wily davor. */
export const planOrdre = (s, welt) => PO_GESTEN.some((g) => g.passt(s, welt));
/** In der App des Mitarbeiters : jemand anderem frei geben ist ein Auftrag für das Büro. */
export const freiFuerAndere = (s) => { const q = glatt(s); return FREI.test(q) && nurPlan(q) && !/\b(?:mich|mir|ich|uns|wir)\b/iu.test(q); };

// ---- andere Worte für Sätze, die der Planungsassistent schon kann -----------------------------------
const LUECKE = /^(?:bitte\s+)?(?:(?:mach|stopf|schließ|füll|besetz)\S*\s+(?:mir\s+|ma\s+|mal\s+)*(?:die\s+|alle\s+)?(?:lücken?|löcher|loch|offenen?\s+(?:plätze|stellen|schichten)|freien?\s+(?:plätze|stellen|schichten))\b(.*?)(?:\s+(?:zu|auf|voll|dicht))?)$/iu;
const GENAUSO = /^(?:bitte\s+)?(?:mach|plan)\S*\s+(.+?)\s+(?:genauso|genau\s+so|so|wie)\s+(?:wie\s+)?(?:am\s+)?(.+)$/iu;
/** → der Satz, den der Plan liest, oder null. */
export function planKurz(q, { welt, jetzt = new Date() } = {}) {
  const s = punktWeg(glatt(q)); if (FRAGT.test(s)) return null; const l = LUECKE.exec(s); if (l) return `Fülle die offenen Posten${txt(l[1]) ? ` ${txt(l[1])}` : ""}`;
  const g = GENAUSO.exec(s); if (!g) return null; if (/\bnächste\s+woche\b/iu.test(g[1]) && /\bdiese\b/iu.test(g[2])) { const w = (wochen({ welt }) || []).find((x) => { const m = wocheTag(x, 0), h = berlinTag(jetzt); return m && h >= m && h <= berlinTagPlus(m, 6); }); return w ? `Kopiere die Woche ${kwVon(w)} auf die nächste` : null; }
  const O = orte(s, welt), a = tage(g[2], jetzt), b = tage(g[1], jetzt); return O.length === 1 && a && b && a.iso.length === 1 && b.iso.length === 1 ? `Kopiere ${O[0]} von ${lang(a.iso[0]).replace(", ", ", den ")} auf ${lang(b.iso[0]).replace(", ", ", den ")}` : null;
}
/** Für die Knöpfe des Zwillings (lib/zwilling/loesen/u-plan-tueren.js) : dieselben Prüfungen wie bei Wily. */
export { arbzeit as arbeitszeit, ersatzLesenKarte as ersatzKarte };
