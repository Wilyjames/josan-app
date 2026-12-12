// ============================================================
//  01.10.2026 · Wortlaut 337 — LES LEISTUNGSNACHWEISE, ÉCRITS SUR LE FORMULAIRE
//  OFFICIEL. « les leistungsnachweis font la meme chose...il nutilise pas le
//  vorlage officiel..ca doit etre corriger » (Proprietaire).
//
//  DEUX FORMULAIRES VIERGES, REMIS PAR PROPRIETAIRE LE 01.10.2026 :
//   · FWD et FSG : `Tagesnachweis/Protokoll Personal`, FB B1-02-01, A4 paysage
//     (docs/AUTOPILOT/V10/VORLAGEN/leer/Vorlage_LNW_FWD_LEER.pdf) ;
//   · InfraGO : `Leistungsnachweis` au papier à en-tête Josan, A4 paysage
//     (docs/AUTOPILOT/V10/VORLAGEN/leer/Vorlage_LNW_DB_Infrago_LEER.pdf).
//
//  CHANGER DE PAPIER NE CHANGE AUCUNE RÈGLE. Ce fichier ne décide RIEN de ce
//  qui s'écrit : les lignes, leur ordre (la Sakra en tête), la ligne vide
//  après chaque jour, le jour jamais coupé, les dix lignes par feuille, le
//  matériel et la remarque sur la seule ligne de la Sakra viennent de
//  `lib/lnw.js` et de `lib/lnwVordruck.js#lnwBlaetter`, déjà rangés dans
//  `dok.tabellen.blatt<n>` et `dok.felder.b<n>_*`. Ici, chaque valeur est
//  seulement posée à SA place sur le formulaire.
//
//  CE QUI RESTE VIDE, PAR RÈGLE, ET LE RESTE ICI AUSSI :
//   · FWD/FSG : `Nr.` (clause 240), `Bündelmaßnahme zu:` (clause 239), la
//     colonne « Unterschrift Mitarbeiter » (chacun signe sa ligne à la main) ;
//   · InfraGO : `Leistungsnachweis - Nr.` (le bureau l'attribue, repère 11),
//     les colonnes du bureau SVS, NK, ÜZ, NZ, SZ, FZ et PKW / km
//     (clause 238 ②), les colonnes WGH et EB (clause 238 ③ : ce matériel
//     s'écrit dans la Bemerkung), la ligne SUMME ;
//   · les deux formulaires : toute zone de signature que personne n'a signée.
//
//  LES SIGNATURES (Wortlaut 260, 263 ④ et ⑤, concept LN digital §4) : le
//  Bauüberwacher au repère 12 (« Auftraggeber sachl. Richtig » sur le FWD et
//  le FSG, « Sachlich richtig durch Auftraggeber » sur l'InfraGO) ; la Sakra
//  dans « Sachlich richtig durch SAKRA » ; le supérieur dans « Firmenintern
//  geprüft ». La Blockschrift ne s'écrit qu'APRÈS la signature de sa zone, du
//  nom que cette signature porte ; celle du client vient de ce qu'il a déclaré
//  lui-même, jamais d'une organisation déduite.
//
//  LE VIERGE INFRAGO PORTAIT UN RÉSIDU : « Datum, Unterschrift: 112.03.2026 »
//  dans la case de la Sakra, reste d'une ancienne saisie du classeur. Une
//  date étrangère dans une zone de signature serait une date fabriquée sur
//  chaque Nachweis. Sur ordre de Proprietaire (02.10.2026 : « efface cela toi mm
//  fait attention aux lignes »), elle est RETIRÉE DU VIERGE lui-même, par
//  `scripts/vorlagen/infrago-restdatum-entfernen.mjs` : les seuls glyphes de
//  la date quittent le flux de dessin, aucun trait n'est touché, aucun cache
//  n'est posé. C'est la seule retouche faite à un original.
// ============================================================
import { dokumentFeld } from "../objekt.js";
import { kundenBlockschrift } from "../pdf.js";
import { TAGE_HINWEIS, LNW_LEGENDE, INFRAGO_LEGENDE_KORREKTUR } from "../../lnwVordruck.js";
import { stift, zeitBerlin, unterschriftenNachZone } from "./werkzeug.js";
// 02.10.2026 — où se pose chaque trait : la MÊME table que l'écran du mode
// client lit, dans un fichier sans dépendance (voir son en-tête).
import { UNTERSCHRIFT_FELDER, zeilenFeld } from "./unterschriftFelder.js";
// OF-1 (03.12) : la variante « Infrago Büro », lue sur le GABARIT seulement (une entrée pure).
import { istInfragoBueroGabarit, infragoBueroFeld, bueroBlockschrift, BUERO_ZONE_ID } from "../../lnwInfragoBuero.js";
import { lnQrText, lnQrMatrix, lnQrUnterschrift, lnNummerVon } from "../../../modules/ln/lnQr.js";

