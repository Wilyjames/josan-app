// M10-V5 (04.12) porte visuelle, lot T11 (clé netz:pause_fragt_1204) : le Cockpit de la Leitung et la carte de pause.
// ?pause=aktiv : en pause depuis 04.12. 09:30 ; sinon pausable. Aucun réseau.
import { szene } from "../../../modules/tagesbericht/__tests__/browser/_zwilling-jumeau-szene.jsx";
import { KARTE_AN } from "../../../modules/tagesbericht/__tests__/browser/_zwilling-jumeau-daten.js";
import { _bancPauseFragtClientSetzen } from "../../../modules/tagesbericht/pauseFragt.js";
import { PROD } from "./_v5-prod.js";

const aktiv = new URLSearchParams(location.search).get("pause") === "aktiv";
window.__rufePause = [];
_bancPauseFragtClientSetzen({ rpc: async (n) => { window.__rufePause.push(n);
  return { data: n === "netz_pause_fragt_status" ? (aktiv ? { aktiv: true, seit: "2026-12-04T08:30:00Z" } : { aktiv: false, pausierbar: true }) : null, error: null }; } });
szene({ ...KARTE_AN, ...PROD, "netz:pause_fragt_1204": "an" });
