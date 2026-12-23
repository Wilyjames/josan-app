// S3-PROFILE (23.12.2026) — UNE lecture par fichier : la carte générée (scripts/echtzeit-karte.mjs) relie chaque clé aux magasins du
// fichier qui la nomme ; plusieurs lectures ensemble feraient tout relire à chaque changement.
import { useQuery } from "@tanstack/react-query";
import { DURCH_QK } from "../../../durchfuehrung/logic.js";
export const useDurch = (enabled) => useQuery({ queryKey: DURCH_QK, queryFn: async () => (await import("../../../durchfuehrung/repository.js")).durchfuehrungRepository.list(), enabled });
