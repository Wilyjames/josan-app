// ZWILLING NEU — le crochet des écrans : const liste = useListe(profil). La file de l'app tout de suite, les cas calculés dès qu'ils sont là, puis en direct.
import { useEffect, useMemo, useReducer, useState } from "react";
import { useLadephase } from "../../../lib/ladephase.js";
import { KONTO_EREIGNIS } from "../../smart/auftragRepository.js";
import { zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { berechnetGeteilt } from "./faelle.js";
import { listeAusApp } from "./teile.js";

/** Le moteur et le client de l'app arrivent dans leur propre morceau, après l'écran : la première image n'attend pas ce code. */
const ausDerApp = (profil) => import("./anschluss.js").then((m) => m.berechnetPorten(profil));
const WARTET = Object.freeze({ FAELLE: null, DRAN: null, gelesen: null, frisch: false, rechnet: true });

/** `dazu` : ce que l'écran donne lui-même (MA, SPAETER), stable d'un rendu à l'autre ; `porten` : les bancs. */
export function useListe(profil, { personId = null, dazu = null, porten = ausDerApp } = {}) {
  const [n, neu] = useReducer((x) => x + 1, 0), [q, setQ] = useState(null), buero = !!profil && profil !== "mitarbeiter", start = useLadephase();
  useEffect(() => zustandAbonnieren(neu), []);
  // les « Später » du compte arrivent après la première image
  useEffect(() => { window.addEventListener(KONTO_EREIGNIS, neu); return () => window.removeEventListener(KONTO_EREIGNIS, neu); }, []);
  // « heute » et les échéances avancent avec l'heure, même sans rien de neuf
  useEffect(() => { const t = setInterval(neu, 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (!buero) return undefined;
    let lebt = true, B = null;
    Promise.resolve(porten(profil)).then((x) => { if (!lebt) return; B = berechnetGeteilt(x); const zeig = () => { if (lebt) setQ({ profil, ...B.stand() }); }; B.abonnieren(zeig); zeig(); })
      .catch((e) => { console.warn("[zwilling-neu] berechnete Fälle:", String((e && e.message) || e).slice(0, 200)); if (lebt) setQ({ profil, ...WARTET, rechnet: false }); });
    return () => { lebt = false; if (B) B.halt(); };
  }, [profil, buero, porten]);
  const b = q && q.profil === profil ? q : buero ? WARTET : null;   // un autre profil : rien de l'ancien
  return useMemo(() => { void n; return listeAusApp(profil, { personId, dazu: { ...(b && b.FAELLE ? { FAELLE: b.FAELLE } : {}), ...(b && b.DRAN ? { DRAN: b.DRAN } : {}), ...(b ? { BERECHNET: { gelesen: b.gelesen, frisch: b.frisch, rechnet: b.rechnet } } : {}), START: start, ...(dazu || {}) } }); }, [profil, personId, dazu, b, n, start]);
}
