// ============================================================
//  PROJEKTIERUNG · LA FEUILLE DE LF-SIGNALISIERUNG, MESURÉE AVANT D'ÊTRE
//  ÉCRITE (calcul pur)
//
//  Même règle que `blattPlan.js` : on MESURE avant d'écrire. Ce fichier rend
//  des pages — chaque trait, chaque cadre, chaque texte avec sa place et sa
//  taille — et la liste des textes qui débordent de leur case. Il ne trace
//  rien et n'importe pas pdf-lib : un banc le joue, `blattLf.js` le trace.
//
//  Une feuille A4 paysage :
//    · en-tête (Strecke, Betriebsstelle, Betra, Bremsweg, validité) ;
//    · schéma à l'échelle des km, deux voies par page (`lfSchema.js`) ;
//    · tableau des signaux et des aimants par voie et par sens, dans
//      l'ordre de marche ;
//    · liste de matériel ; remarques fixes ;
//    · cases Planer / Planprüfer : JAMAIS fabriquées — le nom, la maison et
//      la date viennent de l'appelant, la colonne Unterschrift reste vide.
//  Tant que le plan n'est pas contrôlé, chaque page porte « ENTWURF ».
//  Ce qui ne tient pas sur la première page part sur des pages de suite :
//  rien n'est rapetissé jusqu'à l'illisible, rien n'est coupé en silence.
// ============================================================
import { SEITE, umbrechen } from "./blattPlan.js";
import { kmText } from "./schema.js";
import { istEntwurf } from "./ausgabeStatus.js";
import { kennzifferText, lfGleise, lfSchema } from "./lfSchema.js";
import { lfZeilen } from "./lfSignalisierung.js";
import * as W from "./blattLfWortlaut.js";

const KLEINSTE_SCHRIFT = 5;
/** Voies par schéma : la première page, puis les pages de suite. */
export const GLEISE_SEITE_1 = 2;
export const GLEISE_FOLGESEITE = 5;
/** Lignes de tableau : la première page, puis les pages de suite. */
export const ZEILEN_SEITE_1 = 21;
export const ZEILEN_FOLGESEITE = 44;
const ZEILE_H = 10.5;
/** Lignes de la liste de matériel : la première page, puis une page de suite. */
export const MATERIAL_SEITE_1 = 13;
export const MATERIAL_FOLGESEITE = 40;

/** Les outils de tracé d'une page : ils remplissent `el` et notent ce qui déborde. */
function zeichner(messen, ueberlaeufe, seite) {
  const el = [];
  const rect = (x, y, w, h, mehr = {}) => el.push({ t: "rect", x, y, w, h, ...mehr });
  const linie = (x1, y1, x2, y2, mehr = {}) => el.push({ t: "linie", x1, y1, x2, y2, ...mehr });
  const polygon = (punkte, mehr = {}) => el.push({ t: "polygon", punkte, ...mehr });
  const text = (wert, x, y, { size = 8, fett = false, anker = "l", farbe = "schwarz", max = null, feld = null } = {}) => {
    const s = String(wert ?? "");
    if (!s) return;
    let g = size;
    if (max != null) {
      while (g > KLEINSTE_SCHRIFT && messen(s, g, fett) > max) g -= 0.5;
      if (messen(s, g, fett) > max) {
        // Même à la plus petite taille le texte ne tient pas : coupé, jamais
        // écrit par-dessus la case voisine, et rendu pour l'écran.
        ueberlaeufe.push({ seite, feld: feld || s.slice(0, 24), text: s });
        let kurz = s;
        while (kurz.length > 1 && messen(`${kurz}…`, g, fett) > max) kurz = kurz.slice(0, -1);
        el.push({ t: "text", text: `${kurz}…`, x, y, size: g, fett, anker, farbe });
        return;
      }
    }
    el.push({ t: "text", text: s, x, y, size: g, fett, anker, farbe });
  };
  const zelle = (x, y, w, h, wert, o = {}) => {
    rect(x, y, w, h, { fill: o.grau ? "grau" : null, strich: o.strich ?? 0.8 });
    const size = o.size ?? 8;
    const anker = o.anker || "m";
    const tx = anker === "m" ? x + w / 2 : anker === "r" ? x + w - 3 : x + 3;
    text(wert, tx, y + h / 2 + size * 0.35, { ...o, size, anker, max: w - 5 });
  };
  const absatz = (wert, x, y, max, { size = 7, fett = false, farbe = "schwarz", zeilen = 3, feld = null } = {}) => {
    const z = umbrechen(wert, max, size, fett, messen);
    if (z.length > zeilen) ueberlaeufe.push({ seite, feld: feld || "absatz", text: String(wert) });
    z.slice(0, zeilen).forEach((s, i) => text(s, x, y + i * (size + 1.6), { size, fett, farbe, max, feld }));
    return Math.min(z.length, zeilen);
  };
  return { el, rect, linie, polygon, text, zelle, absatz };
}