const txt = (v) => String(v == null ? "" : v).trim();
const wert = (D, name) => { const f = dokumentFeld(D, name); return f.bekannt ? String(f.wert) : null; };

/** Les feuilles du document : `blatt1`, `blatt2`… dans l'ordre. */
export function blattNummern(D) {
  return Object.keys((D && D.tabellen) || {})
    .map((k) => /^blatt(\d+)$/.exec(k)).filter(Boolean)
    .map((m) => Number(m[1])).sort((a, b) => a - b);
}

/** La cellule d'une ligne : rien pour la ligne vide, rien pour une case que
 *  la ligne déclare libre (`frei`), sinon la valeur telle quelle. */
function zellWert(r, feld) {
  if (!r || typeof r !== "object" || r.leer) return null;
  if (Array.isArray(r.frei) && r.frei.map(txt).includes(feld)) return null;
  const v = r[feld];
  return v == null || txt(v) === "" ? null : String(v);
}

// ------------------------------------------------------------
//  FWD ET FSG
// ------------------------------------------------------------
const FWD_ZEILE = (k) => 328.5 - 14 * k;   // k = 0 pour la ligne 1
const FWD_SPALTEN = Object.freeze([
  { feld: "tagFwd", x: 46.5, max: 22, ausrichtung: "left", size: 6.5 },
  { feld: "name", x: 72, max: 76 },
  { feld: "personalnr", x: 153, max: 111 },
  { feld: "taetigkeit", x: 267, max: 24.5, ausrichtung: "center" },
  { feld: "von", x: 291.5, max: 48.8, ausrichtung: "center" },
  { feld: "bis", x: 340.3, max: 48.9, ausrichtung: "center" },
  { feld: "pause", x: 389.2, max: 49.8, ausrichtung: "center" },
  { feld: "mfw", x: 439, max: 24.9, ausrichtung: "center" },
  { feld: "einschaltstellen", x: 463.9, max: 24.9, ausrichtung: "center" },
  { feld: "handeinschalter", x: 488.8, max: 25, ausrichtung: "center" },
  { feld: "baustellenlaenge", x: 513.8, max: 45.7, ausrichtung: "center" },
  { feld: "sh2", x: 559.5, max: 24.9, ausrichtung: "center" },
  { feld: "warngeber", x: 584.4, max: 24.9, ausrichtung: "center" },
  { feld: "bemerkungen", x: 612, max: 114, zeilenMax: 2, size: 6.5, min: 4.5, umbruchAb: 5.5 },
]);
export const FWD_ZEILEN_IM_FORMULAR = 10;

