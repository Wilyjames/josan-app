// ============================================================
//  25.12.2026 · « FRAG WILY » IN TEAM, BÜRO — ce que la liste des chats en sait (clé team:wily_dispo_1225). Petit : le chat (WilyBuero.jsx) ne se
//  télécharge qu'à l'ouverture. La ligne a la forme de toutes les autres ; elle n'entre dans aucun compteur et n'a pas de menu : ni archive, ni sourdine.
// ============================================================
import { Suspense, useEffect } from "react";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { tt } from "../../../i18n.js";
import { wilyZeile } from "../imTeam.js";
import { pasUebernehmen, schliessen } from "./rueckweg.js";

const WilyBuero = faul(() => import("./WilyBuero.jsx"));

export function WilyZeile({ offen = false, onOeffnen }) {
  const z = wilyZeile();
  return (
    <button type="button" className="row" style={{ "--c": z.farbe }} aria-current={offen ? "true" : "false"} onClick={onOeffnen} data-anker="team.zeile.wily">
      <span className="av km-av-foto" style={{ "--ab": "transparent", backgroundImage: `url(${z.bild})` }} aria-hidden="true" />
      <span className="body"><span className="l"><span className="nm">{z.titel}</span></span><span className="l"><span className="pv">{z.vorschau}</span></span></span>
    </button>
  );
}

export function WilyChat({ onZurueck }) {
  useEffect(() => { const t = setTimeout(() => pasUebernehmen(), 0); return () => clearTimeout(t); }, []);   // après KommTeam, qui pose son pas au même moment
  return <section className="km-wily" data-anker="team.wily" aria-label={tt("Frag Wily")}><Suspense fallback={null}><WilyBuero onZurueck={() => schliessen(onZurueck)} /></Suspense></section>;
}
