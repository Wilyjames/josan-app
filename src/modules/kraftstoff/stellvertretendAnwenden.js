// ============================================================
//  B4 (M3 t39p/t40p, 29.11.2026) — « ERSETZEN » (sans Teilannahme) ET « ENTFERNEN » D'UN TANKBELEG STELLVERTRETEND,
//  le calcul seul. Hier, belegStellvertretend.js écrivait state:fuelreq lui-même (sSeriell + sSet), HORS de toute porte
//  déclarée : la matrice d'écriture recalculée depuis le code (bugs947 l15 ⑥, w4 r31 ⑤) écartait donc la clé entière.
//  L'écriture passe maintenant par la porte `belegStellvertretendAnwenden` de kraftstoffRepository (torWache
//  « kraftstoff », la même que `belegEinreichen` du « hochladen » stellvertretend) ; ce module ne fait que CALCULER,
//  octet pour octet ce que faisait le geste d'hier. Pure, sans import.
// ============================================================

/** Rend l'état suivant de state:fuelreq : le Beleg de la transaction remplacé (ersetzen) ou archivé (entfernen), avec
 *  la marque `stellvertretend` et l'archive des fichiers d'avant ; pour « entfernen », l'Anfrage « beleg_erhalten » revient
 *  à « ausgezahlt ». Les autres champs de l'état restent tels quels. Sans Beleg pour la transaction : lève. */
export function stellvertretendAnwenden(S0, { aktion, transaktionId, anfrageId = null, dateiId = null, sha256 = null, marke, protokoll }) {
  const S = S0 || {};
  const belege = Array.isArray(S.belege) ? S.belege : [];
  const alt = belege.find((b) => b && b.transaktionId === transaktionId);
  if (!alt) throw new Error("Kein Tankbeleg zu dieser Transaktion");
  const altDateien = (alt.dateien && alt.dateien.length ? alt.dateien : [alt.dateiId]).filter(Boolean);
  const archiv = altDateien.map((d) => ({ dateiId: d, am: protokoll.am, grund: protokoll.grund, protokollId: protokoll.id, aktion }));
  const neu = aktion === "ersetzen"
    ? { ...alt, dateiId, dateien: [dateiId], dateienSha256: [sha256], stellvertretend: marke, ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv] }
    : { ...alt, dateiId: null, dateien: [], status: "fehlt", stellvertretend: { ...marke, entfernt: true }, ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv] };
  return { ...S, belege: belege.map((b) => (b === alt ? neu : b)),
    anfragen: aktion === "entfernen" && Array.isArray(S.anfragen) ? S.anfragen.map((a) => (a && a.id === anfrageId && a.status === "beleg_erhalten" ? { ...a, status: "ausgezahlt" } : a)) : S.anfragen };
}
