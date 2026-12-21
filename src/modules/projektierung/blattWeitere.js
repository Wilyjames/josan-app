// ============================================================
//  PROJEKTIERUNG · LES AUTRES FEUILLES EN PDF
//  (Feste Absperrung, plan de postes, signaux d'une voie fermée)
//
//  Pourquoi : le Sicherungsplan demande, en 3.5 et 3.7, « Anzahl und
//  Standorte » des postes « ggf. Skizze beifügen », et la Feste Absperrung
//  part avec la Freigabe du système (Anlage 8). Jusqu'ici le module rendait
//  des nombres ; ces feuilles les mettent sur un schéma à l'échelle des km,
//  au format de la maison (A4 paysage), prêtes à être jointes.
//
//  Même règle que `blattPlan.js` / `blatt.js`, importés sans y toucher :
//    · on MESURE avant d'écrire ; un texte qui ne tient pas est réduit, puis
//      replié sur deux lignes s'il tient ainsi dans sa case (18.11.2026 : le lieu
//      d'un plan sur deux lignes VzG perdait sa fin, renvoi « (*) » compris), et
//      seulement alors coupé avec « … », jamais écrit sur la case voisine ; le
//      débordement est rendu dans `ueberlaeufe` pour que l'écran le montre ;
//    · tant que le dossier n'est pas contrôlé, la feuille porte « ENTWURF » ;
//    · les cases Planer et Planprüfer ne reçoivent que ce qui a été saisi ;
//      la signature n'est jamais fabriquée ;
//    · rien ne repose sur la couleur seule : chaque symbole porte son sigle,
//      chaque trait son nom.
//  Le plan (`…Plan`) est pur : un banc le joue sans pdf-lib, l'écran peut le
//  tracer en SVG. `weiterePdf` le trace tel quel ; pdf-lib est reçu en
//  paramètre, comme dans `blatt.js`.
//
//  Sources des contenus : celles de `weitereProjektierungen.js` ; le Wortlaut
//  allemand imprimé vit dans `blattWeitereWortlaut.js`.
// ============================================================
import { SEITE, umbrechen } from "./blattPlan.js";
import { druckbar } from "./blatt.js";
import { kmText } from "./schema.js";
import { istEntwurf } from "./ausgabeStatus.js";
import { AUFTRAGSORT_FREIE_STRECKE } from "./blattWortlaut.js";
import * as W from "./blattWeitereWortlaut.js";

const KLEINSTE_SCHRIFT = 5;
const FARBEN = {
  schwarz: [0, 0, 0], rot: [0.8, 0, 0], blau: [0.05, 0.3, 0.7], grau: [0.86, 0.86, 0.86],
  dunkelgrau: [0.4, 0.4, 0.4], gelb: [1, 0.85, 0.2], weiss: [1, 1, 1],
};

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const zahlText = (n) => (n == null || n === "" ? "" : String(n).replace(".", ","));
const meter = (n, stellen = 0) => (istZahl(n) ? `${n.toFixed(stellen).replace(".", ",")} m` : "");
const rund3 = (x) => Math.round(x * 1000) / 1000;

