// Z4 24.12.2026 — « Ist-Stunden weichen vom Plan ab » meldet nur, was der Lohn noch rechnen kann : ist der Monat abgeschlossen, ist die Abweichung geregelt.
// Gelesen wird die Liste der Abschlüsse (derselbe Schlüssel wie Zeiterfassung und Durchführung) nur, wenn es überhaupt eine Abweichung gibt. Nicht gelesen : alles bleibt stehen.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { abschlussRepository } from "../abschluss/repository.js";

export function ohneGeschlosseneMonate(liste, abschluesse) {
  if (!Array.isArray(liste) || !abschluesse || typeof abschluesse !== "object") return liste;
  const offen = liste.filter((x) => { const m = abschluesse[String((x && x.tag) || "").slice(0, 7)]; return !(m && m.status === "geschlossen"); });
  return offen.length === liste.length ? liste : offen;
}
export function useOhneGeschlosseneMonate(liste) {
  const q = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list(), enabled: Array.isArray(liste) && liste.length > 0 }, queryClient);
  return useMemo(() => ohneGeschlosseneMonate(liste, q.data), [liste, q.data]);
}
