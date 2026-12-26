// JUMEAU-1 · 25.12.2026 — la ville couvre l'écran : « Mein Überblick » derrière elle se repose pour de vrai (clé planspiel:app_ruht_1223, la même que host/ruhe.js).
//  Le repos de lib/appRuht.js retarde le travail de l'app et le rattrape d'un coup ; mesuré au téléphone ralenti quatre fois : quatre fois 0,3 s de suite, pour des listes que personne ne voit.
//  Ici React garde l'écran tel quel (ce qui est ouvert, ce qui est écrit), arrête ses lectures et le laisse pour les moments libres. La ville se ferme : il est là, à la même hauteur, et se met à jour.
//  Clé éteinte, ou le module à trois onglets éteint : le même élément qu'hier.
import { Activity, useEffect, useLayoutEffect, useRef } from "react";
import { STADT, teilHoeren, teilLesen, useTeil, zwillingModulAn } from "../../../lib/zwillingModul1224.js";
import { schalterAn } from "../../../lib/schalterKarte.js";

const an = () => { try { return schalterAn("planspiel:app_ruht_1223") === true && zwillingModulAn(); } catch { return false; } };
/** Ce qui défile autour de l'écran : la page, ou la boîte de l'app */
const rolle = (el) => { for (let x = el && el.parentElement; x; x = x.parentElement) if (x.scrollTop > 0) return x; return null; };

const GRIFF = ["wheel", "touchstart", "pointerdown", "keydown"], HALTEN_MS = 1200;
/** Remet l'écran où l'œil l'avait laissé (`oben` = où il commençait ; l'en-tête de l'app part avec la ville et revient : un simple nombre de points serait faux de sa hauteur), sans glissement, et la tient pendant que l'écran reprend sa taille ; la personne touche à quelque chose : c'est elle qui décide. */
function halten(r, el, oben) {
  const bis = performance.now() + HALTEN_MS; let bild = 0;
  const aus = () => { cancelAnimationFrame(bild); GRIFF.forEach((n) => window.removeEventListener(n, aus, true)); };
  const hin = () => { const d = el.getBoundingClientRect().top - oben; if (Math.abs(d) > 1) r.scrollTo({ top: r.scrollTop + d, behavior: "instant" }); if (performance.now() < bis) bild = requestAnimationFrame(hin); else aus(); };
  GRIFF.forEach((n) => window.addEventListener(n, aus, { capture: true, passive: true })); hin();
  return aus;
}

function Dahinter({ children }) {
  const verdeckt = useTeil() === STADT, platz = useRef(null), stand = useRef(null);
  useEffect(() => teilHoeren(() => { if (teilLesen() !== STADT || stand.current || !platz.current) return; const el = platz.current.firstElementChild, r = el && rolle(el); stand.current = [r, el, r ? el.getBoundingClientRect().top : 0]; }), []);   // avant que l'écran ne se replie
  useLayoutEffect(() => { if (verdeckt || !stand.current) return undefined; const [r, el, oben] = stand.current; stand.current = null; return r && el.isConnected ? halten(r, el, oben) : undefined; }, [verdeckt]);
  return <div ref={platz} style={{ display: "contents" }}><Activity mode={verdeckt ? "hidden" : "visible"}>{children}</Activity></div>;
}
/** Autour de l'écran qui vit derrière la ville (MeinZwillingTor.jsx) */
export default function HinterStadt({ children }) { return an() ? <Dahinter>{children}</Dahinter> : children; }
