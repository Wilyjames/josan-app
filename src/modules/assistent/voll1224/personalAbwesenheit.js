// ============================================================
//  JOSAN · CONGÉS ET MALADIES (A6, 24.12.2026, ordre du Chef : « Josan programmé à fond ») : clé `josan:zwilling_eins_1223` (appelé par handelnBuero.js).
//  « Genehmige alle Urlaubsanträge vom Januar », « Lehne … ab: zu wenig Leute », « Storniere … », « Trag … ein », « Melde … krank ».
//  La carte montre chaque cas (jours, compte de congés avant → après, Schichten touchées, qui manque déjà) ; un seul « Ja » les fait tous, par les
//  portes de l'écran (abwesenheit/ohneSchirm1224.js), et le compte rendu nomme ce qui n'est pas passé. Sans le droit : aucun fait n'est lu, la
//  demande part au service qui décide. Le motif d'une absence ne se dit jamais d'une autre personne.
// ============================================================
import { ohneGrundOk } from "../../antraege/ohneGrund.js"; import { DROLE_LABEL } from "../../../lib/roles.js"; import { berlinTag, anzeigeTag } from "../../../lib/dates.js"; import { allEinsaetze } from "../../../lib/woche.js";
import { personenImSatz } from "../handelnEmpfaenger.js"; import { txt, klein, rufNeu, nein, RUECKNAHME, maVon, sdVon, stand, ohneEndpunkt } from "../handelnBueroHilfe.js"; import { schichten, schichtZeile } from "../handelnBueroMehr.js";
import { ausfallMotiveAn } from "../../lohn/ausfallMotiv1224.js"; import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js"; import { spanne, tage, kurz, namen, zeitImSatz, grundTrennen, eintragTrennen, personenLesen } from "./personalHilfe.js";

export const ABWESEND_TUER = Object.freeze({ ENTSCHEIDEN: "abwesenheitEntscheiden", EINTRAGEN: "abwesenheitEintragen" });
export const UNGELESEN = { halt: "Die Anträge sind nicht gelesen: Der Server hat zweimal nicht geantwortet. Es wird nichts geändert." };
/** Rien d'enregistré n'est pas « pas lu » : le premier Antrag d'une maison neuve doit pouvoir s'écrire. */
export const antraegeLesen = async (o) => (await selbstLesen(async () => { const l = await o.lesen.antraege(); return Array.isArray(l) ? l : stand("state:antraege", []); }, { gut: Array.isArray })).wert;
export const kern = () => import("../../abwesenheit/ohneSchirm1224.js");
/** 24.12.2026 (lohn:ausfall_motive_1224) : le motif dit, et ses heures par jour (« 6 Stunden »), 8 sans rien. */
const motivIm = (s) => { const m = ausfallMotiveAn() ? /\b(kurzarbeit|schlechtwetter)(?![\p{L}])/iu.exec(s) : null; return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : null; };
const stundenIm = (s) => { const m = /\b(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:stunden|std|h)\b/iu.exec(s), n = m ? +m[1].replace(",", ".") : 8; return n > 0 && n <= 24 ? n : 8; };
const gehZu = (view, text) => ({ porte: "gehZu", args: { ziel: view, view }, text });
const WORT = Object.freeze({ genehmigt: "genehmigen", abgelehnt: "ablehnen", storniert: "stornieren", eingereicht: "wieder öffnen" });
const GETAN = Object.freeze({ genehmigt: "Genehmigt", abgelehnt: "Abgelehnt", storniert: "Storniert", eingereicht: "Wieder offen", rueckfrage: "Nachgefragt" });
const was = (typen, n) => (typen.length > 1 ? (n === 1 ? "den Antrag" : `${n} Anträge`) : typen[0] === "krank" ? (n === 1 ? "die Krankmeldung" : `${n} Krankmeldungen`) : n === 1 ? "den Urlaub" : `${n} Urlaubsanträge`);

