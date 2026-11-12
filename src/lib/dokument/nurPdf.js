// ============================================================
//  23.10.2026 · Wortlaut de le propriétaire : LE LEISTUNGSNACHWEIS D'UN SAKRA EST
//  UN PDF, ET RIEN D'AUTRE.
//
//  « les leistungsnachweis uploade par les sakra doivent uniquement et
//  exclusivement etre en pdf » (le propriétaire, 23.10.2026).
//
//  CE QUE CE FICHIER TRANCHE, ET LUI SEUL. Les quatre étages du dépôt d'un
//  Nachweis (l'attribut `accept` de l'écran, le choix du fichier, le hook qui
//  range le binaire, la porte du magasin) lisent TOUS leur verdict ici.
//  Aucun ne recopie la règle : une règle écrite à quatre endroits se corrige
//  à trois.
//
//  ------------------------------------------------------------
//  LE FORMAT SE JUGE PAR CE QUE LE FICHIER EST, PAS PAR SON NOM.
//
//  L'extension `.pdf` se renomme d'un clic droit, et un navigateur devine le
//  `type` MIME d'un fichier À PARTIR DE SON NOM : `foto.jpg` renommé
//  `foto.pdf` arrive donc dans l'app avec `type: "application/pdf"`. Les deux
//  marques que l'on serait tenté de regarder d'abord MENTENT ensemble, et du
//  même mensonge. Le seul fait qui ne se renomme pas est la SIGNATURE des
//  octets : un PDF commence par `%PDF-` (ISO 32000-1, §7.5.2).
//
//  LA HIÉRARCHIE EST DONC CELLE-CI, et le banc la tient :
//   ① les octets lus décident, seuls et en dernier ressort ;
//   ② quand les octets ne se lisent pas, on REFUSE. Ce n'est pas de la
//      rigueur gratuite : un Leistungsnachweis EST son justificatif (entrée
//      110), et une pièce dont on n'a pas pu lire un seul octet ne prouve
//      rien. La maison refuse déjà de bâtir une empreinte sur des octets
//      qu'elle n'a pas pesés (`empreinte.js`) ; c'est la même règle.
//   ③ le nom et le type MIME ne sont JAMAIS un verdict d'acceptation. Ils ne
//      servent qu'à NOMMER le refus à l'homme (« .jpg » se dit mieux que
//      « mauvaise signature ») et à peupler l'attribut `accept`, qui n'est
//      qu'une commodité du sélecteur de fichier — le glisser-déposer et un
//      appel direct passent à côté de lui.
//
//  ------------------------------------------------------------
//  POURQUOI UN REFUS QUI SE NOMME. Un `return` muet laisse l'homme devant un
//  bouton qui ne fait rien : il reclique, puis il croit l'app cassée. Le
//  refus porte donc sa phrase (`NUR_PDF_TEXT`), traduite dans les cinq
//  langues de la maison, et le NOM du fichier voyage à côté d'elle — jamais
//  dedans, parce qu'une phrase qui porte une donnée n'est pas une clef de
//  traduction.
// ============================================================
import { datenUrlBytes } from "./empreinte.js";

/** Le seul type MIME d'un Leistungsnachweis. */
export const PDF_MIME = "application/pdf";

/** `accept` de l'input : le type ET l'extension. Les sélecteurs de fichier
 *  des téléphones ignorent l'un ou l'autre selon la marque ; les deux
 *  ensemble ne proposent que des PDF partout où c'est possible. Ce n'est PAS
 *  une garde (voir l'en-tête, ③) — c'est une commodité. */
export const PDF_ACCEPT = "application/pdf,.pdf";

/** La signature d'un PDF, en tête de fichier (ISO 32000-1, §7.5.2). */
export const PDF_MAGIE = "%PDF-";

/** Le refus, dit à l'homme. Clef de traduction : la phrase est FIXE, le nom
 *  du fichier se dit à côté (`fehler.datei`). */
export const NUR_PDF_TEXT =
  "Nur PDF: ein Leistungsnachweis wird ausschließlich als PDF-Datei hochgeladen — diese Datei wurde nicht übernommen.";

/** Le refus de l'étage où les octets n'ont pas pu être lus. Il ne dit pas
 *  « ce n'est pas un PDF » : on ne le sait pas. Il dit ce qui s'est passé. */
export const PDF_NICHT_LESBAR_TEXT =
  "Diese Datei lässt sich nicht lesen — ungelesene Bytes gelten nicht als Leistungsnachweis.";

/** Le motif d'un refus, pour le banc et pour le journal. */
export const NUR_PDF_GRUENDE = Object.freeze({
  SIGNATUR: "signatur",      // des octets lus, et ils ne commencent pas par %PDF-
  NICHT_LESBAR: "nicht_lesbar", // aucun octet lu
  LEER: "leer",              // ni fichier, ni octets
});

/** Vrai quand ces octets-là commencent par `%PDF-`. Une suite trop courte
 *  n'est pas un PDF tronqué « probable » : elle n'est pas un PDF. */
