// S3-PROFILE (23.12.2026) — UNE lecture par fichier (voir lv.js). Le journal d'hier et d'aujourd'hui, pour l'Administrator ; « gestern » bouge avec le jour.
import { useQuery } from "@tanstack/react-query";
import { berlinTag } from "../../../../lib/dates.js";
import { plusTage } from "../rechner.js";

export function useVerlauf(enabled) {
  const heute = berlinTag(new Date()), von = plusTage(heute, -1);
  return useQuery({ queryKey: ["eventlog", "profil-tag", von], queryFn: async () => (await import("../../../../lib/verlauf.js")).verlaufListe(null, { von, bis: heute }), staleTime: 120000, enabled });
}
