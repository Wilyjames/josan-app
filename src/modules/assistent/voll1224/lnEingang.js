// WILY UND DER EINGANG DER LEISTUNGSNACHWEISE (ZWILLING-SMART-4, 25.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par projekt.js.
// Trois boutons sans phrase : « Erwartung bestätigen », « Priorität setzen » (ln/components/LnPostfach.jsx) et « Nachfassen » (audit/components/QmUebersicht.jsx).
// `lnStand`, `lnPostfach`, `lnZeiger` : les lectures de lnPruefen.js (S2). La lecture est celle de l'écran (postfachRechnen, postfachAufgaben, antwortLage) ; la porte aussi, et elle juge le droit. Le motif vient de la phrase, jamais de Wily.
import { grundWahl, GRUND } from "./grundWahl1225.js"; import { txt, klein, nein, RUECKNAHME, maVon, sdVon } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { kurz, nennt, planWochen, PLAN_FEHLT, zeitDit, ohneEnde } from "./projektHilfe.js";

export const EINGANG_TUER = Object.freeze({ ERWARTUNG: "lnErwartungBestaetigen", PRIO: "lnPrioritaetSetzen", NACHFASSEN: "qmNachfassen" });
const L = (x) => (Array.isArray(x) ? x : []);
/** Le motif dit : après « weil », « da » ou un deux-points. `kopf` : la phrase sans lui. */
export function grundIm(satz) { const m = /(?:,?\s+(?:weil|da)\s+|:\s+|,?\s+Grund:?\s+)(.+)$/iu.exec(satz); return m ? { kopf: txt(satz.slice(0, m.index)), grund: ohneEnde(m[1]) } : { kopf: txt(satz), grund: "" }; }
const NUMMER = /[\s,]*\b(?:nummer|nr\.?)\s*(\d{1,2})\s*$/iu;
/** Un seul choix, ou la liste numérotée ; « Nummer 2 » compte dans la liste montrée. */
export function eins(l, kopf, zeile, frage) {
  const nr = NUMMER.exec(kopf), x = nr ? l[Number(nr[1]) - 1] : null; if (l.length === 1) return { x: l[0] }; if (x) return { x };
  return { halt: frage, zeilen: [...l.slice(0, 6).map((y, i) => [`Nummer ${i + 1}`, zeile(y)]), ...(l.length > 6 ? [["Weitere", String(l.length - 6)]] : [])] };
}
const refusText = (r) => txt(r.refus.grund || r.refus.text) || "Das wurde nicht gespeichert.";

// ---- la même lecture que l'écran « Eingang » -----------------------------------------------------------------------
async function eingang(o) {
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT };
  const [ln, dokumente, stand, zeiger, projekte, { postfachRechnen }, { postfachRechte }, { lnProjektBueroAn, bueroVarianteLeser }] = await Promise.all([o.lesen.lnStand(), o.lesen.pjDokumente(), o.lesen.lnPostfach(), o.lesen.lnZeiger(), o.lesen.pjProjekte(), import("../../ln/postfachLage.js"), import("../../ln/postfachFile.js"), import("../../ln/projektBuero.js")]);
  const fehlt = [!ln && "Leistungsnachweise", !dokumente && "Dokumente", !stand && "Entscheidungen im Eingang", !zeiger && "Zuordnungen", lnProjektBueroAn() && !projekte && "Projekte"].filter(Boolean); if (fehlt.length) return { halt: `Nicht gelesen: ${fehlt.join(", ")}. Es wird nichts geändert.` };
  return { r: postfachRechnen({ dokumente, lnState: ln, weeks, stand, zeiger, varianteFuer: bueroVarianteLeser(lnProjektBueroAn() ? projekte : null) }), rechte: postfachRechte(o.kontext.drole, (sdVon(o.welt) || {}).schreibrechte || o.kontext.schreibRechte || null) };
}
const hatOrt = (kopf, x) => [x.baustelle, x.anr, x.nummer].some((w) => txt(w) && nennt(kopf, w));

