// Z2, 25.12.2026 — eine ruhige Zeile über den Kosten : « 8 Personen ohne Stundensatz: Kosten zu niedrig » (../ohneSatz1225.js). Wer Löhne pflegt, öffnet darunter die Personen und trägt den Satz ein ; alle anderen geben es mit einem Druck an den Lohn.
import { useMemo, useState } from "react"; import { tt } from "../../../i18n.js"; import Loesungen from "../../../components/loesen/Loesungen.jsx";
import { Loch } from "./ZahlLoch.jsx"; import { ohneSatzLoch } from "../zahlLoch1225.js"; import { ohneSatzSatz } from "../ohneSatz1225.js"; import { knoepfeFuer } from "../../../lib/zwilling/loesen/register.js"; import { werJetzt } from "../../../lib/zwilling/loesen/ausfuehren.js"; import { dreiQuellenNeuLesen } from "../hooks.js"; import "./wirtschaftLageStil.js";

export default function OhneSatz({ n = 0, dinge = null }) {
  const [auf, setAuf] = useState(false), [fest, setFest] = useState(null), pflegt = useMemo(() => !!(dinge && knoepfeFuer("lohn", dinge, werJetzt()).knoepfe.some((k) => k.id === "lohn-satz-person")), [dinge]), stand = fest || (n > 0 ? { n, dinge } : null); if (!stand) return null;   // `fest` : nach dem Druck bleibt « Rückgängig » stehen
  const getan = (r) => { if (r.getan.length) { setFest(stand); dreiQuellenNeuLesen(); } }, loch = ohneSatzLoch(stand.n, stand.dinge), namen = !!(stand.dinge && stand.dinge.length);
  return (
    <section className="ohne-satz" data-anker="statistik.ohne-satz" data-auf={auf ? "ja" : undefined}>
      <div className="ohne-satz-kopf"><p>{n > 0 ? ohneSatzSatz(n, tt) : tt("Alle haben jetzt einen Stundensatz")}</p>
        {namen ? <button type="button" className="btn sm" aria-expanded={auf} onClick={() => setAuf(!auf)}>{tt(auf ? "Schließen" : !pflegt ? "Personen zeigen" : stand.n === 1 ? "Stundensatz eintragen" : "Stundensätze eintragen")}</button> : <Loesungen klein ganz kleid="btn sm" ursache={loch.ursache} dinge={loch.dinge} onErledigt={getan} />}</div>
      {namen && auf ? <Loch loch={loch} ohneKopf onErledigt={getan} /> : null}
    </section>
  );
}
