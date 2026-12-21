// VERNETZUNG V4 (17.12.2026) — aides pures de l'écran « Ketten » (KettenRegler.jsx).
/** Le premier membre d'une chaîne : celui qui n'a pas de prédécesseur dans la chaîne (sinon le premier par id). */
export function ketteKopf(glieder) { return glieder.find((g) => !g.von.length) || glieder[0]; }
/** Le niveau de chaîne affiché : la valeur commune des lignes « kette » des membres hors paie, sinon null (« gemischt »). */
export function ketteStufe(glieder, stufen) {
  const w = new Set(glieder.filter((g) => !g.paie).map((g) => (stufen[g.id] && stufen[g.id].quelle === "kette" ? stufen[g.id].stufe : null)));
  return w.size === 1 ? [...w][0] : null;
}
