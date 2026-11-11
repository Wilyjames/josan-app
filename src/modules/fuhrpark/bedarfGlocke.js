// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF ② — la cloche « <MA> braucht ein Fahrzeug ».
//  Modèle : FuhrparkWaechter (tor + sollSignatur + raeumeAuf) : posée une fois
//  par besoin ouvert (id stable), RETIRÉE quand le besoin est couvert ou que la
//  case Auto est décochée. Derrière l'interrupteur AUS `fuhrpark:bedarf_glocke`.
//  Un hook (pas un écran) : appelé par FuhrparkWaechter, qui reçoit le plan.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { notificationsRepository } from "../notifications/repository.js";
import { waechterTor, sollSignatur } from "../notifications/waechterTor.js";
import { berlinDatum } from "../../lib/dates.js";
import { fahrzeugBedarf, bedarfWochen, bedarfGlocken, bedarfGlockeAn, BEDARF_GLOCKE_TYP } from "./planBedarf.js";

export function useFahrzeugBedarfGlocke({ fp, data = null, mitarbeiter = [] } = {}) {
  const [tor] = useState(() => waechterTor());
  const an = bedarfGlockeAn();
  const geladen = !!(fp && fp.geladen);
  const fahrzeuge = fp && fp.fahrzeuge, zuordnungen = fp && fp.zuordnungen, fuehrerscheine = fp && fp.fuehrerscheine;
  const bedarf = useMemo(() => (an && geladen && data ? fahrzeugBedarf({ data, montage: bedarfWochen(), mitarbeiter: mitarbeiter || [],
    fahrzeuge: fahrzeuge || [], zuordnungen: zuordnungen || [], fuehrerscheine: fuehrerscheine || {}, vorschlagMax: 0 }) : null),
  [an, geladen, data, mitarbeiter, fahrzeuge, zuordnungen, fuehrerscheine]);

  useEffect(() => {
    if (!bedarf) return;
    const { lot, soll } = bedarfGlocken(bedarf, berlinDatum);
    tor.lauf(sollSignatur(soll, lot.map((x) => x.text)), async () => {
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      await notificationsRepository.raeumeAuf({ praefix: "fz-bedarf:", typen: [BEDARF_GLOCKE_TYP], sollIds: soll });
    }).catch((e) => console.warn("[fuhrpark] bedarf notification", e));
  }, [bedarf, tor]);
}
