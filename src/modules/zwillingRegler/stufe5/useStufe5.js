// ============================================================
//  Z1 · A5 (13.12.2026) — Stufe 5 : la lecture des lignes à seuil (clé zwilling:stufe5_1213) et la marche 5.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { stufe5An, stufe5Porten } from "./stand.js"; import { einstellungNachlesen } from "../leitstand/einstellungSofort1225.js";

/** Les lignes à seuil, par id ; null si la clé est éteinte (rien n'est lu). */
export function useStufe5(rpc) {
  const an = stufe5An();
  const P5 = useMemo(() => (an ? stufe5Porten(rpc) : null), [an, rpc]);
  const [d, setD] = useState(null);
  const holen = useCallback(async () => { if (P5) setD(await P5.lesen()); }, [P5]);
  useEffect(() => {
    if (!P5) return undefined;
    let lebt = true;
    Promise.resolve(P5.lesen()).then((r) => { if (lebt) setD(r); }, () => { if (lebt) setD({ fehler: true, code: "" }); });
    return () => { lebt = false; };
  }, [P5]);
  useEffect(() => (P5 ? einstellungNachlesen(() => P5.lesen(), setD) : undefined), [P5]);   // REGLER-100 (25.12.) : réglé ailleurs → relu ici
  return useMemo(() => {
    if (!P5) return null;
    const zeilen = d && !d.fehler && Array.isArray(d.zeilen) ? d.zeilen : [];
    return { P5, holen, je: Object.fromEntries(zeilen.map((z) => [z.id, z])), darfSetzen: !!(d && d.darf_setzen), darfZurueck: !!(d && d.darf_zurueck) };
  }, [P5, d, holen]);
}

/** La marche 5 est-elle cliquable pour cette ligne ? */
export function stufe5Frei(s5, z) {
  if (!s5 || !z || !s5.je[z.id]) return false;
  const g = s5.je[z.id].grenzen;
  return z.stufe === 4 && ((z.verlauf && z.verlauf.erlaubt) || 2) >= 4 && !!(g && g.min != null);
}

