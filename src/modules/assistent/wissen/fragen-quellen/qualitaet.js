// S1-FRAGEN · Quellen QUALITÄT. Die Abweichungen kommen mit der Welt (welt.abweichungen, das Register des Moduls) ; die Nachweise mit der Quelle dokMappe (dokumente.js).
export const QUELLEN = {
  /** Die Lehren aus der Erfahrung (state:lehren), wie die Lage sie liest. */
  async qualitaetLehren() {
    const [{ lehrenRepository, LEHREN_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../../lib/erfahrung/repository.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await lehrenRepository.liste();
    return Array.isArray(l) && frischGelesen(LEHREN_KEY) && !leseFehlerFuer(LEHREN_KEY) ? l : null;
  },
};
