// A1 SMART (24.12.2026, V5 §7.4.7 « leçon du chantier ») — sous « Zu tun » : les leçons qui valent pour les Baustellen de la semaine affichée, avec leur Baustelle.
// La même lecture (même clé) et le même juge que la Lage (modules/erfahrung/hooks.js) ; le client est nommé, le panneau se monte aussi sans fournisseur. Rien de lu ou rien qui vaille ici : rien d'affiché.
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { LEHREN_QK } from "../../../lib/erfahrung/lehren.js";
import { lehrenRepository } from "../../../lib/erfahrung/repository.js";
import { baustellenDerWoche, lektionenFuerLage } from "../../erfahrung/lageQuellen.js";
import "./planungSmart.css";

/** Une ligne par leçon ; seules celles dont la portée est établie ici (« treffen »). */
export const lehrenZeilen = (lektionen) => (Array.isArray(lektionen) ? lektionen : []).filter((l) => l && l.stand === "treffen" && l.text);
export function LehrenDerWoche({ week }) {
  const orte = useMemo(() => baustellenDerWoche(week), [week]);
  const q = useQuery({ queryKey: [...LEHREN_QK, "lage"], queryFn: () => lehrenRepository.liste(), staleTime: 30000 }, queryClient);
  const l = lehrenZeilen(q.isError ? null : lektionenFuerLage(q.data, { baustellen: orte }));
  if (!l.length) return null;
  return (
    <div className="ps-luecken" data-anker="planung.lehren">
      <b>{tt("Lehren für diese Woche")}</b>
      {l.map((x) => <p key={x.id} className="ps-satz"><b>{orte.filter((o) => o.kunde && o.kunde === x.kunde).map((o) => o.name).join(", ") || x.baustelle}</b>: {x.text}</p>)}
    </div>
  );
}
