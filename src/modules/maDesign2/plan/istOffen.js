// AUDIT2-1113 A2-ma-19 — Plan › Ist-Zeit « speichern » : la saisie se fermait aussitôt, même quand l'enregistrement était refusé.
// Interrupteur read_from["zeiten:ist_offen_bis_antwort"] = "an" (docs/schalter/zeiten-ist-offen-bis-antwort.md).
// AUS (Standard, Prod) : comme avant, la saisie se ferme au tap si les deux heures se lisent.
// EIN : elle se ferme quand saveIst a répondu sans refus (refus = `false`, PATCH-A2-ma-19 dans App.jsx) ; refusée, elle reste ouverte.
import { schalterAn } from "../../../data/backendFlag.js";

export const IST_OFFEN_SCHALTER = "zeiten:ist_offen_bis_antwort";
export const istBisAntwort = () => { try { return schalterAn(IST_OFFEN_SCHALTER); } catch { return false; } };