async function fwdBlatt(pdf, page, fonts, D, n, protokoll, seite) {
  const s = stift(pdf, page, fonts, protokoll, seite);
  const p = (k) => wert(D, `b${n}_${k}`);
  // Les peignes : un signe par case.
  s.kamm("aar", p("aar"), { x: 209, y: 540.5, kasten: 10, anzahl: 13 });
  s.kamm("sap", p("sap"), { x: 209, y: 498, kasten: 11, anzahl: 10 });
  s.kamm("bahnstelle", p("bahnstelle"), { x: 511, y: 540.5, kasten: 10, anzahl: 6 });
  s.kamm("rahmenkostenstelle", p("rahmenkostenstelle"), { x: 600, y: 540.5, kasten: 10, anzahl: 5 });
  s.kamm("monatJahr", txt(p("monatJahr")).replace(/[^0-9]/g, ""), { x: 219, y: 442, kasten: 12, anzahl: 6 });
  s.kamm("interneNr", p("interneNr"), { x: 511, y: 448.5, kasten: 10, anzahl: 10 });
  // Les champs écrits AU-DESSUS de leur trait, la légende dessous (repère 11).
  s.zelle("baumassnahme", p("baumassnahme"), { x: 40, y: 443, max: 150, size: 9, min: 5.5 });
  s.zelle("ortStrecke", p("ortStrecke"), { x: 40, y: 421, max: 150, size: 7.5, min: 5 });
  s.zelle("datum", p("datum"), { x: 212, y: 420.5, max: 100, size: 7, min: 5.5 });
  s.zelle("auftragnehmer", p("auftragnehmer"), { x: 484, y: 421.5, max: 173, size: 8, min: 5.5 });

  const reihen = (D.tabellen[`blatt${n}`] || []).slice(0, FWD_ZEILEN_IM_FORMULAR);
  reihen.forEach((r, k) => {
    for (const c of FWD_SPALTEN) {
      s.zelle(`blatt${n}.${k + 1}.${c.feld}`, zellWert(r, c.feld), { x: c.x + (c.ausrichtung === "center" ? 1 : 0),
        y: FWD_ZEILE(k), max: c.max - (c.ausrichtung === "center" ? 2 : 0), size: c.size || 7, min: c.min || 5,
        zeilenMax: c.zeilenMax || 1, umbruchAb: c.umbruchAb, ausrichtung: c.ausrichtung || "left" });
    }
  });

  // Repère 12 — la case « Auftraggeber sachl. Richtig » : date, nom en
  // lettres, trait. Seulement si le Bauüberwacher a signé.
  const signiert = unterschriftenNachZone(D);
  // Wortlaut 510 — la case « Unterschrift Mitarbeiter » de chaque ligne
  // signée dans l'app : le trait de la personne de la ligne, sur sa ligne.
  for (let k = 0; k < reihen.length; k += 1) {
    const zid = `zeile:blatt${n}:${k}`;
    const u = signiert.get(zid);
    if (!u) continue;
    const feld = zeilenFeld("LNW-FWD", zid);
    if (feld) await s.bild(`blatt${n}.${k + 1}.unterschrift.bild`, u.bild, feld);
  }
  const ag = signiert.get("auftraggeber");
  if (ag) {
    s.zelle("unterschrift.auftraggeber.datum", zeitBerlin(ag.zeit), { x: 690, y: 533, max: 41, size: 5.5, min: 4, ausrichtung: "center" });
    const block = kundenBlockschrift(ag, ["name"]);
    if (block) s.zelle("unterschrift.auftraggeber.name", [block.firma, block.name].filter(Boolean).join(" "),
      { x: 690, y: 492, max: 41, size: 5, min: 3.5, zeilenMax: 2, ausrichtung: "center" });
    await s.bild("unterschrift.auftraggeber.bild", ag.bild, UNTERSCHRIFT_FELDER.fwd.auftraggeber);
  }
  // « Firmenintern geprüft; sachlich richtig » : la date au-dessus de son
  // trait, le trait du supérieur au-dessus du sien.
  const vg = signiert.get("vorgesetzter");
  if (vg) {
    s.zelle("unterschrift.vorgesetzter.datum", zeitBerlin(vg.zeit), { x: 678, y: 98, max: 120, size: 8, min: 5.5 });
    s.zelle("unterschrift.vorgesetzter.name", vg.name, { x: 742, y: 98, max: 58, size: 6, min: 4.5 });
    await s.bild("unterschrift.vorgesetzter.bild", vg.bild, UNTERSCHRIFT_FELDER.fwd.vorgesetzter);
  }
}

