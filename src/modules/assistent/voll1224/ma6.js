// ============================================================
//  MA-3 (24.12.2026) — LE RESTE DE LA JOURNÉE, DIT COMME ON LE DIT : le Krankenschein (« gilt bis 30.12. » : bis, jamais ab), une heure fausse, un jour
//  oublié, un congé repris, une disponibilité, l'auto, la chambre, un accident, ses propres données, un collègue absent, un mot à un collègue.
//  Phrases tirées de l'examen (WILY-EXAMEN-1224.md) : allemand cassé, sans majuscule, sans sujet. Toujours pour SOI ; `lesen` n'écrit rien ;
//  portes : ma6Tueren.js. Ce qui demande la main de la personne (signature, photo du LN) ouvre le bon endroit et le dit.
// ============================================================
import { gleichesSchild, schildIm } from "./schild1226.js"; import { txt, klein, periodeLesen, rufNeu, tagLesen, TAGWORT, EIN_TAG } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag, berlinTagPlus, DAYS, monthKey } from "../../../lib/dates.js"; import { kahl, nenn, grundAus, alsNachricht } from "./ma4.js"; import { uhrWorte } from "../../../lib/assistent/uhrWorte1224.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { schalterAn } from "../../../data/backendFlag.js";

export const MA6_TUER = Object.freeze({ SCHEIN: "maScheinSenden", ZEIT: "maZeitMeldung", ANTRAG_WEG: "maAntragWeg", VERF: "maVerfuegbar", PANNE: "maPanne", AUTO: "maAutoAnfrage", UNTERKUNFT: "maUnterkunftProblem", UNFALL: "maUnfall", DATEN: "maMeineDaten", FEHLT: "maKollegeFehlt", KOLLEGE: "maKollegeSchreiben", TEAM: "maTeamSchreiben", RUHE: "maNichtStoeren", PROBLEM: "maProblem", GELESEN: "maAllesGelesen" });
const PROFIL_FEHLT = { halt: "Dein Profil lädt gerade nicht. Es wird nichts gesendet." }; const PLAN_FEHLT = { halt: "Dein Plan lädt gerade nicht. Es wird nichts gesendet." };
const gross = (s) => { const t = txt(s).replace(/[\s,.!]+$/u, ""); return t ? `${t[0].toUpperCase()}${t.slice(1)}` : ""; };
const TAGE = DAYS.map((d) => d.toLowerCase());
/** Un jour passé : gestern, vorgestern, heute, « am Dienstag » (le dernier), 22.12. ; `null` : pas dit. */
export function vergangenerTag(satz, jetzt) {
  const heute = berlinTag(jetzt); if (/\bvorgestern\b/iu.test(satz)) return berlinTagPlus(heute, -2); if (/\bgestern\b/iu.test(satz)) return berlinTagPlus(heute, -1); if (/\b(?:heute|eben|gerade)\b/iu.test(satz)) return heute;
  const w = TAGE.findIndex((d) => new RegExp(`\\b${d}s?\\b`, "iu").test(satz)); if (w >= 0) { let t = heute; for (let i = 0; i < 7; i += 1) { if ((new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7 === w) return t; t = berlinTagPlus(t, -1); } }
  const m = /\b(\d{1,2})\.(\d{1,2})\.(\d{4})?/u.exec(satz); if (!m) return null; const [, d, mo, j] = m; let t = `${j || heute.slice(0, 4)}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`; if (!j && t > heute) t = `${Number(heute.slice(0, 4)) - 1}${t.slice(4)}`; return Number.isNaN(Date.parse(t)) ? null : t;
}
/** « krank seit dem 4. Januar », « vom 22.12. bis 2.1. », « seit Montag » : le premier jour, passé de 45 jours au plus ; `null` : pas un jour passé. Le lecteur commun ne connaît que l'avenir et prenait l'an prochain. */
export function krankSeit(satz, jetzt) {
  const m = new RegExp(`\\b(seit|ab|vo[nm])\\s+(?:dem\\s+)?(vorgestern|gestern|${TAGWORT})`, "iu").exec(satz); if (!m || (!/^seit$/iu.test(m[1]) && !/^\d|gestern$/iu.test(m[2]))) return null; const heute = berlinTag(jetzt), t = vergangenerTag(m[2], jetzt); return t && t < heute && t >= berlinTagPlus(heute, -45) ? t : null;
}
/** Le dernier jour après ce début : « 2.1. » dit le 6 janvier est celui de cette année, pas de la suivante. */
export function krankBis(wort, seit, jetzt) { const m = /^(\d{1,2})\.(\d{1,2})\.$/u.exec(txt(wort)); if (!m) return tagLesen(wort, jetzt); const f = (j) => `${j}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`, j = Number(seit.slice(0, 4)); return f(j) >= seit ? f(j) : f(j + 1); }
const meinePlan = async (o) => { const M = o.welt && o.welt.ma, { meine } = await import("./ma.js"); return { M, alle: M ? meine(M) : null }; };
const heutige = (alle, o) => { const h = berlinTag(o.jetzt), g = berlinTagPlus(h, -1); return (alle || []).filter((x) => x.tag === h)[0] || (alle || []).filter((x) => x.tag === g && txt(x.e.bis) <= txt(x.e.von))[0] || null; };
const spanne = (a) => (a.bis && a.bis !== a.von ? `${anzeigeTag(a.von)} bis ${anzeigeTag(a.bis)}` : anzeigeTag(a.von));

// ---- 1. le Krankenschein ---------------------------------------------------------------------------
const BIS = new RegExp(`\\bbis\\s+(?:zum\\s+|einschließlich\\s+|incl\\.?\\s+)?(${TAGWORT})`, "iu");
async function scheinLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; if (!Array.isArray(M.antraege)) return { halt: "Deine Anträge laden gerade nicht. Es wird nichts gesendet." }; const [{ maAuOffen }, { gleicherName }, A] = await Promise.all([import("../../abwesenheit/maAu.js"), import("../../../lib/format.js"), o.lesen.maAbwesenheit()]);
  const heute = berlinTag(o.jetzt), b = BIS.exec(o.satz), seit = krankSeit(o.satz, o.jetzt), bis = b ? (seit ? krankBis(b[1], seit, o.jetzt) : tagLesen(b[1], o.jetzt)) : null; const krank = M.antraege.filter((a) => a && a.typ === "krank" && !a.deletedAt && !["abgelehnt", "storniert"].includes(a.status) && gleicherName(a.name, M.name) && (a.bis || a.von) >= berlinTagPlus(heute, -21)).sort((x, y) => txt(y.von).localeCompare(txt(x.von)));
  const offen = krank.find((a) => maAuOffen(a)) || null, letzte = krank[0] || null, ende = letzte ? letzte.bis || letzte.von : ""; if (b && !bis) return { halt: "Bis wann gilt der Schein? Nenn bitte den Tag mit Datum. Zum Beispiel: Mein Krankenschein gilt bis 30.12.", zeilen: [["Krankenschein bis", "fehlt"]] };
  if (bis && bis > berlinTagPlus(heute, 60) && !/\b20\d{2}\b/u.test(o.satz)) return { halt: `Meinst du wirklich bis ${anzeigeTag(bis)}? Dann sag bitte das Jahr dazu.`, zeilen: [["Krankenschein bis", anzeigeTag(bis)]] };
  const foto = "Nach dem Ja wählst du das Foto vom Krankenschein aus.", schritte = [], zeilen = []; const neuVon = letzte && ende >= berlinTagPlus(heute, -1) ? berlinTagPlus(ende, 1) : seit || heute; const laenger = bis && (!letzte || bis > ende) && bis >= heute;
  if (letzte) zeilen.push(["Krankmeldung", spanne(letzte)]); if (laenger) { const f = A.abwesenheitDatumFehler({ typ: "krank", von: neuVon, bis }); if (f || bis < neuVon) return { halt: "Diese Tage versteht Wily nicht. Bitte nenn den letzten Tag mit Datum.", zeilen }; zeilen.push([letzte && ende >= berlinTagPlus(heute, -1) ? "Verlängert" : "Krank", spanne({ von: neuVon, bis })]); }
  if (offen) schritte.push(...(laenger ? [{ porte: "maAntragSenden", args: { typ: "krank", ab: neuVon, bis, text: "", ruf: rufNeu() }, text: `Krank gemeldet bis ${anzeigeTag(bis)}` }] : []), { porte: MA6_TUER.SCHEIN, args: { antragId: offen.id, ruf: rufNeu() }, text: "Das Foto auswählen und den Krankenschein senden" });
  else if (laenger) schritte.push({ porte: MA6_TUER.SCHEIN, args: { antragId: null, ab: neuVon, bis, ruf: rufNeu() }, text: `Krank melden bis ${anzeigeTag(bis)}, mit dem Foto vom Krankenschein` });
  else return letzte ? { halt: `Dein Krankenschein ist schon da. Du bist krank gemeldet: ${spanne(letzte)}.`, fertig: true, zeilen } : { halt: "Bis wann gilt der Schein? Zum Beispiel: Mein Krankenschein gilt bis 30.12.", zeilen: [["Krankenschein bis", "fehlt"]] };
  return { zeilen: [...zeilen, ["Krankenschein", "Foto folgt"]], offen: [foto], schritte };
}
/** « Hast du meinen Krankenschein bekommen? » : la réponse, rien à faire. */
async function scheinDaLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !Array.isArray(M.antraege)) return { halt: "Deine Anträge laden gerade nicht." }; const [{ maAuOffen }, { gleicherName }] = await Promise.all([import("../../abwesenheit/maAu.js"), import("../../../lib/format.js")]); const a = M.antraege.filter((x) => x && x.typ === "krank" && !x.deletedAt && gleicherName(x.name, M.name)).sort((x, y) => txt(y.von).localeCompare(txt(x.von)))[0], jetzt = a && o.lesen && o.lesen.maAntragFrisch ? await o.lesen.maAntragFrisch(a.id) : null;   // gerade gesendet : der Bildschirm kennt das Foto erst nach ein paar Sekunden, der Speicher sofort
  if (!a) return { halt: "Von dir liegt keine Krankmeldung vor. Sag: Ich bin krank", fertig: true }; return maAuOffen(jetzt || a) ? { halt: "Deine Krankmeldung ist da, der Krankenschein fehlt noch. Sag: Hier ist mein Krankenschein", fertig: true, zeilen: [["Krankmeldung", spanne(a)]] } : { halt: "Ja, dein Krankenschein ist angekommen.", fertig: true, zeilen: [["Krankmeldung", spanne(a)]] };
}

