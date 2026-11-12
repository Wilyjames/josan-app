// ============================================================
//  HOTFIX LN-PAPIER (12.11.2026, propriétaire, via M2) — L'INTERRUPTEUR.
//  « Le système ne produit le LN vorbereitet que si on le lui demande. »
//  `ln:vorbereitet_nur_auf_wunsch` (app_config read_from, "an" = allumé ;
//  absent, autre valeur, carte illisible : AUS = aujourd'hui).
//  Fichier léger : lu par l'écran (KastenAuftrag) et par dokument/planFolger.js.
//  docs/schalter/ln-vorbereitet-nur-auf-wunsch.md.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const LN_VORBEREITET_SCHALTER = "ln:vorbereitet_nur_auf_wunsch";
let ERZWUNGEN;   // undefined = la carte ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnVorbereitetNurAufWunschSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** AN : le LN vorbereitet ne naît que sur commande au Kasten (`block.nachweis.vorbereitet`). */
export function lnVorbereitetNurAufWunsch() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_VORBEREITET_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  (a) LE LN PAPIER REÇU (WhatsApp, photo ou PDF) — propriétaire 12.11 16:4xZ :
//  « le ln-manager doit pouvoir selbst hochladen le LN s'il le reçoit de
//  WhatsApp ». Sous AN :
//   · une PHOTO (JPG, PNG, HEIC que le navigateur sait lire) est acceptée et
//     CONVERTIE EN PDF ici, à la source : le magasin reste « que du PDF »
//     (Wortlaut 23.10) ; un PDF passe par la même autorité qu'avant ;
//   · le dépôt par qui écrit le LN (lnb, master, chefin : garde `ln`) le dit
//     REÇU (« erhalten », le haken « LN liegt vor ») ; la Prüfung du contenu
//     reste un geste à part (S67 : déposer ≠ vérifier).
//  Sous AUS : `lnPapierDatei` rend null et l'appelant garde son chemin d'hier.
// ------------------------------------------------------------
import { prepFile } from "./files.js";
import { nurPdfPruefen } from "./dokument/nurPdf.js";
import { torWache } from "./torwache.js";

export const LN_BILD_NICHT_LESBAR = "Das Foto lässt sich auf diesem Gerät nicht lesen — bitte als JPG oder PDF senden.";
const istBild = (f) => /^image\//.test(String((f && f.type) || "")) || /\.(jpe?g|png|heic|heif|webp)$/i.test(String((f && f.name) || ""));

/** Une image déjà préparée (`prepFile` : data URL JPEG/PNG compressée) → un PDF d'une page A4. */
export async function lnBildAlsPdf(pf) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), R = 24;
  const props = doc.getImageProperties(pf.data);
  const s = Math.min((W - 2 * R) / props.width, (H - 2 * R) / props.height);
  const w = props.width * s, h = props.height * s;
  doc.addImage(pf.data, String(props.fileType || "JPEG").toUpperCase(), (W - w) / 2, (H - h) / 2, w, h);
  const b64 = doc.output("datauristring").replace(/^data:application\/pdf;[^,]*,/, "");
  const name = String(pf.name || "Leistungsnachweis").replace(/\.[^./\\]+$/, "") + ".pdf";
  return { name, type: "application/pdf", data: "data:application/pdf;base64," + b64 };
}

/** Sous AN : le fichier prêt pour le magasin (PDF ; une photo convertie). Sous AUS : null. */
export async function lnPapierDatei(file, { max = 1600 } = {}) {
  if (!lnVorbereitetNurAufWunsch()) return null;
  if (istBild(file)) {
    let pf;
    try { pf = await prepFile(file, max); } catch (e) { throw new Error((e && /groß/.test(String(e.message))) ? e.message : LN_BILD_NICHT_LESBAR); }
    if (!/^data:image\/(jpeg|jpg|png)/i.test(String(pf && pf.data))) throw new Error(LN_BILD_NICHT_LESBAR);
    return lnBildAlsPdf(pf);
  }
  await nurPdfPruefen(file);
  return prepFile(file, max);
}

/** Sous AN, et pour qui écrit le LN (garde `ln`, porte `alsErhalten`) : le dépôt vaut « reçu ». */
export function lnPapierErhaltenDarf() {
  if (!lnVorbereitetNurAufWunsch()) return false;
  try { const w = torWache("ln"); return !((w.still ? w.still("alsErhalten") : w("alsErhalten")) || null); } catch { return false; }
}
