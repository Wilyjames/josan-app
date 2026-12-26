// ============================================================
//  Z1 · LOT N3 (13.12.2026) — le passage navigateur de la famille « lv-verbrauch: » (appelé par LvWaechter).
// ============================================================
import { notificationsRepository } from "../notifications/repository.js";
import { waechterUhrLesen } from "../notifications/waechterUhr.js";
import { lvVerbrauchAlarme, LV_VERBRAUCH_PRAEFIX } from "./lvVerbrauch1213.js";
import { LV_ALARM_TYP } from "./lvLose.js";
import { gesendetBereinigen } from "./lvGesendet.js";
import { N3_SCHALTER, n3An } from "../../lib/business1213.js";
import { sollSignatur } from "../notifications/waechterTor.js";
/** Z1 N3 (13.12) — la famille « lv-verbrauch: » (consommation geleistet + LN + RE offen). Sous business:lv_alarm_server_1213
 *  ET l'horloge des gardiens en marche, le job serveur la mène seul : le navigateur n'émet ni ne retire rien.
 *  25.12.2026 : `tor` (waechterTor) = un seul passage à la fois ; ce qui est déjà parti se juge DANS le passage, jamais avant. */
export async function verbrauchLauf(d, gesendet = new Set(), { serverStand = null, tor = null } = {}) {
  if (n3An(N3_SCHALTER.lvServer)) {
    const stand = serverStand || await waechterUhrLesen();
    if (stand && stand.aktiv === true) return { lauf: "server" };
  }
  const { meldungen, soll } = lvVerbrauchAlarme(d.projekte, { nachtraege: d.nachtraege });
  let zahl = 0;
  const passage = async () => {
    const lot = meldungen.filter((m) => !gesendet.has(m.id));
    if (lot.length) { await notificationsRepository.sendeAlle(lot); for (const m of lot) gesendet.add(m.id); }
    await notificationsRepository.raeumeAuf({ praefix: LV_VERBRAUCH_PRAEFIX, typen: [LV_ALARM_TYP], sollIds: soll }); gesendetBereinigen(gesendet, soll);
    zahl = lot.length;
  };
  if (tor) await tor.lauf(sollSignatur(meldungen.map((m) => m.id), soll), passage); else await passage();
  return { lauf: "browser", gesendet: zahl, soll: soll.length };
}
