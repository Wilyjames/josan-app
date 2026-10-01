// ============================================================
//  OCR Tankbeleg (amendement 17.07.2026) — tesseract.js en IMPORT
//  DYNAMIQUE (lazy) : le bundle principal ne porte pas l'OCR, le
//  worker n'est chargé qu'au premier upload de Beleg.
//
//  Contrat : le montant lu est un VORSCHLAG (« Erkannt: X € »),
//  JAMAIS substitué à la saisie du MA ; toute erreur est SILENCIEUSE
//  (l'OCR est une aide, pas un arbitre — PLAN-V2 §2.3).
// ============================================================
import { ocrBetragAusText, ocrFelderAusText } from "./logic.js";
// 30.09.2026 — le worker de pdf.js se pose par UNE règle, partagée avec
// l'aperçu des documents (Wortlaut 258) : voir lib/pdfjsLaden.js.
import { pdfjsLaden } from "../../lib/pdfjsLaden.js";

let workerPromise = null;

async function holeWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import("tesseract.js");
      // 12.09.2026, audit de securite — SANS ces trois chemins, tesseract.js va
      // chercher son worker et son coeur WebAssembly sur cdn.jsdelivr.net, et
      // son dictionnaire sur un troisieme domaine. Mesure : la chaine
      // « cdn.jsdelivr.net/npm/tesseract.js@v${…}/dist/worker.min.js » etait dans
      // le bundle livre. C est du CODE EXECUTABLE venu d un domaine que nous ne
      // controlons pas, charge avec la session du salarie sous la main, et son
      // adresse IP qui part avec. Les fichiers sont desormais servis par notre
      // domaine : scripts/ocr-assets.mjs les copie dans dist/ocr/ au build.
      // `gzip:false` parce que nous servons `deu.traineddata` tel quel, non
      // compresse, la ou le defaut attend un `.traineddata.gz`.
      return createWorker("deu", undefined, {   // langue des Belege ; les chiffres passent partout
        workerPath: "/ocr/worker.min.js",
        corePath: "/ocr/",
        langPath: "/ocr",
        gzip: false,
      });
    })().catch((e) => { workerPromise = null; throw e; });
  }
  return workerPromise;
}

/** 01.10.2026 · K3 du Datencenter : LE TEXTE BRUT d'une image (File | Blob |
 *  data-URL), par le MÊME worker que les Tankbelege (servi par notre domaine,
 *  chargé à la demande). Rend la chaîne lue, ou `null` quand la lecture
 *  échoue : un échec n'est pas un texte vide. Le Datencenter en fait une
 *  projection de recherche, jamais une décision. */
export async function erkenneText(bild) {
  try {
    const worker = await holeWorker();
    const { data } = await worker.recognize(bild);
    return data && typeof data.text === "string" ? data.text : null;
  } catch {
    return null;
  }
}

/** Lit le montant d'une photo de Tankbeleg (File | Blob | data-URL).
 *  Retourne un nombre (€) ou null — jamais d'exception. */
export async function erkenneBetrag(bild) {
  try {
    const worker = await holeWorker();
    const { data } = await worker.recognize(bild);
    return ocrBetragAusText(data && data.text);
  } catch {
    return null; // silencieux : la saisie manuelle du MA fait foi
  }
}

/** MULTI-TICKETS (Wortlaut 47.2 / cahier §7 « OCR multi-tickets et
 *  Multitank ») : chaque photo est lue séparément, la somme fait le
 *  Vorschlag. { betraege:[…|null], summe:number|null } — null si aucune
 *  lecture n'a abouti, jamais un zéro inventé. */
export async function erkenneSumme(bilder) {
  const betraege = [];
  for (const b of bilder || []) betraege.push(await erkenneBetrag(b));
  const gelesen = betraege.filter((x) => x != null);
  const summe = gelesen.length
    ? Math.round(gelesen.reduce((s, x) => s + x, 0) * 100) / 100 : null;
  return { betraege, summe };
}

