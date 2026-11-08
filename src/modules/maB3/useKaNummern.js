// B3 · KA-<n> : die Nummern der Demands vom Server lesen (RPC kraftstoff_anfrage_nummern_lesen) und an die Anfragen hängen.
// Eine Anfrage ohne Nummer behält den Rückfall (kein « KA-… »). Demo / Palette : kein Serveraufruf (siehe anfrageNummernLesen).
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { anfrageNummernLesen } from "../kraftstoff/repository.js";

export function mitNummern(anfragen, map) {
  const m = map && typeof map === "object" ? map : {};
  return (anfragen || []).map((a) => (a && !a.nummer && typeof m[a.id] === "string" ? { ...a, nummer: m[a.id] } : a));
}

export default function useKaNummern(anfragen) {
  const ids = useMemo(() => (anfragen || []).filter((a) => a && a.id && !a.nummer).map((a) => a.id), [anfragen]);
  const q = useQuery({ queryKey: ["kraftstoff", "ka-nummern", ids.join(",")], queryFn: () => anfrageNummernLesen(ids), enabled: ids.length > 0, staleTime: 60000 });
  return useMemo(() => mitNummern(anfragen, q.data), [anfragen, q.data]);
}
