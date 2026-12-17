// ============================================================
//  VERNETZUNG V2 (17.12.2026, B5) — LES QUATRE LECTEURS PASSENT PAR LE LECTEUR UNIQUE (stufe.js).
//  Clé : vernetzung:leser_1217, AVEC la maîtresse concept:vernetzung_1217. Les deux « an » → leserAn() vrai. Toute autre
//  valeur, carte absente, lecteur en panne → faux : chaque lecteur garde son chemin d'aujourd'hui, octet pour octet.
//  Branchés ici (clé AN) :
//    - autopilotStufe(domaene)   (src/lib/autopilot/autopilot.js)          → domaeneStufe() = stufeFuer({ domaene }).wirksam ;
//    - niveauMax(schritt)        (src/lib/zwilling/katalog.js)             → katalogNiveauMax() ;
//    - stufenGrenze(schutz).max  (src/modules/tagesbericht/netzSteuerung.js) → netzGrenzeMax() ;
//    - serveur : zwilling_autonomie_darf / autopilot_darf → vernetzung_stufe (migration 20261217120100_vernetzung_leser.sql).
//  CHOIX B5 (noté) : V3 (les Schutz en Regler) n'est pas posé. Les plafonds viennent donc de stufe.js (netzDeckel),
//  ramenés à l'échelle 0–3 — ce sont exactement les constantes d'aujourd'hui (paie 0 · Schutz 1 · sinon 3 ; katalog.js :
//  Schutz 1, sinon 3, la paie du catalogue reste à 1 jusqu'aux décisions de paie de V11). V3 changera la source, pas l'appel.
//  Fichier PUR sauf la lecture de la carte des clés (schalterKarte.js, lui-même pur).
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { VERNETZUNG_SCHALTER, QUELLE_TEXT, STUFE_MAX, stufeFuer, netzDeckel } from "./stufe.js";

export const LESER_SCHALTER = "vernetzung:leser_1217";

let karte = (k) => schalterAn(k);
/** Bancs seulement : remplace le lecteur de la carte (null = le vrai). */
export function vernetzungLeserKarteSetzen(f) { karte = typeof f === "function" ? f : (k) => schalterAn(k); }
function an(k) { try { return karte(k) === true; } catch { return false; } }

/** Vrai si la maîtresse ET la clé du lot V2 sont « an ». */
export function leserAn() { return an(VERNETZUNG_SCHALTER) && an(LESER_SCHALTER); }

/** Niveau 0–5 → échelle Netz 0–3 (inverse de NETZ_ZU_STUFE, arrondi vers le bas : 0 → 0, 1–3 → 1 ou 2, 4–5 → 3). */
export function stufeZuNetz(stufe) {
  if (!Number.isInteger(stufe) || stufe <= 0) return 0;
  if (stufe <= 2) return 1;
  if (stufe === 3) return 2;
  return 3;
}

/** Plafond 0–3 d'un élément de la Netz-Steuerung (stufenGrenze) : paie 0, autre Schutz 1, sinon 3. */
export function netzGrenzeMax(schutz) { return stufeZuNetz(netzDeckel(schutz || null)); }

/** Plafond du catalogue des modèles (niveauMax) : un garde-fou → 1, sinon 3. La paie du catalogue suit le garde-fou commun. */
export function katalogNiveauMax(schritt) {
  const schutz = schritt && Array.isArray(schritt.schutz) && schritt.schutz.length ? "schutz" : null;
  return stufeZuNetz(netzDeckel(schutz));
}

/** Le niveau 1–5 d'un domaine de l'autopilote, par le lecteur unique ; null si le domaine n'a pas de niveau lu. */
export function domaeneStufe(domaene, stufen) {
  if (!domaene || !stufen || typeof stufen !== "object") return null;
  const r = stufeFuer({ domaene }, { domaenen: stufen });
  return r.quelle === "domaene" ? r.wirksam : null;
}

/** La phrase du Regler (allemand) pour une ligne du catalogue d'autonomie { id, m, stufe, grenze, gesetzt }. */
export function zeileWirksamText(z) {
  if (!z || !Number.isInteger(z.stufe)) return "";
  const katalog = { [z.id]: { stufe: z.gesetzt ? z.stufe : null, deckel: Number.isInteger(z.grenze) ? z.grenze : null } };
  const r = stufeFuer({ katalogId: z.id, domaene: z.m === "lohn" ? "lohn" : null }, { katalog, standard: z.stufe });
  const basis = `Wirksam: Stufe ${r.wirksam} (${QUELLE_TEXT[r.quelle]})`;
  if (r.deckel >= STUFE_MAX) return basis;
  const wo = z.m === "lohn" ? "Schutz: Lohn" : "Grenze der Katalogzeile";
  return `${basis}, gedeckelt auf ${r.deckel} (${wo})`;
}
