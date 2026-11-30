// ============================================================
//  MOBIL-B (30.11.2026) · P2-8 — LA SEMAINE (KW) SANS `type="week"`.
//
//  iOS Safari (et Safari, Firefox de bureau) ne connaissent pas
//  `<input type="week">` : le champ y devient un texte nu où il faut taper
//  « 2026-W48 » à la main. Le filtre « Woche (KW) » du Verlauf passe à deux
//  listes de la maison (JosanWahl, `jw-knopf`) : l'ANNÉE ISO et le NUMÉRO.
//  La valeur reste exactement celle d'un champ semaine, « AAAA-Www » : tout ce
//  qui la lit (`verlaufSpanne`, `isoWochenWert`) ne change pas.
// ============================================================

/** « 2026-W48 » → { jahr: 2026, kw: 48 } ; autre chose → null. */
export function kwTeile(wert) {
  const m = /^(\d{4})-W(\d{1,2})$/i.exec(String(wert || "").trim());
  if (!m) return null;
  const jahr = Number(m[1]), kw = Number(m[2]);
  return kw >= 1 && kw <= 53 ? { jahr, kw } : null;
}

/** { jahr, kw } → « AAAA-Www », la forme d'un `<input type="week">`. */
export function kwWert(jahr, kw) {
  return `${String(jahr).padStart(4, "0")}-W${String(kw).padStart(2, "0")}`;
}

/** Le nombre de KW de l'année ISO `jahr` : 53 quand le 28 décembre tombe en
 *  KW 53 (année commençant un jeudi, ou bissextile commençant un mercredi). */
export function kwAnzahl(jahr) {
  const d = new Date(Date.UTC(Number(jahr), 11, 28));
  if (isNaN(d)) return 52;
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const w1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d - w1) / 86400000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
}

/** Les années proposées : de `heuteJahr - 5` à `heuteJahr + 1`, plus l'année
 *  choisie si elle en sort (une valeur venue d'ailleurs ne disparaît pas). */
export function kwJahre(heuteJahr, gewaehlt = null) {
  const h = Number(heuteJahr);
  const liste = [];
  for (let j = h + 1; j >= h - 5; j -= 1) liste.push(j);
  if (gewaehlt != null && Number.isFinite(Number(gewaehlt)) && !liste.includes(Number(gewaehlt))) liste.push(Number(gewaehlt));
  return liste.sort((a, b) => b - a);
}

/** L'année change : la KW reste, bornée au nombre de KW de la nouvelle année. */
export function kwJahrWechseln(wert, jahr) {
  const t = kwTeile(wert);
  const kw = Math.min(t ? t.kw : 1, kwAnzahl(jahr));
  return kwWert(jahr, kw);
}