// ---- 2. ses heures : un jour oublié, une heure fausse ----------------------------------------------------
const STD = /\b(\d{1,2}(?:[.,]\d{1,2})?|\d{1,2}:[0-5]\d)\s*(?:std\.?|stunden?|h)(?![\p{L}])/iu, VONBIS = /\b(\d{1,2})(?:[:.]([0-5]\d))?\s*(?:uhr\s*)?(?:bis|-|–)\s*(\d{1,2})(?:[:.]([0-5]\d))?(?:\s*uhr)?/iu;
const zeitZu = async (o, tag) => { const zu = await o.lesen.maMonatZu(monthKey(new Date(`${tag}T12:00:00Z`))); return zu === null ? null : !!zu; };
const zeitAn = async () => (await import("../../zeitMeldung/logic.js")).zeitMeldungAn(); const ZEIT_AUS = "Das meldest du bitte bei der Einsatzleitung. Sag zum Beispiel: Schreib der Disposition: Mir fehlt der 22.12.";
async function tagFehltLesen(o) {
  const { M, alle } = await meinePlan(o); if (!alle) return PLAN_FEHLT; if (!(await zeitAn())) return { halt: ZEIT_AUS }; const s = uhrWorte(o.satz), tag = vergangenerTag(s, o.jetzt); const orte = [...new Set((M.weeks || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || [])).map(txt).filter(Boolean))].sort((a, b) => b.length - a.length);
  const kurz = klein(s), ort = orte.find((x) => kurz.includes(klein(x))) || orte.filter((x) => klein(x).split(/[\s/-]+/u)[0].length > 3 && kurz.includes(klein(x).split(/[\s/-]+/u)[0]))[0] || txt((/\bin\s+(?!(?:den|der|dem|meinen?|die|das|Stunden|Ordnung)\b)(\p{Lu}[\p{L}-]{2,}(?:\s+(?!Uhr|Stunden)\p{Lu}[\p{L}-]+)?)/u.exec(s) || [])[1]); const h = STD.exec(s), v = h ? null : VONBIS.exec(s.replace(/\b\d{1,2}\.\d{1,2}\.(?:\d{4})?/gu, " ")); let stunden = h ? h[1].replace(",", ".") : ""; if (v) { let m = (Number(v[3]) * 60 + Number(v[4] || 0)) - (Number(v[1]) * 60 + Number(v[2] || 0)); if (m <= 0) m += 1440; stunden = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; }
  const zeilen = [["Tag", tag ? anzeigeTag(tag) : "fehlt"], ["Baustelle", ort || "fehlt"], ["Stunden", stunden ? `${stunden.replace(".", ",")}` : "fehlt"]]; if (!tag || !ort || !stunden) return { halt: "Sag mir Tag, Baustelle und Stunden. Zum Beispiel: Am Montag habe ich 8 Stunden in Hanau gearbeitet, der Tag fehlt", zeilen };
  const da = alle.find((x) => x.tag === tag); if (da) return { halt: `An diesem Tag steht eine Schicht: ${nenn(da)}. Sag dafür deine Zeit. Zum Beispiel: Ich habe am ${anzeigeTag(tag)} von 7 bis 16 Uhr gearbeitet`, zeilen }; const { nachmeldungFehler } = await import("../../zeitMeldung/logic.js"); const motiv = gross(o.satz), f = { datum: tag, baustelle: ort, stunden, motiv }, falsch = nachmeldungFehler(f, berlinTag(o.jetzt)); if (falsch) return { halt: falsch, zeilen };
  const zu = await zeitZu(o, tag); return { zeilen: [...zeilen, ["Dazu", motiv]], offen: ["Die Einsatzleitung prüft den Tag. Bis dahin zählt er nicht."], schritt: { porte: MA6_TUER.ZEIT, args: { art: "nachmeldung", f, monatZu: !!zu, ruf: rufNeu() }, text: "Den fehlenden Tag nachmelden" } };
}
async function zeitFalschLesen(o) {
  const { alle } = await meinePlan(o); if (!alle) return PLAN_FEHLT; if (!(await zeitAn())) return { halt: ZEIT_AUS }; const tag = vergangenerTag(o.satz, o.jetzt); const bsp = "Zum Beispiel: Meine Stunden vom Dienstag sind falsch, ich war bis 17 Uhr da"; if (!tag) return { halt: `Welcher Tag ist falsch? ${bsp}`, zeilen: [["Tag", "fehlt"]] };
  const x = alle.find((y) => y.tag === tag) || null, grund = grundAus(o.satz); const zeilen = [["Tag", anzeigeTag(tag)], ...(x ? [["Schicht", nenn(x)]] : []), ["Was nicht stimmt", grund || "fehlt"]]; if (!grund || grund.length < 5) return { halt: `Was stimmt nicht? ${bsp}`, zeilen };
  const zu = await zeitZu(o, tag); return { zeilen, offen: ["Die Lohnbuchhaltung prüft es und antwortet dir."], schritt: { porte: MA6_TUER.ZEIT, args: { art: "reklamation", f: { datum: tag, motiv: grund }, bezug: x ? { id: x.e.id, site: x.e.baustelle, net: x.e.net || 0, src: "plan" } : null, monatZu: !!zu, ruf: rufNeu() }, text: "Die falschen Stunden melden" } };
}

