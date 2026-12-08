// ============================================================
//  M3 · 08.12.2026 — LES DEUX PORTES DU JUMEAU ÉTENDU (zwilling:ma_erweitert_1208), statiques et minuscules.
//  La vue elle-même (ZwillingMaAnsicht.jsx : lectures, chaîne, rendu) est chargée À LA DEMANDE, au premier clic —
//  un seul chunk pour les deux portes. Clé AUS : les deux portes rendent null (rien chargé, rien lu).
// ============================================================
import { lazy, Suspense, useState } from "react";
import { tt } from "../../i18n.js";
import { maErweitertAn } from "./schalter.js";

const Ansicht = lazy(() => import("./ZwillingMaAnsicht.jsx").then((m) => ({ default: m.MeinStand })));
const Fiche = lazy(() => import("./ZwillingMaAnsicht.jsx").then((m) => ({ default: m.ZwillingMaFiche })));
const Laedt = () => <p role="status" style={{ margin: "8px 0" }}>{tt("Wird geladen …")}</p>;

/** Une ligne du menu de l'avatar (mx-row, comme « Deine Lage »). Jamais en vue empruntée. */
export function MeinStandZeile({ nurLesen = false, onOeffnen, Ic = null }) {
  if (!maErweitertAn() || nurLesen) return null;
  return (
    <div className="mx-rows" data-anker="ma-kopf-mein-stand-zeile"><button type="button" className="mx-row" data-anker="ma-kopf-mein-stand" onClick={onOeffnen}>
      <span className="mx-ri" aria-hidden="true">{Ic ? <Ic n="inbox" /> : null}</span>
      <span className="mx-tx"><b>{tt("Mein Stand")}</b><small>{tt("Was läuft, wer dran ist")}</small></span>
      {Ic ? <Ic n="chev" /> : null}
    </button></div>
  );
}

/** Le contenu de la feuille « Mein Stand ». */
export function MeinStandInhalt(props) {
  if (!maErweitertAn()) return null;
  return <Suspense fallback={<Laedt />}><Ansicht {...props} /></Suspense>;
}

/** Le bouton « Zwilling » d'une ligne de la liste du personnel (tiroir 🔗), et la fiche qu'il ouvre. */
export function ZwillingKnopf({ maId, welt, profil }) {
  const [offen, setOffen] = useState(false);
  if (!maErweitertAn() || !maId) return null;
  return (
    <div data-anker="zwilling-ma.knopf">
      <button type="button" className="btn" aria-expanded={offen} onClick={() => setOffen((x) => !x)}>
        {offen ? tt("Zwilling schließen") : tt("Zwilling öffnen")}
      </button>
      {offen ? <div style={{ marginTop: 8 }}><Suspense fallback={<Laedt />}><Fiche maId={maId} welt={welt} profil={profil} /></Suspense></div> : null}
    </div>
  );
}
