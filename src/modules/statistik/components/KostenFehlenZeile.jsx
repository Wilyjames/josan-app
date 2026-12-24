// A4, 24.12.2026 — die eine Zeile « In diesen Kosten fehlt: … » (FehltInKosten.jsx, Z2) und, was darunter aufgeht : « 16 Artikel ohne Preis », je Eintrag ein Tipp
// dorthin, wo der Betrag steht. Dieselbe Rechnung wie Wily (« Welche Kosten fehlen? »). Schalter statistik:kosten_fehlen_1224 ; aus : genau die Zeile von FehltInKosten.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js"; import FehltInKosten from "./FehltInKosten.jsx"; import { ansichtenVon } from "../../../lib/roles.js";
import { artikelZielSetzen } from "../../material/artikelZiel1224.js"; import { kostenFehlenAn, eineZeile, eintragView } from "../kostenFehlen1224.js"; import { kostenFehlenLesen } from "../kostenFehlenLesen1224.js";

const ZEIGT = 8, darfSehen = (drole, view) => { try { return (ansichtenVon(drole) || []).includes(view); } catch { return false; } };
const wort = (e) => [e.name, e.art === "preis" && e.raus > 0 ? `${String(e.raus).replace(".", ",")} ${e.einheit} ${tt("schon ausgegeben")}` : "", e.nummer, e.tag].filter(Boolean).join(", ");

export function KostenFehlenAnsicht({ fehlt, module, drole = null, goto = null, offenAmAnfang = null }) {
  const [offen, setOffen] = useState(offenAmAnfang), [alle, setAlle] = useState(false), [key, nr] = String(offen || "").split(":");
  const modul = (module || []).find((m) => m.key === key) || null, arten = modul ? [...new Set(modul.eintraege.map((e) => e.art))] : [], liste = modul ? modul.eintraege.filter((e) => e.art === arten[Number(nr)]) : [];
  const hin = (e) => { if (e.art === "preis") artikelZielSetzen(e.id); goto(eintragView(e, modul.view)); }, kann = (e) => typeof goto === "function" && darfSehen(drole, eintragView(e, modul.view));
  return <>
    <FehltInKosten fehlt={{ ...fehlt, liste: eineZeile(fehlt && fehlt.liste, module) }} drole={drole} goto={goto} auf={{ offen, um: (k) => { setOffen(offen === k ? null : k); setAlle(false); } }} />
    {liste.length ? <ul className="kfz-fehlt">
      {liste.slice(0, alle ? liste.length : ZEIGT).map((e) => <li key={e.id}>{kann(e) ? <button type="button" data-anker="statistik.kosten-fehlen-eintrag" onClick={() => hin(e)}>{wort(e)}</button> : <span>{wort(e)}</span>}</li>)}
      {!alle && liste.length > ZEIGT ? <li><button type="button" className="muted" onClick={() => setAlle(true)}>{tt("Alle zeigen")} (+{liste.length - ZEIGT})</button></li> : null}
    </ul> : null}
  </>;
}

export default function KostenFehlenZeile({ fehlt, drole = null, goto = null }) {
  const an = kostenFehlenAn(), [module, setModule] = useState(null);
  useEffect(() => { let da = true; if (an) kostenFehlenLesen({ drole }).then((l) => da && setModule(l), () => {}); return () => { da = false; }; }, [an, drole]);
  return an && module ? <KostenFehlenAnsicht fehlt={fehlt} module={module} drole={drole} goto={goto} /> : <FehltInKosten fehlt={fehlt} drole={drole} goto={goto} />;
}
