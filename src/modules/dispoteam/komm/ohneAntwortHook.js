// A5-MITTEILUNGEN 23.12.2026 — ce que Team › Chats montre sous komm:ohne_antwort_1223 (ohneAntwort.js). Éteinte : `zeilen` tel quel.
import { useMemo } from "react";
import { ohneAntwort, ohneAntwortAn } from "./ohneAntwort.js";

const keine = () => null;
/** { wartet : la liste ou null, von(id) : la ligne d'un fil, sicht : les lignes à montrer }. Le nombre dit = les lignes montrées : un fil archivé n'y est pas. */
export function useOhneAntwort({ msgs, themen, weeks, jetzt, alle, zeilen, filter }) {
  const an = ohneAntwortAn();
  return useMemo(() => {
    if (!an || !Array.isArray(msgs)) return { wartet: null, von: keine, sicht: zeilen };
    const da = new Map((alle || []).filter((z) => !z.archiviert).map((z) => [z.id, z]));
    const wartet = ohneAntwort(msgs, { themen, weeks, now: new Date(jetzt) }).filter((x) => da.has(x.id)), je = new Map(wartet.map((x) => [x.id, x]));
    return { wartet, von: (id) => je.get(id) || null, sicht: filter === "wartet" ? wartet.map((x) => da.get(x.id)) : zeilen };
  }, [an, msgs, themen, weeks, jetzt, alle, zeilen, filter]);
}
