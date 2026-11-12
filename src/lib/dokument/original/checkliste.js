// ============================================================
//  01.10.2026 · Wortlaut 336 — LA BAUSTELLEN-CHECKLISTE, ÉCRITE SUR L'ORIGINAL.
//  (`Josan_Baustellen_Checkliste_TEMPLATE_LEER.pdf`, JOS-QM-CL-BAU-001 V1.0,
//   deux pages A4 portrait, aucun champ de formulaire.)
//
//  LES EMPLACEMENTS SONT RELEVÉS, PAS ESTIMÉS : chaque ligne de base ci-dessous
//  est celle du libellé imprimé de SA ligne, lue dans l'original par pdfjs
//  (01.10.2026) ; chaque abscisse est celle d'un trait vertical du tableau.
//
//  CE QUE LE FORMULAIRE NE PEUT PAS PORTER, ET OÙ CELA VA. L'original imprime
//  ses lignes de matériel d'avance (A.4 : FA, LA, PSA et deux « Weiteres
//  Material » ; B.4 : FA, LA, ATWS, TD, Sh 2, El 6, Erdungsgarnitur, PSA). Le
//  plan, lui, porte le matériel qu'il veut (Wortlaut 254). Chaque article
//  planifié va donc sur la ligne de SA sorte ; celui qui n'a pas de ligne, ou
//  dont la ligne est déjà prise, part sur la feuille annexe, nommé. Rien n'est
//  fondu, rien n'est tu.
//
//  L'annexe Personal a seize lignes par page : la page 2 de l'original est
//  REPRISE autant de fois qu'il le faut. Personne ne disparaît.
//
//  Les cases OK ne portent que ce qu'une PERSONNE a coché dans l'app (Note 29,
//  amendée le 22.10.2026 ; décision du 27.10.2026 : « le PDF montre les points
//  abgezeichnet avec nom, rôle et heure, de même une Rücknahme ») — jamais une
//  coche posée par l'app. Les trois zones de signature ne portent que ce
//  qu'une personne a signé elle-même dans l'app.
// ============================================================
import { dokumentFeld } from "../objekt.js";
import { materialSorte, MAT_SORTE } from "../../checkliste.js";
import { stift, GEDAEMPFT, zeitBerlin, unterschriftenNachZone } from "./werkzeug.js";
// 06.10.2026 — où se pose chaque trait : la MÊME table que l'écran lit.
import { UNTERSCHRIFT_FELDER } from "./unterschriftFelder.js";
import { DROLE_LABEL } from "../../roles.js";

const txt = (v) => String(v == null ? "" : v).trim();
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, "");
const wert = (D, name) => { const f = dokumentFeld(D, name); return f.bekannt ? String(f.wert) : null; };
const zeilen = (D, t) => (D.tabellen && Array.isArray(D.tabellen[t]) ? D.tabellen[t] : []);

// Le fond de la bande grise de la page 2 (« AKTE ____ | BAUSTELLE ____ … »).
const BAND = Object.freeze([0.953, 0.957, 0.965]);

