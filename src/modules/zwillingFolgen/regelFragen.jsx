// 25.12.2026 (A6) — EINE LOHN-REGEL ÄNDERN : erst sehen, welche Löhne sich ändern, dann übernehmen. Schlüssel aus (zwilling:folgen_vor_geste_1224) : `regelFragen` sagt sofort ja, alles wie gestern.
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { ABGELEHNT } from "../lohn/stammdatenRueckleser.js";
import { folgenVorGesteAn } from "./schalter.js";
import { FolgenLohnTor } from "./FolgenTor.jsx";

/** Was an den Stammdaten anders ist ; ein Feld, das wegfällt, steht als null da. */
export const regelUnterschied = (alt = {}, neu = {}) => Object.fromEntries([...new Set([...Object.keys(alt || {}), ...Object.keys(neu || {})])].filter((k) => JSON.stringify((alt || {})[k]) !== JSON.stringify((neu || {})[k])).map((k) => [k, (neu || {})[k] === undefined ? null : neu[k]]));
export async function regelFragen({ titel, daten, drole }) {
  if (!folgenVorGesteAn()) return true;
  return !!(await frage({ titel, details: <FolgenLohnTor geste="satz" drole={drole} daten={daten} />, okLabel: tt("Übernehmen"), gefahr: false }));
}
/** `setStammdaten` mit der Rückfrage davor. Was inzwischen jemand anderes geändert hat, bleibt : nur der Unterschied geht in den neuesten Stand (`jetzt`). */
export const mitRegelFrage = ({ sd, jetzt, setStammdaten, titel, drole }) => (!folgenVorGesteAn() ? setStammdaten : async (neu) => {
  const u = regelUnterschied(sd, neu); if (!Object.keys(u).length) return setStammdaten(neu); if (!(await regelFragen({ titel, drole, daten: { regel: u } }))) return ABGELEHNT;
  const stand = { ...(jetzt() || sd) }; for (const [k, v] of Object.entries(u)) { if (v === null) delete stand[k]; else stand[k] = v; } return setStammdaten(stand);
});
/** Ein Entwurf in einer Regel-Tabelle : was er mit dem Lohn macht, darunter « Speichern » und « Verwerfen ». */
export function RegelEntwurf({ regel, drole, onSpeichern, onVerwerfen, laeuft = false }) {
  return <div className="stk" data-anker="lohn.regel-entwurf" style={{ margin: "12px 0" }}>
    <FolgenLohnTor geste="satz" drole={drole} daten={{ regel }} />
    <div className="kf-lt-akt no-print" style={{ gap: 8 }}><button type="button" className="btn-prim sm" data-anker="lohn.regel-speichern" disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={onSpeichern}>{tt("Regel speichern")}</button><button type="button" className="btn-ghost sm" onClick={onVerwerfen}>{tt("Verwerfen")}</button></div>
  </div>;
}
