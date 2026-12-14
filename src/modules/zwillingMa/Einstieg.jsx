// ============================================================
//  M3 · 08.12.2026 — LES DEUX PORTES DU JUMEAU ÉTENDU (zwilling:ma_erweitert_1208), statiques et minuscules.
//  La vue (ZwillingMaAnsicht.jsx) est importée statiquement (+14 Ko gzip au démarrage) mais n'est MONTÉE qu'au clic ; clé AUS : les deux portes rendent null (rien monté, rien lu).
// ============================================================
import { useState } from "react";
import { tt } from "../../i18n.js";
import { maErweitertAn, maZwillingSichtbarAn, MZ_TITEL, MZ_UNTER } from "./schalter.js";

// Import STATIQUE (aucun chunk neuf : la borne MAX_ASSETS 140 du service worker est atteinte — un chunk de plus = 141,
// build refusé). Les modules lourds déjà découpés (sakra-mappe, ablaufRepository, abschluss) restent chargés à la demande
// par quellen.js, dans LEURS chunks existants (avec tagesbericht/repository.js pour le porteur des fonctions).
import { MeinStand as Ansicht, ZwillingMaFiche as Fiche } from "./ZwillingMaAnsicht.jsx";

/** Une ligne du menu de l'avatar (mx-row, comme « Deine Lage »). Jamais en vue empruntée. */
export function MeinStandZeile({ nurLesen = false, onOeffnen, Ic = null }) {
  if (!maErweitertAn() || nurLesen) return null;
  return (
    <div className="mx-rows" data-anker="ma-kopf-mein-stand-zeile"><button type="button" className="mx-row" data-anker="ma-kopf-mein-stand" onClick={onOeffnen}>
      <span className="mx-ri" aria-hidden="true">{Ic ? <Ic n="inbox" /> : null}</span>
      <span className="mx-tx"><b>{tt(maZwillingSichtbarAn() ? MZ_TITEL : "Mein Stand")}</b><small>{tt(maZwillingSichtbarAn() ? MZ_UNTER : "Was läuft, wer dran ist")}</small></span>
      {Ic ? <Ic n="chev" /> : null}
    </button></div>
  );
}

/** Le contenu de la feuille « Mein Stand ». */
export function MeinStandInhalt(props) {
  if (!maErweitertAn()) return null;
  return <Ansicht {...props} />;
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
      {offen ? <div style={{ marginTop: 8 }}><Fiche maId={maId} welt={welt} profil={profil} /></div> : null}
    </div>
  );
}