// --- page 1 : les lignes de base, par table ---
const POS = Object.freeze({
  a1: [633, 614], a2: [552, 534, 516], a3: [454, 435, 417],
  b1: [633, 614], b2: [551, 533, 514], b3: [451, 432, 414],
});
const SEITE = Object.freeze({
  a: { angabeX: 134, angabeMax: 129, sollX: 190, istX: 230, mengeMax: 33 },
  b: { angabeX: 398, angabeMax: 129, sollX: 454, istX: 494, mengeMax: 33 },
});
// Chaque ligne de matériel imprimée : sa ligne de base, et où le NOM de
// l'article planifié peut s'écrire à la suite du libellé imprimé.
const MATERIAL = Object.freeze({
  a: [
    { sorte: MAT_SORTE.FA, gedruckt: "FA", y: 354, nameX: 62, nameMax: 122 },
    { sorte: MAT_SORTE.LA, gedruckt: "LA", y: 335, nameX: 62, nameMax: 122 },
    { sorte: MAT_SORTE.PSA, gedruckt: "PSA", y: 301, nameX: null },
    { sorte: MAT_SORTE.WEITERES, gedruckt: "Weiteres Material", y: 267, nameX: 119, nameMax: 65 },
    { sorte: MAT_SORTE.WEITERES, gedruckt: "Weiteres Material", y: 248, nameX: 119, nameMax: 65 },
  ],
  b: [
    { sorte: MAT_SORTE.FA, gedruckt: "FA", y: 351, nameX: 326, nameMax: 121 },
    { sorte: MAT_SORTE.LA, gedruckt: "LA", y: 332, nameX: 326, nameMax: 121 },
    { sorte: MAT_SORTE.ATWS, gedruckt: "ATWS", y: 313, nameX: 341, nameMax: 106 },
    { sorte: MAT_SORTE.TD, gedruckt: "TD", y: 295, nameX: 327, nameMax: 120 },
    { sorte: MAT_SORTE.SH2, gedruckt: "Sh 2", y: 276, nameX: 333, nameMax: 114 },
    { sorte: MAT_SORTE.EL6, gedruckt: "El 6", y: 257, nameX: 330, nameMax: 117 },
    { sorte: MAT_SORTE.ERDUNG, gedruckt: "Erdungsgarnitur", y: 238, nameX: 379, nameMax: 68 },
    { sorte: MAT_SORTE.PSA, gedruckt: "PSA", y: 204, nameX: null },
  ],
});
// La colonne OK de chaque côté (en-tête « OK » relevé à x 271,9 et 535,5) :
// entre la fin de la colonne IST et le bord du tableau.
const OK_SPALTE = Object.freeze({ a: { x: 265, max: 26 }, b: { x: 529, max: 26 } });

/** R34 · la case OK d'une ligne : ce que la personne qui a contrôlé a posé
 *  (nom, rôle, heure — Note 29) ; une coche retirée garde sa trace, atténuée.
 *  Rien quand personne n'a coché. */
function okKasten(s, pruefungen, schluessel, seite, y, ort) {
  const p = pruefungen && schluessel ? pruefungen[schluessel] : null;
  if (!p || typeof p !== "object") return;
  const { x, max } = OK_SPALTE[seite];
  const opt = { x, max, size: 4.6, min: 3.2 };
  const rolle = (r) => (r ? DROLE_LABEL[r] || r : "");
  // « 27.10.26 14:05 » : la case fait 26 points, la forme longue y était coupée.
  const zeit = (z) => zeitBerlin(z).replace(/\.20(\d\d), /, ".$1 ");
  if (p.geprueft) {
    s.zelle(`${ort}.ok.name`, p.geprueftVon, { ...opt, y: y + 4.6, fett: true });
    s.zelle(`${ort}.ok.rolle`, rolle(p.rolle), { ...opt, y });
    s.zelle(`${ort}.ok.zeit`, zeit(p.geprueftAm), { ...opt, y: y - 4.6 });
  } else if (p.zurueckVon) {
    s.zelle(`${ort}.ok.zurueck`, "zurückgen.", { ...opt, y: y + 4.6, ton: GEDAEMPFT });
    s.zelle(`${ort}.ok.name`, p.zurueckVon, { ...opt, y, ton: GEDAEMPFT });
    s.zelle(`${ort}.ok.zeit`, zeit(p.zurueckAm), { ...opt, y: y - 4.6, ton: GEDAEMPFT });
  }
}

// Les trois zones de signature : la ligne « Name », « Datum / Ort », « Unterschrift ».
const ZONEN = Object.freeze([
  { id: "einsatzleitung", nameX: 76, x: 95 },
  { id: "sa", nameX: 247, x: 265 },
  { id: "lagerist", nameX: 417, x: 435 },
]);

// --- page 2 : les seize lignes de l'annexe (haut, bas), puis les colonnes ---
const P2_GRENZEN = Object.freeze([678.5, 650.2, 629.8, 609.5, 581.2, 552.9, 524.6, 504.2, 483.9,
  455.6, 435.2, 414.9, 394.5, 374.2, 353.8, 333.5, 313.1]);
export const PERSONAL_ZEILEN_JE_SEITE = P2_GRENZEN.length - 1;
const P2_SPALTEN = Object.freeze([
  { feld: "funktion", x: 46, max: 59, fett: true },
  { feld: "mitarbeiter", x: 111, max: 127, fett: true },
  { feld: "einsatzdatum", x: 244, max: 107 },
  { feld: "uhrzeit", x: 358, max: 73 },
  { feld: "anz", x: 437, max: 22 },
  { feld: "status", x: 466, max: 84 },
]);
const DETAIL = Object.freeze({ bezugX: 46, angabeX: 143, angabeMax: 326, datumX: 477, datumMax: 72,
  ersteY: 259.5, freiAb: 238, freiBis: 52, schritt: 12 });