// ---- 3. un congé (ou une Krankmeldung) repris -------------------------------------------------------------
async function antragWegLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !Array.isArray(M.antraege)) return { halt: "Deine Anträge laden gerade nicht. Es wird nichts geändert." }; const [A, { gleicherName }] = await Promise.all([o.lesen.maAbwesenheit(), import("../../../lib/format.js")]); const typ = /\bkrank/iu.test(o.satz) ? "krank" : "urlaub", was = typ === "krank" ? "Krankmeldung" : "Urlaubsantrag", wann = periodeLesen(kahl(o.satz), o.jetzt);
  const meine = M.antraege.filter((a) => a && a.typ === typ && !a.deletedAt && gleicherName(a.name, M.name)), offen = meine.filter((a) => A.abwesenheitUnentschieden(a.status) && (!wann || (a.von <= wann.bis && (a.bis || a.von) >= wann.von))).sort((x, y) => txt(x.von).localeCompare(txt(y.von)));
  if (!offen.length) return { halt: meine.some((a) => a.status === "genehmigt" && (a.bis || a.von) >= berlinTag(o.jetzt)) ? `Dein ${typ === "krank" ? "Antrag" : "Urlaub"} ist schon genehmigt. Schreib bitte der Verwaltung, sie nimmt ihn zurück.` : `Von dir wartet ${typ === "krank" ? "keine" : "kein"} ${was}.` };
  if (offen.length > 1) return { halt: "Welchen Antrag meinst du? Nenn bitte den ersten Tag dazu.", zeilen: offen.slice(0, 5).map((a) => [was, spanne(a)]) }; return { zeilen: [[was, spanne(offen[0])], ["Danach", "zurückgezogen"]], offen: ["Zurückgezogen bleibt zurückgezogen. Willst du doch, stellst du einen neuen."], schritt: { porte: MA6_TUER.ANTRAG_WEG, args: { id: offen[0].id }, text: `${was} zurückziehen` } };
}

// ---- 4. disponible, ou pas --------------------------------------------------------------------------------
const JEDEN = /(?:^|\s)(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)s(?!\p{L})/iu, WOCHENTAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"];
/** « Ich bin freitags nicht verfügbar » : die App kennt nur einzelne Tage, also die nächsten vier, jeder genannt. Tage mit einer Schicht bleiben, wie sie sind, und stehen auf der Karte. */
function verfJede(o, M, alle, ja) {
  const n = WOCHENTAGE.indexOf(JEDEN.exec(o.satz)[1].toLowerCase()), tage = []; for (let t = berlinTagPlus(berlinTag(o.jetzt), 1); tage.length < 4; t = berlinTagPlus(t, 1)) if ((new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7 === n) tage.push(t);
  const frei = tage.filter((t) => !alle.some((y) => y.tag === t)), voll = alle.filter((y) => tage.includes(y.tag)); if (!frei.length) return { halt: "An diesen Tagen hast du schon Schichten.", zeilen: voll.map((y) => ["Schicht", nenn(y)]) };
  return { zeilen: [["Tage", frei.map((t) => anzeigeTag(t)).join(", ")], ["Deine Antwort", ja ? "Ich kann arbeiten" : "Ich kann nicht"], ...voll.map((y) => ["Bleibt", nenn(y)])], offen: ["Das gilt für die nächsten vier Wochen. Danach sagst du es mir wieder.", ...(voll.length && !ja ? ["Eine Schicht sagst du einzeln ab."] : [])], schritt: { porte: MA6_TUER.VERF, args: { tage: frei, wert: ja ? "plus" : "nein" }, text: ja ? "Als verfügbar eintragen" : "Als nicht verfügbar eintragen" } };
}
const verfLesen = (ja) => async (o) => {
  const { M, alle } = await meinePlan(o); if (!alle || !txt(M.maId)) return PLAN_FEHLT; if (JEDEN.test(kahl(o.satz))) return verfJede(o, M, alle, ja); const wann = periodeLesen(kahl(o.satz), o.jetzt); if (!wann) return { halt: "An welchem Tag? Zum Beispiel: Ich kann am Samstag arbeiten" }; const tage = []; for (let t = wann.von; t <= wann.bis && tage.length < 7; t = berlinTagPlus(t, 1)) tage.push(t);
  const x = alle.find((y) => tage.includes(y.tag)); if (x) return ja ? { halt: "An diesem Tag hast du schon eine Schicht. Sag dafür: Ich bestätige meine Schicht", zeilen: [["Schicht", nenn(x)]] } : { halt: "An diesem Tag hast du eine Schicht. Sag dafür: Ich kann nicht kommen, und den Grund dazu.", zeilen: [["Schicht", nenn(x)]] };
  return { zeilen: [["Tag", spanne({ von: tage[0], bis: tage[tage.length - 1] })], ["Deine Antwort", ja ? "Ich kann arbeiten" : "Ich kann nicht"]], offen: ["Die Einsatzleitung sieht das beim Planen."], schritt: { porte: MA6_TUER.VERF, args: { tage, wert: ja ? "plus" : "nein" }, text: ja ? "Als verfügbar eintragen" : "Als nicht verfügbar eintragen" } };
};

// ---- 5. la voiture, la chambre ------------------------------------------------------------------------------
async function panneLesen(oben) {
  const o = { ...oben, satz: txt(oben.satz).replace(/^(?:mein\s+anliegen|problem\s+auf\s+der\s+baustelle):\s+(?=\S)/iu, "") };   // der Vorsatz gehört nicht in die Meldung
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const l = await o.lesen.maFahrzeuge({ id: M.maId, name: M.name }); if (!Array.isArray(l)) return alsNachricht(o, "Deine Fahrzeuge sind"); const s = klein(o.satz), art = /\bunfall\b/u.test(s) ? "unfall" : /\b(?:panne|springt\s+nicht|bleibt?\s+stehen|liegen\s*geblieben|motor|batterie|lampe|warnlampe|leuchtet)\b/u.test(s) ? "panne" : "schaden";
  const text = gross(kahl(o.satz)); if (!l.length) { const r = await (await import("./ma2.js")).nachrichtLesen(o); return { ...r, offen: ["Auf deinem Namen steht kein Fahrzeug. Darum geht es als Nachricht an die Disposition.", ...(r.offen || [])] }; } const schild = schildIm(o.satz), n = schild ? l.filter((f) => gleichesSchild(f.kennzeichen, schild)) : l.filter((f) => [f.kennzeichen, f.name, txt(f.name).replace(/\s*\([^)]*\)\s*$/u, "")].some((x) => txt(x).length > 2 && s.includes(klein(x)))), anderes = n.length ? null : schild ? [schild, schild] : /\b((?:kleinwagen|kastenwagen|kombi|transporter|sprinter|bus|lkw)\s+(?:nr\.?\s*)?(?:\d{1,3}|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn))(?![\p{L}\d])/iu.exec(o.satz);
  if (anderes) { const r = await (await import("./ma2.js")).nachrichtLesen(o); return { ...r, offen: [`„${gross(anderes[1])}“ steht nicht auf deinem Namen. Darum geht es als Nachricht an die Disposition.`, ...(r.offen || [])] }; }   // MA-3 25.12 : der Schaden am Kleinwagen 8 stand auf dem eigenen Kastenwagen
  const z = n.length ? n : l; if (z.length > 1) return { halt: "Welches Fahrzeug ist es? Nenn bitte den Namen oder das Kennzeichen.", zeilen: [["Deine Fahrzeuge", z.map((f) => f.name || f.kennzeichen).join(", ")]] };
  const nur = /^(?:ich\s+hab\S*\s+)?(?:eine?n?\s+)?(?:panne|schaden|unfall)(?:\s+(?:mit\s+dem\s+(?:auto|bus|wagen)|am\s+(?:auto|bus|wagen)))?$/iu.test(kahl(o.satz)); const zeilen = [["Fahrzeug", [z[0].name, z[0].kennzeichen].filter(Boolean).join(" · ")], ["Art", { panne: "Panne", schaden: "Schaden", unfall: "Unfall" }[art]], ["Beschreibung", nur ? "fehlt" : text]]; if (nur) return { halt: "Was ist passiert? Zum Beispiel: Panne am Auto: der Motor springt nicht an", zeilen };
  return { zeilen, offen: art === "unfall" ? ["Bei Verletzten zuerst 112 anrufen."] : [], schritt: { porte: MA6_TUER.PANNE, args: { fahrzeugId: z[0].id, art, text, ruf: rufNeu() }, text: "Dem Fuhrpark melden" } };
}
async function autoLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const grund = gross(kahl(o.satz)); return { zeilen: [["Anfrage", "Fahrzeug"], ["Grund", grund]], offen: ["Der Fuhrpark meldet sich bei dir."], schritt: { porte: MA6_TUER.AUTO, args: { grund, ruf: rufNeu() }, text: "Das Fahrzeug anfragen" } };
}
async function unterkunftLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const h = await o.lesen.maHaus({ id: M.maId, name: M.name, heute: berlinTag(o.jetzt) });  const text = gross(kahl(o.satz).replace(/^in\s+der\s+unterkunft\s+gibt\s+es\s+ein\s+problem:\s+(?=\S)/iu, "")); return { zeilen: [["Unterkunft", h ? h.name : h === null ? "wird beim Senden gelesen" : "keine eingetragen"], ["Problem", text]], schritt: { porte: MA6_TUER.UNTERKUNFT, args: { unterkunftId: h ? h.id : null, ...(h === null ? { suchen: true } : {}), text }, text: "Das Problem der Unterkunft melden" } };
}

