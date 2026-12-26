// S2, 25.12.2026 (ordre du Chef : Wily fait TOUS les ordres) — LE LEISTUNGSNACHWEIS SE JUGE PAR LA PHRASE : annehmen, zurückgeben, « kein LN nötig » (Ausnahme), la semaine des Nachweise schließen et öffnen.
// Les portes sont celles du LN-Management et du Postfach (managementRepository.js, postfachRepository.js) ; la croix du plan suit, comme à l'écran (hooks.js#akzeptieren). La carte lit d'abord ; rien n'est écrit avant le Ja.
// Un Leistungsnachweis jugé ici reste chez nous : rien ne part au Kunde ni à Lexoffice.
import { grundWahl, GRUND } from "./grundWahl1225.js"; import { txt, klein, nein, RUECKNAHME, sdVon, maVon } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag, berlinTagPlus, dayDate, isoDay } from "../../../lib/dates.js";
import { enthaelt, kurz, planWochen, PLAN_FEHLT, wocheDit, kwVonTag, ohneEnde } from "./projektHilfe.js"; import { tageIm } from "./planFrei.js";

export const LNP_TUER = Object.freeze({ JA: "lnAnnehmen", NEIN: "lnZurueckgeben", AUSNAHME: "lnAusnahme", ZU: "lnWocheSchliessen", AUF: "lnWocheOeffnen", BEZAHLT: "rechnungBezahlt" });
const LN = "(?:leistungsnachweise?[sn]?|lnw?s?|stundennachweise?)", LNRE = new RegExp(`(?:^|\\s)${LN}(?=[\\s,.:;!?]|$)`, "iu");
const NICHT = "Die Leistungsnachweise sind nicht gelesen. Es wird nichts geändert.", moTag = (w) => { const d = dayDate(w && w.monday, 0); return d ? berlinTag(d) : ""; };
const teil = (s, name) => enthaelt(s, name) || (() => { const w = txt(name).split(/\s+/u)[0]; return w.length >= 4 && enthaelt(s, w); })();
export const grundIm = (s) => { const m = /(?::\s+|,?\s+(?:weil|denn|grund(?:\s+ist)?|da)\s+)(.+)$/iu.exec(s); return m ? ohneEnde(m[1]) : ""; };
const kopfVon = (s) => { const g = /(?::\s+|,?\s+(?:weil|denn|grund|da)\s+)/iu.exec(s); return g ? s.slice(0, g.index) : s; };
/** Les jours dits, sinon la semaine dite ; `null` : rien de dit. */
function zeitIm(s, jetzt) { const fern = berlinTagPlus(berlinTag(jetzt), 180), g = /\bvorgestern\b/iu.test(s) ? 2 : /\bgestern\b/iu.test(s) ? 1 : 0, l = [...(g ? [berlinTagPlus(berlinTag(jetzt), -g)] : []), ...tageIm(s, jetzt)].map((t) => (t > fern ? `${Number(t.slice(0, 4)) - 1}${t.slice(4)}` : t)); if (l.length) return { tage: l, wort: l.map(anzeigeTag).join(", ") }; const mo = wocheDit(s, jetzt); return mo ? { tage: Array.from({ length: 7 }, (_, i) => berlinTagPlus(mo, i)), wort: `KW ${kwVonTag(mo)}` } : null; }