/** L'en-tête, commun aux deux pages : le nom au-dessus du trait, puis la
 *  ligne AKTE où la valeur REMPLACE le texte d'attente quand elle est connue. */
function kopf(s, D, y) {
  // R34 : un nom long se replie vers le haut, dans le blanc sous le titre.
  s.zelle("baustelle", wert(D, "baustelle"), { x: 44, y: y.name, max: 236, size: 10.5, min: 6, fett: true, zeilenMax: 2, umbruchAb: 8.5, aufwaerts: true });
  const akte = wert(D, "akte"), zeitraum = wert(D, "zeitraum");
  if (akte || zeitraum) {
    s.decke({ x: 68, y: y.akte - 3, w: 118, h: 11 });
    s.zelle("akte", `${akte || "____"} | ${zeitraum || "__.__.____ - __.__.____"}`,
      { x: 69, y: y.akte, max: 380, size: 8.5, min: 6 });
  }
}

/** Les lignes d'une table de position : la valeur dans la colonne ANGABE de
 *  la ligne de même rang. Une ligne qui tombe écrit « entfällt », atténué.
 *
 *  BUGS-947/S053-5 — ET CE QUI DÉPASSAIT TOMBAIT DANS LE VIDE. La table est
 *  coupée au nombre de lignes IMPRIMÉES sur le formulaire ; au-delà, les lignes
 *  étaient simplement jetées — ni sur la feuille, ni en annexe, ni dans le
 *  protocole. Le matériel, lui, rend déjà ce qui n'a pas trouvé de place. On
 *  rend donc le dépassement, et l'appelant l'inscrit dans `protokoll.gekuerzt`,
 *  le canal que la maison a fait pour ça (« ceux qui ont été raccourcis ») :
 *  une valeur perdue est NOMMÉE, sans phrase neuve à traduire. */
function positionen(s, D, tabelle, seite, pruefungen = null) {
  const g = SEITE[seite];
  const alle = zeilen(D, tabelle);
  const platz = POS[tabelle].length;
  alle.slice(0, platz).forEach((r, i) => {
    let angabe = r && r.angabe;
    let x = g.angabeX, max = g.angabeMax, y = POS[tabelle][i], zeilenMax = 2;
    // A.2.1 : l'original imprime déjà « Personal-Anlage » dans la case. La
    // maison n'y ajoute que les fonctions et leur maximum, à la suite.
    if (tabelle === "a2" && i === 0) {
      angabe = txt(angabe).replace(/\s*·?\s*Personal-Anlage$/, "");
      x = 204; max = 60;
    }
    // A.2.2 et A.2.3 portent un trait d'écriture : la valeur se pose dessus.
    if (tabelle === "a2" && i > 0) y += 2.5;
    s.zelle(`${tabelle}.${i + 1}`, angabe, { x, y, max, size: 7.5, min: 5.5, zeilenMax, umbruchAb: 6.5,
      fett: !!(r && Array.isArray(r.hervorheben)), ton: r && r.entfaellt ? GEDAEMPFT : null });
    okKasten(s, pruefungen, r && (r.schluessel || r.nr), seite, POS[tabelle][i], `${tabelle}.${i + 1}`);
  });
  return alle.slice(platz)
    .map((r) => ({ tabelle, angabe: txt(r && r.angabe) }))
    .filter((r) => r.angabe);
}

/** Le matériel planifié, rangé sur les lignes imprimées de sa sorte. Rend les
 *  lignes qui n'ont pas trouvé de place. */
