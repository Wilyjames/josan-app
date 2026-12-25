// Z1 · 25.12.2026 — UNE lecture par fichier (voir ukRoh.js). Les trajets écrits à la main : l'écran les compte avec les Fahrgemeinschaften confirmées, Smart aussi.
import { useQuery } from "@tanstack/react-query";
export const useHandfahrten = (enabled) => useQuery({ queryKey: ["fahrgemeinschaft"], queryFn: async () => (await import("../../../fahrgemeinschaft/repository.js")).fahrgemeinschaftRepository.liste(), enabled });
