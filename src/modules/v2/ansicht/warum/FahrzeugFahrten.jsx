// ============================================================
//  V2-MZ · LOT C · C (18.12, E1-176) — « Welche Fahrten hängen an diesem Fahrzeug? » dans l'écran Krise (copie du ch. 09).
//  Clé concept:v2_warum_1218 : AUS → null (l'écran Krise est identique à l'octet). Monté par V2Krise.jsx sur la ligne
//  existante « Fahrzeuge » (complétée, aucune ligne ajoutée). Un bouton par véhicule (aria-pressed), la liste des Fahrten
//  qui en dépendent (graph.js wasHaengtAb via ./fahrten.js), annoncée (aria-live). Rien n'est écrit, rien n'est réservé.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { warumAn } from "./schalter.js";
import { fahrtenVon, fahrzeugeImPlan } from "./fahrten.js";

export default function FahrzeugFahrten({ planId = "P1", darf = true, start = null }) {
  const an = warumAn();
  const [wahl, setWahl] = useState(start);
  const fahrzeuge = useMemo(() => (an ? fahrzeugeImPlan(planId) : []), [an, planId]);
  const r = useMemo(() => (an && wahl ? fahrtenVon(wahl, { planId, darf }) : null), [an, wahl, planId, darf]);
  if (!an) return null;
  return (
    <div className="v2e-block" data-fahrzeug-fahrten="">
      <b>{tt("Welche Fahrten hängen an diesem Fahrzeug?")}</b>
      <div className="v2e-wahl" role="group" aria-label={tt("Fahrzeug wählen")}>
        {fahrzeuge.map((f) => <button key={f.id} type="button" aria-pressed={wahl === f.id} data-geste="v2-fz-fahrten" data-fahrzeug={f.id} title={tt(f.text)} onClick={() => setWahl(wahl === f.id ? null : f.id)}>{f.id}</button>)}
      </div>
      <div aria-live="polite">
        {r ? (
          <>
            <p className="v2e-leise">{tt("Fahrzeug")} {r.fahrzeug} · {tt(r.text)}</p>
            {r.fahrten.length ? (
              <ul>{r.fahrten.map((f) => (
                <li key={f.knoten} data-fahrt={f.engagementId} data-pfad={f.pfad.join(" ")}>
                  {tt(f.fahrt)} · {tt("Baustelle")} {f.engagementId} · {tt(f.zeit)} · {tt(f.wie)}
                  {f.mitfahrer.length ? <> · {tt("Mitfahrer")}: {f.mitfahrer.join(" · ")}</> : null}
                </li>
              ))}</ul>
            ) : <p className="v2e-leise">{tt("Keine Fahrt hängt in diesem Plan an diesem Fahrzeug.")}</p>}
          </>
        ) : <p className="v2e-leise">{tt("Tippe ein Fahrzeug an: alle Fahrten, die von ihm abhängen, mit Mitfahrern.")}</p>}
      </div>
    </div>
  );
}