function material(s, D, tabelle, seite, pruefungen = null) {
  const g = SEITE[seite];
  const plaetze = MATERIAL[seite].map((p) => ({ ...p, belegt: false }));
  const rest = [];
  for (const r of zeilen(D, tabelle)) {
    if (!r || typeof r !== "object") continue;
    // La ligne unique d'une section qui ne se remplit pas (« A.4 », sans rang).
    if (/^[AB]\.4$/.test(txt(r.nr))) {
      if (r.entfaellt) for (const p of plaetze) {
        s.zelle(`${tabelle}.entfaellt`, r.soll, { x: g.sollX, y: p.y, max: g.mengeMax, size: 6.5, min: 5, ton: GEDAEMPFT });
      }
      continue;
    }
    let sorte = materialSorte({ name: r.material });
    // La section A n'imprime ni ATWS, ni TD, ni Sh 2, ni El 6, ni Erdung : ces
    // articles y prennent une ligne « Weiteres Material ». La section B n'a
    // aucune ligne libre.
    if (!plaetze.some((p) => p.sorte === sorte)) sorte = MAT_SORTE.WEITERES;
    //  BUGS-947/S053-4 — UN SECOND ARTICLE DE LA MÊME SORTE PARTAIT EN ANNEXE
    //  ALORS QU'UNE LIGNE LIBRE L'ATTENDAIT. Le repli sur « Weiteres Material »
    //  ne se faisait que pour une sorte SANS AUCUNE ligne imprimée ; deux FA ou
    //  deux PSA, avec une seule ligne « FA » au formulaire, envoyaient le second
    //  sur la feuille annexe bien que la section A porte des lignes libres. La
    //  ligne libre de sa sorte d'abord, la ligne libre « Weiteres » ensuite,
    //  l'annexe en dernier — c'est l'ordre dans lequel une main remplit la
    //  fiche. (La section B n'a aucune ligne libre : rien n'y change.)
    let p = plaetze.find((q) => q.sorte === sorte && !q.belegt);
    if (!p && sorte !== MAT_SORTE.WEITERES) {
      p = plaetze.find((q) => q.sorte === MAT_SORTE.WEITERES && !q.belegt);
    }
    if (!p) { rest.push({ material: r.material, soll: r.soll, ist: r.ist, ok: okVermerk(pruefungen, r.schluessel || r.nr) }); continue; }   // L-REFUS-6 · F-PLAN-03 : le visa suit l'article à l'annexe
    p.belegt = true;
    if (p.nameX != null && norm(r.material) !== norm(p.gedruckt)) {
      s.zelle(`${tabelle}.${p.gedruckt}.name`, r.material, { x: p.nameX, y: p.y, max: p.nameMax, size: 6.5, min: 5, zeilenMax: 2 });
    }
    s.zelle(`${tabelle}.${p.gedruckt}.soll`, r.soll, { x: g.sollX, y: p.y, max: g.mengeMax, size: 7.5, min: 5, zeilenMax: 2, fett: true });
    s.zelle(`${tabelle}.${p.gedruckt}.ist`, r.ist, { x: g.istX, y: p.y, max: g.mengeMax, size: 7.5, min: 5, zeilenMax: 2 });
    okKasten(s, pruefungen, r.schluessel || r.nr, seite, p.y, `${tabelle}.${p.gedruckt}`);
  }
  return rest;
}

async function unterschriften(s, D) {
  const signiert = unterschriftenNachZone(D);
  for (const z of ZONEN) {
    const u = signiert.get(z.id);
    if (!u) continue;   // une zone ouverte reste vide, et se signe sur le papier
    s.zelle(`unterschrift.${z.id}.name`, u.name, { x: z.nameX, y: 131.5, max: 84, size: 7.5, min: 5 });
    s.zelle(`unterschrift.${z.id}.datum`, zeitBerlin(u.zeit), { x: z.x, y: 118.5, max: 84, size: 7.5, min: 5 });
    await s.bild(`unterschrift.${z.id}.bild`, u.bild, UNTERSCHRIFT_FELDER.checkliste[z.id]);
  }
}

