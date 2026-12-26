// JOSAN HANDELN 16 (A4, 24.12.2026, ordre du Chef : « tout bouton peut être dit ») — les Tankbelege : ablehnen, freigeben, wieder öffnen, als verloren melden, nach dem Kilometerstand fragen, den doppelten entscheiden, aus dem Papierkorb holen.
// Les mêmes portes et les mêmes gardes que LeitstandBelege.jsx : la pièce se regarde avant, un refus a son motif de la liste, un mois clos refuse. Wily n'envoie rien à Lexoffice, jamais.
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { txt, klein, nein, maVon, RUECKNAHME } from "../handelnBueroHilfe.js";
import { holen, frisch, schreiben, recht, GEAENDERT } from "./rsLesen.js"; import { eine, euro } from "./geldHilfe.js"; import { antwortBauen } from "./rechnen.js";

import { teilIm, hatTeile, teilePlan, teileTueren } from "./rsKraftTeile.js";
const repo = async () => (await import("../../kraftstoff/repository.js")).kraftstoffRepository;
const A = "(?:^|[\\s,„\"(])", Z = "(?![\\p{L}])", re = (s) => new RegExp(A + "(?:" + s + ")" + Z, "iu");
const rein = (s) => txt(s).replace(/[.!]+$/u, "");

// ---- lire ce qui est dit ---------------------------------------------------------------
const BELEG = re("(?:tank|sprit|benzin|diesel)?(?:beleg|belege|belegs|belegen|quittung|quittungen|bon|bons|kassenbon|kassenbons|zettel)");
const FREMD = re("lex(?:office|ware)?\\p{L}*|(?:leistungs|ausbildungs|sozial|steuer)\\p{L}*|krank\\p{L}*|lohn\\p{L}*|gehalt\\p{L}*|anfrage\\p{L}*|material\\p{L}*|rechnung\\p{L}*");
const FRAGE = /\?\s*$|^(?:bitte\s+)?(?:wer|wie|was|wann|wo|welche\p{L}*|wieviele?|warum|wieso|ist|is|sind|hat|haben|kann|darf|muss|wurde\p{L}*|zeig\p{L}*|schreib\p{L}*|schick\p{L}*|sag|informier\p{L}*|erinner\p{L}*)(?!\p{L})/iu;
const VORN = (v, h) => `(?:bitte\\s+)?(?:${v})${Z}.*\\s(?:${h})`;
const NEIN_WORT = new RegExp(`${A}(?:ablehnen|abzulehnen|zurückweisen|zurückgeben|zurückschicken|nicht\\s+(?:annehmen|akzeptieren|anerkennen|freigeben|genehmigen))${Z}|^${VORN("lehne?|weise?|gib|gebe?", "ab|zurück")}${Z}`, "iu");
const JA_WORT = new RegExp(`${A}(?:freigeben|genehmigen|bestätigen|annehmen|akzeptieren|übernehmen|anerkennen|durchwinken)${Z}|^(?:bitte\\s+)?(?:genehmig|bestätig|akzeptier|übernimm|erkenn|prüf)\\p{L}*${Z}|^${VORN("gib|gebe?|nimm|winke?", "frei|an|durch")}${Z}|${A}(?:passt|ist\\s+(?:ok|okay|in\\s+ordnung|richtig))$`, "iu");
const VERLOREN = re("verloren|verlust|belegverlust|weg|verschwunden|nicht\\s+mehr\\s+(?:da|auffindbar)|unauffindbar"), WEGWORT = re("(?:tank)?belegverlust\\p{L}*");
const DOPPELT = re("doppelt\\p{L}*|doppelbeleg\\p{L}*|zweiten?|zweite[rs]?"), GELOESCHT = re("gelöscht\\p{L}*|papierkorb");
const ZURUECK = re("zurück|zurückholen|wiederherstellen|wieder\\s+her|zurücknehmen"), WIEDER = re("wieder\\s*öffnen|wieder\\s+auf|wieder|erneut|nochmals?|noch\\s+(?:ein)?mal");
const KM = /kilometer|km-?\s?stand|tacho|(?:^|\s)km(?!\p{L})/iu;

