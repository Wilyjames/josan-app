// 24.12.2026 (Gegenprobe D3) — « Mitarbeiter ohne Lohnsatz » pour un profil qui n'a pas les taux : le nombre vient du serveur, qui a refait la somme du mois
//  (lohnkosten_stand, migration 20261224009300). Jamais un nom. Trimestre et année : le plus grand nombre d'un de leurs mois. Rien lu : null, « pas connu ».
import { useQuery } from "@tanstack/react-query";
import { istTeamModus } from "../../lib/storage.js";
import { berlinTag } from "../../lib/dates.js";
import { kostenVollAn } from "./kostenVoll1224.js"; import { periodenKey } from "./logic.js";

export async function lohnStandLesen(rpc = null) {
  const { data, error } = await (rpc || (async (name) => (await import("../../supabase.js")).supabase.rpc(name)))("lohnkosten_stand");
  if (error) throw new Error(error.message || String(error)); return data || [];
}
export function ohneSatzAus(stand, periode, anker) {
  const tag = anker instanceof Date ? berlinTag(anker) : String(anker || ""), key = periodenKey(tag, periode); if (!key) return null;
  const passt = (m) => (periode === "jahr" ? m.startsWith(key) : periode === "quartal" ? periodenKey(`${m}-15`, "quartal") === key : m === tag.slice(0, 7));
  const l = (stand || []).filter((x) => x && x.ohne_satz != null && passt(x.monat)); return l.length ? Math.max(...l.map((x) => +x.ohne_satz || 0)) : null;
}
export function useOhneSatzServer(fragen, periode, anker) {
  const q = useQuery({ queryKey: ["statistik", "lohn_stand"], queryFn: () => lohnStandLesen(), enabled: !!fragen && istTeamModus() && kostenVollAn(), staleTime: 300000, retry: 1 });
  return fragen ? ohneSatzAus(q.data, periode, anker) : 0;
}
