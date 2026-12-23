// ============================================================
//  PROJEKTIERUNG · LE STRECKENBAND EN PDF (A3 paysage)
//
//  Trace les pages de streckenband.js, sans rien décider. pdf-lib est REÇU en
//  paramètre, comme dans blatt.js. Un chantier long sort sur plusieurs pages :
//  une par tranche d'Arbeitsstelle (seitenZahl), la colonne des voies, le
//  titre et la légende revenant sur chacune.
//
//  La police standard ne connaît que WinAnsi : `druckbar` (blatt.js) nettoie
//  chaque texte, et la largeur est mesurée sur le texte nettoyé.
// ============================================================
import { druckbar } from "./blatt.js";
import { seitenTeilen, seitenZahl, streckenband } from "./streckenband.js";

/** A3 paysage, en points. */
export const SEITE_A3 = Object.freeze({ breite: 1190.55, hoehe: 841.89, rand: 20 });

const FARBEN = {
  schwarz: [0, 0, 0], dunkelgrau: [0.33, 0.33, 0.33], grau: [0.6, 0.6, 0.6], hell: [0.89, 0.89, 0.89], weiss: [1, 1, 1],
  rot: [0.69, 0, 0.13], rosa: [0.98, 0.91, 0.93], blau: [0.04, 0.31, 0.66],
};
const STRICH = { strich: [6, 4], punkt: [1.5, 3.5], strichpunkt: [8, 3, 1.5, 3] };

/**
 * Ajoute les pages du Streckenband à un document. Avec `opt.doc` (un
 * PDFDocument déjà ouvert), les pages s'ajoutent à CE document — c'est la
 * porte pour le dossier PDF complet ; sans lui, un document neuf est créé.
 *
 * @param {object} pdfLib  le module pdf-lib déjà chargé
 * @param {object} modell  plan lu corrigé
 * @param {object} plan    résultat de planen()
 * @param {object} opt     { doc?, planKmAbsteigend, zentraleKm, kettenBeginnKm, status, meterJeSeite, seiten? }
 * @returns {Promise<{doc:object, seiten:Array, anzahl:number, hinweise:Array<{code:string}>, fehler?:string}>}
 */
export async function streckenbandSeiten(pdfLib, modell, plan, opt = {}) {
  const { PDFDocument, StandardFonts, rgb } = pdfLib;
  const doc = opt.doc || await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const messen = (t, size, f) => (f ? fett : normal).widthOfTextAtSize(druckbar(t), size);
  const farbe = (name) => rgb(...(FARBEN[name] || FARBEN.schwarz));
  const nutzbar = SEITE_A3.breite - 2 * SEITE_A3.rand;
  const anzahl = Math.max(1, Math.floor(opt.seiten || seitenZahl(modell, opt)));
  const band = streckenband(modell, plan, { planKmAbsteigend: opt.planKmAbsteigend === true, zentraleKm: opt.zentraleKm, kettenBeginnKm: opt.kettenBeginnKm, status: opt.status, breite: nutzbar, seiten: anzahl, messen });
  if (band.fehler) return { doc, seiten: [], anzahl: 0, hinweise: band.hinweise, fehler: band.fehler };

  const seiten = [];
  for (const s of seitenTeilen(band)) {
    const page = doc.addPage([SEITE_A3.breite, SEITE_A3.hoehe]);
    // Un ruban plus haut que la page (beaucoup de voies) est réduit, jamais coupé.
    const k = Math.min(1, (SEITE_A3.hoehe - 2 * SEITE_A3.rand) / s.hoehe);
    const px = (x) => SEITE_A3.rand + x * k;
    const py = (y) => SEITE_A3.hoehe - SEITE_A3.rand - y * k;
    for (const e of s.elemente) {
      if (e.t === "linie") {
        page.drawLine({ start: { x: px(e.x1), y: py(e.y1) }, end: { x: px(e.x2), y: py(e.y2) }, thickness: (e.breite ?? 0.8) * k, color: farbe(e.farbe), dashArray: STRICH[e.strich] });
      } else if (e.t === "rect") {
        page.drawRectangle({
          x: px(e.x), y: py(e.y + e.h), width: e.w * k, height: e.h * k,
          color: e.fill ? farbe(e.fill) : undefined, borderColor: e.rand ? farbe(e.farbe) : undefined, borderWidth: e.rand ? e.rand * k : 0,
        });
      } else if (e.t === "poly") {
        const pfad = `${e.punkte.map(([x, y], i) => `${i ? "L" : "M"} ${x * k} ${y * k}`).join(" ")} Z`;
        page.drawSvgPath(pfad, { x: SEITE_A3.rand, y: SEITE_A3.hoehe - SEITE_A3.rand, color: e.fill ? farbe(e.fill) : undefined, borderColor: farbe(e.farbe), borderWidth: (e.rand ?? 0.8) * k });
      } else if (e.t === "kreis") {
        page.drawCircle({ x: px(e.x), y: py(e.y), size: e.r * k, color: e.fill ? farbe(e.fill) : undefined, borderColor: farbe(e.farbe), borderWidth: (e.rand ?? 0.8) * k });
      } else if (e.t === "text") {
        const t = druckbar(e.text);
        const schrift = e.fett ? fett : normal;
        const size = e.size * k;
        const w = schrift.widthOfTextAtSize(t, size);
        const x = e.anker === "m" ? px(e.x) - w / 2 : e.anker === "r" ? px(e.x) - w : px(e.x);
        page.drawText(t, { x, y: py(e.y), size, font: schrift, color: farbe(e.farbe) });
      }
    }
    seiten.push(page);
  }
  return { doc, seiten, anzahl: seiten.length, hinweise: band.hinweise };
}

/**
 * Le Streckenband seul, en fichier PDF.
 * @returns {Promise<{bytes: Uint8Array|null, anzahl:number, hinweise:Array, fehler?:string}>}
 */
export async function streckenbandPdf(pdfLib, modell, plan, opt = {}) {
  const doc = await pdfLib.PDFDocument.create();
  const r = await streckenbandSeiten(pdfLib, modell, plan, { ...opt, doc });
  if (r.fehler) return { bytes: null, anzahl: 0, hinweise: r.hinweise, fehler: r.fehler };
  doc.setTitle(druckbar(`Streckenband ${(modell && modell.kopf && modell.kopf.nummer) || ""}`.trim()));
  return { bytes: await doc.save(), anzahl: r.anzahl, hinweise: r.hinweise };
}