export function istPdfBytes(bytes) {
  if (!bytes || typeof bytes.length !== "number" || bytes.length < PDF_MAGIE.length) return false;
  for (let i = 0; i < PDF_MAGIE.length; i++) {
    if (bytes[i] !== PDF_MAGIE.charCodeAt(i)) return false;
  }
  return true;
}

/** Vrai quand le binaire RANGÉ est un PDF. C'est le verdict de la porte du
 *  magasin : la data-URL porte ses octets, donc le jugement ne dépend ni du
 *  réseau ni de la parole de l'appelant. */
export function istPdfDatenUrl(datenUrl) {
  return istPdfBytes(datenUrlBytes(datenUrl));
}

/** Les cinq premiers octets d'un `File`/`Blob`, ou `null` si on n'a pas pu
 *  les lire. Deux chemins, parce que les deux existent dans les navigateurs
 *  que la maison sert : `Blob.arrayBuffer()` partout depuis 2020, et
 *  `FileReader` pour les plus vieux. Un échec des deux rend `null` — et
 *  `null` REFUSE (en-tête, ②). */
export async function pdfKopfLesen(file) {
  if (!file) return null;
  const stueck = typeof file.slice === "function" ? file.slice(0, PDF_MAGIE.length) : file;
  try {
    if (stueck && typeof stueck.arrayBuffer === "function") {
      return new Uint8Array(await stueck.arrayBuffer());
    }
  } catch { /* on tente l'autre chemin avant de renoncer */ }
  try {
    const FR = typeof globalThis !== "undefined" ? globalThis.FileReader : null;
    if (!FR) return null;
    return await new Promise((res) => {
      const r = new FR();
      r.onload = () => res(r.result ? new Uint8Array(r.result) : null);
      r.onerror = () => res(null);
      r.readAsArrayBuffer(stueck);
    });
  } catch { return null; }
}

/** Le nom d'un fichier tel qu'on le dit à l'homme. */
function dateiName(f) {
  const n = f && (f.name || f.fname);
  return n ? String(n) : "";
}

/** L'erreur d'un refus de format : sa phrase est une CLEF de traduction, le
 *  nom du fichier et le motif voyagent à côté. */
export function nurPdfFehler(file, grund = NUR_PDF_GRUENDE.SIGNATUR) {
  const text = grund === NUR_PDF_GRUENDE.NICHT_LESBAR ? PDF_NICHT_LESBAR_TEXT : NUR_PDF_TEXT;
  const e = new Error(text);
  e.nurPdf = true;
  e.grund = grund;
  e.datei = dateiName(file);
  return e;
}

/** Le verdict sur UN fichier choisi, sans rien lever. Rend
 *  `{ ok: true }` ou `{ ok: false, grund }`. */
export async function nurPdfDateiPruefen(file) {
  if (!file) return { ok: false, grund: NUR_PDF_GRUENDE.LEER };
  const kopf = await pdfKopfLesen(file);
  if (kopf == null) return { ok: false, grund: NUR_PDF_GRUENDE.NICHT_LESBAR };
  return istPdfBytes(kopf) ? { ok: true } : { ok: false, grund: NUR_PDF_GRUENDE.SIGNATUR };
}

/** LA PORTE DU CHOIX ET DU RANGEMENT. Lève au PREMIER fichier qui n'est pas
 *  un PDF : un dépôt de Wortlaut 57 (« plusieurs PDF pour un Nachweis ») part
 *  ENTIER ou ne part pas — ranger la moitié d'un Nachweis laisserait un
 *  justificatif incomplet que personne ne verrait comme tel. */
export async function nurPdfPruefen(files) {
  const liste = (Array.isArray(files) ? files : [files]).filter(Boolean);
  if (!liste.length) throw nurPdfFehler(null, NUR_PDF_GRUENDE.LEER);
  for (const f of liste) {
    const v = await nurPdfDateiPruefen(f);
    if (!v.ok) throw nurPdfFehler(f, v.grund);
  }
  return liste;
}

/** LA PORTE DU MAGASIN. Juge les binaires DÉJÀ RANGÉS, en relisant leurs
 *  octets — c'est le seul étage qu'un appelant ne peut pas contourner en
 *  mentant sur un champ, parce qu'il ne lui demande rien : il lit ce qui est
 *  là. `lesen` est la lecture du magasin (`getFile` ou `sGet("file:"+id)`).
 *
 *  Une pièce INTROUVABLE ne refuse pas ici : l'absence de fichier est un
 *  autre défaut, que la porte traite déjà pour son compte (« pas de Vorschlag
 *  sans upload »). Juger un fichier qu'on n'a pas lu serait accuser à tort. */
export async function nurPdfAblagePruefen(dateien, lesen) {
  const liste = (Array.isArray(dateien) ? dateien : [dateien]).filter(Boolean);
  for (const d of liste) {
    const id = d && d.fileId;
    if (!id || typeof lesen !== "function") continue;
    let datei;
    try { datei = await lesen(id); } catch { datei = null; }
    if (!datei || !datei.data) continue;   // introuvable : pas notre défaut
    if (!istPdfDatenUrl(datei.data)) throw nurPdfFehler(d, NUR_PDF_GRUENDE.SIGNATUR);
  }
  return liste;
}
