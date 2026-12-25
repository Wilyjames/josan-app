// JOSAN HANDELN 12 (24.12.2026, ordre du Chef : chaque ordre se fait après le « Ja ») — Projekte, Leistungsnachweise, Qualität, Dokumente, Berichte. Clé `josan:zwilling_eins_1223` ; appelé par handelnBuero.js seulement.
// Même forme que handelnBueroDritte.js : `lesen` prépare la carte et n'écrit rien ; la porte est celle de l'écran du module, qui juge le droit ; le retour est dans lib/assistent/widerruf1224/projekt.js.
import { AKTE_GESTEN, akteTueren } from "./projektAkte.js"; import { KONTO_GESTEN, kontoTueren } from "./konto.js"; import { KUNDE_GESTEN, kundeTueren } from "./kunde.js"; import { KOORD_GESTEN, KOORD_LESEN, koordTueren } from "./koord.js"; import { AENDERN_GESTEN, aendernTueren } from "./projektAendern.js"; import { LN_GESTEN, LN_LESEN, lnTueren } from "./projektLn.js"; import { EINGANG_GESTEN, EINGANG_LESEN, eingangTueren } from "./lnEingang.js"; import { KASTEN_GESTEN, kastenTueren } from "./lnKasten.js"; import { LNP_GESTEN, LNP_LESEN, lnpTueren } from "./lnPruefen.js";
import { UEBERSETZEN_GESTEN, UEBERSETZEN_LESEN } from "./uebersetzen.js"; import { RECHNEN_GESTEN, RECHNEN_LESEN } from "./rechnen.js"; import { NACHWEIS_GESTEN, NACHWEIS_LESEN, nachweisTueren } from "./projektNachweis.js"; import { QM_GESTEN, QM_LESEN, qmTueren } from "./projektQm.js"; import { VARIANTE_GESTEN, VARIANTE_LESEN, varianteTueren } from "./projektVariante.js";
import { NK_GESTEN, nkTueren } from "./qmRegister.js"; import { SCHULUNG_GESTEN, SCHULUNG_LESEN, schulungTueren } from "./qmSchulung.js";
import { mitKlar, qmKlar } from "./qmWorte.js"; import { GESTEN_MEHR } from "../handelnBueroMehr.js";
import { REST_GESTEN, REST_LESEN, restTueren } from "./bueroRest.js"; import { stand } from "../handelnBueroHilfe.js"; import { lies } from "./projektHilfe.js";

export const PROJEKT_GESTEN = Object.freeze([...KONTO_GESTEN, ...KUNDE_GESTEN, ...REST_GESTEN, ...EINGANG_GESTEN, ...KASTEN_GESTEN, ...LNP_GESTEN, ...KOORD_GESTEN, ...AENDERN_GESTEN, ...AKTE_GESTEN, ...LN_GESTEN, ...NACHWEIS_GESTEN, ...QM_GESTEN, ...VARIANTE_GESTEN, ...RECHNEN_GESTEN, ...UEBERSETZEN_GESTEN]);
/** Z3 24.12 : les autres boutons du registre et des Schulungen. AVANT « Maßnahme anlegen », « Abweichung erfassen » et « Schulung anlegen » (handelnBuero.js), dont les mots sont plus larges. */
const ABW = GESTEN_MEHR.find((g) => g.id === "abweichung"), MANGEL = { ...ABW, id: "nk-mangel", re: /^erfasse\s+eine\s+abweichung\b/iu, passt: (s) => qmKlar(s) !== String(s).replace(/\s+/g, " ").trim() };   // « Trag einen Mangel ein »
export const QM_VOR = Object.freeze([MANGEL, ...NK_GESTEN.map((g) => (g.id === "nk-fragen" ? { ...g, passt: (s, welt, k) => !/^(?:bitte\s+)?frag/iu.test(s) || /mangel|abweichung/iu.test(s) || (k && k.drole === "qm") } : g)), ...SCHULUNG_GESTEN].map(mitKlar));
/** Préfixe `pj` : ces lectures se mêlent à celles des autres groupes (handelnBuero.js, STANDARD_LESEN). */
export const PROJEKT_LESEN = Object.freeze({
  pjProjekte: () => lies("state:projekte", []), pjNachtraege: () => lies("state:nachtraege", []),
  pjRechnungen: async () => { const [reg, zuordnung] = await Promise.all([lies("state:rechnreg", { rows: [] }), lies("state:rechnungzuordnung", {})]); return reg && zuordnung ? { reg: reg.rows || [], zuordnung } : null; },
  pjAkten: async () => { const [akten, dok] = await Promise.all([lies("state:akten", {}), stand("state:dokumentationen", {})]); return akten && dok ? (await import("../../../lib/akte.js")).aktenRegisterAus(akten, dok) : null; },
  pjAnwesen: () => lies("state:anwesen", {}), pjAbwesend: () => lies("state:antraege", []), ...KOORD_LESEN, ...LN_LESEN, ...REST_LESEN, ...EINGANG_LESEN, ...LNP_LESEN, ...NACHWEIS_LESEN, ...QM_LESEN, ...VARIANTE_LESEN, ...RECHNEN_LESEN, ...UEBERSETZEN_LESEN, ...SCHULUNG_LESEN,
});
/** tueren : celles de l'hôte (gehZu, sende …). */
export const projektTueren = () => ({ ...akteTueren(), ...aendernTueren(), ...koordTueren(), ...kontoTueren(), ...kundeTueren(), ...lnTueren(), ...restTueren(), ...eingangTueren(), ...kastenTueren(), ...lnpTueren(), ...nachweisTueren(), ...qmTueren(), ...varianteTueren(), ...nkTueren(), ...schulungTueren() });
