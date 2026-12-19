// ============================================================
//  V2 · ANSICHT · tausch/TauschEcht.jsx (compte 2, I161d, R57) — ce que montre le lecteur réel des échanges
//  (ausfuehrung/lesen/tauschEcht.js) : par échange accepté, le jour et le statut ; jamais un nom ni un motif.
//  Source non lue → « Tausch: nicht gelesen » ; jamais la Kopie. Clé concept:v2_tausch_echt_1219 (AUS) : `r.aus` → rien rendu.
//  Monté par aucun hôte (pose = choix du compte 1) : app identique à l'octet.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

export function TauschEcht({ r }) {
  if (!r || r.aus) return null;
  return (
    <section className="v2e" aria-label={tt("Tausch · echte Daten")} data-v2-tausch-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Tausch-Anträge · echte Daten · nur lesen")}</p>
        {!r.recht ? <p className="v2e-satz">{tt(r.text)}</p>
          : !r.gelesen ? <p className="v2e-satz" data-v2-nicht-gelesen="">{tt(r.text)}</p>
          : (
            <>
              <p className="v2e-satz">{tt(r.text)}</p>
              <ul>{r.zeilen.map((z, i) => <li key={`${z.tag}-${i}`} data-tausch={z.stand}>{tt("Tausch")} {z.tag}: {tt(z.text)}</li>)}</ul>
            </>
          )}
      </div>
    </section>
  );
}