// ---- 6. un accident --------------------------------------------------------------------------------------------
const KOERPER = /\b((?:link|recht)\S*\s+)?(finger|daumen|hand|arm|ellenbogen|schulter|kopf|auge|augen|nase|ohr|hals|rücken|bein|knie|fuß|fuss|zeh|zehen|knöchel|hüfte|rippe|rippen|gesicht|bauch|brust)(?![\p{L}])/iu;
/** Clé de l'écran « Arbeitsunfall » (arbeitsunfall/logic.js) ; éteinte, l'écran montre « Problem » : Wily aussi. */
const ARBEITSUNFALL = "ma:arbeitsunfall";
async function unfallLesen(o) {
  if (!schalterAn(ARBEITSUNFALL)) return problemLesen({ ...o, satz: `Problem: ${txt(o.satz)}` }); const { M, alle } = await meinePlan(o); if (!alle || !txt(M.maId)) return PLAN_FEHLT; const s = o.satz, x = heutige(alle, o), k = KOERPER.exec(s), text = gross(kahl(s)); const eh = /\berste\s*-?\s*hilfe\b/iu.test(s) ? !/\b(?:keine|ohne)\s+erste\b|\berste\s*-?\s*hilfe\s*:?\s*nein\b/iu.test(s) : /\bpflaster\b|\bverband\b|\bverbunden\b/iu.test(s) ? true : null, au = /\bnicht\s+schlimm\b|\bkann\s+(?:weiter\s*)?arbeiten\b|\barbeite\s+weiter\b|\barbeitsfähig\b/iu.test(s) ? false : /\bkann\s+nicht\s+(?:mehr\s+)?(?:weiter\s*)?arbeiten\b|\barbeitsunfähig\b|\bkrankenhaus\b/iu.test(s) ? true : null;
  /* sans heure dite : « gerade eben », l'heure se pose au « Ja » (une heure lue deux fois changerait la carte et arrêterait le « Ja ») */ const jn = (v) => (v === null ? "fehlt" : v ? "Ja" : "Nein"), am = (() => { const t = vergangenerTag(s, o.jetzt) || berlinTag(o.jetzt), u = /\b(?:um|gegen)\s+(\d{1,2})(?:[:.]([0-5]\d))?/iu.exec(s); return t === berlinTag(o.jetzt) && !u ? null : new Date(Date.parse(`${t}T${(u ? u[1] : "12").padStart(2, "0")}:${(u && u[2]) || "00"}:00+01:00`)).toISOString(); })(); const nur = kahl(s).split(/\s+/u).length < 6 && !k;
  const zeilen = [["Wann", !am ? `${anzeigeTag(berlinTag(o.jetzt))}, gerade eben` : new Date(am).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })], ["Baustelle", x ? txt(x.e.baustelle) : "fehlt"], ["Was ist passiert", nur ? "fehlt" : text], ["Körperteil", k ? gross(k[0]) : "fehlt"], ["Erste Hilfe", jn(eh)], ["Arbeitsunfähig", jn(au)]];
  const fehlt = [!x && "die Baustelle", nur && "was passiert ist", !k && "das Körperteil", eh === null && "ob es Erste Hilfe gab", au === null && "ob du weiterarbeiten kannst"].filter(Boolean); if (!x) return { halt: "Heute steht keine Schicht von dir im Plan. Bitte melde den Unfall unter Team, Einreichen, Arbeitsunfall. Schwer verletzt: zuerst 112 anrufen.", zeilen };
  if (fehlt.length) return { halt: `Schwer verletzt: zuerst 112 anrufen. Es fehlt noch: ${fehlt.join(", ")}. Zum Beispiel: Unfall: in den linken Finger geschnitten, Erste Hilfe ja, ich kann weiterarbeiten`, zeilen };
  return { zeilen, offen: ["Verwaltung und Einsatzleitung bekommen die Meldung. Sie kommt ins Verbandbuch, die Liste aller Verletzungen."], schritt: { porte: MA6_TUER.UNFALL, args: { am, baustelle: txt(x.e.baustelle), hergang: text, koerperteil: gross(k[0]), ersteHilfe: eh, arbeitsunfaehig: au, ruf: rufNeu() }, text: "Den Arbeitsunfall melden" } };
}

// ---- 7. ses données ------------------------------------------------------------------------------------------------
async function datenLesen(o) {
  const M = o.welt && o.welt.ma, me = M && (M.stamm || []).find((m) => m && txt(m.id) === txt(M.maId)); if (!me) return PROFIL_FEHLT; const s = kahl(o.satz), { normTel, formatTel } = await import("../../../lib/format.js"); const notfall = /\bnotfall/iu.test(s), nr = /(\+?\d[\d\s/()-]{5,}\d)/u.exec(s);
  if (/\b(?:adresse|umgezogen|wohne|straße|strasse|startpunkt)\b/iu.test(s) && !notfall) {
    const { adresseGenau } = await import("../../kraftstoff/logic.js"), a = txt((/(?:adresse(?:\s+ist|\s+lautet)?|wohne\s+(?:jetzt\s+)?(?:in\s+(?:der\s+)?)?|startpunkt(?:\s+ist)?)[\s:,]*(.+)$/iu.exec(s) || [])[1]).replace(/^(?:jetzt|nun|neu|ist)\s+/iu, ""); const zeilen = [["Startadresse bisher", txt(me.start) || "leer"], ["Startadresse neu", a || "fehlt"]];
    if (!a || !adresseGenau(a)) return { halt: "Ich brauche Straße, Nummer, Postleitzahl und Ort. Zum Beispiel: Meine neue Adresse ist Musterstraße 5, 12345 Musterstadt", zeilen }; if (a === txt(me.start)) return { halt: "Das steht schon so in deinen Daten.", fertig: true, zeilen }; return { zeilen, offen: ["Diese Adresse gilt für deine Fahrten und dein Tankgeld. Für den Vertrag schreib bitte auch der Verwaltung."], schritt: { porte: MA6_TUER.DATEN, args: { neu: { start: a }, alt: { start: txt(me.start) } }, text: "Deine Startadresse ändern" } };
  }
  const tel = nr ? normTel(nr[1]) : "", feld = notfall ? "notfallTel" : "tel"; const name = notfall ? txt((/\bnotfall\S*(?:\s+ist)?[\s:,]+(?:mein\S*\s+)?([\p{L}][\p{L}\s.-]+?)(?=[,\s]+(?:nummer|tel\S*|\+?\d))/iu.exec(s) || [])[1]) : ""; const zeilen = [...(notfall ? [["Notfallkontakt", name || txt(me.notfallName) || "ohne Namen"]] : []), ["Bisher", txt(me[feld]) ? formatTel(me[feld]) : "leer"], ["Neu", tel ? formatTel(tel) : "fehlt"]];
  if (!tel || tel.length < 6 || tel.length > 15) return { halt: notfall ? "Welche Nummer? Zum Beispiel: Mein Notfallkontakt ist Eva Probe, 0151 0000000" : "Welche Nummer? Zum Beispiel: Meine neue Telefonnummer ist 0151 0000000", zeilen }; const neu = { [feld]: tel, ...(name ? { notfallName: name } : {}) }; if (Object.entries(neu).every(([k, v]) => txt(me[k]) === v)) return { halt: "Das steht schon so in deinen Daten.", fertig: true, zeilen };
  return { zeilen, schritt: { porte: MA6_TUER.DATEN, args: { neu, alt: Object.fromEntries(Object.keys(neu).map((k) => [k, txt(me[k])])) }, text: notfall ? "Deinen Notfallkontakt ändern" : "Deine Telefonnummer ändern" } };
}

