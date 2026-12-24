// Z0 · 24.12.2026 — UNE lecture par fichier. Les envois de Leistungsnachweise, par la même porte que « LN-Versand (E-Mail) ».
import { useQuery } from "@tanstack/react-query";
import { lnMailLaden } from "../../../projekte/lnVersand/lnVersandDaten.js";

export const useAdminVersand = (enabled) => useQuery({ queryKey: ["admin-morgen", "versand"], queryFn: () => lnMailLaden(), staleTime: 300000, retry: false, refetchOnWindowFocus: false, enabled });
