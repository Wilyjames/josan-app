// ============================================================
//  VIER APPS · TEAM (MA-1, 26.12.2026 ; clé zwilling:vier_apps_1226, éteinte : rien ne change). Ce qui est pur : weiterTeam.js.
//    <TeamAnkunft faden={cur} />                 mit welcher Sache man in Team ankommt, « Zurück zu … », und « In die Nachricht »
//    <WeiterNachricht m={m} data={…} />          unter einer Nachricht : die Sache, von der sie spricht, in Smart, Wily und Zwilling
// ============================================================
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
import Ankunft from "../../../components/vierApps/Ankunft.jsx";
import Weiter from "../../../components/vierApps/Weiter.jsx";
import { reiseNachtragen } from "../../../lib/vierApps/reise.js";
import { sacheWort } from "../../../lib/vierApps/sache.js";
import { vierAppsAn } from "../../../lib/vierApps/schalter.js";
import { sachenVon, stelleZeile } from "./weiterTeam.js";
import { useRahmenMass, useReise } from "./weiterTeamHaken.js";
import "./weiterTeam.css";

export function TeamAnkunft({ faden = "", schreibt = false }) {
  const r = useReise(), ref = useRef(null); useRahmenMass(ref, !!r); if (!r) return null;
  return <div ref={ref} className="km-ankunft no-print" data-eintrag={stelleZeile(faden)}><Ankunft app="team">{() => (schreibt && !r.faden && !r.wahl && !r.statt ? <div className="va-wahl"><button type="button" className="va-knopf" data-geste="weiter-in-nachricht" onClick={() => reiseNachtragen(r.nr, { faden, gelegt: false, satz: "", statt: null, wahl: null })}>{tt("In die Nachricht")}</button></div> : null)}</Ankunft></div>;
}

export function WeiterNachricht({ m, data = null, vorher = null }) {
  const ref = useRef(null); useEffect(() => { if (vorher || !ref.current) return undefined; const u = setTimeout(() => { if (ref.current) ref.current.scrollIntoView({ block: "nearest" }); }, 200); return () => clearTimeout(u); }, [vorher]);   // unter der letzten Nachricht : ganz sichtbar ; das Menü (vorher) setzt sich selbst
  if (!vierAppsAn()) return null; const l = sachenVon(m, { data });
  return l.map((s, i) => <div ref={i === l.length - 1 ? ref : undefined} key={`${s.art} ${s.id} ${s.name}`} className="km-weiter"><b>{sacheWort(s)}</b><Weiter von="team" sache={s} vorher={vorher} /></div>);
}
/** Die Person oder die Baustelle, deren Chat offen ist. */
export function WeiterChat({ sache, faden }) { const r = useReise(); return vierAppsAn() && sache && sache.name && !(r && r.sache.name === sache.name) ? <div className="km-weiter-chat" data-eintrag={stelleZeile(faden)}><Weiter von="team" sache={sache} /></div> : null; }
