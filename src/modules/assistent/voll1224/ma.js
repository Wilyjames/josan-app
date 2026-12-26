// ============================================================
//  JOSAN HANDELN 12 (24.12.2026, ordre du Chef : chaque ordre se fait après le « Ja ») — LES ORDRES DU MITARBEITER, dans son app.
//  Clé `josan:zwilling_eins_1223` (jugée par handelnBuero.js#bueroBefehl, seul appelant).
//
//  Schicht bestätigen, Ist-Zeiten, Tankbeleg, Urlaub, Krankmeldung, Material nicht erhalten, Abweichung. Toujours pour SOI : la personne de la
//  session, jamais un nom dit dans la phrase. `lesen` prépare la carte et n'écrit rien ; les portes sont celles de l'écran (maTueren.js).
//  Dans `args`, jamais `von` : le « Ja » y écrit le nom de la personne (auftragLauf.js) ; le début s'appelle `ab`.
//  `welt.ma` : ce que l'app du Mitarbeiter a déjà lu (App.jsx, montage de Josan). Sans lui : « nicht gelesen », rien ne part.
// ============================================================
import { euro } from "../../../lib/format.js"; import { weekEinsaetze } from "../../../lib/woche.js"; import { netMinutes } from "../../../lib/lohn.js";
import { dayDate, isoDay, anzeigeTag, berlinTag, monthKey, berlinTagPlus } from "../../../lib/dates.js";
import { gleicherName, fmtH } from "../../../lib/format.js";
import { txt, klein, rufNeu, periodeLesen, tagLesen, TAGWORT, EIN_TAG } from "../handelnBueroHilfe.js"; import { ABT_GESTE } from "./maAbteilung1225.js"; import { MA2_GESTEN, MA2_LESEN } from "./ma2.js"; import { MA3_GESTEN } from "./ma3.js"; import { MA4_GESTEN, MA4_LESEN } from "./ma4.js"; import { MA5_GESTEN, MA5_LESEN } from "./ma5.js"; import { MA6_VORNE, MA6_HINTEN, MA6_LESEN, KOLLEGE_GESTE, anKollege, vergangenerTag, krankSeit, krankBis } from "./ma6.js"; import { kurzdeutsch, tageGerade, gesprochenGerade, laengerMinuten, alsMeldung, maAussage, maUnbekannt } from "./ma7.js"; import { anUnbekannt } from "./ma8.js"; import { MA9_GESTEN, MA9_LESEN } from "./ma9.js"; import { vorrangSetzen } from "./vorrang.js"; import { uhrWorte, nahAmPlan } from "../../../lib/assistent/uhrWorte1224.js"; import { unfallErzaehlt } from "./unfallErzaehlt1226.js";

export const MA_TUER = Object.freeze({ JA: "maSchichtBestaetigen", IST: "maIstZeit", BELEG: "maTankbeleg", ANTRAG: "maAntragSenden", MATERIAL: "maMaterialFehlt", ABWEICHUNG: "maAbweichung" });
const NUR_LESEN = "Du siehst hier die App einer anderen Person. Wily schreibt in dieser Ansicht nichts.";
const PLAN_FEHLT = "Dein Plan lädt gerade nicht. Es wird nichts gesendet.";

const geplant = (e) => !/storniert|ausfall/iu.test(txt(e && e.status));
/** Mes Schichten dans les semaines lues : { e, week, tag (ISO) }, par jour et heure. `null` : plan pas lu. */
export function meine(M) {
  if (!M || !Array.isArray(M.weeks)) return null; const id = txt(M.maId), name = txt(M.name); if (!id && !name) return null;
  return M.weeks.flatMap((w) => (w && w.monday ? weekEinsaetze(w).filter((e) => (id && txt(e.maId) ? txt(e.maId) === id : gleicherName(e.name, name)) && geplant(e)).map((e) => ({ e, week: w, tag: isoDay(dayDate(w.monday, e.tag)) })) : []))
    .filter((x) => x.tag).sort((a, b) => a.tag.localeCompare(b.tag) || txt(a.e.von).localeCompare(txt(b.e.von)));
}
const nenn = (x) => [anzeigeTag(x.tag), txt(x.e.von) && txt(x.e.bis) ? `${x.e.von}–${x.e.bis}` : txt(x.e.uhrzeit), txt(x.e.baustelle)].filter(Boolean).join(" · ");
const teilen = (satz) => { const i = satz.search(/:\s/u); return i > 0 ? { kopf: satz.slice(0, i), text: txt(satz.slice(i + 1)) } : { kopf: satz, text: "" }; };
const nachTag = (l, wann) => (wann ? l.filter((x) => x.tag >= wann.von && x.tag <= wann.bis) : l);
/** « gestern » et « vorgestern » : les lecteurs du bureau ne connaissent que l'avenir. */
function wannLesen(satz, jetzt) {
  const zurueck = /\bvorgestern\b/iu.test(satz) ? 2 : /\bgestern\b/iu.test(satz) ? 1 : 0; if (zurueck) { const t = berlinTag(new Date(jetzt.getTime() - zurueck * 864e5)); return { von: t, bis: t }; }
  return periodeLesen(satz, jetzt);
}