// ------------------------------------------------------------
//  INFRAGO
// ------------------------------------------------------------
const INFRAGO_Y = Object.freeze([362, 345, 328, 311, 295, 278, 261, 244, 227, 211, 194, 177]);
export const INFRAGO_ZEILEN_IM_FORMULAR = INFRAGO_Y.length;
const INFRAGO_SPALTEN = Object.freeze([
  { feld: "name", x: 41, max: 151 },
  { feld: "datumLang", x: 194.5, max: 28, ausrichtung: "center" },
  { feld: "tag", x: 223.5, max: 27, ausrichtung: "center" },
  { feld: "von", x: 252, max: 33, ausrichtung: "center" },
  { feld: "bis", x: 293, max: 35, ausrichtung: "center" },
  { feld: "pause", x: 330, max: 34, ausrichtung: "center" },
  { feld: "taetigkeit", x: 366, max: 33, ausrichtung: "center" },
  { feld: "gsmr", x: 401, max: 22, ausrichtung: "center" },
  { feld: "eg", x: 449, max: 22, ausrichtung: "center" },
  { feld: "sh2", x: 497, max: 22, ausrichtung: "center" },
  // LN-ZUSCHLAG (30.10.2026) : SVS, ÜZ, NZ, FZ — mesurés sur le vierge (traits
  // à 540,8 · 564,8 · 588 · 611,8 · 635,8 · 659,8 · 678 pt). NK, SZ et PKW/km
  // n'ont pas d'entrée : le système n'y écrit jamais.
  { feld: "svs", x: 541.8, max: 22, ausrichtung: "center" },
  { feld: "uez", x: 589, max: 21.8, ausrichtung: "center" },
  { feld: "nz", x: 612.8, max: 22, ausrichtung: "center" },
  { feld: "fz", x: 660.8, max: 16.2, ausrichtung: "center" },
  { feld: "bemerkungen", x: 685, max: 120, zeilenMax: 2, size: 6.5, min: 4.5 },
]);

// OF-1 (03.12) · LE VIERGE DE LA VARIANTE BÜRO, et d'elle seule. Les libellés imprimés du vierge (Helvetica 5 pt,
// mesurés au pdf.js sur lnw-infrago.pdf) sont recouverts d'un blanc AU RAS du texte — aucun trait du cadre n'est
// touché — puis réécrits dans la même police et la même taille :
//   · « Sachlich richtig durch SAKRA: »                → « Für die Richtigkeit: LN-Management »
//   · « Firma und Name des SAKRA in Blockschrift: »    → « Firma und Funktion in Blockschrift: »
//   · 03.12 (correction propriétaire) : la case du Bauüberwacher reste INTACTE (titre, signature, Blockschrift) —
//     il signe toujours, après réception du mail ; elle sort vide du PDF Büro.
export const BUERO_VORDRUCK = Object.freeze({
  kopf: Object.freeze({ decke: { x: 542, y: 505.8, w: 69, h: 6.6 }, text: "Für die Richtigkeit: LN-Management", x: 542.3, y: 507.1 }),
  block: Object.freeze({ decke: { x: 542, y: 443.2, w: 103, h: 6.6 }, text: "Firma und Funktion in Blockschrift:", x: 542.3, y: 444.5 }),
});
// OF-1 (03.12) · LE QR DU RETOUR, variante Büro seule : ≈ 18 mm (51 pt, zone calme comprise), dans la marge
// blanche SOUS le cadre (entre la légende des jours et la ligne SUMME), l'identifiant en clair dessous.
// Contenu `JOSAN-LN:<id>:v<version>` (modules/ln/lnQr.js) — aucune donnée de personne, aucune URL.
export const BUERO_QR = Object.freeze({ x: 180, y: 72, seite: 51, ruhe: 4, textY: 63 });
function bueroQr(s, D) {
  const text = lnQrText(D);
  if (!text) return;
  const Q = BUERO_QR;
  const m = lnQrMatrix(text);
  const modul = Q.seite / (m.groesse + 2 * Q.ruhe);
  s.decke({ x: Q.x, y: Q.y, w: Q.seite, h: Q.seite });
  for (let r = 0; r < m.groesse; r += 1) {
    for (let c = 0; c < m.groesse; c += 1) {
      if (!m.dunkel(r, c)) continue;
      let l = 1;
      while (c + l < m.groesse && m.dunkel(r, c + l)) l += 1;
      s.decke({ x: Q.x + (Q.ruhe + c) * modul, y: Q.y + Q.seite - (Q.ruhe + r + 1) * modul, w: l * modul, h: modul, ton: [0, 0, 0] });
      c += l - 1;
    }
  }
  s.zelle("buero.qr.text", lnQrUnterschrift(D), { x: Q.x - 40, y: Q.textY, max: Q.seite + 80, size: 6, min: 4, ausrichtung: "center" });
}
function bueroVordruck(s) {
  const V = BUERO_VORDRUCK;
  for (const k of ["kopf", "block"]) s.decke(V[k].decke);
  s.zelle("buero.vordruck.kopf", V.kopf.text, { x: V.kopf.x, y: V.kopf.y, max: 132, size: 5, min: 4 });
  s.zelle("buero.vordruck.block", V.block.text, { x: V.block.x, y: V.block.y, max: 132, size: 5, min: 4 });
}