/** « …, foto is unscharf », « … weil doppelt », « …: falsche Fahrt ». */
export const grundSatz = (s) => txt((/(?:,(?!\d)\s*(?!bitte\b)|:\s+|\s+(?=weil\s|wegen\s|da\s))(?:weil\s+|wegen\s+|denn\s+|da\s+|grund:?\s+)?([^:]{3,200})$/iu.exec(rein(s)) || [])[1]);
/** Le motif de la liste fermée. Ce qui n'y est pas : « Sonstiges », avec les mots de la personne. `null` : aucun motif dit. */
export function ablehnGrund(satz) {
  const g = grundSatz(satz), t = `${g || satz}`;
  const l = [["unleserlich", /unscharf|unleserlich|verwackelt|verschwommen|nicht\s+(?:zu\s+)?les\p{L}*|nicht\s+lesbar|unlesbar|zu\s+dunkel|abgeschnitten|(?:foto|bild)\s+(?:is|ist)?\s*schlecht/iu], ["doppelt", /doppelt|zwei\s*mal|schon\s+(?:mal\s+)?(?:eingereicht|da|abgegeben)|duplikat/iu],
    ["falsche Transaktion", /falsche\p{L}*\s+(?:transaktion|zahlung|fahrt|schicht|person|auto|fahrzeug|wagen|beleg)|gehört\s+(?:nicht\s+)?zu/iu], ["Betrag oder Datum passt nicht", /(?:betrag|summe|preis|datum|tag|liter)\p{L}*\s+.*(?:passt|stimmt|falsch|fehlt|anders)|falsche\p{L}*\s+(?:betrag|summe|datum|tag)/iu]].find(([, r]) => r.test(t));
  return l ? { grund: l[0], kommentar: g } : g ? { grund: "Sonstiges", kommentar: g } : null;
}
/** Un jour DÉJÀ passé : « gestern », « vom Montag », « vom 17. », « vom 17.12. ». Un Beleg n'est jamais de demain. */
export function tagVorbei(satz, jetzt) {
  const h = berlinTag(jetzt), s = txt(satz); if (/(?:^|\s)vorgestern/iu.test(s)) return berlinTagPlus(h, -2); if (/(?:^|\s)gestern/iu.test(s)) return berlinTagPlus(h, -1); if (/(?:^|\s)(?:heute|heutigen?)(?!\p{L})/iu.test(s)) return h;
  const w = /(?:^|\s)(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)(?!\p{L})/iu.exec(s); if (w) { const z = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"].indexOf(klein(w[1]).replace("sonnabend", "samstag")); let t = h; while (t && new Date(`${t}T12:00:00Z`).getUTCDay() !== z) t = berlinTagPlus(t, -1); return t; }
  const gut = (j, m, d) => { const t = `${j}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, x = new Date(`${t}T12:00:00Z`); return Number.isFinite(x.getTime()) && x.toISOString().slice(0, 10) === t ? t : null; };
  const d = /(?:^|\s)(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})?/u.exec(s); if (d) { if (d[3]) return gut(d[3].length === 2 ? `20${d[3]}` : d[3], d[2], d[1]); const j = +h.slice(0, 4), t = gut(j, d[2], d[1]); return t && t > h ? gut(j - 1, d[2], d[1]) : t; }
  const n = /\bvom\s+(\d{1,2})\.(?!\d)/iu.exec(s); if (!n) return null; let j = +h.slice(0, 4), m = +h.slice(5, 7); for (let i = 0; i < 12; i += 1) { const t = gut(j, m, n[1]); if (t && t <= h) return t; m -= 1; if (!m) { m = 12; j -= 1; } } return null;
}
/** « unter 80 Euro » est un tri, « mit 45 Euro » le montant à retenir. */
const zahl = (x) => Number((x.includes(",") || /\.\d{3}(?!\d)/u.test(x) ? x.replace(/\./g, "") : x).replace(",", "."));
export function betragGesagt(s) {
  const t = txt(s), n = "(\\d+(?:[.,]\\d{1,3})*)\\s*(?:€|eur(?:o|os)?)" + Z, x = (r) => { const m = new RegExp(r + n, "iu").exec(t); return m ? zahl(m[1]) : null; };
  const unter = x("(?:unter|bis(?:\\s+zu)?|weniger\\s+als|höchstens|maximal)\\s+"), ueber = x("(?:über|ab|mehr\\s+als|mindestens)\\s+"), auf = x("(?:mit|nur|statt\\s+\\S+\\s+\\S+\\s+nur)\\s+"); return { unter, ueber, auf, genau: unter == null && ueber == null && auf == null ? x("") : null };
}

// ---- les Belege --------------------------------------------------------------------------
const maName = (a, o) => txt(a.name || a.maName) || txt((maVon(o.welt).find((m) => txt(m.id) === txt(a.maId)) || {}).name) || "ohne Namen";
const teile = hatTeile;
async function tageVon(a) { const L = await import("../../kraftstoff/logic.js"); const b = a.beleg || {}; const iso = (v) => { const d = new Date(v || ""); return Number.isFinite(d.getTime()) ? berlinTag(d) : ""; }; return { tag: txt(L.anfrageZeitpunkt(a) || (a.schichtInfo || {}).datum).slice(0, 10) || iso(b.createdAt), alle: [txt(L.anfrageZeitpunkt(a)).slice(0, 10), iso(b.createdAt), iso(b.eingereichtAm), ...((b.ocrTickets || []).map((t) => txt(t && t.datum).slice(0, 10)))].filter(Boolean) }; }
const betragVon = (b) => (b.belegBetrag != null ? +b.belegBetrag : null);
export const belegBild = (a) => bild(a);
const bild = (a) => { const b = a.beleg || {}; return JSON.stringify([b.id || null, b.status || null, b.belegBetrag ?? null, b.ocrBetrag ?? null, b.dateien || [b.dateiId || null], b.kmStand ?? null, (b.teile || []).map((t) => [t.status, t.betrag ?? null, t.betragGeprueft ?? null]), a.status, !!a.belegVerlust]); };
const mitTag = (x) => [x.wer, x.tag ? anzeigeTag(x.tag) : "", x.geld == null ? "ohne Betrag" : euro(x.geld)].filter(Boolean).join(", ");
/** Les Belege visés, ou ce qui manque pour le savoir. `neu(x)` : la phrase complète d'un bouton. */
async function finden(o, gilt, { was, leer, neu, mehrere = false }) {
  const p = eine(o.satz.replace(/(?:^|\s)(?:Foto|Bild|Datum|Betrag)(?=\s)/gu, " "), o); if (p.halt) return p; const r = await holen(o, "rsKraftstoff"); if (r.halt) return r; const { q } = r; const alle = [];
  for (const a of q.anfragen) if (a && (!p.person || txt(a.maId) === p.person.maId || (!txt(a.maId) && klein(maName(a, o)) === klein(p.person.name))) && gilt(a, q)) { const t = await tageVon(a); alle.push({ a, b: a.beleg || {}, wer: maName(a, o), tag: t.tag, tage: t.alle, betrag: betragVon(a.beleg || {}), geld: betragVon(a.beleg || {}) ?? ((a.beleg || {}).betragGesendet != null ? +a.beleg.betragGesendet : null) }); }
  const kopf = grundSatz(o.satz) ? o.satz.slice(0, o.satz.lastIndexOf(grundSatz(o.satz))) : o.satz; const tag = tagVorbei(kopf, o.jetzt), g = betragGesagt(kopf); let l = alle;
  if (tag) l = l.filter((x) => x.tage.includes(tag)); if (g.unter != null) l = l.filter((x) => x.geld != null && x.geld < g.unter); if (g.ueber != null) { const genau = l.filter((x) => x.geld === g.ueber); l = genau.length ? genau : l.filter((x) => x.geld != null && x.geld > g.ueber); }
  if (g.genau != null) l = l.filter((x) => x.geld === g.genau); l.sort((x, y) => x.tag.localeCompare(y.tag));
  const filter = tag || g.unter != null || g.ueber != null || g.genau != null; if (!l.length) return { halt: filter && alle.length ? `Dazu passt kein Beleg. Offen ${alle.length === 1 ? "ist einer" : `sind ${alle.length}`}.` : leer(p.person ? p.person.name : null, q, p.person), zeilen: filter ? alle.slice(0, 8).map((x) => [x.wer, mitTag(x)]) : [] };
  for (const x of l) x.wann = `${x.tag ? ` vom ${anzeigeTag(x.tag)}` : ""}${x.geld != null && l.some((y) => y !== x && y.a.maId === x.a.maId && y.tag === x.tag) ? ` über ${euro(x.geld).replace(" €", " Euro")}` : ""}`;   // deux du même jour : le montant les sépare
  if (l.length > 1 && !mehrere) return { halt: `${was} Es sind ${l.length}.`, zeilen: l.slice(0, 8).map((x) => [x.wer, mitTag(x)]), weiter: antwortBauen(was, { mehr: [`${l.length} kommen in Frage`], chips: l.slice(0, 4).map((x) => ({ text: mitTag(x), frage: neu(x) })) }) };
  return { l, q, p, g };
}
const zeilenVon = (x) => [["Von", x.wer], ...(x.tag ? [["Tag", anzeigeTag(x.tag)]] : []), ...(txt((x.a.schichtInfo || {}).baustelle) ? [["Fahrt zu", txt(x.a.schichtInfo.baustelle)]] : []), ["Beleg", x.betrag == null ? "ohne Betrag" : euro(x.betrag)], ...(x.b.betragGesendet != null ? [["Bekommen", euro(x.b.betragGesendet)]] : []), ...(x.b.ocrBetrag != null && +x.b.ocrBetrag !== x.betrag ? [["Vom Foto gelesen", euro(x.b.ocrBetrag)]] : [])];

const wartet = (a) => !!a.beleg && a.beleg.status === "eingereicht" && !!a.beleg.transaktionId && !a.beleg.direkt && !a.beleg.geloescht;
/** Rien n'attend : dire où en est le Beleg de cette personne, pas seulement « non ». */
const keinOffener = (wer, q, p) => { if (!wer) return "Kein Beleg wartet auf eine Prüfung."; const l = q.anfragen.filter((a) => a && a.beleg && txt(a.maId) === p.maId); return l.some((a) => a.beleg.status === "fehlt") ? `Von ${wer} ist noch kein Beleg da. Er fehlt noch.` : l.some((a) => a.beleg.status === "geprueft") ? `Der Beleg von ${wer} ist schon geprüft. Soll er noch einmal geprüft werden, sag: Öffne den Beleg von ${wer} wieder, weil …` : `Von ${wer} wartet kein Beleg auf eine Prüfung.`; };
const VIELE = re("alle[ns]?|sämtliche|die\\s+(?:zwei|drei|vier|fünf|\\d+)|belege|quittungen|bons");

export async function belegEntscheidenLesen(o) {
  const { nr, rest } = teilIm(o.satz); if (nr) o = { ...o, satz: rest }; const ablehnen = NEIN_WORT.test(rein(kopfVon(o.satz))); const wort = ablehnen ? "Lehn" : "Gib", schluss = ablehnen ? "ab" : "frei"; const grund = ablehnen ? ablehnGrund(o.satz) : null;
  if (ablehnen) { const B = await import("../../kraftstoff/belegAblehnen.js"); const r = recht(o); if (!B.darfAblehnen(r.profil, r.schreibRechte)) return { halt: "Einen Beleg ablehnen darf nur der Kraftstoff-Manager oder die Leitung." }; if (!B.belegAblehnenAn()) return { halt: "Das Ablehnen von Belegen ist ausgeschaltet." }; }
  const satzFuer = (x, g = grund && (grund.kommentar || grund.grund)) => `${wort} den Beleg von ${x.wer}${x.wann} ${schluss}${g ? `, ${g}` : ""}`;
  const f = await finden(o, wartet, { was: "Welcher Beleg?", leer: keinOffener, neu: satzFuer, mehrere: VIELE.test(kopfVon(o.satz)) || betragGesagt(kopfVon(o.satz)).unter != null }); if (!f.l) return f;
  const l = f.l; const mitTeilen = l.find((x) => teile(x.b)); if (nr && !mitTeilen) return { halt: `Der Beleg von ${l[0].wer} hat keine Teile.`, zeilen: zeilenVon(l[0]) };
  if (mitTeilen) {
    const x = mitTeilen; if (l.length > 1) return { halt: `Der Beleg von ${x.wer} hat ${x.b.teile.length} Teile. Den bitte einzeln: Gib den Beleg von ${x.wer} frei`, zeilen: zeilenVon(x) };
    if (nr && ablehnen && !grund) return { halt: `Warum? Zum Beispiel: Lehn Teil ${nr} vom Beleg von ${x.wer} ab, unleserlich`, zeilen: zeilenVon(x) };
    const p = await teilePlan({ b: x.b, wer: x.wer, stand: bild(x.a), nr, ablehnen, grund, betrag: f.g.auf ?? null }), z = [...zeilenVon(x), ...p.zeilen, ...(ablehnen && grund ? [["Grund", grund.grund]] : [])];
    if (p.halt) return { halt: p.halt, zeilen: z, weiter: p.welche ? antwortBauen(p.halt, { mehr: p.zeilen.map(([a1, b1]) => `${a1}: ${b1}`), chips: p.welche.slice(0, 4).map((n) => ({ text: `Teil ${n}`, frage: `Lehn Teil ${n} vom Beleg von ${x.wer}${x.wann} ab${grund ? `, ${grund.kommentar || grund.grund}` : ""}` })) }) : undefined };
    return { zeilen: z, offen: [...p.offen, ...(p.frag ? ["Nach deinem Ja siehst du den Beleg. Erst danach fragt Wily noch einmal."] : [])], schritt: { ...p.schritt, args: { ...p.schritt.args, ...recht(o) } } };
  }
  if (l.length > 6) return { halt: `${l.length} Belege warten. Jeder muss angesehen werden. Nenn bitte eine Person oder einen Tag.`, zeilen: l.slice(0, 8).map((x) => [x.wer, mitTag(x)]) };
  if (ablehnen) { const { lohnSperre } = await import("../../kraftstoff/belegAblehnen.js"); for (const x of l) { const zu = lohnSperre(f.q, x.b, x.a.maId); if (zu) return { halt: `${x.wer}: ${zu.text}.`, zeilen: zeilenVon(x) }; } }
  if (ablehnen && !grund) { const x = l[0], G = (await import("../../kraftstoff/belegAblehnen.js")).ABLEHNUNG_GRUENDE; return { halt: `Warum? Ohne Grund lässt sich der Beleg von ${x.wer} nicht ablehnen.`, zeilen: zeilenVon(x), weiter: l.length > 1 ? undefined : antwortBauen(`Warum soll der Beleg von ${x.wer} abgelehnt werden?`, { mehr: [`${x.wer} bekommt den Grund als Nachricht`], chips: G.filter((g) => g !== "Sonstiges").map((g) => ({ text: g.charAt(0).toUpperCase() + g.slice(1), frage: satzFuer(x, g) })) }) }; }
  if (!ablehnen && f.g.auf != null && l.length > 1) return { halt: "Mit einem eigenen Betrag geht nur ein Beleg auf einmal. Nenn bitte die Person und den Tag." };
  const { ungesehen } = await import("../../kraftstoff/belegAnsehen1224.jsx"); const r = recht(o); const schritte = []; const offen = [];
  for (const x of l) {
    const ocr = /(?:gelesen|ocr|vom\s+foto)/iu.test(o.satz) && x.b.ocrBetrag != null, betrag = ablehnen ? null : f.g.auf ?? (ocr ? +x.b.ocrBetrag : x.betrag); if (!ablehnen && (betrag == null || !Number.isFinite(betrag))) return { halt: `Der Beleg von ${x.wer} hat keinen Betrag. Sag ihn bitte dazu. Zum Beispiel: Gib den Beleg von ${x.wer} mit 45 Euro frei`, zeilen: zeilenVon(x) };
    const neu = ungesehen(x.b).length; const args = { belegId: x.b.id, stand: bild(x.a), ...r }; const wasText = ablehnen ? `Den Beleg von ${x.wer} ablehnen: ${grund.grund}` : `Den Beleg von ${x.wer} mit ${euro(betrag)} freigeben`;
    const frag = neu ? { titel: ablehnen ? "Beleg ablehnen?" : "Beleg freigeben?", text: mitTag(x), details: ablehnen ? `Grund: ${grund.grund}` : `Freigegeben wird ${euro(betrag)}.`, okLabel: ablehnen ? "Ablehnen" : "Freigeben", gefahr: ablehnen } : null; const text = neu ? (ablehnen ? `Den Beleg von ${x.wer} ansehen, dann ablehnen: ${grund.grund}` : `Den Beleg von ${x.wer} ansehen, dann mit ${euro(betrag)} freigeben`) : wasText;
    schritte.push(ablehnen ? { porte: "tankbelegAblehnen", args: { ...args, grund: grund.grund, kommentar: grund.kommentar, frag }, text } : { porte: "tankbelegFreigeben", args: { ...args, betrag, frag }, text });
    const basis = x.b.betragGesendet != null ? +x.b.betragGesendet : null; if (!ablehnen && basis != null && betrag < basis - 0.005) offen.push(`${x.wer} hat ${euro(basis)} bekommen und ${euro(betrag)} belegt. Die Differenz von ${euro(basis - betrag)} steht danach als offen auf dem Konto.`);
  }
  if (schritte.some((x) => x.args.frag)) offen.push("Nach deinem Ja siehst du den Beleg. Erst danach fragt Wily noch einmal.");
  if (ablehnen) offen.push(`${l.length === 1 ? l[0].wer : "Jede Person"} bekommt eine Nachricht mit dem Grund und lädt einen neuen Beleg hoch.`, "Ein abgelehnter Beleg lässt sich nicht zurückholen.");
  const zeilen = l.length === 1 ? zeilenVon(l[0]) : l.map((x) => [x.wer, mitTag(x).replace(`${x.wer}, `, "")]); return { zeilen: [...zeilen, ...(ablehnen ? [["Grund", grund.grund], ...(grund.kommentar && klein(grund.kommentar) !== klein(grund.grund) ? [["Dein Kommentar", grund.kommentar]] : [])] : l.length === 1 ? [["Freigegeben wird", euro(f.g.auf ?? schritte.at(-1).args.betrag)]] : [])], offen, schritte };
}
/** La phrase sans son motif : « …, foto nicht zurückgegeben » ne décide pas du sens de l'ordre. */
const kopfVon = (s) => { const g = grundSatz(s); return g ? rein(s).slice(0, rein(s).lastIndexOf(g)).replace(/(?:[,:]\s*|\s+(?:weil|wegen|da|denn|grund:?)\s*)+$/iu, "") : rein(s); };

/** « Öffne den Beleg von Max wieder, weil … » ; « Hol den abgelehnten Beleg zurück » : la seconde n'existe pas dans l'app, et la réponse le dit. */
export async function belegWiederLesen(o) {
  if (/abgelehnt/iu.test(o.satz)) { const f = await finden(o, (a) => !!a.beleg && Array.isArray(a.beleg.ablehnungen) && a.beleg.ablehnungen.length > 0 && a.beleg.status !== "geprueft", { was: "Welcher abgelehnte Beleg?", leer: (w) => (w ? `Von ${w} ist kein Beleg abgelehnt.` : "Es gibt keinen abgelehnten Beleg."), neu: (x) => `Hol den abgelehnten Beleg von ${x.wer}${x.wann} zurück` }); if (!f.l) return f; const x = f.l[0], z = x.b.ablehnungen.at(-1) || {};
    return { halt: x.b.status === "eingereicht" ? `${x.wer} hat schon einen neuen Beleg geschickt. Den kannst du freigeben.` : `Ein abgelehnter Beleg lässt sich nicht zurückholen. ${x.wer} kann ihn noch einmal hochladen, oder du lädst ihn beim Kraftstoff für ${x.wer} hoch.`, zeilen: [["Von", x.wer], ...(x.tag ? [["Tag", anzeigeTag(x.tag)]] : []), ...(txt(z.grund) ? [["Abgelehnt wegen", txt(z.grund)]] : [])] }; }
  const f = await finden(o, (a) => !!a.beleg && a.beleg.status === "geprueft" && !a.beleg.direkt, { was: "Welcher geprüfte Beleg?", leer: (w) => (w ? `Von ${w} ist kein Beleg geprüft. Es gibt nichts wieder zu öffnen.` : "Kein Beleg ist geprüft."), neu: (x) => `Öffne den Beleg von ${x.wer}${x.wann} wieder${grundSatz(o.satz) ? `, weil ${grundSatz(o.satz)}` : ""}` }); if (!f.l) return f;
  const x = f.l[0], grund = grundSatz(o.satz); if (!grund) return { halt: `Warum? Der Grund geht an ${x.wer}. Zum Beispiel: Öffne den Beleg von ${x.wer} wieder, weil der Betrag nicht stimmt`, zeilen: zeilenVon(x) };
  return { zeilen: [...zeilenVon(x), ["Dein Grund", grund]], offen: [`${x.wer} bekommt eine Nachricht mit deinem Grund.`, "Der Beleg wartet danach wieder auf eine Prüfung."], schritt: { porte: "tankbelegWiederOeffnen", args: { belegId: x.b.id, stand: bild(x.a), betrag: x.betrag, grund, ...recht(o) }, text: `Die Prüfung des Belegs von ${x.wer} wieder öffnen` } };
}

const offenerVerlust = (q, a) => (q.belegverluste || []).find((v) => v && !v.zurueckgenommenAm && a.transaktion && v.transaktionId === a.transaktion.id) || null;
export async function verlustLesen(o) {
  const grund = grundSatz(o.satz); if (ZURUECK.test(o.satz) || /wieder\s+(?:da|gefunden|aufgetaucht)/iu.test(o.satz)) {
    const f = await finden(o, (a, q) => !!offenerVerlust(q, a), { was: "Welcher Belegverlust?", leer: (w) => (w ? `Für ${w} ist kein Belegverlust eingetragen.` : "Es ist kein Belegverlust eingetragen."), neu: (x) => `Nimm den Belegverlust von ${x.wer}${x.wann} zurück, der Beleg ist wieder da` }); if (!f.l) return f; const x = f.l[0], v = offenerVerlust(f.q, x.a);
    return { zeilen: [["Von", x.wer], ...(x.tag ? [["Tag", anzeigeTag(x.tag)]] : []), ["Grund damals", txt(v.grund) || "keiner"]], offen: [`Der Beleg wird wieder erwartet. ${x.wer} bekommt eine Nachricht.`], schritt: { porte: "belegverlustWeg", args: { verlustId: v.id, transaktionId: v.transaktionId, grundAlt: txt(v.grund), grund: grund || "Der Beleg ist wieder da", ...recht(o) }, text: `Den Belegverlust von ${x.wer} zurücknehmen` } };
  }
  const f = await finden(o, (a) => !!a.transaktion && !!a.beleg && a.beleg.status === "fehlt" && !a.belegVerlust, { was: "Welcher Beleg ist verloren?", leer: (w) => (w ? `Von ${w} fehlt kein Beleg.` : "Es fehlt kein Beleg."), neu: (x) => `Der Beleg von ${x.wer}${x.wann} ist verloren${grund ? `, ${grund}` : ""}` }); if (!f.l) return f; const x = f.l[0], z = zeilenVon({ ...x, betrag: null }).filter(([k]) => k !== "Beleg");
  if (!grund) return { halt: `Wie ist er verloren gegangen? Der Grund ist Pflicht. Zum Beispiel: Der Beleg von ${x.wer} ist verloren, weil er nass geworden ist`, zeilen: z };
  const { belegverlustPruefung } = await import("../../kraftstoff/plausibilitaet.js"), { rechtOderStandard } = await import("../../../lib/rechteSpeicher.js"); const p = belegverlustPruefung({ maId: x.a.maId, monat: berlinTag(o.jetzt).slice(0, 7), verlauf: f.q.belegverluste || [], istTankManager: rechtOderStandard("sonder.fehlendes_geld_buchen", o.kontext.drole, ["kraftstoff", "master"]) }); if (!p.erlaubt) return { halt: txt(p.grund), zeilen: z };
  return { zeilen: [...z, ["Dein Grund", grund]], offen: ["Danach kommt keine Erinnerung mehr. Es entsteht keine Schuld."], schritt: { porte: "belegverlustEintragen", args: { transaktionId: x.a.transaktion.id, stand: bild(x.a), grund, ...recht(o) }, text: `Den Beleg von ${x.wer} als verloren eintragen` } };
}

export async function kilometerLesen(o) {
  const satz = o.satz.replace(/(?:^|\s)(?:Kilometer\p{L}*|Tacho\p{L}*|Stand)/gu, " ").replace(/\s+(?:von|vom|bei|beim|im|für)?\s*(?:de[mnr]\s+)?(?:Kombi|Bus|Kleinwagen|Kastenwagen|Transporter|Auto|Wagen|Fahrzeug)(?:\s+\d+)?(?=[\s,.]|$)/gu, " "); const f = await finden({ ...o, satz }, (a) => !!a.transaktion && !!a.beleg && !a.beleg.geloescht && a.beleg.status === "eingereicht" && a.beleg.kmStand == null && !teile(a.beleg), { was: "Welchen Beleg meinst du?", leer: (w) => (w ? `Bei ${w} wartet kein Beleg ohne Kilometerstand.` : "Kein wartender Beleg ist ohne Kilometerstand."), neu: (x) => `Frag ${x.wer} nach dem Kilometerstand${x.wann}`, mehrere: re("alle[ns]?|allen").test(o.satz) }); if (!f.l) return f;
  const text = (x) => `Bitte schick mir den Kilometerstand zu deinem Tankbeleg${x.tag ? ` vom ${anzeigeTag(x.tag)}` : ""}.`;
  return { zeilen: f.l.length === 1 ? [...zeilenVon(f.l[0]), ["Text", text(f.l[0])]] : f.l.map((x) => [x.wer, text(x)]), offen: ["Die Nachricht steht beim Tankbeleg. Zurücknehmen geht 30 Minuten lang."], schritte: f.l.slice(0, 12).map((x) => ({ porte: "tankbelegNachfragen", args: { transaktionId: x.a.transaktion.id, text: text(x) }, text: `${x.wer} nach dem Kilometerstand fragen` })) };
}

export async function doppeltLesen(o) {
  const p = eine(o.satz, o); if (p.halt) return p; const D = await (o.lesen && o.lesen.rsDoppelt ? o.lesen.rsDoppelt() : repo().then((R) => R.doppelVersuche())).catch(() => null); if (!Array.isArray(D)) return { halt: "Die doppelten Belege sind nicht gelesen. Es wird nichts geändert." };
  const name = (v) => txt(v.maName) || txt((maVon(o.welt).find((m) => txt(m.id) === txt(v.maId)) || {}).name) || "ohne Namen"; const l = D.filter((v) => v && !v.wartet && (!p.person || txt(v.maId) === p.person.maId)); const nich = NEIN_WORT.test(o.satz) || /verwerf|verwirf/iu.test(o.satz);
  if (!l.length) return { halt: p.person ? `Von ${p.person.name} wartet kein doppelter Beleg.` : "Kein doppelter Beleg wartet." }; if (l.length > 1) return { halt: "Welcher? Nenn bitte die Person.", zeilen: l.slice(0, 8).map((v) => [name(v), v.createdAt ? anzeigeTag(berlinTag(new Date(v.createdAt))) : ""]) };
  const v = l[0], wer = name(v), grund = grundSatz(o.satz), z = [["Von", wer], ...(v.grund ? [["Darum gestoppt", txt(v.grund)]] : [])]; if (!grund) return { halt: `Warum? Zum Beispiel: ${nich ? `Verwirf den doppelten Beleg von ${wer}, weil es derselbe ist` : `Gib den zweiten Beleg von ${wer} frei, weil zweimal getankt wurde`}`, zeilen: z };
  return { zeilen: [...z, ["Dein Grund", grund]], offen: [nich ? `${wer} bekommt eine Nachricht. Das lässt sich nicht zurücknehmen.` : `${wer} bekommt eine Nachricht und schickt den Beleg noch einmal.`], schritt: { porte: nich ? "doppelbelegVerwerfen" : "doppelbelegErlauben", args: { versuchId: v.id, grund, ...recht(o) }, text: nich ? `Den doppelten Beleg von ${wer} verwerfen` : `Den zweiten Beleg von ${wer} erlauben` } };
}

export async function papierkorbLesen(o) {
  const r = await holen(o, "rsKraftstoff"); if (r.halt) return r; const l0 = r.q.tankbelegPapierkorb || [], g = betragGesagt(o.satz), t = tagVorbei(o.satz, o.jetzt); const pers = eine(o.satz, o), wessen = (b) => { const x = (r.q.transaktionen || []).find((t) => t && t.id === b.transaktionId) || {}, an = (r.q.anfragen || []).find((y) => y && y.id === x.anfrageId) || {}, id = txt(b.maId || x.maId || an.maId); return txt(b.maName || x.maName || an.maName) || (id ? txt((maVon(o.welt).find((m) => txt(m.id) === id) || {}).name) : ""); }, kennt = !!pers.person && l0.some((b) => wessen(b)); const l = l0.filter((b) => (!kennt || klein(wessen(b)) === klein(pers.person.name)) && (g.genau == null || +b.belegBetrag === g.genau) && (!t || [txt(b.datum || b.von).slice(0, 10), txt(b.deletedAt).slice(0, 10)].includes(t)));
  const kurz = (b) => [txt(b.datum || b.von) ? anzeigeTag(txt(b.datum || b.von).slice(0, 10)) : "", b.belegBetrag == null ? "ohne Betrag" : euro(b.belegBetrag), txt(b.tankstelle || b.note)].filter(Boolean).join(", "); if (!l.length) return { halt: l0.length ? "Dazu passt kein gelöschter Tankbeleg." : "Im Papierkorb liegt kein Tankbeleg.", zeilen: l0.slice(0, 8).map((b) => ["Gelöscht", kurz(b)]) };
  if (l.length > 1) return { halt: "Welcher? Sag bitte den Betrag oder den Tag dazu.", zeilen: l.slice(0, 8).map((b) => ["Gelöscht", kurz(b)]) }; const b = l[0], grund = grundSatz(o.satz) || "Aus Versehen gelöscht";
  return { zeilen: [...(wessen(b) ? [["Von", wessen(b)]] : pers.person ? [["Du meinst", `${pers.person.name}. Von wem der Beleg ist, steht nicht dabei`]] : []), ["Tankbeleg", kurz(b)], ["Gelöscht wegen", txt(b.loeschGrund) || "kein Grund"], ["Dein Grund", grund]], offen: ["Der Beleg zählt danach wieder zu den Kosten."], schritt: { porte: "tankbelegAusPapierkorb", args: { belegId: b.id, loeschGrund: txt(b.loeschGrund), grund, ...recht(o) }, text: "Den Tankbeleg wiederherstellen" } };
}

// ---- les ordres -------------------------------------------------------------------------------
const KF = { ansichten: ["fuel"], recht: ["kraftstoff"], auftrag: "aufgabe-zuweisen" }; const belegSatz = (s) => BELEG.test(s) && !FREMD.test(kopfVon(s)) && !FRAGE.test(s); const alles = /./u;
export const BELEG_GESTEN = Object.freeze([
  { id: "kb_karte", titel: "Tankkarte", ...KF, re: alles, passt: (s, w, k) => !FRAGE.test(s) && (/tankkarte|tanklimit/iu.test(s) || (!!k && k.drole === "kraftstoff" && /(?:^|\s)karten?(?!\p{L})/iu.test(s))) && /sperr|limit|(?:^|\s)(?:gib|teil|weis|ordne|setz|bestell|nimm)\p{L}*(?!\p{L})|zuordnen|zuweisen/iu.test(s), lesen: async () => ({ halt: "Tankkarten führt die App nicht. Es wird nichts gesperrt und nichts geändert. Bitte direkt beim Anbieter der Karte melden." }) },
  { id: "kb_papierkorb", titel: "Tankbeleg wiederherstellen", ...KF, re: alles, passt: (s) => belegSatz(s) && GELOESCHT.test(kopfVon(s)) && (ZURUECK.test(s) || /^(?:bitte\s+)?(?:hol|stell)/iu.test(s)), lesen: papierkorbLesen },
  { id: "kb_doppelt", titel: "Doppelten Beleg entscheiden", ...KF, re: alles, passt: (s) => belegSatz(s) && !teilIm(s).nr && DOPPELT.test(kopfVon(s)) && (JA_WORT.test(kopfVon(s)) || NEIN_WORT.test(kopfVon(s)) || /verwerf|verwirf|erlaub/iu.test(kopfVon(s))), lesen: doppeltLesen },
  { id: "kb_km", titel: "Nach dem Kilometerstand fragen", ...KF, re: alles, passt: (s) => KM.test(s) && !/\?\s*$/u.test(s) && !/\d{4,}|\d\.\d{3}/u.test(s) && (/^(?:bitte\s+)?(?:frag\p{L}*|hol\p{L}*|forder\p{L}*|besorg\p{L}*)(?!\p{L})/iu.test(s) || /(?:nach|er)fragen$|anfordern$|nachhaken$/iu.test(rein(s))), lesen: kilometerLesen },
  { id: "kb_verlust", titel: "Belegverlust", ...KF, re: alles, passt: (s) => !FRAGE.test(s) && !FREMD.test(kopfVon(s)) && (WEGWORT.test(kopfVon(s)) || (BELEG.test(s) && VERLOREN.test(kopfVon(s)) && !NEIN_WORT.test(kopfVon(s)))), lesen: verlustLesen },
  { id: "kb_wieder", titel: "Beleg wieder öffnen", ...KF, re: alles, passt: (s) => { const k = kopfVon(s); return belegSatz(s) && ((/abgelehnt/iu.test(k) && (ZURUECK.test(k) || WIEDER.test(k))) || (WIEDER.test(k) && /^(?:bitte\s+)?(?:öffne?|mach|prüf)|öffnen|prüfen/iu.test(k)) || /^(?:bitte\s+)?nimm\p{L}*(?!\p{L}).*(?:prüfung|freigabe).*zurück$/iu.test(k)); }, lesen: belegWiederLesen },
  { id: "kb_entscheiden", titel: "Tankbeleg entscheiden", ...KF, re: alles, passt: (s, w, k) => { const x = kopfVon(s); if (/^(?:bitte\s+)?(?:übernimm|nimm)\S*\s+(?:den|meinen|diesen)\s+auftrag\b/iu.test(s)) return false; return (belegSatz(s) || (!!k && k.drole === "kraftstoff" && !FRAGE.test(s) && /^alles(?!\p{L})/iu.test(x) && betragGesagt(x).unter != null)) && (NEIN_WORT.test(x) || JA_WORT.test(x)); }, lesen: belegEntscheidenLesen },
]);

// ---- les portes ---------------------------------------------------------------------------------
async function belegJetzt(belegId, stand) { const { q, zu } = await frisch("rsKraftstoff"); if (zu) return { zu }; const a = q.anfragen.find((x) => x && x.beleg && x.beleg.id === belegId); return !a ? { zu: nein("weg", "Diesen Beleg gibt es nicht mehr.") } : stand && bild(a) !== stand ? { zu: nein("geaendert", GEAENDERT) } : { a, b: a.beleg, q }; }
const nachher = async (belegId, status) => { const x = await belegJetzt(belegId); return !x.zu && x.b.status === status ? { ok: true, stand: bild(x.a) } : x.zu || nein("nicht_da", "Das ist beim Kraftstoff nicht angekommen. Sieh bitte dort nach."); };
/** La pièce d'abord, puis la question ; déjà vue sur ce poste : rien de plus. */
async function gesehen(b, frag) { const M = await import("../../kraftstoff/belegAnsehen1224.jsx"); if (!M.ungesehen(b).length) return null; if (!frag) return nein("nicht_gesehen", "Sieh dir den Beleg bitte zuerst an."); const r = await M.belegAnsehen({ beleg: b, name: `Tankbeleg ${frag.text}`, frag }); return r.ok ? null : nein(r.code, r.text); }
export const belegTueren = () => ({
  ...teileTueren({ belegJetzt, bild, repo }),
  tankbelegAblehnen: async ({ belegId, stand, grund, kommentar, frag, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, stand); if (x.zu) return x.zu; const zu = await gesehen(x.b, frag); if (zu) return zu; return schreiben(async () => { await (await repo()).belegAblehnen({ belegId, grund, kommentar, bearbeiter: von, rolle, schreibRechte }); return nachher(belegId, "fehlt"); }); },
  tankbelegFreigeben: async ({ belegId, stand, betrag, frag, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, stand); if (x.zu) return x.zu; const zu = await gesehen(x.b, frag); if (zu) return zu; const gleich = +x.b.belegBetrag === betrag, ocr = !gleich && x.b.ocrBetrag != null && +x.b.ocrBetrag === betrag;
    return schreiben(async () => { await (await repo()).belegPruefen({ belegId, ...(gleich ? {} : ocr ? { ocrUebernommen: true } : { betragFinal: betrag }), bearbeiter: von, rolle, schreibRechte }); return nachher(belegId, "geprueft"); }); },
  tankbelegFreigebenZurueck: async ({ belegId, ergebnis, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, (ergebnis || {}).stand || "?"); if (x.zu) return x.zu; return schreiben(async () => { await (await repo()).pruefungWiederOeffnen({ belegId, grund: RUECKNAHME, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }); },
  tankbelegWiederOeffnen: async ({ belegId, stand, grund, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, stand); if (x.zu) return x.zu; return schreiben(async () => { await (await repo()).pruefungWiederOeffnen({ belegId, grund, bearbeiter: von, rolle, schreibRechte }); return nachher(belegId, "eingereicht"); }); },
  tankbelegWiederOeffnenZurueck: async ({ belegId, betrag, ergebnis, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, (ergebnis || {}).stand || "?"); if (x.zu) return x.zu; return schreiben(async () => { await (await repo()).belegPruefen({ belegId, ...(betrag != null && +x.b.belegBetrag !== betrag ? { betragFinal: betrag } : {}), bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }); },
  belegverlustEintragen: async ({ transaktionId, grund, profil: rolle, von } = {}) => schreiben(async () => { const e = await (await repo()).belegverlustErfassen({ transaktionId, grund }, von, rolle); return { ok: true, id: e.id }; }),
  belegverlustEintragenZurueck: async ({ ergebnis, profil: rolle, schreibRechte, von } = {}) => schreiben(async () => { await (await repo()).belegverlustZuruecknehmen({ verlustId: (ergebnis || {}).id, grund: RUECKNAHME, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }),
  belegverlustWeg: async ({ verlustId, grund, profil: rolle, schreibRechte, von } = {}) => schreiben(async () => { await (await repo()).belegverlustZuruecknehmen({ verlustId, grund, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }),
  belegverlustWegZurueck: async ({ transaktionId, grundAlt, profil: rolle, von } = {}) => schreiben(async () => { await (await repo()).belegverlustErfassen({ transaktionId, grund: grundAlt || RUECKNAHME }, von, rolle); return { ok: true }; }),
  tankbelegNachfragen: async ({ transaktionId, text, von } = {}) => schreiben(async () => { const m = await (await repo()).chatSenden({ transaktionId, von: "kraftstoff", name: von, text }); return { ok: true, id: m.id }; }),
  tankbelegNachfragenZurueck: async ({ ergebnis, von } = {}) => schreiben(async () => { await (await repo()).chatZuruecknehmen({ id: (ergebnis || {}).id, von: "kraftstoff", name: von, grund: RUECKNAHME }); return { ok: true }; }),
  doppelbelegErlauben: async ({ versuchId, grund, profil: rolle, schreibRechte, von } = {}) => schreiben(async () => { await (await repo()).doppelbelegFreigeben({ versuchId, grund, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }),
  doppelbelegErlaubenZurueck: async ({ versuchId, profil: rolle, schreibRechte, von } = {}) => schreiben(async () => { await (await repo()).doppelVersuchVerwerfen({ versuchId, grund: RUECKNAHME, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }),
  doppelbelegVerwerfen: async ({ versuchId, grund, profil: rolle, schreibRechte, von } = {}) => schreiben(async () => { await (await repo()).doppelVersuchVerwerfen({ versuchId, grund, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }),
  tankbelegAusPapierkorb: async ({ belegId, grund, profil: rolle, schreibRechte, von } = {}) => schreiben(async () => { await (await repo()).tankbelegWiederherstellen({ belegId, grund, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }),
  tankbelegAusPapierkorbZurueck: async ({ belegId, loeschGrund, von } = {}) => schreiben(async () => { await (await repo()).tankbelegDirektLoeschen({ belegId, grund: loeschGrund || RUECKNAHME, akteur: von }); return { ok: true }; }),
});
