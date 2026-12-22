// PLANSPIEL · WIRTSCHAFT P1 (compte 4, 22.12.2026) — ce que l'écran des Mehrkosten lit et la recommandation revue. Clé planspiel:wirtschaft_1222 ;
// chargé par import() avec Mehrkosten.jsx, clé AN et droit aux montants seulement. LECTURE SEULE.
import { wirtschaftGemerkt } from "../../wirtschaftLesen1222.js";
import { empfehlen, optionKosten } from "./mehrkosten.js";
import { preiseGemerkt } from "./preise.js";

/** Tout ce que l'écran lit, une fois : les prix, puis les cartes de projet (budget). Le budget tombé n'empêche jamais les coûts. */
export async function geldLesen({ heute } = {}, { preise = preiseGemerkt, bild = wirtschaftGemerkt } = {}) {
  const [p, w] = await Promise.all([preise(), Promise.resolve().then(() => bild({ heute })).then((x) => (x && x.bild) || null, () => null)]);
  return { preise: p, karten: w && Array.isArray(w.projekte) ? w.projekte : null };
}
/** → { optionen (recommandation revue), grund, kosten: Map(id → coûts) } */
export function bewerten(b, optionen, geld, annahme) {
  const kosten = new Map(optionen.map((o) => [o.id, optionKosten(b, o.r, geld.preise, annahme)]));
  return { ...empfehlen(optionen, kosten), kosten };
}
