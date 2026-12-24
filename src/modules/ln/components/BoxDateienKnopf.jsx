// A2-TERRAIN (23.12), lot 27 — « Dateien ansehen » : ouvre le prochain fichier pas encore lu de la carte ; après le dernier, « Akzeptieren » est ouvert.
import { tt } from "../../../i18n.js";
import LnIkon from "./LnIkon.jsx"; import { bleibtAbgelehntText } from "../abgelehnteTage.js";

export default function BoxDateienKnopf({ stand, id }) {
  if (stand && stand.zu) return <span className="fns" data-anker="lnb-box-alle-abgelehnt">{stand.zu.alle ? tt("Alle abgelehnt, neuer Leistungsnachweis fehlt") : `${stand.zu.abgelehnt} ${tt("abgelehnt, neuer Leistungsnachweis fehlt")}`}</span>;
  const bleibt = stand && stand.bleibt ? <span className="fns" data-anker="lnb-box-bleibt-abgelehnt">{bleibtAbgelehntText(stand.bleibt)}</span> : null;   // 24.12.2026 : « Akzeptieren » laisse ces jours refusés
  if (!stand || !stand.offen.length) return bleibt;
  const n = stand.alle, gelesen = n - stand.offen.length;
  return (
    <>
      <button type="button" className="btn-mini" data-anker="lnb-box-dateien" data-id={id} onClick={stand.weiter}>
        <LnIkon name="anhang" />{n === 1 ? tt("Datei ansehen") : `${tt("Dateien ansehen")} (${gelesen} ${tt("von")} ${n} ${tt("gelesen")})`}</button>
      <span className="fns" data-anker="lnb-box-dateien-grund">{stand.kaputt
        ? tt("Datei lässt sich nicht öffnen: noch einmal versuchen, ablehnen oder neu anfordern. Annehmen geht erst, wenn sie gelesen ist.")
        : tt("Akzeptieren geht, sobald jede Datei geöffnet war.")}</span>
      {bleibt}
    </>
  );
}
