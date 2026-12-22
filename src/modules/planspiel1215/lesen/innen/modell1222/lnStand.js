// PLANSPIEL 1222 — l'état d'un Leistungsnachweis tel que l'app l'ÉCRIT (state:ln, `rec.st`), dit avec les mots des intérieurs.
//  Accepter un LN écrit « geprueft » (ln/managementRepository.js#akzeptieren), jamais « akzeptiert » : sans cette traduction, un LN
//  accepté était dit « fehlt », avec le geste « Nachweis anfordern » (AU-4.1, C4-ABNAHME-3, 22.12.). Même table que ln/logic.js#mapStatus,
//  gardée par __tests__/ln-stand-1222.test.js ; les états déjà traduits (box, digital signé) passent tels quels. PUR.
import { lnRecZaehltNicht } from "../../../../ln/digitalOhneDokument.js";

const ROH = Object.freeze({ geprueft: "akzeptiert", whatsapp: "akzeptiert", excel: "akzeptiert", hochgeladen: "eingereicht", digital: "eingereicht", rueckgabe: "eingereicht" });
/** → "akzeptiert" | "eingereicht" | "abgelehnt" | … ; null = aucun LN (absent, vide, ou « digital » sans document). */
export function lnStand(rec) {
  if (!rec || typeof rec !== "object" || Array.isArray(rec) || lnRecZaehltNicht(rec)) return null;
  const st = String(rec.st == null ? "" : rec.st).trim();
  return st ? ROH[st] || st : null;
}
