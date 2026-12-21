// ============================================================
//  V2 · ÉCRANS · antwort1220/V2AntwortWirkung.jsx (C3, 20.12.2026) — « Antworten offen » sous le Dossier réel (concept 7.4).
//  Une personne sans réponse n'est jamais « verfügbar » : l'effet de son oui et de son non, côte à côte. Lecture seule (aucun
//  bouton, aucune écriture, personne n'est demandé ni affecté). Classes v2e-* existantes, tailles en rem. Hôte : le Dossier
//  (antwortHost.jsx), JAMAIS la Steuerung. Clé AUS : jamais chargé.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { useAppStand, heuteIso } from "../../anschluss/QuellenBand.jsx";
import { useLeser } from "../../anschluss/leserHook.js";
import { antwortSicht } from "./antwortEcht.js";

export function V2AntwortWirkung() {
  const stand = useAppStand();
  const L = useLeser();
  const s = useMemo(() => antwortSicht(stand, L, { heute: heuteIso() }), [stand, L]);
  if (s.art === "verweigert" || s.art === "aus") return null;
  return (
    <section className="v2e" aria-label={tt("Antworten offen")} data-anker="v2.dossier.antwort" data-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Wer hat noch nicht geantwortet?")}</p>
        <h3>{tt("Antworten offen")}</h3>
        {s.art === "nicht_gelesen" ? <p className="v2e-ng" data-nicht-gelesen="">{tt("Antworten: nicht gelesen")}</p>
          : s.art === "leer" ? <p className="v2e-leise" data-antwort-leer="">{tt("Keine Person mit offener Antwort unter den zulässigen Kandidaten.")}</p>
          : (
            <div className="v2e-stapel">
              <p className="v2e-leise">{tt(s.basis)}</p>
              {s.personen.map((p, i) => (
                <div key={i} className="v2e-stapel" data-antwort-person="" style={{ gap: ".25rem" }}>
                  <p><b>{tt(p.name)}</b> · {tt("Antwort offen, nicht als sicher verfügbar gezählt")}</p>
                  <p className="v2e-leise">{tt(p.zusage)}</p>
                  <p className="v2e-leise">{tt(p.absage)}</p>
                </div>))}
              {s.nichtGerechnet ? <p className="v2e-leise">{`${s.nichtGerechnet} ${tt(s.nichtGerechnet === 1 ? "weitere Person nicht gerechnet" : "weitere Personen nicht gerechnet")}`}</p> : null}
            </div>)}
        <p className="v2e-leise">{tt("Nur eine Rechnung auf einer Kopie. Niemand wurde gefragt, niemand eingeteilt.")}</p>
      </div>
    </section>
  );
}
