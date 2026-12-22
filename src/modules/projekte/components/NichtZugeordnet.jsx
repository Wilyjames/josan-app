// V2 · §5.4 (clé concept:v2_identitaet_1222, fiche docs/schalter/concept-v2-identitaet-1222.md). AUS : jamais monté.
import { useMemo } from "react";
import { nichtZugeordnet } from "../identitaet1222.js";

/** La ligne sous la facette : ce qui n'est à aucun projet, tant que personne n'a tranché. */
export default function NichtZugeordnet({ week, projekte, tt = (x) => x }) {
  const n = useMemo(() => nichtZugeordnet(week, projekte), [week, projekte]);
  if (!n || !n.schichten) return null;
  const std = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(n.stunden);
  return <span className="wchip red" data-anker="woche-nicht-zugeordnet">{tt("nicht zugeordnet")}: {n.schichten} {tt(n.schichten === 1 ? "Schicht" : "Schichten")} · {std} {tt("Std.")}{n.ohneZeit ? ` · ${n.ohneZeit} ${tt("ohne Uhrzeit")}` : ""}</span>;
}