async function infragoBlatt(pdf, page, fonts, D, n, protokoll, seite, G) {
  const s = stift(pdf, page, fonts, protokoll, seite);
  const p = (k) => wert(D, `b${n}_${k}`);
  s.zelle("monat", p("monat"), { x: 294, y: 494, max: 34, size: 9, min: 5.5, ausrichtung: "center", fett: true });
  s.zelle("jahr", p("jahr"), { x: 330, y: 494, max: 69, size: 9, min: 5.5, ausrichtung: "center", fett: true });
  s.zelle("objektNr", p("objektNr"), { x: 426, y: 494, max: 68, size: 8, min: 5, ausrichtung: "center" });
  s.zelle("auftraggeber", p("auftraggeber"), { x: 73, y: 473.5, max: 175, size: 9, min: 5.5, fett: true });
  s.zelle("projekt", p("projekt"), { x: 324, y: 473.5, max: 170, size: 9, min: 5.5, fett: true });
  s.zelle("einsatzort", p("einsatzort"), { x: 62, y: 454.5, max: 186, size: 9, min: 5.5, fett: true });
  s.zelle("projektNr", p("projektNr"), { x: 338, y: 454.5, max: 156, size: 9, min: 5.5 });
  // « Stand » : le vierge imprime 2026. Une autre année le remplace.
  const stand = p("stand");
  if (stand && stand !== "2026") {
    s.decke({ x: 772, y: 545, w: 30, h: 10 });
    s.zelle("stand", stand, { x: 774, y: 548, max: 30, size: 8, min: 6 });
  }

  const reihen = (D.tabellen[`blatt${n}`] || []).slice(0, INFRAGO_ZEILEN_IM_FORMULAR);
  reihen.forEach((r, k) => {
    for (const c of INFRAGO_SPALTEN) {
      s.zelle(`blatt${n}.${k + 1}.${c.feld}`, zellWert(r, c.feld), { x: c.x, y: INFRAGO_Y[k], max: c.max,
        size: c.size || 8, min: c.min || 5, zeilenMax: c.zeilenMax || 1, ausrichtung: c.ausrichtung || "left" });
    }
  });

  const signiert = unterschriftenNachZone(D);
  // OF-1 (03.12) · LA VARIANTE BÜRO : la zone `ln_management` dans la case Sakra (infragoBueroFeld), à la place
  // de la Sakra (une signature `sakra` égarée n'est pas apposée) ; le Bauüberwacher, lui, suit EXACTEMENT le
  // chemin d'aujourd'hui (plus bas). Hors variante, ce bloc n'existe pas.
  const buero = istInfragoBueroGabarit(G);
  if (buero) {
    bueroVordruck(s);
    bueroQr(s, D);
    // Le numéro du LN Büro dans la case « Leistungsnachweis - Nr. » (le vierge l'imprime en 12 pt gras, x 34,6 → 177 ;
    // le trait court jusqu'à ≈ 250 pt). Sans numéro : la case reste vide, comme aujourd'hui.
    s.zelle("buero.lnNummer", lnNummerVon(D), { x: 182, y: 496.7, max: 66, size: 12, min: 8, fett: true });
    const lnm = signiert.get(BUERO_ZONE_ID);
    if (lnm) {
      await s.bild(`unterschrift.${BUERO_ZONE_ID}.bild`, lnm.bild, infragoBueroFeld(BUERO_ZONE_ID));
      s.zelle(`unterschrift.${BUERO_ZONE_ID}.datum`, zeitBerlin(lnm.zeit), { x: 592, y: 472, max: 60, size: 5.5, min: 4 });
      // La firme est imprimée sur le vierge ; la Blockschrift porte la FONCTION, puis le nom que la
      // signature porte déjà (aucun autre nom).
      const block = bueroBlockschrift(G);
      const text = [block && block.funktion, txt(lnm.name)].filter(Boolean).join(" · ");
      s.zelle(`unterschrift.${BUERO_ZONE_ID}.name`, text || null, { x: 594, y: 453, max: 82, size: 7, min: 4.5 });
    }
  }
  const sakra = buero ? null : signiert.get("sakra");
  if (sakra) {
    await s.bild("unterschrift.sakra.bild", sakra.bild, UNTERSCHRIFT_FELDER.infrago.sakra);
    s.zelle("unterschrift.sakra.datum", zeitBerlin(sakra.zeit), { x: 592, y: 472, max: 60, size: 5.5, min: 4 });
    // « Firma und Name des SAKRA in Blockschrift » : la firme est imprimée,
    // le nom est celui que la signature porte (Wortlaut 263 ⑤).
    s.zelle("unterschrift.sakra.name", sakra.name, { x: 594, y: 453, max: 82, size: 7, min: 4.5 });
  }
  const ag = signiert.get("auftraggeber");
  if (ag) {
    await s.bild("unterschrift.auftraggeber.bild", ag.bild, UNTERSCHRIFT_FELDER.infrago.auftraggeber);
    s.zelle("unterschrift.auftraggeber.datum", zeitBerlin(ag.zeit), { x: 728, y: 472, max: 60, size: 5.5, min: 4 });
    const block = kundenBlockschrift(ag, ["organisation", "name"]);
    if (block) s.zelle("unterschrift.auftraggeber.name", [block.firma, block.name].filter(Boolean).join(" · "),
      { x: 681, y: 453, max: 127, size: 7, min: 4.5 });
  }
}