// ============================================================
//  Bloc 16 : « L'OCR doit pouvoir analyser : plusieurs PDF ; plusieurs
//  pages ; plusieurs tickets dans le même PDF ; les documents Multitank ;
//  plusieurs montants différents. » — pdfjs-dist (lazy) rend chaque page
//  en image, tesseract lit chaque page : UNE page = UN ticket potentiel.
// ============================================================
const PDF_MAX_SEITEN = 8; // garde-fou : personne ne tanke 50 pages

async function pdfZuBildern(dataUrl) {
  // 30.09.2026 — au serveur de développement de Vite 8, le `?url` du worker
  // rendait `undefined`, et pdf.js 6 refusait (« Invalid `workerSrc` type ») :
  // en local, aucun ticket PDF ne se lisait. La règle partagée le pose.
  const pdfjs = await pdfjsLaden();
  const b64 = String(dataUrl).split(",")[1] || "";
  const roh = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const doc = await pdfjs.getDocument({ data: roh }).promise;
  const bilder = [];
  const n = Math.min(doc.numPages, PDF_MAX_SEITEN);
  for (let s = 1; s <= n; s++) {
    const page = await doc.getPage(s);
    const vp = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = vp.width; canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp, canvas }).promise;
    bilder.push(canvas.toDataURL("image/png"));
  }
  return bilder;
}

/** L'analyse COMPLÈTE d'un lot de fichiers ({name, type, data}) — images
 *  ET PDF mélangés. Chaque page devient un ticket avec TOUS les champs
 *  (Bloc 16 : montant, date, station, carburant, quantité, n° ticket,
 *  véhicule, devise) + ses incertitudes. La somme des montants lus fait
 *  le Vorschlag global — jamais substituée à la saisie humaine. */
/** Les fichiers dont AUCUN montant n'a pu être lu — pure, donc mesurable.
 *  Un fichier compte comme lu dès qu'un de ses tickets porte un montant ;
 *  un fichier qui a fait échouer l'OCR n'a produit aucun ticket du tout. */
export function ungeleseneDateien(dateien, tickets) {
  const mitBetrag = new Set((tickets || []).filter((t) => t && t.betrag != null).map((t) => t.datei));
  const mitTicket = new Set((tickets || []).map((t) => t && t.datei));
  return (dateien || [])
    .filter((f) => !mitBetrag.has(f && f.name))
    .map((f) => ({ datei: (f && f.name) || "", ticket: mitTicket.has(f && f.name) }));
}

export async function erkenneDateien(dateien) {
  const tickets = [];
  // Un fichier illisible sortait d'ici SANS LAISSER DE TRACE : sur trois
  // photos dont une floue, l'écran annonçait la somme des deux autres comme
  // si elle était complète — et le Tank-Manager pouvait la reprendre telle
  // quelle (belegPruefen · ocrUebernommen). Ce qui manque doit se dire.
  for (const f of dateien || []) {
    try {
      const istPdf = /pdf/i.test(f.type || "") || /\.pdf$/i.test(f.name || "");
      const seiten = istPdf ? await pdfZuBildern(f.data) : [f.data];
      for (let i = 0; i < seiten.length; i++) {
        const worker = await holeWorker();
        const { data } = await worker.recognize(seiten[i]);
        const felder = ocrFelderAusText(data && data.text);
        // Une page sans le moindre montant n'est pas un ticket (verso, CGV…).
        if (felder.betrag == null && !felder.betraege.length && seiten.length > 1) continue;
        tickets.push({ datei: f.name, seite: istPdf ? i + 1 : null, ...felder });
      }
    } catch { /* l'OCR aide, il n'arbitre pas — mais son échec se compte */ }
  }
  const gelesen = tickets.map((t) => t.betrag).filter((x) => x != null);
  const summe = gelesen.length
    ? Math.round(gelesen.reduce((s, x) => s + x, 0) * 100) / 100 : null;
  // `summe` reste la somme de ce qui a PU être lu ; `nichtGelesen` dit sur
  // quoi elle est muette. Les deux voyagent ensemble, jamais l'un sans l'autre.
  return { tickets, summe, nichtGelesen: ungeleseneDateien(dateien, tickets) };
}
