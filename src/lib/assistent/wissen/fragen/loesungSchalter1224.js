// La clé de « Wily löst » (docs/schalter/josan-loesung-knopf-1224.md), seule : la ville la lit sans charger les questions du catalogue.
import { schalterAn } from "../../../schalterKarte.js";
export const LOESUNG_SCHALTER = "josan:loesung_knopf_1224";
export const loesungAn = (an = schalterAn) => { try { return an(LOESUNG_SCHALTER) === true; } catch { return false; } };
