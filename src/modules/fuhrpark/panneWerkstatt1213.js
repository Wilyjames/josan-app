// ============================================================
//  Z1 · LOT N3 (13.12.2026) — UNE PANNE MET LE VÉHICULE HORS « VERFUEGBAR » (clé business:fz_panne_werkstatt_1213).
//  Constat (banc du circuit f) : panneMelden laissait le véhicule « verfuegbar » ; il restait attribuable (Zuordnung,
//  Übernahme, besoin du plan) sans aucun signal. AN : la déclaration passe un véhicule « verfuegbar » ou « unterwegs » en
//  « werkstatt » (le statut que la maison bloque déjà : uebernahmeStatusSperre, FAHRZEUG_STATUS) et note la panne qui l'y a
//  mis ; quand CETTE panne passe « erledigt », le véhicule redevient « verfuegbar » — seulement s'il est encore en
//  « werkstatt » pour elle (un changement de statut fait à la main entre-temps n'est jamais écrasé). AUS : rien. PUR.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";

export const PANNE_WERKSTATT_SCHALTER = "business:fz_panne_werkstatt_1213";
export const panneWerkstattAn = (karte) => { try { return ((karte || readFromKarte()) || {})[PANNE_WERKSTATT_SCHALTER] === "an"; } catch { return false; } };
const BETROFFEN = ["verfuegbar", "unterwegs"];

/** Les véhicules après la déclaration de la panne `panneId` sur `fahrzeugId` (même tableau si rien ne change). */
export function fahrzeugeNachPanne(fahrzeuge, fahrzeugId, panneId) {
  let geaendert = false;
  const neu = (fahrzeuge || []).map((f) => {
    if (!f || f.id !== fahrzeugId || !BETROFFEN.includes(f.status || "verfuegbar")) return f;
    geaendert = true;
    return { ...f, status: "werkstatt", panneWerkstatt: { panneId, vorher: f.status || "verfuegbar" } };
  });
  return geaendert ? neu : fahrzeuge;
}

/** Les véhicules quand la panne `panneId` est « erledigt » (même tableau si rien ne change). */
export function fahrzeugeNachReparatur(fahrzeuge, fahrzeugId, panneId) {
  let geaendert = false;
  const neu = (fahrzeuge || []).map((f) => {
    if (!f || f.id !== fahrzeugId || f.status !== "werkstatt" || !f.panneWerkstatt || f.panneWerkstatt.panneId !== panneId) return f;
    geaendert = true;
    const { panneWerkstatt, ...rest } = f;   // eslint-disable-line no-unused-vars
    return { ...rest, status: "verfuegbar" };
  });
  return geaendert ? neu : fahrzeuge;
}
