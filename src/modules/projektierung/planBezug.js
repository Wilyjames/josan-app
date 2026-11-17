// ============================================================
//  PROJEKTIERUNG · LES PLANS QUI VONT ENSEMBLE (pur)
//
//  Demande du propriétaire, 17.11.2026 : « sur les screenshots tu vois quels
//  documents vont ensemble ». Le Sicherungsplan « Auf- und Abbau Feste
//  Absperrung » cite en 1.7 (Weitere Angaben) le numéro du plan des travaux
//  qu'il sert. La lecture élargie le relève (siplaModell.js,
//  `kopf.bezugPlaene`), la ligne d'index le porte (dossier.js kopfAngaben),
//  et ce fichier en fait le lien dans les deux sens :
//    · `zu`  : les plans que CE plan cite ;
//    · `von` : les plans qui citent CE plan.
//  Un plan cité qui n'a pas de dossier reste nommé, sans lien (`id: null`).
//  Rien n'est écrit : le lien se recalcule de la liste à chaque affichage.
// ============================================================

const gross = (n) => String(n || "").toUpperCase();

/**
 * @param {Array<{id:string, nummer:string, bezugPlaene?:string[]}>} zeilen  les lignes d'index
 * @returns {Map<string,{zu:Array<{nummer:string,id:string|null}>, von:Array<{nummer:string,id:string}>}>}  par id de dossier
 */
export function planBezuege(zeilen) {
  const liste = Array.isArray(zeilen) ? zeilen.filter((z) => z && z.id) : [];
  const nachNummer = new Map();
  for (const z of liste) if (z.nummer && !nachNummer.has(gross(z.nummer))) nachNummer.set(gross(z.nummer), z);
  const aus = new Map(liste.map((z) => [z.id, { zu: [], von: [] }]));
  for (const z of liste) {
    for (const roh of Array.isArray(z.bezugPlaene) ? z.bezugPlaene : []) {
      const nummer = gross(roh);
      if (!nummer || nummer === gross(z.nummer)) continue;
      const ziel = nachNummer.get(nummer) || null;
      const eigen = aus.get(z.id);
      if (!eigen.zu.some((e) => e.nummer === nummer)) eigen.zu.push({ nummer, id: ziel ? ziel.id : null });
      if (ziel && !aus.get(ziel.id).von.some((e) => e.id === z.id)) aus.get(ziel.id).von.push({ nummer: gross(z.nummer), id: z.id });
    }
  }
  return aus;
}

/** Le lien d'UN dossier ; sans lien : deux listes vides. */
export function planBezug(zeilen, id) {
  return planBezuege(zeilen).get(id) || { zu: [], von: [] };
}
