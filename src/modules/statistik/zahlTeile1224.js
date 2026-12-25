// ============================================================
//  FONCTIONS-1, 24.12.2026 (COORD) — « Jede Zahl der Statistik öffnet, woraus sie besteht. » Schalter statistik:zahl_oeffnet_1224.
//  Hier wird nichts neu gerechnet : die Teile kommen aus denselben Objekten wie die Zahl (Zeile der Rentabilität, buildGeld, Kostenpositionen).
//  Ergeben die Teile die Zahl nicht auf den Cent, steht der Unterschied als eigene Zeile da, nie still.
//  Teil : { wort, betrag, tag?, neben?, sprung?: {k, s} (eine andere Zahl dieses Tabelle), ziel?: {view, opt?, feld?, haus?} (der Eintrag) }
//  Lohn : je Kasten, nie je Person ; Kästen mit ein oder zwei Personen stehen zusammen, wenn das Profil keinen Verdienst je Person sieht.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { clean } from "../../lib/format.js"; import { isoDay, isoWeek, isoJahr } from "../../lib/dates.js";
import { ansichtenVon } from "../../lib/roles.js"; import { anteilDerRechnung, restNetto } from "../../lib/geld.js"; import { zeileSelektor } from "../../lib/navigation/feldZiel1224.js";
import { defizitPosten, inPeriode, seauExportZeilen, sonstigeMitSeauen, kostenQuelleWort } from "./logic.js"; import { KAT_LABEL } from "./kostenKategorien.js"; import { KLEINE_GRUPPE_AB } from "./lohnSichtbarkeit.js";

export const ZAHL_OEFFNET_SCHALTER = "statistik:zahl_oeffnet_1224";
export function zahlOeffnetAn() { try { return schalterAn(ZAHL_OEFFNET_SCHALTER) === true; } catch { return false; } }

export const SUMME = "\u0000summe";
/** Die Posten der Kosten, in der Reihenfolge der Tabelle. */
export const POSTEN = Object.freeze([["lohn", "Lohn"], ["kraftstoff", "Kraftstoff"], ["material", "Material"], ["unterkunft", "Unterkunft"], ["sonstige", "Sonstige"], ["pauschalUmlage", "Pauschal-Umlage"]]);
export const SPALTEN_WORT = Object.freeze({ erloes: "Erlös", ...Object.fromEntries(POSTEN), kosten: "Kosten", gewinn: "Gewinn mit Plan", marge: "Marge", eingegangen: "Eingegangen", zuKassieren: "Noch zu kassieren", kfz: "Kfz-Kosten", sonstigeRest: "Verwaltung & Sonstige", ohneBaustelle: "Gemeinkosten / ohne Baustelle" });
const ct = (x) => Math.round((+x || 0) * 100), eur = (c) => c / 100;
const gleich = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();