// ---- 8. le team ----------------------------------------------------------------------------------------------------------
const kollegen = (M) => (Array.isArray(M && M.stamm) ? M.stamm : []).filter((m) => m && txt(m.name) && txt(m.id) !== txt(M.maId));
async function fehltLesen(o) {
  const { alsSakra } = await import("./ma3.js"); const r = await alsSakra(o); if (r.halt) return r; const P = personenImSatz(o.satz, r.team.map((k) => ({ id: k.id, name: k.name }))), k = P.personen.length === 1 ? r.team.find((y) => klein(y.name) === klein(P.personen[0].name)) : null; if (!k) return { halt: "Wer fehlt? Nenn bitte den Namen so, wie er im Plan steht.", zeilen: [r.zeile, ["Dein Team", r.team.map((y) => txt(y.name)).join(", ") || "niemand"]] };
  return { zeilen: [r.zeile, ["Nicht da", txt(k.name)]], offen: ["Die Einsatzleitung sieht es sofort. Kommt die Person doch, änderst du es auf der Schichtkarte."], schritt: { porte: MA6_TUER.FEHLT, args: { weekTag: r.x.week.tag, sid: r.x.e.id, kid: k.id }, text: "Als abwesend melden" } };
}
const NACHRICHT = /^(?:(?:frag|antwort|sag|schreib|schick|richte?|gib|teil)\S*)\s+(?:(?:bitte|mal|dem|der|den|an|kollegen?|kollegin)\s+)*/iu;
/** « … er soll warten » : on écrit à cette personne, jamais d'elle à la troisième personne. */
const bitteForm = (t) => t.replace(/^(?:dass\s+)?(?:er|sie)\s+soll\s+(?:bitte\s+)?/iu, "Bitte ").replace(/[\s,.]+(?:und\s+)?(?:er|sie)\s+soll\s+(?:bitte\s+)?(?=\S)/iu, ". Bitte ");
/** Le nom dit et le reste de la phrase : « sag linus ich komme 10 minuten später ». */
export function anKollege(satz, M) { const s = kahl(satz); if (!NACHRICHT.test(s)) return null; const rest = s.replace(NACHRICHT, ""), erstes = klein(rest.split(/[\s:,]+/u)[0]), da = kollegen(M); if (!da.some((m) => klein(m.name).split(/\s+/u).includes(erstes))) return null; const P = personenImSatz(rest.split(/\s+/u).slice(0, /^\S+(?:\s+\S+)?\s+und\s/iu.test(rest) ? 5 : 3).join(" ").replace(/[:,]/gu, " "), da); if (P.mehrdeutig.length) return { mehr: P.mehrdeutig[0] }; const p = P.personen[0]; if (!p) return null; const w = new Set(P.personen.flatMap((x) => klein(x.name).split(/\s+/u)).concat(P.personen.length > 1 ? ["und"] : [])); const teile = rest.split(/\s+/u); while (teile.length && w.has(klein(teile[0]).replace(/[:,]/gu, ""))) teile.shift(); return { p, alle: P.personen, frage: /^frag/iu.test(s), text: gross(bitteForm(teile.join(" ").replace(/^(?:eine\s+nachricht|bescheid)?[\s,:]*(?:dass\s+)?/iu, ""))) }; }
async function kollegeLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const a = anKollege(o.satz, M); if (!a || a.mehr) return { halt: a ? `Mehrere Personen heißen ${a.mehr}. Bitte Vor- und Nachnamen nennen.` : "Wem soll ich schreiben? Nenn bitte den Namen." }; const zeilen = [["An", a.alle.map((x) => x.name).join(", ")], ["Text", a.text || "fehlt"]]; if (a.frage) return { halt: `Sag mir die Frage so, wie ${a.p.name} sie lesen soll. Zum Beispiel: Schreib ${a.p.name}: Wann fährst du los?`, zeilen: zeilen.slice(0, 1) }; if (!a.text) return { halt: `Was soll ich schreiben? Zum Beispiel: Schreib ${a.p.name}: Ich komme 10 Minuten später`, zeilen };
  const { gemeinsameBaustelle } = await import("./kollegeFaden1225.js"), fremd = Array.isArray(M.weeks) ? a.alle.filter((x) => !gemeinsameBaustelle({ weeks: M.weeks }, M.name, x.name)).map((x) => x.name) : [];
  if (fremd.length) return { halt: `${fremd.join(" und ")} ${fremd.length > 1 ? "stehen" : "steht"} mit dir auf keiner Baustelle, dort gibt es keinen gemeinsamen Chat. Das Büro kann es weitergeben. Zum Beispiel: Schreib der Disposition: Bitte an ${fremd.join(" und ")} weitergeben: ${a.text}`, zeilen };
  const { ohneKontoLesen } = await import("./kontoDa1225.js"), ohne = (await (o.lesen && o.lesen.konto ? o.lesen.konto : ohneKontoLesen)(a.alle.map((x) => x.maId))) || [], stumm = a.alle.filter((x) => ohne.includes(txt(x.maId))).map((x) => x.name);
  if (stumm.length) return { halt: `${stumm.join(" und ")} ${stumm.length > 1 ? "haben" : "hat"} kein aktives Konto in der App und ${stumm.length > 1 ? "lesen" : "liest"} den Chat nicht. Bitte ruf an, oder das Büro gibt es weiter. Zum Beispiel: Schreib der Disposition: Bitte an ${stumm.join(" und ")} weitergeben: ${a.text}`, zeilen };
  return { zeilen, offen: [a.alle.length > 1 ? "Jede Person bekommt es in eurem privaten Chat." : "Die Nachricht kommt in euren privaten Chat."], schritte: a.alle.map((x) => ({ porte: MA6_TUER.KOLLEGE, args: { maId: x.maId, name: x.name, text: a.text, ruf: rufNeu() }, text: `An ${x.name} senden` })) };
}
const AN_TEAM = /^(?:sag|schreib|schick|gib|teil)\S*\s+(?:(?:bitte|mal|an|in\s+den)\s+)*(?:(?:mein\S*|unser\S*|das|dem|der|die|den|alle[nm]?|meinen)\s+)*(?:team|kolonne|kollegen|mannschaft|leuten?|gruppe|teamchat|chat\s+der\s+schicht|allen)\b[\s,:]*(?:bescheid\b[\s,:]*)?(?:dass\s+)?/iu;
async function teamLesen(o) {
  const { M, alle } = await meinePlan(o); if (!alle || !txt(M.maId)) return PLAN_FEHLT; const text = gross(kahl(o.satz).replace(AN_TEAM, "")), h = berlinTag(o.jetzt), x = heutige(alle, o) || alle.find((y) => y.tag > h); if (!x) return { halt: "In deinem Plan steht keine Schicht, deren Team ich schreiben kann." }; const { teamFaden } = await import("./kollegeFaden1225.js"), faden = teamFaden({ weeks: M.weeks }, M.name, x.week.tag, x.e.block), mit = faden ? faden.teamOhneMich : null, zeilen = [["An", `Team der Schicht ${nenn(x)}${mit && mit.length ? `: ${mit.map((m) => m.name).join(", ")}` : ""}`], ["Text", text || "fehlt"]]; if (text.split(/\s+/u).filter(Boolean).length < 2) return { halt: "Was soll ich dem Team schreiben? Zum Beispiel: Schreib meinem Team: Treffpunkt ist am Tor", zeilen };
  if (mit && !mit.length) return { halt: `Auf dieser Baustelle steht niemand außer dir im Plan. Es wird nichts gesendet. Zum Beispiel: Schreib der Disposition: ${text}`, zeilen };
  const idVon = (n) => txt((kollegen(M).find((m) => klein(m.name) === klein(n)) || {}).id), { ohneKontoLesen } = await import("./kontoDa1225.js"), ohne = (mit && await (o.lesen && o.lesen.konto ? o.lesen.konto : ohneKontoLesen)(mit.map((m) => idVon(m.name)))) || [], stumm = (mit || []).filter((m) => ohne.includes(idVon(m.name))).map((m) => m.name);
  if (stumm.length && stumm.length === mit.length) return { halt: `Niemand aus deinem Team hat ein aktives Konto in der App. Es wird nichts gesendet. Bitte sag es ${stumm.join(", ")} selbst.`, zeilen };
  return { zeilen, offen: ["Die Nachricht kommt in den Chat eurer Baustelle.", ...(stumm.length ? [`Ohne aktives Konto in der App, liest den Chat nicht: ${stumm.join(", ")}`] : [])], schritt: { porte: MA6_TUER.TEAM, args: { weekTag: x.week.tag, sid: x.e.id, text, ruf: rufNeu() }, text: "An dein Team senden" } };
}
/** « Nicht stören bis morgen » : die Uhr dafür gibt es in der App nicht ; die Karte zeigt den Wunsch und sagt, dass man selbst wieder einschaltet. */
const bisWann = (s) => (/\bbis\s+\S.*$/iu.exec(txt(s).replace(/[\s.!]+$/u, "")) || [""])[0];
const ruheLesen = (an) => async (o) => ({ zeilen: [["Nicht stören", an ? "ein" : "aus"], ...(an && bisWann(o.satz) ? [["Du sagst", bisWann(o.satz)]] : [])], offen: an ? [...(bisWann(o.satz) ? ["Von selbst geht es nicht wieder an."] : []), "Die Glocke in der App sammelt weiter. Dein Telefon bleibt still, bis du sagst: Benachrichtigungen wieder an"] : [], schritt: { porte: MA6_TUER.RUHE, args: { an }, text: an ? "Benachrichtigungen stumm schalten" : "Benachrichtigungen wieder einschalten" } });
const gelesenLesen = async (o) => { const M = o.welt && o.welt.ma; return M && txt(M.maId) ? { zeilen: [["Glocke", "alles als gelesen markieren"]], schritt: { porte: MA6_TUER.GELESEN, args: {}, text: "Alle Benachrichtigungen als gelesen markieren" } } : PROFIL_FEHLT; };
/** « Gitter in Beispielhausen umgefallen », eingeteilt heute in Musterstadt : das Problem gehört zu der Schicht an der genannten Baustelle. → { l : die eigenen Schichten dort } | { wort } | null */
export function genannteBaustelle(alle, satz) {
  const worte = klein(txt(satz)).split(/[^\p{L}\d]+/u), l = (alle || []).filter((x) => { const n = klein(txt(x.e.baustelle)).split(/[^\p{L}\d]+/u)[0] || ""; return n.length > 3 && worte.includes(n); }); if (l.length) return { l };
  const m = /(?:^|\s)(?:in|bei)\s+(?:der\s+baustelle\s+)?(\p{L}{2,}(?:hausen|dorf|stadt|heim|berg|burg|ingen|feld|bach|rode|walde))(?!\p{L})/iu.exec(txt(satz)); return m && !/^(?:innenstadt|altstadt|großstadt|baufeld|umfeld|spielfeld|vorfeld|gleisfeld|gleisbach|daheim|wohnheim|zuhausen)$/iu.test(m[1]) ? { wort: gross(m[1]) } : null;
}
async function problemLesen(o) {
  const { alle } = await meinePlan(o); if (!alle) return PLAN_FEHLT; const h = berlinTag(o.jetzt), dort = genannteBaustelle(alle, o.satz), da = dort && dort.l, x = (da && (heutige(da, o) || da.find((y) => y.tag > h) || da.at(-1))) || heutige(alle, o) || alle.find((y) => y.tag > h), text = gross(kahl(o.satz).replace(/^(?:ich\s+)?(?:hab\S*|melde?|es\s+gibt|wir\s+haben)?\s*(?:ein\s+)?(?:großes\s+)?problem\S*(?:\s+(?:auf|an|bei|in)\s+(?:der|dieser|unserer)\s+baustelle)?[\s,:]*/iu, "")); if (!x) return { halt: "In deinem Plan steht keine Schicht dazu. Sag: Schreib der Disposition, und dann dein Problem." };
  const zeilen = [["Schicht", nenn(x)], ["Problem", text || "fehlt"]]; if (text.length < 4) return { halt: "Was ist los? Zum Beispiel: Problem auf der Baustelle: Das Tor ist zu", zeilen }; return { zeilen, offen: ["Bei Gefahr zuerst 112 anrufen.", ...(dort && !da ? [`Du nennst ${dort.wort}. Dort steht keine Schicht von dir im Plan, dein Text sagt es der Einsatzleitung.`] : [])], schritt: { porte: MA6_TUER.PROBLEM, args: { weekTag: x.week.tag, sid: x.e.id, text, ruf: rufNeu() }, text: "Das Problem der Einsatzleitung melden" } };
}