/** Sans le droit : au service qui décide, avec un « Ja » ; aucun Antrag n'est lu. */
export async function weitergeben(o, typ, k, verb = "entscheidet", ziel = null) {
  const an = ziel || k.werEntscheidet(typ, o.kontext.drole); if (!an) return { halt: "Dafür hat gerade kein Profil das Recht." }; const wer = DROLE_LABEL[an];
  const { josanRelaisAn } = await import("../../smart/relaisRepository.js"); if (!josanRelaisAn()) return { halt: `Das ${verb} die Abteilung ${wer}. Dein Profil darf das nicht.` };
  const s = txt(o.satz), frage = `Bitte prüfen: ${ohneEndpunkt(o.satz)}`;   // « bis 15.01. » : der Punkt gehört zum Datum
  return { zeilen: [["An", wer], ["Text", frage]], offen: [`Das ${verb} nicht dein Profil. Wily gibt es weiter; die Antwort kommt zu dir zurück.`], schritt: { porte: "abteilungFragen", args: { an, frage, profil: o.kontext.drole }, text: `An ${wer} weitergeben` } };
}
/** Qui manque déjà ces jours-là : les noms, jamais pourquoi. */
export async function auchWeg(roh, ohne, v) {
  const { antragInKraft } = await import("../../zeitbefund/adapter.js"), l = roh.filter((x) => x && !x.deletedAt && antragInKraft(x) && ["urlaub", "krank", "abwesend"].includes(x.typ) && !ohne.includes(klein(x.name)) && tage(x).von <= v.bis && tage(x).bis >= v.von);
  return [...new Set(l.map((x) => txt(x.name)))];
}
/** (antrag) → l'aperçu du compte de l'écran « Anträge » (useUrlaubVorschau.js, mêmes entrées). */
async function kontoVorschau(o, roh) {
  const lage = o.lesen.urlaubLage ? await o.lesen.urlaubLage() : await (async () => {
    const [{ verwaltungRepository }, { sGetStand }, { urlaubArbeitMitIstAn }] = await Promise.all([import("../../verwaltung/repository.js"), import("../../../lib/storage.js"), import("../../../lib/lohnSchalter1117b1.js")]);
    const [vw, b, i] = await Promise.all([verwaltungRepository.uebersicht().catch(() => null), sGetStand("state:buero", []), urlaubArbeitMitIstAn() ? sGetStand("state:ist", {}) : null]);
    return vw && !vw.ohneWert && !b.gefallen ? { vw, buero: Array.isArray(b.wert) ? b.wert : [], ist: i && !i.gefallen ? i.wert : null } : null; })();
  const [{ urlaubGenehmigungVorschau }, { belegteTageAusFakten }, { urlaubAnspruchStandardFest }, { feiertageZeitraum, feiertageFuerKonto, maVonAntrag }] = await Promise.all([import("../../abwesenheit/urlaubGenehmigung.js"), import("../../verwaltung/logic.js"), import("../../verwaltung/urlaubSaisieFest.js"), import("../../abwesenheit/wirkung.js")]);
  const sd = sdVon(o.welt), data = o.welt && o.welt.data;
  return (a) => {
    if (!a || a.typ !== "urlaub") return null; if (!lage) return { art: "nichtGelesen" };
    const m = maVonAntrag(a, sd), konto = m ? (lage.vw.urlaubKonto || {})[m.id] || null : null;
    const belegtDurch = konto ? belegteTageAusFakten({ ma: m, konto, antraege: roh, buero: lage.buero, schulungen: lage.vw.schulungen || [], feiertage: feiertageFuerKonto(sd, konto), einsaetze: data && Array.isArray(data.weeks) ? allEinsaetze(data) : null, ist: lage.ist }) : null;
    return urlaubGenehmigungVorschau({ antrag: a, konto, standard: m ? urlaubAnspruchStandardFest(m, konto && konto.jahr) : null, feiertage: feiertageZeitraum(sd, a.von, a.bis || a.von), belegtDurch, ma: m, now: o.jetzt });
  };
}
/** Plusieurs congés de la même personne : le compte se lit après TOUS, pas chacun seul. */
async function kontoZeilen(l, vorschau) {
  const { vorschauZeile } = await import("../../abwesenheit/urlaubGenehmigung.js"), je = new Map(), aus = new Map(); let minus = false;
  for (const a of l) {
    const v = vorschau(a); if (!v) continue; const k = txt(a.maId) || klein(a.name), da = je.get(k) || 0; const z = v.art === "anrechenbar" && v.nachher != null && da ? { ...v, vorher: v.vorher - da, nachher: v.nachher - da, insMinus: v.nachher - da < 0 } : v;
    if (v.art === "anrechenbar") je.set(k, da + (v.tage || 0)); if (z.insMinus) minus = true; aus.set(a.id, vorschauZeile(z));
  }
  return { zeile: (a) => aus.get(a.id) || "", minus };
}

const typenIm = (s) => (/\burlaub/iu.test(s) ? ["urlaub"] : /\bkrank|\bau\b/iu.test(s) ? ["krank"] : ["urlaub", "krank"]);
const statusIm = (s) => (/^(?:bitte\s+)?(?:genehmig|bewillig|bestätig)/iu.test(s) ? "genehmigt" : /^(?:bitte\s+)?lehn/iu.test(s) ? "abgelehnt" : /^(?:bitte\s+)?(?:öffne|mach|nimm\b.*\bentscheidung)/iu.test(s) ? "eingereicht" : "storniert");
const BEISPIEL = Object.freeze({ abgelehnt: (n, w) => `Lehne ${w} von ${n} ab: zu wenig Leute in dieser Woche`, storniert: (n, w) => `Storniere ${w} von ${n}: kommt doch zur Arbeit`, eingereicht: (n, w) => `Öffne ${w} von ${n} wieder: falscher Zeitraum` });

