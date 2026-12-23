// ============================================================
//  23.12 — LA PRÉVISION SE REFAIT QUAND LE DOSSIER ARRIVE (constat de RECETTE, « 32 von 35 » au lieu de « 5 von 35 »).
//  Le Vorausblick de la Lage calcule une fois, puis toutes les 5 minutes. Le dossier du personnel arrivé juste après
//  ne changeait rien : le nombre faux restait sous le menu de chaque écran. Ici : tant que la prévision dit qu'il lui
//  manque les Nachweise, on la refait dès qu'ils sont là, même si la personne a déjà quitté la Lage.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { q2An } from "./schalter.js";
import { vorausblickLetzter, vorausblickMelden, vorausAbonnieren } from "./bandPrognose.js";
import { medizinOffen, medizinVorab } from "../../verwaltung/medizinUrteil.js";

/** Manque-t-il encore les Nachweise à ce résultat ? (« gesperrt » : ce profil ne les aura jamais, rien à refaire.) */
export const nochOffen = (r) => { const g = r && r.abdeckung && r.abdeckung.grund; return g === "laedt" || g === "fehler"; };
/** Le dossier est-il là ? */
export const dossierDa = (vw) => !!vw && !vw.laedt && !vw.lesefehler;

/** Faut-il (re)faire la prévision ? Le dossier est là, et le dernier résultat manque ou attendait les Nachweise. */
export const nachholenNoetig = (letzter, bereit) => !!bereit && (!letzter || nochOffen(letzter.r));

async function fabrikenLaden() {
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
  const bereit = an && q2An() && dossierDa(q && q.vw) && !medizinOffen();
  useEffect(() => {
    const l = vorausblickLetzter();
    if (!nachholenNoetig(l, bereit)) return undefined;
    let lebt = true;
    const t = setTimeout(() => { nachholen(() => ref.current, { lebt: () => lebt }).catch((e) => console.warn("[prognose] nachholen", e)); }, l ? 0 : 1200);   // jamais avant le premier dessin de l'écran
    return () => { lebt = false; clearTimeout(t); };
  }, [bereit, stand, q && q.sd, q && q.antraege, q && q.qualis, q && q.verf, q && q.vw && q.vw.maDokumente]);   // eslint-disable-line react-hooks/exhaustive-deps -- R24 : une source tombée puis revenue refait la prévision
}
