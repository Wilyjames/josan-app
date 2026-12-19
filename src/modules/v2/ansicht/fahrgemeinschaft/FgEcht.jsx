// ============================================================
//  V2 · ANSICHT · fahrgemeinschaft/FgEcht.jsx (compte 2, I167d, R58) — ce que montre le lecteur réel des propositions de
//  covoiturage (ansicht/fahrgemeinschaft/fgEcht.js) : par proposition à venir, le jour, la Baustelle, la dernière analyse,
//  « Auslöser: nicht gespeichert » et le statut ; jamais un nom ni un kilométrage. Source non lue → « Fahrgemeinschaft: nicht
//  gelesen » ; jamais la Kopie. Clé concept:v2_fg_echt_1219 (AUS) : `r.aus` → rien rendu. Profil sans droit (Mitarbeiter…) → rien rendu, rien lu.
//  Monté par aucun hôte (pose = choix du compte 1, patch besoins/I167c/r58-fg/03-hote-fgecht.patch) : app identique à l'octet.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

export function FgEcht({ r }) {
  if (!r || r.aus || !r.recht) return null;   // AUS, ou profil sans droit (ex. Mitarbeiter) : rien rendu
  return (
    <section className="v2e" aria-label={tt("Fahrgemeinschaft · echte Daten")} data-v2-fg-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Fahrgemeinschaft-Vorschläge · echte Daten · nur lesen")}</p>
        {!r.gelesen ? <p className="v2e-satz" data-v2-nicht-gelesen="">{tt(r.text)}</p>
          : (
            <>
              <p className="v2e-satz">{tt(r.text)}</p>
              <ul>{r.zeilen.map((z, i) => <li key={`${z.tag}-${i}`} data-fg={z.stand}>{z.tag} · {z.baustelle}: {tt(z.text)}</li>)}</ul>
            </>
          )}
      </div>
    </section>
  );
}