/** S2 25.12.2026 : « alle mit einem Tag », « alle bis zu drei Tagen » : nur diese. Vorher ging der Zusatz verloren und der Antrag über fünf Tage wurde mitgenehmigt. → { passt(Tage), wort } oder `null`. */
export function dauerIm(kopf) {
  const Z = { ein: 1, eine: 1, einen: 1, einem: 1, zwei: 2, drei: 3, vier: 4, "fünf": 5, sechs: 6, sieben: 7 }, m = /(?:\b|\B(?=[äöüÄÖÜ]))(?:(bis\s+zu|höchstens|maximal|unter|weniger\s+als|länger\s+als|mehr\s+als|über|ab|mindestens)\s+|(?:mit|nur|von|für|über|die)\s+(?:nur\s+)?)(eine[mn]?|ein|zwei|drei|vier|fünf|sechs|sieben|\d{1,2})\s+(?:einzelne[nr]?\s+)?tage?n?(?!\p{L})/iu.exec(kopf); if (!m) return null;
  const n = Z[klein(m[2])] || Number(m[2]), art = klein(m[1] || ""), t = `${n === 1 ? "einen Tag" : `${n} Tage`}`; return /^(?:bis|höch|max)/u.test(art) ? { passt: (x) => x <= n, wort: `höchstens ${t}` } : /^(?:unter|weniger)/u.test(art) ? { passt: (x) => x < n, wort: `weniger als ${t}` } : /^(?:länger|mehr|über)/u.test(art) ? { passt: (x) => x > n, wort: `mehr als ${t}` } : /^(?:ab|mind)/u.test(art) ? { passt: (x) => x >= n, wort: `mindestens ${t}` } : { passt: (x) => x === n, wort: `genau ${t}` };
}
const tageZahl = (a) => { const t = tage(a); return Math.round((Date.parse(`${txt(t.bis).slice(0, 10)}T12:00:00Z`) - Date.parse(`${txt(t.von).slice(0, 10)}T12:00:00Z`)) / 864e5) + 1; };
export async function entscheidenLesen(o) {
  const { kopf, grund } = grundTrennen(o.satz), status = statusIm(kopf), k = await kern(), drole = o.kontext.drole, typen = typenIm(kopf), darf = typen.filter((t) => k.darfAbwesenheitEntscheiden(drole, t));
  if (!darf.length) return weitergeben(o, typen[0], k); const p = personenLesen(kopf, o.welt); if (p.halt) return p;
  const roh = await antraegeLesen(o); if (!Array.isArray(roh)) return UNGELESEN; const { antragWartetAufEntscheidung } = await import("../../antraege/logic.js"), heute = berlinTag(o.jetzt), v = zeitImSatz(kopf, o.welt, o.jetzt);
  const alle = /\balle[nrs]?\b|\bsämtliche/iu.test(kopf), ohne = alle && /\b(?:außer|ausser|bis\s+auf|ohne|nur\s+nicht|aber\s+nicht)\b/iu.test(kopf) ? p.personen : [], leute = ohne.length ? [] : p.personen, dauer = alle ? dauerIm(kopf) : null, meine = (a) => (!dauer || dauer.passt(tageZahl(a))) && !ohne.some((x) => (txt(a.maId) && x.maId ? txt(a.maId) === x.maId : klein(x.name) === klein(a.name))) && (!leute.length || leute.some((x) => (txt(a.maId) && x.maId ? txt(a.maId) === x.maId : klein(x.name) === klein(a.name))));
  const da = roh.filter((a) => a && darf.includes(a.typ) && !a.deletedAt && a.von && meine(a) && (!v || (tage(a).von <= v.bis && tage(a).bis >= v.von))).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
  const offen = da.filter((a) => antragWartetAufEntscheidung(a.status)), kuenftig = (s) => da.filter((a) => s.includes(a.status) && (v || tage(a).bis >= heute));
  let l = status === "genehmigt" ? (offen.length || !leute.length ? offen : kuenftig(["abgelehnt"])) : status === "abgelehnt" ? (offen.length || !leute.length ? offen : kuenftig(["genehmigt"])) : status === "storniert" ? kuenftig(["genehmigt"]) : kuenftig(["genehmigt", "abgelehnt"]);
  const einWort = typen.length > 1 ? "Antrag" : typen[0] === "krank" ? "Krankmeldung" : "Urlaub", von = leute.length ? ` von ${namen(leute.map((x) => x.name))}` : "", zeit = v ? ` (${v.monat || spanne(v)})` : "";
  if (!l.length) return { halt: status === "genehmigt" || status === "abgelehnt" ? `Es wartet ${einWort === "Krankmeldung" ? "keine" : "kein"} ${einWort === "Urlaub" ? "Urlaubsantrag" : einWort}${von} auf eine Entscheidung${zeit}${dauer ? ` (${dauer.wort})` : ""}.` : `Es gibt ${einWort === "Krankmeldung" ? "keine" : "keinen"} ${status === "storniert" ? "genehmigte" : "entschiedene"}${einWort === "Krankmeldung" ? "" : "n"} ${einWort}${von}${v ? zeit : " ab heute"}.` };
  const zeig = (a) => `${txt(a.name)}, ${spanne(tage(a))}`, nur = [...(dauer ? [["Nur Anträge über", dauer.wort]] : []), ...(ohne.length ? [["Nicht dabei", namen(ohne.map((x) => x.name))]] : [])];
  if (l.length > 1 && !alle && !v && (!leute.length || leute.some((x) => l.filter((a) => klein(a.name) === klein(x.name)).length > 1))) return { halt: `Das sind mehrere: ${kurz(l.map(zeig))}. Nenn die Person oder die Tage, oder sag „alle“.`, zeilen: [["Gefunden", String(l.length)]] };
  const offenText = [];
  if (status === "genehmigt" || status === "abgelehnt") {   // la pièce se regarde avant de décider, comme à l'écran (« 📎 zuerst öffnen »)
    const au = l.filter((a) => a.fileId && antragWartetAufEntscheidung(a.status)); l = l.filter((a) => !au.includes(a));
    if (au.length && !l.length) return { zeilen: [["Antrag", kurz(au.map(zeig))]], offen: ["Hier liegt ein Dokument bei. Bitte sieh es zuerst an."], schritt: gehZu("antr", "Die Anträge öffnen; das Dokument ansehen und dort entscheiden") };
    if (au.length) offenText.push(`Mit Dokument, bitte zuerst ansehen: ${kurz(au.map(zeig))}`);
  }
  if (status === "genehmigt") {
    const { abwesenheitUeberschneidung } = await import("../../abwesenheit/logic.js"), doppelt = [], bleibt = [];
    for (const a of l) (((x) => x && x.inKraft)(abwesenheitUeberschneidung([...roh, ...bleibt.map((b) => ({ ...b, id: `${b.id}#`, status: "genehmigt" }))], a, { ignoriereId: a.id })) ? doppelt : bleibt).push(a);
    if (doppelt.length) offenText.push(`Diese Tage sind schon eingetragen, bitte selbst klären: ${kurz(doppelt.map(zeig))}`); l = bleibt; if (!l.length) return { halt: offenText.pop(), offen: offenText };
  }
  const ohneGrund = status === "abgelehnt" && !grund && l.every((a) => ohneGrundOk(a.typ)), zeilen = [...nur, ["Grund", ohneGrund ? "keiner angegeben" : grund]].filter(([, g]) => g);
  if (status !== "genehmigt" && !grund && !ohneGrund) return { zeilen: [[l.length === 1 ? "Antrag" : `Anträge (${l.length})`, kurz(l.map(zeig), 12)]], halt: `Zum ${status === "abgelehnt" ? "Ablehnen" : status === "storniert" ? "Stornieren" : "Öffnen"} fehlt der Grund. Zum Beispiel: ${BEISPIEL[status](txt(l[0].name), einWort === "Urlaub" ? "den Urlaub" : einWort === "Krankmeldung" ? "die Krankmeldung" : "den Antrag")}` };
  const zu = []; for (const a of l) if ((status === "genehmigt") !== (a.status === "genehmigt")) { const z = await k.monatsFrage({ von: a.von, bis: a.bis, drole, grund }); if (z) zu.push([a, z]); }
  if (zu.length) { const [a, z] = zu[0]; l = l.filter((x) => !zu.some(([y]) => y === x)); const t = `${kurz(zu.map(([x]) => zeig(x)))}: ${z.text}${z.mitGrund ? ". Mit einem Grund geht es, zum Beispiel: … wegen Nachtrag" : ""}`; if (!l.length) return { halt: t, zeilen: [["Zeitraum", spanne(tage(a))]] }; offenText.push(t); }
  const konto = status === "genehmigt" ? await kontoZeilen(l, await kontoVorschau(o, roh)) : null, schicht = (a) => schichten(o, a.name, tage(a).von, tage(a).bis);
  if (konto && konto.minus) offenText.push("Achtung: das Urlaubskonto geht ins Minus.");
  if (l.length === 1) {
    const a = l[0], t = tage(a), weg = await auchWeg(roh, [klein(a.name)], t); zeilen.unshift(["Person", txt(a.name)], ["Zeitraum", spanne(t)], ...(konto && konto.zeile(a) ? [["Urlaubskonto", konto.zeile(a)]] : []), schichtZeile(schicht(a)), ...(status === "genehmigt" ? [["Gleichzeitig abwesend", weg.length ? kurz(weg) : "niemand"]] : []));
    if (status === "genehmigt" && a.typ === "krank") { const kk = (await selbstLesen(() => k.istKonflikte(a, o.welt.data))).wert; if (kk === null) offenText.push("Ob an diesen Tagen schon Zeiten stehen, ist nicht gelesen."); else if (kk.length) offenText.push(`An ${kk.length === 1 ? "einem Tag" : `${kk.length} Tagen`} stehen schon Zeiten. Sie gehen zurück auf „offen“, bis die Lohnabteilung entscheidet.`); }
    if (status === "genehmigt" && a.typ === "urlaub" && t.von < heute) offenText.push("Der Urlaub beginnt vor heute. An Tagen mit Arbeit zählt die Arbeit.");
  } else zeilen.unshift([`Anträge (${l.length})`, v ? v.monat || spanne(v) : "alle offenen"], ...l.map((a) => { const n = schicht(a).length, z = konto ? konto.zeile(a) : ""; return [txt(a.name), [spanne(tage(a)), z, n ? `${n} ${n === 1 ? "Schicht" : "Schichten"}` : ""].filter(Boolean).join(" · ")]; }));
  // Règle de l'utilisateur, 24.12. : Wily n'exécute une approbation que si la personne qui a le droit l'a décidée ; son « Ja » est cette décision, et la carte le dit.
  if (status === "genehmigt") offenText.push(`Du entscheidest: Mit „Ja“ genehmigst du ${was([...new Set(l.map((a) => a.typ))], l.length)}.`);
  if (status === "genehmigt" && l.some((a) => schicht(a).length)) offenText.push("Die Schichten bleiben im Plan, bis die Einsatzleitung sie freigibt. Sie bekommt eine Nachricht."); else if (status !== "genehmigt") offenText.push(l.length === 1 ? "Die Person bekommt eine Nachricht." : "Jede Person bekommt eine Nachricht.");
  return { zeilen, offen: offenText, schritt: { porte: ABWESEND_TUER.ENTSCHEIDEN, args: { status, grund, profil: drole, faelle: l.map((a) => ({ id: a.id, erwartet: a.status, name: txt(a.name), ab: tage(a).von, bis: tage(a).bis })) }, text: l.length === 1 ? `${gross(was([l[0].typ], 1))} von ${txt(l[0].name)} ${WORT[status]}` : `${was([...new Set(l.map((a) => a.typ))], l.length)} ${WORT[status]}` } };
}
const gross = (s) => s[0].toUpperCase() + s.slice(1);
/** « Bereite die Genehmigung eines Urlaubs vor » : la plus ancienne demande qui attend, avec la même carte et le même « Ja » que « Genehmige … ». */
async function vorbereitenLesen(o) {
  const k = await kern(); if (!k.darfAbwesenheitEntscheiden(o.kontext.drole, "urlaub")) return weitergeben(o, "urlaub", k);   // sans le droit : aucun Antrag n'est lu ni nommé
  const p = personenLesen(o.satz, o.welt); if (p.halt) return p; const roh = await antraegeLesen(o); if (!Array.isArray(roh)) return UNGELESEN; const { antragWartetAufEntscheidung } = await import("../../antraege/logic.js");
  const l = roh.filter((a) => a && a.typ === "urlaub" && !a.deletedAt && a.von && antragWartetAufEntscheidung(a.status) && (!p.personen.length || p.personen.some((x) => (txt(a.maId) && x.maId ? txt(a.maId) === x.maId : klein(x.name) === klein(a.name))))).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
  if (!l.length) return { halt: "Kein Urlaubsantrag wartet auf eine Entscheidung." }; const a = l[0], t = tage(a), r = await entscheidenLesen({ ...o, satz: `Genehmige den Urlaub von ${txt(a.name)} vom ${anzeigeTag(t.von)} bis ${anzeigeTag(t.bis)}` });
  return { ...r, zeilen: [...(l.length > 1 ? [["Offen", `${l.length} Anträge, das ist der nächste`]] : []), ...(r.zeilen || [])] };
}