// ---- 9. ce que seule la personne peut faire : Wily ouvre le bon endroit ---------------------------------------------------
const SELBST = [
  [/\b(?:leistungsnachweis|ln)\b.*\b(?:hochladen|lade|schick\S*|abgeben|senden|einreichen)\b|\blade?\b.*\b(?:leistungsnachweis|ln)\b/iu, "Leistungsnachweis", { tab: "plan" }, "Den Plan öffnen", "Das Foto vom Leistungsnachweis lädst du dort an deiner Schicht hoch."],
  [/\b(?:psa|schutzausrüstung|unterweisung|kontrollbogen|checkliste|dokument)\b.*\b(?:unterschreib\S*|bekommen|erhalten|verstanden|bestätig\S*|vollständig|gelesen)\b|\bunterschreib\S*\b/iu, "Unterschrift", { tab: "profil" }, "Dein Profil öffnen", "Unterschreiben kannst nur du selbst. Alles Offene steht dort unter Meine Unterschriften."],
  [/\b(?:dokument|führerschein|nachweis|ausweis|zertifikat|schein)\b.*\b(?:hochladen|einreichen|abgeben|hinzufügen)\b|\blade?\b.*\b(?:dokument|führerschein|nachweis|ausweis|zertifikat|schein)\b.*\bhoch\b/iu, "Dokument", { tab: "profil" }, "Dein Profil öffnen", "Dort wählst du unter Nachweise die Datei und das Ablaufdatum."],
  [/\bpasswort\b.*\b(?:vergessen|zurücksetzen)\b|\b(?:passwort)\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:ändern|neu\S*|wechseln)\b|^(?:ändere?|wechsle)\s.*\bpasswort\b/iu, "Passwort", { tab: "profil" }, "Dein Profil öffnen", "Dein Passwort gibst nur du selbst ein."],
  [/^(?:weck\S*)\b.*\b(?:mich|um|uhr)\b|^stell\S*\b.*\bwecker\b/iu, "Wecker", { tab: "plan" }, "Den Plan öffnen", "Den Wecker stellt dein Telefon, nicht ich. Im Plan lädst du mit „Wecker laden“ alle deine Schichten auf einmal."],
];
const selbstTreffer = (s) => SELBST.find(([re]) => re.test(s)) || null;
async function selbstLesen(o) { const t = selbstTreffer(kahl(o.satz)); return { zeilen: [[t[1], "das machst du selbst"]], offen: [t[4]], schritt: { porte: "gehZu", args: t[2], text: t[3] } }; }

