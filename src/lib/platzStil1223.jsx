// CSS-BUERO (23.12.2026) — « Kosten & Erlöse » : la carte de la Wirtschaftlichkeit vient d'un morceau chargé à la demande. Tant que
// ni elle ni son cadre (ZvhPlatz.jsx) ne sont là, l'écran garde leur place ; sinon toute la page descendait de 616 à la première visite.
// Clé zwilling:modul_verhalten_1213 absente (la carte ne viendra pas) : null, aucun nœud. Posé par le fil d'Ariane avec css:neu_unten_1221.
// La clé se lit dans la carte pure (schalterKarte.js) : verhalten/schalter.js passe par backendFlag.js, qui amenait la paie dans chaque écran V2.
import { schalterAn } from "./schalterKarte.js";

const modulVerhaltenAn = () => { try { return schalterAn("zwilling:modul_verhalten_1213") === true; } catch { return false; } };

export const PLATZ_CSS = "@media screen and (min-width:768px){.content>.co-finanzen:not(:has(>.zvh,>.zvh-platz)){padding-top:616px}}"
  + "@media screen and (max-width:767.98px){.content>.co-finanzen:not(:has(>.zvh,>.zvh-platz)){padding-top:min(616px,85svh)}}";   // téléphone : un écran de place (CSS-TELEFON, 24.12)
export function platzStil({ an = modulVerhaltenAn } = {}) { return an() ? <style data-platz="">{PLATZ_CSS}</style> : null; }
