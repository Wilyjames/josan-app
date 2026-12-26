// JOSAN · Rechnungen, Kosten einer Baustelle, LV und Budget, Aufträge und Nachträge (P1, 24.12.2026) : Fragen des Büros, die vorher eine andere Antwort bekamen.
// Die Zahlen sind die der Bildschirme : Rechnungsausgang (rechnungObjekt), Zahlungseingang (rechnungBezahlt.js), Kosten-Zuordnung (statistik), LV (lvVerbrauch1213.js), Projekt (pjpZahlen).
// Ein Betrag kommt nur, wenn die Quelle ihn mitgibt : dieselbe Regel wie bei Marge und Umsatz (betraegeSicht). Nie ein Satz je Stunde. PUR.
import { eineRechnung, rechnungen } from "./geld1224.js";
import { satz, zahlWort, zeitraum, wochenIn, istOrt, datum, spanne, txt, liste, einmal, euro, zahl, inZeit, beruehrt, rueckfrage, nichtGelesen, plusTage, spitze } from "../werkzeug.js";
import { teile } from "../erkennen.js";
import { gehoertZuProjekt, projektIstGemerkt } from "../../../../../modules/projekte/logic.js";
import { pjpZahlen } from "../../../../../modules/projekte/projektPremium.js";
import { losVerbrauch } from "../../../../../modules/projekte/lvVerbrauch1213.js";
import { trackerParameter } from "../../../../../modules/projekte/trackerEinstellungen.js";
import { NACHTRAG_STATUS_WORT, betragCtVon } from "../../../../../modules/projekte/nachtrag.js";
import { kostenZuordnungListe } from "../../../../../modules/statistik/logic.js";
import { unterkunftBelegungenAufloesen } from "../../../../../modules/statistik/sammler.js";
import { KAT_LABEL } from "../../../../../modules/statistik/kostenKategorien.js";
import { allEinsaetze, weekEinsaetze } from "../../../../woche.js";
import { projektName, lebend, projektPasst, sollSatz } from "./projekte.js";
import { OHNE_LOHN } from "./wirtschaft.js"; import { wochenEinzeln } from "../../../../../modules/ln/rechnungWochen1223.js";

const PRO = { view: "projekte" }, KOSTEN = { view: "statkosten" };
const klein = (s) => txt(s).toLowerCase(), eng = (s) => teile(s).join(" "), summe = (l) => Math.round(l.reduce((s, n) => s + n, 0) * 100) / 100;
const was = (x) => (/^([a-z]+)/.exec(txt(x.f.text)) || [])[1] || "", gesagt = (x) => txt((/〔([^〕]*)〕/.exec(txt(x.f.text)) || [])[1]);
/** Ein leerer Rechnungsausgang ist keine Null offener Rechnungen : es ist nichts eingetragen. */
export const KEINE_RECHNUNG = (ziel) => satz("Es ist noch keine Rechnung im Rechnungsausgang eingetragen.", [], { ziel, grenze: "Ob etwas offen ist, kann ich deshalb nicht sagen." });
const OHNE_BETRAG = "Beträge stehen im Rechnungsausgang.";
/** Der Name aus der Frage, gesucht in den eigenen Daten : genau gleich, sonst der eine, der ihn enthält. */
function finden(name, namen) {
  const n = eng(name); if (!n) return "";
  const L = einmal(namen), g = L.find((k) => eng(k) === n); if (g) return g;
  const t = L.filter((k) => ` ${eng(k)} `.includes(` ${n} `)); return t.length === 1 ? t[0] : "";
}

