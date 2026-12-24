// JOSAN · sources des questions UNTERKUNFT (S1-FRAGEN) : les mêmes portes que l'écran Unterkunft et son veilleur (UnterkunftWaechter.jsx). Lecture seule.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";

const L = (x) => (Array.isArray(x) ? x : null);
/** Une lecture secondaire tombée reste null : le lecteur le dit, il n'invente pas. */
const oder = async (f) => { try { return (await f()) ?? null; } catch { return null; } };

export const QUELLEN = {
  /** Die gemeldeten Probleme der Unterkünfte (dieselbe Liste wie UkProbleme.jsx). */
  async unterkunftProbleme() { const { ukProblemeListe, UK_PROBLEM_KEY } = await import("../../../unterkunft/problemFall.js"); const l = L(await ukProblemeListe()); return !l || leseFehlerFuer(UK_PROBLEM_KEY) ? null : l; },
  async unterkunft() {
    const { unterkunftRepository, unterkunftZuordnungRepository, unterkunftRegelnRepository, unterkunftVertragRepository, unterkunftZahlungRepository, UNTERKUNFT_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY } = await import("../../../unterkunft/repository.js");
    const liste = L(await unterkunftRepository.liste());
    if (!liste || leseFehlerFuer(UNTERKUNFT_KEY) || !frischGelesen(UNTERKUNFT_KEY)) return null;
    const [zuordnungen, regeln, vertraege, zahlungen] = await Promise.all([oder(() => unterkunftZuordnungRepository.liste()), oder(() => unterkunftRegelnRepository.lesen()), oder(() => unterkunftVertragRepository.liste()), oder(() => unterkunftZahlungRepository.liste())]);
    return { liste, zuordnungen: L(zuordnungen), regeln, vertraege: leseFehlerFuer(UNTERKUNFT_VERTRAG_KEY) ? null : L(vertraege), zahlungen: leseFehlerFuer(UNTERKUNFT_ZAHLUNG_KEY) ? null : L(zahlungen) };   // le contrat fait foi sur la fiche (n°254)
  },
  /** Ce que la Prüfung automatique a sous la main (UnterkunftWaechter) : décisions, candidats, règles, distances, Tankanfragen, Fahrgemeinschaften. */
  async unterkunftPruefung() {
    const [U, K, D, F, G] = await Promise.all([import("../../../unterkunft/repository.js"), import("../../../kraftstoff/repository.js"), import("../../../einsatzsteuerung/repository.js"),
      import("../../../fuhrpark/repository.js"), import("../../../fahrgemeinschaft/repository.js")]);
    const beides = await U.unterkunftEntscheidungRepository.beides();
    if (!beides || !Array.isArray(beides.entscheidungen) || !Array.isArray(beides.kandidaten)) return null;
    const [regeln, leitstand, distanz, kraftstoff, fahrten, vorschlaege] = await Promise.all([oder(() => U.unterkunftEntscheidungRegelnRepository.lesen()), oder(() => K.kraftstoffRepository.leitstand()),
      oder(() => D.distanzRepository.lesen()), oder(() => F.fuhrparkRepository.einstellungen()), oder(() => G.fahrgemeinschaftenRepository.liste()), oder(() => G.fgVorschlagRepository.liste())]);
    return { ...beides, regeln, kraftstoff, distanz, tankAnfragen: L(leitstand && leitstand.anfragen), fahrten: L(fahrten), vorschlaege: L(vorschlaege) };
  },
};