function personalSeite(s, D, reihen, erste, details) {
  kopf(s, D, { name: 767, akte: 747 });
  s.zelle("auftraggeber", wert(D, "auftraggeber"), { x: 44, y: 730.5, max: 236, size: 8, min: 5.5 });
  const akte = wert(D, "akte"), bst = wert(D, "baustelle"), ag = wert(D, "auftraggeber");
  if (akte || bst || ag) {
    s.decke({ x: 45, y: 701, w: 412, h: 12, ton: BAND });
    s.zelle("band", `AKTE ${akte || "____"} | BAUSTELLE ${bst || "____________________"} | AUFTRAGGEBER ${ag || "____________________"}`,
      { x: 46, y: 705, max: 500, size: 7, min: 5, ton: GEDAEMPFT });
  }
  reihen.forEach((r, i) => {
    const oben = P2_GRENZEN[i], unten = P2_GRENZEN[i + 1];
    const zeilenMax = oben - unten > 25 ? 3 : 2;
    for (const c of P2_SPALTEN) {
      s.zelle(`personal.${c.feld}`, r && r[c.feld], { x: c.x, y: oben - 8, max: c.max, size: 7, min: 5.5,
        zeilenMax, fett: !!c.fett, oben: true });
    }
  });
  if (!erste) return [];
  // EINSATZDETAILS : la ligne imprimée « Ansprechpartner », puis les autres
  // lignes dans le blanc sous le tableau, comme les fiches réelles les
  // ajoutent à la main (D3 §3.5).
  //  BUGS-947/S053-7 — UNE ENTRÉE NULLE FAISAIT TOMBER TOUT LE DOCUMENT. La
  //  recherche se gardait bien (`d && d.bezug`), mais la boucle d'en dessous
  //  lisait `d.bezug` sans garde : une seule entrée nulle dans
  //  `einsatzdetails` levait un TypeError, et c'est le PDF entier qui ne
  //  sortait pas. On écarte donc les entrées vides en tête, une fois.
  const liste = details.filter(Boolean);
  const i = liste.findIndex((d) => txt(d.bezug) === "Ansprechpartner");
  if (i >= 0) {
    const [ap] = liste.splice(i, 1);
    s.zelle("einsatzdetails.ansprechpartner", ap.angabe, { x: DETAIL.angabeX, y: DETAIL.ersteY, max: DETAIL.angabeMax, size: 7.5, min: 5.5 });
    s.zelle("einsatzdetails.ansprechpartner.datum", ap.datum, { x: DETAIL.datumX, y: DETAIL.ersteY, max: DETAIL.datumMax, size: 7.5, min: 5.5 });
  }
  let y = DETAIL.freiAb;
  while (liste.length && y >= DETAIL.freiBis) {
    const d = liste.shift();
    s.zelle("einsatzdetails.bezug", d.bezug, { x: DETAIL.bezugX, y, max: 92, size: 7, min: 5.5 });
    const m = s.zelle("einsatzdetails.angabe", d.angabe, { x: DETAIL.angabeX, y, max: DETAIL.angabeMax, size: 7, min: 5.5, zeilenMax: 2, oben: true });
    s.zelle("einsatzdetails.datum", d.datum, { x: DETAIL.datumX, y, max: DETAIL.datumMax, size: 7, min: 5.5 });
    y -= DETAIL.schritt * (m && m.zeilen.length > 1 ? 1.6 : 1);
  }
  return liste;
}

/**
 *  Remplit l'original. `pdf` est l'original chargé (ses deux pages en place),
 *  `leer()` rend un second chargement, intact, pour reprendre la page 2.
 */
