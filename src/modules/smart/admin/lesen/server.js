// Z0 · 24.12.2026 — UNE lecture par fichier. L'état des jobs du serveur, par la même porte que « Überwachung » (Zwilling-Steuerung).
import { useQuery } from "@tanstack/react-query";
import { standLesen } from "../../../v2/ansicht/ueberwachung/modell.js";

async function rpc(name, args) {
  const { supabase } = await import("../../../../supabase.js"), { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
export const useAdminServer = () => useQuery({ queryKey: ["admin-morgen", "server"], queryFn: () => standLesen(rpc), staleTime: 300000, retry: false, refetchOnWindowFocus: false });
