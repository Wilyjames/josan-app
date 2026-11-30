// ============================================================
//  VAGUE 3 · F3 · 30.11.2026 (C48-AUSH) — L'ANFORDERUNG PART D'UN AUSHANG : ELLE PORTE SON AUSHANG.
//
//  L7 v2 (anforderungSchliessen.js, clé `anschlaege:anforderung_schliessen_1130`, AN en prod) ferme une
//  Anforderung « Aushang lesen & bestätigen » quand le Mitarbeiter signe l'Aushang au Brett — mais seulement si
//  l'Anforderung porte details.bezug = { konv: "brett", nachricht: <id de l'Aushang> }. Aucun écran ne posait
//  `nachricht` : `anforderungBezug` (kommAnsicht.js) ne rend que `konv`, et le Brett ne s'ouvre même pas dans un
//  fil où le ＋ « Anforderung an Mitarbeiter » existe. C48 était donc inerte (ETAT-CIRCUITS §5.4).
//
//  LE GESTE (clé NEUVE `anschlaege:anforderung_aus_aushang_1130`, "an" seul allume) : sur chaque Aushang, la
//  Dispo qui gère le Brett (darfVerwalten) et qui écrit (Team, pas en lecture seule) voit « Anforderung an
//  Mitarbeiter ». Le formulaire « Neue Anforderung » s'ouvre avec le type « Aushang mit Lesebestätigung » et la
//  source { konv: "brett", nachricht: <id> } ; le serveur (20261108270500) vérifie que l'expéditeur lit le Brett
//  et garde `nachricht` (^[A-Za-z0-9._:-]{1,80}$). Clé éteinte : aucun bouton, rien ne change.
//  Fiche : docs/schalter/anschlaege-anforderung-aus-aushang-1130.md. Banc : src/__tests__/v3-f3/c48-aushang-bezug.test.jsx.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { AUSHANG_ANFORDERUNG_TYP } from "./anforderungSchliessen.js";

export const AUSHANG_ANFORDERUNG_AUS_SCHALTER = "anschlaege:anforderung_aus_aushang_1130";
const NACHRICHT_FORM = /^[A-Za-z0-9._:-]{1,80}$/;   // la forme que le serveur garde (20261108270500, team_anforderung_quelle)

/** La clé ; toute erreur de lecture = AUS. */
export function aushangAnforderungAn() { try { return schalterAn(AUSHANG_ANFORDERUNG_AUS_SCHALTER) === true; } catch { return false; } }

/** La source d'une Anforderung posée depuis CET Aushang, ou null (id hors forme : le serveur la jetterait). */
export function aushangAnforderungBezug(anschlagId) {
  const id = String(anschlagId == null ? "" : anschlagId).trim();
  return NACHRICHT_FORM.test(id) ? { konv: "brett", nachricht: id, typ: AUSHANG_ANFORDERUNG_TYP } : null;
}
