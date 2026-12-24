// ============================================================
//  P1 · 24.12.2026 (décidé par COORD4 pour le Chef) — L'AUFTRAGSSUMME D'UN PROJET, ET LA MARGE SANS ELLE.
//  « Marge nicht messbar — kein Erlös erfasst » : la marge lisait `projekt.erloes`, qu'aucun écran ne saisissait. Le champ « Auftragssumme (netto) »
//  l'écrit (Projektdaten bearbeiten : droit `projekte`, le même qu'avant ; vu dans la fiche, à côté du budget).
//  Sans lui, la marge se compte sur les Rechnungen du projet au Rechnungsausgang, et l'écran le dit. Jamais un zéro inventé :
//  une facture sans montant, ou partagée avec un autre projet, n'est pas comptée, et c'est dit.
//  PUR ; rien n'est écrit ici.
// ============================================================
import { clean, zahlAusDe } from "../../lib/format.js";
import { istGutschrift } from "../../lib/geld.js";
import { stornierteNr } from "./rechnungOhneLv.js";

/** Le texte saisi → un montant > 0, "" (champ vidé) ; sinon une erreur en allemand. */
export function auftragssummeAus(text) {
  if (!clean(text)) return "";
  const n = zahlAusDe(text);
  if (n == null || n <= 0) throw new Error("Auftragssumme: bitte einen Betrag größer als 0 eintragen, zum Beispiel 125.000,00.");
  return Math.round(n * 100) / 100;
}
export const auftragssumme = (p) => (+((p && p.erloes) || 0) > 0 ? +p.erloes : null);

const k = (x) => clean(x).toLowerCase();
/**
 * Les Rechnungen du projet : nommées par une ligne LN de ses Lose, ou dont toutes les A-Nummern sont les siennes. Stornierte dehors ;
 * une Gutschrift compte avec son signe. @returns {{ nettoCt:number, anzahl:number, ohneBetrag:string[], geteilt:string[] }}
 */
export function rechnungenDesProjekts(projekt, reg = []) {
  const anrs = new Set(((projekt && projekt.anrs) || []).map(k).filter(Boolean)), weg = stornierteNr(reg);
  const imLv = new Set(((projekt && projekt.lose) || []).filter(Boolean).flatMap((l) => l.abrufe || []).map((a) => k(a && a.rechnungNr)).filter(Boolean));
  let nettoCt = 0; const nrn = new Set(), ohneBetrag = new Set(), geteilt = new Set();
  for (const r of Array.isArray(reg) ? reg : []) {
    if (!r || !k(r.nr) || weg.has(k(r.nr)) || /^storn/i.test(String(r.status || ""))) continue;
    const eigene = String(r.anr || "").split(/[,;/]+/).map(k).filter(Boolean), meine = eigene.filter((a) => anrs.has(a));
    if (!imLv.has(k(r.nr)) && !meine.length) continue;
    if (meine.length && meine.length < eigene.length) { geteilt.add(clean(r.nr)); continue; }
    if (r.netto == null || r.netto === "" || !Number.isFinite(+r.netto)) { ohneBetrag.add(clean(r.nr)); continue; }
    nettoCt += Math.round((istGutschrift(r) ? -Math.abs(+r.netto) : +r.netto) * 100); nrn.add(k(r.nr));
  }
  return { nettoCt, anzahl: nrn.size, ohneBetrag: [...ohneBetrag], geteilt: [...geteilt] };
}

/** Pur : ce que la ligne dit. `r` : rechnungenDesProjekts ; `zustand` : "laedt" | "fehlt" (panne) | "verboten" (pas le droit) | "da". */
export function margeZeile(r, kostenCt, zustand = "da") {
  if (zustand === "laedt") return { messbar: false, text: "Marge: die Rechnungen werden gelesen …" };
  if (zustand === "fehlt") return { messbar: false, text: "Marge nicht messbar — keine Auftragssumme eingetragen, und die Rechnungen konnten nicht gelesen werden" };
  if (zustand === "verboten") return { messbar: false, text: "Marge nicht messbar — keine Auftragssumme eingetragen, und die Rechnungen sind für Ihr Profil nicht freigegeben" };
  if (!r || !r.anzahl) return { messbar: false, text: "Marge nicht messbar — keine Auftragssumme eingetragen und keine Rechnung zum Projekt" };
  return { messbar: true, margeCt: r.nettoCt - (+kostenCt || 0), nettoCt: r.nettoCt, anzahl: r.anzahl };
}
