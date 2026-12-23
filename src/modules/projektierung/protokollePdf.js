// ============================================================
//  PROJEKTIERUNG · LES PROTOCOLES EN PDF
//
//  Met en page la description de protokolle.js : A4 portrait, un protocole
//  commence toujours sur une page neuve, un tableau trop long continue sur la
//  page suivante avec son en-tête. Rien n'est décidé ici.
//
//  pdf-lib est REÇU en paramètre (comme dans blatt.js). `protokollSeiten`
//  ajoute les pages à un document EXISTANT : le dossier PDF complet l'appelle
//  avec son propre document ; `protokollePdf` en crée un pour l'écran.
// ============================================================
import { druckbar } from "./blatt.js";
import { istEntwurf } from "./ausgabeStatus.js";

export const SEITE = Object.freeze({ breite: 595, hoehe: 842, rand: 40 });
const BREITE = SEITE.breite - 2 * SEITE.rand;
const UNTEN = SEITE.hoehe - 46;      // au-dessous : le pied de page
const ZEILE = 17;
const KASTEN = 9;
const GRAU = [0.86, 0.86, 0.86];
const DUNKEL = [0.4, 0.4, 0.4];
const ROT = [0.8, 0, 0];

/** Coupe un texte trop large pour sa case ; rend aussi s'il a été coupé. */
function kuerzen(text, max, size, fett, messen) {
  const t = String(text ?? "");
  if (messen(t, size, fett) <= max) return { text: t, gekuerzt: false };
  let s = t;
  while (s.length > 1 && messen(`${s}…`, size, fett) > max) s = s.slice(0, -1);
  return { text: `${s}…`, gekuerzt: true };
}

/** Coupe aux espaces en lignes d'au plus `max` de large. */
function umbrechen(text, max, size, fett, messen) {
  const zeilen = [];
  let lauf = "";
  for (const wort of String(text ?? "").split(/\s+/).filter(Boolean)) {
    const probe = lauf ? `${lauf} ${wort}` : wort;
    if (lauf && messen(probe, size, fett) > max) { zeilen.push(lauf); lauf = wort; } else lauf = probe;
  }
  if (lauf) zeilen.push(lauf);
  return zeilen;
}

/**
 * La mise en page d'UN protocole, sans pdf-lib (pour le banc).
 * @param {object} p        un protocole de protokolle()
 * @param {(text:string, size:number, fett?:boolean)=>number} messen
 * @param {object} optionen { firma, status }
 * @returns {{seiten:Array<{elemente:Array}>, ueberlaeufe:Array<{feld:string, text:string}>}}
 *   éléments : {t:"text"|"rect"|"linie", …}, y compté depuis le HAUT de la page.
 */
