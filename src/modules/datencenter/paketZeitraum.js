// ============================================================
//  12.11.2026 · M1.ba-06 · BA06-B4 — UN KASTEN EST UNE SEMAINE.
//  Le Nachweis-Paket se prépare sur un Kasten : les Schichten d'une semaine.
//  Une période plus large (le mois ouvert) est réduite à ces jours. Cette
//  fonction dit la période réellement couverte quand le choix la dépasse,
//  pour que l'écran l'écrive au lieu de laisser croire au mois entier.
// ============================================================
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** { von, bis } couverts par le Kasten si la période choisie les dépasse, sinon null. */
export function kastenZeitraumHinweis(kasten, von, bis) {
  const tage = Object.values((kasten && kasten.tage) || {}).map((t) => String(t || "").slice(0, 10)).filter((t) => ISO.test(t)).sort();
  if (!tage.length || !ISO.test(String(von || "")) || !ISO.test(String(bis || ""))) return null;
  const k = { von: tage[0], bis: tage[tage.length - 1] };
  return (von < k.von || bis > k.bis) ? k : null;
}

/** BA06-B4 étape 2 (Wortlaut l.4188 : « par jour, par mois ou par an ») —
 *  les Kästen de la MÊME Baustelle (titel + A-Nummer) dont un jour tombe dans
 *  la période, dans l'ordre des jours. Le paquet les prend tous (`ziele`). */
export function kaestenImZeitraum(kaesten, gewaehlt, von, bis) {
  if (!gewaehlt || !ISO.test(String(von || "")) || !ISO.test(String(bis || ""))) return [];
  const tageVon = (k) => Object.values((k && k.tage) || {}).map((t) => String(t || "").slice(0, 10)).filter((t) => ISO.test(t)).sort();
  return (kaesten || [])
    .filter((k) => k && k.titel === gewaehlt.titel && String(k.anr || "") === String(gewaehlt.anr || ""))
    .filter((k) => tageVon(k).some((t) => t >= von && t <= bis))
    .sort((a, b) => (tageVon(a)[0] || "").localeCompare(tageVon(b)[0] || ""));
}
