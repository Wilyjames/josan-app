// ============================================================
//  PROJEKTIERUNG · LA PAGE DU LAGEPLAN → UNE IMAGE
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 7 (« Fond »).
//  Le dessin de la Projektierung se pose sur la page de Lageplan jointe au
//  Sicherungsplan. Cette page est rendue ICI en image, une fois, par le
//  parent de l'écran ; components/LageplanZeichnung.jsx ne reçoit que l'image
//  et ses dimensions, et lageplan.js calcule sans rien savoir du PDF.
//
//  POURQUOI UN FICHIER À PART. Rendre une page demande un canvas : c'est la
//  seule chose du dessin qui tient au navigateur. Isolée ici, elle laisse le
//  calcul (lageplan.js) jouable sous Node, sans DOM.
//
//  La rotation de la page est RESPECTÉE : une annexe posée en paysage par une
//  rotation de 90° sort dans le sens où le lecteur de PDF la montre. Les
//  points de référence sont saisis sur cette image-là ; la rendre autrement
//  les déplacerait.
//
//  pdf.js est REÇU en paramètre, comme dans siplaLesen.js : l'app le charge
//  par lib/pdfjsLaden.js (une seule règle pour le worker), les bancs par la
//  version de Node. Le canvas aussi peut être reçu (`optionen.leinwand`),
//  ce qui sert aux bancs ; sans cela, celui du document.
//
//  ATTENTION, pdf.js PREND les octets qu'on lui donne (il les passe à son
//  worker). Cette fonction lui en donne donc une COPIE : le tableau reçu
//  reste lisible après l'appel. Un tableau déjà vidé par un autre lecteur
//  arrive ici avec une longueur nulle : c'est refusé, pas deviné.
// ============================================================
import { LAGEPLAN_CODE, seitenMass } from "./lageplan.js";

const C = LAGEPLAN_CODE;

function kopie(bytes) {
  if (bytes instanceof ArrayBuffer) return new Uint8Array(bytes.slice(0));
  if (ArrayBuffer.isView(bytes)) return new Uint8Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  return null;
}

/**
 * Rend une page du PDF en image PNG (data URL), à la largeur demandée.
 * @param {object} pdfjs        le module pdf.js déjà chargé
 * @param {Uint8Array|ArrayBuffer} bytes  le PDF ; n'est pas consommé
 * @param {number} seitenNr     numéro de la page, à partir de 1 (modell.anlagen[i].seite)
 * @param {number} zielBreite   largeur de l'image en pixels, de 1 à ZIELBREITE_MAX
 * @param {{leinwand?: (breite:number, hoehe:number) => object}} [optionen]
 *        `leinwand` : fabrique d'un canvas (getContext, toDataURL) ; par
 *        défaut `document.createElement("canvas")`
 * @returns {Promise<{bild:string, breite:number, hoehe:number, drehung:number, massstab:number, seite:number}|{fehler:string}>}
 *        `breite` × `hoehe` : les pixels de l'image, rotation appliquée —
 *        ce sont les dimensions à donner à LageplanZeichnung.
 */
export async function lageplanSeite(pdfjs, bytes, seitenNr, zielBreite, optionen = {}) {
  const leinwand = optionen.leinwand || (typeof document !== "undefined" && document.createElement
    ? (breite, hoehe) => { const c = document.createElement("canvas"); c.width = breite; c.height = hoehe; return c; }
    : null);
  if (!leinwand) return { fehler: C.LEINWAND_FEHLT };
  const data = kopie(bytes);
  if (!data || !data.length) return { fehler: C.DATEI_LEER };

  // C'est la TÂCHE de chargement qui tient le worker et qui se ferme :
  // dans pdf.js 6 le document n'a plus de `destroy` (mesuré, voir geraet.js).
  let aufgabe = null;
  try {
    aufgabe = pdfjs.getDocument({ data, useWorkerFetch: false, isEvalSupported: false, verbosity: 0, ...(optionen.worker ? { worker: optionen.worker } : {}) });
    const doc = await aufgabe.promise;
    if (!Number.isInteger(seitenNr) || seitenNr < 1 || seitenNr > doc.numPages) return { fehler: C.SEITE_UNBEKANNT, seiten: doc.numPages };
    const page = await doc.getPage(seitenNr);
    const [x0, y0, x1, y1] = page.view;
    const mass = seitenMass(x1 - x0, y1 - y0, page.rotate || 0, zielBreite);
    if (mass.fehler) return mass;
    // Sans `rotation`, pdf.js applique celle de la page : c'est ce qu'on veut.
    const viewport = page.getViewport({ scale: mass.massstab });
    const canvas = leinwand(mass.breite, mass.hoehe);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport, canvas, intent: "print" }).promise;
    return { bild: canvas.toDataURL("image/png"), breite: mass.breite, hoehe: mass.hoehe, drehung: mass.drehung, massstab: mass.massstab, seite: seitenNr };
  } catch (e) {
    return { fehler: C.PDF_UNLESBAR, meldung: String((e && e.message) || e) };
  } finally {
    try { if (aufgabe && typeof aufgabe.destroy === "function") await aufgabe.destroy(); } catch { /* déjà fermée */ }
  }
}
