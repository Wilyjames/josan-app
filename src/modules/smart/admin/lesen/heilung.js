// Z0 · 24.12.2026 — UNE lecture par fichier. Ce que le serveur répare lui-même (20261224005700) ; clé éteinte, porte absente ou refus : null, l'écran juge comme sans elle.
import { useQuery } from "@tanstack/react-query";
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const SELBSTHEILUNG_SCHALTER = "server:selbstheilung_1224";
const an = () => { try { return schalterAn(SELBSTHEILUNG_SCHALTER) === true; } catch { return false; } };
async function lesen() {
  const { supabase } = await import("../../../../supabase.js"), { data, error } = await supabase.rpc("server_heilung_lesen", {});
  if (error) throw error;
  return data;
}
export const useAdminHeilung = () => useQuery({ queryKey: ["admin-morgen", "heilung"], queryFn: lesen, staleTime: 60000, retry: false, refetchOnWindowFocus: false, enabled: an() });
