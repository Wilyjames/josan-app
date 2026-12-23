// A3-PERSONAL (23.12.2026) — die Anträge für die erste Ansicht „Urlaub“. In einer eigenen Datei, damit die Echtzeit-Karte nur
// `state:antraege` mit dieser Abfrage verbindet und sie nicht bei jeder fremden Änderung neu liest.
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";

export function useAntraegeLage() {
  return useQuery({ queryKey: ["antraege", "zwilling-verhalten"], queryFn: () => sGet("state:antraege", []), staleTime: 60000 });
}
