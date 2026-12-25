// ============================================================
//  ZULETZT GELÖST (ZWILLING-SMART-3, 25.12.2026 ; Dossier 1225, Versuch 10 ; Schlüssel zwilling:dossier_1225). Unter der Liste : was mit einem Knopf gelöst und danach nachgelesen wurde, mit der Uhrzeit, auch am Tag danach.
//  Nichts gelöst, oder der Schlüssel ist aus : nichts. Was wieder offen ist, steht oben in der Liste, nicht hier. Ort und Tag kommen aus dem Plan ; gemerkt ist nur die Kennung (lib/zwilling/loesen/geprueft.js).
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { tt } from "../../i18n.js";
import { geprueftAbonnieren, geprueftListe, wiederPruefen } from "../../lib/zwilling/loesen/geprueft-speicher.js";
import { teile } from "../../lib/zwilling/loesen/geprueft.js";
import { erledigtAbonnieren, wiederOffen } from "./erledigt.js";
import { zeilenVon } from "./geloest.js";
import { memJetzt } from "./speicher.js";
import "./loesungen.css";

const lesen = () => JSON.stringify(geprueftListe() || []), offen = () => Object.keys(wiederOffen()).sort().join("\n");
export default function Geloest() {
  const roh = useSyncExternalStore(geprueftAbonnieren, lesen, lesen), weg = useSyncExternalStore(erledigtAbonnieren, offen, offen), [alle, setAlle] = useState(false);
  const l = roh === "[]" ? [] : zeilenVon(JSON.parse(roh), new Set(weg.split("\n")), memJetzt().weeks), sicht = alle ? l : l.slice(0, 3), ids = sicht.map((x) => x.id).join("\n");
  // was hier « geprüft » heißt, wird nachgelesen : die Liste oben führt nicht jede Schicht, die wieder offen ist (JUMEAU-3)
  useEffect(() => { const s = ids ? ids.split("\n").map(teile).filter((x) => !x.ding.startsWith("#")).map(({ ursache, ding }) => ({ ursache, ding: { id: ding } })) : []; if (s.length) wiederPruefen(s); }, [ids]);
  if (!l.length) return null;
  return (
    <section className="loes-geloest" data-anker="zn.geloest" aria-label={tt("Zuletzt gelöst")}>
      <h3>{tt("Zuletzt gelöst")}</h3>
      <ul>{sicht.map((x) => <li key={x.id}><b>{x.was}</b><span>{`Gelöst ${x.wann} · geprüft`}</span></li>)}</ul>
      {l.length > 3 ? <button type="button" className="zn-knopf" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${l.length})`}</button> : null}
    </section>
  );
}