/** Z0 24.12 (examen, passage 2) : « Dario raus morgen, er ist krank, nimm Cleo dafür » inscrivait la maladie pour Dario ET pour Cleo. Qui remplace n'est pas malade : ce bout de phrase sort de la lecture, et la carte dit que l'Ersatz n'est pas encore planifié. */
const ERSATZ_TEIL = [/(?:^|[,;.]|\s(?:und|dann|also))\s*(?:(?:bitte|dann|also)\s+)*(?:nimm|nehmt?|setz\p{L}*|hol\p{L}*|plan\p{L}*|schick\p{L}*|frag\p{L}*)\s+[^,;.]*\b(?:dafür|stattdessen|ersatz|rein|ein|an seiner stelle|an ihrer stelle)(?![\p{L}])[^,;.]*/iu,
  /(?:^|[,;.]|\s(?:und|dann))\s*(?:(?:dafür|stattdessen|als ersatz|ersatz(?:\s+ist)?|vertretung(?:\s+ist)?)\s+)[^,;.]+/iu, /(?:[,;.]|\s(?:und|dann|dafür))\s*[^,;.]*(?:\b|\B(?=[äöüÄÖÜ]))(?:springt|übernimmt|vertritt|ersetzt)(?![\p{L}])[^,;.]*/iu];
