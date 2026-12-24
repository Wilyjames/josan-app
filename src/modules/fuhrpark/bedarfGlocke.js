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
import { fahrzeugBedarf, bedarfWochen, bedarfGlocken, bedarfGlockeAn, bedarfGlockeSender, BEDARF_GLOCKE_TYP } from "./planBedarf.js";
import { hatRecht } from "../../lib/rechte.js"; import { useQuellenGelesen } from "../../lib/quellenGelesen1223.js"; import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { useBerlinTag } from "./tagesTakt.js"; import { buendeln } from "./glockeBuendel.js";   // BA-05 F-03

export function useFahrzeugBedarfGlocke({ fp, data = null, mitarbeiter = [] } = {}) {
  const [tor] = useState(() => waechterTor());
  const an = bedarfGlockeAn() && bedarfGlockeSender((r) => hatRecht(r, (verlaufAkteur() || {}).drole || ""));   // G14 (23.12.2026) : le profil ouvert ; sans lui le droit était refusé à tous, la cloche ne partait jamais
  // 17.11 : sous fuhrpark:bedarf_glocke_nur_voll, seul qui voit tout sonne
  const gelesen = useQuellenGelesen({ weeks: data && data.weeks, mitarbeiter }), geladen = !!(fp && fp.geladen) && !(fp && fp.lesefehler) && gelesen.plan && gelesen.stamm;   // audit C2 (30.11) : une lecture TOMBÉE (repli servi comme succès) ne calcule aucun soll — rien n'est retiré
  const fahrzeuge = fp && fp.fahrzeuge, zuordnungen = fp && fp.zuordnungen, fuehrerscheine = fp && fp.fuehrerscheine;
  // BA-05 F-03 : les semaines du besoin suivent le JOUR (minuit de Berlin), pas seulement les données.
  const tag = useBerlinTag();
  const bedarf = useMemo(() => (an && geladen && data ? fahrzeugBedarf({ data, montage: bedarfWochen(new Date(`${tag}T12:00:00`)), mitarbeiter: mitarbeiter || [],
    fahrzeuge: fahrzeuge || [], zuordnungen: zuordnungen || [], fuehrerscheine: fuehrerscheine || {}, vorschlagMax: 0 }) : null),
  [an, geladen, data, mitarbeiter, fahrzeuge, zuordnungen, fuehrerscheine, tag]);

  useEffect(() => {
    if (!bedarf) return;
    const plan = bedarfGlocken(bedarf, berlinDatum, tag);
    tor.lauf(sollSignatur(plan.soll, plan.lot.map((x) => x.text)), async () => {
      const { lot, soll } = plan.soll.length ? buendeln(plan, await notificationsRepository.meldungenVomTyp([BEDARF_GLOCKE_TYP]),   // G14b : une cloche avec le nombre, puis une par cas neuf
        { praefix: "fz-bedarf:", titel: (n) => `${n}-mal Fahrzeug benötigt`, name: (m) => m.text.split(" braucht ein Fahrzeug")[0] }) : plan;
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      await notificationsRepository.raeumeAuf({ praefix: "fz-bedarf:", typen: [BEDARF_GLOCKE_TYP], sollIds: soll });
    }).catch((e) => console.warn("[fuhrpark] bedarf notification", e));
  }, [bedarf, tor, tag]);
}