/** Les outils de tracé d'une feuille : ils posent des éléments, ils ne dessinent rien. */
function zeichner(messen) {
  const el = [];
  const ueberlaeufe = [];
  const rect = (x, y, w, h, mehr = {}) => el.push({ t: "rect", x, y, w, h, ...mehr });
  const linie = (x1, y1, x2, y2, mehr = {}) => el.push({ t: "linie", x1, y1, x2, y2, ...mehr });
  const text = (wert, x, y, { size = 8, fett = false, anker = "l", farbe = "schwarz", max = null, feld = null, hoehe = null, mitte = null } = {}) => {
    const s = String(wert ?? "");
    if (!s) return;
    let g = size;
    if (max != null) {
      while (g > KLEINSTE_SCHRIFT && messen(s, g, fett) > max) g -= 0.5;
      if (messen(s, g, fett) > max) {
        // Avant de couper : deux lignes, à la plus grande taille qui tient dans la largeur ET la hauteur de la case
        // (la règle de la feuille principale, blattPlan.js). Le texte reste lu en entier.
        const m = mitte != null ? mitte : y - size * 0.35;
        for (let g2 = size; g2 >= KLEINSTE_SCHRIFT; g2 -= 0.5) {
          if (hoehe != null && g2 * 2.1 > hoehe) continue;
          const zwei = umbrechen(s, max, g2, fett, messen);
          if (zwei.length === 2 && zwei.every((zeile) => messen(zeile, g2, fett) <= max)) {
            el.push({ t: "text", text: zwei[0], x, y: m - g2 * 0.25, size: g2, fett, anker, farbe });
            el.push({ t: "text", text: zwei[1], x, y: m + g2 * 0.85, size: g2, fett, anker, farbe });
            return;
          }
        }
        ueberlaeufe.push({ feld: feld || s.slice(0, 24), text: s });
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
    text(wert, tx, y + h / 2 + size * 0.35, { ...o, size, anker, max: w - 5, hoehe: h - 2, mitte: y + h / 2 });
  };
  /** Une liste de phrases, chacune repliée ; rend le y suivant. Ce qui dépasse `bisY` est signalé. */
  const liste = (saetze, x, y, max, { size = 6.5, bisY = Infinity, feld = "liste" } = {}) => {
    let cy = y;
    for (const satz of saetze.filter(Boolean)) {
      const zeilen = umbrechen(satz, max - 8, size, false, messen);
      if (cy + zeilen.length * (size + 1.6) > bisY) { ueberlaeufe.push({ feld, text: satz }); continue; }
      text("–", x, cy, { size });
      zeilen.forEach((s, i) => text(s, x + 8, cy + i * (size + 1.6), { size, max: max - 8, feld }));
      cy += zeilen.length * (size + 1.6) + 2.4;
    }
    return cy;
  };
  return { el, ueberlaeufe, rect, linie, text, zelle, liste };
}

/** Titre, mention ENTWURF, cadre et en-tête communs. */
function kopf(z, titel, k, optionen) {
  const entwurf = istEntwurf(optionen.status);
  const teil = optionen.von > 1 ? W.blattVon(optionen.nr, optionen.von) : "";
  z.text(`${titel} ${k.sicherungsplanNr || ""}${teil}`, 15, 50, { size: 10, fett: true, max: 560, feld: "titel" });
  if (entwurf) z.text(W.ENTWURF, 827, 50, { size: 10, fett: true, anker: "r", farbe: "rot" });
  z.rect(15, 58, 812, 527, { strich: 1.6 });
  const vom = k.gueltigVom || {};
  const bis = k.gueltigBis || {};
  const zeit = (d) => [d.datum, d.uhrzeit].filter(Boolean).join("  ");
  [[15, 170, W.KOPF_SIPLA, k.sicherungsplanNr, 11, "sicherungsplanNr"], [185, 282, W.KOPF_ORT, k.auftragsort, 9, "auftragsort"],
    [467, 180, W.KOPF_VOM, zeit(vom), 9, "gueltigVom"], [647, 180, W.KOPF_BIS, zeit(bis), 9, "gueltigBis"]].forEach(([x, w, label, wert, size, feld]) => {
    z.zelle(x, 58, w, 11, label, { fett: true, size: 8 });
    z.zelle(x, 69, w, 15, wert, { size, feld });
  });
  z.zelle(15, 84, 60, 14, W.KOPF_GLEIS, { fett: true, size: 8 });
  z.zelle(75, 84, 752, 14, k.gleis, { size: 8, anker: "l", feld: "gleis" });
}

/** Planer et Planprüfer : ce qui a été saisi, jamais une signature. */
function unterschriften(z, optionen) {
  const y0 = 478;
  z.rect(27, y0, 478, 83, { strich: 1.4 });
  const spalten = [[100, 115, W.SPALTE_FIRMA], [215, 105, W.SPALTE_NAME], [320, 75, W.SPALTE_DATUM], [395, 110, W.SPALTE_UNTERSCHRIFT]];
  for (const [x, w, titel] of spalten) z.zelle(x, y0, w, 11, titel, { size: 8 });
  [[W.ROLLE_PLANER, optionen.planer], [W.ROLLE_PRUEFER, optionen.pruefer], [W.ROLLE_SICHERUNGSAUFSICHT, null]].forEach(([rolle, wer], i) => {
    const y = y0 + 11 + i * 24;
    z.zelle(27, y, 73, 24, rolle, { fett: true, size: rolle.length > 12 ? 6.5 : 8.5, feld: rolle });
    const w = wer || {};
    [w.firma, w.name, w.datum, ""].forEach((v, n) => z.zelle(spalten[n][0], y, spalten[n][1], 24, v, { size: 8.5, feld: `${rolle}_${spalten[n][2]}` }));
  });
  z.rect(512, y0, 301, 83, { strich: 1.4 });
  z.liste([W.FUSS], 518, y0 + 14, 289, { size: 7, bisY: y0 + 80, feld: "fuss" });
}

/**
 * Le schéma à l'échelle des km : la voie, des tronçons nommés, des symboles
 * à leur km. Deux symboles trop proches montent d'une rangée ; quand les
 * rangées manquent, le symbole n'est pas écrit sur un autre : il est signalé.
 * @param d { kmLinks, kmRechts, strecken:[{von,bis,worte,farbe,ebene,breite}], marken:[{km,kuerzel,fill}] }
 */
function kmSchema(z, messen, r, d) {
  z.rect(r.x, r.y, r.w, r.h, { strich: 0.8 });
  if (!istZahl(d.kmLinks) || !istZahl(d.kmRechts) || d.kmLinks === d.kmRechts) {
    z.text(W.SCHEMA_FEHLT, r.x + r.w / 2, r.y + r.h / 2, { anker: "m", farbe: "rot" });
    return null;
  }
  const x0 = r.x + 52;
  const x1 = r.x + r.w - 52;
  const xVon = (km) => x0 + ((km - d.kmLinks) / (d.kmRechts - d.kmLinks)) * (x1 - x0);
  const achseY = r.y + r.h - 24;
  const gleisY = achseY - 30;
  z.linie(x0 - 26, gleisY, x1 + 26, gleisY, { breite: 1.2 });

  const marken = [...(d.marken || [])];
  const namen = []; // la place prise par les noms écrits au-dessus de la voie
  for (const s of d.strecken || []) {
    const a = xVon(s.von);
    const b = xVon(s.bis);
    const y = gleisY + (s.ebene || 0) * 11;
    z.linie(a, y, b, y, { breite: s.breite ?? 3.5, farbe: s.farbe });
    const platz = Math.abs(b - a) - 4;
    const wort = (s.worte || []).find((w) => messen(w, 6.5, false) <= platz);
    if (wort) {
      z.text(wort, (a + b) / 2, y + (s.ebene ? 8.5 : -4), { size: 6.5, anker: "m", farbe: s.farbe });
      if (!s.ebene) namen.push([(a + b) / 2 - messen(wort, 6.5, false) / 2 - 2, (a + b) / 2 + messen(wort, 6.5, false) / 2 + 2]);
    }
    // Trop court pour porter son nom : le nom monte parmi les symboles.
    else if (s.worte && s.worte.length) marken.push({ km: (s.von + s.bis) / 2, kuerzel: s.worte[s.worte.length - 1] });
  }

  const gesetzt = marken.filter((m) => istZahl(m.km)).map((m) => ({ ...m, x: xVon(m.km), b: Math.max(20, messen(m.kuerzel, 6.5, true) + 8) })).sort((p, q) => p.x - q.x);
  const reihen = [];
  const hoechstens = Math.max(1, Math.floor((gleisY - 8 - (r.y + 4)) / 14));
  const sichtbar = [];
  for (const m of gesetzt) {
    const links = m.x - m.b / 2;
    let k = reihen.findIndex((ende) => ende + 3 <= links);
    if (k < 0) {
      if (reihen.length >= hoechstens) { z.ueberlaeufe.push({ feld: "schema_symbol", text: `${m.kuerzel} km ${kmText(m.km)}` }); continue; }
      k = reihen.length;
      reihen.push(0);
    }
    reihen[k] = m.x + m.b / 2;
    sichtbar.push({ ...m, y: r.y + 4 + k * 14 });
  }
  // Les traits de rappel d'abord, les cases ensuite : une case couvre le trait qui la croise.
  // Un trait de rappel s'arrête au-dessus d'un nom qu'il traverserait.
  for (const m of sichtbar) z.linie(m.x, m.y + 11, m.x, namen.some(([l, r2]) => m.x > l && m.x < r2) ? gleisY - 12 : gleisY, { breite: 0.4, farbe: "dunkelgrau", gestrichelt: true });
  for (const m of sichtbar) {
    z.rect(m.x - m.b / 2, m.y, m.b, 11, { fill: m.fill || "weiss", strich: 0.8 });
    z.text(m.kuerzel, m.x, m.y + 8, { size: 6.5, fett: true, anker: "m" });
  }

  // L'axe : une graduation par km cité ; deux rangées d'étiquettes, la troisième collision reste sans étiquette (le tableau porte tous les km).
  z.linie(x0, achseY, x1, achseY, { breite: 0.8 });
  z.text(W.KM_ACHSE, x0 - 30, achseY + 3, { size: 6.5, fett: true });
  const kms = [...new Set([d.kmLinks, d.kmRechts, ...(d.strecken || []).flatMap((s) => [s.von, s.bis]), ...(d.marken || []).map((m) => m.km)].filter(istZahl).map(rund3))]
    .map((km) => ({ km, x: xVon(km) })).sort((p, q) => p.x - q.x);
  const enden = [-Infinity, -Infinity];
  for (const { km, x } of kms) {
    z.linie(x, achseY - 4, x, achseY + 4, { breite: 0.8 });
    const label = kmText(km);
    const halb = messen(label, 6.5, false) / 2;
    const k = enden.findIndex((ende) => ende + 4 <= x - halb);
    if (k < 0) continue;
    enden[k] = x + halb;
    z.text(label, x, achseY + 11 + k * 8, { size: 6.5, anker: "m" });
  }
  return { xVon, gleisY, achseY };
}

/** Un tableau à colonnes ; les lignes en trop sont signalées, pas écrites hors du cadre. */
function tabelle(z, x, y, spalten, zeilen, { h = 12, hoechstens = 12, feld = "tabelle" } = {}) {
  let cx = x;
  for (const s of spalten) { z.zelle(cx, y, s.w, h, s.titel, { fett: true, size: 7.5, grau: true }); cx += s.w; }
  if (zeilen.length > hoechstens) z.ueberlaeufe.push({ feld, text: String(zeilen.length - hoechstens) });
  zeilen.slice(0, hoechstens).forEach((zeile, i) => {
    let c = x;
    spalten.forEach((s, k) => { z.zelle(c, y + (i + 1) * h, s.w, h, zeile[k], { size: 7.5, anker: s.anker || "m", feld: `${feld}_${s.titel}` }); c += s.w; });
  });
}

/** Deux colonnes : le libellé à droite, la valeur dans une case grise. */
function paare(z, x, y, bLabel, bWert, zeilen, h = 12) {
  zeilen.forEach(([label, wert], i) => {
    z.text(label, x + bLabel - 3, y + i * h + 8.5, { size: 7.5, anker: "r", max: bLabel - 6, feld: label });
    z.zelle(x + bLabel, y + i * h, bWert, h, wert, { grau: true, size: 7.5, feld: label });
  });
}

const kasten = (z, x, y, w, h, titel) => { z.rect(x, y, w, h, { strich: 1.4 }); z.zelle(x, y, w, 11, titel, { fett: true, size: 8.5 }); };
const SCHEMA_RAHMEN = Object.freeze({ x: 27, y: 104, w: 788, h: 130 });

// ─────────────────────────────────────────────────────────────────────
//  La Feste Absperrung
// ─────────────────────────────────────────────────────────────────────

const FA_EINSATZ = Object.freeze({ regelfall: W.FA_EINSATZ_REGELFALL, ueber_120: W.FA_EINSATZ_UEBER_120, nicht_zulaessig: W.FA_EINSATZ_NICHT });

/**
 * @param {object} fa  une entrée de weitereVon().festeAbsperrungen
 * @param {object} k   l'en-tête (kopfVon)
 * @param {(text:string,size:number,fett:boolean)=>number} messen
 * @param {object} optionen  { nr, von, status, planer, pruefer, planKmAbsteigend }
 */
export function festeAbsperrungPlan(fa, k, messen, optionen = {}) {
  const z = zeichner(messen);
  kopf(z, W.FA_TITEL, k, optionen);
  const rand = Math.max(0.02, (fa.kmBis - fa.kmVon) * 0.08);
  const [a, b] = [rund3(fa.kmVon - rand), rund3(fa.kmBis + rand)];
  const ue = (fa.ueberstandM || 0) / 1000;
  kmSchema(z, messen, SCHEMA_RAHMEN, {
    kmLinks: optionen.planKmAbsteigend ? b : a, kmRechts: optionen.planKmAbsteigend ? a : b,
    strecken: [
      { von: rund3(fa.kmVon + ue), bis: rund3(fa.kmBis - ue), farbe: "rot", worte: [`${W.ARBEITSSTELLE} ${fa.laengeM} m`, W.ARBEITSSTELLE] },
      { von: fa.kmVon, bis: fa.kmBis, farbe: "blau", ebene: 1, breite: 2, worte: [`${W.FA_LINIE} ${fa.gesamtM} m`, W.FA_LINIE] },
    ],
    marken: (fa.oeffnungen || []).map((o) => ({ km: o.km, kuerzel: W.FA_OEFFNUNG, fill: "gelb" })),
  });

  kasten(z, 27, 242, 400, 228, W.FA_TABELLE);
  paare(z, 27, 256, 210, 186, [
    [W.FA_VON, kmText(fa.kmVon)], [W.FA_BIS, kmText(fa.kmBis)],
    [W.FA_LAENGE, meter(fa.laengeM)], [W.FA_UEBERSTAND, meter(fa.ueberstandM)], [W.FA_GESAMT, meter(fa.gesamtM)],
    fa.elemente != null ? [W.FA_FELDER, zahlText(fa.elemente)] : [W.FA_FELDER_MIN, zahlText(fa.felderMin)],
    [W.FA_PFOSTEN, fa.pfosten != null ? zahlText(fa.pfosten) : W.OFFEN],
    [W.FA_V, istZahl(fa.vKmh) ? `${fa.vKmh} km/h` : ""],
    [W.FA_GEFAHRENBEREICH, meter(fa.gefahrenbereichM, 2)], [W.FA_REDUZIERUNG, meter(fa.reduzierungM, 2)],
    [W.FA_ABSTAND_REGEL, meter(fa.abstandRegelM, 2)], [W.FA_ABSTAND_IST, istZahl(fa.abstandIstM) ? meter(fa.abstandIstM, 2) : W.OFFEN],
    [W.FA_EINSATZFALL, FA_EINSATZ[fa.einsatzfall] || ""],
    [W.FA_OEFFNUNGEN, (fa.oeffnungen || []).length ? fa.oeffnungen.map((o) => `km ${kmText(o.km)}`).join(", ") : W.NEIN],
  ]);

  kasten(z, 435, 242, 378, 228, W.FA_ANFORDERUNGEN_TITEL);
  const satz = {
    hoehe: W.FA_ANF_HOEHE, durchbiegung: W.FA_ANF_DURCHBIEGUNG, durchschlupf: W.FA_ANF_DURCHSCHLUPF, kennzeichnung: W.FA_ANF_KENNZEICHNUNG,
    abstand: W.faAnfAbstand(zahlText(fa.abstandRegelM.toFixed(2)), zahlText(fa.abstandMinM.toFixed(2))), holm: W.faAnfHolm(zahlText(fa.holmMaxM.toFixed(2))),
    erdung: W.FA_ANF_ERDUNG, freigabe: W.FA_ANF_FREIGABE, montage: W.FA_ANF_MONTAGE,
  };
  z.liste([
    ...(fa.anforderungen || []).map((code) => satz[code]),
    fa.einsatzfall === "ueber_120" ? W.FA_ANF_UEBER_120 : null,
    (fa.oeffnungen || []).length ? W.FA_ANF_OEFFNUNG : null,
  ], 441, 263, 366, { bisY: 468, feld: "anforderungen" });

  unterschriften(z, optionen);
  return { elemente: z.el, ueberlaeufe: z.ueberlaeufe };
}

// ─────────────────────────────────────────────────────────────────────
//  Le plan de postes
// ─────────────────────────────────────────────────────────────────────

const POSTEN = Object.freeze({
  aussenposten: [W.POSTEN_AUSSEN, W.KUERZEL_AUSSEN, "gelb"], zwischenposten: [W.POSTEN_ZWISCHEN, W.KUERZEL_ZWISCHEN, "weiss"],
  innenposten: [W.POSTEN_INNEN, W.KUERZEL_INNEN, "weiss"], ueberwachungsposten: [W.POSTEN_UEBERWACHUNG, W.KUERZEL_UEBERWACHUNG, "weiss"],
});
const SEITE_WORT = Object.freeze({ links: W.SEITE_LINKS, rechts: W.SEITE_RECHTS });

/** @param {object} pp  une entrée de weitereVon().postenplaene (le résultat de postenplan() et sa `blatt`) */
export function postenPlan(pp, k, messen, optionen = {}) {
  const z = zeichner(messen);
  kopf(z, W.POSTEN_TITEL, k, optionen);
  const blatt = pp.blatt || {};
  const L = blatt.links || {};
  const R = blatt.rechts || {};
  const as = (s) => [`${W.ANNAEHERUNGSSTRECKE} ${s.annaeherungsstreckeM} m`, `${W.ANNAEHERUNG_KURZ} ${s.annaeherungsstreckeM} m`, `${s.annaeherungsstreckeM} m`];
  kmSchema(z, messen, SCHEMA_RAHMEN, {
    kmLinks: L.beginnKm, kmRechts: R.beginnKm,
    strecken: [
      { von: L.km, bis: R.km, farbe: "rot", worte: [W.ARBEITSSTELLE] },
      { von: L.beginnKm, bis: L.km, farbe: "blau", ebene: 1, breite: 1, worte: as(L) },
      { von: R.km, bis: R.beginnKm, farbe: "blau", ebene: 1, breite: 1, worte: as(R) },
    ],
    marken: (pp.posten || []).map((p) => ({ km: p.km, kuerzel: POSTEN[p.funktion][1], fill: POSTEN[p.funktion][2] })),
  });

  kasten(z, 27, 242, 400, 228, W.POSTEN_TABELLE);
  const bemerkung = (p) => [p.funktion === "aussenposten" ? W.POSTEN_BEGINN_AS : p.seite == null ? W.POSTEN_BEI_VERSICHERTEN : null, p.vorschlag ? W.VORSCHLAG : null].filter(Boolean).join(", ");
  tabelle(z, 27, 253, [
    { titel: W.POSTEN_NR, w: 26 }, { titel: W.POSTEN_FUNKTION, w: 104, anker: "l" }, { titel: W.POSTEN_SEITE, w: 64 },
    { titel: W.POSTEN_KM, w: 58 }, { titel: W.POSTEN_BEMERKUNG, w: 148, anker: "l" },
  ], (pp.posten || []).map((p, i) => [String(i + 1), POSTEN[p.funktion][0], SEITE_WORT[p.seite] || W.SEITE_ARBEITSSTELLE, kmText(p.km), bemerkung(p)]), { hoechstens: 17, feld: "posten" });

  kasten(z, 435, 242, 378, 228, W.POSTEN_REGELN_TITEL);
  const n = pp.anzahl || {};
  const zahl = (v) => (v == null ? W.OFFEN : String(v));
  paare(z, 435, 256, 150, 228, [
    [W.POSTEN_GEWARNT, (blatt.schutzgleise || []).join(" / ")],
    [`${W.ANNAEHERUNGSSTRECKE}:`, L.annaeherungsstreckeM === R.annaeherungsstreckeM ? `${L.annaeherungsstreckeM} m` : `${L.annaeherungsstreckeM} m / ${R.annaeherungsstreckeM} m`],
    [`${W.POSTEN_AUSSEN}:`, zahl(n.aussenposten)], [`${W.POSTEN_ZWISCHEN}:`, zahl(n.zwischenposten)],
    [`${W.POSTEN_INNEN}:`, zahl(n.innenposten)], [`${W.POSTEN_UEBERWACHUNG}:`, zahl(n.ueberwachungsposten)],
    [W.POSTEN_GESAMT, zahl(n.gesamt)], [W.POSTEN_VERBINDUNG, pp.verbindungM != null ? meter(pp.verbindungM) : W.OFFEN],
  ]);
  z.liste([
    W.POSTEN_REGEL_SICHT, pp.nichtGesperrtesAgl ? W.POSTEN_REGEL_NICHT_GESPERRT : null, W.POSTEN_REGEL_STANDORT,
    n.zwischenposten == null ? W.POSTEN_REGEL_OFFEN : null, blatt.wanderndeBaustelle ? W.POSTEN_REGEL_WANDERND : null,
    `${W.SCHEMA_LEGENDE} ${W.POSTEN_LEGENDE}`,
  ], 441, 364, 366, { bisY: 468, feld: "regeln" });

  unterschriften(z, optionen);
  return { elemente: z.el, ueberlaeufe: z.ueberlaeufe };
}

// ─────────────────────────────────────────────────────────────────────
//  Les signaux d'une voie fermée (et de la caténaire coupée)
// ─────────────────────────────────────────────────────────────────────

/** @param {object} s  une entrée de weitereVon().sperrsignale ; `s.oberleitung` = le résultat de oberleitung(), s'il y en a un */
export function sperrsignalPlan(s, k, messen, optionen = {}) {
  const z = zeichner(messen);
  kopf(z, W.SIGNAL_TITEL, k, optionen);
  const ol = s.oberleitung && s.oberleitung.ausgeschaltet ? s.oberleitung : null;
  const alle = [s.kmVon, s.kmBis, ...(s.signale || []).map((x) => x.km), ...(ol ? [ol.schaltKmVon, ol.schaltKmBis, ...ol.signale.map((x) => x.km), ...ol.erdungen.map((x) => x.km)] : [])].filter(istZahl);
  const klein = Math.min(...alle);
  const gross = Math.max(...alle);
  const rand = Math.max(0.02, (gross - klein) * 0.08);
  const [a, b] = [rund3(klein - rand), rund3(gross + rand)];
  const laenge = Math.round((s.kmBis - s.kmVon) * 1000);
  kmSchema(z, messen, SCHEMA_RAHMEN, {
    kmLinks: optionen.planKmAbsteigend ? b : a, kmRechts: optionen.planKmAbsteigend ? a : b,
    strecken: [
      { von: s.kmVon, bis: s.kmBis, farbe: "rot", worte: [`${W.SIGNAL_GESPERRT} ${laenge} m`, W.SIGNAL_GESPERRT] },
      ...(ol ? [{ von: ol.schaltKmVon, bis: ol.schaltKmBis, farbe: "blau", ebene: 1, breite: 2, worte: [`${W.SIGNAL_SCHALTABSCHNITT} ${ol.laengeM} m`, W.SIGNAL_SCHALTABSCHNITT] }] : []),
    ],
    marken: [
      ...(s.signale || []).map((x) => ({ km: x.km, kuerzel: W.SIGNAL_SH2, fill: "gelb" })),
      ...(ol ? [...ol.signale.map((x) => ({ km: x.km, kuerzel: W.SIGNAL_EL6 })), ...ol.erdungen.map((x) => ({ km: x.km, kuerzel: W.KUERZEL_ERDUNG }))] : []),
    ],
  });

  kasten(z, 27, 242, 400, 228, W.SIGNAL_TABELLE);
  const lage = (x) => [x.ende === "klein" ? W.SIGNAL_ENDE_KLEIN : W.SIGNAL_ENDE_GROSS, x.vorPortal ? W.SIGNAL_VOR_TUNNEL : null].filter(Boolean).join(", ");
  tabelle(z, 27, 253, [
    { titel: W.SIGNAL_SIGNAL, w: 56 }, { titel: W.SIGNAL_LAGE, w: 170, anker: "l" }, { titel: W.SIGNAL_GRENZE, w: 58 },
    { titel: W.SIGNAL_STANDORT, w: 62 }, { titel: W.SIGNAL_ABSTAND, w: 54 },
  ], [
    ...(s.signale || []).map((x) => [W.SIGNAL_SH2, lage(x), kmText(x.grenzeKm), kmText(x.km), `${x.abstandIstM} m`]),
    ...(ol ? ol.signale.map((x) => [W.SIGNAL_EL6, [W.SIGNAL_SCHALTGRENZE, x.vorschlag ? W.VORSCHLAG : null].filter(Boolean).join(", "), W.STRICH, kmText(x.km), W.STRICH]) : []),
    ...(ol ? ol.erdungen.map((x) => [W.KUERZEL_ERDUNG, W.SIGNAL_ERDUNG, W.STRICH, kmText(x.km), W.STRICH]) : []),
  ], { hoechstens: 17, feld: "signale" });

  kasten(z, 435, 242, 378, 228, W.SIGNAL_REGELN_TITEL);
  z.liste([
    W.SH2_REGEL_BILD, s.ort === "bahnhof" ? W.SH2_REGEL_BAHNHOF : W.SH2_REGEL_ABSTAND, W.SH2_REGEL_BETRA, ol ? W.EL6_REGEL : null, W.SCHEMA_LEGENDE,
  ], 441, 263, 366, { size: 7, bisY: 468, feld: "regeln" });

  unterschriften(z, optionen);
  return { elemente: z.el, ueberlaeufe: z.ueberlaeufe };
}

// ─────────────────────────────────────────────────────────────────────
//  Du résultat de weitereVon() aux pages, et des pages au PDF
// ─────────────────────────────────────────────────────────────────────

const PLAENE = Object.freeze({ feste_absperrung: festeAbsperrungPlan, postenplan: postenPlan, sperrsignale: sperrsignalPlan });

/** L'en-tête d'une feuille : numéro et dates repris du Sicherungsplan, jamais saisis. */
export function kopfVon(modell, gleis) {
  const erstes = (modell && modell.abschnitte1 && modell.abschnitte1[0]) || {};
  const kopfzeile = (modell && modell.kopf) || {};
  return {
    sicherungsplanNr: kopfzeile.nummer || null, gueltigVom: kopfzeile.inKraft || null, gueltigBis: kopfzeile.ausserKraft || null,
    auftragsort: erstes.ort === "freie_strecke" ? [AUFTRAGSORT_FREIE_STRECKE, erstes.strecke].filter(Boolean).join(" · ") : erstes.betriebsstelle || null,
    gleis: gleis || null,
  };
}

/**
 * Les pages qu'un plan demande, dans l'ordre : Feste Absperrung, plan de
 * postes, signaux. Une entrée en erreur ne donne pas de page.
 * @returns {Array<{art:string, daten:object, kopf:object}>}
 */
export function seitenVon(modell, weitere) {
  const w = weitere || {};
  return [
    ...(w.festeAbsperrungen || []).filter((x) => !x.fehler).map((x) => ({ art: "feste_absperrung", daten: x, kopf: kopfVon(modell, x.name || x.gleis) })),
    ...(w.postenplaene || []).filter((x) => !x.fehler).map((x) => ({ art: "postenplan", daten: x, kopf: kopfVon(modell, ((x.blatt && x.blatt.schutzgleise) || []).join(" / ")) })),
    ...(w.sperrsignale || []).filter((x) => !x.fehler).map((x) => ({ art: "sperrsignale", daten: { ...x, oberleitung: w.oberleitung && !w.oberleitung.fehler ? w.oberleitung : null }, kopf: kopfVon(modell, x.name || x.gleis) })),
  ];
}

/** Le plan mesuré d'une page (pour un banc ou pour l'écran). */
export function weiterePlan(seite, messen, optionen = {}) {
  const plan = PLAENE[seite && seite.art];
  if (!plan) return { fehler: "blattart_unbekannt" };
  return plan(seite.daten, seite.kopf || {}, messen, optionen);
}

/**
 * @param {object} pdfLib   le module pdf-lib déjà chargé
 * @param {Array} seiten    rendu par seitenVon()
 * @param {object} optionen { status, planer, pruefer, planKmAbsteigend }
 * @returns {Promise<{bytes: Uint8Array, ueberlaeufe: Array<{blatt:number, art:string, feld:string, text:string}>}>}
 */
export async function weiterePdf(pdfLib, seiten, optionen = {}) {
  const { PDFDocument, StandardFonts, rgb } = pdfLib;
  const doc = await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const messen = (t, size, f) => (f ? fett : normal).widthOfTextAtSize(druckbar(t), size);
  const farbe = (name) => rgb(...(FARBEN[name] || FARBEN.schwarz));
  const ueberlaeufe = [];
  const gueltig = (seiten || []).filter((s) => PLAENE[s.art]);
  doc.setTitle(druckbar(`${W.KOPF_SIPLA} ${gueltig[0] && gueltig[0].kopf ? gueltig[0].kopf.sicherungsplanNr || "" : ""}`).trim());

  gueltig.forEach((seite, i) => {
    const plan = weiterePlan(seite, messen, { ...optionen, nr: i + 1, von: gueltig.length });
    for (const u of plan.ueberlaeufe) ueberlaeufe.push({ blatt: i + 1, art: seite.art, ...u });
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
      } else if (e.t === "text") {
        const s = druckbar(e.text);
        const schrift = e.fett ? fett : normal;
        const b = schrift.widthOfTextAtSize(s, e.size);
        const x = e.anker === "m" ? e.x - b / 2 : e.anker === "r" ? e.x - b : e.x;
        page.drawText(s, { x, y: y(e.y), size: e.size, font: schrift, color: farbe(e.farbe) });
      }
    }
  });
  return { bytes: await doc.save(), ueberlaeufe };
}