// ---------- Rechnungen ----------
const ZAHLEN = { ein: 1, einen: 1, einem: 1, einer: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, acht: 8, zehn: 10, vierzehn: 14, zwanzig: 20, dreißig: 30, dreissig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, neunzig: 90 };
/** « länger als 30 Tage (überfällig) » → { tage, wort, faellig } ; ohne Dauer null. */
export function seitMehrAls(t) {
  const m = /(?:^|[^\p{L}])(?:länger|älter|mehr|laenger|aelter)\s+als\s+(\d{1,3}|\p{L}+)\s+(tag|woche|monat)\p{L}*/iu.exec(t) || /(?:^|\s)(?:über|seit)\s+(\d{1,3}|\p{L}+)\s+(tag|woche|monat)\p{L}*/iu.exec(t); if (!m) return null;
  const n = +m[1] || ZAHLEN[m[1].toLowerCase()] || 0; if (!n) return null; const k = m[2].toLowerCase(), eins = k === "woche" ? "einer Woche" : k === "monat" ? "einem Monat" : "einem Tag";
  return { tage: n * (k === "woche" ? 7 : k === "monat" ? 30 : 1), wort: n === 1 ? eins : `${n} ${k === "woche" ? "Wochen" : k === "monat" ? "Monaten" : "Tagen"}`, faellig: /überfällig|ueberfaellig|\bfällig|im verzug/iu.test(t) };
}
const offen = (r) => r.stufe === "offen" || r.stufe === "ueberfaellig";
const nachTag = (feld) => (a, b) => txt(b[feld]).localeCompare(txt(a[feld]));
/** Kunde oder Baustelle der Frage : { name, l } ; { fehlt } wenn der Name in keiner Rechnung steht. */
function rechnungenVon(x, R) {
  const name = gesagt(x) || txt(x.f.kunde); if (!name && !x.f.baustelle) return { name: "", l: R };
  const k = finden(name, R.map((r) => r.kunde)); if (k) return { name: k, l: R.filter((r) => r.kunde === k) };
  const ort = x.f.baustelle || finden(name, R.map((r) => r.baustelle)); const l = ort ? R.filter((r) => klein(r.baustelle) === klein(ort)) : [];
  return l.length ? { name: ort, l } : { name: ort || name, l: [], fehlt: true };
}
const betragVon = (r) => (r.netto == null ? "" : `, ${euro(r.netto)} netto`);
function rechnungZeile(x, r, ziel) {
  const stand = r.bezahltAm ? `bezahlt am ${datum(r.bezahltAm)}` : r.stufe === "bezahlt" ? "bezahlt" : r.stufe === "ueberfaellig" ? `überfällig seit ${zahlWort(Math.round((Date.parse(x.heute) - Date.parse(r.faellig)) / 864e5), "Tag", "Tagen")}` : r.faellig ? `fällig am ${datum(r.faellig)}` : "ohne Fälligkeit";
  return { text: `${r.name}${r.gestellt ? `, vom ${datum(r.gestellt)}` : ""}${betragVon(r)}: ${stand}${r.unklar ? ", offener Betrag fehlt" : ""}`, ziel };
}
/** « , zusammen … netto » : nur, wenn jede Rechnung ihren Betrag hat. */
const zusammen = (l) => (l.length && l.every((r) => r.netto != null) ? `, zusammen ${euro(summe(l.map((r) => r.netto)))} netto` : "");
const geldGrenze = (l, mehr = "") => [mehr, l.length && l.every((r) => r.netto == null) ? OHNE_BETRAG : l.some((r) => r.netto == null) ? `Bei ${zahlWort(l.filter((r) => r.netto == null).length, "Rechnung", "Rechnungen")} fehlt der Betrag.` : ""].filter(Boolean).join(" ");