/** Ce que la dernière colonne dit d'une ligne. */
function zusatzText(z) {
  if (z.typ === "signal") return z.merkmale.map((m) => W.LF_MERKMAL[m] || m).join(", ");
  return [W.lfBezugText(z.bezug, z.versatzM), z.pruefKmh != null ? W.lfPruefText(z.pruefKmh) : null, ...z.merkmale.map((m) => W.LF_MERKMAL[m] || m)]
    .filter(Boolean).join(" · ");
}

/** Les lignes de la liste de matériel : [désignation, nombre]. */
export function lfMaterialZeilen(material) {
  const m = material || {};
  const aus = [];
  const kz = Object.entries(m.jeKennziffer || {}).map(([k, n]) => { const [signal, wert] = k.split("|"); return { signal, wert: Number(wert), n }; })
    .sort((a, b) => a.signal.localeCompare(b.signal) || a.wert - b.wert);
  for (const x of kz.filter((k) => k.signal === "lf1")) aus.push([W.lfMaterialSignal("lf1", kennzifferText(x.wert)), x.n]);
  if (m.lf1Lichter) aus.push([W.LF_MATERIAL_LICHTER, m.lf1Lichter]);
  for (const x of kz.filter((k) => k.signal === "lf12")) aus.push([W.lfMaterialSignal("lf12", kennzifferText(x.wert)), x.n]);
  if (m.lf2) aus.push([W.LF_SIGNAL.lf2, m.lf2]);
  if (m.lf3) aus.push([W.LF_SIGNAL.lf3, m.lf3]);
  if (m.richtungspfeile) aus.push([W.LF_MATERIAL_PFEIL, m.richtungspfeile]);
  if (m.bueTafeln) aus.push([W.LF_MATERIAL_BUE, m.bueTafeln]);
  // Un aimant saisi et un aimant calculé qui portent le même nom font une seule ligne.
  const magnete = new Map();
  for (const [art, n] of Object.entries(m.magnete || {})) magnete.set(W.lfMagnetName(art), (magnete.get(W.lfMagnetName(art)) || 0) + n);
  for (const [name, n] of magnete) aus.push([name, n]);
  return aus;
}