// ---- 1. confirmer sa Schicht, ou la semaine ----------------------------------------------
async function jaLesen(o) {
  const M = o.welt && o.welt.ma, alle = meine(M); if (!alle) return { halt: PLAN_FEHLT };
  const { selbstAntwortErlaubt } = await import("../../bestaetigung/logic.js"); const wann = wannLesen(o.satz, o.jetzt), ganz = /\b(?:woche|wochenplan|alle|schichten|plan)\b/iu.test(o.satz);
  const kommend = nachTag(alle.filter((x) => selbstAntwortErlaubt(x.e, x.week.monday, o.jetzt) && !(M.fehlt && M.fehlt(dayDate(x.week.monday, x.e.tag)))), wann);
  if (!kommend.length) return { halt: wann ? "An diesem Tag hast du keine Schicht, die du bestätigen kannst." : "Du hast keine kommende Schicht, die du bestätigen kannst." };
  const frei = kommend.filter((x) => !M.frei || M.frei(x.week)); if (!frei.length) return { halt: "Der Plan für diese Tage ist noch nicht an dich gesendet. Sobald er da ist, kannst du bestätigen.", zeilen: kommend.slice(0, 5).map((x) => ["Schicht", nenn(x)]) };
  const stand = await o.lesen.maBestaetigung([...new Map(frei.map((x) => [x.week.tag, x.week])).values()]); if (!stand) return { halt: "Deine Bestätigungen laden gerade nicht. Es wird nichts gesendet." };
  const status = (x) => (stand.get(x.week.tag) && stand.get(x.week.tag).get(x.e.id) || { st: "offen" }).st; const offen = frei.filter((x) => status(x) !== "bestaetigt" && status(x) !== "abgelehnt");
  if (!offen.length) return { halt: frei.some((x) => status(x) === "abgelehnt") ? "Diese Schicht hast du abgesagt. Sprich bitte mit der Einsatzleitung." : "Alles ist schon bestätigt.", fertig: !frei.some((x) => status(x) === "abgelehnt"), zeilen: frei.slice(0, 5).map((x) => ["Schicht", nenn(x)]) };
  const nimm = ganz ? (wann ? offen : offen.filter((x) => x.week.tag === offen[0].week.tag)) : wann ? offen : [offen[0]]; const rest = offen.length - nimm.length;
  return { zeilen: nimm.map((x) => ["Schicht", nenn(x)]), offen: rest > 0 ? [`Danach ${rest === 1 ? "wartet noch 1 Schicht" : `warten noch ${rest} Schichten`} auf deine Antwort.`] : [],
    schritte: nimm.map((x) => ({ porte: MA_TUER.JA, args: { weekTag: x.week.tag, sid: x.e.id }, text: `Bestätigen: ${nenn(x)}` })) };
}

