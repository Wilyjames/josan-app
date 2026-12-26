// JOSAN · Zwanzig weitere Fragen für den KRAFTSTOFF (S1-FRAGEN, 24.12.2026) : Liter, abgelehnte Anfragen, eingegangene und schwer lesbare Belege. Kein Betrag einer Person.
import { istGenehmigt, anfrageZeitpunkt } from "../../../../../modules/kraftstoff/logic.js";
import { leerImFeld, satz, zahlWort, zahl, zeitraum, inZeit, istOrt, istPerson, datum, tagVon, nameVon, txt, liste, lebt, euro, plusTage, tagWort } from "../werkzeug.js";

const FUEL = { view: "fuel" }, K = ["kraftstoff"];
const tag = (a) => { const t = anfrageZeitpunkt(a); return t ? (/T12:00:00$/.test(t) ? t.slice(0, 10) : tagVon(t)) : ""; };
const wer = (x, a) => txt(a.name) || txt(a.maName) || nameVon(x, a.maId), ort = (a) => txt(a.schichtInfo && a.schichtInfo.baustelle), alle = (x) => liste(x.q.kraftstoff.anfragen).filter((a) => lebt(a) && istPerson(x, a.name, a.maId) && istOrt(x, ort(a)));
const komma = (m) => { const n = Number(txt(m).replace(",", ".").replace(/[^\d.]/g, "")); return n > 0 ? n : null; };
/** Die Liter einer Anfrage : eingetragen, sonst aus dem Beleg gelesen (OCR) ; eine unsichere Menge zählt nicht. */
const literVon = (a) => { if (+a.liter > 0) return +a.liter; const t = liste(a.beleg && a.beleg.ocrTickets); const l = t.map((k) => (liste(k.unsicher).includes("menge") ? null : komma(k.menge))); return l.length && l.every((n) => n != null) ? l.reduce((s, n) => s + n, 0) : null; };
/** Ein eingegangener Beleg liegt immer hinter uns : « der von Dienstag » ist der letzte Dienstag, nicht der nächste (A5 25.12). */
const vorbei = (z, x) => { if (!z.von || z.von !== z.bis || z.von <= x.heute) return z; const d = plusTage(z.von, -7); return d <= x.heute ? { ...z, von: d, bis: d, wort: tagWort(d) } : z; };
/** Ein Beleg ist da, sobald ihn jemand geschickt hat ; « fehlt » ist nur der leere Platz dafür. */
const belegDa = (a) => a.beleg && a.beleg.status && a.beleg.status !== "fehlt";

/** Der Preis je Liter dieses Jahres, nur aus Belegen mit Liter und Betrag ; { offen } wenn der Kraftstoff nicht gelesen ist (Z1 25.12). */
export const preisJeLiter = (x) => { if (!x.q.kraftstoff || !Array.isArray(x.q.kraftstoff.anfragen)) return { offen: true, preis: 0, n: 0 }; const l = x.q.kraftstoff.anfragen.filter((a) => lebt(a) && istGenehmigt(a.status) && tag(a).slice(0, 4) === x.heute.slice(0, 4) && a.beleg && +a.beleg.belegBetrag > 0).map((a) => ({ n: literVon(a), g: +a.beleg.belegBetrag })).filter((e) => e.n > 0), L = l.reduce((s, e) => s + e.n, 0); return { preis: L ? l.reduce((s, e) => s + e.g, 0) / L : 0, n: l.length }; };