function ersatzTrennen(kopf, welt) {
  for (const re of ERSATZ_TEIL) { const m = re.exec(kopf); if (!m) continue; const rest = `${kopf.slice(0, m.index)} ${kopf.slice(m.index + m[0].length)}`.replace(/\s+/gu, " ").trim(), e = personenImSatz(m[0], maVon(welt)).personen, da = personenImSatz(rest, maVon(welt)).personen; if (e.length && da.length) return { kopf: rest, ersatz: e.map((x) => x.name) }; }
  return { kopf, ersatz: [] };
}

/** Die Karte « Krankmeldung » bleibt krank, auch wenn der Satz das Wort nicht trägt (« liegt flach ») : ihr « Ja » trug sonst einen genehmigten Urlaub ein (Z0 25.12). */
const krankLesen = (o) => eintragenLesen({ ...o, typ: "krank" });
async function eintragenLesen(o) {
  const { kopf: ganz, grund } = eintragTrennen(o.satz, o.jetzt), { kopf, ersatz } = ersatzTrennen(ganz, o.welt), typ = o.typ || (/krank|\bau\b/iu.test(kopf) ? "krank" : "urlaub"), k = await kern(), drole = o.kontext.drole;
  if (!k.darfAbwesenheitErfassen(drole)) return weitergeben(o, typ, k, "macht"); if (typ === "urlaub" && /\b(?:halbe[nrsm]?|ein\s+halber)\s+(?:urlaubs)?tag|\bhalbtags\b/iu.test(kopf)) return { halt: "Halbe Urlaubstage kennt die App nicht. Ein ganzer Tag geht, oder du kürzt die Schicht im Plan." }; const p = personenLesen(kopf, o.welt); if (p.halt) return p; const v = zeitImSatz(kopf, o.welt, o.jetzt) || (ersatz.length ? zeitImSatz(ganz, o.welt, o.jetzt) : null), leute = p.personen;
  const zeilen = [...(leute.length ? [[leute.length === 1 ? "Person" : "Personen", namen(leute.map((x) => x.name))]] : []), ...(v ? [["Zeitraum", spanne(v)]] : [])];
  if (!leute.length || !v || v.monat) return { halt: `Wily braucht ${[!leute.length && "die Person", (!v || v.monat) && "die Tage"].filter(Boolean).join(" und ")}. Zum Beispiel: ${typ === "krank" ? "Melde Max Muster von heute bis Freitag krank" : "Trag für Max Muster Urlaub ein, vom 04.01. bis 08.01."}`, zeilen };
  const roh = await antraegeLesen(o); if (!Array.isArray(roh)) return { ...UNGELESEN, zeilen }; const { abwesenheitUeberschneidung, ueberschneidungWort, ueberschneidungZeitraum } = await import("../../abwesenheit/logic.js");
  const motiv = typ === "urlaub" ? motivIm(kopf) : null, std = motiv ? stundenIm(kopf) : null, art = motiv || (typ === "urlaub" && /\bunbezahlt/iu.test(kopf) ? "Unbezahlt frei" : typ === "urlaub" && /\b(?:fort|weiter)bildung/iu.test(kopf) ? "Fortbildung" : ""), offen = [], l = [];
  for (const x of leute) { const f = abwesenheitUeberschneidung(roh, { typ, name: x.name, maId: x.maId || null, von: v.von, bis: v.bis }); if (f) offen.push(`${x.name}, ${ueberschneidungZeitraum(f)}: ${ueberschneidungWort(f)}`); else l.push(x); }
  if (!l.length) return { halt: offen.join(" · "), zeilen }; const sofort = k.darfAbwesenheitEntscheiden(drole, typ);
  if (sofort) { const z = await k.monatsFrage({ von: v.von, bis: v.bis, drole, grund }); if (z) return { halt: `${z.text}${z.mitGrund ? ". Mit einem Grund geht es, zum Beispiel: … wegen Nachtrag" : ""}`, zeilen }; }
  const muster = (x) => ({ id: `neu:${x.maId || x.name}`, typ, name: x.name, maId: x.maId || null, von: v.von, bis: v.bis, status: "eingereicht", ...(art ? { art } : {}) }), konto = typ === "urlaub" && sofort ? await kontoZeilen(l.map(muster), await kontoVorschau(o, roh)) : null;
  if (art) zeilen.push(["Art", motiv ? `${motiv} (zahlt die Firma nicht)` : art]); if (motiv) zeilen.push(["Stunden je Tag", String(std).replace(".", ",")]); if (l.length === 1) { const z = konto ? konto.zeile(muster(l[0])) : ""; if (z) zeilen.push(["Urlaubskonto", z]); zeilen.push(schichtZeile(schichten(o, l[0].name, v.von, v.bis))); } else for (const x of l) { const n = schichten(o, x.name, v.von, v.bis).length, z = konto ? konto.zeile(muster(x)) : ""; zeilen.push([x.name, [z, n ? `${n} ${n === 1 ? "Schicht" : "Schichten"}` : "keine Schicht"].filter(Boolean).join(" · ")]); }
  if (typ === "urlaub") { const weg = await auchWeg(roh, l.map((x) => klein(x.name)), v); zeilen.push(["Gleichzeitig abwesend", weg.length ? kurz(weg) : "niemand"]); } if (grund) zeilen.push(["Notiz", grund]);
  if (konto && konto.minus) offen.push("Achtung: das Urlaubskonto geht ins Minus."); if (typ === "urlaub" && !motiv && v.von < berlinTag(o.jetzt)) offen.push("Der Urlaub beginnt vor heute. An Tagen mit Arbeit zählt die Arbeit.");
  offen.push(sofort ? (typ === "urlaub" ? `Du entscheidest: Mit „Ja“ ist ${motiv ? "die Abwesenheit" : "der Urlaub"} eingetragen und genehmigt. ${l.length === 1 ? "Die Person bekommt" : "Alle bekommen"} eine Nachricht.` : "Das gilt sofort, und die Person bekommt eine Nachricht.") : `Das wartet danach auf die Entscheidung: ${DROLE_LABEL[k.werEntscheidet(typ, drole)] || "Geschäftsführung"}. Zurücknehmen kann es danach auch nur diese Stelle.`); if (typ === "krank" && v.von === v.bis) offen.push(`Nur für den ${anzeigeTag(v.von)}. Dauert es länger, nenn auch das Ende.`);
  if (ersatz.length) offen.push(`${namen(ersatz)} ist damit noch nicht als Ersatz geplant. Das machst du danach im Wochenplan.`);
  const lauf = rufNeu(); return { zeilen, offen, schritt: { porte: ABWESEND_TUER.EINTRAGEN, args: { typ, ab: v.von, bis: v.bis, notiz: grund, art, ...(motiv ? { std } : {}), profil: drole, faelle: l.map((x, i) => ({ id: `${lauf}${i ? `x${i}` : ""}`, maId: x.maId || null, name: x.name })) }, text: `${typ === "krank" ? "Krankmeldung" : motiv || "Urlaub"} für ${namen(l.map((x) => x.name))} eintragen${sofort && typ === "urlaub" ? " und genehmigen" : ""}, ${spanne(v)}` } };
}

