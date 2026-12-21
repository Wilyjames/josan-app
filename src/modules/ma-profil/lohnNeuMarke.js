// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — BULLETIN A : LA PASTILLE « neu » DE MEINE LOHNABRECHNUNGEN S'ALLUME.
//  OUI de M3 (bus 607w, point 5). Constat : M8.personal, bus al63.
//
//  Deux noms pour la même cloche : le dépôt (App.jsx, LohnView) émet typ « lohn_abrechnung »,
//  id « lohn:<maId>:<mois>:<fichier> » ; le Profil ne demandait que « lohn_verfuegbar », que personne
//  n'émet. La pastille « neu » ne s'allumait jamais.
//
//  Sous la clé : le Profil demande aussi « lohn_abrechnung », et un bulletin porte « neu » tant que SA
//  cloche (même id, recomposé avec l'id du Profil : le serveur rend les bulletins sans maId) n'est pas
//  lue. L'ancien nom garde son effet (« neu » sur le plus récent). Lecture et affichage seuls : aucune
//  écriture, aucune donnée de paie lue de plus.
//  Clé éteinte : la lecture d'aujourd'hui (deux types) et la pastille d'aujourd'hui, octet pour octet.
//  ProfilMaquette.jsx : trois lignes REMPLACÉES (import, lecture, pastille), 929 lignes.
//  Fiche : docs/schalter/ma-lohn-neu-marke-1121.md · Banc : src/__tests__/m8-nuit-1121/lohnabrechnung-neu-marke.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LOHN_NEU_MARKE_SCHALTER = "ma:lohn_neu_marke_1121";
/** Le seul lecteur de la clé ; seule la valeur "an" allume, toute erreur de lecture = AUS. */
export function lohnNeuMarkeAn() { try { return schalterAn(LOHN_NEU_MARKE_SCHALTER) === true; } catch { return false; } }

const HEUTE = Object.freeze(["dokument_angefordert", "lohn_verfuegbar"]);
/** Les types de cloche que le Profil demande. Clé éteinte : ceux d'aujourd'hui. */
export function profilGlockenTypen() { return lohnNeuMarkeAn() ? [...HEUTE, "lohn_abrechnung"] : [...HEUTE]; }

/** La ligne `l` (rang `k` à l'écran) porte-t-elle « neu » ? `lohnNeu` : la règle d'aujourd'hui (une
 *  « lohn_verfuegbar » non lue → le plus récent). Clé éteinte : exactement `k === 0 && lohnNeu`. Pur. */
export function lohnNeuFuer(glocken, l, k, lohnNeu, meId) {
  const heute = k === 0 && lohnNeu;
  if (!lohnNeuMarkeAn()) return heute;
  if (heute) return true;
  const ma = String(meId == null ? "" : meId).trim(), monat = String((l && l.monat) || "").trim(), datei = String((l && l.fileId) || "").trim();
  if (!ma || !monat || !datei) return false;
  const id = "lohn:" + ma + ":" + monat + ":" + datei;
  return (Array.isArray(glocken) ? glocken : []).some((n) => n && n.typ === "lohn_abrechnung" && n.id === id && !n.gelesen_am);
}
