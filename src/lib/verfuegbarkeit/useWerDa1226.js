// ============================================================
//  WER IST DA? · DIE KLINGEL FÜR DEN BILDSCHIRM (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226).
//  Eine Zahl, die steigt, sobald die Einsatzleitung jemanden auf « Verfügbar » oder « Nicht verfügbar » setzt, hier oder auf einem anderen Gerät. Wer einen Vorschlag zeigt, rechnet dann neu.
//  Schlüssel aus: immer 0, nichts wird neu gerechnet.
// ============================================================
import { useSyncExternalStore } from "react";
import { werDaAbo, werDaNr } from "./wirksam1226.js";
export const useWerDaNr = () => useSyncExternalStore(werDaAbo, werDaNr, werDaNr);
