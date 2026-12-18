// ============================================================
//  VITESSE 3 · 18.12.2026 — perf:start_schlank_1218 : le démarrage ne tire plus ce qui n'est pas à l'écran.
//  Clé CLIENT, lue par perfSchalterAn() (src/lib/imLeerlauf.js). Fiche : docs/schalter/perf-start-schlank-1218.md.
//  AUS (défaut) : chaque fonction rend exactement le chemin d'hier (BeiSicht rend ses enfants tels quels).
//  AN :
//   · BeiSicht : l'enfant n'est monté que lorsque sa place entre dans la fenêtre (IntersectionObserver). Sert à
//     la vue Planspiel « Ausnahmen » en bas de la Lage : son morceau (spaet + geteilt-spaet, ≈ 790 Ko bruts) et
//     ses lectures ne partent plus au démarrage, mais quand on fait défiler jusqu'à elle.
//   · nachDerWelle : un préchargement attend la fin du démarrage (document chargé, puis SCHLANK_WARTE_MS, puis repos).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { perfSchalterAn } from "./imLeerlauf.js";

export const START_SCHLANK_SCHALTER = "perf:start_schlank_1218";
export const SCHLANK_WARTE_MS = 30000;

export function startSchlankAn() { return perfSchalterAn(START_SCHLANK_SCHALTER); }

/** Lance `fn` après le démarrage : `load`, puis `warte` ms, puis un vrai repos (requestIdleCallback sans délai forcé). */
export function nachDerWelle(fn, warte = SCHLANK_WARTE_MS) {
  const w = typeof window !== "undefined" ? window : null;
  const d = typeof document !== "undefined" ? document : null;
  const los = () => { try { fn(); } catch { /* un préchargement ne casse jamais l'app */ } };
  if (!w || !d) { los(); return () => {}; }
  let t = null; let aus = false;
  const ruhig = () => { if (aus) return; if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(los); else los(); };
  const warten = () => { t = setTimeout(ruhig, warte); };
  if (d.readyState === "complete") warten(); else w.addEventListener("load", warten, { once: true });
  return () => { aus = true; if (t) clearTimeout(t); };
}

function Sicht({ children }) {
  const ref = useRef(null);
  const [da, setDa] = useState(() => typeof IntersectionObserver !== "function");
  useEffect(() => {
    if (da || !ref.current) return undefined;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setDa(true); io.disconnect(); } }, { rootMargin: "200px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [da]);
  return da ? children : <div ref={ref} aria-hidden="true" data-schlank="wartet" />;
}

/** AUS : les enfants, tels quels. AN : montés à la vue. */
export function BeiSicht({ children }) {
  return startSchlankAn() ? <Sicht>{children}</Sicht> : children;
}
