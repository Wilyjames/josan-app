// ============================================================
//  V2 · R-C — LES OUTILS DE L'APP, CHARGÉS À LA DEMANDE (lecture seule).
//  Les règles des métiers vivent dans leurs modules (fuhrpark/logic.js, fahrgemeinschaft/logic.js, material/logic.js,
//  unterkunft/entscheidung.js) ; ces modules tirent, transitivement, src/supabase.js et des fichiers de src/modules/lohn/**.
//  Les moteurs V2 doivent rester purs et ne pas approcher la paie : AUCUN import statique de ces modules dans
//  src/modules/v2/ressourcen. Le lecteur les reçoit (`werkzeuge`) de l'écran qui les a déjà chargés, ou les charge
//  ici par `import()` dynamique, au moment de l'appel seulement. Aucune fonction d'écriture n'est prise.
// ============================================================

/** → { fahrzeugNutzungssperre, mitarbeiterFuerFahrzeugAm, fuehrerscheinStatus, sitzplaetze, artikelStand,
 *      materialVerlauf, suchLinks, suchFiche } */
export async function werkzeugeLaden() {
  const [fp, fg, mat, uk] = await Promise.all([
    import("../../../fuhrpark/logic.js"),
    import("../../../fahrgemeinschaft/logic.js"),
    import("../../../material/logic.js"),
    import("../../../unterkunft/entscheidung.js"),
  ]);
  return {
    fahrzeugNutzungssperre: fp.fahrzeugNutzungssperre,
    mitarbeiterFuerFahrzeugAm: fp.mitarbeiterFuerFahrzeugAm,
    fuehrerscheinStatus: fp.fuehrerscheinStatus,
    sitzplaetze: fg.sitzplaetze,
    artikelStand: mat.artikelStand,
    materialVerlauf: mat.materialVerlauf,
    suchLinks: uk.suchLinks,
    suchFiche: uk.suchFiche,
  };
}

/** Une source lue par une fonction fournie par l'appelant : { daten, stand: "gelesen"|"nicht gelesen", fehler? }.
 *  Un échec ou une réponse vide (`undefined`/`null`) n'est jamais un « vide » : « nicht gelesen ». */
export async function quelleLesen(laden) {
  if (typeof laden !== "function") return { daten: null, stand: "nicht gelesen", fehler: "kein Leser" };
  try {
    const daten = await laden();
    return daten == null ? { daten: null, stand: "nicht gelesen", fehler: "keine Antwort" } : { daten, stand: "gelesen" };
  } catch (e) {
    return { daten: null, stand: "nicht gelesen", fehler: String((e && e.message) || e) };
  }
}