/** Ist diese Woche abgerechnet? Die Rechnungs-Nr. im Plan, die Leistungszeit der Rechnung und die Liste « Rechnung fehlt » der Lage. */
function wocheAbgerechnet(x, R, ziel) {
  const z = zeitraum(x.f), F = x.welt.file && wochenEinzeln(x.welt.file.rechnungFehlt), alleWochen = (x.menu || []).includes("ln"), diese = zeitraum({ zeit: { ...x.f.zeit, genannt: null, woche: x.f.zeit.woche } });
  const fehlt = Array.isArray(F) ? F.filter((e) => inZeit(e.tag, z)) : null, name = gesagt(x);
  const nr = einmal(wochenIn(x, z).flatMap((w) => liste(w.blocks).filter((b) => txt(b.rechnr) && (!x.f.baustelle || liste(b.titles).some((t) => istOrt(x, t)))).map((b) => b.rechnr)));
  if (name && !x.f.baustelle) return rueckfrage(`„${name}“ finde ich nicht als Baustelle. Welche meinst du?`, einmal(wochenIn(x, z).flatMap((w) => weekEinsaetze(w).map((e) => e.baustelle))));
  const nurDiese = !alleWochen && diese.bis < plusTage(x.heute, -6) ? "Dein Profil sieht hier nur die laufende Woche. Alle Wochen sieht das LN-Management." : "";
  if (!x.f.baustelle) {
    if (!fehlt || nurDiese) return nichtGelesen("Fehlende Rechnungen", nurDiese || "Die Liste der Wochen ohne Rechnung ist gerade nicht gelesen. Das ist keine Null.", ziel);
    const orte = einmal(fehlt.map((e) => e.baustelle)).sort((a, b) => a.localeCompare(b));
    return satz(orte.length ? `${z.wort}: ${zahlWort(orte.length, "Baustelle hat", "Baustellen haben")} noch keine Rechnung.` : `${z.wort}: Keine Rechnung fehlt.`, orte.map((o) => ({ text: o, ziel })), { ziel, max: 20, grenze: "Gezählt sind nur Wochen mit angenommenem Leistungsnachweis." });
  }
  const ort = x.f.baustelle, da = R.filter((r) => (r.von && klein(r.baustelle) === klein(ort) && beruehrt(r.von, r.bis, z)) || nr.some((n) => klein(n) === klein(r.nr)));
  if (fehlt && fehlt.some((e) => istOrt(x, e.baustelle))) return satz(`Nein, für ${ort} fehlt in ${z.wort} noch eine Rechnung.`, da.map((r) => rechnungZeile(x, r, ziel)), { ziel, grenze: "Der Leistungsnachweis ist angenommen, die Rechnung kann geschrieben werden." });
  if (da.length || nr.length) return satz(`Ja, ${ort} ist für ${z.wort} abgerechnet.`, da.length ? da.map((r) => rechnungZeile(x, r, ziel)) : nr.map((n) => ({ text: `Rechnung ${n}`, ziel })), { ziel, grenze: geldGrenze(da) });
  const gearbeitet = wochenIn(x, z).some((w) => weekEinsaetze(w).some((e) => istOrt(x, e.baustelle)));
  if (!gearbeitet) return satz(`${ort}: Für ${z.wort} steht keine Schicht im Wochenplan.`, [], { ziel });
  return satz(`Nein, für ${ort} finde ich in ${z.wort} keine Rechnung.`, [], { ziel, grenze: nurDiese || (fehlt ? "Ein angenommener Leistungsnachweis, der auf eine Rechnung wartet, ist auch nicht da." : "Ob der Leistungsnachweis schon angenommen ist, konnte ich gerade nicht lesen.") });
}
function rechnungAntwort(x) {
  { const e = eineRechnung(x); if (e) return e; }
  const ziel = { view: (x.menu || []).includes("finanzen") ? "finanzen" : "ln" }, R = liste(x.q.rechnungen).filter((r) => r.stufe !== "abgeschlossen"), art = was(x);
  if (art === "woche") return wocheAbgerechnet(x, R, ziel);
  if (!liste(x.q.rechnungen).length) return KEINE_RECHNUNG(ziel);
  const { name, l, fehlt } = rechnungenVon(x, R), wo = name ? `${name}: ` : "", zeile = (r) => rechnungZeile(x, r, ziel);
  if (fehlt || (x.f.kunde && !l.length)) return rechnungen({ ...x, f: { ...x.f, kunde: x.f.kunde || name } });   // die Rechnung nennt oft nur die Baustelle, das Projekt nennt den Kunden
  if (art === "neueste") {
    const d = l.filter((r) => r.gestellt).sort(nachTag("gestellt")), r = d[0]; if (!r) return satz("Bei keiner Rechnung steht, wann sie gestellt wurde.", [], { ziel });
    const gleich = d.filter((k) => k.gestellt === r.gestellt);
    if (gleich.length > 1) return satz(`Am ${datum(r.gestellt)} sind zuletzt ${gleich.length} Rechnungen gestellt worden${zusammen(gleich)}.`, gleich.map(zeile), { ziel, max: 20, grenze: geldGrenze(gleich) });
    return satz(`Die letzte Rechnung ist vom ${datum(r.gestellt)}${r.kunde ? `, für ${r.kunde}` : ""}${betragVon(r)}.`, [zeile(r)], { ziel, grenze: geldGrenze([r]) });
  }
  if (art === "aelteste") {
    const d = l.filter(offen).sort((a, b) => (a.gestellt || a.faellig || "9").localeCompare(b.gestellt || b.faellig || "9")), r = d[0]; if (!r) return satz("Keine Rechnung ist offen.", [], { ziel });
    return satz(`Am längsten offen ist ${r.name}${r.gestellt ? `, vom ${datum(r.gestellt)}` : ""}${r.stufe === "ueberfaellig" ? "" : ". Sie ist noch nicht überfällig"}.`, d.map(zeile), { ziel, max: 20, grenze: geldGrenze(d) });
  }
  if (art === "gestellt") {
    const z = zeitraum(x.f, "monat"), d = l.filter((r) => inZeit(r.gestellt, z)).sort(nachTag("gestellt")), ohne = l.filter((r) => !r.gestellt).length;
    return satz(`${z.wort}: ${d.length ? `${zahlWort(d.length, "Rechnung ist", "Rechnungen sind")} gestellt${zusammen(d)}` : "Es ist keine Rechnung gestellt"}.`, d.map(zeile), { ziel, max: 20, grenze: geldGrenze(d, ohne ? `Bei ${zahlWort(ohne, "Rechnung", "Rechnungen")} fehlt das Datum.` : "") });
  }
  if (art === "eingang") {   // der Tag steht nur da, wo das LN-Management den Zahlungseingang eingetragen hat
    const zu = l.filter((r) => r.stufe === "bezahlt" || r.bezahltAm), mit = zu.filter((r) => r.bezahltAm).sort(nachTag("bezahltAm")), ohne = zu.length - mit.length, rest = ohne ? `Bei ${zahlWort(ohne, "bezahlten Rechnung", "bezahlten Rechnungen")} ist der Tag der Zahlung nicht eingetragen.` : "";
    if (name || !x.f.zeit.genannt) {
      if (!zu.length) return satz(`${wo}Noch keine Rechnung ist bezahlt.`, l.filter(offen).map(zeile), { ziel, max: 20 });
      if (!mit.length) return satz(`${wo}${zahlWort(zu.length, "Rechnung ist", "Rechnungen sind")} bezahlt. Wann, ist nicht eingetragen.`, zu.map(zeile), { ziel, max: 20, grenze: geldGrenze(zu) });
      return satz(`${wo}Die letzte Zahlung kam am ${datum(mit[0].bezahltAm)}.`, mit.map(zeile), { ziel, max: 20, grenze: geldGrenze(mit, rest) });
    }
    const z = zeitraum(x.f), d = mit.filter((r) => inZeit(r.bezahltAm, z));
    if (!d.length && rest) return { gemessen: true, leer: true, kopf: `${z.wort}: Das lässt sich nicht sicher sagen.`, zeilen: [], ziel, grenze: `${rest} Das ist keine Null.` };
    return satz(`${z.wort}: ${d.length ? `${zahlWort(d.length, "Rechnung ist", "Rechnungen sind")} bezahlt worden${zusammen(d)}` : "Es ist keine Zahlung eingetragen"}.`, d.map(zeile), { ziel, max: 20, grenze: geldGrenze(d, rest) });
  }
  const o = l.filter(offen).sort((a, b) => (a.faellig || "9").localeCompare(b.faellig || "9")), spaet = o.filter((r) => r.stufe === "ueberfaellig").length, zu = l.filter((r) => !offen(r)).sort(nachTag("gestellt"));
  const frist = seitMehrAls(`${txt(x.f.roh)} ${txt(x.f.text)}`);   // « länger als dreißig Tage überfällig », « älter als zwei Monate » : nur die, die wirklich so alt sind
  if (frist) {
    const ab = plusTage(x.heute, -frist.tage), feld = frist.faellig ? "faellig" : "gestellt", d = o.filter((r) => r[feld] && r[feld] < ab), ohne = o.filter((r) => !r[feld]).length, wort = frist.faellig ? `seit mehr als ${frist.wort} überfällig` : `älter als ${frist.wort}`;
    return satz(`${wo}${d.length ? `${zahlWort(d.length, "Rechnung ist", "Rechnungen sind")} ${wort}${zusammen(d)}` : `Keine offene Rechnung ist ${wort}`}.`, (d.length ? d : o.slice(0, 3)).map(zeile), { ziel, max: 20, grenze: geldGrenze(d, ohne ? `Bei ${zahlWort(ohne, "Rechnung", "Rechnungen")} fehlt das Datum.` : "") });
  }
  const teil = o.filter((r) => r.teil).length, grenze = geldGrenze(o, teil ? `${zahlWort(teil, "Rechnung ist", "Rechnungen sind")} zum Teil bezahlt.` : "");
  if (art === "bezahlt") return satz(!o.length ? `Ja, ${name || "alle Kunden"} ${name ? "hat" : "haben"} alles bezahlt.` : zu.length ? `Nicht alles: ${name ? `Bei ${name} ` : ""}${o.length === 1 ? "ist 1 Rechnung" : `sind ${o.length} Rechnungen`} offen, ${zu.length} bezahlt.` : `Nein, ${name ? `bei ${name} ` : ""}${o.length === 1 ? "ist 1 Rechnung" : `sind ${o.length} Rechnungen`} noch offen${spaet ? `, ${spaet} davon überfällig` : ""}.`, [...o, ...zu].map(zeile), { ziel, max: 20, grenze });
  return satz(`${wo}${o.length ? `${zahlWort(o.length, "Rechnung ist", "Rechnungen sind")} noch nicht bezahlt${spaet ? `, ${spaet} davon überfällig` : ""}` : "Keine Rechnung ist offen"}.`, o.map(zeile), { ziel, max: 20, grenze });
}

