// ============================================================
//  PROJEKTIERUNG · LA FEUILLE DE LF-SIGNALISIERUNG EN PDF
//
//  Trace les pages de `blattLfPlan.js`, sans rien décider : ce qui a été
//  mesuré est ce qui est écrit. Une page A4 paysage par page du plan.
//
//  pdf-lib est REÇU en paramètre, comme dans `blatt.js` : l'écran le charge
//  à la demande, il n'alourdit pas le reste de l'app.
// ============================================================
import { druckbar } from "./blatt.js";
import { SEITE, blattLfPlan } from "./blattLfPlan.js";
import { LF_TITEL } from "./blattLfWortlaut.js";

const FARBEN = {
  schwarz: [0, 0, 0], rot: [0.8, 0, 0], blau: [0.05, 0.3, 0.7], grau: [0.86, 0.86, 0.86],
  dunkelgrau: [0.4, 0.4, 0.4], gelb: [1, 0.85, 0.2], weiss: [1, 1, 1],
};

/**
 * Trace les pages d'une Lf-Signalisierung DANS un document pdf-lib existant
 * (le dossier PDF complet les ajoute à la suite des siennes).
 *
 * @param {object} pdfLib   le module pdf-lib déjà chargé
 * @param {object} doc      un PDFDocument ouvert : les pages s'y ajoutent à la fin
 * @param {object} plan     ce que rend lfPlanen()
 * @param {object} optionen { status, kopf, bemerkung, absteigend, planer, pruefer }
 * @returns {Promise<{seiten: number, ueberlaeufe: Array<{seite:number, feld:string, text:string}>}>}
 */
export async function lfSeiten(pdfLib, doc, plan, optionen = {}) {
  const { StandardFonts, rgb } = pdfLib;
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const messen = (t, size, f) => (f ? fett : normal).widthOfTextAtSize(druckbar(t), size);
  const farbe = (name) => rgb(...(FARBEN[name] || FARBEN.schwarz));

  const { seiten, ueberlaeufe } = blattLfPlan(plan, messen, optionen);
  for (const seite of seiten) {
    const page = doc.addPage([SEITE.breite, SEITE.hoehe]);
    const y = (oben) => SEITE.hoehe - oben;
    for (const e of seite.elemente) {
      if (e.t === "rect") {
        page.drawRectangle({
          x: e.x, y: y(e.y + e.h), width: e.w, height: e.h,
          color: e.fill ? farbe(e.fill) : undefined, borderColor: farbe("schwarz"), borderWidth: e.strich ?? 0.8,
        });
      } else if (e.t === "linie") {
        page.drawLine({
          start: { x: e.x1, y: y(e.y1) }, end: { x: e.x2, y: y(e.y2) }, thickness: e.breite ?? 0.8,
          color: farbe(e.farbe), dashArray: e.gestrichelt ? [4, 3] : undefined,
        });
      } else if (e.t === "polygon") {
        // Un chemin SVG se lit y vers le bas depuis l'origine donnée : le coin haut gauche.
        const d = `${e.punkte.map(([px, py], i) => `${i ? "L" : "M"} ${px} ${py}`).join(" ")} Z`;
        page.drawSvgPath(d, {
          x: 0, y: SEITE.hoehe, color: e.fill ? farbe(e.fill) : undefined, borderColor: farbe("schwarz"),
          borderWidth: e.strich ?? 0.8, borderDashArray: e.gestrichelt ? [2, 1.5] : undefined,
        });
      } else if (e.t === "text") {
        const s = druckbar(e.text);
        const schrift = e.fett ? fett : normal;
        const w = schrift.widthOfTextAtSize(s, e.size);
        const x = e.anker === "m" ? e.x - w / 2 : e.anker === "r" ? e.x - w : e.x;
        page.drawText(s, { x, y: y(e.y), size: e.size, font: schrift, color: farbe(e.farbe) });
      }
    }
  }
  return { seiten: seiten.length, ueberlaeufe };
}

/**
 * La feuille seule : un document neuf, ses pages, ses octets.
 *
 * @param {object} pdfLib   le module pdf-lib déjà chargé
 * @param {object} plan     ce que rend lfPlanen()
 * @param {object} optionen { status, kopf, bemerkung, absteigend, planer, pruefer }
 * @returns {Promise<{bytes: Uint8Array, seiten: number, ueberlaeufe: Array<{seite:number, feld:string, text:string}>}>}
 */
export async function blattLfPdf(pdfLib, plan, optionen = {}) {
  const doc = await pdfLib.PDFDocument.create();
  const betra = optionen.kopf && optionen.kopf.betraNr;
  doc.setTitle([LF_TITEL, betra].filter(Boolean).join(" "));
  const { seiten, ueberlaeufe } = await lfSeiten(pdfLib, doc, plan, optionen);
  return { bytes: await doc.save(), seiten, ueberlaeufe };
}
