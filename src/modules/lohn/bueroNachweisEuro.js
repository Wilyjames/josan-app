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

const ABWESEND = ["krank", "urlaub", "up", "feiertag"];
/** Eine einzige Zeile trägt den ganzen Betrag (Fixgehalt, Photo eines geschlossenen Monats) ; die Stunden der Kategorien stehen dann ohne Euro. */
const eineZeile = (lk, zeile, lohn) => ({ ...lk, eigeneZeilen: false, bueroFix: !!zeile.fix,
  grundlohn: { ...(lk.grundlohn || {}), versionen: undefined, ...(zeile.fix ? { satz: 0 } : {}), summe: lohn,
    stunden: R2(zeile.fix || !(+zeile.stunden > 0) ? Object.values(lk.kategorien || {}).reduce((a, k) => a + (k.bezahlt ? +k.stunden || 0 : 0), 0) : +zeile.stunden + (+(zeile.abwesenheit || {}).stunden || 0)) } });
/** Jede Kategorie mit den Stunden und dem Euro, die das Büro bezahlt (Soll/Tag, Vertragsart, Wartezeit) : nie eine Minus-Zeile als Ausgleich. */
function jeKategorie(lk, zeile, lohn) {
  const ab = zeile.abwesenheit; if (ab && !ab.je) return null;   // Photo : nur die Summe ist bekannt
  const kategorien = { ...(lk.kategorien || {}) };
  for (const id of ABWESEND) {
    const b = ab && ab.je && ab.je[id], k = kategorien[id];
    if (b && b.bezahlt) kategorien[id] = { ...(k || {}), ...b };
    else if (k) kategorien[id] = { ...k, bezahlt: false, summe: 0 };
  }
  const summe = R2(Object.values(kategorien).reduce((a, k) => a + (k.bezahlt ? +k.summe || 0 : 0), 0) + (+(lk.grundlohn || {}).summe || 0));
  return summe === lohn ? { ...lk, kategorien } : null;
}
/** Rein : das Dokument `n` mit dem Betrag `zeile` ({ betrag, fix, abwesenheit }) der Büro-Abrechnung. Gleich, oder ohne Zeile : `n` selbst. */
export function mitBueroBetrag(n, zeile) {
  const lk = n && n.lohnkosten;
  if (!lk || !zeile || zeile.betrag == null) return n;
  const lohn = R2(zeile.betrag), diff = R2(lohn + (+lk.vmaAusgezahlt || 0) - lk.gesamt);
  if (!diff && !zeile.fix) return n;
  const neu = (!zeile.fix && lk.eigeneZeilen && jeKategorie(lk, zeile, lohn)) || eineZeile(lk, zeile, lohn);
  return { ...n, lohnkosten: { ...neu, gesamt: R2(lk.gesamt + diff), stdUndZulagen: R2(lk.stdUndZulagen + diff) } };
}

/** Das Dokument eines Büro-Monats mit dem Betrag, den Lohn › Büro und DATEV führen. `abschluesse` : die Büro-Abschlüsse (Photo). */
export function bueroNachweisEuro(n, { ma, sd, monat, eintraege = [], bkonfig = {}, antraege = [], schulungen = [], einsaetze = [], ist = null, befund = null, abschluesse = {} }) {
  if (!nachweisBueroEuroAn() || !n || !ma) return n;
  const kats = bueroKategorienJeMa({ sd, monat, eintraege, antraege, schulungen, konfig: bkonfig, einsaetze, ist, befund });
  const lohn = bueroMitFoto(bueroLohnMonat(eintraege, sd, monat, bkonfig, kats), ((abschluesse || {})[monat] || {}).schnappschuss);
  return mitBueroBetrag(n, lohn[ma.id]);
}