// ---- 1. la prestation a eu lieu : un LN est attendu ------------------------------------------------------------------
const leistung = (e) => [txt(e.baustelle), txt(e.anr), anzeigeTag(e.datum), txt(e.kunde)].filter(Boolean).join(", ");
async function erwartungLesen(o) {
  const bsp = "Zum Beispiel: Bestätige die Leistung in Hanau am 08.12., weil der Kunde sie bestätigt hat"; const { kopf, grund } = grundIm(o.satz); const g = await eingang(o); if (g.halt) return g; if (!g.rechte.erwartung.darf) return { halt: g.rechte.erwartung.grund };
  const offen = L(g.r.deck.erwartungen).filter((e) => !e.bestaetigt); if (!offen.length) return { halt: "Im geladenen Plan ist keine Leistung mehr zu bestätigen." };
  const alle = L(g.r.deck.erwartungen).filter((e) => hatOrt(kopf, e)), wann = zeitDit(kopf, o.jetzt); if (wann && wann.falsch) return { halt: `Diesen Zeitraum verstehe ich nicht. ${bsp}` };
  if (!alle.length || !wann) return { halt: `Wily braucht die Baustelle und den Tag. ${bsp}`, zeilen: [["Noch zu bestätigen", kurz([...new Set(offen.map((e) => txt(e.baustelle)).filter(Boolean))])]] };
  const da = alle.filter((e) => e.datum >= wann.ab && e.datum <= wann.bis), l = da.filter((e) => !e.bestaetigt); const zeilen = l.length > 1 ? [["Leistungen", String(l.length)], ...l.slice(0, 7).map((e) => [anzeigeTag(e.datum), leistung({ ...e, datum: null }) || txt(e.baustelle)])] : l.map((e) => ["Leistung", leistung(e)]);
  if (!l.length) return { halt: da.length ? "Diese Leistung ist schon bestätigt." : "An diesem Tag steht dafür nichts im Plan." };
  if (l.some((e) => e.datum > berlinTag(o.jetzt))) return { halt: "Dieser Tag liegt noch vor uns. Bestätigt wird eine Leistung, die stattgefunden hat.", zeilen };
  if (!grund) return grundWahl("Es fehlt, woher du es weißt.", zeilen, bsp, GRUND.WOHER);
  return { zeilen: [...zeilen, ["Grund", grund]], offen: ["Danach wird für jede dieser Leistungen ein Leistungsnachweis erwartet. Das Leistungsnachweis-Team bekommt eine Mitteilung."],
    schritt: { porte: EINGANG_TUER.ERWARTUNG, args: { posten: l.map(({ sid, datum, baustelleKey }) => ({ sid, datum, baustelleKey })), grund }, text: l.length === 1 ? "Die Leistung bestätigen" : `${l.length} Leistungen bestätigen` } };
}
// ---- 2. ce qui passe d'abord ----------------------------------------------------------------------------------------
const STUFE = [["hoch", /\b(?:hoch|hohe\w*|dringend\w*|wichtig\w*)\b/iu], ["niedrig", /\b(?:niedrig\w*|unwichtig\w*|gering\w*)\b/iu], ["normal", /\bnormal\w*\b/iu]];
const sache = (a) => ({ baustelle: txt((a.dossier || a.erwartung || {}).baustelle), anr: txt((a.dossier || a.erwartung || {}).anr), nummer: txt((a.dossier || {}).nummer), datum: (a.erwartung || {}).datum });
const sacheZeile = (a) => { const x = sache(a); return [x.baustelle || "ohne Baustelle", x.datum ? anzeigeTag(x.datum) : "", x.nummer, a.text].filter(Boolean).join(", "); };
async function prioLesen(o) {
  const bsp = "Zum Beispiel: Setze die Priorität für den Leistungsnachweis Hanau auf hoch, weil der Kunde wartet"; const { kopf, grund } = grundIm(o.satz); const g = await eingang(o); if (g.halt) return g; if (!g.rechte.prioritaet.darf) return { halt: g.rechte.prioritaet.grund };
  const { postfachAufgaben } = await import("../../ln/postfachFile.js"); const a = postfachAufgaben({ lesung: g.r.lesung, deckungsStand: g.r.deck, prioritaeten: g.r.stand.prioritaeten }); if (!a.gelesen) return { halt: "Die offenen Leistungsnachweise sind nicht gelesen. Es wird nichts geändert." };
  if (!a.aufgaben.length) return { halt: "Im Eingang der Leistungsnachweise ist gerade nichts offen." }; const stufe = STUFE.filter(([, re]) => re.test(kopf)).map(([s]) => s); const wann = zeitDit(kopf, o.jetzt);
  let l = a.aufgaben.filter((x) => hatOrt(kopf, sache(x))); if (wann && !wann.falsch && l.some((x) => sache(x).datum)) l = l.filter((x) => { const d = sache(x).datum; return d && d >= wann.ab && d <= wann.bis; });
  if (!l.length) return { halt: `Wily braucht den Leistungsnachweis: die Baustelle oder die Nummer. ${bsp}`, zeilen: [["Offen", kurz([...new Set(a.aufgaben.map((x) => sache(x).baustelle || x.text))])]] };
  if (l.length > 1 && stufe.length === 1 && !NUMMER.test(kopf)) { const rest = l.filter((x) => x.prioritaet.stufe !== stufe[0]); if (!rest.length) return { halt: `Die Priorität ist bei allen schon ${stufe[0]}.`, zeilen: l.slice(0, 6).map((x) => ["Leistungsnachweis", sacheZeile(x)]) }; l = rest; }
  const orte = [...new Set(l.filter((x) => sache(x).datum).map((x) => `${sache(x).baustelle}, ${anzeigeTag(sache(x).datum)}`))];
  if (l.length > 1 && !NUMMER.test(kopf) && orte.length === l.length) return { halt: "Mehrere passen. Welcher Leistungsnachweis ist gemeint?", zeilen: [["Zur Auswahl", orte.slice(0, 6).join(" · ")]] };
  const w = eins(l, kopf, sacheZeile, `Welcher Leistungsnachweis? Häng „Nummer 1“ an den Satz an. ${bsp}`); if (w.halt) return w; const x = w.x, vorher = x.prioritaet.stufe;
  const zeilen = [["Leistungsnachweis", sacheZeile(x)], ["Bisher", `${vorher}${x.prioritaet.quelle === "manager" ? `, gesetzt: ${x.prioritaet.grund}` : ""}`], ["Neu", stufe.length === 1 ? stufe[0] : "fehlt"]];
  if (stufe.length !== 1) return { halt: `Sag „hoch“, „normal“ oder „niedrig“. ${bsp}`, zeilen }; if (stufe[0] === vorher) return { halt: `Die Priorität ist schon ${vorher}.`, zeilen }; if (!grund) return grundWahl("Es fehlt der Grund.", zeilen, bsp, GRUND.PRIO);
  return { zeilen: [...zeilen, ["Grund", grund]], offen: ["Der Leistungsnachweis rückt in der Liste. Es geht nichts an den Kunden."], schritt: { porte: EINGANG_TUER.PRIO, args: { aufgabeId: x.id, stufe: stufe[0], grund }, text: `Die Priorität auf „${stufe[0]}“ setzen` } };
}
/** La date d'un Antrag, comme la lit la QM-Übersicht (`erstellt`, parfois un instant numérique). */
const antragZeit = (a) => { const x = a.erstellt != null ? a.erstellt : a.createdAt; return typeof x === "number" ? new Date(x) : x; };
// ---- 3. une demande qui attend : rappeler, sans décider ------------------------------------------------------------
async function nachfassenLesen(o) {
  const bsp = "Zum Beispiel: Fass beim Urlaubsantrag von Max Muster nach"; const tank = /\btank/iu.test(o.satz); const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: `Mehrere Personen heißen so: ${mehrdeutig.join(", ")}. Bitte Vor- und Nachnamen nennen.` };
  const [{ antwortLage }, { abwesenheitUnentschieden }, { nachfassEmpfaenger }, { DROLE_LABEL }] = await Promise.all([import("../../../lib/antwortzeit.js"), import("../../abwesenheit/logic.js"), import("../../audit/nachfassen.js"), import("../../../lib/roles.js")]);
  const art = tank ? "tankanfrage" : "antrag", [liste, regard] = await Promise.all([tank ? o.lesen.qmTank() : o.lesen.antraege(), o.lesen.qmRegard(art)]);
  if (!Array.isArray(liste) || !regard) return { halt: `${tank ? "Die Tankanfragen" : "Die Urlaubsanträge"} sind nicht gelesen. Es wird niemand erinnert.` };
  const offen = liste.filter((a) => a && (tank || (a.typ === "urlaub" && abwesenheitUnentschieden(a.status)))).map((a) => ({ a, name: txt(a.name || a.maName || a.mitarbeiter), maId: txt(a.maId || a.mitarbeiterId), zuletzt: regard[String(a.id)] || null, lage: antwortLage({ art, status: a.status, ts: tank ? a.createdAt : antragZeit(a), nachgefasstAm: regard[String(a.id)] || null }, { jetzt: o.jetzt }) })).filter((x) => x.lage.offen && x.lage.wartetAuf === "haus").sort((x, y) => (y.lage.werkstunden || 0) - (x.lage.werkstunden || 0));
  if (!offen.length) return { halt: tank ? "Keine Tankanfrage wartet auf eine Antwort." : "Kein Urlaubsantrag wartet auf eine Antwort." };
  const zeile = (x) => [x.name || "ohne Namen", x.a.von ? `${anzeigeTag(x.a.von)}${x.a.bis && x.a.bis !== x.a.von ? ` bis ${anzeigeTag(x.a.bis)}` : ""}` : txt(x.a.baustelle), x.lage.werkstunden == null ? "" : `wartet seit ${Math.round(x.lage.werkstunden)} Arbeitsstunden`].filter(Boolean).join(", ");
  const l = personen.length ? offen.filter((x) => personen.some((p) => (p.maId && p.maId === x.maId) || klein(p.name) === klein(x.name))) : offen; if (!l.length) return { halt: `Für ${personen.map((p) => p.name).join(", ")} wartet nichts auf eine Antwort.` };
  const w = eins(l, o.satz, zeile, `Bei welcher Anfrage? ${bsp}`); if (w.halt) return w; const x = w.x, an = nachfassEmpfaenger(art).map((r) => DROLE_LABEL[r] || r);
  return { zeilen: [[tank ? "Tankanfrage" : "Urlaubsantrag", zeile(x)], ["An", an.join(", ")], ...(x.zuletzt ? [["Zuletzt erinnert", anzeigeTag(berlinTag(new Date(x.zuletzt)))]] : [])], offen: ["Nachfassen erinnert. Es entscheidet nichts."],
    schritt: { porte: EINGANG_TUER.NACHFASSEN, args: { art, refId: x.a.id, werkstunden: x.lage.werkstunden }, text: `An ${tank ? "die offene Tankanfrage" : "den offenen Urlaubsantrag"}${x.name ? ` von ${x.name}` : ""} erinnern` } };
}

