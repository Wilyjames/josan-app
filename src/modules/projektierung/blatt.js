// ============================================================
//  PROJEKTIERUNG · LA FEUILLE EN PDF
//
//  Trace le plan de `blattPlan.js`, sans rien décider : ce qui a été mesuré
//  est ce qui est écrit. Une page A4 paysage par feuille.
//
//  pdf-lib est REÇU en paramètre, comme pdf.js dans siplaLesen.js : l'écran
//  le charge à la demande, il n'alourdit pas le reste de l'app.
// ============================================================
import { SEITE, blattPlan } from "./blattPlan.js";
import { lageplanEinbetten, lageplanOrte } from "./blattLageplan.js";

const FARBEN = {
  schwarz: [0, 0, 0], rot: [0.8, 0, 0], blau: [0.05, 0.3, 0.7], grau: [0.86, 0.86, 0.86],
  dunkelgrau: [0.4, 0.4, 0.4], gelb: [1, 0.85, 0.2], weiss: [1, 1, 1],
};

/** La police standard ne connaît que WinAnsi : tout autre signe devient « ? »
 *  plutôt que de faire échouer la feuille entière. */
export function druckbar(text) {
  return String(text ?? "").replace(/→/g, "->").replace(/[^\x20-\x7E\xA0-\xFF–—„“”‘’€…]/g, "?");
}

/**
 * @param {object} pdfLib   le module pdf-lib déjà chargé
 * @param {Array} blaetter  les feuilles de planen()
 * @param {object} optionen { status, planer, pruefer, handschalter? (optionen.handschalter : itinéraires par aiguilles), werte? }
 * @returns {Promise<{bytes: Uint8Array, ueberlaeufe: Array<{blatt:number, feld:string, text:string}>}>}
 */
export async function blattPdf(pdfLib, blaetter, optionen = {}) {
  const { PDFDocument, StandardFonts, rgb } = pdfLib;
  const doc = await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const messen = (t, size, f) => (f ? fett : normal).widthOfTextAtSize(druckbar(t), size);
  const farbe = (name) => rgb(...(FARBEN[name] || FARBEN.schwarz));
  const ueberlaeufe = [];
  doc.setTitle(`Projektierung ${blaetter[0] ? blaetter[0].sicherungsplanNr || "" : ""}`.trim());

  // Le plan de voies du Sicherungsplan, s'il est là : incrusté une fois, repris dans la zone de dessin de chaque feuille.
  const lp = await lageplanEinbetten(pdfLib, doc, optionen.lageplan);
  // Les places des symboles : données telles quelles, ou prises au dessin du planificateur (fonction Lageplan).
  const zeichnungen = optionen.lageplan && optionen.lageplan.zeichnungen ? optionen.lageplan.zeichnungen : null;
  const orte = optionen.lageplan && optionen.lageplan.orte ? optionen.lageplan.orte
    : lp && zeichnungen ? blaetter.map((blatt, i) => lageplanOrte(blatt, zeichnungen[i], lp)) : null;
  const plaene = blaetter.map((blatt, i) => blattPlan(blatt, messen, { ...optionen, nr: i + 1, von: blaetter.length, lageplan: lp ? { breite: lp.breite, hoehe: lp.hoehe, seite: lp.nr, orte: orte && orte[i] ? orte[i] : null } : null }));
  // Les symboles de la maison (poste, Warngeber, Zentrale) : incrustés une fois, seulement si une feuille en porte.
  const symbole = {};
  const arten = [...new Set(plaene.flatMap((p) => p.elemente.filter((e) => e.t === "bild").map((e) => e.art)))];
  if (arten.length) {
    const { SYMBOL_BILD, symbolBytes } = await import("./symbolBilder.js");
    for (const art of arten) if (SYMBOL_BILD[art]) symbole[art] = SYMBOL_BILD[art].typ === "png" ? await doc.embedPng(symbolBytes(art)) : await doc.embedJpg(symbolBytes(art));
  }
  // Les signatures tracées dans l'app : chaque image une fois ; une image illisible laisse sa case vide.
  const signaturen = new Map();
  for (const e of plaene.flatMap((p) => p.elemente.filter((x) => x.t === "signatur"))) {
    if (signaturen.has(e.bild)) continue;
    try { signaturen.set(e.bild, await doc.embedPng(e.bild)); } catch { signaturen.set(e.bild, null); }
  }
  plaene.forEach((plan, i) => {
    for (const u of plan.ueberlaeufe) ueberlaeufe.push({ blatt: i + 1, ...u });
    const page = doc.addPage([SEITE.breite, SEITE.hoehe]);
    const y = (oben) => SEITE.hoehe - oben;
    for (const e of plan.elemente) {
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
      } else if (e.t === "hintergrund" && lp) {
        // La page d'origine, tournée pour se lire droit (même pose que dossierPdfTeile.js elementeZeichnen).
        const d = lp.drehung;
        const k = e.w / (d === 90 || d === 270 ? lp.seite.height : lp.seite.width);
        const X = e.x; const Y = y(e.y + e.h);
        const lage = { 0: [X, Y, 0], 90: [X, Y + lp.seite.width * k, -90], 180: [X + lp.seite.width * k, Y + lp.seite.height * k, 180], 270: [X + lp.seite.height * k, Y, 90] }[d];
        page.drawPage(lp.seite, { x: lage[0], y: lage[1], xScale: k, yScale: k, rotate: pdfLib.degrees(lage[2]) });
      } else if (e.t === "signatur") {
        const bild = signaturen.get(e.bild);
        if (bild) {
          // À ses proportions, centrée dans sa case.
          const k = Math.min(e.w / bild.width, e.h / bild.height);
          page.drawImage(bild, { x: e.x + (e.w - bild.width * k) / 2, y: y(e.y + e.h) + (e.h - bild.height * k) / 2, width: bild.width * k, height: bild.height * k });
        }
      } else if (e.t === "bild") {
        if (symbole[e.art]) page.drawImage(symbole[e.art], { x: e.x, y: y(e.y + e.h), width: e.w, height: e.h });
      } else if (e.t === "text") {
        const s = druckbar(e.text);
        const schrift = e.fett ? fett : normal;
        const w = schrift.widthOfTextAtSize(s, e.size);
        const x = e.anker === "m" ? e.x - w / 2 : e.anker === "r" ? e.x - w : e.x;
        page.drawText(s, { x, y: y(e.y), size: e.size, font: schrift, color: farbe(e.farbe) });
      }
    }
  });
  return { bytes: await doc.save(), ueberlaeufe };
}
