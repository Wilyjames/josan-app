// ============================================================
//  V2 · ANSCHLUSS · datenFehlen.js — UN VERDICT SUR DONNÉES RÉELLES DIT CE QU'IL N'A PAS LU (CONTRAT §0 et §2, ADAPTATION §3).
//  Une source obligatoire du domaine « nicht gelesen » : « bereit » devient « zu_bestaetigen », avec le motif
//  « Daten fehlen: <sources> » (kern `datenFehlen`) ; « nicht_moeglich » reste « nicht_moeglich » (le manque est réel),
//  le motif s'ajoute. Jamais de montée vers « bereit ». L'id ne change pas (le même dans Lage, Wochenplan, Vergleich).
//  PUR : importe le kern et le registre.
// ============================================================
import { pruefeVerdikt, ZUSTAND_TEXT } from "../kern/vertrag.js"; import { datenFehlen, GRUND } from "../kern/verdikt.js";
import { pflichtQuellen } from "./quellen.js";
import { bedarfDoppeltOhneId } from "./personalKeineId1220.js";   // fix:v2_personal_ohne_id_1220 (AUS : le même grund)

/** Les sources obligatoires des domaines qui ne sont pas « gelesen » dans un résultat d'`anschlussLesen`. */
export function fehlendeQuellen(anschluss, domaenen) {
  const q = anschluss && anschluss.quellen ? anschluss.quellen : {};
  return pflichtQuellen(domaenen).filter((n) => q[n] !== "gelesen");
}

/**
 * @param v          un Verdikt (kern) rendu par un moteur V2
 * @param anschluss  le résultat d'`anschlussLesen`
 * @param domaenen   les domaines dont dépend ce verdict (ex. ["personal", "fahrzeug"])
 * @returns un Verdikt gelé et valide
 */
export function mitDatenstand(v, anschluss, domaenen = ["personal"]) {
  const fehlt = fehlendeQuellen(anschluss, domaenen);
  const quellen = { ...(v && v.quellen ? v.quellen : {}) };
  for (const n of pflichtQuellen(domaenen)) quellen[n] = anschluss && anschluss.quellen && anschluss.quellen[n] === "gelesen" ? (quellen[n] === "nicht gelesen" ? "nicht gelesen" : "gelesen") : "nicht gelesen";
  const gruende = (v && Array.isArray(v.gruende) ? v.gruende : []).map((g) => bedarfDoppeltOhneId({ ...g }, anschluss));
  let zustand = v && v.zustand;
  if (fehlt.length) {
    if (zustand === "bereit") zustand = "zu_bestaetigen";
    if (!gruende.some((g) => g.code === GRUND.DATEN_FEHLEN)) gruende.push(datenFehlen(fehlt, "anschluss"));
  }
  const neu = { ...v, zustand, gruende, quellen, fehlend: (v && Array.isArray(v.fehlend) ? v.fehlend : []).map((x) => ({ ...x })), kopie: true };
  const p = pruefeVerdikt(neu);
  if (!p.ok) throw new Error(`Verdikt ungültig: ${p.fehler.join("; ")}`);
  return Object.freeze(neu);
}

/** Le libellé court d'écran : « zu bestätigen · Daten fehlen: Fahrzeuge, Unterkünfte ». */
export function zustandZeile(v) {
  const z = ZUSTAND_TEXT[v && v.zustand] || "zu bestätigen";
  const d = (v && Array.isArray(v.gruende) ? v.gruende : []).find((g) => g.code === GRUND.DATEN_FEHLEN);
  return d ? `${z} · ${d.text}` : z;
}