/**
 *  Un Leistungsnachweis : une page de l'original PAR FEUILLE du document.
 *  `art` vaut « fwd » (FWD et FSG) ou « infrago ».
 */
export async function lnwFuellen({ pdf, leer, fonts, G, D, protokoll }, art) {
  const blatt = art === "infrago" ? infragoBlatt : fwdBlatt;
  const nummern = blattNummern(D);
  const liste = nummern.length ? nummern : [1];
  for (let i = 0; i < liste.length; i += 1) {
    if (i > 0) {
      const [kopie] = await pdf.copyPages(await leer(), [0]);
      pdf.addPage(kopie);
    }
    await blatt(pdf, pdf.getPage(i), fonts, { ...D, tabellen: D.tabellen || {} }, liste[i], protokoll, i + 1, G);
  }
  // La feuille annexe : ce que le gabarit de la maison porte et que le
  // formulaire n'imprime pas (la commande de matériel, un jour qui déborde).
  // Les avertissements de la maison y vont aussi ; la légende et les jours de
  // la semaine, non : le formulaire les imprime lui-même.
  const gedruckt = new Set([TAGE_HINWEIS, ...Object.values(LNW_LEGENDE).map((l) => l.join(" · ")), ...Object.values(LNW_LEGENDE).map((l) => l.map((x) => INFRAGO_LEGENDE_KORREKTUR[x] || x).join(" · "))]);   // 12.12 : la légende K / L corrigée (clé ln_stand_massgeblich_1211) reste celle que le formulaire imprime lui-même
  const abschnitte = (G.abschnitte || []).filter((a) => a
    && ((a.art === "tabelle" && !/^blatt\d+$/.test(String(a.tabelle || "")))
      || (a.art === "hinweis" && !gedruckt.has(String(a.text || "")))));
  return { abschnitte, tabellen: {} };
}
