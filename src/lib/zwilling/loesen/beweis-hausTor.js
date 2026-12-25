// 25.12.2026 (LOTS-RESTES) · DIE TÜR DES BEWEISES : ein Haus wird mit den Ansichten des Büros nachgelesen. Auf dem Telefon eines Mitarbeiters wird es nie geladen ;
//  für diese Sachen hat er keinen Beweis, und die Seite behauptet keinen. Beleg : scripts/c2-sicht-ma-tete/inventar.test.mjs, « la porte ».
export const fuersBuero = (drole) => drole !== "mitarbeiter";
/** Die sechs Teile, mit denen ein Haus nachgelesen wird ; null : nicht für dieses Profil (oder keines bekannt). */
export const hausHolen = async (drole) => (drole && fuersBuero(drole) ? Promise.all([
  import("../../../modules/planspiel1215/host/innen.js"), import("../../../modules/planspiel1215/host/innenQuellenJe.js"), import("../../../modules/planspiel1215/host/innenW2Modell1222.js"),
  import("../../../modules/planspiel1215/host/serverSicht1223.js"), import("../../../modules/planspiel1215/lesen/innen/kw.js"), import("../../../modules/planspielFassung/direkt/schalterDirekt.js"),
]) : null);