export function protokollLayout(p, messen, optionen = {}) {
  const seiten = [];
  const ueberlaeufe = [];
  const x0 = SEITE.rand;
  let el = null;
  let y = 0;
  const text = (t, x, yy, size = 9, mehr = {}) => el.push({ t: "text", text: t, x, y: yy, size, ...mehr });
  const neueSeite = () => {
    el = [];
    seiten.push({ elemente: el });
    text(p.titel, x0, 52, 14, { fett: true });
    text(`Blatt ${p.blatt}${p.gleis ? ` · ${p.gleis}` : ""}`, x0 + BREITE, 52, 9, { anker: "r" });
    // Comme la feuille : tant que la planification a des Hinweise ouverts, chaque page le dit.
    if (istEntwurf(optionen.status)) text("ENTWURF – nicht geprüft", x0 + BREITE, 34, 9, { fett: true, anker: "r", farbe: "rot" });
    if (optionen.firma) text(String(optionen.firma), x0, 34, 8, { farbe: "dunkelgrau" });
    el.push({ t: "linie", x1: x0, y1: 60, x2: x0 + BREITE, y2: 60, breite: 1 });
    umbrechen(p.fuss, BREITE, 7, false, messen).slice(0, 2).forEach((z, i) => text(z, x0, SEITE.hoehe - 30 + i * 9, 7, { farbe: "dunkelgrau" }));
    y = 76;
  };
  const platz = (h) => { if (y + h > UNTEN) neueSeite(); };
  neueSeite();

  // ── En-tête : deux colonnes, valeur pré-remplie ou ligne à écrire ──
  // Une valeur trop longue pour une demi-largeur prend la ligne entière.
  const halb = BREITE / 2;
  let spalte = 0;
  for (const [label, wert] of p.kopf || []) {
    const lang = wert != null && messen(wert, 9, true) > halb - 100;
    if (lang && spalte === 1) { y += ZEILE; spalte = 0; }
    if (spalte === 0) platz(ZEILE);
    const x = x0 + spalte * halb;
    const b = lang ? BREITE : halb;
    text(`${label}:`, x, y + 11, 8, { farbe: "dunkelgrau" });
    if (wert == null) el.push({ t: "linie", x1: x + 88, y1: y + 13, x2: x + b - 12, y2: y + 13, breite: 0.5 });
    else { const k = kuerzen(wert, b - 100, 9, true, messen); if (k.gekuerzt) ueberlaeufe.push({ feld: label, text: String(wert) }); text(k.text, x + 88, y + 11, 9, { fett: true }); }
    if (lang || spalte === 1) { y += ZEILE; spalte = 0; } else spalte = 1;
  }
  if (spalte === 1) y += ZEILE;
  y += 6;

  const titel = (t) => { platz(ZEILE + 22); text(t, x0, y + 11, 10, { fett: true }); y += 16; };

  for (const a of p.abschnitte || []) {
    if (a.art === "tabelle") {
      const summe = a.spalten.reduce((s, c) => s + c.b, 0);
      const breiten = a.spalten.map((c) => (c.b / summe) * BREITE);
      const kopfzeile = () => {
        let x = x0;
        a.spalten.forEach((c, i) => {
          el.push({ t: "rect", x, y, w: breiten[i], h: ZEILE, fill: "grau", strich: 0.6 });
          const k = kuerzen(c.titel, breiten[i] - 4, 7, true, messen);
          if (k.gekuerzt) ueberlaeufe.push({ feld: a.titel, text: c.titel });
          text(k.text, x + 2, y + 11, 7, { fett: true });
          x += breiten[i];
        });
        y += ZEILE;
      };
      titel(a.titel);
      kopfzeile();
      for (const zeile of a.zeilen) {
        if (y + ZEILE > UNTEN) { neueSeite(); titel(`${a.titel} (Fortsetzung)`); kopfzeile(); }
        let x = x0;
        a.spalten.forEach((c, i) => {
          const zelle = zeile[i];
          const art = zelle && typeof zelle === "object" ? zelle.art : c.art;
          el.push({ t: "rect", x, y, w: breiten[i], h: ZEILE, strich: 0.6 });
          if (typeof zelle === "string" && zelle) {
            const k = kuerzen(zelle, breiten[i] - 4, 8, false, messen);
            if (k.gekuerzt) ueberlaeufe.push({ feld: a.titel, text: zelle });
            text(k.text, x + 2, y + 11.5, 8);
          } else if (art === "kasten") el.push({ t: "rect", x: x + (breiten[i] - KASTEN) / 2, y: y + (ZEILE - KASTEN) / 2, w: KASTEN, h: KASTEN, strich: 0.8, kasten: true });
          x += breiten[i];
        });
        y += ZEILE;
      }
      y += 8;
    } else if (a.art === "punkte") {
      titel(a.titel);
      for (const punkt of a.punkte) {
        const zeilen = umbrechen(punkt, BREITE - 18, 9, false, messen);
        platz(zeilen.length * 11 + 5);
        el.push({ t: "rect", x: x0, y: y + 1, w: KASTEN, h: KASTEN, strich: 0.8, kasten: true });
        zeilen.forEach((z, i) => text(z, x0 + 16, y + 9 + i * 11, 9));
        y += zeilen.length * 11 + 5;
      }
      y += 6;
    } else if (a.art === "felder") {
      titel(a.titel);
      for (const feld of a.felder) {
        platz(ZEILE + 2);
        const k = kuerzen(`${feld}:`, BREITE * 0.6, 9, false, messen);
        if (k.gekuerzt) ueberlaeufe.push({ feld: a.titel, text: feld });
        text(k.text, x0, y + 11, 9);
        el.push({ t: "linie", x1: x0 + Math.min(BREITE * 0.62, messen(k.text, 9, false) + 8), y1: y + 13, x2: x0 + BREITE, y2: y + 13, breite: 0.5 });
        y += ZEILE + 2;
      }
      y += 6;
    } else if (a.art === "linien") {
      titel(a.titel);
      for (let i = 0; i < a.anzahl; i += 1) { platz(ZEILE); el.push({ t: "linie", x1: x0, y1: y + 14, x2: x0 + BREITE, y2: y + 14, breite: 0.5 }); y += ZEILE; }
      y += 6;
    }
  }

  // ── Signatures : jamais coupées de leur ligne ──
  const n = (p.unterschriften || []).length;
  if (n) {
    platz(74);
    y += 34;
    const b = BREITE / n;
    p.unterschriften.forEach((u, i) => {
      const x = x0 + i * b;
      el.push({ t: "linie", x1: x, y1: y, x2: x + b - 20, y2: y, breite: 0.8, unterschrift: u.rolle });
      text(`${u.rolle} (Name, Datum, Unterschrift)`, x, y + 11, 8, { farbe: "dunkelgrau" });
    });
    y += 24;
  }
  seiten.forEach((s, i) => s.elemente.push({ t: "text", text: `Seite ${i + 1} von ${seiten.length}`, x: x0 + BREITE, y: SEITE.hoehe - 30, size: 7, anker: "r", farbe: "dunkelgrau" }));
  return { seiten, ueberlaeufe };
}

