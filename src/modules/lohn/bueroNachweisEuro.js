// ============================================================
//  23.12.2026 · P7-LOHN — lohn:nachweis_buero_euro_1223 : LE NACHWEIS BÜRO DIT L'EURO QUE LE BÜRO PAIE.
//  Le document Büro passe par `nachweisMonat`, qui ne connaît ni le Fixgehalt, ni les deux règles du Büro (une fiche
//  sans Vertragsart est un Vollzeit, le Krank est payé pour tout contrat). La paie Büro et le DATEV (buero.js) les
//  suivent : 960 € payés, 160 € au document.
//  AN : le total du document est le montant de la paie Büro (la photo quand le mois est clos). La paie ne bouge pas.
//  AUS (défaut) : le document d'hier. Fiche : docs/schalter/lohn-nachweis-buero-euro-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { bueroKategorienJeMa, bueroLohnMonat, bueroMitFoto } from "./buero.js";

export const NACHWEIS_BUERO_EURO_SCHALTER = "lohn:nachweis_buero_euro_1223";
export const nachweisBueroEuroAn = () => { try { return schalterAn(NACHWEIS_BUERO_EURO_SCHALTER) === true; } catch { return false; } };
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Rein : das Dokument `n` mit dem Betrag `zeile` ({ betrag, fix }) der Büro-Abrechnung. Gleich, oder ohne Zeile : `n` selbst. */
export function mitBueroBetrag(n, zeile) {
  const lk = n && n.lohnkosten;
  if (!lk || !zeile || zeile.betrag == null) return n;
  const vma = +lk.vmaAusgezahlt || 0, diff = R2(+zeile.betrag + vma - lk.gesamt);
  if (!diff) return n;
  const satz = +(lk.grundlohn && lk.grundlohn.satz) || 0, kategorien = {};
  let inZeilen = 0;
  if (!zeile.fix) for (const [id, k] of Object.entries(lk.kategorien || {})) {   // die Zeile, die das Büro bezahlt und das Dokument nicht
    const plus = R2((k.bezahlt ? +k.stundenUnbezahlt || 0 : +k.stunden || 0) * satz);
    if (plus > 0 && ["krank", "urlaub", "up", "feiertag"].includes(id)) { kategorien[id] = { ...k, bezahlt: true, satz, summe: R2((+k.summe || 0) + plus), stundenUnbezahlt: 0 }; inZeilen = R2(inZeilen + plus); }
  }
  const genau = inZeilen > 0 && inZeilen === diff;   // sonst steht der Unterschied in der Grundlohn-Zeile, nie nirgends
  const g = lk.grundlohn || {};
  return { ...n, lohnkosten: { ...lk, gesamt: R2(lk.gesamt + diff), stdUndZulagen: R2(lk.stdUndZulagen + diff), bueroFix: !!zeile.fix,
    kategorien: genau ? { ...lk.kategorien, ...kategorien } : lk.kategorien,
    grundlohn: genau && lk.eigeneZeilen ? g : { ...g, ...(genau ? { stunden: R2((+g.stunden || 0) + inZeilen / satz) } : {}), summe: R2((+g.summe || 0) + diff) } } };
}

/** Das Dokument eines Büro-Monats mit dem Betrag, den Lohn › Büro und DATEV führen. `abschluesse` : die Büro-Abschlüsse (Photo). */
export function bueroNachweisEuro(n, { ma, sd, monat, eintraege = [], bkonfig = {}, antraege = [], schulungen = [], einsaetze = [], ist = null, befund = null, abschluesse = {} }) {
  if (!nachweisBueroEuroAn() || !n || !ma) return n;
  const kats = bueroKategorienJeMa({ sd, monat, eintraege, antraege, schulungen, konfig: bkonfig, einsaetze, ist, befund });
  const lohn = bueroMitFoto(bueroLohnMonat(eintraege, sd, monat, bkonfig, kats), ((abschluesse || {})[monat] || {}).schnappschuss);
  return mitBueroBetrag(n, lohn[ma.id]);
}
