// ============================================================
//  HOTFIX LN-PAPIER (12.11.2026, propriétaire, via M2) — L'INTERRUPTEUR.
//  « Le système ne produit le LN vorbereitet que si on le lui demande. »
//  `ln:vorbereitet_nur_auf_wunsch` (app_config read_from, "an" = allumé ;
//  absent, autre valeur, carte illisible : AUS = aujourd'hui).
//  Fichier léger : lu par l'écran (KastenAuftrag) et par dokument/planFolger.js.
//  docs/schalter/ln-vorbereitet-nur-auf-wunsch.md.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const LN_VORBEREITET_SCHALTER = "ln:vorbereitet_nur_auf_wunsch"; export const LN_BESTELLUNG_GEBIERT_SCHALTER = "ln:bestellung_gebiert"; let BG_ERZWUNGEN; export function lnBestellungGebiertSetzen(an) { BG_ERZWUNGEN = an == null ? undefined : !!an; } /** HF18 (17.11) : AN (et sous ln:vorbereitet_nur_auf_wunsch) — la commande au Kasten suffit pour que le LN NAISSE, même sous ln:auf_kommando. AUS par défaut. docs/schalter/ln-bestellung-gebiert.md */ export function lnBestellungGebiert() { if (BG_ERZWUNGEN !== undefined) return BG_ERZWUNGEN; try { return schalterAn(LN_BESTELLUNG_GEBIERT_SCHALTER) === true; } catch { return false; } }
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
import { nurPdfPruefen, PDF_ACCEPT } from "./dokument/nurPdf.js";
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
    try { pf = await prepFile(file, max); } catch (e) { throw new Error((e && /groß/.test(String(e.message))) ? e.message : LN_BILD_NICHT_LESBAR, { cause: e }); }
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

