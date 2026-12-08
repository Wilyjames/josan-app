// ============================================================
//  08.12.2026 · M3 — « DIGITAL » SANS DOCUMENT NE VAUT PLUS LN.
//
//  Ordre de la propriétaire (08.12) : « il y a bcp de mitarbeiter qui ont
//  cliqué digital alors que digital n'existe plus. et dans le system ça a
//  fait comme si le leistungsnachweis existait alors que tout est vide...
//  corrige cela.. enlève le bouton digital côté mitarbeiter.. et toutes les
//  baustelle dont un ln digital a été zugeordnet doivent être corrigées ».
//
//  Deux « Digital » sans pièce comptaient comme LN :
//   (a) state:ln `st: "digital"` — le bouton « digital erfasst ✓ » du
//       Mitarbeiter : aucun fichier, aucune signature, et pourtant
//       « eingereicht » (mapStatus), couvrant (DECKT), « reçu » (Postfach),
//       remise de la Tafel, demande « erfüllt » ;
//   (b) le LNW dérivé du plan (source « plan », affichée « Digital ») encore
//       NON signé (`abgeleitet`, « Zur Unterschrift ») : lnVorhanden le
//       comptait comme LN existant — un Entwurf vide.
//
//  DEUX CLÉS SÉPARÉES (décision M3 après revue : (b) dépasse l'ordre) —
//  seul « an » allume ; absent, autre valeur, carte illisible : AUS = hier :
//   · (a) read_from["ln:digital_ohne_dokument_zaehlt_nicht_1208"] : un
//     « digital » SANS fichier ne compte plus (journée « LN fehlt ») ; un
//     « digital » qui porte un fichier (fileId ou dateien) reste une pièce.
//     Fiche : docs/schalter/ln-digital-ohne-dokument-zaehlt-nicht-1208.md ;
//   · (b) read_from["ln:abgeleitet_zaehlt_nicht_1208"] : un LNW du plan NON
//     signé (`abgeleitet`) n'est plus « LN vorhanden » ; signé
//     (`unterschrieben`) ou accepté, il le reste.
//     Fiche : docs/schalter/ln-abgeleitet-zaehlt-nicht-1208.md.
//
//  La coquille laissée par la migration 20261208025500 (`st: ""` +
//  `korrektur_1208`, sans fichier) se lit TOUJOURS comme l'absence de rec :
//  elle ne porte que la trace de la correction.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const LN_DIGITAL_OHNE_DOKUMENT_SCHALTER = "ln:digital_ohne_dokument_zaehlt_nicht_1208";
/** Le champ de trace posé par la migration de correction. */
export const KORREKTUR_FELD = "korrektur_1208";

let ERZWUNGEN;   // undefined = la carte ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnDigitalOhneDokumentSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
export function lnDigitalOhneDokumentAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_DIGITAL_OHNE_DOKUMENT_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => String(v == null ? "" : v).trim();
const istObjekt = (r) => !!r && typeof r === "object" && !Array.isArray(r);
const hatDatei = (r) => !!txt(r.fileId) || (Array.isArray(r.dateien) && r.dateien.length > 0);

/** Un rec state:ln « digital » qui ne porte aucun fichier. */
export const istDigitalOhneDokument = (rec) => istObjekt(rec) && rec.st === "digital" && !hatDatei(rec);

/** La coquille de la correction 1208 : trace seule, ni statut ni fichier. */
export const istKorrekturHuelle = (rec) => istObjekt(rec) && istObjekt(rec[KORREKTUR_FELD]) && !txt(rec.st) && !hatDatei(rec);

/** Le rec ne compte pas comme LN (lu comme absent) : coquille 1208 toujours, « digital » sans fichier sous AN. */
export const lnRecZaehltNicht = (rec) => istKorrekturHuelle(rec) || (istDigitalOhneDokument(rec) && lnDigitalOhneDokumentAn());

/** (b) La clé SÉPARÉE du LNW du plan non signé. */
export const LN_ABGELEITET_ZAEHLT_NICHT_SCHALTER = "ln:abgeleitet_zaehlt_nicht_1208";
let ERZWUNGEN_B;   // undefined = la carte ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnAbgeleitetZaehltNichtSetzen(an) { ERZWUNGEN_B = an == null ? undefined : !!an; }
export function lnAbgeleitetZaehltNichtAn() {
  if (ERZWUNGEN_B !== undefined) return ERZWUNGEN_B;
  try { return schalterAn(LN_ABGELEITET_ZAEHLT_NICHT_SCHALTER) === true; } catch { return false; }
}
/** Le statut « abgeleitet » (LNW du plan non signé) vaut-il LN existant ? Oui sauf sous (b). */
export const abgeleitetZaehlt = () => !lnAbgeleitetZaehltNichtAn();

// La liste « digital zurückgesetzt » (code mort après revue) est retirée : le LN-Management reçoit la cloche de la
// migration 20261208025500 (« LN fehlt — digital ohne Dokument zurückgesetzt », par Baustelle et KW, ziel view ln).
