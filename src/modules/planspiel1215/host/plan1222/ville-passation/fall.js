// PLANSPIEL 1222 · ville-passation (K5) — feuille sans import : le repère d'une Schicht dans le journal des décisions.
const txt = (v) => (v == null ? "" : String(v)).trim();
/** La Schicht d'un pas de la main : « semaine_bloc_jour_ligne » ; un geste sur toute la semaine (Plan senden) : la semaine seule ; sinon null. Aucun nom. */
export function fallVon(aktion) {
  const w = (aktion && aktion.werte) || {}; if (!txt(w.weekTag)) return null;
  return [w.block, w.tag, w.pi].every((x) => Number.isInteger(Number(x)) && txt(x) !== "") ? `${txt(w.weekTag)}_${Number(w.block)}_${Number(w.tag)}_${Number(w.pi)}` : w.block === undefined && w.pi === undefined ? txt(w.weekTag) : null;
}
