// 24.12.2026 — monde commun des bancs paie-texte-1224 : les clés de la production, données inventées.
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { sdMit, schicht, MA, NAME } from "../../modules/lohn/__tests__/audit/_audit-welt.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
export const KARTE = { "lohn:uez_je_tag": "an", "lohn:doppelzeile_einmal_1117": "an", "lohn:gruppe_maid_1122": "an", "lohn:sperre_failclosed": "an" };
export const an = (mehr = {}) => { const k = { ...KARTE, ...mehr }; _readFromFuerBank(k); schalterLeserSetzen(() => k); };
export const MONAT = "2026-12", TAG = (t) => new Date(2026, 11, t);
export const leererBefund = () => befundKarte({ ist: {} });
export { sdMit, schicht, MA, NAME };
