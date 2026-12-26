// ZWILLING NEU — le crochet des écrans : const liste = useListe(profil). La file de l'app tout de suite, les cas calculés dès qu'ils sont là, puis en direct.
import { useEffect, useMemo, useReducer, useState } from "react";
import { ladenNachWily } from "../../../lib/nachDerLage.js";
import { useLadephase } from "../../../lib/ladephase.js";
import { queryClient } from "../../../data/queryClient.js";
import { KONTO_EREIGNIS } from "../../smart/auftragRepository.js";
import { messungIstGanz, zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { bestandNeu, FRIST_MS } from "./bestand.js";
import { berechnetGeteilt, gemerkt } from "./faelle.js";
import { werVon } from "./konto.js";
import { quellenBeobachten, quellenErwarten } from "./quellenStand.js";
import { ruheNeu } from "./ruhig.js";
import { tonVon } from "./ton.js";
import { listeAusApp } from "./teile.js";
import { zuwachs } from "./zuwachs.js";

/** Le moteur et le client de l'app arrivent dans leur propre morceau, après l'écran : la première image n'attend pas ce code. */
const ausDerApp = (profil) => ladenNachWily(() => import("./anschluss.js")).then((m) => m.berechnetPorten(profil));
const WARTET = Object.freeze({ FAELLE: null, DRAN: null, gelesen: null, frisch: false, rechnet: true });

/** `dazu` : ce que l'écran donne lui-même (MA, SPAETER), stable d'un rendu à l'autre ; `porten` : les bancs. */
export function useListe(profil, { personId = null, dazu = null, porten = ausDerApp } = {}) {
  const [n, neu] = useReducer((x) => x + 1, 0), [q, setQ] = useState(null), [ruhe] = useState(ruheNeu), [bestand] = useState(bestandNeu), buero = !!profil && profil !== "mitarbeiter", start = useLadephase();
  useEffect(() => zustandAbonnieren(neu), []);
  useMemo(() => { if (buero) quellenErwarten(profil); }, [profil, buero]);
  useEffect(() => (buero ? quellenBeobachten(profil, queryClient.getQueryCache(), () => { messungIstGanz(); neu(); }) : undefined), [profil, buero]);
  // les « Später » du compte arrivent après la première image
  useEffect(() => { window.addEventListener(KONTO_EREIGNIS, neu); return () => window.removeEventListener(KONTO_EREIGNIS, neu); }, []);
  // « heute » et les échéances avancent avec l'heure, même sans rien de neuf
  useEffect(() => { const t = setInterval(neu, 60000); return () => clearInterval(t); }, []);
  useEffect(() => { const t = setTimeout(neu, FRIST_MS + 50); return () => clearTimeout(t); }, [profil]);
  // revenu sur l'app après une pause : l'ordre du moment, la personne ne touchait rien
  useEffect(() => { const f = () => { ruhe.neu(); if (!document.hidden) neu(); }; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, [ruhe]);
  useEffect(() => {
    if (!buero) return undefined;
    let lebt = true, B = null;
    Promise.resolve(porten(profil)).then((x) => { if (!lebt) return; B = berechnetGeteilt(x); const zeig = () => { if (lebt) setQ({ profil, ...B.stand() }); }; B.abonnieren(zeig); zeig(); })
      .catch((e) => { console.warn("[zwilling-neu] berechnete Fälle:", String((e && e.message) || e).slice(0, 200)); if (lebt) setQ({ profil, ...WARTET, rechnet: false }); });
    return () => { lebt = false; if (B) B.halt(); };
  }, [profil, buero, porten]);
  const erst = useMemo(() => (buero ? gemerkt(werVon(profil)) || WARTET : null), [profil, buero]), b = q && q.profil === profil ? q : erst;   // un autre profil : rien de l'ancien
  const liste = useMemo(() => { void n; return listeAusApp(profil, { personId, dazu: { ...(b && b.FAELLE ? { FAELLE: b.FAELLE } : {}), ...(b && b.DRAN ? { DRAN: b.DRAN } : {}), ...(b ? { BERECHNET: { gelesen: b.gelesen, frisch: b.frisch, rechnet: b.rechnet } } : {}), START: start, ...(dazu || {}) } }); }, [profil, personId, dazu, b, n, start]);
  // `neue` : ce qui est arrivé sans place ; `neueZeigen()` : montrer l'ordre du moment (Karten.jsx, ZnNeue)
  const mehr = useMemo(() => (buero ? zuwachs.sieh(werVon(profil) || profil, liste) : null), [buero, profil, liste]);
  return useMemo(() => ({ zuwachs: mehr, ...(buero ? bestand.sieh(profil, ruhe.zeigen(profil, liste), undefined, (e) => tonVon(e) === "rot") : { ...liste, neue: 0 }), neueZeigen: () => { ruhe.neu(); neu(); } }), [ruhe, bestand, profil, buero, liste, mehr, n]);
}
