// Der Eingang des Pakets (scripts/lohn-server-buendel-1224.mjs) : die Werte des Servers hinein, die Summen heraus.
import { werteSetzen, sGet } from "../../../src/lib/storage.js";
import { _readFromFuerBank } from "../../../src/data/backendFlag.js";
import { unpackWeek } from "../../../src/lib/woche.js";
import { lohnkostenMonat, planFenster, istMonat, LOHN_SERVER_QUELLEN } from "../../../src/modules/statistik/lohnServer1224.js";

export { planFenster, istMonat, LOHN_SERVER_QUELLEN };
/** `werte` : { schlüssel: gelesener Wert oder null } ; `wochen` : gepackte Wochen (plan_wochen_lesen) ; `karte` : app_config.read_from. */
export async function rechnen({ monat, werte, wochen, karte, heute }) {
  _readFromFuerBank(karte || {}); werteSetzen(werte);
  return lohnkostenMonat({ monat, weeks: wochen.map(unpackWeek), lesen: sGet, heute });
}