export const EINGANG_GESTEN = Object.freeze([
  { id: "ln-erwartung", titel: "Leistung bestätigen", auftrag: "aufgabe-zuweisen", ansichten: ["ln", "postfach"], recht: ["dateien"], re: /^(?:bitte\s+)?bestätig\S*\s+(?:.*\s)?(?:leistung|erwartung)(?=[\s,.:]|$)/iu, lesen: erwartungLesen },
  { id: "ln-prio", titel: "Priorität setzen", auftrag: "aufgabe-zuweisen", ansichten: ["ln", "postfach"], recht: ["dateien"], re: /^(?:bitte\s+)?(?:setz\S*|stell\S*|änder\S*|mach\S*)\s+(?:.*\s)?(?:priorität|prio)\b.*(?:\blns?\b|\bleistungsnachweis|\blnws?\b)/iu, lesen: prioLesen },
  { id: "qm-nachfassen", titel: "Nachfassen", auftrag: "erinnern", ansichten: ["qmcockpit"], recht: ["nachfassen"], re: /^(?:bitte\s+)?(?:(?:fass|hak)\S*\s+(?:.*\s)?nach(?=[\s,.:]|$)|frag\S*\s+(?:.*\s)?nach,?\s+(?:beim|bei)\b)/iu, passt: (s) => /\b(?:tankanfrage|urlaub|antrag)/iu.test(s), lesen: nachfassenLesen },
]);
export const EINGANG_LESEN = Object.freeze({
  qmRegard: async (art) => { const [{ nachfassenRepository }, { leseFehlerFuer }] = await Promise.all([import("../../audit/nachfassenRepository.js"), import("../../../lib/leseFehler.js")]); const r = await nachfassenRepository.regardJe(art); return leseFehlerFuer(["state:nachfassen"]) ? null : r; },
  qmTank: async () => { const { RS_LESEN } = await import("./rsLesen.js"); const d = await RS_LESEN.rsKraftstoff(); return d ? d.anfragen : null; },
});

