// ============================================================
//  22.11.2026 · M3.w12c (SÉCURITÉ, bilan CTRL) — LE MITARBEITER NE RETIRE QUE SON ANTRAG, PAS CELUI DE SON HOMONYME.
//  `abwesenheitTor.zurueckziehen` (repository.js) garde « fremd » par NOM : deux fiches au même nom, l'une pouvait
//  retirer l'Antrag de l'autre. Clé read_from["abwesenheit:zurueckziehen_maid_1122"] === "an" (AUS par défaut ;
//  fiche docs/schalter/abwesenheit-zurueckziehen-maid-1122.md). Sous AN, EN PLUS de la garde du nom :
//   · Antrag avec maId : seule la session de CETTE fiche le retire — `maId` de la session s'il est donné, sinon la
//     fiche unique du nom ; nom partagé sans maId de session → refus (on ne devine pas qui retire) ;
//   · Antrag sans maId : refus si le nom est porté par plusieurs fiches.
//  Fiches du nom : `sd.mitarbeiter` (vivants), puis `sd.austritte` seulement si aucun vivant (ordre de lohnStamm).
//  AUS : `false`, la porte d'aujourd'hui. Lecture seule (app:stammdaten).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { sGet } from "../../lib/storage.js";
import { gleicherName } from "../../lib/format.js";

export const ZURUECKZIEHEN_MAID_SCHALTER = "abwesenheit:zurueckziehen_maid_1122";
export function zurueckziehenMaIdAn() { try { return schalterAn(ZURUECKZIEHEN_MAID_SCHALTER) === true; } catch { return false; } }

const t = (x) => String(x == null ? "" : x).trim();

/** Les ids des fiches qui portent ce nom (vivants d'abord, départs seulement sans vivant). */
export function fichenDesNamens(sd, name) {
  const l = ((sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : []).filter((m) => m && m.name && gleicherName(m.name, name)).map((m) => t(m.id));
  if (l.length) return l;
  const reg = sd && sd.austritte && typeof sd.austritte === "object" ? sd.austritte : {};
  return Object.entries(reg).filter(([, e]) => e && e.datum && e.name && gleicherName(e.name, name)).map(([id]) => id);
}

/** `true` = refuser (« fremd ») sous AN. AUS → `false`. `maId` : la fiche de la session (facultatif). */
export async function zurueckziehenFicheFremd({ antrag, maId = null } = {}) {
  if (!antrag || !zurueckziehenMaIdAn()) return false;
  let sd = null;
  try { sd = await sGet("app:stammdaten", null); } catch { sd = null; }
  const fichen = fichenDesNamens(sd, antrag.name || "");
  const ich = t(maId) || (fichen.length === 1 ? fichen[0] : "");
  const aid = t(antrag.maId);
  if (aid) return !ich || aid !== ich;
  return fichen.length > 1;
}
