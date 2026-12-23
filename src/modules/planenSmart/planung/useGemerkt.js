// S6-PLANEN — les variantes gardées de la semaine affichée (mémoire de session, vergleich.js).
import { useState } from "react";
import { gemerkteVarianten, varianteMerken, varianteVergessen } from "./vergleich.js";

export function useGemerkt(week) {
  const [, neu] = useState(0), tag = week ? week.tag : null;
  return { liste: gemerkteVarianten(tag), merken: (x) => { varianteMerken(week, x, Date.now()); neu((n) => n + 1); }, weg: (id) => { varianteVergessen(tag, id); neu((n) => n + 1); } };
}
