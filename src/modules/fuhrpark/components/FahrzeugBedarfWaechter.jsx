// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF ② — la cloche « <MA> braucht ein Fahrzeug ».
//  Modèle : FuhrparkWaechter (tor + sollSignatur + raeumeAuf) : posée une fois
//  par besoin ouvert (id stable), RETIRÉE quand le besoin est couvert ou que la
//  case Auto est décochée. Derrière l'interrupteur AUS `fuhrpark:bedarf_glocke`.
//  Reçoit le plan en props (`data`, `mitarbeiter`) : monté par FuhrparkWaechter.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useFuhrpark } from "../hooks.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";
import { berlinDatum } from "../../../lib/dates.js";
import { fahrzeugBedarf, bedarfWochen, bedarfGlocken, bedarfGlockeAn, BEDARF_GLOCKE_TYP } from "../planBedarf.js";

export default function FahrzeugBedarfWaechter({ data = null, mitarbeiter = [] }) {
  const fp = useFuhrpark();
  const [tor] = useState(() => waechterTor());
  const an = bedarfGlockeAn();
  const bedarf = useMemo(() => (an && fp.geladen && data ? fahrzeugBedarf({ data, montage: bedarfWochen(), mitarbeiter: mitarbeiter || [],
    fahrzeuge: fp.fahrzeuge || [], zuordnungen: fp.zuordnungen || [], fuehrerscheine: fp.fuehrerscheine || {}, vorschlagMax: 0 }) : null),
  [an, fp.geladen, data, mitarbeiter, fp.fahrzeuge, fp.zuordnungen, fp.fuehrerscheine]);

  useEffect(() => {
    if (!bedarf) return;
    const { lot, soll } = bedarfGlocken(bedarf, berlinDatum);
    tor.lauf(sollSignatur(soll, lot.map((x) => x.text)), async () => {
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      await notificationsRepository.raeumeAuf({ praefix: "fz-bedarf:", typen: [BEDARF_GLOCKE_TYP], sollIds: soll });
    }).catch((e) => console.warn("[fuhrpark] bedarf notification", e));
  }, [bedarf, tor]);

  return null;
}
