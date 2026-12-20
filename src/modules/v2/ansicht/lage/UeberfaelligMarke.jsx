// ============================================================
//  V2 · LAGE · UeberfaelligMarke.jsx (C3 ordre n°70/72, 20.12.2026) — concept 6.5 (l.432) : « Le rouge signale une obligation
//  menacée ou une échéance réellement dépassée, avec une date et un responsable. » La marque d'une Schicht sans réponse
//  (liste « noch zu klären ») écrit la DATE d'échéance ; sans responsable lu, ton « warnung », jamais rouge.
//  Clé fix:v2_rot_datum_1220 (AUS : `<b>überfällig</b>`, à l'octet). Fiche : docs/schalter/fix-v2-rot-datum-1220.md.
//  L'échéance est celle que la Lage décide déjà (modell.js offeneSchichten : überfällig ⇔ iso < heute, jours de Berlin) :
//  la Schicht est due à la fin de SON jour = minuit Berlin du jour suivant ; « jetzt » = minuit Berlin de `heute`.
//  Donc fristStandMitDatum dit « überfällig » exactement quand la Lage le dit, et la date écrite est le premier jour où
//  la Lage le dit. Moteur pur modell/audit54.js (zeit/zahlen.js fristStand), appelé seulement sous cette clé.
//  Le responsable n'est PAS lu dans les lignes de la Lage (id, iso, baustelle, stunden) : aucun nom n'est deviné.
//  PUR : aucune horloge, aucune écriture, aucune paie.
// ============================================================
import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { fristStandMitDatum } from "../../modell/audit54.js";
import { berlinMinuten, istIsoTag, plusTage } from "../../kern/zeit.js";

export const V2_ROT_DATUM = "fix:v2_rot_datum_1220";
export const rotDatumAn = () => { try { return schalterAn(V2_ROT_DATUM) === true; } catch { return false; } };

/** Le stand de la marque (pur) : null si le jour d'une des deux dates n'est pas lisible. */
export function marke(iso, heute, verantwortlich = "") {
  if (!istIsoTag(iso) || !istIsoTag(heute)) return null;
  return fristStandMitDatum({ faelligAm: berlinMinuten(plusTage(iso, 1), "00:00"), verantwortlich }, berlinMinuten(heute, "00:00"));
}

/** La marque d'une Schicht überfällig. AUS : le `<b>` d'avant. `verantwortlich` : seulement s'il est lu dans la ligne. */
export function UeberfaelligMarke({ iso, heute, verantwortlich = "" }) {
  const f = rotDatumAn() ? marke(iso, heute, verantwortlich) : null;
  return f && f.stand === "ueberfaellig" ? <b data-ton={f.ton}>{tt(f.text)}</b> : <b>{tt("überfällig")}</b>;
}
