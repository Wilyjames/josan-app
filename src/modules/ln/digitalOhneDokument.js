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
//  Sous read_from["ln:digital_ohne_dokument_zaehlt_nicht_1208"] = "an"
//  (seul « an » allume ; absent, autre valeur, carte illisible : AUS = hier),
//  ni (a) ni (b) ne comptent : ces journées redeviennent « LN fehlt ».
//  Un « digital » qui porte un fichier (fileId ou dateien) reste une pièce ;
//  un LNW signé (`unterschrieben`) ou accepté reste un LN.
//
//  La coquille laissée par la migration 20261208001000 (`st: ""` +
//  `korrektur_1208`, sans fichier) se lit TOUJOURS comme l'absence de rec :
//  elle ne porte que la trace de la correction.
//  Fiche : docs/schalter/ln-digital-ohne-dokument-zaehlt-nicht-1208.md.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const LN_DIGITAL_OHNE_DOKUMENT_SCHALTER = "ln:digital_ohne_dokument_zaehlt_nicht_1208";
/** Le champ de trace posé par la migration de correction. */
export const KORREKTUR_FELD = "korrektur_1208";
export const DIGITAL_ZURUECKGESETZT_TITEL = "LN fehlt — digital ohne Dokument zurückgesetzt";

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

/** Le statut « abgeleitet » (LNW du plan non signé) vaut-il LN existant ? Oui sous AUS seulement. */
export const abgeleitetZaehlt = () => !lnDigitalOhneDokumentAn();

/** La KW ISO du lundi d'une clé de semaine « dd.mm-dd.mm.yy » (null si illisible). */
export function kwVonWeekTag(tag) {
  const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(txt(tag));
  if (!m) return null;
  const sonntag = new Date(Date.UTC(2000 + Number(m[5]), Number(m[4]) - 1, Number(m[3])));
  const montag = new Date(sonntag.getTime() - 6 * 86400000);
  const d = new Date(Date.UTC(montag.getUTCFullYear(), montag.getUTCMonth(), montag.getUTCDate() + 3));
  const jahr = d.getUTCFullYear();
  const erste = new Date(Date.UTC(jahr, 0, 4));
  return 1 + Math.round(((d - erste) / 86400000 - 3 + ((erste.getUTCDay() + 6) % 7)) / 7);
}

/**
 *  La liste du LN-Management : par Baustelle et KW, les journées remises à
 *  « fehlt » (coquilles 1208) — et, sous AN, les « digital » sans fichier pas
 *  encore corrigés. `baustelleVon(tag, bi)` nomme le chantier (le plan) ;
 *  à défaut, le champ `baustelle` de l'entrée, sinon « Kasten <bi> ».
 */
export function digitalZurueckgesetztListe(lnState, { baustelleVon = null } = {}) {
  if (!istObjekt(lnState)) return [];
  const gruppen = new Map();
  for (const [k, rec] of Object.entries(lnState)) {
    const teile = String(k).split("|");
    if (teile.length !== 3 || !/^\d+$/.test(teile[2])) continue;
    const huelle = istKorrekturHuelle(rec);
    if (!huelle && !(istDigitalOhneDokument(rec) && lnDigitalOhneDokumentAn())) continue;
    const [tag, bi] = teile;
    const id = `${tag}|${bi}`;
    let g = gruppen.get(id);
    if (!g) {
      let name;
      try { name = txt(typeof baustelleVon === "function" ? baustelleVon(tag, Number(bi)) : ""); } catch { name = ""; }
      g = { id, tag, bi: Number(bi), kw: kwVonWeekTag(tag), baustelle: name || txt(rec.baustelle) || `Kasten ${bi}`, tage: [], korrigiert: 0, offen: 0 };
      gruppen.set(id, g);
    }
    g.tage.push(Number(teile[2]));
    if (huelle) g.korrigiert += 1; else g.offen += 1;
  }
  return [...gruppen.values()]
    .map((g) => ({ ...g, tage: g.tage.sort((a, b) => a - b),
      titel: DIGITAL_ZURUECKGESETZT_TITEL, text: `${g.baustelle} · KW ${g.kw == null ? "?" : g.kw}` }))
    .sort((a, b) => a.tag.localeCompare(b.tag) || a.bi - b.bi);
}
