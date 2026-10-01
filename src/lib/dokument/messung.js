// ============================================================
//  K3 · 01.10.2026 : LA MESURE DE L'UTILITÉ, ET LE BESOIN D'OCTETS.
//  (Concept Datencenter v3 §12 « La mesure » ; mission K3, livrable ⑥ :
//  « La mesure est un livrable, pas une annexe » ; « Une alerte ou un clic
//  accepté ne compte pas comme une résolution » ; §15 ⑦ : le magasin d'objets
//  se décide sur mesure.)
//
//  CE QUI SE MESURE AUJOURD'HUI, ET CE QUI NE SE MESURE PAS ENCORE. Chaque
//  indicateur rend un nombre QUAND la maison garde le fait qui le permet, et
//  `null` AVEC SA CAUSE sinon. Le délai jusqu'à la vérification d'une pièce,
//  par exemple, demande l'instant de la vérification : `state:dateien_status`
//  ne le garde pas. L'écrire « 0 » ou l'estimer serait un chiffre qui a l'air
//  d'un fait.
//
//  « RÉSOLU » VEUT DIRE MESURÉ : une proposition confirmée n'est pas un manque
//  résolu, une cloche lue non plus. Le compte des propositions distingue donc
//  confirmées, écartées (avec leur motif) et encore ouvertes, et ne prétend
//  rien sur la couverture.
//
//  Pur : aucune I/O ; l'instant vient de l'appelant.
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();
const nichtMessbar = (grund) => ({ wert: null, grund });

/**
 *  L'UTILITÉ.
 *    nutzenMessung({ register, zeiger, eintraege })
 *  Rend un objet d'indicateurs, chacun `{ wert, grund }` ou un compte.
 */
export function nutzenMessung({ register = null, zeiger = null, eintraege = null } = {}) {
  const fichen = Array.isArray(register) ? register : null;
  const z = Array.isArray(zeiger) ? zeiger : null;
  const offenJe = new Set((z || []).filter((x) => x && !x.geschlossenAm).map((x) => x.wurzel));
  const vorschlaege = (z || []).filter((x) => x && x.herkunft === "vorschlag");
  return {
    // Les pièces sans aucun Zeiger ouvert, sur le registre ET sur la lecture
    // (le registre ne porte encore qu'une partie des pièces).
    registerOhneZeiger: fichen && z ? { wert: fichen.filter((f) => !offenJe.has(f.wurzel)).length, von: fichen.length } : nichtMessbar("register_nicht_gelesen"),
    lesungOhneZeiger: Array.isArray(eintraege)
      ? { wert: eintraege.filter((e) => e && Array.isArray(e.zeiger) && !e.zeiger.some((x) => !x.geschlossenAm)).length,
        von: eintraege.length, unbekannt: eintraege.filter((e) => e && e.zeiger == null).length }
      : nichtMessbar("lesung_nicht_gelesen"),
    vorschlaege: z ? {
      gesamt: vorschlaege.length,
      bestaetigt: vorschlaege.filter((x) => x.bestaetigt && !x.geschlossenAm).length,
      verworfen: vorschlaege.filter((x) => x.geschlossenAm).length,
      offen: vorschlaege.filter((x) => !x.bestaetigt && !x.geschlossenAm).length,
      // Ce que l'humain a CORRIGÉ : écartée, puis la pièce rattachée à la main.
      korrigiert: vorschlaege.filter((x) => x.geschlossenAm && (z || []).some((y) => y.wurzel === x.wurzel && y.herkunft === "hand" && !y.geschlossenAm)).length,
    } : nichtMessbar("zeiger_nicht_gelesen"),
    bisZurPruefung: nichtMessbar("pruefzeitpunkt_nicht_gespeichert"),
    vorErsterSchichtGeloest: nichtMessbar("verlauf_der_deckung_nicht_gespeichert"),
  };
}

/**
 *  LE BESOIN D'OCTETS, pour la décision du magasin d'objets (§15 ⑦).
 *    byteBedarf(dateien)
 *  `dateien` : `[{ id, groesse }]` (taille des data-URL en octets), ou les
 *  fichiers bruts `{ data }`. Rend le total, le plus gros, la médiane et le
 *  nombre au-dessus du seuil de `prepFile` (~2,5 Mo). Rien n'est décidé ici.
 */
export const PREPFILE_GRENZE = 2.5 * 1024 * 1024;
export function byteBedarf(dateien) {
  if (!Array.isArray(dateien)) return { gemessen: false, grund: "dateien_nicht_gelesen" };
  const groessen = dateien.map((d) => (d && Number.isFinite(Number(d.groesse)) ? Number(d.groesse)
    : (d && typeof d.data === "string" ? d.data.length : null))).filter((n) => n != null).sort((a, b) => a - b);
  const summe = groessen.reduce((s, n) => s + n, 0);
  return {
    gemessen: true,
    anzahl: groessen.length,
    unbekannt: dateien.length - groessen.length,
    summeBytes: summe,
    groessteBytes: groessen.length ? groessen[groessen.length - 1] : null,
    medianBytes: groessen.length ? groessen[Math.floor(groessen.length / 2)] : null,
    ueberGrenze: groessen.filter((n) => n > PREPFILE_GRENZE).length,
    quelle: txt("data-url-laenge"),
  };
}