/** Ce qui attend un jugement, dans les semaines chargées : un Nachweis, une ligne (une période n'apparaît qu'une fois). */
export async function eintraege(o, stufen, ohneRec = false) {
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const [st, dok, M] = await Promise.all([o.lesen.lnStand(), o.lesen.pjDokumente(), import("../../ln/management.js")]); if (!st) return { halt: NICHT };
  const da = new Set(), l = []; for (const w of weeks) for (const e of M.lnManagementListe(w, st, sdVon(o.welt), dok, o.jetzt)) { if ((!e.rec && !ohneRec) || !stufen.includes(e.lnStatus)) continue; const key = e.gedecktVon || e.key; if (da.has(key)) continue; da.add(key); l.push({ ...e, key0: key, week: w, iso: isoDay(e.dd) }); } return { l };
}
export const spanne = (e) => { const z = (e.rec || {}).zeitraum; return z && z.von && z.bis ? [z.von, z.bis] : [e.iso, e.iso]; }, wann = (e) => { const [v, b] = spanne(e); return v === b ? anzeigeTag(v) : `${anzeigeTag(v)} bis ${anzeigeTag(b)}`; };
export function waehle(o, alle0, bsp, viele = true) { const l = [...alle0].sort((a, b) => b.iso.localeCompare(a.iso));
  const s = kopfVon(o.satz), heute = berlinTag(o.jetzt), z0 = zeitIm(s, o.jetzt), z = z0 && { ...z0, tage: z0.tage.map((t) => (t > heute && z0.tage.length < 7 ? berlinTagPlus(t, -7) : t)) }, orte = l.filter((e) => teil(s, e.title)), leute = maVon(o.welt).filter((m) => m && txt(m.name) && teil(s, m.name)).map((m) => klein(m.name)), genannt = l.filter((e) => leute.includes(klein(e.sakra || (e.rec || {}).wer))), basis = orte.length ? orte : !leute.length && viele && z && /\balle\b/iu.test(s) ? l : genannt;   // Z2 26.12 : « alle aus KW 51 » nennt keine Baustelle und meint jede
  const r = basis.filter((e) => !z || z.tage.some((t) => { const [v, b] = spanne(e); return t >= v && t <= b; })), liste = (x) => [...x.slice(0, 6).map((e) => [e.title, `${wann(e)}${txt(e.sakra) ? `, von ${txt(e.sakra)}` : ""}`]), ...(x.length > 6 ? [["Und weitere", `${x.length - 6} in dieser Zeit`]] : [])], wahl = (x) => [["Zur Auswahl", [...new Set(x.slice(0, 12).map((e) => { const [v, b] = spanne(e); return `${e.title} ${v === b ? "am" : "vom"} ${wann(e)}`; }))].slice(0, 6).join(" · ")]];
  if (!l.length) return { halt: "Es wartet gerade kein Leistungsnachweis auf eine Prüfung." }; if (!r.length) return { halt: `Dazu wartet kein Leistungsnachweis. Welcher ist gemeint? ${bsp}`, zeilen: wahl(l) };
  if (r.length > 1 && !(viele && z && orte.length) && !(viele && /\balle\b/iu.test(s))) return { halt: `Mehrere passen. Nenn bitte den Tag${viele ? ", oder sag „alle“" : ""}. Welcher ist gemeint? ${bsp}`, zeilen: wahl(r) }; return { r, zeilen: liste(r) };
}
const posten = (r) => r.map((e) => ({ key: e.key0, st: e.rec.st || "", ts: txt(e.rec.ts), fileId: e.rec.fileId || null, titel: e.title, iso: e.iso, weekTag: e.week.tag, bi: e.bi, d: e.d }));
/** Rien au plan ? Peut-être un Leistungsnachweis préparé dans l'app (dokument1225.js) : on ne le prend que s'il est trouvé. */
const alsDokument = async (o, was) => { const r = await (await import("./dokument1225.js"))[was](o); return r && r.zeilen && r.zeilen[0] && r.zeilen[0][0] === "Leistungsnachweis" ? r : null; };
async function jaLesen(o) {
  const bsp = "Zum Beispiel: Nimm den Leistungsnachweis von Hanau vom 22.12. an", E = await eintraege(o, ["eingereicht"]); if (E.halt) return E; const w = waehle(o, E.l, bsp); if (w.halt) return (await alsDokument(o, "dokJaLesen")) || w; const n = w.r.length;
  return { zeilen: w.zeilen, offen: ["Der Tag gilt danach als nachgewiesen und kann abgerechnet werden. An den Kunden geht nichts."], schritt: { porte: LNP_TUER.JA, args: { posten: posten(w.r), profil: o.kontext.drole, schreibRechte: o.kontext.schreibRechte || null }, text: n === 1 ? "Den Leistungsnachweis annehmen" : `${n} Leistungsnachweise annehmen` } };
}
const GRUENDE = [["unterschrift_fehlt", /unterschrift|unterschrieb/iu], ["unleserlich", /unleserlich|unscharf|nicht\s+(?:zu\s+)?lesen|lesbar|verschwommen/iu], ["falsches_datum", /falsche[sn]?\s+(?:datum|tag)/iu], ["falsche_baustelle", /falsche[rn]?\s+baustelle/iu], ["falsches_formular", /falsche[sn]?\s+(?:formular|vordruck|blatt)/iu], ["sonstiges", /(?:falsch|verkehrt|zu\s+viel)\p{L}*\s.*(?:stunden|zeit|uhr)|(?:stunden|zeit\p{L}*|uhrzeit)\s.*(?:falsch|stimm|verkehrt)/iu], ["unvollstaendig", /fehl|unvollständig|pause|zeiten|stunden/iu]];
async function neinLesen(o) {
  const bsp = "Zum Beispiel: Gib den Leistungsnachweis von Hanau vom 22.12. zurück: Unterschrift fehlt", E = await eintraege(o, ["eingereicht", "akzeptiert"]); if (E.halt) return E; const neu = waehle(o, E.l.filter((e) => e.lnStatus === "eingereicht"), bsp, false), w = neu.r || /^Mehrere/u.test(neu.halt) ? neu : waehle(o, E.l, bsp, false); if (w.halt) return (await alsDokument(o, "dokNeinLesen")) || w; const grund = grundIm(o.satz) || (/\b(?:da|dort)?\s*fehl\w*\s+.+$/iu.exec(o.satz) || [])[0] || "";
  if (w.r.length > 1) return { halt: `Bitte einen nach dem anderen, jeder mit seinem Grund. ${bsp}`, zeilen: w.zeilen }; if (!grund) return grundWahl("Was stimmt daran nicht? Wer ihn geschickt hat, bekommt den Grund.", w.zeilen, bsp, GRUND.LN); const e = w.r[0], id = (GRUENDE.find(([, re]) => re.test(grund)) || ["sonstiges"])[0];
  return { zeilen: [...w.zeilen, ["Grund", txt(grund)]], offen: [txt(e.sakra) ? `${txt(e.sakra)} bekommt eine Nachricht mit dem Grund und schickt einen neuen.` : "Wer ihn geschickt hat, bekommt eine Nachricht mit dem Grund.", "Die Nachricht lässt sich danach nicht zurückholen."], schritt: { porte: LNP_TUER.NEIN, args: { posten: posten([e]), grundId: id, note: txt(grund) }, text: "Den Leistungsnachweis ablehnen und zurückgeben" } };
}

