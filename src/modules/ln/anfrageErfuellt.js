// ============================================================
//  NUIT 1121 (M8.lnw) — LA DEMANDE EST SERVIE QUAND LE NACHWEIS EST LÀ.
//
//  `erledigen` n'a que des appelants du côté Disposition (ln/hooks.js) : le
//  dépôt du MITARBEITER (`lnRepository.einreichen`) ne refermait rien, et sa
//  carte « Leistungsnachweis angefordert · offen » restait dans ses Anträge
//  après qu'il avait livré. Il ne peut pas écrire ce magasin (il n'en lit que
//  SA part, et la porte est `ln_anforderung`) : c'est donc sa LECTURE qui
//  sait qu'il a livré. Rien n'est écrit, le statut du magasin ne bouge pas.
//
//  Servie = un Nachweis de CETTE box (`<key>|<jour>` dans state:ln), avec une
//  pièce ou une saisie digitale, non refusé, déposé APRÈS la demande — ou
//  après sa dernière relance : une pièce d'avant est celle que la Disposition
//  avait sous les yeux en réclamant, et un refus rouvre la carte.
//
//  PUR (aucun magasin) : le LN-Buch de la Dokumentation (buecher/ln.js) lit la même règle.
//
//  INTERRUPTEUR (verdict de M6, 21.11) : read_from["ln:anfrage_ma_erfuellt_1121"] = "an".
//  AUS par défaut = aujourd'hui, octet pour octet : ni la lecture qui cache la demande
//  servie, ni le retrait des cloches (anfrageGlocke.js), ni le changement du LN-Buch.
//  Fiche : docs/schalter/ln-anfrage-ma-erfuellt-1121.md.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { lnRecZaehltNicht } from "./digitalOhneDokument.js";   // M3 08.12

export const LN_ANFRAGE_MA_ERFUELLT_SCHALTER = "ln:anfrage_ma_erfuellt_1121";
/** Le seul lecteur de l'interrupteur (standard AUS ; illisible = AUS). */
export function lnAnfrageMaErfuelltAn() { try { return schalterAn(LN_ANFRAGE_MA_ERFUELLT_SCHALTER) === true; } catch { return false; } }

export function lnAnfrageErfuellt(anfrage, lnState) {
  const a = anfrage, ln = lnState;
  if (!a || !a.key || !ln || typeof ln !== "object") return false;
  const seit = Date.parse(a.letzteMahnung || a.createdAt || "");
  if (!Number.isFinite(seit)) return false;
  const prefix = a.key + "|";
  return Object.keys(ln).some((k) => {
    if (!k.startsWith(prefix) || !/^\d+$/.test(k.slice(prefix.length))) return false;
    const r = ln[k];
    if (!r || typeof r !== "object" || r.st === "abgelehnt") return false;
    if (!(r.fileId || (Array.isArray(r.dateien) && r.dateien.length) || r.st === "digital") || lnRecZaehltNicht(r)) return false;   // M3 08.12 : « digital » sans document n'erfüllt rien
    return Date.parse(r.ts || "") > seit;
  });
}