// ------------------------------------------------------------
//  (b') LE CHOIX DU LN-MANAGER, PAR SCHICHT (propriétaire 12.11, 2e précision :
//  « le LN-manager doit avoir un écran pour choisir le LN qui va sur ce
//  Schicht : soit le vorbereitet, soit le papier »). Le lnb n'écrit pas le
//  plan : son choix vit dans SON magasin, state:ln, sous `<tag>|<bi>|lnart`
//  (même forme que `<tag>|<bi>|box` : jamais un index de jour, inerte pour les
//  lecteurs de jours). Ordre : le choix du LN-Manager, sinon la commande du
//  Kasten (`block.nachweis.vorbereitet`, KastenAuftrag), sinon PAPIER.
// ------------------------------------------------------------
import { darfSchreiben } from "./roles.js";
export const LN_ART = Object.freeze({ VORBEREITET: "vorbereitet", PAPIER: "papier" });
export const lnArtKey = (tag, bi) => `${tag}|${bi}|lnart`;
export const istLnArtKey = (k) => /\|lnart$/.test(String(k || ""));
/** La carte `{ "<tag>|<bi>": "vorbereitet"|"papier" }` lue dans state:ln. */
export function lnArtKarteAus(lnState) {
  const karte = {};
  for (const [k, v] of Object.entries(lnState || {})) {
    if (!istLnArtKey(k) || !v) continue;
    const art = v.art;
    if (art === LN_ART.VORBEREITET || art === LN_ART.PAPIER) karte[k.slice(0, -"|lnart".length)] = art;
  }
  return karte;
}
/** Le LN d'un Schicht (Kasten `bi` de la semaine `tag`) : "vorbereitet" ou "papier". */
export function lnArtWirksam({ karte = null, tag, bi, nachweis = null } = {}) {
  const v = karte && karte[`${tag}|${bi}`];
  if (v === LN_ART.VORBEREITET || v === LN_ART.PAPIER) return v;
  return nachweis && nachweis.vorbereitet === true ? LN_ART.VORBEREITET : LN_ART.PAPIER;
}
/** Qui peut déposer le LN papier et choisir le LN d'un Schicht : sous AN, qui écrit le LN (lnb, master, chefin). */
export function lnPapierDarf(drole) {
  if (!lnVorbereitetNurAufWunsch()) return false;
  try { return darfSchreiben("ln", drole) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  HOTFIX LN-PAPIER · PHASE 2 (12.11.2026, plan …qlvq, OK M2) — UN CHANTIER
//  SANS JOUR AU PLAN DANS LA PÉRIODE. Sous AN, et pour lnb/master/chefin
//  seulement (lnPapierDarf), le refus « Keine Baustelle im Zeitraum » du
//  Baustellen-Postfach devient un dépôt : la photo ou le PDF passe par
//  lnPapierDatei (photo → PDF), puis par la porte qui existe déjà,
//  dokumentAblage.papierLnAnlegen (state:dokumente, empreinte SHA-256, garde
//  « dateien »). Pas de magasin neuf, pas de migration, aucune case du plan.
//  La pièce couvre SA période déclarée, rien de plus (question ①, reco
//  retenue par M2). Sous AUS : le refus d'aujourd'hui, mot pour mot.
// ------------------------------------------------------------
export const LN_PAPIER_OHNE_PLANTAG = "Papier-LN erfasst — Baustelle ohne Plantag im Zeitraum";
export const LN_PAPIER_SCHON_ERFASST = "Dieser Papier-LN ist schon erfasst";
export const LN_PAPIER_HERKUNFT = "Hochgeladen (LN-Manager)";

/** Le refus du Postfach (aucune cible) devient-il un dépôt Papier-LN ?
 *  Jamais sous AUS, jamais sans droit, jamais sans Zeitraum, jamais quand la
 *  cause du refus est un jour storniert, jamais sans nom de chantier. */
export function lnPapierOhnePlantagGilt({ befund, baustelle, drole } = {}) {
  if (!lnPapierDarf(drole)) return false;
  const b = befund || {};
  return !b.ohneZeitraum && !(b.ziele || []).length && !(b.storniert || []).length && !!String(baustelle || "").trim();
}

/** Le dépôt : PDF seul au magasin (la photo est convertie), une fiche
 *  Papier-LN { baustelle, zeitraum }. Rend le résultat de la porte. */
export async function lnPapierOhnePlantagAblegen({ file, baustelle, von, bis, akteur = null, ablage = null } = {}) {
  const datei = await lnPapierDatei(file);
  if (!datei) return { refus: { code: "ln_papier_aus", text: "Keine Baustelle im Zeitraum" } };
  const porte = ablage || (await import("./dokument/ablage.js")).dokumentAblage;
  return porte.papierLnAnlegen({
    datei, herkunft: LN_PAPIER_HERKUNFT, empfangAm: new Date().toISOString(),
    zuordnung: { baustelle: String(baustelle || "").trim(), zeitraum: { von, bis } },
    von: akteur || null,
  });
}

/** Point ④ (M3, …izkv ; corrigé selon M2 18:00Z) : le fichier d'un LN déposé
 *  au Baustellen-Postfach. AN : lnPapierDatei (photo → PDF, PDF contrôlé),
 *  jamais d'image rangée. AUS : MOT POUR MOT la prod (c502, l.361 :
 *  prepFile) — un LN-Manager qui dépose une photo aujourd'hui n'est pas
 *  bloqué avant l'allumage. */
export async function lnPostfachDatei(file, { max = 1600 } = {}) {
  const pf = await lnPapierDatei(file, { max });
  return pf || prepFile(file, max);
}

// ------------------------------------------------------------
//  14.11.2026 · TRAIN 41 · P3 P75 D9 (QCM 30.10.2026 : « Photo au lieu de PDF
//  pour l'envoi d'un LN » → « Ja. Im Gerät zu PDF wandeln ; die PDF-Prüfung
//  bleibt danach gleich. »). Décision M3 (a), 12:01Z : UN SEUL convertisseur.
//  La source feat/qcm-los-l1 apportait le sien (fotoPdf.js, pdf-lib) : il
//  n'entre pas. Les dépôts Sakra (SakraLnBereich, useSakraLn), Postfach (scan
//  papier) et MA (MaPlan.upLn, C-MA) passent par lnBildAlsPdf ci-dessus.
//  Interrupteur `ln:foto_pdf`, AUS par défaut : sous AUS, lnFotosAlsPdf rend
//  ce qu'il reçoit, tel quel ; nurPdfPruefen refuse la photo comme hier.
//  Le dépôt du LN-Manager (lnPapierDatei, ln:vorbereitet_nur_auf_wunsch) ne
//  change pas. docs/schalter/ln-foto-pdf.md.
// ------------------------------------------------------------
export const LN_FOTO_PDF_SCHALTER = "ln:foto_pdf";
let FOTO_ERZWUNGEN;   // undefined = la carte ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnFotoPdfSetzen(an) { FOTO_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnFotoPdfAn() {
  if (FOTO_ERZWUNGEN !== undefined) return FOTO_ERZWUNGEN;
  try { return schalterAn(LN_FOTO_PDF_SCHALTER) === true; } catch { return false; }
}
/** `accept` des dépôts LN sous AN : PDF et photos JPG/PNG (converties avant la Prüfung). */
export const LN_FOTO_ACCEPT = "image/jpeg,image/png,.jpg,.jpeg,.png," + PDF_ACCEPT;

const datenUrlAlsDatei = (pf) => {
  const b64 = String((pf && pf.data) || "").replace(/^data:[^,]*,/, "");
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  if (typeof File === "function") return new File([bytes], pf.name, { type: "application/pdf" });
  const b = new Blob([bytes], { type: "application/pdf" }); b.name = pf.name; return b;
};

/** UNE pièce : sous AN, une photo devient un fichier PDF d'une page (A4) ;
 *  tout le reste passe tel quel (et sera jugé par nurPdfPruefen). Sous AUS :
 *  la pièce telle quelle. `vorbereiten` est remplaçable pour un banc. */
export async function lnFotoAlsPdf(file, { max = 1600, vorbereiten = prepFile } = {}) {
  if (!file || !lnFotoPdfAn() || !istBild(file)) return file;
  let pf;
  try { pf = await vorbereiten(file, max); } catch (e) { throw new Error((e && /groß/.test(String(e.message))) ? e.message : LN_BILD_NICHT_LESBAR, { cause: e }); }
  if (!/^data:image\/(jpeg|jpg|png)/i.test(String(pf && pf.data))) throw new Error(LN_BILD_NICHT_LESBAR);
  return datenUrlAlsDatei(await lnBildAlsPdf({ ...pf, name: pf.name || file.name }));
}
/** Une liste (ou une pièce) : rend la même forme qu'elle reçoit. */
export async function lnFotosAlsPdf(files, opt = {}) {
  if (!Array.isArray(files)) return lnFotoAlsPdf(files, opt);
  const aus = [];
  for (const f of files) aus.push(f ? await lnFotoAlsPdf(f, opt) : f);
  return aus;
}
