// JOSAN HANDELN 12 (24.12.2026, ordre du Chef : chaque ordre se fait après le « Ja ») — Projekte, Leistungsnachweise, Qualität, Dokumente, Berichte. Clé `josan:zwilling_eins_1223` ; appelé par handelnBuero.js seulement.
// Même forme que handelnBueroDritte.js : `lesen` prépare la carte et n'écrit rien ; la porte est celle de l'écran du module, qui juge le droit ; le retour est dans lib/assistent/widerruf1224/projekt.js.
import { AKTE_GESTEN, akteTueren } from "./projektAkte.js"; import { KONTO_GESTEN, kontoTueren } from "./konto.js"; import { KUNDE_GESTEN, kundeTueren } from "./kunde.js"; import { KOORD_GESTEN, KOORD_LESEN, koordTueren } from "./koord.js"; import { AENDERN_GESTEN, aendernTueren } from "./projektAendern.js"; import { LN_GESTEN, LN_LESEN, lnTueren } from "./projektLn.js";
import { UEBERSETZEN_GESTEN, UEBERSETZEN_LESEN } from "./uebersetzen.js"; import { RECHNEN_GESTEN, RECHNEN_LESEN } from "./rechnen.js"; import { NACHWEIS_GESTEN, NACHWEIS_LESEN, nachweisTueren } from "./projektNachweis.js"; import { QM_GESTEN, QM_LESEN, qmTueren } from "./projektQm.js"; import { VARIANTE_GESTEN, VARIANTE_LESEN, varianteTueren } from "./projektVariante.js";
import { stand } from "../handelnBueroHilfe.js"; import { lies } from "./projektHilfe.js";

export const PROJEKT_GESTEN = Object.freeze([...KONTO_GESTEN, ...KUNDE_GESTEN, ...KOORD_GESTEN, ...AENDERN_GESTEN, ...AKTE_GESTEN, ...LN_GESTEN, ...NACHWEIS_GESTEN, ...QM_GESTEN, ...VARIANTE_GESTEN, ...RECHNEN_GESTEN, ...UEBERSETZEN_GESTEN]);
/** Préfixe `pj` : ces lectures se mêlent à celles des autres groupes (handelnBuero.js, STANDARD_LESEN). */
export const PROJEKT_LESEN = Object.freeze({
  pjProjekte: () => lies("state:projekte", []), pjNachtraege: () => lies("state:nachtraege", []),
  pjRechnungen: async () => { const [reg, zuordnung] = await Promise.all([lies("state:rechnreg", { rows: [] }), lies("state:rechnungzuordnung", {})]); return reg && zuordnung ? { reg: reg.rows || [], zuordnung } : null; },
  pjAkten: async () => { const [akten, dok] = await Promise.all([lies("state:akten", {}), stand("state:dokumentationen", {})]); return akten && dok ? (await import("../../../lib/akte.js")).aktenRegisterAus(akten, dok) : null; },
  pjAnwesen: () => lies("state:anwesen", {}), pjAbwesend: () => lies("state:antraege", []), ...KOORD_LESEN, ...LN_LESEN, ...NACHWEIS_LESEN, ...QM_LESEN, ...VARIANTE_LESEN, ...RECHNEN_LESEN, ...UEBERSETZEN_LESEN,
});
/** tueren : celles de l'hôte (gehZu, sende …). */
export const projektTueren = () => ({ ...akteTueren(), ...aendernTueren(), ...koordTueren(), ...kontoTueren(), ...kundeTueren(), ...lnTueren(), ...nachweisTueren(), ...qmTueren(), ...varianteTueren() });
