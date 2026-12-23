// ZWILLING NEU — le crochet des écrans : const liste = useListe(profil). La file de l'app tout de suite, les cas calculés dès qu'ils sont là, puis en direct.
import { useEffect, useMemo, useReducer, useState } from "react";
import { zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { berechnetNeu } from "./faelle.js";
import { listeAusApp } from "./teile.js";
import { berechnetPorten } from "./anschluss.js";

/** `dazu` : ce que l'écran donne lui-même (MA, SPAETER), stable d'un rendu à l'autre ; `porten` : les bancs. */
export function useListe(profil, { personId = null, dazu = null, porten = berechnetPorten } = {}) {
  const [n, neu] = useReducer((x) => x + 1, 0), [q, setQ] = useState(null), buero = !!profil && profil !== "mitarbeiter";
  useEffect(() => zustandAbonnieren(neu), []);
  // « heute » et les échéances avancent avec l'heure, même sans rien de neuf
  useEffect(() => { const t = setInterval(neu, 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (!buero) return undefined;
    const B = berechnetNeu(porten(profil)), zeig = () => setQ({ profil, ...B.stand() }); const ab = B.abonnieren(zeig); zeig();
    return () => { ab(); B.halt(); };
  }, [profil, buero, porten]);
  const b = q && q.profil === profil ? q : null;   // un autre profil : rien de l'ancien
  return useMemo(() => { void n; return listeAusApp(profil, { personId, dazu: { ...(b && b.FAELLE ? { FAELLE: b.FAELLE } : {}), ...(b && b.DRAN ? { DRAN: b.DRAN } : {}), ...(b ? { BERECHNET: { gelesen: b.gelesen, frisch: b.frisch, rechnet: b.rechnet } } : {}), ...(dazu || {}) } }); }, [profil, personId, dazu, b, n]);
}
