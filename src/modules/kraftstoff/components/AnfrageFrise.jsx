// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — la frise d'une Anfrage Tank (maquette v22).
//  Lue de son statut seul (anfrageFrise, tankHeld.js) ; aucune écriture.
// ============================================================
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { anfrageFrise } from "../tankHeld.js";
import { stilEinsetzen } from "../../maHeute/stil.js";

export default function AnfrageFrise({ status }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const f = anfrageFrise(status);
  return (
    <ol className={"mc-frise" + (f.abgelehnt ? " nein" : "")} data-anker="kraftstoff.frise" data-status={status || ""} aria-label={tt("Stand der Anfrage")}>
      {f.schritte.map((s, i) => (
        <li key={s} className={i <= f.aktiv ? "on" : ""} aria-current={i === f.aktiv ? "step" : undefined}><i aria-hidden="true" />{tt(s)}</li>))}
    </ol>
  );
}