// ---------- Kosten einer Baustelle ----------
function kostenAntwort(x) {
  const { positionen, zuordnungen, einstellungen } = x.q.wirtschaftKosten, eins = allEinsaetze({ weeks: x.weeks }), z = zeitraum(x.f, "monat"), ort = x.f.baustelle;
  const orte = [...new Map(eins.filter((e) => txt(e.baustelle) && e.baustelle !== "—").map((e) => [`${e.baustelle}|${txt(e.anr)}`, { baustelle: txt(e.baustelle), anr: txt(e.anr) }])).values()];
  if (!ort && /^(?:⇢\S+\s+)?teuerste/.test(txt(x.f.text))) {   // « Welche Baustelle ist die teuerste? » (S1) : dieselben zugeordneten Kosten, je Baustelle
    const K = kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen(positionen, eins), decisions: zuordnungen, einstellungen, baustellen: orte }).filter((k) => inZeit(k.datum, z)), je = new Map(), lose = K.filter((k) => k.status === "vorschlag").length;
    for (const k of K) if (["automatisch", "bestaetigt", "manuell"].includes(k.status) && k.satzModus !== "satz" && txt(k.zielBaustelle)) je.set(txt(k.zielBaustelle), summe([je.get(txt(k.zielBaustelle)) || 0, Number(k.betrag) || 0]));
    const l = [...je].sort((a, b) => b[1] - a[1]); return satz(l.length ? `${z.wort}: Am meisten ${spitze(l, (e) => e[1], (e) => e[0]).n > 1 ? "kosten" : "kostet"} ${spitze(l, (e) => e[1], (e) => e[0]).wort}, ${euro(l[0][1])}.` : `${z.wort}: Es sind keiner Baustelle Kosten zugeordnet.`, l.map(([k, n]) => ({ text: `${k}: ${euro(n)}`, ziel: KOSTEN })), { ziel: KOSTEN, max: 20, grenze: [OHNE_LOHN, lose ? `${zahlWort(lose, "Kostenposition", "Kostenpositionen")} aus dieser Zeit ${lose === 1 ? "gehört" : "gehören"} noch zu keiner Baustelle.` : ""].filter(Boolean).join(" ") });
  }
  if (!ort) return rueckfrage(gesagt(x) ? `„${gesagt(x)}“ finde ich nicht als Baustelle. Welche meinst du?` : "Welche Baustelle meinst du?", einmal(orte.map((o) => o.baustelle)));
  const ALLE = kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen(positionen, eins), decisions: zuordnungen, einstellungen, baustellen: orte }), K = ALLE.filter((k) => inZeit(k.datum, z)), sicher = (l) => l.filter((k) => ["automatisch", "bestaetigt", "manuell"].includes(k.status) && istOrt(x, k.zielBaustelle)), da = sicher(K);
  // Ein leerer Monat ist nicht „keine Kosten“ : was es sonst gibt, steht dabei (Z0, 25.12.). Ein Vorschlag für diese Baustelle ist noch nicht bestätigt, aber da.
  const ganz = summe(sicher(ALLE).filter((k) => k.satzModus !== "satz").map((k) => Number(k.betrag) || 0)), vor = ALLE.filter((k) => k.status === "vorschlag" && txt(k.zielBaustelle) && istOrt(x, k.zielBaustelle)), vorSumme = summe(vor.map((k) => Number(k.betrag) || 0));
  const dazu = [...(ganz ? [{ text: `In allen Monaten zusammen: ${euro(ganz)}`, ziel: KOSTEN }] : []), ...(vor.length ? [{ text: `${zahlWort(vor.length, "Position ist", "Positionen sind")} für diese Baustelle vorgeschlagen, noch nicht bestätigt: ${euro(vorSumme)}`, ziel: KOSTEN }] : [])];
  const fest = da.filter((k) => k.satzModus !== "satz"), je = new Map(); for (const k of fest) je.set(k.kategorie, summe([je.get(k.kategorie) || 0, Number(k.betrag) || 0]));
  const lose = K.filter((k) => k.status === "vorschlag").length, l = [...je].sort((a, b) => b[1] - a[1]);
  const grenze = [OHNE_LOHN, fest.length < da.length ? "Positionen nach Satz stehen nicht in der Summe." : "", lose ? `${zahlWort(lose, "Kostenposition", "Kostenpositionen")} aus dieser Zeit ${lose === 1 ? "gehört" : "gehören"} noch zu keiner Baustelle.` : ""].filter(Boolean).join(" ");
  return satz(fest.length ? `${ort}, ${z.wort}: ${euro(summe(l.map((k) => k[1])))} Kosten.` : `${ort}, ${z.wort}: Es sind keine Kosten zugeordnet${ganz ? `, in allen Monaten zusammen ${euro(ganz)}` : vor.length ? `, aber ${euro(vorSumme)} sind vorgeschlagen und noch nicht bestätigt` : ""}.`, [...l.map(([k, n]) => ({ text: `${KAT_LABEL[k] || k}: ${euro(n)}`, ziel: KOSTEN })), ...dazu], { ziel: KOSTEN, grenze });
}

