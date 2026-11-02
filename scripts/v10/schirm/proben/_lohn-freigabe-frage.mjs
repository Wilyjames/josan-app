// ============================================================
//  SCHIRM · LA QUESTION DE LA FREIGABE, ET LA RÉPONSE DE LA SONDE.
//
//  Depuis la décision 27 (05.09.2026), chaque porte d'export du Lohn-Monat
//  (DATEV, et le CSV quand il est amputé) pose une question EN TOUTES LETTRES
//  quand des lignes n'ont pas de Lohn-Freigabe : « Zeilen ohne Lohn-Freigabe
//  bleiben draußen. Die Datei nennt ihre Zahl. » — et attend « Datei jetzt
//  erstellen ». Sur un sol où tout est freigegeben (ou vide), rien n'est
//  demandé : le fichier part tel quel.
//
//  Une sonde qui clique « DATEV » puis lit le toast sans répondre ne mesure
//  rien : ni fichier, ni toast — le dialogue attend. Le 10.09.2026, deux
//  sondes (TEST 53 et « l'export reste allemand ») rougissaient ainsi sur
//  staging, où le monde VT10F n'a aucune Freigabe. La réponse est ici, une
//  fois, pour toutes les sondes qui exportent.
// ============================================================

/** Répond « Datei jetzt erstellen » si la question est posée.
 *  @returns {{gestellt:boolean, texte?:string}} — `gestellt` dit si la porte a demandé. */
export async function freigabeFrageBeantworten(page, warten = 700) {
  await new Promise((r) => setTimeout(r, warten));
  return page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Datei jetzt erstellen");
    if (!b) return { gestellt: false };
    const boite = b.closest(".modal, .m-box, .m-card, [role=dialog]") || b.parentElement.parentElement || {};
    const texte = (boite.innerText || "").replace(/\s+/g, " ").slice(0, 240);
    b.click();
    return { gestellt: true, texte };
  });
}

/** La phrase que la porte doit avoir dite si elle a demandé. */
export const FREIGABE_FRAGE_MUSTER = /ohne Lohn-Freigabe/;
