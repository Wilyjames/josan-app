// M3.perf-stamm (11.11.2026) — le monde du tiroir 🔗 (VerbundenTiroir.jsx), sans DOM.
/** Le monde de base (sans lohnabzuege) + les Lohnabzüge ouverts une fois lus ; en lecture : absents (jamais un zéro non lu). */
export function weltMitAbzuegen(welt, vb) {
  if (!vb || vb.laedt || !Array.isArray(vb.offen)) return welt;
  return { ...welt, lohnabzuege: vb.offen };
}
