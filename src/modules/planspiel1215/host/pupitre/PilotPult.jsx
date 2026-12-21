// ============================================================
//  L11 P-V2-PILOT-PULT (planspiel:v2_pilot_pult_1221) — « Pilot der V2 » en bas du Steuerpult (concept 17.1, 17.3, 17.4).
//  Deux onglets, EN LECTURE : « Reihenfolge L0–L7 » (17.1, texte du concept, aucun état affirmé) et « Phasen und Ablauf »
//  (17.3 + 17.4) = l'écran « Pilot » de la Zwilling-Steuerung (v2/ansicht/pilot/V2Pilot.jsx) MONTÉ TEL QUEL : ses lectures,
//  ses clés (concept:v2_vergleich_1219, concept:v2_pilot_befunde_1220, fix:v2_pilot_abweichung_1220, concept:v2_pilot_passage_1220…)
//  et son droit restent les siens. Rien n'est allumé, écrit ni envoyé ici. Profil : Geschäftsführung et Administrator
//  (PILOT_SICHT de l'écran) ; tout autre profil : rien.
// ============================================================
import React, { Suspense, useState } from "react";
import { tt } from "../../../../i18n.js";
import { REIHENFOLGE, REIHENFOLGE_SATZ } from "./pilotReihenfolge.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
//  FIX 1221 (K-PS-FIX-PROD, compte 3) : V2_HOSTS ne nomme pas ce fichier, et aucun hôte inscrit ne rend V2Pilot de façon
//  synchrone (pilotHost.jsx le charge à la demande) → l'import de v2 est retiré. « Phasen und Ablauf » : « nicht verfügbar »
//  (BLOQUÉ, cause : pas d'hôte inscrit vers ansicht/pilot/V2Pilot.jsx). PILOT_SICHT : la constante pure de V2Pilot.jsx:27, recopiée.
const PILOT_SICHT = Object.freeze(["chefin", "master"]);
const NICHT_VERFUEGBAR = "nicht verfügbar";
function PilotNichtVerfuegbar() { return <p className="pp-hinweis" data-pilot-nicht-verfuegbar="">{tt(NICHT_VERFUEGBAR)}</p>; }

//  K-PS-HOTES L11 (21.12, accord du Chef : ce fichier inscrit dans V2_HOSTS) : clé fix:l11_ecrans_v2_1221, livrée AUS.
//   AUS : le Pilot par défaut reste PilotNichtVerfuegbar (rendu identique à l'octet), aucun import() exécuté.
//   AN : « Phasen und Ablauf » (§17.3, §17.4) monte V2Pilot.jsx tel quel (import() à la demande, version 9c8c829983).
export const ECRANS_V2_SCHALTER = "fix:l11_ecrans_v2_1221";
export function ecransV2An(lies = schalterAn) {
  try { return lies(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let laden = null;
export function ecransV2Laden() {
  if (!laden) {
    laden = import("../../../v2/ansicht/pilot/V2Pilot.jsx").then((m) => ({ V2Pilot: m.V2Pilot }));
    laden.catch(() => { laden = null; });
  }
  return laden;
}
const V2PilotSpaet = React.lazy(() => ecransV2Laden().then((m) => ({ default: m.V2Pilot })));
export function PilotEcht(p) { return <Suspense fallback={null}><V2PilotSpaet {...p} /></Suspense>; }

const REITER = [["reihenfolge", "Reihenfolge L0–L7"], ["phasen", "Phasen und Ablauf"]];

export default function PilotPult({ profil = null, Pilot: gegeben = null, start = "reihenfolge" }) {
  const Pilot = gegeben || (ecransV2An() ? PilotEcht : PilotNichtVerfuegbar);
  const [reiter, setReiter] = useState(start);
  if (!PILOT_SICHT.includes(profil)) return null;
  return (
    <div className="pp-pilot" data-anker="planspiel-pilot-pult" style={{ marginTop: "1rem", paddingTop: ".75rem", borderTop: "1px solid #1C3345" }}>
      <h3>{tt("Pilot der V2")}</h3>
      <p className="pp-unter">{tt("Nur lesen: in welcher Reihenfolge die V2 gebaut wird, in welchen Phasen sie zu den Teams kommt und wie der Pilot abläuft. Hier wird nichts eingeschaltet und niemand benachrichtigt.")}</p>
      <div className="pp-reiter" role="group" aria-label={tt("Pilot der V2")}>
        {REITER.map(([k, n]) => <button key={k} type="button" aria-pressed={reiter === k} data-pilot-reiter={k} onClick={() => setReiter(k)}>{tt(n)}</button>)}
      </div>
      {reiter === "reihenfolge" ? (
        <div data-pilot-teil="reihenfolge">
          <p className="pp-unter">{tt(REIHENFOLGE_SATZ)}</p>
          <ol className="pp-liste">
            {REIHENFOLGE.map((l) => (
              <li key={l.los} className="pp-zeile" data-los={l.los}>
                <div className="pp-kopf"><b>{`${l.los} · ${tt(l.name)}`}</b><span className="pp-meta">{`${tt("Stand")}: ${tt("nicht gelesen")}`}</span></div>
                <div className="pp-meta"><span><b>{tt("Lieferung")}:</b> {tt(l.liefert)}</span></div>
                <div className="pp-meta"><span><b>{tt("Prüfen vor dem Ausweiten")}:</b> {tt(l.pruefen)}</span></div>
              </li>
            ))}
          </ol>
          <p className="pp-hinweis">{tt("Ob ein Los fertig ist, steht hier nicht: dafür gibt es keine gelesene Quelle. Den Stand der Schalter zeigt „Phasen und Ablauf“.")}</p>
        </div>
      ) : (
        <div data-pilot-teil="phasen">
          <Pilot />
        </div>
      )}
    </div>
  );
}