/**
 * Ajoute les pages des protocoles à un document pdf-lib EXISTANT.
 * @param {object} pdfLib      le module pdf-lib déjà chargé
 * @param {object} doc         un PDFDocument (celui du dossier complet)
 * @param {Array} protokolle   la liste de protokolle().protokolle
 * @param {object} optionen    { firma, arten: ["aufbau", …] pour n'en tracer qu'une partie }
 * @returns {Promise<{seiten:number, ueberlaeufe:Array}>}
 */
export async function protokollSeiten(pdfLib, doc, protokolle, optionen = {}) {
  const { StandardFonts, rgb } = pdfLib;
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const messen = (t, size, f) => (f ? fett : normal).widthOfTextAtSize(druckbar(t), size);
  const schwarz = rgb(0, 0, 0);
  const ueberlaeufe = [];
  let seiten = 0;
  const liste = (protokolle || []).filter((p) => !Array.isArray(optionen.arten) || optionen.arten.includes(p.art));
  for (const p of liste) {
    const plan = protokollLayout(p, messen, optionen);
    for (const u of plan.ueberlaeufe) ueberlaeufe.push({ blatt: p.blatt, art: p.art, ...u });
    for (const s of plan.seiten) {
      const page = doc.addPage([SEITE.breite, SEITE.hoehe]);
      seiten += 1;
      const y = (oben) => SEITE.hoehe - oben;
      for (const e of s.elemente) {
        if (e.t === "rect") {
          page.drawRectangle({ x: e.x, y: y(e.y + e.h), width: e.w, height: e.h, color: e.fill ? rgb(...GRAU) : undefined, borderColor: schwarz, borderWidth: e.strich ?? 0.8 });
        } else if (e.t === "linie") {
          page.drawLine({ start: { x: e.x1, y: y(e.y1) }, end: { x: e.x2, y: y(e.y2) }, thickness: e.breite ?? 0.8, color: schwarz });
        } else if (e.t === "text") {
          const t = druckbar(e.text);
          const schrift = e.fett ? fett : normal;
          const w = schrift.widthOfTextAtSize(t, e.size);
          page.drawText(t, { x: e.anker === "r" ? e.x - w : e.x, y: y(e.y), size: e.size, font: schrift, color: e.farbe === "dunkelgrau" ? rgb(...DUNKEL) : e.farbe === "rot" ? rgb(...ROT) : schwarz });
        }
      }
    }
  }
  return { seiten, ueberlaeufe };
}

/** Les protocoles seuls, dans leur propre document. */
export async function protokollePdf(pdfLib, protokolle, optionen = {}) {
  const doc = await pdfLib.PDFDocument.create();
  const erstes = (protokolle || [])[0];
  doc.setTitle(druckbar(`Protokolle Warnsystem ${erstes && erstes.kopf && erstes.kopf[0] ? erstes.kopf[0][1] || "" : ""}`).trim());
  const r = await protokollSeiten(pdfLib, doc, protokolle, optionen);
  return { bytes: await doc.save(), ...r };
}