/** Le Postfach de la semaine, calculé comme son écran (postfachLage.js#postfachRechnen). */
export async function postfach(o) {
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const [st, dok, ps, zeiger, { postfachRechnen }, P] = await Promise.all([o.lesen.lnStand(), o.lesen.pjDokumente(), o.lesen.lnPostfach(), o.lesen.lnZeiger(), import("../../ln/postfachLage.js"), import("../../ln/postfach.js")]); if (!st || !dok || !ps) return { halt: NICHT };
  return { weeks, ps, P, zeiger, r: postfachRechnen({ dokumente: dok, lnState: st, weeks, stand: ps, zeiger }) };
}
async function ausnahmeLesen(o) {
  const bsp = "Zum Beispiel: Für Hanau am 22.12. kommt kein Leistungsnachweis: Kunde hat abgesagt", X = await postfach(o); if (X.halt) return X; const s = kopfVon(o.satz), z = zeitIm(s, o.jetzt), grund = grundIm(o.satz); const schon = new Set((X.ps.ausnahmen || []).filter((a) => a && !a.zurueckgenommenAm).map((a) => a.sid));
  const l = (X.r.schichten || []).filter((x) => !x.storniert && teil(s, x.baustelle) && (!z || z.tage.includes(x.datum))), offen = l.filter((x) => !schon.has(x.sid)), zeilen = offen.slice(0, 7).map((x) => [x.baustelle, anzeigeTag(x.datum)]);
  if (!z || !l.length) return { halt: `${!z ? "Für welchen Tag oder welche Woche?" : "Dort steht an diesem Tag nichts im Plan."} ${bsp}`, zeilen }; if (!offen.length) return { halt: "Das ist schon so eingetragen." }; if (!grund) return grundWahl("Warum kommt keiner?", zeilen, bsp, GRUND.KEINER);
  return { zeilen: [...zeilen, ["Grund", grund]], offen: ["Für diese Tage wird kein Leistungsnachweis mehr erwartet. Abgerechnet werden sie damit nicht."], schritt: { porte: LNP_TUER.AUSNAHME, args: { sids: offen.map((x) => x.sid), grund }, text: offen.length === 1 ? "Als Ausnahme eintragen" : `${offen.length} Tage als Ausnahme eintragen` } };
}
async function wocheLesen(o, auf) {
  const bsp = auf ? "Zum Beispiel: Öffne die KW 51 bei den Leistungsnachweisen wieder: Nachtrag vom Kunden" : "Zum Beispiel: Schließ die KW 51 bei den Leistungsnachweisen ab", X = await postfach(o); if (X.halt) return X; const mo = wocheDit(kopfVon(o.satz), o.jetzt); if (!mo) return { halt: `Welche Woche? ${bsp}` };
  const k = X.P.kwVonIso(mo), kw = k && k.schluessel, zu = (X.ps.kwAbschluesse || []).find((a) => a && a.kw === kw && !a.wiedereroeffnetAm), kopf = [["Woche", `KW ${kwVonTag(mo)}, ${anzeigeTag(mo)} bis ${anzeigeTag(berlinTagPlus(mo, 6))}`]];
  if (auf) { const grund = grundIm(o.satz); if (!zu) return { halt: "Diese Woche ist nicht abgeschlossen.", zeilen: kopf }; if (!grund) return { halt: `Warum wird sie wieder geöffnet? ${bsp}`, zeilen: kopf }; return { zeilen: [...kopf, ["Grund", grund]], schritt: { porte: LNP_TUER.AUF, args: { kw, grund }, text: "Die Woche wieder öffnen" } }; }
  if (zu) return { halt: "Diese Woche ist schon abgeschlossen.", zeilen: kopf }; if (!X.weeks.some((w) => moTag(w) === mo)) return { halt: "Diese Woche ist im Plan nicht geladen.", zeilen: kopf }; if (berlinTagPlus(mo, 6) >= berlinTag(o.jetzt)) return { halt: "Diese Woche läuft noch.", zeilen: kopf };
  const erw = Array.isArray(X.r.erwartungen) ? X.r.erwartungen.filter((e) => e.datum >= mo && e.datum <= berlinTagPlus(mo, 6)) : null, D = X.P.deckung(erw, X.r.lesung.dossiers, { ausnahmen: X.ps.ausnahmen, zeiger: X.zeiger }), b = X.P.kwSchliessbar(D); if (b.offen == null) return { halt: NICHT, zeilen: kopf };
  const nameVon = new Map((X.r.schichten || []).map((x) => [x.sid, x])); if (b.offen.length) return { halt: `Es fehlen noch ${b.offen.length === 1 ? "ein Leistungsnachweis" : `${b.offen.length} Leistungsnachweise`}. Sag „Mahne die Leistungsnachweise an“, oder nenn eine Ausnahme mit Grund.`, zeilen: [...kopf, ...b.offen.slice(0, 6).map((e) => [(nameVon.get(e.sid) || {}).baustelle || "Baustelle", anzeigeTag(e.datum)])] };
  const unklar = erw.filter((e) => !e.bestaetigt).length; const aus = (D.erwartungen || []).filter((e) => e.ausnahme).map((e) => e.ausnahme); return { zeilen: [...kopf, ["Nachgewiesen", String((D.erwartungen || []).filter((e) => e.bestaetigt && !e.ausnahme).length)], ...(unklar ? [["Ohne Eintrag, ob gearbeitet wurde", unklar === 1 ? "1 Tag" : `${unklar} Tage`]] : []), ...(aus.length ? [["Ausnahmen", String(aus.length)]] : [])], offen: ["Das schließt nur die Unterlagen dieser Woche, nicht den Lohn und nicht die Rechnung."], schritt: { porte: LNP_TUER.ZU, args: { kw, ausnahmen: aus }, text: "Die Woche der Leistungsnachweise abschließen" } };
}

