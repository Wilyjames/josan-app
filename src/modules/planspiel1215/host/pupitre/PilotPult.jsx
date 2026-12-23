// ============================================================
//  L11 P-V2-PILOT-PULT (planspiel:v2_pilot_pult_1221) — « Pilot der V2 » en bas du Steuerpult (concept 17.1, 17.3, 17.4).
//  Deux onglets, EN LECTURE : « Reihenfolge L0–L7 » (17.1, texte du concept, aucun état affirmé) et « Phasen und Ablauf »
//  (17.3 + 17.4) = l'écran « Pilot » de la Zwilling-Steuerung (v2/ansicht/pilot/V2Pilot.jsx) MONTÉ TEL QUEL : ses lectures,
//  ses clés (concept:v2_vergleich_1219, concept:v2_pilot_befunde_1220, fix:v2_pilot_abweichung_1220, concept:v2_pilot_passage_1220…)
//  et son droit restent les siens. Rien n'est allumé, écrit ni envoyé ici. Profil : Geschäftsführung et Administrator
//  (PILOT_SICHT de l'écran) ; tout autre profil : rien.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { REIHENFOLGE, REIHENFOLGE_SATZ } from "./pilotReihenfolge.js";
import { schalterAn } from "../../../../lib/schalterKarte.js"; const standWort = () => { try { return schalterAn("fix:keine_quelle_1221") === true ? "keine Quelle" : "nicht gelesen"; } catch { return "nicht gelesen"; } };   // fix:keine_quelle_1221 (lib/keineQuelle1221.js ; liste d'imports fermée) : AUS « nicht gelesen »
import { losStandLesenAn, losStandLesen, losStandTexte, losStandText, HINWEIS_AN } from "./losStandLesen1222.js";   /* C2 22.12 : Stand der Lose lu (planspiel:konzept_auftrag_daten_1222 ; AUS : à l'octet) */
//  FIX 1221 (K-PS-FIX-PROD, compte 3) : V2_HOSTS ne nomme pas ce fichier, et aucun hôte inscrit ne rend V2Pilot de façon
//  synchrone (pilotHost.jsx le charge à la demande) → l'import de v2 est retiré. « Phasen und Ablauf » : « nicht verfügbar »
//  (BLOQUÉ, cause : pas d'hôte inscrit vers ansicht/pilot/V2Pilot.jsx). PILOT_SICHT : la constante pure de V2Pilot.jsx:27, recopiée.
const PILOT_SICHT = Object.freeze(["chefin", "master"]);
const NICHT_VERFUEGBAR = "nicht verfügbar";
function PilotNichtVerfuegbar() { return <p className="pp-hinweis" data-pilot-nicht-verfuegbar="">{tt(NICHT_VERFUEGBAR)}</p>; }

//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS → ansicht/pilot/V2Pilot.jsx.
//  Clé fix:planspiel_l11_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = « nicht verfügbar » ci-dessus, à l'octet,
//  aucun module V2 chargé (import() dynamique, jamais exécuté) ; AN = §17.3 + §17.4 : l'écran Pilot (V2Pilot) monté tel quel.
export const ECRANS_V2_SCHALTER = "fix:planspiel_l11_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge V2Pilot (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = import("../../../v2/ansicht/pilot/V2Pilot.jsx").then((p) => (ecransV2 = { V2Pilot: p.V2Pilot }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les écrans déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
/** « Phasen und Ablauf » : clé AUS → « nicht verfügbar » ; AN → V2Pilot (le temps du chargement : « wird geladen »). */
export function PilotPhasen() {
  const an = ecransV2An();
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!an || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [an]);
  const g = an ? (m || ecransV2) : null;
  if (!an) return <PilotNichtVerfuegbar />;
  if (!g) return <p className="pp-hinweis" data-v2-laedt="">{tt("wird geladen …")}</p>;
  return <g.V2Pilot {...(losStandLesenAn() ? { losNurLesen: true } : {})} />;   // C2 22.12 : jamais d'écriture depuis le Planspiel → « Stand der Lose » sans bouton (AUS : aucune prop, à l'octet)
}

const REITER = [["reihenfolge", "Reihenfolge L0–L7"], ["phasen", "Phasen und Ablauf"]];

export default function PilotPult({ profil = null, Pilot = PilotPhasen, start = "reihenfolge" }) {
  const [reiter, setReiter] = useState(start);
  const losAn = losStandLesenAn();
  const [losKarte, setLosKarte] = useState(null);
  useEffect(() => {
    if (!losAn || !PILOT_SICHT.includes(profil)) return undefined;
    let lebt = true;
    losStandLesen().then((z) => { if (lebt) setLosKarte(losStandTexte(z)); }, () => {});
    return () => { lebt = false; };
  }, [losAn, profil]);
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
                <div className="pp-kopf"><b>{`${l.los} · ${tt(l.name)}`}</b><span className="pp-meta">{`${tt("Stand")}: ${tt(losAn ? losStandText(losKarte, l.los) : standWort())}`}</span></div>
                <div className="pp-meta"><span><b>{tt("Lieferung")}:</b> {tt(l.liefert)}</span></div>
                <div className="pp-meta"><span><b>{tt("Prüfen vor dem Ausweiten")}:</b> {tt(l.pruefen)}</span></div>
              </li>
            ))}
          </ol>
          <p className="pp-hinweis">{tt(losAn ? HINWEIS_AN : "Ob ein Los fertig ist, steht hier nicht: dafür gibt es keine gelesene Quelle. Den Stand der Schalter zeigt „Phasen und Ablauf“.")}</p>
        </div>
      ) : (
        <div data-pilot-teil="phasen">
          <Pilot />
        </div>
      )}
    </div>
  );
}
