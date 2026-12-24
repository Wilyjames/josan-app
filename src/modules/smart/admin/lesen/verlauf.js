// Z0 · 24.12.2026 — UNE lecture par fichier. Quand une invitation est partie pour la dernière fois : le Verlauf des Zugänge, 30 jours, lu seulement quand le bloc est ouvert.
import { useQuery } from "@tanstack/react-query";
import { berlinTag } from "../../../../lib/dates.js";
import { plusTage } from "../../profil/rechner.js";

export function useAdminVerlauf(enabled) {
  const heute = berlinTag(new Date()), von = plusTage(heute, -30);
  return useQuery({ queryKey: ["eventlog", "admin-morgen", von], queryFn: async () => (await import("../../../../lib/verlauf.js")).verlaufListe("zugaenge", { von, bis: heute }), staleTime: 120000, enabled });
}
