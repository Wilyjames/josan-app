// ============================================================
//  18.12.2026 · ROUGES 1218 — « abwesenheit maId » : la DEMANDE D'ÄNDERUNG (T06) se garde par la fiche, comme le retrait (w12c).
//  `abwesenheitAenderungTor.aenderungBeantragen` (repository.js) gardait « fremd » par NOM seulement : deux fiches au même
//  nom, l'une pouvait demander la réduction ou l'annulation de l'Urlaub accordé de l'autre.
//  Clé read_from["fix:abwesenheit_fremd_maid_1218"] === "an" (AUS par défaut ; fiche docs/schalter/fix-abwesenheit-fremd-maid-1218.md).
//  Sous AN, EN PLUS de la garde du nom, et seulement quand la ligne porte un `maId` :
//   · seule la session de CETTE fiche demande — `maId` de la session s'il est donné, sinon la fiche unique du nom ;
//     nom partagé sans `maId` de session → refus (on ne devine pas qui demande) ;
//   · ligne sans `maId` : comme aujourd'hui (garde du nom seule).
//  Ne lit de la ligne que `name` et `maId` (la clé d'appartenance) ; de app:stammdaten, seulement les fiches du nom.
//  AUS : `false`, la porte d'aujourd'hui. Le serveur juge la même chose (20261218470000, même clé).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { sGet } from "../../lib/storage.js";
import { fichenDesNamens } from "./zurueckziehenMaId.js";

export const AENDERUNG_MAID_SCHALTER = "fix:abwesenheit_fremd_maid_1218";
export function aenderungMaIdAn() { try { return schalterAn(AENDERUNG_MAID_SCHALTER) === true; } catch { return false; } }

const t = (x) => String(x == null ? "" : x).trim();

/** `true` = refuser (« fremd ») sous AN. AUS, ou ligne sans `maId` → `false`. `maId` : la fiche de la session (facultatif). */
export async function aenderungFicheFremd({ antrag, maId = null } = {}) {
  if (!antrag || !aenderungMaIdAn()) return false;
  const aid = t(antrag.maId);
  if (!aid) return false;
  let ich = t(maId);
  if (!ich) {
    const sd = await sGet("app:stammdaten", null).catch(() => null);
    const fichen = fichenDesNamens(sd, antrag.name || "");
    ich = fichen.length === 1 ? fichen[0] : "";
  }
  return !ich || aid !== ich;
}
