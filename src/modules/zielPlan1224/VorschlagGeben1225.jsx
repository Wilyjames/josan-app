// ZWILLING-SMART-4 · 25.12.2026 — sous le plan choisi, pour qui ne planifie pas : « Der Einsatzleitung vorschlagen » au lieu de « übernehmen ». Le plan reste tel quel (vorschlag1225.js).
import { useState } from "react";
import { tt } from "../../i18n.js";
import { ENTSCHEIDET } from "../../lib/zwilling/planungNur1225.js";
import { vorschlagAus, vorschlagDa } from "./vorschlag1225.js";

export function VorschlagGeben({ plan, auftrag, ziel, tueren }) {
  const [laeuft, setLaeuft] = useState(false), [fehler, setFehler] = useState(""), [, neu] = useState(0);
  const v = auftrag.ok ? vorschlagAus(auftrag, { anzahl: ziel.personenJeSchicht, kw: ziel.woche.kw }) : null, da = v && vorschlagDa(tueren, v);
  const los = (was) => async () => { if (laeuft) return; setLaeuft(true); setFehler(""); const x = await tueren[was](v); setLaeuft(false); if (!x.ok) setFehler(x.text); neu((n) => n + 1); };
  return (
    <>
      <p className="v2e-leise" data-entscheidet="">{tt(v ? ENTSCHEIDET : auftrag.halt)}</p>
      {da ? <p role="status" data-vorgeschlagen="">{tt(da.text)}</p> : null}
      {fehler ? <p className="zp-fehler" role="alert" data-fehler="">{tt(fehler)}</p> : null}
      {!v ? null : da ? <button type="button" className="v2e-knopf" data-vorschlag-zurueck="" disabled={laeuft} onClick={los("zurueck")}>{tt("Rückgängig")}</button>
        : <button type="button" className="v2e-knopf" data-haupt="" data-plan-vorschlagen={plan.buchstabe} disabled={laeuft} onClick={los("geben")}>{`${tt("Plan")} ${plan.buchstabe} ${tt("vorschlagen")}`}</button>}
    </>
  );
}