const FRAGE = /\?\s*$|^(?:wann|wo|wer|wen|wem|wie|was|warum|wieso|welche\S*|kann\s+ich|darf\s+ich|muss\s+ich|soll\s+ich|hab(?:e|\s+)\s*ich|ist|sind|hast|gibt)\b/iu;
const SCHEIN = "(?:krankenschein|krankschein|krankenschreibung|krankschreibung|attest|au-?\\s?(?:schein|bescheinigung|foto)?|arztschein)";
const S_SCHEIN = new RegExp(`\\b${SCHEIN}\\b`, "iu");
const TAG_FEHLT = /\b(?:tag|schicht)\b.*\b(?:fehlt|vergessen|nicht\s+(?:drin|da|im\s+plan|eingetragen))\b.*|\b(?:fehlt|fehlen)\b.*\b(?:tag|stunden)\b/iu, GEARB = /\b(?:gearbeitet|arbeit\S*|stunden|std)\b/iu;
const ZEIT_FALSCH = /\b(?:stunden|arbeitszeit|zeiten|ist-?zeit\S*)\b.*\b(?:falsch|stimm\S*\s+nicht|nicht\s+(?:richtig|korrekt)|zu\s+wenig|fehlerhaft)\b|\bfalsche\s+(?:stunden|arbeitszeit|zeiten)\b/iu;
const WEG = /\b(?:urlaub\S*|krankmeldung)\b.*\b(?:zurück|zurückziehen|zurücknehmen|stornier\S*|löschen?|doch\s+nicht|nicht\s+mehr|weg)\b|\b(?:zieh|nimm|nehm|stornier|lösch|mach\s+weg|brich)\S*\b.*\b(?:urlaub\S*|krankmeldung)\b/iu;
const VERF_JA = /^(?:(?:am\s+)?(?:\S+tag|mittwoch|\d{1,2}\.\d{1,2}\.|heute|morgen|übermorgen)\s+(?:habe?\s+ich\s+zeit|geht(?:\s+es)?(?:\s+bei\s+mir)?|kann\s+ich(?:\s+arbeiten)?|passt(?:\s+mir)?)|ich\s+(?:kann|könnte|will|möchte)\b.*\b(?:arbeiten|einspringen|kommen)|ich\s+(?:bin|hätte|habe)\b.*\b(?:verfügbar|frei\s+zum\s+arbeiten|zeit)|(?:am\s+)?\S+tag\s+(?:kann\s+ich|hab\S*\s+ich\s+zeit|bin\s+ich\s+verfügbar)\b.*)$/iu;
const VERF_NEIN = /^(?:(?:am\s+)?(?:nächste\s+)?\S+\s+(?:hab\S*\s+ich\s+keine\s+zeit|bin\s+ich\s+nicht\s+(?:da|verfügbar)|kann\s+ich\s+nicht(?:\s+arbeiten)?)|ich\s+(?:hab\S*|bin)\b.*\b(?:keine\s+zeit|nicht\s+verfügbar))$/iu;
const FZG = "(?:auto|bus|wagen|fahrzeug|transporter|kombi|sprinter|pkw|reifen|motor|bremse\\S*|scheibe|kupplung)";
const PANNE = new RegExp(`^(?:.*\\bpanne\\b.*|.*\\b${FZG}\\b.*\\b(?:kaputt|platt|beule|delle|kratzer|schaden|defekt|springt\\s+nicht|leuchtet|warnlampe|verloren|tüv|qualmt|raucht|stinkt|quietscht|geht\\s+nicht|stehen\\s*geblieben|liegen\\s*geblieben)\\b.*|.*\\b(?:beule|delle|kratzer|schaden|unfall)\\b.*\\b(?:am|mit\\s+dem|im)\\s+${FZG}\\b.*)$`, "iu");
const AUTO = new RegExp(`^(?:ich|wir)\\s+(?:brauche?n?|benötige?n?|bräuchte?n?|möchten?|hätten?)\\b.*\\b(?:ein|einen|das|anderes|anderen|neues)\\s+(?:\\S+\\s+)?${FZG}\\b`, "iu");
const HAUS = /\b(?:unterkunft|wohnung|zimmer|haus|dusche|heizung|warmwasser|warmes\s+wasser|bett|wlan|küche|toilette|klo|schimmel)\b/iu, KAPUTT = /\b(?:kaputt|defekt|geht\s+nicht|funktioniert\s+nicht|tropft|kalt|dreckig|schmutzig|verstopft|fehlt|problem|undicht|kein\S*|voll|laut|schimmel)\b/iu;
/** « Es gab einen Unfall », sonst nichts : zuerst die Hilfe und die 112 (unterwegsMa.js), keine Karte voller « fehlt » (MA-1 24.12). */
const NUR_UNFALL = (s) => !KOERPER.test(s) && !/\b(?:arbeitsunfall|melde\S*|verletzt|geschnitten|gestürzt|ausgerutscht|umgeknickt|verbrannt|gequetscht|eingeklemmt)\b|unfall\s*:/iu.test(s);
const UNFALL = /\b(?:arbeitsunfall|(?:hatte|habe|hab|melde)\b.*\bunfall|unfall\s*:|verletzt|geschnitten|gestürzt|ausgerutscht|umgeknickt|verbrannt|gequetscht|eingeklemmt)\b/iu;
const DATEN = /\b(?:(?:neue|meine|andere)\S*\s+(?:telefon\S*|handy\S*|nummer|mobil\S*|adresse|anschrift)|telefonnummer|handynummer|notfallkontakt|notfallnummer|umgezogen|startadresse|startpunkt|wohne\s+jetzt)\b/iu;
const FEHLT = /^(?:der\s+|die\s+)?(\p{L}[\p{L}-]+(?:\s+\p{L}[\p{L}-]+)?)\s+(?:ist|fehlt|kommt)\b\s*(?:heute\s+|noch\s+|immer\s+)*(?:nicht(?:\s+(?:da|gekommen|erschienen|hier))?|heute|$)(?:\s+heute)?\s*$/iu, KEIN_MENSCH = /^(?:mein|meine|das|es|ich|wir|alles|team|material|strom|wasser|bus|auto|fahrer|der\s+fahrer|niemand|keiner|licht|zaun|tor)\b/iu;
const RUHE_AN = /\b(?:nicht\s+stören|stumm|still|ruhe)\b.*|\b(?:benachrichtigungen|push|nachrichten)\b.*\b(?:aus|ausschalten|abschalten)\b/iu, RUHE_AUS = /\b(?:benachrichtigungen|push|nicht\s+stören|stumm)\b.*\b(?:wieder\s+an|einschalten|anschalten|an|aus)\b/iu;
const GELESEN = /\b(?:benachrichtigungen|glocke|nachrichten|alles|alle)\b.*\b(?:als\s+)?gelesen\b.*\b(?:markier\S*|setzen)?|\bmarkier\S*\b.*\bgelesen\b/iu;
const PROBLEM = /^(?:(?:ich\s+)?(?:hab\S*|melde?)\s+)?(?:es\s+gibt\s+|wir\s+haben\s+)?(?:ein\s+)?(?:großes\s+)?problem\S*\b(?!\s+(?:mit|bei|in)\s+(?:der|meiner)\s+(?:fahrt|mitfahrt|fahrgemeinschaft))/iu;

