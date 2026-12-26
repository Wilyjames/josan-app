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
import { lvAlarme, LV_ALARM_PRAEFIX, LV_ALARM_TYP } from "../lvLose.js"; import { trackerAn } from "../trackerEinstellungen.js"; import { lvAlarmeTracker } from "../alarmZentrale.js"; import { berlinTag } from "../../../lib/dates.js"; import { useSinnMelden } from "../../zwillingZustand/assistenten.js"; import { lvWaechterAusCockpit, LV_SINN_NAME } from "../lvWaechterSinn1214.js";   // T51 W6 + W4 ; AUTO-GELD 14.12 concept #133 (concept:lv_waechter_1214, AUS : rien n'est bâti)
import { gesendetBereinigen } from "../lvGesendet.js"; import { verbrauchLauf } from "../lvVerbrauchLauf1213.js"; import { N3_SCHALTER, n3An } from "../../../lib/business1213.js";   // Z1 N3 (13.12) : HAUT 2 (business:lv_verbrauch_alarm_1213) et HAUT 3 (business:lv_alarm_server_1213), AUS = hier

export default function LvWaechter({ drole = null }) {
  const rolle = drole || ((verlaufAkteur() || {}).drole) || null;
  const aktiv = !!rolle && rechteDienst.darf("projekte", rolle);
  const q = useQuery({ queryKey: LV_COCKPIT_QK, queryFn: lvCockpitLesen, enabled: aktiv });
  const gesendet = useRef(new Set());
  const [tor] = useState(() => waechterTor()); useSinnMelden(LV_SINN_NAME, lvWaechterAusCockpit, aktiv && q.isSuccess && q.data ? q.data : null);   /* AUTO-GELD 14.12 concept #133 : le sens LV-Wächter (clé concept:lv_waechter_1214 + alle_sinne + ein_zustand ; AUS : rien n'est bâti, aucun appel) */
  const gesendetV = useRef(new Set()); const [torV] = useState(() => waechterTor());   // 25.12.2026 : sa propre porte ; sans elle, deux relectures rapprochées (la ville ouverte) envoyaient « LV fast verbraucht » deux fois. Z1 N3 : la famille lv-verbrauch:* (préfixe propre)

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
    if (n3An(N3_SCHALTER.lvVerbrauch)) verbrauchLauf(q.data, gesendetV.current, { tor: torV }).catch((e) => { if (!istVerweigerung(e)) console.warn("[projekte] LV-Verbrauch", e); });   // Z1 N3 HAUT 2/3
  }, [aktiv, q.isSuccess, q.data, tor, torV]);

  return null;
}