const FRAGT = /^(?:bitte\s+)?(?:wer|wie|was|wann|wo|warum|welche\S*|ist|sind|hat|haben|gibt|zeig|fehl|erinner|schreib|sag|frag|weis)\b/iu;
/** « Rechnung RE-12 ist am 20.12. bezahlt » : der Zahlungseingang an der zugeordneten Rechnung ; nach Lexoffice geht nichts. */
async function bezahltLesen(o) {
  const bsp = "Zum Beispiel: Rechnung RE-2026-12 ist seit 20.12. bezahlt", { rechnungBezahltAn, bezahltNachNr, nrSchluessel } = await import("../../ln/rechnungBezahlt.js"); if (!rechnungBezahltAn()) return { halt: "Der Zahlungseingang ist in der App nicht eingeschaltet." }; const R = await o.lesen.pjRechnungen(); if (!R) return { halt: "Die Rechnungen sind nicht gelesen. Es wird nichts geändert." };
  const je = new Map(); for (const z of Object.values(R.zuordnung || {})) if (z && z.bestaetigt && !z.abgelehnt && txt(z.nr)) je.set(nrSchluessel(z.nr), txt(z.nr)); const da = [...je.values()].filter((nr) => enthaelt(o.satz, nr)).sort((a, b) => b.length - a.length), nr = da[0], bezahlt = bezahltNachNr(R.zuordnung), offen = [...je.entries()].filter(([k]) => !bezahlt.has(k)).map(([, n]) => n);
  if (!nr) return { halt: `Welche Rechnung? Sie muss einer Baustelle zugeordnet sein. ${bsp}`, zeilen: offen.length ? [["Noch offen", kurz(offen, 6)]] : [] }; const war = bezahlt.get(nrSchluessel(nr)); if (war) return { halt: `Diese Rechnung ist schon bezahlt, am ${anzeigeTag(war)}.` };
  const heute = berlinTag(o.jetzt), ohneNr = o.satz.replace(nr, " "), z = tageIm(ohneNr, o.jetzt).map((x) => (x > heute ? `${Number(x.slice(0, 4)) - 1}${x.slice(4)}` : x)), tag = z[0] || heute, p = (R.reg || []).find((x) => x && nrSchluessel(x.nr) === nrSchluessel(nr));
  return { zeilen: [["Rechnung", nr], ...(p && txt(p.kunde) ? [["Kunde", txt(p.kunde)]] : []), ["Bezahlt am", anzeigeTag(tag)]], offen: ["Das steht danach nur in der App. An Lexoffice geht nichts."], schritt: { porte: LNP_TUER.BEZAHLT, args: { nr, datum: tag }, text: "Den Zahlungseingang eintragen, die Rechnung ist damit erledigt" } };
}
const g = (id, titel, recht, re, lesen, passt = () => true) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["ln"], recht, re, passt: (s) => LNRE.test(s) && !/\?\s*$/u.test(s) && !/\b(?:rechnung|paket|scan|erinner\S*|mahn\S*)\b/iu.test(s) && passt(s), lesen });
export const LNP_GESTEN = Object.freeze([
  { id: "re_bezahlt", titel: "Zahlungseingang eintragen", auftrag: "aufgabe-zuweisen", ansichten: ["ln"], recht: ["ln"], re: /\brechnung(?:en)?\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:bezahlt|überwiesen|eingegangen|zahlungseingang)\b|\bzahlungseingang\b.*\brechnung\b/iu, passt: (s) => !/\?\s*$/u.test(s) && !FRAGT.test(s) && !/^(?:bitte\s+)?(?:sperr|blockier|entsperr)/iu.test(s) && !/\b(?:nachtrag|tank\S*|beleg|werkstatt|noch\s+nicht|nicht)\b/iu.test(s), lesen: bezahltLesen },
  g("ln_woche_zu", "Woche der Leistungsnachweise abschließen", ["dateien"], /^(?:bitte\s+)?(?:schlie(?:ß|ss)\S*|mach\S*)\s.*\b(?:kw|woche)\b/iu, (o) => wocheLesen(o, false), (s) => /\b(?:ab|zu|dicht|fertig)\b|^(?:bitte\s+)?schlie/iu.test(s) && !/^(?:bitte\s+)?mach\S*\s.*\b(?:leistungsnachweise?|lns?)\s+(?:für|von)\s+(?!(?:die|diese|kw|woche|alle|letzte|nächste)\b)/iu.test(s)),
  g("ln_woche_auf", "Woche der Leistungsnachweise öffnen", ["dateien"], /^(?:bitte\s+)?(?:öffne|mach)\S*\s.*\b(?:kw|woche)\b/iu, (o) => wocheLesen(o, true), (s) => /^(?:bitte\s+)?öffne\b.*\bwieder\b|\bwieder\s+auf\b/iu.test(s)),
  g("ln_ausnahme", "Kein Leistungsnachweis nötig", ["dateien"], new RegExp(`\\b(?:kein(?:en|e)?|ohne)\\s+(?:${LN}\\b|nachweis)`, "iu"), ausnahmeLesen, (s) => /\b(?:kommt|nötig|braucht|brauchen|gibt\s+es|ausnahme)\b/iu.test(s) && !FRAGT.test(s)),
  g("ln_nein", "Leistungsnachweis zurückgeben", ["ln"], /^(?:bitte\s+)?(?:lehn\S*\s.*\bab\b|gib\S*\s.*\bzurück\b|weis\S*\s.*\bzurück\b|schick\S*\s.*\bzurück\b)|\b(?:ablehnen|zurückgeben|zurückweisen|zurückschicken)\b|^(?:den|der|die)\s.*\bzurück\s+an\b/iu, neinLesen, (s) => !FRAGT.test(s)),
  g("ln_ja", "Leistungsnachweis annehmen", ["ln"], /^(?:bitte\s+)?(?:nimm\S*\s.*\ban\b|akzeptier\S*\s|bestätig\S*\s|genehmig\S*\s|gib\S*\s.*\bfrei\b|hak\S*\s.*\bab\b)|\b(?:annehmen|akzeptieren|freigeben)\b|\b(?:passt|ist\s+(?:ok|okay|in\s+ordnung|geprüft|richtig))\s*[.!]*$/iu, jaLesen, (s) => !FRAGT.test(s)),
]);
export const LNP_LESEN = Object.freeze({
  lnStand: async () => { const [{ stand }, { leseFehlerFuer }] = await Promise.all([import("../handelnBueroHilfe.js"), import("../../../lib/leseFehler.js")]); const r = await stand("state:ln", {}); return leseFehlerFuer(["state:ln"]) ? null : r; },
  lnPostfach: async () => { const [{ lnPostfachRepository }, { leseFehlerFuer }] = await Promise.all([import("../../ln/postfachRepository.js"), import("../../../lib/leseFehler.js")]); const r = await lnPostfachRepository.stand(); return leseFehlerFuer(["state:ln_postfach"]) ? null : r; },
  lnZeiger: async () => { try { const { registerRepository } = await import("../../datencenter/registerRepository.js"); const z = await registerRepository.zeiger(); return Array.isArray(z) ? z : null; } catch { return null; } },
});

