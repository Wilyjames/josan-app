// ============================================================
//  23.12 — LA PRÉVISION SE REFAIT QUAND LE DOSSIER ARRIVE (constat de RECETTE, « 32 von 35 » au lieu de « 5 von 35 »).
//  Le Vorausblick de la Lage calcule une fois, puis toutes les 5 minutes. Le dossier du personnel arrivé juste après
//  ne changeait rien : le nombre faux restait sous le menu de chaque écran. Ici : tant que la prévision dit qu'il lui
//  manque les Nachweise, on la refait dès qu'ils sont là, même si la personne a déjà quitté la Lage.
// ============================================================
import { useEffect, useRef, useState } from "react"; import { ladenNachDerLage } from "../../../lib/nachDerLage.js";
import { q2An } from "./schalter.js";
import { vorausblickLetzter, vorausblickMelden, vorausAbonnieren } from "./bandPrognose.js";
import { planWochenFehlen } from "../../../lib/planUngelesen.js";
import { medizinOffen, medizinVorab } from "../../verwaltung/medizinUrteil.js";

/** Manque-t-il encore les Nachweise à ce résultat ? (« gesperrt » : ce profil ne les aura jamais, rien à refaire.) */
export const nochOffen = (r) => { const g = r && r.abdeckung && r.abdeckung.grund; return g === "laedt" || g === "fehler"; };
/** Le dossier est-il là ? */
export const dossierDa = (vw) => !!vw && !vw.laedt && !vw.lesefehler;

/** MA-3 24.12 : calculée pendant que le Wochenplan n'était pas lu ? Elle disait « der Wochenplan ist nicht geladen » pour toujours, plan revenu ou non. */
export const planFehlte = (r) => !!(r && r.abdeckung && r.abdeckung.stand === "nicht_gemessen" && !r.abdeckung.grund);

/** Faut-il (re)faire la prévision ? Le dossier est là, et le dernier résultat manque, attendait les Nachweise, ou attendait le plan qui est revenu. */
export const nachholenNoetig = (letzter, bereit, planDa = false) => !!bereit && (!letzter || nochOffen(letzter.r) || (planDa && planFehlte(letzter.r)));

export async function fabrikenLaden() {
  const [{ bedarfsprognose }, { ablaufVorschau }, { vorausblickRechnen }] = await Promise.all([
    import("../../../lib/bedarfsprognose.js"), import("../../../lib/vorschauAblauf.js"), import("../etape6/components/Vorausblick.jsx")]);
  return { rechnen: vorausblickRechnen, f: { prognose: bedarfsprognose, vorschau: ablaufVorschau } };
}
/** Refait la prévision et la dépose ; ce que la Lage avait calculé d'autre (LV …) reste. Rend true si un nombre est posé. */
export async function nachholen(lesen, { lebt = () => true, fabriken = fabrikenLaden } = {}) {
  const { rechnen, f } = await fabriken();
  const r = await medizinVorab(() => rechnen(lesen(), f));
  if (!lebt()) return false;
  const l = vorausblickLetzter();
  if (nochOffen(r)) { if (!l || (nochOffen(l.r) && l.r.abdeckung.grund !== r.abdeckung.grund)) vorausblickMelden({ ...((l && l.r) || {}), ...r }); return false; }   // R24 : la bande dit « wird geladen », plus « noch nicht berechnet »
  vorausblickMelden({ ...((l && l.r) || {}), ...r });
  return true;
}

export function useVorausNachholen(q, an = true) {
  const ref = useRef(q);
  useEffect(() => { ref.current = q; });
  const [stand, neu] = useState(0);
  useEffect(() => vorausAbonnieren(() => neu((n) => n + 1)), []);
  const planDa = !!(q && Array.isArray(q.weeks) && q.weeks.length) && !planWochenFehlen(q.weeks), planVersucht = useRef(false);
  useEffect(() => { if (!planDa) planVersucht.current = false; }, [planDa]);
  const bereit = an && q2An() && dossierDa(q && q.vw) && !medizinOffen();
  useEffect(() => {
    const l = vorausblickLetzter();
    if (!nachholenNoetig(l, bereit, planDa && !planVersucht.current)) return undefined;
    let lebt = true;
    const t = setTimeout(() => { if (planDa) planVersucht.current = true; nachholen(() => ref.current, { lebt: () => lebt }).catch((e) => console.warn("[prognose] nachholen", e)); }, l ? 0 : 1200);   // jamais avant le premier dessin de l'écran
    return () => { lebt = false; clearTimeout(t); };
  }, [bereit, planDa, stand, q && q.sd, q && q.antraege, q && q.qualis, q && q.verf, q && q.vw && q.vw.maDokumente]);   // eslint-disable-line react-hooks/exhaustive-deps -- R24 : une source tombée puis revenue refait la prévision
  useEffect(() => tagesLaufTakt(() => ref.current), []);   // FONCTIONS-1 25.12 : le travail du jour de la Leitung, quel que soit l'écran
}

/** FONCTIONS-1 25.12 — semaine close, prévision et photographie du jour : elles ne partaient que si la Lage ou la Diagnose était ouverte (tagesLauf1225.js juge s'il reste quelque chose). */
export const TAGES_START_MS = 25000, TAGES_TAKT_MS = 10 * 60 * 1000;
export function tagesLaufTakt(lesen, { laden = () => ladenNachDerLage(() => import("../leitstand/tagesLauf1225.js")), sichtbar = () => typeof document === "undefined" || document.visibilityState !== "hidden" } = {}) {
  const los = () => { if (sichtbar()) laden().then((m) => m.tagesLauf(lesen)).catch((e) => console.warn("[zwilling] Tageslauf", e)); };
  const t = setTimeout(los, TAGES_START_MS), i = setInterval(los, TAGES_TAKT_MS);
  return () => { clearTimeout(t); clearInterval(i); };
}
