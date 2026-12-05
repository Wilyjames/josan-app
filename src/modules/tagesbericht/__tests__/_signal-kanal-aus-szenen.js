// M10-A14 (04.12) lot t6b « Kanal und Ruhezeiten » — les SCÈNES du banc AUS à l'octet (rendu serveur, VRAI React). Utilisées par
// le banc ET par le générateur de l'empreinte prise sur la base ecb654f141 (prod du 04.12, AVANT tout changement du lot ;
// fixtures/netz-signal-kanal-1204-aus.json). Les scènes du lot L (Cockpit, onglet Abläufe) sous la carte de PROD : toutes les
// clés du jumeau allumées (R, L, QV-2, S, P) — la zone Leitung entière est rendue. DONNÉES INVENTÉES.
import { SZENEN as LERN_SZENEN, KARTE_BASIS as LERN_KARTE } from "./_lernen-aus-szenen.js";

export const KARTE_PROD = Object.freeze({ ...LERN_KARTE, "zwilling:steuerung_1201": "an", "zwilling:rejeu_reglage_1203": "an",
  "zwilling:lernen_1203": "an", "zwilling:qv2_entlastung_1203": "an", "zwilling:signal_schwelle_1204": "an", "zwilling:steuerung_tempo_1204": "an" });
/** nom → (carte, ich?) → html */
export const SZENEN = Object.freeze({
  cockpit: (k, ich) => LERN_SZENEN.cockpit(k, ich),
  cockpitNichtGelesen: (k, ich) => LERN_SZENEN.cockpitNichtGelesen(k, ich),
  tab: (k) => LERN_SZENEN.tab(k),
});
