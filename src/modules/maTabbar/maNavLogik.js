// 08.11.2026 · LAUF 4 · B2 — la logique de la navigation MA (sans dessin) :
// onglets, teinte des pastilles, bureau ou téléphone, initiales du profil.
import { useEffect, useState } from "react";

/** La bascule de la ligne de montage (App.jsx L19914–L19919, diff dans
 *  docs/AUTOPILOT/VT2609/LAUF-4/MA-DESIGN-B2/APP-L19914-19919.diff) :
 *  true = la navigation de la palette (MaNav) ; false = REPLI sur l'ancienne
 *  barre, rendue exactement comme avant (mêmes pastilles, même classe). */
export const MA_NAV_NEU = true;

/** Ordre et libellés de la maquette ; l'onglet Team garde son id « chat ». */
export const MA_NAV_TABS = Object.freeze([
  ["heute", "Heute"], ["plan", "Plan"], ["stunden", "Stunden"],
  ["chat", "Team"], ["tank", "Tank"], ["material", "Material"],
]);

/** Pastille rouge (Plan, Team) ou or (Tank, Material), comme la maquette. */
export const pastilleKlasse = (id) => (id === "tank" || id === "material" ? "mx-bdg g" : "mx-bdg");

export const MA_NAV_BREIT = "(min-width: 1024px)";

/** Vrai au bureau. Sans fenêtre (rendu serveur, banc) : la barre du téléphone. */
export function useMaNavBreit(query = MA_NAV_BREIT) {
  const lies = () => (typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(query).matches : false);
  const [breit, setBreit] = useState(lies);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia(query);
    const an = () => setBreit(mq.matches);
    an();
    if (mq.addEventListener) { mq.addEventListener("change", an); return () => mq.removeEventListener("change", an); }
    mq.addListener(an); return () => mq.removeListener(an);
  }, [query]);
  return breit;
}

/** Les initiales du bloc profil (maquette : « 13 » pour MA-13). */
export function profilKuerzel(name) {
  const s = String(name || "").trim();
  const ziffern = s.match(/(\d+)\s*$/);
  if (ziffern) return ziffern[1].slice(-2);
  return s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join("").toUpperCase() || "?";
}
