// MA-3 · 24.12.2026 — un mot par personne dans « Bestätigungen », à côté de « Plan gesendet ». Clé ma:plan_geoeffnet_1224 éteinte, ou lecture tombée : rien.
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { tt } from "../../../i18n.js";
import { planGeoeffnetAn } from "../../ma-design/planGeoeffnet1224.js";
import { planGeoeffnetWort, tagsBis } from "../planGeoeffnetWort1224.js";
const lesen = async (tags) => { const { supabase } = await import("../../../supabase.js"); const { data, error } = await supabase.rpc("ma_plan_geoeffnet_lesen", { p_tags: tags }); if (error) throw error; return data || []; };
export default function PlanGeoeffnetZeile({ tag, wochen, maId, gesendetAm, geantwortet, ruf = lesen }) {
  const q = useQuery({ queryKey: ["bestaetigung", "plan-geoeffnet", tag] /* unter « bestaetigung » : eine neue Zusage liest es sofort mit */, queryFn: () => ruf(tagsBis(wochen, tag)), enabled: !!tag && planGeoeffnetAn(), staleTime: 60_000, refetchInterval: 120_000, retry: 1 }, queryClient);
  const w = planGeoeffnetAn() ? planGeoeffnetWort(q.data || null, { tag, maId, gesendetAm, geantwortet }) : null;
  return w ? <span className="ub-nw" data-anker="bestaetigung.plan-geoeffnet" data-art={w.art}> · {w.art === "ja" ? null : "⚠ "}{tt(w.wort)}{w.zeit ? " " + w.zeit : ""}</span> : null;
}
