// Der Eingang des Pakets (scripts/lohn-server-buendel-1224.mjs) : die Werte des Servers hinein, die Summen heraus.
import { werteSetzen, sGet } from "../../../src/lib/storage.js";
import { _readFromFuerBank } from "../../../src/data/backendFlag.js";
import { unpackWeek } from "../../../src/lib/woche.js";
import { lohnkostenMonat, planFenster, istMonat, LOHN_SERVER_QUELLEN, OHNE_SAETZE, OHNE_QUELLE } from "../../../src/modules/statistik/lohnServer1224.js";

export { planFenster, istMonat, LOHN_SERVER_QUELLEN, OHNE_SAETZE, OHNE_QUELLE };
/** Eine gelesene Woche, für die Rechnung entfaltet : der Aufrufer behält die gepackte nicht (26.12.2026, Speicher). */
export const entfalten = unpackWeek;
/** `werte` : { schlüssel: gelesener Wert oder null } ; `wochen` : gepackte Wochen (plan_wochen_lesen), oder `weeks` : schon entfaltete ; `karte` : app_config.read_from. */
export async function rechnen({ monat, werte, wochen, weeks = null, karte, heute }) {
  _readFromFuerBank(karte || {}); werteSetzen(werte);
  try { return await lohnkostenMonat({ monat, weeks: weeks || wochen.map(unpackWeek), lesen: sGet, heute }); } finally { werteSetzen(null); }
}