const repo = async () => (await import("../../ln/postfachRepository.js")).lnPostfachRepository;
export const eingangTueren = () => ({
  [EINGANG_TUER.ERWARTUNG]: async ({ posten = [], grund, von } = {}) => {
    const r = await repo(), neu = []; let warum = ""; for (const p of posten) { const x = await r.erwartungBestaetigen({ ...p, von, grund }); if (x && x.refus) warum = refusText(x); else neu.push(p.sid); }
    if (warum) return { ...nein(neu.length ? "teilweise" : "abgelehnt", neu.length ? `${neu.length} von ${posten.length} Leistungen bestätigt. ${warum}` : warum), neu, teil: neu.length > 0 }; return { ok: true, neu };
  },
  lnErwartungZurueck: async ({ ergebnis, von } = {}) => {
    const l = L(ergebnis && ergebnis.neu); if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const r = await repo(); let warum = "", offen = 0; for (const sid of l) { const x = await r.erwartungZuruecknehmen({ sid, von, grund: RUECKNAHME }); if (x && x.refus) { offen += 1; warum = refusText(x); } }
    return offen ? nein("teilweise", `${offen} von ${l.length} ließen sich nicht zurücknehmen. ${warum}`) : { ok: true };
  },
  [EINGANG_TUER.PRIO]: async ({ aufgabeId, stufe, grund, von } = {}) => { const r = await repo(), alt = (await r.stand()).prioritaeten[aufgabeId] || null; const x = await r.prioritaetSetzen({ aufgabeId, stufe, grund, von }); return x && x.refus ? nein("abgelehnt", refusText(x)) : { ok: true, am: x.prioritaet.am, vorher: alt }; },
  lnPrioritaetZurueck: async ({ aufgabeId, ergebnis, von } = {}) => {
    const e = ergebnis || {}; if (!e.am) return nein("nichts", "Hier ist nichts zurückzunehmen.");
    try { await (await import("../../ln/rueckweg1224.js")).postfachRueckweg.prioritaetZuruecksetzen({ aufgabeId, am: e.am, vorher: e.vorher || null, von, grund: RUECKNAHME }); return { ok: true }; } catch (x) { return nein("geaendert", txt(x && x.message) || "Diese Priorität wurde inzwischen geändert. Es wird nichts überschrieben."); }
  },
  [EINGANG_TUER.NACHFASSEN]: async ({ art, refId, werkstunden } = {}) => {
    const { nachfassenRepository, nachfassGlockeLaeuten } = await import("../../audit/nachfassenRepository.js"); const alt = (await nachfassenRepository.liste()).find((e) => e && e.art === art && String(e.refId) === String(refId));
    const r = await nachfassenRepository.nachfassen({ art, refId, werkstunden }); if (r.wiederholung) return { ok: true, neu: false, hinweis: "Schon erinnert, nichts Neues geschickt." };
    const an = await nachfassGlockeLaeuten(r); return { ok: true, neu: true, am: r.nachgefasstAm, vorher: alt ? { ts: alt.ts, nummer: alt.nummer || 1 } : null, hinweis: an ? null : "Die Erinnerung ist festgehalten, aber nicht zugestellt." };
  },
  qmNachfassenZurueck: async ({ art, refId, ergebnis, von } = {}) => {
    const e = ergebnis || {}; if (!e.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: die Erinnerung war schon vorher da.");
    try { await (await import("../../audit/rueckweg1224.js")).nachfassenRueckweg.nachfassenZuruecknehmen({ art, refId, am: e.am, vorher: e.vorher, akteur: von, grund: RUECKNAHME }); return { ok: true }; } catch (x) { return nein("geaendert", txt(x && x.message) || "Inzwischen wurde noch einmal erinnert. Es wird nichts zurückgenommen."); }
  },
});