export async function checklisteFuellen({ pdf, leer, fonts, G, D, protokoll, pruefungen = null }) {
  const s1 = stift(pdf, pdf.getPage(0), fonts, protokoll, 1);
  kopf(s1, D, { name: 768, akte: 748 });
  s1.zelle("auftraggeber", wert(D, "auftraggeber"), { x: 44, y: 716.5, max: 232, size: 8, min: 5.5 });
  s1.zelle("funktionAnzahl", wert(D, "funktionAnzahl"), { x: 287, y: 716.5, max: 262, size: 8, min: 5.5 });
  const restPositionen = [];
  for (const t of ["a1", "a2", "a3"]) restPositionen.push(...positionen(s1, D, t, "a", pruefungen));
  for (const t of ["b1", "b2", "b3"]) restPositionen.push(...positionen(s1, D, t, "b", pruefungen));
  //  S053-5 : ce que le formulaire n'a pas la place de porter est nommé, dans
  //  le canal que la maison a fait pour ça.
  if (protokoll && Array.isArray(protokoll.gekuerzt)) {
    for (const r of restPositionen) {
      protokoll.gekuerzt.push({ seite: 1, ort: `${r.tabelle}.ohne_zeile`, text: r.angabe });
    }
  }
  const restMaterial = [...material(s1, D, "a4", "a", pruefungen), ...material(s1, D, "b4", "b", pruefungen)];
  await unterschriften(s1, D);

  // L'annexe : seize lignes par page, la page 2 reprise tant qu'il en reste.
  const personal = zeilen(D, "personal");
  const details = zeilen(D, "einsatzdetails");
  let restDetails = [];
  const seiten = Math.max(1, Math.ceil(personal.length / PERSONAL_ZEILEN_JE_SEITE));
  for (let n = 0; n < seiten; n += 1) {
    if (n > 0) {
      const [kopie] = await pdf.copyPages(await leer(), [1]);
      pdf.addPage(kopie);
    }
    const s = stift(pdf, pdf.getPage(1 + n), fonts, protokoll, 2 + n);
    //  27.10.2026 · R34 — LA PAGE REPRISE DISAIT « Seite 2 ». L'original
    //  imprime son numéro au pied (x 547,3 · y 15,9) ; chaque reprise de la
    //  page 2 le recopiait, et une Personal-Anlage de trois feuilles sortait
    //  « Seite 2, Seite 2, Seite 2 ». Le chiffre imprimé est couvert et la
    //  page porte le sien.
    if (n > 0) {
      s.decke({ x: 546, y: 13.5, w: 14, h: 10 });
      s.zelle("seite", String(2 + n), { x: 547.3, y: 15.9, max: 12, size: 7.5, min: 7.5, fett: true });
    }
    const teil = personal.slice(n * PERSONAL_ZEILEN_JE_SEITE, (n + 1) * PERSONAL_ZEILEN_JE_SEITE);
    const r = personalSeite(s, D, teil, n === 0, details);
    if (n === 0) restDetails = r;
  }

  // CE QUI PART SUR LA FEUILLE ANNEXE : l'avertissement des cases, et tout ce
  // que le formulaire n'avait pas la place de porter.
  const abschnitte = (G.abschnitte || []).filter((a) => a && a.art === "hinweis");
  const tabellen = {};
  if (restMaterial.length) {
    tabellen.material_ohne_zeile = restMaterial;
    abschnitte.push({ art: "tabelle", titel: "Geplantes Material ohne eigene Zeile im Formular", tabelle: "material_ohne_zeile",
      spalten: [{ feld: "material", label: "Material", gewicht: 5 },
        { feld: "soll", label: "SOLL", gewicht: 1.6, ausrichtung: "right", hervorheben: true },
        { feld: "ist", label: "IST", gewicht: 1.6, ausrichtung: "right" }].concat(restMaterial.some((z) => z && z.ok) ? [{ feld: "ok", label: "OK", gewicht: 3 }] : []) });   // L-REFUS-6 · F-PLAN-03 : la colonne du visa, seulement si un article de l'annexe est coché
  }
  if (restDetails.length) {
    tabellen.einsatzdetails_fortsetzung = restDetails;
    abschnitte.push({ art: "tabelle", titel: "EINSATZDETAILS (Fortsetzung)", tabelle: "einsatzdetails_fortsetzung",
      spalten: [{ feld: "bezug", label: "Bezug", gewicht: 2 }, { feld: "angabe", label: "Angabe", gewicht: 5 },
        { feld: "datum", label: "Datum", gewicht: 1.6 }] });
  }
  return { abschnitte, tabellen };
}

// ============================================================
//  L-REFUS-6 · F-PLAN-03 (11.11.2026) — LE VISA SUIT L'ARTICLE SUR LA FEUILLE ANNEXE.
//  Un article coché (case OK, nom du contrôleur) qui ne trouve plus de ligne imprimée partait à l'annexe
//  `material_ohne_zeile` avec { material, soll, ist } seulement : le PDF perdait le visa que l'écran montre.
//  Le vermerk reprend ce que `okKasten` imprime dans la case : « OK · Name · Rolle · Zeit », ou
//  « zurückgen. · Name · Zeit ». Pas de prüfung : rien (colonne absente si aucun article de l'annexe n'est coché).
//  Ajouté en fin de module : les lignes du haut sont citées par numéro.
// ============================================================
function okVermerk(pruefungen, schluessel) {
  const p = pruefungen && schluessel ? pruefungen[schluessel] : null;
  if (!p || typeof p !== "object") return "";
  const rolle = p.rolle ? DROLE_LABEL[p.rolle] || p.rolle : "";
  const zeit = (z) => (z ? zeitBerlin(z) : "");
  if (p.geprueft) return ["OK", p.geprueftVon, rolle, zeit(p.geprueftAm)].filter(Boolean).join(" · ");
  if (p.zurueckVon) return ["zurückgen.", p.zurueckVon, zeit(p.zurueckAm)].filter(Boolean).join(" · ");
  return "";
}
