// VIER APPS · ANGEKOMMEN IN SMART (SMART-3, 26.12.2026 ; clé zwilling:vier_apps_1226) — die Sache aus Team, Wily oder der Stadt, und was zu ihr gehört (« Verbunden »).
//  Ein Kunde : seine Baustellen aus dem Plan, die des Tages zuerst ; eine davon gewählt, zeigt sie sich. Gelesen wird nur, was die Coque schon hat.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import Ankunft from "../../../components/vierApps/Ankunft.jsx";
import { verbundenObjekt } from "../../../lib/vierApps/sache.js";
import { kundeOrte } from "../../../lib/vierApps/kunde.js";
import { montagVon } from "../../../lib/vierApps/oeffnen.js";
import { verbundenHost } from "../verbundenHost.js";
import VerbundenEins from "./VerbundenEins.jsx";

const ORTE = 6;
function Kunde({ s, weeks }) {
  const orte = kundeOrte(s, weeks), [ort, setOrt] = useState(() => (orte.length === 1 ? orte[0] : "")), [alle, setAlle] = useState(false), sicht = alle ? orte : orte.slice(0, ORTE);
  if (!orte.length) return <p className="va-satz" role="status">{tt("Zu diesem Kunden steht keine Baustelle im Plan.")}</p>;
  return (<>
    {orte.length > 1 ? <div className="va-wahl" role="group" aria-label={tt("Baustellen")}><span className="va-wort">{tt("Baustellen")}</span>{sicht.map((o) => <button key={o} type="button" className="va-knopf" aria-pressed={o === ort} onClick={() => setOrt(o)}>{o}</button>)}{orte.length > sicht.length ? <button type="button" className="va-knopf" onClick={() => setAlle(true)}>{`${tt("Alle")} ${orte.length}`}</button> : null}</div> : null}
    {ort ? <VerbundenEins key={ort} objekt={{ art: "baustelle", name: ort }} /> : null}
  </>);
}
function Sache({ s }) {
  const h = verbundenHost(), weeks = (h && h.weeks) || []; if (s.art === "kunde") return <Kunde s={s} weeks={weeks} />;
  const o = verbundenObjekt(s, (m) => weeks.find((w) => montagVon(w) === m) || null); return o ? <VerbundenEins objekt={o} /> : null;
}
export default function LageAnkunft() { return <Ankunft app="smart">{(s) => <Sache key={`${s.art} ${s.id} ${s.name}`} s={s} />}</Ankunft>; }
