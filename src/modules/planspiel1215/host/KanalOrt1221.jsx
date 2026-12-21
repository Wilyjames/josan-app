// ============================================================
//  PLANSPIEL · L8 P-V2-KANAL-ORT (compte 3, 21.12.2026, ordre n°138) — la section « Tausch und Erinnerungen » sous l'intérieur du lieu
//  « Kommunikation ». Chargée à la demande par le pied host/pied1221/kanalOrt.js, SEULEMENT clé planspiel:v2_kanal_ort_1221 AN.
//  MONTE v2/ansicht/tausch/TauschVerlauf.jsx sans le réécrire : ses données sont celles qu'il lit déjà (vraies demandes, appStand ;
//  clés concept:v2_tausch_verlauf_1220, concept:v2_tausch_echt_1219, concept:v2_echte_daten_1217), son droit celui de l'écran
//  (profil de la ville). Une étape non lue : « nicht gelesen ». Les relances retirées : règle du serveur, son état seulement ; la liste
//  des relances retirées n'a aucune lecture dans l'app → « nicht gelesen ». Aucun nom, aucun motif. Lecture seule.
// ============================================================
import React from "react";
import { TauschVerlauf } from "../../v2/ansicht/tausch/TauschVerlauf.jsx";
import { tauschVerlaufLesen, profilAusAkteur } from "../../v2/ansicht/tausch/tauschVerlaufEcht.js";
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
  tauschAus: "Verlauf der Tausche: ausgeschaltet, nicht gezeigt.",
  tauschRecht: "Verlauf der Tausche: dein Profil darf ihn nicht sehen.",
  erinnerung: "Erinnerungen nach einer Antwort",
  sofortAn: "Regel des Servers: eine Antwort zieht die offenen Erinnerungen sofort zurück. Eingeschaltet.",
  sofortAus: "Regel des Servers: ausgeschaltet. Offene Erinnerungen werden erst beim täglichen Lauf zurückgezogen.",
  liste: "Welche Erinnerungen zurückgezogen wurden: nicht gelesen (die App hat dafür keine Lesung).",
});

/** La section. `profil` : le profil de la ville ; `lesen` / `zustand` : portes des bancs. */
export function KanalOrt({ profil = null, lesen = tauschVerlaufLesen, zustand = erinnerungSofortZustand }) {
  let r = null;
  try { r = lesen({ profil: profilAusAkteur(profil ? { drole: profil } : null) }); } catch { r = { aus: true }; }
  const sofort = (() => { try { return zustand(); } catch { return "aus"; } })();
  return (
    <section className="pli-v2kanal" aria-label={TEXT.titel} data-v2kanal="an">
      <style>{KANAL_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.intro}</p>
      <h3 data-teil-titel="4.1">{TEXT.tausch}</h3>
      <div data-teil-block="4.1" data-v2kanal-tausch={!r || r.aus ? "aus" : !r.recht ? "recht" : r.gelesen ? "gelesen" : "nicht"}>
        {!r || r.aus ? <p>{TEXT.tauschAus}</p> : !r.recht ? <p>{TEXT.tauschRecht}</p> : <TauschVerlauf r={r} />}
      </div>
      <h3 data-teil-titel="4.1-erinnerung">{TEXT.erinnerung}</h3>
      <p data-v2kanal-sofort={sofort}>{sofort === "an" ? TEXT.sofortAn : TEXT.sofortAus}</p>
      <p data-v2kanal-liste="nicht">{TEXT.liste}</p>
    </section>
  );
}
export default KanalOrt;