const QUELLE_VIEW = Object.freeze({ material: "material", kraftstoff: "fuel", fuhrpark_kosten: "fzkosten", fuhrpark_ereignis: "fzereignis", fuhrpark_versicherung: "fzversicherung", unterkunft: "unterkunft", schulung: "schulungen", finanzen: "finanzen", eigene: "statkosten", verwaltung: "kosten" });
const css = (s) => String(s).replace(/["\\]/g, "\\$&");
/** Die Bewegungen stehen in Material hinter « QR-Verfolgung & Verlauf », dann « Journal ». true : das Journal kommt. */
const journalAuf = (doc) => { const j = doc.querySelector('[data-anker="material.verfolgung-tab-journal"]'); if (j) { j.click(); return true; } const v = doc.querySelector('[data-anker="zentrale.material.verfolgung"],[data-anker="material.bereich-verfolgung"]'); if (v && v.getAttribute("aria-current") !== "page") v.click(); return false; };
/** « Kabel [Material-Ausgabe] » : die Quelle steht schon daneben. */
export const ohneQuelle = (s) => clean(s).replace(/ \[[^\]]*\]$/, "");
/** Wo eine Kostenposition eingetragen ist. Steht ihr Schirm nicht im Menü : ihre Zeile in der Kosten-Zuordnung ; auch die nicht : null (kein Knopf). */
export function positionZiel(kp, darf = () => true) {
  if (!kp || !kp.id) return null;
  const q = clean(kp.quelle), id = clean(kp.quelleId) || clean(kp.id);
  const view = q ? QUELLE_VIEW[q] || QUELLE_VIEW[q.split("_")[0]] : kp.eigen ? QUELLE_VIEW.eigene : QUELLE_VIEW.verwaltung;
  if (view && darf(view)) return q === "unterkunft" ? { view, haus: id } : /^material_(?!miete)/.test(q) ? { view, feld: `[data-material-key="${css(id)}"]`, oeffner: journalAuf } : { view, feld: zeileSelektor(id) };
  return darf("statzuord") ? { view: "statzuord", feld: zeileSelektor(kp.id) } : null;
}
/** Eine Rechnung im LN-Management, Reiter « Rechnungen ». */
export const rechnungZiel = (nr, darf, weekTag = null) => (clean(nr) && clean(nr) !== "ohne Nummer" && darf("ln") ? { view: "ln", opt: { genau: true, unteransicht: "rechnung", ...(weekTag ? { weekTag } : {}) }, feld: `[data-such-key="rechnung:${css(clean(nr))}"]` } : null);
/** Der Unterschied zwischen Zahl und Teilen als eigene Zeile. */
export function mitRest(teile, wert, wort) {
  const d = ct(wert) - teile.reduce((a, t) => a + ct(t.betrag), 0); if (!d) return teile;
  return [...teile, { wort: Math.abs(d) < 100 ? "Rundung" : wort, betrag: eur(d) }];
}
const seauZiel = (art, darf) => { const lohn = ["mindest", "kategorien", "buero", "azk"].includes(art), view = lohn ? "lohnauto" : "statzuord"; return darf(view) ? { view, ...(lohn ? { opt: { tab: "monat" } } : {}) } : null; };
/** Ein Betrag ohne Baustelle : wohin sein Klick führt. Lohn → der Lohnmonat, alles andere → die Kosten-Zuordnung. null : der Schirm steht nicht im Menü. */
export function seauTuer(art, drole, goto) {
  try { const menue = ansichtenVon(drole) || [], z = typeof goto === "function" ? seauZiel(art, (v) => menue.includes(v)) : null; return z ? () => goto(z.view, z.opt) : null; } catch { return null; }
}
const kwWort = (d) => `KW ${isoWeek(d)}/${isoJahr(d)}`;

function lohnTeile(z, { geld, weeks, periode, anker, darf, jePerson, agregatTs, tagWort }) {
  const ag = +z.arbeitgeber > 0 ? [{ wort: "Arbeitgeberanteile", betrag: z.arbeitgeber, ziel: darf("lohnauto") ? { view: "lohnauto", opt: { tab: "konditionen" }, feld: '[data-testid="lohn-arbeitgeber-prozent"]' } : null }] : [];
  if (agregatTs) return mitRest([...ag], z.lohn, "Summe aus dem Lohn").map((t) => (t.wort === "Summe aus dem Lohn" ? { ...t, neben: `Stand ${tagWort(agregatTs)}`, ziel: darf("lohnauto") ? { view: "lohnauto", opt: { tab: "monat" } } : null } : t));
  const je = new Map(), klein = { c: 0, n: 0 };
  for (const e of (geld && geld.all) || []) {
    const b = +((geld.lohnBy || {})[e.id]) || 0; if (!b || !gleich(e.baustelle, z.baustelle) || !inPeriode(e.date, periode, anker)) continue;
    const k = `${e.wi}|${e.block}`, x = je.get(k) || { summe: 0, personen: new Set(), schichten: 0, date: e.date, wi: e.wi, bi: e.block };
    x.summe += b; x.personen.add(clean(e.name).toLowerCase()); x.schichten += 1; if (e.date < x.date) x.date = e.date; je.set(k, x);
  }
  const teile = [];
  for (const x of [...je.values()].sort((a, b) => b.date - a.date)) {
    const n = x.personen.size; if (!jePerson && n < KLEINE_GRUPPE_AB) { klein.c += ct(x.summe); klein.n += 1; continue; }
    const w = (weeks || [])[x.wi];
    teile.push({ wort: kwWort(x.date), neben: { schichten: x.schichten, personen: n }, betrag: eur(ct(x.summe)), ziel: w && darf("plan") ? { view: "plan", opt: { genau: true, weekTag: w.tag, bi: x.bi } } : null });
  }
  if (klein.n) teile.push({ wort: "Kästen mit ein oder zwei Personen", betrag: eur(klein.c) });
  // 25.12.2026 : das Verpflegungsgeld ist im Lohn der Baustelle drin und stand hier als « Nicht einzeln belegt »
  let vma = 0, n = 0; for (const e of (geld && geld.all) || []) { const v = +(((geld.lohnTeileBy || {})[e.id] || {}).vma) || 0; if (v && gleich(e.baustelle, z.baustelle) && inPeriode(e.date, periode, anker)) { vma += v; n += 1; } }
  const essen = ct(vma) ? [{ wort: "Verpflegungsgeld", neben: { schichten: n }, betrag: eur(ct(vma)), ziel: darf("lohnauto") ? { view: "lohnauto", opt: { tab: "monat" } } : null }] : [];
  return mitRest([...teile, ...essen, ...ag], z.lohn, "Nicht einzeln belegt");
}

function erloesTeile(z, { geld, weeks, periode, anker, darf }, s = "erloes") {   // `s` : eingegangen und zuKassieren sind die zwei Hälften des Erlöses
  const je = new Map(), dazu = (nr, c, art, tag) => { if (!c) return; const x = je.get(nr) || { ein: 0, offen: 0, tag: null }; x[art] += c; x.tag = x.tag || tag || null; je.set(nr, x); };
  const roh = new Map();
  for (const e of (geld && geld.all) || []) { if (!gleich(e.baustelle, z.baustelle) || !inPeriode(e.date, periode, anker)) continue; for (const [nr, b] of Object.entries((geld.erloesQuellen || {})[e.id] || {})) roh.set(nr, (roh.get(nr) || 0) + b); }
  if (s !== "zuKassieren") roh.forEach((b, nr) => dazu(nr, ct(b), "ein"));
  const tagVon = (f) => { const s = clean(f && (f.datum || f.von)); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const d = s ? new Date(s) : null; return d && !isNaN(d) ? isoDay(d) : ""; };
  if (z.margeBasis === "rechnung" && s !== "eingegangen") for (const f of (geld && geld.forderungen) || []) { const t = f && tagVon(f); if (!t || !inPeriode(t, periode, anker) || f.offen == null || f.offen === "") continue; dazu(clean(f.nr) || "ohne Nummer", ct(restNetto(f) * anteilDerRechnung(f, z.baustelle)), "offen", t); }
  // die Woche der Rechnung : die ihrer Schichten ; noch nichts bezahlt : die letzte Woche dieser Baustelle bis zum Rechnungstag
  const hier = ((geld && geld.all) || []).filter((e) => gleich(e.baustelle, z.baustelle)).sort((a, b) => b.date - a.date);
  const wocheDer = (nr, tag) => { const e = hier.find((x) => ((geld.erloesQuellen || {})[x.id] || {})[nr]) || hier.find((x) => !tag || isoDay(x.date) <= tag) || hier[0], w = e && (weeks || [])[e.wi]; return w ? w.tag : null; };
  const tage = new Map(((geld && geld.rechnungen) || []).map((r) => [clean(r.nr), tagVon(r)]));
  const teile = [...je].map(([nr, x]) => ({ nr, ...x, tag: x.tag || tage.get(nr) || null })).sort((a, b) => String(b.tag || "").localeCompare(String(a.tag || ""))).map((x) => ({
    wort: x.nr === "manuell" ? "Von Hand eingetragen" : "Rechnung", nr: x.nr === "manuell" ? null : x.nr, tag: x.tag, neben: x.ein && x.offen ? "teils bezahlt" : x.offen ? "offen" : "bezahlt", betrag: eur(x.ein + x.offen),
    ziel: x.nr !== "manuell" ? rechnungZiel(x.nr, darf, wocheDer(x.nr, x.tag)) : null }));
  return mitRest(teile, z[s], "Nicht einzeln belegt");
}

/** Das Cockpit trennt « Sonstige » : Kfz-Kosten und der Rest (firmenkosten.js#kostenPostenAus). */
const IN_SONSTIGE = new Set(["kfz", "sonstigeRest"]);
function positionTeile(z, s, { geld, weeks, alleKosten, darf }) {
  const nach = new Map((alleKosten || []).filter((k) => k && k.id != null).map((k) => [String(k.id), k])), einsatz = new Map(((geld && geld.all) || []).map((e) => [String(e.id), e]));
  const teile = [], fahrten = new Map();
  for (const h of z.herkunft || []) {
    if (h.spalte !== (IN_SONSTIGE.has(s) ? "sonstige" : s)) continue;
    if (IN_SONSTIGE.has(s)) { const kp = nach.get(String(h.id)); if ((defizitPosten(h.kategorie, kp && kp.kategorieFrei) === "kfz") !== (s === "kfz")) continue; }
    if (h.quelle === "schaetzung") { const e = einsatz.get(String(h.id).slice("schaetzung:".length)), k = e ? String(e.wi) : "—", x = fahrten.get(k) || { c: 0, n: 0, tag: h.datum, e }; x.c += ct(h.betrag); x.n += 1; if (h.datum && (!x.tag || h.datum < x.tag)) x.tag = h.datum; fahrten.set(k, x); continue; }
    teile.push({ wort: ohneQuelle(h.label), tag: h.datum, neben: [KAT_LABEL[h.kategorie] || h.kategorie, h.quelle && h.quelle !== "eigene" ? kostenQuelleWort(h.quelle) : null], betrag: h.betrag, fahrzeug: h.fahrzeug || null, ziel: positionZiel(nach.get(String(h.id)) || { id: h.id, quelle: h.quelle === "eigene" ? null : h.quelle, eigen: h.quelle === "eigene" }, darf) });
  }
  for (const x of fahrten.values()) { const w = x.e && (weeks || [])[x.e.wi]; teile.push({ wort: "Kraftstoff geschätzt", tag: x.tag, neben: { fahrten: x.n }, betrag: eur(x.c), ziel: w && darf("fuel") ? { view: "fuel", opt: { genau: true, weekTag: w.tag } } : null }); }
  teile.sort((a, b) => String(b.tag || "").localeCompare(String(a.tag || "")));
  return mitRest(teile, z[s], "Nicht einzeln belegt");
}

/** Die Umlage : die Kosten, die auf mehrere Baustellen verteilt sind, mit ihrem ganzen Betrag ; der Anteil steht im Satz darüber. */
function umlageTeile(z, { res, alleKosten, darf }) {
  const nach = new Map((alleKosten || []).filter((k) => k && k.id != null).map((k) => [String(k.id), k])), p = (res && res.pauschal) || {};
  const teile = (p.items || []).filter((i) => i && i.schluessel !== "nicht_zugeordnet" && !/^leistungszeitraum/.test(String(i.schluessel)) && ct(i.betrag)).map((i) => ({ wort: ohneQuelle(i.label), betrag: i.betrag, ziel: positionZiel(nach.get(String(i.id)), darf) }));
  if (ct(p.carburant)) teile.unshift({ wort: "Kraftstoff ohne Baustelle", betrag: p.carburant });
  return teile;
}

const OHNE_BAU = new Set(["gemeinkosten", "offen"]);
/** Was keine Baustelle trägt : jede offene Position einzeln, dann die Gemeinkosten. */
function ohneBaustelleTeile(z, { res, alleKosten, darf }) {
  const nach = new Map((alleKosten || []).filter((k) => k && k.id != null).map((k) => [String(k.id), k])), seau = (art) => (z.seaue || []).filter((x) => x && x.art === art).reduce((a, x) => a + ct(x.betrag), 0);
  const einzeln = (l, neben) => (l || []).filter((i) => i && ct(i.betrag)).map((i) => { const kp = nach.get(String(i.id)); return { wort: ohneQuelle(i.label), tag: (kp && clean(kp.datum).slice(0, 10)) || null, neben, betrag: i.betrag, ziel: positionZiel(kp, darf) }; }), p = (res && res.pauschal) || {};
  const offen = einzeln((p.items || []).filter((i) => i && i.schluessel === "nicht_zugeordnet"), "Ohne Baustelle"), gemein = einzeln(p.gemein, "Gemeinkosten").sort((a, b) => b.betrag - a.betrag);
  const allgemein = seau("gemeinkosten"), wert = eur(allgemein + seau("offen"));
  return { wert, teile: mitRest([...offen, ...(gemein.length ? gemein : allgemein ? [{ wort: "Gemeinkosten", neben: "Auf keine Baustelle verteilt", betrag: eur(allgemein), ziel: seauZiel("gemeinkosten", darf) }] : [])], wert, "Nicht einzeln belegt") };
}

/**
 * → { titel: [Baustelle | null, Spalte], wert, satz?: {art, …}, teile } oder null.
 * `k` : Baustelle oder SUMME ; `s` : Spalte ; `darf(view)` : steht der Schirm im Menü ; `jePerson` : sieht den Verdienst je Person ; `tagWort` : ISO → Datum in Worten.
 */
export function zahlTeile({ k, s, res, geld = null, weeks = [], alleKosten = [], periode, anker, lohnUnbekannt = false, jePerson = false, agregatTs = null, darf = () => true, tagWort = (t) => t } = {}) {
  const ganz = k === SUMME, z = res && (ganz ? res.summe : (res.zeilen || []).find((r) => r.baustelle === k)); if (!z || !SPALTEN_WORT[s]) return null;
  const wert = ganz && s === "sonstige" ? sonstigeMitSeauen(z) : z[s], kopf = { titel: [ganz ? null : z.baustelle, SPALTEN_WORT[s]], wert }, q = { res, geld, weeks, alleKosten, periode, anker, jePerson, agregatTs, darf, tagWort };
  const sp = (w, x, b) => ({ wort: w, betrag: b, sprung: { k, s: x } });
  if (s === "marge") return { ...kopf, satz: { art: "marge" }, teile: [sp("Gewinn mit Plan", "gewinn", z.gewinn), sp("Erlös", "erloes", z.erloes)] };
  if (s === "gewinn") return { ...kopf, satz: { art: "gewinn" }, teile: mitRest([sp("Erlös", "erloes", z.erloes), sp("Kosten", "kosten", -z.kosten)], z.gewinn, "Nicht einzeln belegt") };
  const seaue = ganz ? seauExportZeilen({ summe: z }) : [];
  if (s === "kosten") return { ...kopf, teile: mitRest(POSTEN.filter(([x]) => !(x === "lohn" && lohnUnbekannt)).map(([x, w]) => sp(w, x, ganz && x === "sonstige" ? sonstigeMitSeauen(z) : z[x] || 0)).filter((t) => ct(t.betrag)), z.kosten, "Nicht einzeln belegt") };
  if (s === "lohn" && lohnUnbekannt) return null;
  if (s === "ohneBaustelle") return ganz ? { ...kopf, ...ohneBaustelleTeile(z, q) } : null;
  if (ganz) return { ...kopf, dazu: ausserhalbDerSpalte(s, res), teile: mitRest((res.zeilen || []).filter((r) => ct(r[s])).map((r) => ({ wort: r.baustelle, name: true, betrag: r[s], sprung: { k: r.baustelle, s } })).sort((a, b) => Math.abs(b.betrag) - Math.abs(a.betrag)).concat(s === "sonstige" || s === "lohn" ? seaue.filter((x) => ct(x[s])).map((x) => ({ wort: x.baustelle, betrag: x[s], ...(OHNE_BAU.has(x.art) ? { sprung: { k, s: "ohneBaustelle" } } : { ziel: seauZiel(x.art, darf) }) })) : []), wert, "Nicht einzeln belegt") };
  if (s === "erloes" || s === "eingegangen" || s === "zuKassieren") return { ...kopf, teile: erloesTeile(z, q, s) };
  if (s === "lohn") return { ...kopf, teile: lohnTeile(z, q) };
  if (s === "pauschalUmlage") return { ...kopf, satz: { art: "umlage", anteil: z.pauschalUmlage, ganz: (res.pauschal || {}).verteilt }, teile: umlageTeile(z, q) };
  return { ...kopf, teile: positionTeile(z, s, q) };
}

/** Kraftstoff, Material, Unterkunft und Kfz stehen nur mit dem in ihrer Spalte, was eine Baustelle trägt. Der Rest steht in der Umlage oder ohne Baustelle :
 *  hier, wie viel, damit die Zahl der Abteilung und die der Statistik zusammenpassen. → [{ wo: "umlage" | "ohne", betrag, sprung }] */
export function ausserhalbDerSpalte(s, res) {
  if (!["kraftstoff", "material", "unterkunft", "kfz"].includes(s) || !res || !res.pauschal) return [];
  const p = res.pauschal, items = (p.items || []).filter((i) => i && !/^leistungszeitraum/.test(String(i.schluessel))), su = (l) => l.filter((i) => i && i.posten === s).reduce((a, i) => a + ct(i.betrag), 0);
  const umlage = su(items.filter((i) => i.schluessel !== "nicht_zugeordnet")) + (s === "kraftstoff" ? ct(p.carburant) : 0), ohne = su(items.filter((i) => i.schluessel === "nicht_zugeordnet")) + su(p.gemein || []);
  return [umlage ? { wo: "umlage", betrag: eur(umlage), sprung: { k: SUMME, s: "pauschalUmlage" } } : null, ohne ? { wo: "ohne", betrag: eur(ohne), sprung: { k: SUMME, s: "ohneBaustelle" } } : null].filter(Boolean);
}

const teileVon = (summe) => ((summe && summe.teile) || []).filter((t) => t && t.wert != null);
/** Der Verlauf in « Wirtschaft » : eine Woche oder ein Monat (`p` aus wirtschaft.js#reihen). Kosten je Tag, Rechnungen einzeln, das Ergebnis aus beiden. */
export function verlaufTeile(p, s, { weeks = [], darf = () => true, wochenIndex = () => -1 } = {}) {
  if (!p) return null; const kopf = { titel: [/^\d{4}-\d{2}$/.test(p.key) ? `${p.key.slice(5)}.${p.key.slice(0, 4)}` : p.key, s === "ergebnis" ? "Ergebnis" : s === "kosten" ? "Kosten" : "Erlöse fakturiert"] };
  if (s === "ergebnis") return p.ergebnis == null ? null : { ...kopf, wert: p.ergebnis, satz: { art: "gewinn" }, teile: [{ wort: "Erlöse fakturiert", betrag: p.fakturiert.wert, sprung: { k: p.key, s: "fakturiert" } }, { wort: "Kosten", betrag: -p.kosten.wert, sprung: { k: p.key, s: "kosten" } }] };
  if (s === "fakturiert") return { ...kopf, wert: p.fakturiert.wert, teile: mitRest(teileVon(p.fakturiert).map((t) => ({ wort: "Rechnung", nr: t.id, betrag: t.wert, ziel: rechnungZiel(t.id, darf) })), p.fakturiert.wert, "Nicht einzeln belegt") };
  return { ...kopf, wert: p.kosten.wert, teile: mitRest(teileVon(p.kosten).map((t) => { const tag = (/^kosten:(\d{4}-\d{2}-\d{2})$/.exec(String(t.id)) || [])[1] || null, w = tag ? weeks[wochenIndex(tag)] : null; return { wort: tag ? "" : "Ohne Tag", tag, betrag: t.wert, ziel: w && darf("plan") ? { view: "plan", opt: { genau: true, weekTag: w.tag } } : null }; }).sort((a, b) => String(b.tag || "").localeCompare(String(a.tag || ""))), p.kosten.wert, "Nicht einzeln belegt") };
}
/** Die Vergleichsreferenz : eigener Wert = Kosten ÷ Nenner ; der Median : die Baustellen, die er vergleicht (ein Klick zeigt sie). */
export function vergleichTeile(v, s, zeile, nennerZahl) {
  if (!v || !v.vergleichbar || !zeile) return null; const wort = v.nennerWort;
  if (s === "eigen") return { titel: [zeile.baustelle, "Kosten"], wert: v.eigen, satz: { art: "geteilt", ganz: zeile.kosten, zahl: nennerZahl, wort }, teile: [{ wort: "Kosten", betrag: zeile.kosten, sprung: { k: zeile.baustelle, s: "kosten", oben: true } }] };
  if (s === "median") return { titel: [null, "Median"], wert: v.median, satz: { art: "median" }, teile: [...(v.kandidaten || [])].sort((a, b) => b.wert - a.wert).map((k) => ({ wort: k.baustelle, name: true, betrag: k.wert, wahl: k.baustelle })) };
  return { titel: [null, "Abweichung"], wert: v.abweichung, satz: { art: "abweichung" }, teile: [{ wort: "Diese Baustelle", betrag: v.eigen, sprung: { k: zeile.baustelle, s: "eigen" } }, { wort: "Median", betrag: -v.median, sprung: { k: zeile.baustelle, s: "median" } }] };
}