const g = (id, titel, auftrag, test, lesen, frage = false) => ({ id, titel, auftrag, re: { test: (s) => (frage || !FRAGE.test(kahl(s))) && !!test(kahl(s)) }, lesen });
/** Avant les autres : un accident, un Schein. */
export const MA6_VORNE = Object.freeze([
  g("ma_schein_da", "Krankenschein angekommen?", "au-nachsehen", (s) => S_SCHEIN.test(s) && (/^(?:hast|habt|ist|sind|liegt)\b/iu.test(s) && /\b(?:bekommen|angekommen|erhalten|da|vor)\b/iu.test(s)), scheinDaLesen, true),
  g("ma_schein", "Krankenschein senden", "au-nachreichen", (s) => S_SCHEIN.test(s) && !/\b(?:nicht|kein\S*|ob|wann|wohin|verloren|vergessen)\b/iu.test(s) && (/\bbis\b|\bfoto\b|\bhier\b|\b(?:schick|send|lad|reich|geb|hab)\S*\b|\bnachreichen\b|\bhochladen\b/iu.test(s)), scheinLesen),
  g("ma_panne", "Fahrzeug melden", "fahrzeug-melden", (s) => PANNE.test(s) && !/\b(?:nicht\s+fahren|kommen|tank\S*|vorschuss|urlaub|tausch\S*|wieder|nicht\s+mehr\s+kaputt|repariert|weil|denn|fertig)\b/iu.test(s), panneLesen),
  g("ma_unfall", "Arbeitsunfall melden", "arbeitsunfall-melden", (s) => UNFALL.test(s) && !NUR_UNFALL(s) && !/^problem\b|^schreib\b|\b(?:nicht\s+verletzt|niemand)\b/iu.test(s), unfallLesen),
  g("ma_daten", "Meine Daten ändern", "meine-daten", (s) => DATEN.test(s) && !/\b(?:bank\S*|iban|konto|steuer\S*|baustelle|schreib\S*\s+(?:der|dem)|sag\S*\s+(?:der|dem))\b/iu.test(s), datenLesen),
  g("ma_antrag_weg", "Antrag zurückziehen", "antrag-zurueckziehen", (s) => WEG.test(s) && !/\b(?:genommen|wie\s*viel\S*|rest\S*)\b/iu.test(s), antragWegLesen),
  g("ma_zeit_falsch", "Stunden reklamieren", "zeit-meldung", (s) => ZEIT_FALSCH.test(s), zeitFalschLesen),
  g("ma_tag_fehlt", "Fehlenden Tag nachmelden", "zeit-meldung", (s) => TAG_FEHLT.test(s) && GEARB.test(s) && !/\bnicht\s+gearbeitet\b|\bfehl(?:t|en)\s+(?:mir\s+|noch\s+|die\s+)*(?:\d+|eine|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+(?:stunden?|std)\b|\b(?:\d+|eine|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+(?:stunden?|std)\b\s+fehl(?:t|en)\b/iu.test(s), tagFehltLesen),
  g("ma_unterkunft", "Unterkunft melden", "unterkunft-problem", (s) => HAUS.test(s) && KAPUTT.test(s) && !/\b(?:schreib|sag|baustelle|krankenhaus)\S*\b/iu.test(s), unterkunftLesen),
]);
/** Reconnu par le nom (anKollege), jamais par les mots seuls. */
export const KOLLEGE_GESTE = { id: "ma_kollege", titel: "Nachricht an einen Kollegen", auftrag: "nachricht-kollege", re: { test: () => false }, lesen: kollegeLesen };
/** Après les autres : un collègue, un mot, ce qui s'ouvre. */
export const MA6_HINTEN = Object.freeze([
  g("ma_verf_nein", "Nicht verfügbar", "verfuegbarkeit", (s) => VERF_NEIN.test(s) && (EIN_TAG.test(s) || JEDEN.test(s)), verfLesen(false)),
  g("ma_verf_ja", "Verfügbar", "verfuegbarkeit", (s) => VERF_JA.test(s) && (EIN_TAG.test(s) || JEDEN.test(s)) && !/\b(?:nicht|kein\S*|doch|später|früher|ab)\b/iu.test(s), verfLesen(true)),
  g("ma_auto", "Fahrzeug anfragen", "fahrzeug-anfragen", (s) => AUTO.test(s), autoLesen),
  g("ma_team_schreiben", "Nachricht an dein Team", "nachricht-team", (s) => AN_TEAM.test(s), teamLesen),
  g("ma_ruhe_aus", "Benachrichtigungen einschalten", "nicht-stoeren", (s) => RUHE_AUS.test(s) && !/\b(?:kommt|kommen|geht|gehen)\s+(?:nicht|kein\S*)\b/iu.test(s) && /\b(?:wieder|einschalten|anschalten|an)\b|nicht\s+stören\b.*\baus/iu.test(s), ruheLesen(false)),
  g("ma_ruhe", "Nicht stören", "nicht-stoeren", (s) => !/\b(?:bautagebuch|tagesbericht)\b/iu.test(s) && RUHE_AN.test(s) && /\b(?:nicht\s+stören|benachrichtigung\S*|push|stumm|telefon|handy)\b/iu.test(s), ruheLesen(true)),
  g("ma_gelesen", "Glocke leeren", "glocke-gelesen", (s) => GELESEN.test(s) && /\b(?:markier\S*|setz\S*)\b/iu.test(s), gelesenLesen),
  g("ma_problem", "Problem melden", "problem-melden", (s) => PROBLEM.test(s), problemLesen),
  g("ma_kollege_fehlt", "Kollege fehlt", "team-melden", (s) => FEHLT.test(s) && !KEIN_MENSCH.test(s) && /\b(?:fehlt|nicht)\b/iu.test(s) && s.split(/\s+/u).length < 8, fehltLesen),
  g("ma_selbst", "Das machst du selbst", "oeffnen", (s) => selbstTreffer(s), selbstLesen), KOLLEGE_GESTE,
]);
export const MA6_LESEN = Object.freeze({
  maAntragFrisch: async (id) => { try { const [{ sGet }, { ABWESENHEIT_KEY }] = await Promise.all([import("../../../lib/storage.js"), import("../../abwesenheit/repository.js")]); const l = await sGet(ABWESENHEIT_KEY, []); return (Array.isArray(l) ? l : []).find((x) => x && x.id === id) || null; } catch { return null; } },
  /** Les véhicules que j'utilise, avec la règle de la feuille Schaden ; `null` : pas lu. */
  maFahrzeuge: async (ma) => {
    const [{ fuhrparkRepository, FUHRPARK_KEY }, { genutzteFahrzeuge }, { leseFehlerFuer }, { stand }] = await Promise.all([import("../../fuhrpark/repository.js"), import("../../fuhrpark/schadenMelden.js"), import("../../../lib/leseFehler.js"), import("../handelnBueroHilfe.js")]); const [fp, fg] = await Promise.all([fuhrparkRepository.uebersicht(), stand("state:fahrgemeinschaften", {})]); if (!fp || !Array.isArray(fp.fahrzeuge) || leseFehlerFuer(FUHRPARK_KEY)) return null;
    const ids = genutzteFahrzeuge({ fp, fahrgemeinschaften: (fg && fg.fahrgemeinschaften) || [], ma }); return fp.fahrzeuge.filter((f) => f && ids.includes(f.id)).map((f) => ({ id: f.id, name: txt(f.name), kennzeichen: txt(f.kennzeichen) }));
  },
  /** Ma Unterkunft d'aujourd'hui ; `false` : aucune ; `null` : pas lue. */
  maHaus: async ({ id, name, heute }) => { try { const [{ unterkunftRepository, UNTERKUNFT_KEY }, { maUnterkunftAm }, { leseFehlerFuer }] = await Promise.all([import("../../unterkunft/repository.js"), import("../../unterkunft/logic.js"), import("../../../lib/leseFehler.js")]); const l = await unterkunftRepository.liste(); if (!Array.isArray(l) || leseFehlerFuer(UNTERKUNFT_KEY)) return null; const h = maUnterkunftAm(l, id, heute) || maUnterkunftAm(l, name, heute); return h ? { id: h.unterkunft.id, name: txt(h.unterkunft.name) } : false; } catch { return null; } },
});