// ---------- LV und Budget ----------
/** Die Projekte der Frage : das genannte (Titel, Baustelle, Kunde), sonst alle ; null, wenn der Name zu keinem gehört. */
function projekteDerFrage(x) {
  const alle = lebend(x.q.projekteListe.projekte), name = gesagt(x); if (!name) return { alle, P: alle, name: "" };
  const titel = finden(name, alle.map(projektName)) || finden(name.replace(/^projekt\s+/i, ""), alle.map(projektName)); if (titel) return { alle, P: alle.filter((p) => projektName(p) === titel), name: titel };
  const kunde = finden(name, alle.map((p) => p.kunde)); if (kunde) return { alle, P: alle.filter((p) => txt(p.kunde) === kunde), name: kunde, kunde };
  const ort = x.f.baustelle || finden(name, alle.flatMap((p) => liste(p.baustellen))), P = x.f.baustelle ? alle.filter((p) => projektPasst(x, p)) : ort ? alle.filter((p) => gehoertZuProjekt(p, { baustelle: ort })) : [];
  return { alle, P: P.length ? P : null, name: ort || name, ort };
}
function lvStand(x, p) {
  const D = x.q.projekteLv, N = liste(x.q.projekteListe.nachtraege), g = pjpZahlen({ p, ist: projektIstGemerkt({ weeks: x.weeks, projekt: p, katalogKunde: (D.kataloge || {})[p.kunde] || {}, heute: x.heute }), nachtraege: N, lvDaten: D.lv, heute: x.heute });
  const pos = liste(p.lose).flatMap((los) => losVerbrauch(los, { nachtraege: N, schwelle: trackerParameter(p).alarm })).filter((k) => k.stufe !== "ohne_lv"), voll = pos.filter((k) => k.stufe === "erschoepft"), knapp = pos.filter((k) => k.stufe === "alarm");
  return { p, g, h: g.h, pos, voll, knapp, eng: voll.length + knapp.length > 0 || g.h.ueber || g.h.prognoseUeber };
}
const menge = (n) => zahl(n, Number.isInteger(n) ? 0 : 1);
const posZeile = (k) => ({ text: `${k.nr}${k.kurztext ? ` ${k.kurztext}` : ""}: ${menge(k.verbraucht)} von ${menge(k.soll)} verbraucht${k.stufe === "erschoepft" ? ", nichts mehr übrig" : ""}`, ziel: PRO });
const lvWort = (s) => [s.voll.length ? `${zahlWort(s.voll.length, "Position ist", "Positionen sind")} aufgebraucht` : "", s.knapp.length ? `${zahlWort(s.knapp.length, "Position wird", "Positionen werden")} knapp` : ""].filter(Boolean).join(", ");
const prognose = (s) => (s.h.prognose != null ? `Wenn es so weitergeht, sind es am Ende ${zahl(s.h.prognose, 0)} von ${zahl(s.h.soll, 0)} vereinbarten Stunden` : "");
export function lvAntwort(x) {
  const { alle, P, name } = projekteDerFrage(x), art = was(x); if (!alle.length) return satz("Es ist kein Projekt angelegt.", [], { ziel: PRO });
  if (!P) return rueckfrage(`„${name}“ gehört zu keinem Projekt. Welches meinst du?`, alle.map(projektName));
  const S = P.map((p) => lvStand(x, p)), LN = "Im LV zählt, was auf den eingetragenen Leistungsnachweisen steht. Die Stunden kommen aus dem Wochenplan bis heute.";
  if (P.length > 1) {
    const l = S.filter((s) => s.eng), ohne = S.filter((s) => !s.pos.length && s.h.soll == null).length;
    return satz(`${name ? `${name}: ` : ""}${l.length ? `Bei ${zahlWort(l.length, "Projekt", "Projekten")} von ${S.length} wird es knapp oder es ist schon zu viel.` : `Bei keinem von ${S.length} Projekten wird es knapp.`}`, l.map((s) => ({ text: `${s.h.ueber ? sollSatz(s.p, s.h).replace(/\.$/, "") : `${projektName(s.p)}${s.h.prognoseUeber ? `: ${prognose(s)}` : ""}`}${lvWort(s) ? `${s.h.ueber || s.h.prognoseUeber ? ". Im LV: " : ": "}${lvWort(s)}` : ""}`, ziel: PRO })), { ziel: PRO, max: 20, grenze: `${ohne ? `Bei ${zahlWort(ohne, "Projekt", "Projekten")} ist weder ein LV noch ein Soll eingetragen. ` : ""}${LN}` });
  }
  const s = S[0], n = projektName(s.p), ende = datum(s.p.zeitraum && s.p.zeitraum.bis), positionen = [...s.voll, ...s.knapp].map(posZeile), stunden = s.h.soll == null ? [] : [{ text: sollSatz(s.p, s.h).replace(/\.$/, ""), ziel: PRO }];
  if (art === "budget") {
    const B = s.g.stand, soll = +((s.p.budget || {}).gesamt) > 0 ? B.gesamt : 0, weg = s.g.abgerufen.wert;
    if (!(soll > 0)) return satz(`${n}: Es ist kein Budget eingetragen.`, stunden, { ziel: PRO, grenze: stunden.length ? "In Stunden kann ich es sagen, in Euro nicht." : "" });
    if (B.ohnePreis && !s.g.abgerufen.lv) return satz(`${n}: Wie viel vom Budget weg ist, lässt sich nicht sagen. Es fehlen die Preise im Projekt.`, stunden, { ziel: PRO });
    const q = weg / soll * 100, rest = summe([soll, -weg]), prozent = `${zahl(Math.abs(100 - q), 0)} Prozent`;
    return satz(x.q.projekteLv.darf ? `${n}: ${rest >= 0 ? `Noch ${euro(rest)} von ${euro(soll)} übrig, das sind ${prozent}` : `Das Budget ist um ${euro(-rest)} überschritten, geplant waren ${euro(soll)}`}.` : `${n}: ${rest >= 0 ? `Noch ${prozent} vom Budget übrig` : `Das Budget ist um ${prozent} überschritten`}.`, [...stunden, ...positionen], { ziel: PRO, grenze: `${B.nachtrag > 0 ? "Genehmigte Nachträge sind im Budget dabei. " : ""}${s.g.abgerufen.lv ? "Gezählt sind abgerechnete Leistungsnachweise." : `Gerechnet mit den Stunden im Wochenplan bis heute und den vereinbarten Preisen.${B.ohnePreisStunden > 0 ? ` Für ${menge(B.ohnePreisStunden)} Stunden fehlt der Preis.` : ""}`}` });
  }
  if (!s.pos.length && s.h.soll == null) return satz(`${n}: Es ist weder ein LV noch ein Soll eingetragen.`, [], { ziel: PRO });
  if (art === "reicht" || art === "knapp") {
    const nein = s.h.ueber || s.voll.length, bald = s.h.prognoseUeber || s.knapp.length, offenBleibt = !nein && !bald && s.h.prognose == null;
    const kopf = nein ? `Nein, bei ${n} reicht es nicht${ende ? ` bis zum ${ende}` : ""}.` : bald ? `Bei ${n} wird es knapp${ende ? ` bis zum ${ende}` : ""}.` : offenBleibt ? `${n}: Bis jetzt ist genug übrig. Ob es bis zum Ende reicht, lässt sich noch nicht sagen.` : `Ja, bei ${n} reicht es nach heutigem Stand${ende ? ` bis zum ${ende}` : ""}.`;
    return satz(kopf, [...stunden, ...(prognose(s) && !s.h.ueber ? [{ text: prognose(s), ziel: PRO }] : []), ...positionen], { ziel: PRO, max: 20, grenze: `${s.pos.length ? "" : "Ein LV mit Positionen ist in diesem Projekt nicht eingetragen, ich rechne mit den vereinbarten Stunden. "}${LN}` });
  }
  if (!s.pos.length) return satz(`${n}: Ein LV mit Positionen ist nicht eingetragen.`, stunden, { ziel: PRO });
  return satz(`${n}: ${lvWort(s) || "Bei jeder Position im LV ist noch genug übrig"}.`, [...stunden, ...s.pos.map(posZeile)], { ziel: PRO, max: 20, grenze: LN });
}

