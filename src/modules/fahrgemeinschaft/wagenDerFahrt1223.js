// ============================================================
//  A4 (23.12.2026) — LA VOITURE D'UN TRAJET PEUT-ELLE ROULER CE JOUR-LÀ ? Une seule réponse, pour le bureau et le téléphone.
//  Constat : une Fahrt avec un véhicule au TÜV expiré ; le bureau disait « Fahrzeug gesperrt », le téléphone du passager « Fahrt bereit ».
//  La règle n'est pas neuve : fahrzeugNutzungssperre (Fuhrpark, TÜV) + fahrzeugEinsatzFehler (atelier, stillgelegt), au jour du trajet.
//  Pas lu ≠ rien : un Fuhrpark absent ou vide (chargement) rend `ungelesen`, jamais « bereit ». Pur, aucune écriture.
// ============================================================
import { fahrzeugNutzungssperre, meinFahrzeug } from "../fuhrpark/logic.js";
import { amTagDatum, fahrzeugEinsatzFehler } from "./logic.js";

export const FAHRZEUG_WEG = "Fahrzeug existiert nicht mehr im Fuhrpark";
/** Pourquoi ce véhicule ne roule pas ce jour-là, dans les mots de l'app ; null : il peut. */
export const sperreAmTag = (fz, datum) => (fz ? fahrzeugEinsatzFehler(fz, { sperre: fahrzeugNutzungssperre(fz, amTagDatum(datum) || new Date()) }) : null);
/** Le même refus en peu de mots, pour un téléphone : « TÜV abgelaufen », « Fahrzeug ist in der Werkstatt ». */
export const sperreKurz = (text) => String(text || "").split(" — ")[0].trim();

/**
 * @param bestand  le Fuhrpark lu ({ fahrzeuge, protokolle }) ; null/undefined : pas lu
 * @param fg       la Fahrgemeinschaft du jour, ou null
 * @param fahrer   { id, name } de qui conduit ; seulement si la Fahrgemeinschaft ne nomme pas de véhicule
 * @returns null (aucun véhicule de la maison en jeu) | { ungelesen: true } | { privat: true } | { kennzeichen, grund: string|null, kurz: string|null }
 */
export function wagenDerFahrt({ bestand, fg = null, fahrer = null, datum = "" } = {}) {
  const tag = datum || (fg && fg.datum) || "", id = String((fg && fg.fahrzeugId) || "").trim();
  if (id === "privat" || (fg && fg.fahrzeugArt === "privat")) return { privat: true };
  if (!id && !(fahrer && String(fahrer.id || "").trim())) return null;
  if (!bestand || !Array.isArray(bestand.fahrzeuge) || !bestand.fahrzeuge.length) return id ? { ungelesen: true } : null;   // sans véhicule nommé, on ne sait même pas s'il y en a un de la maison
  const fz = id ? bestand.fahrzeuge.find((x) => x && x.id === id) : (meinFahrzeug(bestand, { id: fahrer.id, name: fahrer.name || "" }) || {}).fahrzeug;
  if (!fz) return id ? { kennzeichen: "", grund: FAHRZEUG_WEG, kurz: FAHRZEUG_WEG } : null;
  const grund = sperreAmTag(fz, tag);
  return { kennzeichen: fz.kennzeichen || "", grund, kurz: grund ? sperreKurz(grund) : null };
}
