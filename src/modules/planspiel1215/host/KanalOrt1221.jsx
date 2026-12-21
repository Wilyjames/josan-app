// ============================================================
//  PLANSPIEL · L8 P-V2-KANAL-ORT (compte 3, 21.12.2026, ordre n°138) — la section « Tausch und Erinnerungen » sous l'intérieur du lieu
//  « Kommunikation ». Chargée à la demande par le pied host/pied1221/kanalOrt.js, SEULEMENT clé planspiel:v2_kanal_ort_1221 AN.
//  MONTE v2/ansicht/tausch/TauschVerlauf.jsx sans le réécrire : ses données sont celles qu'il lit déjà (vraies demandes, appStand ;
//  clés concept:v2_tausch_verlauf_1220, concept:v2_tausch_echt_1219, concept:v2_echte_daten_1217), son droit celui de l'écran
//  (profil de la ville). Une étape non lue : « nicht gelesen ». Les relances retirées : règle du serveur, son état seulement ; la liste
//  des relances retirées n'a aucune lecture dans l'app → « nicht gelesen ». Aucun nom, aucun motif. Lecture seule.
//  REPRISE (21.12, V2_HOSTS gelé n°146) : ce fichier n'importe plus la V2. TauschVerlauf.jsx / tauschVerlaufEcht.js n'ont aucun
//  hôte inscrit qui les donne (PlanungsPanel.jsx garde tauschVerlaufDazu pour lui) → §4.1 Tausch BLOQUÉ : « nicht verfügbar ».
//  Les Erinnerungen (règle du serveur, clé lue par lib/schalterKarte.js) restent.
//  K-PS-HOTES L8 (21.12, accord du Chef : hôte inscrit dans V2_HOSTS) : clé fix:l8_ecrans_v2_1221, livrée AUS.
//   AUS : le rendu ci-dessous, identique à l'octet ; aucun import() exécuté, rien de la V2 chargé.
//   AN : §4.1 historique des échanges monte TauschVerlauf.jsx avec la lecture tauschVerlaufLesen (import() à la demande, version
//   986ea7489e) ; clé AUS → « ausgeschaltet », profil sans droit → « dein Profil darf ihn nicht sehen ». La liste des relances
//   retirées reste « nicht gelesen » : aucune lecture n'existe (sans hôte possible).
// ============================================================
import React, { Suspense } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { erinnerungSofortZustand } from "./kanalOrt1221.js";

export const KANAL_ORT_CSS = `
.ps1215 .pli-v2kanal{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md)}
.ps1215 .pli-v2kanal h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-v2kanal h3{margin:.75rem 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-v2kanal p{margin:.25rem 0}
`;

export const TEXT = Object.freeze({
  titel: "Tausch und Erinnerungen",
  intro: "Wie ein Tausch läuft und was mit den Erinnerungen geschieht, wenn jemand antwortet. Nur lesen: hier wird nichts geändert.",
  tausch: "Tausch · vier Stände",
  tauschGesperrt: "Verlauf der Tausche: nicht verfügbar.",
  tauschAus: "Verlauf der Tausche: ausgeschaltet, nicht gezeigt.",
  tauschRecht: "Verlauf der Tausche: dein Profil darf ihn nicht sehen.",
  erinnerung: "Erinnerungen nach einer Antwort",
  sofortAn: "Regel des Servers: eine Antwort zieht die offenen Erinnerungen sofort zurück. Eingeschaltet.",
  sofortAus: "Regel des Servers: ausgeschaltet. Offene Erinnerungen werden erst beim täglichen Lauf zurückgezogen.",
  liste: "Welche Erinnerungen zurückgezogen wurden: nicht gelesen (die App hat dafür keine Lesung).",
});

/** K-PS-HOTES L8 : la clé de l'écran V2 réel (exactement « an » ; illisible = AUS). */
export const ECRANS_V2_SCHALTER = "fix:l8_ecrans_v2_1221";
export function ecransV2An(lies = schalterAn) {
  try { return lies(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let laden = null;
export function ecransV2Laden() {
  if (!laden) {
    laden = Promise.all([import("../../v2/ansicht/tausch/TauschVerlauf.jsx"), import("../../v2/ansicht/tausch/tauschVerlaufEcht.js")])
      .then(([v, e]) => ({ TauschVerlauf: v.TauschVerlauf, tauschVerlaufLesen: e.tauschVerlaufLesen, profilAusAkteur: e.profilAusAkteur }));
    laden.catch(() => { laden = null; });
  }
  return laden;
}
/** §4.1 réel (AN) : la lecture de l'écran, son droit (profil de la ville) ; rien d'inventé. */
export function tauschZustand(r) { return !r || r.aus ? "aus" : !r.recht ? "recht" : r.gelesen ? "gelesen" : "nicht"; }
const TauschEcht = React.lazy(() => ecransV2Laden().then((m) => ({ default: function Tausch({ profil }) {
  let r = null;
  try { r = m.tauschVerlaufLesen({ profil: m.profilAusAkteur(profil ? { drole: profil } : null) }); } catch { r = { aus: true }; }
  const z = tauschZustand(r);
  return <div data-teil-block="4.1" data-v2kanal-tausch={z} data-v2echt="">{z === "aus" ? <p>{TEXT.tauschAus}</p> : z === "recht" ? <p>{TEXT.tauschRecht}</p> : <m.TauschVerlauf r={r} />}</div>;
} })));

/** La section. `profil` : le profil de la ville ; `zustand` : porte des bancs. */
export function KanalOrt({ profil = null, zustand = erinnerungSofortZustand }) {   // profil : le droit de l'écran réel (AN)
  const sofort = (() => { try { return zustand(); } catch { return "aus"; } })();
  return (
    <section className="pli-v2kanal" aria-label={TEXT.titel} data-v2kanal="an">
      <style>{KANAL_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.intro}</p>
      <h3 data-teil-titel="4.1">{TEXT.tausch}</h3>
      {ecransV2An() ? <Suspense fallback={null}><TauschEcht profil={profil} /></Suspense> : <div data-teil-block="4.1" data-v2kanal-tausch="nicht-verfuegbar"><p data-nicht-verfuegbar="">{TEXT.tauschGesperrt}</p></div>}
      <h3 data-teil-titel="4.1-erinnerung">{TEXT.erinnerung}</h3>
      <p data-v2kanal-sofort={sofort}>{sofort === "an" ? TEXT.sofortAn : TEXT.sofortAus}</p>
      <p data-v2kanal-liste="nicht">{TEXT.liste}</p>
    </section>
  );
}
export default KanalOrt;
