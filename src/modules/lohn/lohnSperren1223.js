// RECETTE 23.12.2026 (Z4) — WER IM MONAT WEGEN DOKUMENTEN GESPERRT IST : ein Urteil, zwei Leser (der Bildschirm Lohn-Monat und die Kette des Monats).
//  Es ist das Stück aus LohnBereich.jsx, unverändert : die Regel der Tür (`maPlanbarFuerEinsaetze` über die gearbeiteten Funktionen), nur für wer eine Zeile im Monat hat.
//  Wer die medizinischen Nachweise nicht lesen darf, fragt den Server : ohne dessen Antwort heißt der Grund « nichtMoeglich » — nicht geprüft, nicht « fehlt ».
import { maPlanbarFuerEinsaetze } from "../verwaltung/logic.js";
import { gearbeiteteFunktionen } from "./repository.js";
import { lohnZeileFreigabeId } from "./lohnGruppeMaId.js";

/** @returns Map(maId → { name, gruende, gesperrteFunktionen, alleFunktionen }) */
export function lohnSperrenImMonat({ verwaltung: vw, sd, res, jetzt = new Date() }) {
  if (!vw) return new Map();
  // die Personen mit einer Zeile im Monat : dieselbe Identität wie die Freigabe, `maId` zuerst (berechneLohnMonat hat sie schon)
  const imMonat = new Set((res.rows || []).map((r) => r && (r.maId || lohnZeileFreigabeId(sd, r.name, r))).filter(Boolean));
  const eintraege = [];
  for (const m of (sd.mitarbeiter || [])) {
    if (!m || !imMonat.has(m.id)) continue;
    const docs = (vw.maDokumente || []).filter((d) => d && d.mitarbeiterId === m.id && !d.deletedAt);
    const p = maPlanbarFuerEinsaetze(docs, vw.dokumentTypen, gearbeiteteFunktionen(res, m.id, m.name), sd, jetzt, { maId: m.id });   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur
    if (p.planbar) continue;
    eintraege.push([m.id, { name: m.name, gruende: p.gruende, gesperrteFunktionen: p.gesperrteFunktionen, alleFunktionen: p.alleFunktionen }]);
  }
  return new Map(eintraege);
}
/** Kein Dokument fehlt nachweislich : nur die Antwort des Servers steht aus. */
export const nurUngeprueft = (s) => !!s && Array.isArray(s.gruende) && s.gruende.length > 0 && s.gruende.every((g) => g && g.nichtMoeglich);