function schemaZeichnen(z, plan, rahmen, gleise, optionen) {
  const bild = lfSchema(plan, rahmen, { gleise, absteigend: optionen.absteigend === true });
  z.rect(rahmen.x, rahmen.y, rahmen.w, rahmen.h, { strich: 0.8 });
  if (bild.fehler) { z.text(W.LF_SCHEMA_FEHLT, rahmen.x + rahmen.w / 2, rahmen.y + rahmen.h / 2, { anker: "m", farbe: "rot" }); return; }
  for (const m of bild.marken) z.linie(m.x, rahmen.y + 3, m.x, bild.achse.y - 4, { breite: 0.3, farbe: "dunkelgrau", gestrichelt: true });
  for (const b of bild.bahnen) {
    z.linie(b.x0, b.y, b.x1, b.y, { breite: 1.2 });
    z.text(b.name === "" ? W.LF_OHNE_GLEIS : `${W.LF_SPALTE_GLEIS} ${b.name}`, b.nameX, b.y + 2.5, { size: 7, fett: true, max: b.nameBreite, feld: "gleisname" });
  }
  for (const zone of bild.zonen) {
    z.linie(zone.x0, zone.y, Math.max(zone.x1, zone.x0 + 1), zone.y, { breite: zone.verlaengert ? 2 : 4, farbe: "rot", gestrichelt: zone.verlaengert });
    if (zone.text) z.text(zone.text, (zone.x0 + zone.x1) / 2, zone.y - 3.5, { size: 6, anker: "m", farbe: "rot", fett: true });
  }
  for (const m of bild.magnete) {
    z.rect(m.x - 5, m.unten ? m.y : m.y - 6, 10, 6, { fill: "blau", strich: 0.5 });
    z.text(m.kurz, m.x, (m.unten ? m.y : m.y - 6) + 4.8, { size: 4.5, anker: "m", farbe: "weiss", fett: true });
  }
  for (const s of bild.signale) {
    z.linie(s.x, s.yGleis, s.x, s.y, { breite: 0.5 });
    if (s.form === "dreieck") {
      z.polygon([[s.x - 7, s.y - 5.5], [s.x + 7, s.y - 5.5], [s.x, s.y + 6.5]], { fill: s.farbe, strich: 0.7, gestrichelt: s.ohneLichter });
      z.text(s.zeichen, s.x, s.y + 0.5, { size: 5.5, anker: "m", fett: true });
    } else {
      z.rect(s.x - 4.5, s.y - 6, 9, 12, { fill: s.farbe, strich: 0.7 });
      z.text(s.zeichen, s.x, s.y + 2.2, { size: s.zeichen.length > 1 ? 5 : 6.5, anker: "m", fett: true });
    }
    // Le sens de marche du signal : une petite flèche vers lui.
    z.text(s.nachRechts ? ">" : "<", s.x + (s.nachRechts ? -9.5 : 9.5), s.y + 2, { size: 5.5, anker: "m", farbe: "dunkelgrau" });
    if (s.richtungspfeil) z.text("^", s.x + (s.nachRechts ? 9 : -9), s.y + 3, { size: 6, anker: "m", fett: true });
  }
  z.linie(bild.achse.x0, bild.achse.y, bild.achse.x1, bild.achse.y, { breite: 0.8 });
  for (const m of bild.marken) {
    z.linie(m.x, bild.achse.y - 3, m.x, bild.achse.y + 3, { breite: 0.6 });
    if (m.label) z.text(m.label, m.x, bild.achse.y + 10.5, { size: 6, anker: "m" });
  }
  z.text(W.LF_SPALTE_KM, rahmen.x + 3, bild.achse.y + 10.5, { size: 6, fett: true });
}

function tabelleZeichnen(z, zeilen, x, y, breite) {
  // Sept colonnes ; la dernière prend ce qui reste.
  const fest = [50, 52, 100, 22, 44, 52];
  const b = [...fest, breite - fest.reduce((a, n) => a + n, 0)];
  const titel = [W.LF_SPALTE_GLEIS, W.LF_SPALTE_RICHTUNG, W.LF_SPALTE_SIGNAL, W.LF_SPALTE_KZ, W.LF_SPALTE_KM, W.LF_SPALTE_SEITE, W.LF_SPALTE_ZUSATZ];
  let xx = x;
  titel.forEach((t, i) => { z.zelle(xx, y, b[i], 11, t, { fett: true, size: 7, grau: true }); xx += b[i]; });
  zeilen.forEach((r, n) => {
    const yy = y + 11 + n * ZEILE_H;
    const werte = [
      r.gleis ?? W.LF_OHNE_GLEIS, W.LF_RICHTUNG[r.richtung] || "",
      r.typ === "signal" ? W.LF_SIGNAL[r.signal] : W.lfMagnetName(r.art),
      kennzifferText(r.kennziffer), r.km == null ? W.LF_KM_OFFEN : kmText(r.km),
      r.typ === "magnet" ? W.LF_SEITE_SCHIENE : W.LF_SEITE[r.seite] || "", zusatzText(r),
    ];
    xx = x;
    werte.forEach((w, i) => {
      z.zelle(xx, yy, b[i], ZEILE_H, w, { size: 6.5, anker: i === 4 ? "r" : i === 3 ? "m" : "l", fett: i === 4, feld: `tabelle_${titel[i]}` });
      xx += b[i];
    });
  });
}

/**
 * @param {object} plan     ce que rend lfPlanen()
 * @param {(text:string,size:number,fett:boolean)=>number} messen  largeur d'un texte, en points
 * @param {object} optionen { status, kopf:{strecke, betriebsstelle, betraNr, bremswegM, gueltigVom, gueltigBis},
 *                            bemerkung, absteigend, planer:{firma,name,datum}, pruefer:{…} }
 * @returns {{seiten:Array<{elemente:Array}>, ueberlaeufe:Array<{seite:number,feld:string,text:string}>}}
 */
