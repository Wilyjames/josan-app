// ============================================================
//  V2 · ANSCHLUSS · l1.js (plan 1217, V2-TERRAIN LOT L1, audit §12 docs/plan-1217/audit/AUDIT-10-5-12.md) — les faits du
//  serveur, les actions déjà faites et le critère de fin ENTRENT dans « Meine Signale ».
//  Clé concept:v2_terrain_l1_1218 (AUS). Il faut AUSSI concept:v2_audit_terrain_1218 (le moteur A1–A3) : sans lui, le
//  moteur ignore ce qu'on lui passe. AUS : signaleTor appelle v2Signale comme hier, les lignes sont celles d'hier.
//  Sources : AUCUNE lecture neuve — les faits déjà lus par la file du Zwilling (zwillingZustand, zwilling_fakten_lesen :
//  faits ouverts, filtrés par le serveur pour MON profil), PASSÉS EN PORTE par signale1216/anbindung.js (zwillingZustand
//  tire la paie : la V2 ne l'importe jamais, banc keine-paie), et les marques R4 déjà chargées. PUR.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_TERRAIN_L1 = "concept:v2_terrain_l1_1218";
export const l1An = () => { try { return schalterAn(V2_TERRAIN_L1) === true; } catch { return false; } };

/** Les faits déjà lus par la file du Zwilling ; non lus → null (jamais [] inventé). */
export function faktenAusZustand(stand) {
  try { const s = stand(); return s && Array.isArray(s.fakten) ? s.fakten : null; } catch { return null; }
}

const PROFIL_WORT = Object.freeze({ chefin: "Geschäftsführung", einsatzleiter: "Einsatzleitung", fuhrpark: "Fuhrpark", fahrgemeinschaft: "Fahrgemeinschaft",
  material: "Material", unterkunft: "Unterkunft", verwaltung: "Verwaltung", lnb: "LN-Büro", qm: "QM", projektmanager: "Projektleitung",
  teamleiter: "Teamleitung", statistiker: "Statistik", sakra: "Sakra", lohn: "Lohnbüro" });

/** Les actions déjà faites, depuis les marques R4 { "dossierId|profil": { ausgefuehrt, ergebnisGeprueft } } ; non lues → null. */
export function getanAusMarken(marken) {
  if (!marken || typeof marken !== "object") return null;
  const out = {};
  for (const [k, m] of Object.entries(marken)) {
    const i = k.lastIndexOf("|");
    if (i <= 0 || !m) continue;
    const d = k.slice(0, i), p = k.slice(i + 1);
    const wer = PROFIL_WORT[p] || p;
    const satz = m.ergebnisGeprueft ? `Ergebnis geprüft (${wer})` : m.ausgefuehrt ? `Ausgeführt (${wer})` : null;
    if (satz) (out[d] || (out[d] = [])).push(satz);
  }
  return out;
}
