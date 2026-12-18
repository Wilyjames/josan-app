// ============================================================
//  VITESSE 3 · 18.12.2026 — perf:start_schlank_1218 : le démarrage ne tire plus ce qui n'est pas à l'écran.
//  Clé CLIENT, lue par perfSchalterAn() (src/lib/imLeerlauf.js). Fiche : docs/schalter/perf-start-schlank-1218.md.
//  AUS (défaut) : chaque fonction rend exactement le chemin d'hier (BeiSicht rend ses enfants tels quels).
//  AN :
//   · BeiSicht : l'enfant n'est monté que lorsque sa place est dans la fenêtre (IntersectionObserver) ET que le
//     démarrage est fini (première action de la personne, ou nachDerWelle). Sert à
//     la vue Planspiel « Ausnahmen » en bas de la Lage : son morceau (spaet + geteilt-spaet, ≈ 790 Ko bruts) et
//     ses lectures ne partent plus au démarrage, mais quand on fait défiler jusqu'à elle.
//   · gleicheLesung.js : une lecture identique encore en vol est partagée (pas de cache, toute écriture vide la table).
//   · nachDerWelle : un préchargement attend la fin du démarrage (document chargé, puis SCHLANK_WARTE_MS, puis repos).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { perfSchalterAn } from "./imLeerlauf.js";
import { gleicheLesungEinbauen } from "./gleicheLesung.js";

export const START_SCHLANK_SCHALTER = "perf:start_schlank_1218";
export const SCHLANK_WARTE_MS = 30000;

export function startSchlankAn() { return perfSchalterAn(START_SCHLANK_SCHALTER); }

// (b) UNE lecture en vol, jamais deux (src/lib/gleicheLesung.js) : posée au chargement de ce module (App.jsx le charge au
// démarrage par kraftstoffVorladen.js) ; la clé est lue à chaque requête — AUS : la fonction d'origine, appelée telle quelle.
if (import.meta.env?.MODE !== "test") gleicheLesungEinbauen(startSchlankAn);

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

// Le démarrage est « fini » à la première action de la personne (défilement, clic, touche) ou après la vague
// (nachDerWelle). Sans cette porte, la place vide de la vue est à l'écran au premier rendu (la Lage n'a pas encore
// ses données) : l'observateur la verrait tout de suite et le morceau partirait au démarrage quand même (mesuré).
let vorbei = false; const warten = new Set(); let gelauscht = false;
const EREIGNISSE = ["scroll", "wheel", "pointerdown", "keydown", "touchstart"];
function startVorbei() {
  if (vorbei) return; vorbei = true;
  if (typeof window !== "undefined" && window.removeEventListener) for (const e of EREIGNISSE) window.removeEventListener(e, startVorbei, true);
  for (const f of [...warten]) f(); warten.clear();
}
function nachStart(f) {
  if (vorbei) { f(); return () => {}; }
  warten.add(f);
  if (!gelauscht) { gelauscht = true; if (typeof window !== "undefined" && window.addEventListener) for (const e of EREIGNISSE) window.addEventListener(e, startVorbei, { capture: true, passive: true }); nachDerWelle(startVorbei); }
  return () => warten.delete(f);
}
/** Pour les bancs. */
export function _startVorbeiVergessen() { vorbei = false; gelauscht = false; warten.clear(); }

function Sicht({ children }) {
  const ref = useRef(null);
  const [da, setDa] = useState(() => typeof IntersectionObserver !== "function");
  const [bereit, setBereit] = useState(() => vorbei);
  useEffect(() => (bereit ? undefined : nachStart(() => setBereit(true))), [bereit]);
  useEffect(() => {
    if (da || !bereit || !ref.current) return undefined;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setDa(true); io.disconnect(); } }, { rootMargin: "200px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [da, bereit]);
  return da ? children : <div ref={ref} aria-hidden="true" data-schlank="wartet" />;
}

/** AUS : les enfants, tels quels. AN : montés à la vue. */
export function BeiSicht({ children }) {
  return startSchlankAn() ? <Sicht>{children}</Sicht> : children;
}
