// ============================================================
//  lv-lose L4 (09.11.2026, Proprietaire) — LA CLOCHE DU SUIVI LV.
//  « Quand le budget ou une position arrive à 25 % de son total, le système
//  doit faire une alarme. » Ce Wächter calcule, sur les VRAIES sources
//  (state:projekte, state:rechnreg, state:rechnungzuordnung), les alarmes de
//  lvLose.js#lvAlarme et les pose dans la cloche du Projektmanager et de la
//  GF ; une alarme qui n'a plus lieu d'être (Nachtrag genehmigt, Menge-NT
//  saisie) est rangée. La forme est celle de la maison (KraftstoffWaechter) :
//  un lot par sendeAlle, raeumeAuf sur le préfixe, waechterTor contre la
//  rafale.
//  Il ne tourne QUE chez un profil qui écrit `projekte` et SEULEMENT quand
//  les trois sources ont été lues (jamais sur une source vide : sinon
//  raeumeAuf rangerait des alarmes encore vraies).
//  Monté par KoordinationWaechter, déjà présent dans la coque.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur, istVerweigerung } from "../../notifications/waechterTor.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { lvCockpitLesen, LV_COCKPIT_QK } from "../lvCockpit.js";
import { lvAlarme, LV_ALARM_PRAEFIX, LV_ALARM_TYP } from "../lvLose.js"; import { trackerAn } from "../trackerEinstellungen.js"; import { lvAlarmeTracker } from "../alarmZentrale.js"; import { berlinTag } from "../../../lib/dates.js";   // T51 W6 + W4
import { gesendetBereinigen } from "../lvGesendet.js";

export default function LvWaechter({ drole = null }) {
  const rolle = drole || ((verlaufAkteur() || {}).drole) || null;
  const aktiv = !!rolle && rechteDienst.darf("projekte", rolle);
  const q = useQuery({ queryKey: LV_COCKPIT_QK, queryFn: lvCockpitLesen, enabled: aktiv });
  const gesendet = useRef(new Set());
  const [tor] = useState(() => waechterTor());

  useEffect(() => {
    if (!aktiv || !q.isSuccess || !q.data) return;
    const an = trackerAn(), { meldungen, soll } = (an ? lvAlarmeTracker : lvAlarme)(q.data.projekte, { reg: q.data.reg, zuordnung: q.data.zuordnung, nachtraege: q.data.nachtraege, trackerAn: an, heute: berlinTag(new Date()) });   // audit 10.11 (ln M2) ; T51 W6 : AN → seuil et libellé des Parameter ; T51 W4 : AN → les cloches du Tracker (alarmZentrale.js)
    const lot = meldungen.filter((m) => !gesendet.current.has(m.id));
    tor.lauf(sollSignatur(meldungen.map((m) => m.id), soll), async () => {
      if (lot.length) {
        await notificationsRepository.sendeAlle(lot);
        for (const m of lot) gesendet.current.add(m.id);
      }
      await notificationsRepository.raeumeAuf({ praefix: LV_ALARM_PRAEFIX, typen: [LV_ALARM_TYP], sollIds: soll }); gesendetBereinigen(gesendet.current, soll);   // m1/ba-04 (revue H2)
    }).catch((e) => { if (!istVerweigerung(e)) console.warn("[projekte] LV-Alarm", e); });
  }, [aktiv, q.isSuccess, q.data, tor]);

  return null;
}
