// ============================================================
//  n°1065f · FUHRPARK LOT 2 ③ — la cloche « Fahrzeug ohne Übergabe-Protokoll ».
//  Modèle : bedarfGlocke.js (tor + sollSignatur + raeumeAuf), appelé par
//  FuhrparkWaechter, qui a déjà le plan (`data`) et le jour de Berlin (`tag`).
//  Derrière `fuhrpark:glocke_ohne_uebergabe_1124` (AUS : aucun appel).
//  La règle et ses gardes vivent dans akteLot2.js#ohneUebergabePlan (pur).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { notificationsRepository } from "../notifications/repository.js";
import { waechterTor, sollSignatur } from "../notifications/waechterTor.js";
import { hatRecht } from "../../lib/rechte.js"; import { useQuellenGelesen } from "../../lib/quellenGelesen1223.js"; import { verlaufAkteur } from "../../lib/akteurKarte.js"; import { rechteStand } from "../../lib/rechteSpeicher.js";
import { ohneUebergabePlan, OHNE_UEBERGABE_PRAEFIX, OHNE_UEBERGABE_TYP } from "./akteLot2.js";
import { buendeln } from "./glockeBuendel.js";

/** Envoie le lot puis retire les `fp-ohne-uebergabe:` hors soll (écart réglé,
 *  jour passé). Une cloche retirée, réémise à l'identique, reste retirée
 *  (glocke:keine_auferstehung_1064) : le texte ne change pas dans la journée. */
export async function ohneUebergabeSenden(plan, repo = notificationsRepository) {
  if (!plan) return false;
  const { lot, soll } = plan.soll.length ? buendeln(plan, await repo.meldungenVomTyp([OHNE_UEBERGABE_TYP]),   // G14b : une cloche avec le nombre, puis une par cas neuf
    { praefix: OHNE_UEBERGABE_PRAEFIX, titel: (n) => `${n} Fahrzeuge ohne Übergabe-Protokoll`, name: (m) => m.text.split(" — ")[0] }) : plan;
  if (lot.length) await repo.sendeAlle(lot);
  await repo.raeumeAuf({ praefix: OHNE_UEBERGABE_PRAEFIX, typen: [OHNE_UEBERGABE_TYP], sollIds: soll });
  return true;
}

export function useOhneUebergabeGlocke({ fp, data = null, tag } = {}) {
  const [tor] = useState(() => waechterTor());
  const fahrzeuge = fp && fp.fahrzeuge, protokolle = fp && fp.protokolle, zuordnungen = fp && fp.zuordnungen, geladen = useQuellenGelesen({ weeks: data && data.weeks }).plan && !!(fp && fp.geladen), lesefehler = !!(fp && fp.lesefehler);   // audit C2 (30.11) : une lecture TOMBÉE n'est pas une flotte vide
  const drole = (verlaufAkteur() || {}).drole || "", rechte = rechteStand();   // G14 (23.12.2026) : le profil ouvert ; sans lui le droit était refusé à tous, la cloche ne partait jamais
  const plan = useMemo(() => ohneUebergabePlan({ fp: { geladen, lesefehler, fahrzeuge, protokolle, zuordnungen }, data, tag, darf: (r) => hatRecht(r, drole) }),
    [geladen, lesefehler, fahrzeuge, protokolle, zuordnungen, data, tag, drole, rechte]);   // eslint-disable-line react-hooks/exhaustive-deps -- `rechte` : la table des droits arrive après la page
  useEffect(() => {
    if (!plan) return;
    tor.lauf(sollSignatur(plan.soll, plan.lot.map((x) => x.text)), () => ohneUebergabeSenden(plan))
      .catch((e) => console.warn("[fuhrpark] ohne-uebergabe notification", e));
  }, [plan, tor]);
}
