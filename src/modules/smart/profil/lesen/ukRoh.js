// S3-PROFILE (23.12.2026) — UNE lecture par fichier : la carte générée (scripts/echtzeit-karte.mjs) relie chaque clé aux magasins du
// fichier qui la nomme ; plusieurs lectures ensemble feraient tout relire à chaque changement.
import { useQuery } from "@tanstack/react-query";
import { UK_ENTSCHEIDUNG_ROH_QK } from "../../../unterkunft/entscheidungRoh.js";
export const useUkRoh = (enabled) => useQuery({ queryKey: UK_ENTSCHEIDUNG_ROH_QK, queryFn: async () => (await import("../../../unterkunft/repository.js")).unterkunftEntscheidungRepository.beides(), enabled });
