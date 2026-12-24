// ============================================================
//  A6 · 23.12.2026 — INFO-STANDARD (Ordnung des Chefs, 14:05) FÜR « RENTABILITÄT JE BAUSTELLE ».
//
//  GEMESSEN : 15 Alarmzeilen für 6 Ursachen, dieselbe Baustelle bis zu dreimal, « Datenqualität 55 % » ohne Folge, ohne Weg.
//  HIER : eine Ursache = eine Zeile, mit Was, Seit wann, Warum, Folge, Was tun und wer, Woher, und ihrer genauen Liste.
//  Reine Lesart dessen, was das Cockpit schon gerechnet hat (`pilot.rows`, `geld`, `doppelVerdacht`) : kein Betrag wird neu
//  gerechnet, keine Glocke, keine Regel ändert sich. Die Zahl einer Zeile ist IMMER die Länge oder die Summe ihrer Liste.
//  Was die App nicht weiß, steht als Satz da, nie als 0.
//  Schlüssel read_from["controlling:info_standard_1223"] = "an" ; fehlt = AUS = die Alarmliste wie bisher.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean, euro, prozent } from "../../lib/format.js";
import { anzeigeTag, isoDay } from "../../lib/dates.js";
import { inPeriode } from "./logic.js";
import { fehltWeil, ohneAus, ohneText } from "./quellenGelesen1224.js"; import { rechnungsAnteil, wirtschaftRegelnMitStandard } from "./wirtschaft.js";

export const CONTROLLING_INFO_SCHALTER = "controlling:info_standard_1223";
export const controllingInfoAn = () => { try { return schalterAn(CONTROLLING_INFO_SCHALTER); } catch { return false; } };

const R2 = (n) => Math.round((+n || 0) * 100) / 100;
const summe = (l) => R2(l.reduce((s, x) => s + (+x.betrag || 0), 0));
const schl = (b) => clean(b).toLowerCase();
const tagVon = (d) => { if (!d) return ""; const s = String(d); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const x = d instanceof Date ? d : new Date(d); return isNaN(x) ? "" : isoDay(x); };
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
/** N6 24.12. — der Tag, an dem die aufgelaufenen Kosten den zugeordneten Erlös überstiegen (`kostenJeTag`, jeder Cent unter seinem Tag).
 *  null : nicht im Minus, oder ein Teil der Kosten trägt keinen Tag (dann wäre der Tag geraten). */
export function tagImMinus(zeile) {
  if (!zeile || !(zeile.gewinn < 0)) return null;
  const ct = (x) => Math.round((+x || 0) * 100), je = Object.entries(zeile.kostenJeTag || {}).filter(([t, b]) => t && ct(b)).sort(([a], [b]) => (a < b ? -1 : 1));
  if (!je.length || je.reduce((s, [, b]) => s + ct(b), 0) !== ct(zeile.kosten)) return null;
  let auf = 0; for (const [t, b] of je) { auf += ct(b); if (auf > ct(zeile.erloes)) return t; }
  return null;
}
/** Der Satz « seit wann » für eine oder mehrere Zeilen. */
export function seitMinus(zeilen, zeitraum) {
  const im = (zeilen || []).filter((z) => z && z.gewinn < 0), tage = im.map(tagImMinus).filter(Boolean).sort();
  if (!im.length) return `im Zeitraum ${zeitraum}, noch nicht im Minus`;
  return tage.length ? `im Minus seit ${anzeigeTag(tage[0])}: ab da mehr Kosten als Erlös` : `im Zeitraum ${zeitraum}; ein Teil der Kosten ist ohne Tag eingetragen`;
}
const erster = (l) => l.map((x) => x.tag).filter(Boolean).sort()[0] || "";

/** Die Schichten je Baustelle : `zaehlt` nach derselben Regel wie `rentabilitaetJeBaustelle` (`row.anzahl`), `offen` nach der von
 *  `einsatzKennzahlenJeBaustelle`. Eine unbestätigte Schicht zählt oft noch nicht : sie fehlt in den Kosten, nicht hier. */
