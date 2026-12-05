// ============================================================
//  M9 (05.12) audit Netz/Tagesbericht — les DONNÉES du banc dans l'APP RÉELLE (?dev=dispo) : un seul client simulé
//  (aucun réseau) posé sur chaque porte de banc des modules du Netz, comme les scènes du module (mêmes fixtures :
//  _zwilling-jumeau-daten.js, _netz-cockpit-daten.js). Les modules sont ceux de l'app (mêmes URL vite) : c'est l'écran
//  réel qui lit. DONNÉES INVENTÉES (fonctions et Abläufe génériques, aucun nom de personne, aucune paie).
// ============================================================
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { daten, LM } from "../../../modules/tagesbericht/__tests__/browser/_zwilling-jumeau-daten.js";
import { LAUFEND } from "../../../modules/tagesbericht/__tests__/_netz-cockpit-daten.js";
import { _bancNetzClientSetzen } from "../../../modules/tagesbericht/netzVorschlaege.js";
import { _bancClientSetzen as ablaufClient, _bancToreSetzen } from "../../../modules/tagesbericht/ablaufRepository.js";
import { _bancPauseFragtClientSetzen } from "../../../modules/tagesbericht/pauseFragt.js";
import { _bancCockpitAlleClientSetzen } from "../../../modules/tagesbericht/cockpitAlle.js";
import { _bancKetteClientSetzen } from "../../../modules/tagesbericht/zwillingEskalation.js";
import { _bancSchwelleClientSetzen } from "../../../modules/tagesbericht/zwillingSignalSchwelle.js";
import { _bancReglageClientSetzen } from "../../../modules/tagesbericht/rejeuReglageDienst.js";

const TEIL = { heute: "2026-12-04", profil: "einsatzleitung", gelesen: { dossiers: true, aufgaben: true }, status: { echt: true, automatisch: true }, heute_erledigt: 2,
  laeufe: [{ ablauf_id: "arbeitsunfall", nr: 2, funktion_id: "sicherung", farbe: "rot", motiv: "kein_traeger", frist: "2026-12-04", erledigt: 1, gesamt: 3 },
    { ablauf_id: "fahrzeugwechsel", nr: 1, funktion_id: "einsatzleitung", farbe: "orange", motiv: "verspaetet", frist: "2026-12-01", erledigt: 0, gesamt: 2 }],
  vorschlaege: [{ tun: "starten", ablauf_id: "urlaub_antrag", nr: null }], vorschlaege_anzahl: 1, im_soll_anteil: 0.75, fenster_tage: 90 };

export function einspielen({ pause = false } = {}) {
  const D = { ...daten(STANDARD), tagesbericht_ablaeufe_lesen: LM, netz_cockpit_teil: TEIL,
    netz_pause_fragt_status: pause ? { aktiv: true, seit: "2026-12-04T08:30:00Z" } : { aktiv: false, pausierbar: true },
    netz_eskalation_lesen: { ketten: [], version: 1 } };
  window.__rufe = [];
  const client = { rpc: async (n) => { window.__rufe.push(n); return { data: n in D ? D[n] : null, error: null }; }, from: () => ({ select: async () => ({ data: [], error: null }) }) };
  for (const f of [_bancNetzClientSetzen, ablaufClient, _bancPauseFragtClientSetzen, _bancCockpitAlleClientSetzen, _bancKetteClientSetzen, _bancSchwelleClientSetzen, _bancReglageClientSetzen]) f(client);
  _bancToreSetzen({ ketten: { liste: async () => LAUFEND, alle: async () => LAUFEND }, todos: { liste: async () => [] } });
  return Object.keys(D);
}