export const MEHR_KRAFTSTOFF = {
  "fuel-f8": {
    titel: "Getankte Liter", quelle: "Kraftstoff (Liter aus Anfragen und Tankbelegen)", ansicht: "fuel", braucht: K,
    leser(x) {
      if (/\bvergleich\b/i.test(txt(x.f.text))) {   // S2 25.12 : dieses Jahr bis heute gegen dieselben Tage im letzten Jahr ; Betrag vom Beleg, sonst der genehmigte
        const j = +x.heute.slice(0, 4), rest = x.heute.slice(4) === "-02-29" ? "-02-28" : x.heute.slice(4), teil = (y) => { const l = alle(x).filter((a) => istGenehmigt(a.status) && inZeit(tag(a), { von: `${y}-01-01`, bis: `${y}${rest}` })), g = (a) => +(a.beleg && a.beleg.belegBetrag) || +a.betragFreigegeben || 0; return { n: l.length, euro: l.reduce((s, a) => s + g(a), 0), liter: l.reduce((s, a) => s + (literVon(a) || 0), 0) }; }, neu = teil(j), vor = teil(j - 1), d = neu.euro - vor.euro, zeile = (y, t) => ({ text: `${y} bis ${datum(`${y}${rest}`)}: ${euro(t.euro)}, ${zahl(t.liter, 1)} Liter, ${zahlWort(t.n, "Tankung", "Tankungen")}`, ziel: FUEL });
        if (!vor.n) return satz(`${j}: Bis heute ${euro(neu.euro)} für Kraftstoff. Aus ${j - 1} ist keine Tankung in der App, ein Vergleich geht deshalb nicht.`, [zeile(j, neu)], { ziel: FUEL });
        return satz(`${Math.abs(d) < 0.5 ? `Ihr liegt gleich wie ${j - 1}` : `Ihr liegt ${euro(Math.abs(d))} ${d > 0 ? "über" : "unter"} ${j - 1}`}${vor.euro > 0 && Math.abs(d) >= 0.5 ? `, das sind ${zahl(Math.abs(d) / vor.euro * 100, 0)} Prozent` : ""}.`, [zeile(j, neu), zeile(j - 1, vor)], { ziel: FUEL, grenze: "Verglichen sind dieselben Tage. Der Betrag kommt vom Beleg, sonst aus der genehmigten Anfrage." });
      }
      const z = zeitraum(x.f, "monat"), l = alle(x).filter((a) => istGenehmigt(a.status) && inZeit(tag(a), z)), mit = l.map((a) => ({ a, n: literVon(a) })).filter((e) => e.n != null), ohne = l.length - mit.length, summe = mit.reduce((s, e) => s + e.n, 0); if (x.f.person) z.wort = `${x.f.person}, ${z.wort}`;
      if (!l.length) return satz(`${z.wort}: Es gibt keine genehmigte Tankanfrage.`, [], { ziel: FUEL });
      const fehlt = ohne ? `Bei ${zahlWort(ohne, "Anfrage", "Anfragen")} steht keine Menge.` : "";
      if (!mit.length) return { ...leerImFeld(`${z.wort}: Die Liter sind nicht eingetragen.`, FUEL), grenze: `${fehlt} Die Menge kommt vom Tankbeleg. Das ist keine Null.` };
      if (/^preis/.test(x.f.text)) {
        const p = mit.filter((e) => e.a.beleg && +e.a.beleg.belegBetrag > 0), L = p.reduce((s, e) => s + e.n, 0), g = p.reduce((s, e) => s + +e.a.beleg.belegBetrag, 0);
        return p.length ? satz(`${z.wort}: im Schnitt ${euro(g / L)} je Liter, aus ${zahlWort(p.length, "Beleg", "Belegen")}.`, [], { ziel: FUEL, grenze: `Aus den Tankbelegen gerechnet. ${fehlt}`.trim() }) : { ...leerImFeld(`${z.wort}: Auf keinem Beleg sind Liter und Betrag zusammen eingetragen.`, FUEL), grenze: "Der Preis je Liter kommt aus den Tankbelegen. Den Preis an der Tankstelle kennt die App nicht." };
      }
      return satz(`${z.wort}: ${ohne ? "mindestens " : ""}${zahl(summe, 1)} Liter, aus ${zahlWort(mit.length, "Anfrage", "Anfragen")}.`, [], { ziel: FUEL, grenze: `Aus den Tankbelegen gelesen. ${fehlt}`.trim() });
    },
  },
  "fuel-f9": {
    titel: "Abgelehnte Tankanfragen", quelle: "Kraftstoff (Anfragen)", ansicht: "fuel", braucht: K,
    leser(x) {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = alle(x).filter((a) => a.status === "abgelehnt" && (!z || inZeit(tag(a), z))).sort((a, b) => tag(b).localeCompare(tag(a))), wo = z ? `${z.wort}: ` : "";
      return satz(`${wo}${l.length ? zahlWort(l.length, "Tankanfrage ist", "Tankanfragen sind") : "Keine Tankanfrage ist"} abgelehnt.`, l.map((a) => ({ text: `${wer(x, a)}: ${[ort(a), datum(tag(a))].filter(Boolean).join(", ")}`, ziel: FUEL })), { ziel: FUEL, max: 15, ...(l.length ? { grenze: "Der Grund steht bei der Anfrage." } : {}) });
    },
  },
  "fuel-f10": {
    titel: "Eingegangene Tankbelege", quelle: "Kraftstoff (Tankbelege)", ansicht: "fuel", braucht: K,
    leser(x) {
      const da = alle(x).filter(belegDa);
      if (/^lesbar/.test(x.f.text)) {
        const l = da.filter((a) => liste(a.beleg.ocrNichtGelesen).length || liste(a.beleg.ocrTickets).some((t) => liste(t.unsicher).includes("betrag"))).sort((a, b) => tag(b).localeCompare(tag(a))), ohne = da.filter((a) => !liste(a.beleg.ocrTickets).length && !liste(a.beleg.ocrNichtGelesen).length).length;
        return satz(`${l.length ? zahlWort(l.length, "Tankbeleg ist", "Tankbelege sind") : "Kein Tankbeleg ist"} schwer lesbar.`, l.map((a) => ({ text: `${wer(x, a)}: ${[ort(a), datum(tag(a))].filter(Boolean).join(", ")}`, ziel: FUEL })), { ziel: FUEL, max: 15, ...(ohne ? { grenze: `${zahlWort(ohne, "Beleg wurde", "Belege wurden")} nicht automatisch gelesen.` } : {}) });
      }
      const z = vorbei(zeitraum(x.f), x), am = (a) => tagVon(a.beleg.eingereichtAm || a.beleg.createdAt), mitTag = da.filter((a) => am(a)), l = mitTag.filter((a) => inZeit(am(a), z)).sort((a, b) => am(b).localeCompare(am(a))), ohne = da.length - mitTag.length;
      return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Tankbeleg ist", "Tankbelege sind") : "Kein Tankbeleg ist"} eingegangen.`, l.map((a) => ({ text: `${wer(x, a)}: am ${datum(am(a))}${ort(a) ? `, ${ort(a)}` : ""}`, ziel: FUEL })), { ziel: FUEL, max: 20, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Beleg", "Belegen")} steht kein Tag, sie sind nicht mitgezählt.` } : {}) });
    },
  },
};
