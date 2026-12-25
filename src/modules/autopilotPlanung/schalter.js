// ============================================================
//  Z1 · AUTO-PLAN (14.12.2026) — LA CLÉ DE L'AUTOPILOTE DE LA PLANUNG, CÔTÉ CLIENT.
//  « Tout le système tourne seul, von allein, sauf la paie » (propriétaire, 14.12).
//  Lecteur UNIQUE (interface AUTO, src/lib/autopilot/autopilot.js) : domaine « plan ».
//   · les deux clés : autopilot:plan_1214 (ce domaine) ET zwilling:autopilot_1214 (maîtresse) — autopilotAn("plan") ;
//   · puis le niveau du réglage « Selbstständigkeit » : autopilotDarf("plan", nötig) — 2 proposer (aperçu, cloche),
//     4 agir seul. Niveaux pas encore lus : une lecture est lancée (une fois), et d'ici là → faux (l'app d'hier).
//  Une clé absente, illisible ou ≠ « an » : AUS — l'app d'hier, à l'octet, aucune lecture.
//  Même règle côté serveur : public.autopilot_planung_an() = autopilot_darf('plan', 2) (migration 20261214130000).
// ============================================================
import { PLANUNG_NUR } from "../../lib/planungNurEl1225.js"; import { schalterAn } from "../../lib/schalterKarte.js";
import { autopilotAn, autopilotStufe, autopilotDarf, autopilotGewollt, autopilotStufenLaden, AUTOPILOT_REGEL, AUTOPILOT_SCHALTER, autopilotDomaeneSchalter } from "../../lib/autopilot/autopilot.js";

export const AUTOPILOT_DOMAENE = "plan";
export const AUTOPILOT_PLANUNG_SCHALTER = autopilotDomaeneSchalter(AUTOPILOT_DOMAENE);
export const AUTOPILOT_MEISTER_SCHALTER = AUTOPILOT_SCHALTER;
export { AUTOPILOT_REGEL };

let ladung = null;
function stufenNachladen() {
  if (ladung) return;
  ladung = autopilotStufenLaden().catch(() => null);
}

/** Les deux clés seulement (la carte « Heute automatisch erledigt » : le serveur décide du reste). */
export function autopilotPlanungSchalterAn() {
  try { return autopilotAn(AUTOPILOT_DOMAENE); } catch { return false; }
}

/** 25.12.2026 (ordre du Chef, 13:18 et 13:30) : clé AN, la planification n'est jamais écrite sans un Ja ; proposer (2, 3) est le standard ; « agir seul » (4) seulement si quelqu'un l'a réglé exprès. */
export const NUR_VORSCHLAG_SCHALTER = PLANUNG_NUR;
export const planungNurVorschlag = (lies = schalterAn) => { try { return lies(NUR_VORSCHLAG_SCHALTER) === true; } catch { return false; } };

/**
 * Les deux clés ET le niveau ≥ `o.noetig` (2 par défaut : proposer). `o.an` / `o.meister` / `o.stufe` : bancs et scènes.
 */
export function autopilotPlanungAn(o = {}) {
  try {
    const noetig = Number.isInteger(o.noetig) ? o.noetig : AUTOPILOT_REGEL.VORSCHLAG;
    if (o.an !== undefined || o.meister !== undefined || o.stufe !== undefined) {
      const st = o.stufe === undefined ? AUTOPILOT_REGEL.VORSCHLAG : o.stufe;
      return o.an === true && o.meister === true && Number.isInteger(st) && st >= noetig;
    }
    if (noetig >= AUTOPILOT_REGEL.ALLEIN && planungNurVorschlag() && !autopilotGewollt(AUTOPILOT_DOMAENE)) return false;
    if (!autopilotAn(AUTOPILOT_DOMAENE)) return false;
    if (autopilotStufe(AUTOPILOT_DOMAENE) == null) { stufenNachladen(); return false; }
    return autopilotDarf(AUTOPILOT_DOMAENE, noetig);
  } catch { return false; }
}

export const _fuerBank = { zuruecksetzen: () => { ladung = null; } };