export function schichtenJeBaustelle({ einsaetze = [], periode, anker, lohnBy = {} }) {
  const by = new Map();
  for (const e of einsaetze || []) {
    if (!e || !inPeriode(e.date, periode, anker)) continue;
    const ohneStunden = e.net != null && !(+e.net > 0) && !(+(lohnBy || {})[e.id] > 0);
    const zaehlt = !!(e.wirk && e.wirk.zaehlt) && !ohneStunden, offen = !!(e.unbestaetigt || e.lohnZaehltNicht);
    if (!zaehlt && !offen) continue;
    const k = schl(e.baustelle); if (!k) continue;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push({ id: e.id, name: clean(e.name), tag: tagVon(e.date), zaehlt, offen });
  }
  return by;
}

/**
 *  @returns {{ satz, stand, luecke, faelle:[{typ,gruppe,was,seit,warum,folge,dran,woher,betrag,tun,liste}] }}
 *  `tun` : { wort, view } (andere Seite) oder { wort, baustelle } (Zeile im Pilotage).
 */
export function wirtschaftLage({ rows = [], schichten = new Map(), heute, zeitraum = "", regeln = null, doppel = [], kosten = [],
  nichtZugeordnet = 0, forderungen = [], echterKraftstoff = null, entscheidungenGelesen = true, firma = null } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln), A = (r) => schichten.get(schl(r.baustelle)) || [], S = (r) => A(r).filter((x) => x.zaehlt);
  const bis = (l) => l.filter((x) => !x.tag || x.tag <= heute), nach = (l) => l.filter((x) => x.tag && x.tag > heute);
  const faelle = [], ohne = ohneText(ohneAus(rows));   // 24.12. : nicht gelesene Kostenquellen, einmal gesagt
  const fall = (f) => { if (f.liste.length) faelle.push(f); };
  const namen = (l) => { const n = l.map((x) => x.baustelle); return n.length > 3 ? `${n.slice(0, 3).join(", ")} und ${n.length - 3} weitere` : n.join(", "); };

  { // 1 · Kosten ohne Rechnung
    const l = rows.filter((r) => r.anzahl > 0 && !(r.erloes > 0)).map((r) => { const s = S(r), g = bis(s);
      return { baustelle: r.baustelle, tag: erster(s), betrag: R2(r.kosten), geleistet: g.length, geplant: s.length - g.length,
        text: `${zahl(g.length, "Schicht", "Schichten")} bis heute${s.length > g.length ? `, ${s.length - g.length} geplant` : ""}, erste am ${anzeigeTag(erster(s)) || "nicht eingetragen"}` }; }).sort((a, b) => b.betrag - a.betrag);
    const g = l.reduce((s, x) => s + x.geleistet, 0);
    fall({ typ: "rechnung", gruppe: "geld", liste: l, betrag: summe(l),
      was: `${zahl(l.length, "Baustelle", "Baustellen")} ohne Rechnung: ${namen(l)}`,
      seit: erster(l) ? `seit der ersten Schicht am ${anzeigeTag(erster(l))}` : "Datum der ersten Schicht nicht eingetragen",
      warum: `Für ${zahl(g, "geleistete Schicht", "geleistete Schichten")} steht in ${zeitraum} kein Erlös: keine Rechnung ist zugeordnet.`,
      folge: `${euro(summe(l))} Kosten stehen ohne Erlös da`,
      tun: { wort: "Rechnung zuordnen", view: "defizit" }, dran: "Statistik, Geschäftsführung",
      woher: "aus den Schichten im Wochenplan und dem Rechnungsausgang" });
  }
  { // 2 · unter der Marge, ohne Entscheidung
    const rot = entscheidungenGelesen ? rows.filter((r) => r.status && r.status.stufe === "rot" && !r.entscheidungenOffen) : [], prog = rot.filter((r) => r.prognose);
    const l = rot.map((r) => ({ baustelle: r.baustelle, betrag: R2(r.gewinn), tag: "",
      text: `Marge ${r.marge == null ? "nicht berechenbar" : prozent(r.marge)}${r.prognose ? `, bis Projektende geschätzt ${euro(r.prognose.ergebnis)}` : ""}` })).sort((a, b) => a.betrag - b.betrag);
    const minus = R2(l.reduce((s, x) => s + Math.min(0, x.betrag), 0));
    fall({ typ: "entscheidung", gruppe: "geld", liste: l, betrag: Math.abs(minus),
      was: `${zahl(l.length, "Baustelle", "Baustellen")} rot, noch nichts entschieden: ${namen(l)}`,
      seit: seitMinus(rot, zeitraum),
      warum: `Marge oder Prognose liegt unter ${prozent(R.margeOrange)}, und keine Entscheidung ist eingetragen.`,
      folge: `${euro(summe(l))} Ergebnis${rot.length && prog.length === rot.length ? `, bis Projektende geschätzt ${euro(R2(prog.reduce((s, r) => s + (+r.prognose.ergebnis || 0), 0)))}` : ""}`,
      tun: { wort: "Entscheidung eintragen", baustelle: l[0] && l[0].baustelle }, dran: "Geschäftsführung",
      woher: "aus Erlös minus Kosten je Baustelle und den Wirtschafts-Regeln" });
  }
  { // 3 · Prognose fällt unter die Grenze
    const l = rows.filter((r) => r.prognose && !(r.prognoseBasis && r.prognoseBasis.ohneSignal) && r.prognose.marge != null && r.prognose.marge < R.margeOrange && r.marge != null && r.marge >= R.margeOrange && !(r.status && r.status.stufe === "rot" && !r.entscheidungenOffen))
      .map((r) => ({ baustelle: r.baustelle, betrag: R2(r.prognose.ergebnis), tag: "", text: `heute ${prozent(r.marge)}, bis Projektende geschätzt ${prozent(r.prognose.marge)}` }));
    fall({ typ: "prognose", gruppe: "geld", liste: l, betrag: Math.abs(Math.min(0, summe(l))),
      was: `${zahl(l.length, "Baustelle rutscht", "Baustellen rutschen")} bis Projektende unter ${prozent(R.margeOrange)}: ${namen(l)}`, seit: "geschätzt bis Projektende",
      warum: "Verlauf der Kosten und offene Posten, bis zum Projektende weitergerechnet.", folge: `geschätztes Ergebnis ${euro(summe(l))}`,
      tun: { wort: "Baustelle ansehen", baustelle: l[0] && l[0].baustelle }, dran: "Geschäftsführung", woher: "geschätzt aus dem bisherigen Verlauf und den offenen Posten" });
  }
  { // 4 · fakturiert, nicht bezahlt
    const l = rows.filter((r) => r.erloesOffen > 0).map((r) => { const f = (forderungen || []).filter((x) => x && +x.offen > 0 && rechnungsAnteil(x, r.baustelle) > 0);
      const t = f.map((x) => tagVon(x.datum)).filter(Boolean).sort()[0] || ""; return { baustelle: r.baustelle, betrag: R2(r.erloesOffen), tag: t, text: t ? `älteste Rechnung vom ${anzeigeTag(t)}` : "Rechnungsdatum nicht eingetragen" }; }).sort((a, b) => b.betrag - a.betrag);
    fall({ typ: "zahlung", gruppe: "geld", liste: l, betrag: summe(l),
      was: `${euro(summe(l))} fakturiert, noch nicht bezahlt: ${namen(l)}`, seit: erster(l) ? `älteste Rechnung vom ${anzeigeTag(erster(l))}` : "Rechnungsdatum nicht eingetragen",
      warum: "Im Rechnungsausgang steht kein vollständiger Zahlungseingang.", folge: "Das Geld fehlt auf dem Konto, bis der Kunde zahlt",
      tun: { wort: "Zahlungen ansehen", view: "finanzen" }, dran: "Geschäftsführung", woher: "aus dem Rechnungsausgang, alle Zeiträume" });
  }
  if (+nichtZugeordnet > 0) faelle.push({ typ: "zuordnen", gruppe: "geld", betrag: R2(nichtZugeordnet), liste: [],   // 5 · die genaue Liste steht auf ihrer Seite
    was: `${euro(nichtZugeordnet)} Kosten warten auf ihre Baustelle`, seit: `im Zeitraum ${zeitraum}`, warum: "Sie sind noch keiner Baustelle zugeordnet.",
    folge: "Keine Baustelle trägt sie, die Ergebnisse sind zu gut", tun: { wort: "Baustelle zuordnen", view: "statzuord" }, dran: "Statistik", woher: "aus der Kosten-Zuordnung" });
  { // 6 · doppelt gebucht
    const je = new Map((kosten || []).filter(Boolean).map((k) => [k.id, k]));
    const l = (doppel || []).map((d) => { const p = (d.positionen || []).map((id) => je.get(id)).filter(Boolean), t = p.map((x) => tagVon(x.datum)).filter(Boolean).sort()[0] || "";
      return { baustelle: clean((p[0] || {}).baustelle) || "ohne Baustelle", tag: t, sicher: d.typ === "gleiche_identitaet", betrag: R2(p.slice(1).reduce((s, x) => s + (+x.betrag || 0), 0)),
        text: `${clean((p[0] || {}).bezeichnung) || clean((p[0] || {}).kategorie) || "Kosten"}, ${p.length || (d.positionen || []).length}× gebucht${t ? `, zuerst ${anzeigeTag(t)}` : ""} (${d.typ === "gleiche_identitaet" ? "sicher doppelt" : "vielleicht doppelt"})` }; });
    const sicher = l.filter((x) => x.sicher).length;
    fall({ typ: "doppelt", gruppe: "geld", liste: l, betrag: summe(l),
      was: `${zahl(l.length, "Kostenposten", "Kostenposten")} mehrfach gebucht, davon ${sicher} sicher`, seit: erster(l) ? `zuerst am ${anzeigeTag(erster(l))}` : "Datum nicht eingetragen",
      warum: "Gleiche Herkunft, gleicher Monat, gleiche Baustelle oder gleicher Betrag.", folge: `bis ${euro(summe(l))} zu viel Kosten`,
      tun: { wort: "Kosten ansehen", view: "statzuord" }, dran: "Statistik", woher: "aus allen erfassten Kosten, alle Zeiträume" });
  }
  { // 7 · nicht bestätigt (nur bis heute : eine geplante Schicht kann noch niemand bestätigen)
    let alle = 0, geplant = 0; const l = rows.map((r) => { const s = bis(A(r)), o = s.filter((x) => x.offen); alle += s.length; geplant += nach(A(r)).filter((x) => x.offen).length;
      return { baustelle: r.baustelle, anzahl: o.length, tag: erster(o), text: `${o.length} von ${zahl(s.length, "Schicht", "Schichten")} nicht bestätigt, älteste vom ${anzeigeTag(erster(o)) || "nicht eingetragen"}` }; }).filter((x) => x.anzahl).sort((a, b) => b.anzahl - a.anzahl);
    const n = l.reduce((s, x) => s + x.anzahl, 0);
    fall({ typ: "bestaetigung", gruppe: "unsicher", liste: l, betrag: 0, anzahl: n,
      was: `${n} von ${zahl(alle, "Schicht", "Schichten")} nicht bestätigt: ${namen(l)}`, seit: erster(l) ? `älteste vom ${anzeigeTag(erster(l))}` : "Datum nicht eingetragen",
      warum: `Es fehlt die Bestätigung nach der Schicht.${geplant ? ` ${zahl(geplant, "geplante Schicht zählt", "geplante Schichten zählen")} hier nicht mit.` : ""}`,
      folge: "Der Lohn dieser Schichten ist vorläufig, das Ergebnis kann sich ändern", tun: { wort: "Schichten bestätigen", view: "unbest" }, dran: "Einsatzleitung", woher: "aus den Bestätigungen, Stand heute" });
  }
  { // 8 · Kraftstoff geschätzt
    const l = rows.filter((r) => r.kraftstoff > 0 && !(echterKraftstoff instanceof Set && echterKraftstoff.has(r.baustelle))).map((r) => ({ baustelle: r.baustelle, betrag: R2(r.kraftstoff), tag: "", text: "geschätzt aus Kilometern, Verbrauch und Preis" })).sort((a, b) => b.betrag - a.betrag);
    fall({ typ: "kraftstoff", gruppe: "unsicher", liste: l, betrag: summe(l),
      was: `Kraftstoff bei ${zahl(l.length, "Baustelle", "Baustellen")} nur geschätzt`, seit: `im Zeitraum ${zeitraum}`, warum: "Für diese Baustellen ist kein Tankbeleg erfasst.",
      folge: `${euro(summe(l))} der Kosten sind geschätzt, nicht belegt`, tun: { wort: "Zum Kraftstoff", view: "fuel" }, dran: "Kraftstoff", woher: "geschätzt aus Fahrzeugen, Fahrwegen und Kraftstoffpreis" });
  }
  const rang = { geld: 0, unsicher: 1 };
  faelle.sort((a, b) => rang[a.gruppe] - rang[b.gruppe] || (b.typ === "bestaetigung") - (a.typ === "bestaetigung") || (b.betrag - a.betrag));   // eine fehlende Bestätigung kann heute jemand nachholen

  const n = rows.length, ohneRg = rows.filter((r) => r.anzahl > 0 && !(r.erloes > 0)).length, mit = rows.filter((r) => r.erloes > 0);
  const minus = mit.filter((r) => r.gewinn < 0).length, plus = mit.length - minus;
  const alleS = [...schichten.values()].flat().filter((x) => x.zaehlt), g = nach(alleS), letzte = g.map((x) => x.tag).sort().pop();
  return { faelle,
    satz: !n ? `${zeitraum}: keine Baustelle mit Schichten oder Kosten.`
      : `${zeitraum}: ${plus} von ${zahl(n, "Baustelle", "Baustellen")} im Plus, ${minus} im Minus, ${ohneRg} ohne Rechnung. ${firma && firma.betrag > 0 ? "Ergebnis der Baustellen zusammen" : "Ergebnis zusammen"} ${euro(R2(rows.reduce((s, r) => s + (+(r.ohneVerwaltung ? r.ohneVerwaltung.gewinn : r.gewinn) || 0), 0)))}${ohne ? ` (${ohne})` : ""}.${firma && firma.betrag > 0 ? ` Dazu kommen ${euro(firma.betrag)} Kosten ohne Baustelle. Ergebnis der Firma: ${euro(firma.gewinn)}, wie in der Rentabilität.` : ""}`,
    stand: !n ? "" : g.length ? `Mit ${zahl(g.length, "geplanten Schicht", "geplanten Schichten")} bis ${anzeigeTag(letzte)}; bis heute geleistet: ${alleS.length - g.length} von ${alleS.length}.` : `Alle ${alleS.length} Schichten sind bis heute geleistet.`,
    luecke: [ohne ? `Kosten, Ergebnis und Prognose sind ${ohne} gerechnet: ${fehltWeil(ohneAus(rows))}.` : "", entscheidungenGelesen ? "" : "Die Entscheidungen sind nicht gelesen: ob zu einer roten Baustelle schon entschieden ist, steht hier nicht."].filter(Boolean).join(" ") };
}

/** Für das Cockpit : fällt die Lesart, bleibt die Alarmliste wie bisher stehen, die Seite fällt nie mit. */
export function wirtschaftLageOderNull({ einsaetze, periode, anker, lohnBy, ...rest }) {
  try { return wirtschaftLage({ ...rest, schichten: schichtenJeBaustelle({ einsaetze, periode, anker, lohnBy }) }); }
  catch (e) { console.warn("[controlling] Lage nicht lesbar, Alarmliste bleibt:", e && e.message); return null; }
}
