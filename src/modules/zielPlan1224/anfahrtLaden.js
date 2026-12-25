// ============================================================
//  ZIEL → PLAN · DIE ANFAHRT LESEN (ZWILLING-SMART-4, 25.12.2026) — une seule lecture pour la page et pour Wily (avant : Wily ne la lisait pas).
//  Mesuré d'abord : la matrice, par LA lecture du Wochenplan (planenSmart/planung/saetze.js#entfernung). Là où elle n'a pas la route, ou seulement une
//  estimation : les km que la personne a vraiment déclarés pour ce chantier, dans une Tankanfrage GENEHMIGTE (médiane, kostenWelt.js#kmAusAnfragen).
//  Les Tankanfragen ne sont lues que pour un profil qui les voit déjà (planspielFassung/direkt/ich.js#ichVon.tank) ; sinon, ou si la lecture tombe : la matrice seule.
// ============================================================
import { adresseVon, mitErfahrung } from "./anfahrt.js";

const kmGefahren = async (drole) => {
  try {
    if (!(await import("../planspielFassung/direkt/ich.js")).ichVon(drole).tank) return [];
    const [{ sGetStand }, W, FR, KL] = await Promise.all([import("../../lib/storage.js"), import("../planspielFassung/direkt/kosten/kostenWelt.js"), import("../kraftstoff/fuelreqRein.js"), import("../kraftstoff/logic.js")]);
    const r = await sGetStand("state:fuelreq", null); if (!r || r.gefallen || !r.wert) return [];
    return W.kmAusAnfragen(FR.leitstandAus(FR.norm(r.wert)).anfragen.filter((a) => a && KL.istGenehmigt(a.status)));
  } catch { return []; }
};
const hausMatrix = async () => (await import("../einsatzsteuerung/repository.js")).distanzRepository.lesen();

/** → (stand) → (ziel) → (personId) → { km, grund, gelernt? } ; null : la matrice n'est pas lue, la ligne dit « nicht gelesen ». */
export async function anfahrtLaden(drole, { matrix = hausMatrix, gefahren = kmGefahren } = {}) {
  try {
    const [mx, S, km] = await Promise.all([matrix(), import("../planenSmart/planung/saetze.js"), gefahren(drole)]);
    return (stand) => (ziel) => { const addr = adresseVon(stand.weeks, ziel && ziel.baustelle, ziel && ziel.adresse); return mitErfahrung((id) => S.entfernung(mx, { id }, { addr }, stand.sd), km, ziel && ziel.baustelle); };
  } catch { return null; }
}
