// A3-lib-03 (13.11) — l'interrupteur de « Meine Unterweisungen » (fiche docs/schalter/unterweisung-nur-eigene.md).
// Module à part, comme modules/chat/schalter.js : eigene-unterweisungen.js n'importe pas backendFlag.js en direct
// (la carte echtzeitKarte.js lit les imports directs d'un lecteur ; elle reste identique). AUS par défaut ; « an » = AN.
import { schalterAn } from "../data/backendFlag.js";
export const UW_NUR_EIGENE_SCHALTER = "unterweisung:nur_eigene";
export function nurEigeneAn() { try { return schalterAn(UW_NUR_EIGENE_SCHALTER); } catch { return false; } }