// ---------- Projekt-Nr., Aufträge und Vertrag ----------
const VERTRAG = "Unterschriebene Verträge mit Kunden führt die App nicht als Liste. Gesagt ist der Zeitraum des Projekts.";
function auftragAntwort(x) {
  const { alle, P, name, ort } = projekteDerFrage(x), art = was(x), zeit = (p) => (p.zeitraum && txt(p.zeitraum.von) ? spanne(p.zeitraum.von, p.zeitraum.bis) : "kein Zeitraum eingetragen");
  const nummern = (p) => [txt(p.pnr) && `Projekt-Nr. ${txt(p.pnr)}`, liste(p.anrs).length && `A-Nummer ${liste(p.anrs).map(txt).join(", ")}`].filter(Boolean).join(", "), zeile = (p) => ({ text: `${[projektName(p), nummern(p), zeit(p)].filter(Boolean).join(", ")}`, ziel: PRO });
  if (!alle.length) return satz("Es ist kein Projekt angelegt.", [], { ziel: PRO });
  if (art === "vertragsende") {
    const z = zeitraum(x.f, "monat"), l = alle.filter((p) => inZeit(p.zeitraum && p.zeitraum.bis, z)).sort((a, b) => txt(a.zeitraum.bis).localeCompare(txt(b.zeitraum.bis)));
    return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Projekt läuft aus", "Projekte laufen aus") : "Kein Projekt läuft aus"}.`, l.map((p) => ({ text: `${projektName(p)}${txt(p.kunde) ? `, ${txt(p.kunde)}` : ""}: Ende am ${datum(p.zeitraum.bis)}`, ziel: PRO })), { ziel: PRO, max: 20, grenze: `${VERTRAG} Arbeitsverträge und Mietverträge sind hier nicht dabei.` });
  }
  if (!P) {
    if (art === "vertrag") return satz(`Zu ${name} ist kein Projekt angelegt.`, [], { ziel: PRO, grenze: VERTRAG });
    if (art === "nummer" && (x.f.baustelle || ort)) return satz(`${name} gehört zu keinem Projekt. Eine Projekt-Nr. gibt es deshalb nicht.`, [], { ziel: PRO });
    return art === "auftraege" ? satz(`Zu ${name} ist kein Auftrag als Projekt angelegt.`, [], { ziel: PRO }) : rueckfrage(`„${name}“ gehört zu keinem Projekt. Welches meinst du?`, alle.map(projektName));
  }
  if (art === "nummer") {
    const N = einmal(P.map((p) => p.pnr)); return satz(N.length ? `${name} hat die Projekt-Nr. ${N.join(" und ")}.` : `${name}: Im Projekt ist keine Projekt-Nr. eingetragen.`, P.map(zeile), { ziel: PRO });
  }
  if (art === "vertrag") {
    const enden = P.map((p) => txt(p.zeitraum && p.zeitraum.bis).slice(0, 10)).filter(Boolean).sort(), bis = enden[enden.length - 1];
    return satz(`${name ? `${name}: ` : ""}${P.length === 1 ? "1 Projekt ist angelegt" : `${P.length} Projekte sind angelegt`}${bis ? (bis < x.heute ? `, das Ende war am ${datum(bis)}` : `, ${P.length > 1 ? "das letzte läuft" : "es läuft"} bis zum ${datum(bis)}`) : ", ohne eingetragenes Ende"}.`, P.map(zeile), { ziel: PRO, max: 20, grenze: VERTRAG });
  }
  return satz(`${name}: ${zahlWort(P.length, "Projekt ist", "Projekte sind")} angelegt.`, P.map(zeile), { ziel: PRO, max: 20 });
}