/** La croix LN des jours dans la semaine du magasin (et le RE qui en découle) ; rend les jours réellement changés. */
export async function haken(p, tage, an) {
  const [{ planungRepository }, { lnSetzenMitRe }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../ln/rechnungInsPlan.js")]);
  const w0 = await planungRepository.readWeek(p.weekTag, { basis: false }); if (!w0 || !w0.blocks || !w0.blocks[p.bi]) return []; const w = JSON.parse(JSON.stringify(w0)), aendert = tage.filter((d) => w.blocks[p.bi].days && w.blocks[p.bi].days[d] && !!txt(w.blocks[p.bi].days[d].ln) !== an); if (!aendert.length) return [];
  lnSetzenMitRe(w, p.bi, aendert, an); await planungRepository.writeWeekZusammengefuehrt(p.weekTag, w); return aendert;
}
export const recJetzt = async (R, p) => { const r = ((await R.list()) || {})[p.key]; return r && (r.st || "") === p.st && txt(r.ts) === p.ts && (r.fileId || null) === p.fileId ? r : null; }, WEITER = "Dieser Leistungsnachweis wurde inzwischen geändert. Bitte noch einmal fragen.";
const mgmt = async () => (await import("../../ln/managementRepository.js")).lnManagementRepository, pf = async () => (await import("../../ln/postfachRepository.js")).lnPostfachRepository, wort = (r) => txt(r && r.refus && (r.refus.text || r.refus.grund)) || "Das hat nicht geklappt.";
export function lnpTueren() {
  return {
    [LNP_TUER.JA]: async ({ posten: l = [], von: wer } = {}) => {
      const R = await mgmt(), { hakenTageAkzeptanz } = await import("../../ln/management.js"), { planungRepository } = await import("../../../data/repositories/planung.js"), neu = []; let grund = "";
      for (const p of l) { const rec = await recJetzt(R, p); if (!rec) { grund = WEITER; continue; } const w = await planungRepository.readWeek(p.weekTag, { basis: false }); const vor = w && w.blocks && w.blocks[p.bi] ? w.blocks[p.bi].days.map((x, d) => (txt((x || {}).ln) ? d : -1)).filter((d) => d >= 0) : [];
        const r = await R.akzeptieren({ key: p.key, rec, akteur: wer, baustelle: p.titel, wer: rec.wer, hakenVorher: vor, monat: p.iso.slice(0, 7) }); const eigen = Number(p.key.split("|")[2]), tage = w ? hakenTageAkzeptanz(w, p.bi, p.key, rec.zeitraum) : []; let gesetzt = [], ohnePlan = false; try { gesetzt = await haken(p, tage.length ? tage : [Number.isInteger(eigen) ? eigen : p.d], true); } catch { ohnePlan = true; } neu.push({ ...p, tage: gesetzt, ohnePlan, pruefTs: txt(r.rec && r.rec.pruefTs) }); }
      if (!neu.length) return nein("geaendert", grund || WEITER); return { ok: true, neu, hinweis: [neu.some((x) => x.ohnePlan) ? "Im Wochenplan steht der Haken noch nicht." : "", neu.length < l.length ? `${l.length - neu.length} wurden inzwischen geändert und sind nicht dabei.` : ""].filter(Boolean).join(" ") || null };
    },
    lnAnnahmeZurueck: async ({ ergebnis, profil, schreibRechte, von: wer } = {}) => {
      const l = (ergebnis && ergebnis.neu) || [], R = await mgmt(); let grund = "", weg = 0;
      for (const p of l) { const r = ((await R.list()) || {})[p.key]; if (!r || txt(r.pruefTs) !== p.pruefTs) { grund = WEITER; continue; } try { await R.akzeptanzZuruecknehmen({ key: p.key, rec: r, grund: RUECKNAHME, akteur: wer, rolle: profil || (await import("../../../lib/vernetzung/ich.js")).ich()?.drole || null, schreibRechte, monat: p.iso.slice(0, 7), baustelle: p.titel, wer: r.wer }); if (p.tage.length) await haken(p, p.tage, false); weg += 1; } catch (e) { grund = txt(e && e.message); } }
      return weg && weg === l.length ? { ok: true } : nein("teilweise", `${l.length - weg} von ${l.length} ließen sich nicht zurücknehmen. ${grund}`.trim());
    },
    /** « Zurückgeben » zurück (JUMEAU-3, 25.12.) : das Blatt wartet wieder auf die Prüfung, die Nachricht verschwindet, und wer sie bekam, hört es. */
    lnRueckgabeZurueck: async ({ ergebnis, von: wer } = {}) => {
      const l = (ergebnis && ergebnis.neu) || [], { dossierRueckweg } = await import("../../ln/rueckweg1224.js"); if (!l.length) return nein("nichts", WEITER);
      for (const p of l) { try { await dossierRueckweg.ablehnungZuruecknehmen({ key: p.key, am: p.pruefTs, vorher: p.vorher, akteur: wer, grund: RUECKNAHME, baustelle: p.titel, maId: p.maId, sprache: p.sprache }); } catch (e) { return nein("geaendert", txt(e && e.message)); } if (p.tage.length) try { await haken(p, p.tage, true); } catch { return { ok: true, hinweis: "Im Wochenplan fehlt der Haken noch. Bitte dort setzen." }; } }
      return { ok: true };
    },
    [LNP_TUER.NEIN]: async ({ posten: l = [], grundId, note, von: wer } = {}) => {
      const p = l[0], R = await mgmt(), rec = p && (await recJetzt(R, p)); if (!rec) return nein("geaendert", WEITER); const { hakenTageZurueck } = await import("../../ln/management.js"), { planungRepository } = await import("../../../data/repositories/planung.js"), war = p.st === "geprueft";
      const w = await planungRepository.readWeek(p.weekTag, { basis: false }), tage = war && w ? hakenTageZurueck(w, p.bi, p.key, rec.zeitraum, await R.list()).filter((d) => !(rec.hakenVorher || []).includes(d)) : [];
      // Wer ihn geschickt hat : ohne seine Nummer schwieg die Glocke, obwohl der Satz « bekommt den Grund » versprach (JUMEAU-3, 25.12.). Zwei gleiche Namen : niemand wird geraten.
      const { sGet } = await import("../../../lib/storage.js"), leute = maVon({ data: { stammdaten: await sGet("app:stammdaten", null) } }).filter((m) => m && klein(m.name) === klein(rec.wer)), an = rec.wer && leute.length === 1 ? leute[0] : null;
      const r = await R.ablehnen({ key: p.key, rec, grundId, note, akteur: wer, baustelle: p.titel, wer: rec.wer, maId: an ? an.id : null, sprache: (an && an.sprache) || "de", datum: p.iso });
      const neu = [{ ...p, tage, pruefTs: txt(r && r.rec && r.rec.pruefTs), maId: an ? an.id : null, sprache: (an && an.sprache) || "de", vorher: Object.fromEntries(["st", "motiv", "grundId", "note", "anzahlAblehnungen", "pruefTs", "verdachtFalschZugeordnet"].filter((f) => rec[f] !== undefined).map((f) => [f, rec[f]])) }], ohne = an ? "" : "Wer ihn geschickt hat, steht nicht eindeutig fest. Es ging keine Nachricht raus.";
      if (tage.length) try { await haken(p, tage, false); } catch { return { ok: true, neu, hinweis: `Im Wochenplan steht der Haken noch. Bitte dort wegnehmen. ${ohne}`.trim() }; } return { ok: true, neu, ...(ohne ? { hinweis: ohne } : {}) };
    },
    [LNP_TUER.BEZAHLT]: async ({ nr, datum, von: wer } = {}) => { const { rechnungRepository: R } = await import("../../ln/rechnungRepository.js"); await R.bezahltSetzen({ nr, datum, akteur: wer }); return { ok: true, nr }; },
    rechnungBezahltWeg: async ({ nr, von: wer } = {}) => { const { rechnungRepository: R } = await import("../../ln/rechnungRepository.js"); await R.bezahltSetzen({ nr, datum: "", akteur: wer }); return { ok: true }; },
    [LNP_TUER.AUSNAHME]: async ({ sids = [], grund, von: wer } = {}) => { const P = await pf(), neu = []; let fehlt = ""; for (const sid of sids) { const r = await P.ausnahmeSetzen({ sid, von: wer, grund }); if (r && r.refus) fehlt = wort(r); else neu.push(sid); } return neu.length ? { ok: true, neu } : nein("nicht_moeglich", fehlt); },
    lnAusnahmeWeg: async ({ ergebnis, von: wer } = {}) => { const P = await pf(); for (const sid of (ergebnis && ergebnis.neu) || []) { const r = await P.ausnahmeZuruecknehmen({ sid, von: wer, grund: RUECKNAHME }); if (r && r.refus) return nein("nicht_moeglich", wort(r)); } return { ok: true }; },
    [LNP_TUER.ZU]: async ({ kw, ausnahmen = [], von: wer } = {}) => { const r = await (await pf()).kwSchliessen({ kw, offen: 0, ausnahmen, von: wer, grund: "Dokumentarischer Wochenabschluss" }); return r && r.refus ? nein("nicht_moeglich", wort(r)) : { ok: true, kw }; },
    lnWocheZuWeg: async ({ kw, von: wer } = {}) => { const r = await (await pf()).kwOeffnen({ kw, von: wer, grund: RUECKNAHME }); return r && r.refus ? nein("nicht_moeglich", wort(r)) : { ok: true }; },
    [LNP_TUER.AUF]: async ({ kw, grund, von: wer } = {}) => { const r = await (await pf()).kwOeffnen({ kw, von: wer, grund }); return r && r.refus ? nein("nicht_moeglich", wort(r)) : { ok: true, am: txt(r.abschluss && r.abschluss.wiedereroeffnetAm) }; },
    lnWocheAufWeg: async ({ kw, ergebnis, von: wer } = {}) => { const { postfachRueckweg } = await import("../../ln/rueckweg1224.js"); try { await postfachRueckweg.kwOeffnungZuruecknehmen({ kw, am: ergebnis && ergebnis.am, von: wer, grund: RUECKNAHME }); return { ok: true }; } catch (e) { return nein("nicht_moeglich", txt(e && e.message)); } },
  };
}