export function blattLfPlan(plan, messen, optionen = {}) {
  const ueberlaeufe = [];
  const kopf = optionen.kopf || {};
  const entwurf = istEntwurf(optionen.status);
  const gleise = lfGleise(plan);
  const zeilen = lfZeilen(plan);

  // Le découpage en pages, connu avant d'écrire la première.
  const schemaFolge = [];
  for (let i = GLEISE_SEITE_1; i < gleise.length; i += GLEISE_FOLGESEITE) schemaFolge.push(gleise.slice(i, i + GLEISE_FOLGESEITE));
  const tabelleFolge = [];
  for (let i = ZEILEN_SEITE_1; i < zeilen.length; i += ZEILEN_FOLGESEITE) tabelleFolge.push(zeilen.slice(i, i + ZEILEN_FOLGESEITE));
  const material = lfMaterialZeilen(plan.material);
  // Une liste trop longue pour sa case part ENTIÈRE sur une page de suite :
  // une liste de matériel coupée en deux se lit mal et se commande mal.
  const materialFolge = [];
  if (material.length > MATERIAL_SEITE_1) for (let i = 0; i < material.length; i += MATERIAL_FOLGESEITE) materialFolge.push(material.slice(i, i + MATERIAL_FOLGESEITE));
  const von = 1 + schemaFolge.length + tabelleFolge.length + materialFolge.length;
  const seiten = [];

  const rahmenSeite = (nr, untertitel) => {
    const z = zeichner(messen, ueberlaeufe, nr);
    const titel = [kopf.betraNr ? W.lfTitelBetra(kopf.betraNr) : W.LF_TITEL, untertitel, von > 1 ? W.lfBlattZaehler(nr, von) : null].filter(Boolean).join(" · ");
    z.text(titel, 15, 50, { size: 10, fett: true, max: 600, feld: "titel" });
    if (entwurf) z.text(W.LF_ENTWURF, 827, 50, { size: 10, fett: true, anker: "r", farbe: "rot" });
    z.rect(15, 58, 812, 527, { strich: 1.6 });
    return z;
  };

  // ── Page 1 ──
  const z = rahmenSeite(1, null);
  const bremsweg = [...new Set(plan.stellen.filter((s) => !s.fehler && s.bremswegM != null).map((s) => s.bremswegM))];
  const kopfZeilen = [
    [[W.LF_KOPF_STRECKE, kopf.strecke, "strecke"], [W.LF_KOPF_BETRIEBSSTELLE, kopf.betriebsstelle, "betriebsstelle"], [W.LF_KOPF_BETRA, kopf.betraNr, "betraNr"],
      [W.LF_KOPF_BREMSWEG, bremsweg.length === 1 ? `${bremsweg[0]} m` : bremsweg.length > 1 ? W.LF_SIEHE_TABELLE : "", "bremsweg"]],
    [[W.LF_KOPF_GUELTIG_VOM, kopf.gueltigVom, "gueltigVom"], [W.LF_KOPF_GUELTIG_BIS, kopf.gueltigBis, "gueltigBis"],
      [W.LF_KOPF_ANZAHL, String(plan.stellen.filter((s) => !s.fehler).length), "anzahl"], [W.LF_KOPF_REGEL, W.LF_REGEL_STAND, "regel"]],
  ];
  kopfZeilen.forEach((reihe, r) => reihe.forEach(([label, wert, feld], i) => {
    const x = 15 + i * 203;
    z.zelle(x, 58 + r * 17, 88, 17, label, { fett: true, size: 7.5, grau: true, feld: `kopf_${feld}_titel` });
    z.zelle(x + 88, 58 + r * 17, 115, 17, wert, { size: 8.5, feld: `kopf_${feld}` });
  }));

  schemaZeichnen(z, plan, { x: 27, y: 98, w: 788, h: 196 }, gleise.slice(0, GLEISE_SEITE_1), optionen);
  z.absatz(W.LF_LEGENDE, 27, 302, 788, { size: 6, farbe: "dunkelgrau", zeilen: 2, feld: "legende" });

  tabelleZeichnen(z, zeilen.slice(0, ZEILEN_SEITE_1), 27, 320, 494);

  // Matériel.
  z.rect(528, 320, 287, 126, { strich: 1.2 });
  z.zelle(528, 320, 287, 11, W.LF_MATERIAL_TITEL, { fett: true, size: 8, grau: true });
  const materialZeile = (zz, wort, n, x, y, breite) => {
    zz.text(wort, x + 4, y, { size: 6.5, max: breite - 56, feld: "material" });
    zz.text(`${n} ${W.LF_STUECK}`, x + breite - 4, y, { size: 6.5, fett: true, anker: "r", max: 46, feld: "material_anzahl" });
  };
  if (!material.length) z.text(W.LF_MATERIAL_LEER, 533, 340, { size: 7, farbe: "dunkelgrau" });
  else if (materialFolge.length) z.text(W.lfMaterialSieheBlatt(2 + schemaFolge.length + tabelleFolge.length), 533, 340, { size: 7, fett: true, max: 277, feld: "material" });
  else material.forEach(([wort, n], i) => materialZeile(z, wort, n, 528, 340 + i * 8.6, 287));

  // Remarques : deux phrases fixes, le compte des alertes ouvertes, la remarque saisie.
  z.rect(528, 450, 287, 56, { strich: 1.2 });
  z.zelle(528, 450, 287, 11, W.LF_BEMERKUNG_TITEL, { fett: true, size: 8, grau: true });
  let y = 469.5;
  y += z.absatz(W.LF_BEMERKUNG_AUFTRAG, 532, y, 279, { size: 5.5, zeilen: 2, feld: "bemerkung_auftrag" }) * 7.1;
  y += z.absatz(W.LF_BEMERKUNG_KM, 532, y, 279, { size: 5.5, zeilen: 1, feld: "bemerkung_km" }) * 7.1;
  const offen = (plan.hinweise || []).length;
  const rest = [offen ? W.lfBemerkungHinweise(offen) : null, optionen.bemerkung].filter(Boolean).join(" ");
  if (rest) z.absatz(rest, 532, y, 279, { size: 5.5, fett: true, zeilen: 2, feld: "bemerkung" });

  // Signatures : jamais fabriquées.
  const sx = [588, 668, 728, 768];
  const sb = [80, 60, 40, 47];
  z.rect(528, 510, 287, 65, { strich: 1.2 });
  z.zelle(528, 510, 60, 11, "", { grau: true });
  W.LF_UNTERSCHRIFT_SPALTEN.forEach((t, i) => z.zelle(sx[i], 510, sb[i], 11, t, { size: 7, grau: true }));
  [[W.LF_ROLLE_PLANER, optionen.planer], [W.LF_ROLLE_PRUEFER, optionen.pruefer], [W.LF_ROLLE_AUFSTELLUNG, null]].forEach(([rolle, wer], i) => {
    const yy = 521 + i * 18;
    z.zelle(528, yy, 60, 18, rolle, { fett: true, size: 7.5, feld: rolle });
    const w = wer || {};
    [w.firma, w.name, w.datum, ""].forEach((v, k) => z.zelle(sx[k], yy, sb[k], 18, v, { size: 7.5, feld: `${rolle}_${W.LF_UNTERSCHRIFT_SPALTEN[k]}` }));
  });
  seiten.push({ elemente: z.el });

  // ── Pages de suite : les voies qui ne tenaient pas, puis les lignes qui ne tenaient pas ──
  schemaFolge.forEach((teil, i) => {
    const s = rahmenSeite(2 + i, W.LF_FORTSETZUNG_SCHEMA);
    schemaZeichnen(s, plan, { x: 27, y: 70, w: 788, h: 484 }, teil, optionen);
    s.absatz(W.LF_LEGENDE, 27, 564, 788, { size: 6, farbe: "dunkelgrau", zeilen: 2, feld: "legende" });
    seiten.push({ elemente: s.el });
  });
  tabelleFolge.forEach((teil, i) => {
    const s = rahmenSeite(2 + schemaFolge.length + i, W.LF_FORTSETZUNG_TABELLE);
    tabelleZeichnen(s, teil, 27, 70, 788);
    seiten.push({ elemente: s.el });
  });

  materialFolge.forEach((teil, i) => {
    const s = rahmenSeite(2 + schemaFolge.length + tabelleFolge.length + i, W.LF_FORTSETZUNG_MATERIAL);
    s.rect(27, 70, 500, 11 + MATERIAL_FOLGESEITE * 12 + 6, { strich: 1.2 });
    s.zelle(27, 70, 500, 11, W.LF_MATERIAL_TITEL, { fett: true, size: 8, grau: true });
    teil.forEach(([wort, n], k) => {
      s.text(wort, 33, 94 + k * 12, { size: 8, max: 400, feld: "material" });
      s.text(`${n} ${W.LF_STUECK}`, 521, 94 + k * 12, { size: 8, fett: true, anker: "r", max: 80, feld: "material_anzahl" });
    });
    seiten.push({ elemente: s.el });
  });

  return { seiten, ueberlaeufe };
}

export { SEITE };