// ---------- Nachträge ----------
function nachtragAntwort(x) {
  const N0 = x.q.projekteListe.nachtraege; if (!Array.isArray(N0)) return nichtGelesen("Nachträge", "Die Nachträge konnten gerade nicht gelesen werden. Das ist keine Null.", PRO);
  const { P, name } = projekteDerFrage(x); if (!P) return rueckfrage(`„${name}“ gehört zu keinem Projekt. Welches meinst du?`, lebend(x.q.projekteListe.projekte).map(projektName));
  const je = new Map(liste(x.q.projekteListe.projekte).map((p) => [p.id, p])), N = N0.filter((n) => !name || P.some((p) => p.id === n.projektId)), wo = name ? `${name}: ` : "", darf = x.q.projekteLv.darf;
  const eur = (n) => betragCtVon(n) / 100, zeile = (n) => ({ text: `${txt(n.betreff) || txt(n.nr) || "Nachtrag"}${je.get(n.projektId) ? ` (${projektName(je.get(n.projektId))})` : ""}: ${NACHTRAG_STATUS_WORT[n.status] || n.status}${darf ? (eur(n) > 0 ? `, ${euro(eur(n))}` : ", ohne Betrag") : ""}`, ziel: PRO });
  const mit = (s) => N.filter((n) => s.includes(n.status)), offen = mit(["erfasst", "pruefung", "eingereicht"]), ja = mit(["genehmigt", "abgerechnet"]), wartet = mit(["eingereicht"]), nein = mit(["abgelehnt"]);
  if (!offen.length && !ja.length && !nein.length) return satz(`${wo}Es ist kein Nachtrag erfasst.`, [], { ziel: PRO });
  if (was(x) === "wert") {
    if (!offen.length) return satz(`${wo}Es ist kein Nachtrag offen.`, ja.map(zeile), { ziel: PRO });
    const ohne = offen.filter((n) => !(eur(n) > 0)).length;
    return satz(darf ? `${wo}${zahlWort(offen.length, "Nachtrag ist", "Nachträge sind")} offen, zusammen ${euro(summe(offen.map(eur)))}.` : `${wo}${zahlWort(offen.length, "Nachtrag ist", "Nachträge sind")} offen.`, offen.map(zeile), { ziel: PRO, max: 20, grenze: darf ? `Offen heißt: Der Kunde hat noch nicht ja gesagt.${ohne ? ` Bei ${zahlWort(ohne, "Nachtrag", "Nachträgen")} fehlt der Betrag.` : ""}` : "Beträge sind für dein Profil verborgen." });
  }
  return satz(`${wo}${[ja.length ? `${zahlWort(ja.length, "Nachtrag ist", "Nachträge sind")} genehmigt` : "Kein Nachtrag ist genehmigt", wartet.length ? `${zahlWort(wartet.length, "wartet", "warten")} auf die Antwort des Kunden` : "", nein.length ? `${nein.length} abgelehnt` : ""].filter(Boolean).join(", ")}.`, [...wartet, ...ja, ...nein, ...offen.filter((n) => n.status !== "eingereicht")].map(zeile), { ziel: PRO, max: 20, ...(offen.length > wartet.length ? { grenze: "Erfasste Nachträge und Nachträge in Prüfung hat der Kunde noch nicht bekommen." } : {}) });
}

