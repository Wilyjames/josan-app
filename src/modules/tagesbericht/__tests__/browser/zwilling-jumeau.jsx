// M10 (04.12) banc de bout en bout — la scène AN : les clés d'hier + zwilling:lernen_1203, zwilling:rejeu_reglage_1203,
// zwilling:qv2_entlastung_1203. Le client simulé sert aussi le dépôt du lot R.
import { szene } from "./_zwilling-jumeau-szene.jsx";
import { KARTE_AN } from "./_zwilling-jumeau-daten.js";
import { _bancReglageClientSetzen } from "../../rejeuReglageDienst.js";
_bancReglageClientSetzen(szene(KARTE_AN));
