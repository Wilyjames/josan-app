// ============================================================
//  T01 · la case « Arbeitsunfall » de la Krankmeldung (MaC2Antrag, schalter ma:arbeitsunfall).
//  La case lie la Krankmeldung à SA déclaration (arbeitsunfall_krank_verknuepfen) ; rien
//  n'est écrit sur la Krankmeldung elle-même (state:antraege) : le lien vit dans le
//  Verbandbuch, que les autres profils ne lisent pas.
// ============================================================
import { tt } from "../../../i18n.js";
import { wannText } from "../logic.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   /* Wortlaut 459 : pas de liste native */

export const KRANK_UNFALL_WAEHLEN = "Bitte die Unfallmeldung wählen — oder zuerst den Unfall melden (Problem melden › Arbeitsunfall).";

export default function KrankUnfallFeld({ wert: w, onWert: on, liste }) {
  const wert = w && typeof w === "object" ? w : { an: false, id: "" };   // garde : rendu sans props (audit-schirm-rendu)
  const onWert = typeof on === "function" ? on : () => {};
  const l = Array.isArray(liste) ? liste : [];
  return (
    <div className="mx-fld" data-anker="krank.arbeitsunfall">
      <label className="chk">
        <input id="wf-unfall" type="checkbox" checked={!!wert.an}
          onChange={(e) => onWert({ an: e.target.checked, id: e.target.checked ? (wert.id || (l[0] && l[0].id) || "") : "" })} />
        <span>{tt("Arbeitsunfall")}</span>
      </label>
      {wert.an && (liste === null
        ? <small>{tt("Unfallmeldungen werden geladen …")}</small>
        : l.length
          ? <JosanWahl id="wf-unfall-id" value={wert.id} aria-label={tt("Welche Unfallmeldung?")} onChange={(e) => onWert({ an: true, id: e.target.value })}>
              {l.map((u) => <option key={u.id} value={u.id}>{wannText(u.unfall_am) + " · " + (u.baustelle || "")}</option>)}
            </JosanWahl>
          : <small className="mx-sd-warn sm">{tt(KRANK_UNFALL_WAEHLEN)}</small>)}
    </div>
  );
}