export const MEHR_GELD = {
  "wi-f14": { titel: "Rechnungen", quelle: "Rechnungsausgang und Zahlungseingang", ansicht: ["finanzen", "ln"], nenntSelbst: true, braucht: ["rechnungen"], gern: ["plan", "file", "projekteListe"], leser: rechnungAntwort },
  "wi-f15": { titel: "Kosten einer Baustelle", quelle: "Statistik (Zuordnung der Kosten)", ansicht: "statkosten", nenntSelbst: true, braucht: ["wirtschaftKosten", "plan"], leser: kostenAntwort },
  "pro-f14": { titel: "LV und Budget", quelle: "Projekte (LV, Soll-Stunden, Budget) und Wochenplan", ansicht: "projekte", nenntSelbst: true, braucht: ["projekteListe", "projekteLv", "plan"], leser: lvAntwort },
  "pro-f15": { titel: "Aufträge und Projekt-Nr.", quelle: "Projekte (Nummern, Kunde, Zeitraum)", ansicht: "projekte", nenntSelbst: true, braucht: ["projekteListe"], gern: ["plan"], leser: auftragAntwort },
  "pro-f16": { titel: "Nachträge und Antwort des Kunden", quelle: "Projekte (Nachträge und ihr Stand)", ansicht: "projekte", nenntSelbst: true, braucht: ["projekteListe", "projekteLv"], leser: nachtragAntwort },
};