// ---- 2. ses heures réelles -----------------------------------------------------------------
const HM = "(\\d{1,2})(?:[:.]([0-5]\\d))?";
const ZEITEN = new RegExp(`(?:von\\s+)?\\b${HM}\\s*(?:uhr\\s*)?(?:bis|-|–)\\s*${HM}(?:\\s*uhr)?`, "iu");
const hm = (h, m) => (Number(h) <= 24 ? `${String(Number(h)).padStart(2, "0")}:${m || "00"}` : null);
/** « am 23. » sans mois : le dernier 23 déjà passé, jamais aujourd'hui à sa place (MA-3 25.12). */
const tagOhneMonat = (s, jetzt) => s.replace(/\b(am|vom)\s+([0-3]?\d)\.(?!\s*\d{1,2}\.)(?!\d)(?!\s*(?:jan|feb|mär|apr|mai|jun|jul|aug|sep|okt|nov|dez))/iu, (g, wort, n) => { const h = berlinTag(jetzt), t = String(Number(n)).padStart(2, "0"); for (let i = 0; i < 62; i += 1) { const x = berlinTagPlus(h, -i); if (x.slice(8) === t) return `${wort} ${t}.${x.slice(5, 7)}.${x.slice(0, 4)}`; } return g; });
async function istLesen(roh) { const o = { ...roh, satz: tagOhneMonat(uhrWorte(roh.satz), roh.jetzt) };
  const M = o.welt && o.welt.ma, alle = meine(M); if (!alle) return { halt: PLAN_FEHLT }; const heute = berlinTag(o.jetzt), ohne = o.satz.replace(ZEITEN, " "), datum = /\b\d{1,2}\.\d{1,2}\.(?:\d{4})?/u.exec(ohne), alt0 = datum ? vergangenerTag(datum[0], o.jetzt) : null, datiert = alt0 && alt0 >= berlinTagPlus(heute, -120) ? alt0 : null, vorbei = datiert || (/\b(?:mon|diens|donners|frei|sams|sonn)tag|\bmittwoch/iu.test(ohne) ? vergangenerTag(ohne, o.jetzt) : null), kommt = vorbei ? wannLesen(ohne, o.jetzt) : null, zurueck = vorbei && (alle.some((x) => x.tag === vorbei) || !(kommt && alle.some((x) => x.tag >= kommt.von && x.tag <= kommt.bis))) ? vorbei : null, wann = zurueck ? { von: zurueck, bis: zurueck } : wannLesen(ohne, o.jetzt) || { von: heute, bis: heute };
  const l = nachTag(alle, wann); const bsp = "Zum Beispiel: Melde meine Ist-Zeiten für heute: 7:00 bis 15:30"; const nennt = klein(o.satz); const passend = l.length > 1 ? l.filter((x) => nennt.includes(klein(x.e.baustelle))) : l; const x = passend.length === 1 ? passend[0] : null;
  if (!x) return l.length ? { halt: "An diesem Tag hast du mehrere Schichten. Nenn bitte die Baustelle dazu.", zeilen: l.map((y) => ["Schicht", nenn(y)]) } : { halt: `Für ${anzeigeTag(wann.von)} steht keine Schicht von dir im Plan. Einen Tag ohne Schicht meldest du unter Stunden nach.` };
  if (x.tag > heute) return { halt: "Diese Schicht liegt noch vor dir. Deine Arbeitszeit (Ist-Zeit) meldest du danach.", zeilen: [["Schicht", nenn(x)]] };
  const z = ZEITEN.exec(o.satz.replace(new RegExp(`\\b\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?`, "gu"), " ")); const nurBis = z ? null : /\bbis\s+(\d{1,2})(?:[:.]([0-5]\d))?(?![\d.])/iu.exec(o.satz), nurAb = z || nurBis ? null : /\b(?:ab|von|erst\s+um)\s+(\d{1,2})(?:[:.]([0-5]\d))?(?![\d.])/iu.exec(o.satz), mehr = z || nurBis || nurAb ? null : laengerMinuten(o.satz);   /* MA-3 : la fin seule, le début seul, « eine Stunde länger » : le reste vient du plan, et la carte le montre */
  const spaeter = (h, n) => { const m = /^(\d{1,2}):(\d{2})/u.exec(txt(h)); if (!m) return null; const t = (Number(m[1]) * 60 + Number(m[2]) + n) % 1440; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
  const wiePlan = /\bwie\s+(?:im\s+)?(?:plan|geplant)\b/iu.test(o.satz); const nachts = !!z && Number(z[1]) >= 18 && Number(z[3]) < 12, nah = nachts ? (t) => t : nahAmPlan;   /* MA-1 24.12 : « 22 bis 6 » ist die Nacht, nicht 22:00 bis 18:00 */ const von = wiePlan ? txt(x.e.von) : z ? nah(hm(z[1], z[2]), x.e.von, z[1]) : nurAb ? nahAmPlan(hm(nurAb[1], nurAb[2]), x.e.von, nurAb[1]) : nurBis || mehr ? txt(x.e.von) || null : null, bis = wiePlan ? txt(x.e.bis) : z ? nah(hm(z[3], z[4]), x.e.bis, z[3]) : nurBis ? nahAmPlan(hm(nurBis[1], nurBis[2]), x.e.bis, nurBis[1]) : nurAb ? txt(x.e.bis) || null : mehr ? spaeter(x.e.bis, mehr) : null;
  { const soll = (/,\s+in\s+(\p{Lu}[^,:]{3,})$/u.exec(txt(o.satz).replace(/[.!\s]+$/u, "")) || [])[1], plan = txt(x.e.baustelle), erst = (n) => klein(n).split(/\s+/u)[0];
    if (soll && von && bis && !klein(plan).includes(erst(soll)) && !klein(soll).includes(erst(plan))) return { halt: `Du sagst ${soll}, im Plan steht an diesem Tag ${plan}. Wo hast du gearbeitet?`, zeilen: [["Schicht", nenn(x)], ["Deine Zeit", `${von} bis ${bis}`], ["Du sagst", soll]],
      wahl: [{ text: `In ${soll}`, frage: `⇢g:ma_tag_fehlt Am ${anzeigeTag(x.tag)} habe ich von ${von} bis ${bis} in ${soll} gearbeitet, im Plan steht ${plan}` }, { text: `In ${plan}, wie im Plan`, frage: `Melde meine Ist-Zeiten am ${anzeigeTag(x.tag)}: ${von} bis ${bis}` }] }; }   // Z0 26.12 : die Stunden gingen still auf die andere Baustelle ; wer woanders war, meldet den Tag dort nach, die Einsatzleitung prüft ihn
  const zeilen = [["Schicht", nenn(x)], ["Deine Zeit", von && bis ? `${von} bis ${bis}` : "fehlt"]]; const da = M.ist[x.e.id] || null; if (!von || !bis) return { halt: `Von wann bis wann hast du gearbeitet? ${bsp}`, zeilen: [...zeilen, ...(da && da.von && da.bis ? [["Bisher gemeldet", `${da.von} bis ${da.bis}`]] : [])] };
  const [{ istRueckfrage }, zu] = await Promise.all([o.lesen.maIstRegel(), o.lesen.maMonatZu(monthKey(dayDate(x.week.monday, x.e.tag)))]); if (zu === null) return { halt: "Ich sehe gerade nicht, ob dieser Monat schon abgeschlossen ist. Es wird nichts gesendet.", zeilen };
  if (zu) return { halt: "Dieser Monat ist abgeschlossen. Eine Korrektur fragst du auf der Schichtkarte bei der Lohnabteilung an.", zeilen };
  if (!M.ist || typeof M.ist !== "object") return { halt: "Deine gemeldeten Arbeitszeiten (Ist-Zeiten) laden gerade nicht. Es wird nichts gesendet.", zeilen };
  const alt = M.ist[x.e.id] || null; if (alt && alt.von === von && alt.bis === bis) return { halt: "Diese Zeit ist schon gemeldet.", fertig: true, zeilen }; const frage = istRueckfrage({ von: x.e.von, bis: x.e.bis }, von, bis);
  const netto = netMinutes(von, bis, dayDate(x.week.monday, x.e.tag));
  return { zeilen: [...zeilen, ["Stunden ohne Pause", `${fmtH(netto)} Stunden`], ...(/\bmit (\d+) Minuten Pause\b/iu.test(o.satz) ? [["Pause", "zieht die App selbst ab"]] : []), ...(alt && alt.von ? [["Bisher gemeldet", `${alt.von} bis ${alt.bis}`]] : [])], offen: frage ? [frage] : [], schritt: { porte: MA_TUER.IST, args: { weekTag: x.week.tag, sid: x.e.id, ab: von, bis, alt }, text: "Deine Ist-Zeit melden; die Einsatzleitung prüft sie" } };
}

// ---- 3. congé et maladie ---------------------------------------------------------------------
const zeitraum = (v) => (v.von === v.bis ? anzeigeTag(v.von) : `${anzeigeTag(v.von)} bis ${anzeigeTag(v.bis)}`);
const BIS = new RegExp(`\\bbis\\s+(?:zum\\s+|einschließlich\\s+|einschl\\S*\\s+|inkl\\S*\\s+|und\\s+mit\\s+)?(${TAGWORT})`, "iu");
const antragLesen = (typ) => async (o) => {
  const M = o.welt && o.welt.ma; if (!M || !Array.isArray(M.antraege)) return { halt: "Deine Anträge laden gerade nicht. Es wird nichts gesendet." }; const { kopf, text } = teilen(o.satz.replace(/\b(bis\s+(?:zum\s+)?)(?:ende\s+(?:der|dieser)\s+woche|wochenende)(?![\p{L}])/iu, "$1Sonntag")); const heute = berlinTag(o.jetzt);
  let v = wannLesen(kopf, o.jetzt) || wannLesen(text, o.jetzt); const bis = BIS.exec(kopf) || BIS.exec(text); const seit = typ === "krank" ? krankSeit(kopf, o.jetzt) || krankSeit(text, o.jetzt) : null; if (typ === "krank" && !v) v = { von: heute, bis: heute }; if (typ === "krank" && v.bis < heute && /\bseit\b/iu.test(kopf)) v = { von: v.von, bis: heute }; if (typ === "urlaub" && bis && v && v.von === v.bis) { const b = tagLesen(bis[1], o.jetzt), e = EIN_TAG.exec(kopf.replace(bis[0], " ")), a = e ? tagLesen(e[1], o.jetzt) : null; if (b && !a) return { halt: `Ab welchem Tag? Zum Beispiel: Beantrage Urlaub vom ${anzeigeTag(berlinTagPlus(heute, 1))} bis ${anzeigeTag(b)}`, zeilen: [["Antrag", "Urlaub"], ["Zeitraum", `bis ${anzeigeTag(b)}, der Anfang fehlt`]] }; if (b && b >= a) v = { von: a, bis: b }; }   // A5 25.12 : « Urlaub bis Freitag » war ein einziger Tag
  if (typ === "krank" && bis && v.von === v.bis) { const b = tagLesen(bis[1], o.jetzt); const erster = EIN_TAG.exec(kopf.replace(bis[0], " ")); if (b) v = { von: erster ? v.von : heute, bis: b }; } if (seit) { const b = bis ? krankBis(bis[1], seit, o.jetzt) : null; v = { von: seit, bis: b && b >= seit ? b : heute }; }
  if (typ === "urlaub" && v && v.von === heute && v.bis === heute && !/\bheute\b|\d/iu.test(kopf) && /(?:tag|mittwoch|samstag|sonnabend)(?![\p{L}])/iu.test(kopf)) { const n = berlinTagPlus(heute, 7); v = { von: n, bis: n }; }   // « Freitag brauch ich frei », gesagt an einem Freitag : der nächste ; sonst sagt man « heute »
  if (!v && typ === "urlaub") { const d = /(?:^|\s)(\d{1,2})\.(\d{1,2})\.?\s*(?:bis|-|–)\s*(?:zum\s+)?(\d{1,2})\.(\d{1,2})\.?(?!\d)/iu.exec(` ${kopf} ${text}`), j = heute.slice(0, 4), iso = (t, m) => `${j}-${m.padStart(2, "0")}-${t.padStart(2, "0")}`; if (d && iso(d[1], d[2]) <= iso(d[3], d[4]) && iso(d[3], d[4]) >= heute) v = { von: iso(d[1], d[2]), bis: iso(d[3], d[4]) }; }   // MA-3 25.12 (Z0) : ein Urlaub, der schon begonnen hat ; die Karte fragt, ob das stimmt
  if (!v) return { halt: "Von wann bis wann? Zum Beispiel: Beantrage Urlaub vom 04.01.2027 bis 08.01.2027", zeilen: [["Antrag", "Urlaub"], ["Zeitraum", "fehlt"]] };
  const grund = text && !EIN_TAG.test(text) ? text : ""; const zeilen = [["Antrag", typ === "krank" ? "Krankmeldung" : "Urlaub"], ["Zeitraum", zeitraum(v)], ...(grund ? [["Dazu", grund]] : [])];
  const L = await o.lesen.maAbwesenheit(); const falsch = L.abwesenheitDatumFehler({ typ, von: v.von, bis: v.bis }); if (falsch || v.bis < v.von) return { halt: "Diese Tage versteht Wily nicht. Bitte nenn beide Tage mit Datum.", zeilen };
  const da = L.abwesenheitUeberschneidung(M.antraege, { typ, name: M.name, von: v.von, bis: v.bis }); if (da) return { halt: "In diesem Zeitraum liegt schon ein Antrag von dir.", zeilen: [...zeilen, ["Schon da", zeitraum({ von: da.von, bis: da.bis || da.von })]] };
  const plan = meine(M), betroffen = plan ? plan.filter((x) => x.tag >= v.von && x.tag <= v.bis) : null;
  return { zeilen: [...zeilen, ["Deine Schichten in dieser Zeit", betroffen ? (betroffen.length ? betroffen.slice(0, 4).map(nenn).join(" / ") : "keine geplant") : "nicht gelesen"]], offen: typ === "krank" ? ["Die Krankmeldung vom Arzt reichst du unter Anträge nach."] : v.von < heute ? ["Der erste Urlaubstag ist schon vorbei. Stimmt das so?"] : [],
    schritt: { porte: MA_TUER.ANTRAG, args: { typ, ab: v.von, bis: v.bis, text: grund, ruf: rufNeu() }, text: typ === "krank" ? "Die Krankmeldung senden; die Einsatzleitung bekommt sofort Bescheid" : "Den Urlaubsantrag senden; Verwaltung, Lohn und Leitung bekommen Bescheid" } };
};

// ---- 4. matériel pas reçu ----------------------------------------------------------------------
async function materialLesen(o) {
  const M = o.welt && o.welt.ma, alle = meine(M); if (!alle) return { halt: PLAN_FEHLT }; if (!M.material || typeof M.material !== "object") return { halt: "Das Material deiner Schichten lädt gerade nicht. Es wird nichts gesendet." };
  const { text } = teilen(o.satz); const wann = wannLesen(o.satz, o.jetzt), heute = berlinTag(o.jetzt); const s = klein(o.satz); const kand = nachTag(alle, wann).filter((x) => wann || x.tag >= heute); const ort = kand.filter((x) => s.includes(klein(x.e.baustelle))); const x = (ort.length ? ort : kand)[0];
  if (!x) return { halt: "Wily findet keine Schicht von dir zu diesem Tag." }; const posten = M.material[`${x.week.tag}|${x.e.block}`] || []; const zeilen = [["Schicht", nenn(x)], ["Geplantes Material", posten.length ? posten.map((p) => `${p.menge || ""} ${p.name}`.trim()).join(", ") : "keins eingetragen"]];
  const treffer = posten.filter((p) => txt(p.name).length > 2 && s.includes(klein(p.name))); const p = treffer.length === 1 ? treffer[0] : posten.length === 1 && !text ? posten[0] : null; const name = p ? txt(p.name) : treffer.length ? "" : text.replace(EIN_TAG, "").replace(/[.\s]+$/u, "");
  if (!name) return { halt: "Welches Material fehlt? Zum Beispiel: Melde Material als nicht erhalten: Signalhorn", zeilen };
  return { zeilen: [...zeilen, ["Nicht erhalten", name]], schritt: { porte: MA_TUER.MATERIAL, args: { sid: x.e.sid || null, weekTag: x.week.tag, block: x.e.block, tag: x.e.tag, datum: x.tag, beginn: txt(x.e.von) || null, baustelle: x.e.baustelle, artikel: name, artikelId: p ? p.artikelId || null : null, menge: p ? p.menge || null : null }, text: "Der Materialwirtschaft melden, dass es fehlt" } };
}

// ---- 5. un écart sur le chantier -------------------------------------------------------------------
async function abweichungLesen(o) {
  const M = o.welt && o.welt.ma, alle = meine(M); const { kopf, text } = teilen(o.satz); const wann = wannLesen(kopf, o.jetzt), heute = berlinTag(o.jetzt), tag = wann ? wann.von : heute; const s = klein(kopf);
  const orte = [...new Set((alle || []).map((x) => txt(x.e.baustelle)).filter(Boolean))]; const ort = orte.find((x) => s.includes(klein(x))) || orte.find((x) => { const w = klein(x).split(/[\s/-]+/u)[0]; return w.length > 3 && s.includes(w); }) || (() => { const l = [...new Set((alle || []).filter((x) => x.tag === tag).map((x) => txt(x.e.baustelle)))]; return l.length === 1 ? l[0] : ""; })(); const gesagt = /\b(?:in|auf|bei|an)\s+(?:der\s+)?(?:baustelle\s+)?(\p{Lu}[\p{L}-]{2,})/u.exec(kopf), fremd = !!gesagt && !/^(?:Baustelle|Meiner|Gleis|Heute|Gestern)$/u.test(gesagt[1]) && !orte.some((x) => klein(x).includes(klein(gesagt[1])));
  const titel = (/^.*?[.!?](?=\s)/u.exec(text) || [text])[0].slice(0, 120); const zeilen = [["Was", text || "fehlt"], ["Baustelle", ort || "fehlt"], ["Tag", anzeigeTag(tag)]]; const bsp = `Zum Beispiel: Melde eine Abweichung${ort ? "" : " in Hanau"}: Die Absperrung fehlt`;
  if (tag > heute) return { halt: "Du meldest hier nur etwas für heute oder einen Tag davor.", zeilen }; if (!text) return { halt: `Was ist passiert? ${bsp}`, zeilen }; if (!ort || fremd) return { halt: fremd ? `${gesagt[1]} steht nicht in deinem Plan. Auf welcher Baustelle ist es? Oder sag: Schreib der Disposition, und dann, was los ist.` : `Auf welcher Baustelle? ${bsp}`, zeilen: fremd ? [zeilen[0], ["Baustelle", "fehlt"], zeilen[2]] : zeilen };
  return { zeilen, ...(/\b(?:foto|bild)\b/iu.test(o.satz) ? { offen: ["Das Foto schickst du danach im Chat der Schicht."] } : {}), schritt: { porte: MA_TUER.ABWEICHUNG, args: { titel: titel.replace(/[.\s]+$/u, ""), beschreibung: text === titel ? "" : text, ort, tag }, text: "Die Abweichung melden; die Qualitätsstelle sieht sie" } };
}

// ---- 6. le ticket de carburant ------------------------------------------------------------------------
async function belegLesen(o) {
  const M = o.welt && o.welt.ma; const id = txt(M && M.maId); if (!id) return { halt: "Dein Profil lädt gerade nicht. Es wird nichts gesendet." }; const l = await o.lesen.maTankoffen(id); if (!Array.isArray(l)) return { halt: "Deine Tankanfragen laden gerade nicht. Es wird nichts gesendet." };
  if (!l.length) return { halt: "Bei dir ist kein Tankbeleg offen. Hast du ohne Anfrage getankt, geht das im Bereich Tank, mit Foto vom Beleg." }; const inEuro = /(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro|eur)(?![a-zäöü])/iu.exec(o.satz); const betrag = inEuro ? Number(inEuro[1].replace(",", ".")) : null; const { vergangenerTag } = await import("./ma6.js"), vorbei = vergangenerTag(o.satz, o.jetzt), wann = vorbei ? { von: vorbei, bis: vorbei } : null, s = klein(o.satz);   // S5 25.12 : der Tag auf einem Beleg liegt nie in der Zukunft
 
  const passt = l.filter((a) => (!wann || (txt(a.datum) >= wann.von && txt(a.datum) <= wann.bis))); const nach = passt.filter((a) => a.ort && s.includes(klein(a.ort))); const a = (nach.length ? nach : passt).length === 1 ? (nach.length ? nach : passt)[0] : null; const sag = (x) => [x.datum ? anzeigeTag(x.datum) : "", x.ort].filter(Boolean).join(", ") || "ohne Tag";
  if (!a) return { halt: "Zu welcher Fahrt gehört der Beleg? Nenn bitte den Tag oder die Baustelle.", zeilen: [["Offene Belege", l.slice(0, 5).map(sag).join(" · ")]] }; const zeilen = [["Fahrt", sag(a)], ["Betrag", betrag != null ? euro(betrag) : "fehlt"]];
  if (betrag == null || !(betrag > 0)) return { halt: "Wie viel steht auf dem Beleg? Zum Beispiel: Lade meinen Tankbeleg hoch: 62,40 €", zeilen };
  return { zeilen, offen: ["Nach dem Ja wählst du das Foto oder die PDF aus. Ein gesendeter Beleg lässt sich nicht zurückholen."], schritt: { porte: MA_TUER.BELEG, args: { transaktionId: a.transaktionId, betrag, baustellen: a.baustellen || [] }, text: "Das Foto auswählen und den Tankbeleg senden" } };
}

/** « Schicht ist ok, ich komme » : la réponse de tous les jours à une Schicht ; la carte et son « Ja » suivent. Un « nicht », un retard ou une question : une autre phrase. */
const KOMME = /^(?:(?:ja|jo|jup|ok|okay|klar|gut|alles\s+klar|passt)[\s,.!]+)*(?:(?:die|meine|der)\s+)?(?:schicht|plan)\b[^.?]*?\b(?:ist\s+)?(?:ok|okay|gut|klar|passt|in\s+ordnung|bestätigt|angenommen)(?![\p{L}])|^(?:(?:ja|ok|okay|klar|gut)[\s,.!]+)*ich\s+(?:komme|bin\s+da|bin\s+dabei|arbeite|nehme|mache)\b(?:\s+(?:heute|morgen|übermorgen|(?:am\s+)?(?:mon|diens|donners|frei|sams|sonn)tag|(?:am\s+)?mittwoch|zur|in\s+die|die|meine[rn]?|schicht|arbeit|auch|gerne?|pünktlich))+[\s.!]*$/iu;
const KOMME_NICHT = /\?|\b(?:nicht|kein\S*|nie|aber|später|spät\S*|krank|tausch\S*|wann|wo|wer|ob|falsch|nur|statt|absag\S*|arzt)\b/iu;
const V = "^(?:bitte\\s+|kannst\\s+du\\s+|(?:josan|w[iy]l+(?:[iy]e?|ey)),?\\s+)*";
const JA_WORT = new RegExp(`${V}(?:bestätig|bestaetig)\\S*\\b.*\\b(?:schicht(?:en)?|woche(?:nplan)?|plan)\\b|^ich\\s+(?:bestätige|bestaetige)\\b.*\\b(?:schicht(?:en)?|woche(?:nplan)?|plan)\\b`, "iu");
/** « Ich habe heute von sieben bis halb vier gearbeitet » : ses heures réelles, sans le mot « Ist-Zeit ». */
const GEARBEITET = { test: (s) => /^(?:(?:josan|w[iy]l+(?:[iy]e?|ey))[,:]?\s+)?(?:(?:ich|heute|gestern|vorgestern)\b.*\bhab\S*\b|hab\S*\b).*\b(?:gearbeitet|geschafft|gemacht)\b/iu.test(txt(s)) && !/\?|\b(?:nicht|wie\s*viel\S*|wir)\b/iu.test(s) && ZEITEN.test(uhrWorte(s)) };
/** Dans l'ordre : la première qui reconnaît la phrase. */
export const MA_GESTEN = Object.freeze([
  ABT_GESTE, ...MA6_VORNE, ...MA9_GESTEN, ...MA4_GESTEN, ...MA5_GESTEN, ...MA3_GESTEN, { id: "ma_ist", titel: "Ist-Zeiten melden", auftrag: "ist-melden", re: GEARBEITET, lesen: istLesen },
  { id: "ma_krank", titel: "Krank melden", auftrag: "krank", re: new RegExp(`${V}(?:meld\\S*\\s+(?:mich|dass\\s+ich)\\b.*\\bkrank|sag\\S*\\b.*\\bdass\\s+ich\\b.*\\bkrank\\b|ich\\s+(?:bin|bleibe)\\b.*\\bkrank\\b|(?:(?:über)?morgen\\s+|heute\\s+)?(?:ich\\s+(?:kann|komme?)|(?:kann|komme?)\\s+ich)\\b.*\\bnicht\\b.*(?:\\bbin\\s+(?:leider\\s+|sehr\\s+|heute\\s+)?krank\\b|\\bich\\s+krank\\s+bin\\b)|.*\\bkrankmeldung\\b.*(?:senden|schicken|einreichen))`, "iu"), lesen: antragLesen("krank") },
  ...MA2_GESTEN,
  { id: "ma_urlaub", titel: "Urlaub beantragen", auftrag: "urlaub-beantragen", re: new RegExp(`${V}(?:beantrag\\S*\\b.*\\burlaub\\b|(?:ich\\s+(?:möchte|will|brauche|hätte)\\b.*\\burlaub\\b)|urlaub\\b.*\\bbeantragen\\b)`, "iu"), lesen: antragLesen("urlaub") },
  { id: "ma_material", titel: "Material nicht erhalten", auftrag: "material-fehlt", re: new RegExp(`${V}meld\\S*\\b.*\\b(?:nicht\\s+(?:erhalten|bekommen|da|gekommen)|fehlt|fehlendes\\s+material)\\b`, "iu"), passt: (s) => !/\babweichung\b/iu.test(s), lesen: materialLesen },
  { id: "ma_abweichung", titel: "Abweichung melden", auftrag: "abweichung-melden", re: new RegExp(`${V}meld\\S*\\b.*\\babweichung\\b`, "iu"), lesen: abweichungLesen },
  { id: "ma_ist", titel: "Ist-Zeiten melden", auftrag: "ist-melden", re: new RegExp(`${V}(?:meld|trag|erfass|schreib)\\S*\\b.*\\b(?:ist-?\\s?zeit(?:en)?|arbeitszeit(?:en)?|stunden|zeiten)\\b`, "iu"), passt: (s) => !/^(?:schreib|sag|schick)\S*\s+(?:an\s+)?(?:mein\S*|unser\S*|dem)\s+(?:team|leuten|kolonne|truppe)\s*:|\bfür\s+(?:alle|jeden|uns|das\s+(?:ganze\s+)?team|die\s+(?:leute|kolonne|mannschaft|anderen))\b/iu.test(s), lesen: istLesen },
  { id: "ma_beleg", titel: "Tankbeleg senden", auftrag: "tankbeleg-hochladen", re: new RegExp(`${V}(?:(?:lad|schick|send|reich)\\S*\\b.*\\b(?:tank)?(?:beleg|quittung)\\b|ich\\s+(?:will|möchte|muss)\\b.*\\btank(?:beleg|quittung)\\b.*(?:laden|schicken|senden|reichen|abgeben))`, "iu"), lesen: belegLesen },
  { id: "ma_ja", titel: "Schicht bestätigen", auftrag: "schicht-bestaetigen", re: { test: (s) => JA_WORT.test(s) || (KOMME.test(txt(s)) && !KOMME_NICHT.test(s)) }, lesen: jaLesen },
  ...MA6_HINTEN,
]);
/** La phrase telle que les gestes la lisent : jours en chiffres, allemand court complété (ma7.js). */
const BUCH_TEXT = /^(?:schreib\s+ins\s+)?bautagebuch\s*:\s*\S/iu;   // MA-3 25.12 (Z0) : was ins Bautagebuch soll, wurde wegen « gitter » eine Problemmeldung
const lesbar = (satz) => { if (BUCH_TEXT.test(txt(satz))) return txt(satz); const s = tageGerade(gesprochenGerade(satz)); return kurzdeutsch(s) || s; };
/** Un ordre dont les mots ne doivent pas être réécrits avant lecture (unterwegs.js) : les gestes de ma5, ma6 et l'allemand court. */
const EIGEN = new Set([...MA4_GESTEN, ...MA5_GESTEN, ...MA6_VORNE, ...MA6_HINTEN, ...MA9_GESTEN].map((g) => g.id));
/** MA-1 25.12 : « arbeite ich morgen » ohne Fragezeichen (das Mikrofon setzt keins) ist eine Frage, keine Nachricht an die Disposition. */
const FRAGT_ICH = /^(?:arbeite?|muss|soll|darf|schlafe?|fahre?|verdiene?|kriege?|bekomme?) ich\b|^(?:habe?|bin) ich\b.*\b(?:frei|eingeplant|eingeteilt|urlaub|schicht|dienst|dran)\b/iu;
export function maVorrang(satz, M = null) { if (FRAGT_ICH.test(txt(satz))) return false; const g0 = gesprochenGerade(satz), s = tageGerade(g0); if (kurzdeutsch(s)) return true; const g = geste(s, M); return !!g && (g0 !== txt(satz).replace(/\s+/gu, " ") || g === KOLLEGE_GESTE || EIGEN.has(g.id)); }
/** `M` (welt.ma) : seulement pour reconnaître le nom d'un collègue. */
/** « Schreib der Disposition: Wer hat den Schlüssel? » : die Frage steht im Brief, der Satz bleibt ein Auftrag (MA-3, 25.12 : die Knöpfe « Ja, fragen » blieben stumm). */
const BRIEF_FRAGE = /^(?:schreib\s+der\s+disposition|mein\s+anliegen):\s+\S.*\?\s*$/iu;
const geste = (roh, M = null) => gesteVon(BRIEF_FRAGE.test(txt(roh)) ? txt(roh).replace(/[\s?]+$/u, "") : roh, M);
const gesteVon = (satz, M = null) => (M && anKollege(satz, M) ? KOLLEGE_GESTE : MA_GESTEN.find((g) => g.re.test(satz) && (!g.passt || g.passt(satz))) || null);
export const maGeste = (satz, M = null) => geste(lesbar(satz), M);
/** Une phrase courte ou en dialecte → la phrase entière, montrée comme elle a été dite (unterwegs.js) ; sinon null. */
export const maKurz = (satz, M = null) => { const s0 = tageGerade(gesprochenGerade(satz)), s = kurzdeutsch(s0) || (geste(s0, M) ? null : anUnbekannt(s0)); return s && klein(s) !== klein(satz) ? s : null; };
/** « sag dem Ben, er soll das Werkzeug mitbringen » und Ben ist nicht im Team : die Disposition gibt es weiter. */
const SAG_IHM = /^(?:bitte\s+)?(?:sag|sage|schreib|schreibe)\s+(?:bitte\s+)?(?:(?:dem|der)\s+)?(?!mir\b|uns\b|dem\b|der\b|büro\b|chef\b)\p{L}+,?\s+(?:bitte\s+)?(?:er|sie|dass?)\s+\S/iu;
vorrangSetzen(maVorrang, maKurz, (s) => (FRAGT_ICH.test(txt(s)) || unfallErzaehlt(s) ? null : alsMeldung(s) || maUnbekannt(s)), (s) => (FRAGT_ICH.test(txt(s)) || unfallErzaehlt(s) ? null : maAussage(s) || (SAG_IHM.test(txt(s)) ? `Schreib der Disposition: ${txt(s)}` : null)));
/** Le brouillon du Mitarbeiter, ou `null` : une autre phrase. Même forme que ceux du bureau ; toujours « Ja » avant d'écrire. */
export function maBefehl(roh, { welt = null, id = null } = {}, { STUFE, VERLAUF }) {
  const satz = lesbar(roh), g = id ? MA_GESTEN.find((x) => x.id === id) : geste(satz, welt && welt.ma); if (!g) return null; const platz = `${g.titel}: was passiert, steht auf der Karte`;
  return { titel: g.titel, fehlt: [], lesart: { roh }, buero: { id: g.id, satz, unklar: null, fremd: false, zu: welt && welt.ma && welt.ma.nurLesen ? NUR_LESEN : null }, wartetAufJa: true, blockiert: true, entwurf: { art: "buero", zeilen: [] }, pruefungen: [{ art: "buero", stand: "offen", laeuft: true, text: "Wily liest nach …" }],
    auftrag: { id: g.auftrag, titel: g.titel, stufe: STUFE.AUSFUEHREN, schritte: [{ porte: "", args: {}, text: platz }], vorschau: [platz, VERLAUF] } };
}

/** « Lies mir meine Schicht vor » : la prochaine Schicht pas finie, celle d'aujourd'hui comprise. */
export const VORLESEN = /^(?:bitte\s+)?(?:(?:lies|les)\b.*\b(?:schicht|plan)\b.*\bvor|(?:lies|les)\b.*\bvor\b.*\b(?:schicht|plan|arbeite))\b|^kannst\s+du\s+(?:mir\s+)?(?:(?:den|meinen|mein)\s+)?(?:plan|schicht)\s+(?:vor)?(?:sprechen|lesen|sagen)\b/iu;
export function vorleseSatz(M, jetzt = new Date()) {
  const alle = meine(M); if (!alle) return "Dein Plan lädt gerade nicht."; const heute = berlinTag(jetzt); const uhr = jetzt.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
  const x = alle.find((y) => y.tag > heute || (y.tag === heute && (!txt(y.e.bis) || txt(y.e.bis) > uhr || txt(y.e.bis) <= txt(y.e.von)))); if (!x) return "In deinem Plan steht keine kommende Schicht.";
  const wann = x.tag === heute ? "Heute" : anzeigeTag(x.tag); return `${wann}, ${txt(x.e.von) && txt(x.e.bis) ? `${x.e.von} bis ${x.e.bis} Uhr` : txt(x.e.uhrzeit) || "Uhrzeit offen"}, Baustelle ${txt(x.e.baustelle) || "offen"}${txt(x.e.funktion) ? `, als ${txt(x.e.funktion)}` : ""}.`;
}

export const MA_LESEN = Object.freeze({
  ...MA2_LESEN, ...MA4_LESEN, ...MA5_LESEN, ...MA6_LESEN, ...MA9_LESEN,
  /** tag de semaine → Map(id de Schicht → { st }) ; `null` : une lecture est tombée. */
  maBestaetigung: async (wochen) => {
    const [{ bestaetigungRepository }, { wochenStatus }, { antwortenUngelesen }] = await Promise.all([import("../../bestaetigung/repository.js"), import("../../bestaetigung/logic.js"), import("../../../lib/antwortenUngelesen.js")]);
    const aus = new Map(); for (const w of wochen) { const d = await bestaetigungRepository.list(w.tag); if (antwortenUngelesen()) return null; aus.set(w.tag, wochenStatus(w, d.conf, d.conf2)); } return aus;
  },
  maIstRegel: () => import("../../zeitbefund/zeiterfassung.js"),
  maMonatZu: async (monat) => { try { const { abschlussRepository } = await import("../../abschluss/repository.js"); return !!(await abschlussRepository.istGeschlossen(monat)); } catch { return null; } },
  maAbwesenheit: () => import("../../abwesenheit/logic.js"),
  /** Les tickets que la personne doit encore : { transaktionId, datum, ort, baustellen }. */
  maTankoffen: async (maId) => {
    const [{ kraftstoffRepository }, { belegTuerOffen }, { leseFehlerFuer }] = await Promise.all([import("../../kraftstoff/repository.js"), import("../../kraftstoff/belegTuer.js"), import("../../../lib/leseFehler.js")]); const { anfrageZeitpunkt } = await import("../../kraftstoff/logic.js"); const u = await kraftstoffRepository.uebersicht(maId); if (leseFehlerFuer(["state:fuelreq"])) return null;
    return ((u && u.anfragen) || []).filter((a) => belegTuerOffen(a)).map((a) => { const b = (a.baustellen || []).filter((x) => x && x.schichtId), i = a.schichtInfo || {}; return { transaktionId: a.transaktion.id, datum: (() => { const z = anfrageZeitpunkt(a); return z ? berlinTag(new Date(z)) : ""; })(), ort: txt(i.baustelle || (b[0] && b[0].baustelle)), baustellen: b.length ? b : a.schichtId ? [{ schichtId: a.schichtId, baustelle: txt(i.baustelle) || "Schicht" }] : [] }; });
  },
});