// ---- les portes ---------------------------------------------------------------
/** Chaque cas l'un après l'autre ; ce qui est passé reste, ce qui ne l'est pas est nommé. */
async function jeFall(faelle, { von, bis, wort }, tun) {
  const [{ abwesenheitDaten, schirmeNachlesen }, { urteil, ANTWORT_FEHLT }, { spurJetzt }] = await Promise.all([kern(), import("../../../lib/assistent/antwortFehlt.js"), import("../../../lib/antwortSpur.js")]);
  let data; try { data = await abwesenheitDaten(von, bis); } catch (e) { return nein("nicht_gelesen", txt(e && e.message)); }
  const getan = [], weg = [], unklar = [], worte = [], viele = faelle.length > 1;
  for (const f of faelle) {
    const ab = spurJetzt(); try { const r = await tun(f, data); if (!r.ok) { weg.push([f.name, r.text]); continue; } getan.push({ id: f.id, name: f.name, vorher: r.vorher || null, nachher: r.nachher.status }); if (r.worte.length) worte.push(viele ? `${f.name}: ${r.worte.join(", ")}` : r.worte.join(" · ")); }
    catch (e) { const u = urteil(e, ab); if (u.art === "nein") weg.push([f.name, txt(e && e.message) || "abgelehnt"]); else unklar.push(f.name); }
  }
  await schirmeNachlesen(); const fertig = getan.length ? `${wort}: ${namen(getan.map((g) => g.name))}` : "", nicht = weg.length ? (viele ? `Nicht geändert: ${weg.map(([n, t]) => `${n} (${t.replace(/[\s.]+$/u, "")})`).join(", ")}` : weg[0][1]) : "";
  if (unklar.length) return { ...nein(ANTWORT_FEHLT.code, [fertig, `Nicht bestätigt: ${namen(unklar)}`, nicht].filter(Boolean).join(" · ") + `. ${ANTWORT_FEHLT.text}`), getan, teil: getan.length > 0 };
  if (weg.length) return { ...nein("nicht_alles", [fertig, nicht, ...worte].filter(Boolean).join(" · ")), getan, teil: getan.length > 0 };
  return { ok: true, getan, hinweis: worte.join(" · ") || null };
}
const rand = (faelle) => ({ von: faelle.map((f) => f.ab).sort()[0], bis: faelle.map((f) => f.bis).sort().at(-1) });
export const abwesenheitTueren = () => ({
  [ABWESEND_TUER.ENTSCHEIDEN]: async ({ faelle = [], status, grund = "", profil, vorschlag = null } = {}) => { const k = await kern(); return jeFall(faelle, { ...rand(faelle), wort: GETAN[status] }, (f, data) => k.entscheideAbwesenheit({ id: f.id, status, grund, vorschlag, erwartet: f.erwartet, drole: profil, data })); },
  abwesenheitEntscheidenZurueck: async ({ faelle = [], profil, ergebnis } = {}) => {
    const getan = ((ergebnis && ergebnis.getan) || []).filter((g) => g.vorher && g.vorher !== g.nachher); if (!getan.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const k = await kern(), je = new Map(faelle.map((f) => [f.id, f]));
    return jeFall(getan.map((g) => ({ ...je.get(g.id), ...g })), { ...rand(getan.map((g) => je.get(g.id))), wort: "Zurückgenommen" }, (f, data) => k.entscheideAbwesenheit({ id: f.id, status: f.vorher, grund: RUECKNAHME, erwartet: f.nachher, drole: profil, data }));
  },
  [ABWESEND_TUER.EINTRAGEN]: async ({ faelle = [], typ, ab, bis, notiz = "", art = "", std = null, profil } = {}) => { const k = await kern(); return jeFall(faelle, { von: ab, bis, wort: "Eingetragen" }, (f, data) => k.erfasseAbwesenheit({ id: f.id, typ, maId: f.maId, name: f.name, von: ab, bis, notiz, art, std, drole: profil, data })); },
  abwesenheitEintragenZurueck: async ({ ab, bis, profil, ergebnis } = {}) => {
    const getan = (ergebnis && ergebnis.getan) || []; if (!getan.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const k = await kern();
    return jeFall(getan, { von: ab, bis, wort: "Zurückgenommen" }, (f, data) => k.entscheideAbwesenheit({ id: f.id, status: "storniert", grund: RUECKNAHME, erwartet: f.nachher, drole: profil, data }));
  },
});

// ---- les phrases ---------------------------------------------------------------
const BITTE = "^(?:bitte\\s+)?", URLAUB = "urlaub(?!s?(?:tag|konto|konten|anspruch|art|liste|plan))", DING = `\\b.*(?:\\b(?:[\\p{L}]*${URLAUB}|krankmeldung|krankschreibung|abwesenheit(?:en)?(?![\\p{L}])))`, re = (verben, rest) => new RegExp(`${BITTE}(?:${verben})${rest}`, "iu");
/** « Lehn die Aufgabe „Urlaub planen“ ab » appartient aux tâches. */
const passt = (s) => !/\b(?:aufgabe|abweichung|frist|erinnerung|schulung|mein(?:en?|e[nrms])?)\b/iu.test(grundTrennen(s).kopf);
const IST_KRANK = /^(?!(?:wer|wie|wann|warum|was|welche\p{L}*|ist|sind|hat|wo|ob|wenn|falls|seit|sag\p{L}*|schick\p{L}*|frag\p{L}*|plane?|such\p{L}*|find\p{L}*|zeig\p{L}*)\b).*\s(?:ist|sind|hat\s+sich|haben\s+sich|meldet\s+sich|bleibt)\s.*\bkrank(?:gemeldet)?\b[^?]*$/iu;
const ANSICHT = ["antr", "urlaubverw", "abwesenheiten"];   // pour « vorbereitet » seulement ; le droit se juge dans `lesen`, par la même règle que l'écran
const g = (id, titel, muster, lesen, mehr = {}) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, schirme: ANSICHT, passt, re: muster, lesen, ...mehr });
export const ABWESENHEIT_GESTEN = Object.freeze([
  g("motiv_eintragen", "Kurzarbeit oder Schlechtwetter eintragen", re("trag\\S*|erfass\\S*|buch\\S*", "\\b.*\\b(?:kurzarbeit|schlechtwetter)(?![\\p{L}])"), eintragenLesen, { passt: (s) => ausfallMotiveAn() && passt(s) }),
  g("urlaub_entscheiden", "Antrag entscheiden", re("genehmig\\S*|bewillig\\S*|bestätig\\S*|lehn\\S*", DING), entscheidenLesen),
  g("urlaub_oeffnen", "Entscheidung zurücknehmen", new RegExp(`${BITTE}(?:(?:öffne|mach\\S*)${DING}.*\\b(?:wieder|erneut)\\b|nimm\\b.*\\bentscheidung${DING}.*\\bzurück\\b)`, "iu"), entscheidenLesen),
  g("urlaub_stornieren", "Antrag stornieren", re("stornier\\S*|widerruf\\S*|lösch\\S*|streich\\S*|nimm", DING), entscheidenLesen),
  g("krank_eintragen", "Krankmeldung eintragen", re("(?:trag\\S*|erfass\\S*|meld\\S*|buch\\S*)", "\\b.*\\bkrank"), krankLesen, { passt: (s) => passt(s) && !/^(?:bitte\s+)?meld\S*\s+(?:mich|uns)\b/iu.test(s) }),
  g("krank_gesagt", "Krankmeldung eintragen", IST_KRANK, krankLesen, { passt: (s, welt) => passt(s) && !personenLesen(grundTrennen(s).kopf, welt).halt && personenLesen(grundTrennen(s).kopf, welt).personen.length > 0 && maVon(welt).length > 0 }),
  g("urlaub_vorbereiten", "Urlaub genehmigen", re("bereite", "\\b.*\\burlaub"), vorbereitenLesen),
  g("urlaub_kurz", "Urlaub eintragen", /^(?:bitte\s+)?(?:[\p{L}]*urlaub|krankmeldung)\s+für\s+[^?]*$/iu, eintragenLesen, { passt: (s, welt) => { if (!passt(s)) return false; const { kopf } = grundTrennen(s); return personenLesen(kopf, welt).personen?.length > 0 && !!zeitImSatz(kopf, welt, new Date()); } }),
  g("urlaub_eintragen", "Urlaub eintragen", re("trag\\S*|erfass\\S*|gib|beantrag\\S*|buch\\S*", `\\b.*\\b[\\p{L}]*${URLAUB}`), eintragenLesen),
]);
