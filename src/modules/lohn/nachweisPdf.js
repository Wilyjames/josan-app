// ============================================================
//  LE PDF DU NACHWEIS — Bloc 15b (Wortlaut 65/66) + n°98 (06.08) :
//  « je veux que tu utilise strictement ce que je t ai donner comme
//  vorlage » — ce rendu reproduit docs/vorlagen/Vorlage_Nachweis_leer.pdf
//  À L'IDENTIQUE :
//   · en-tête sur deux lignes (Josan GmbH · Stundenzettel -
//     Zusammenstellung · Monat/Jahr · Stand - Arbeitsvertrag),
//   · mini-tableau Stunden en haut à DROITE (Grundlohn/Zus. Lohnk./
//     Ges. Lohn),
//   · le DAMIER en grille 4 lignes (codes 100…425 | Krank/Urlaub/
//     Feiertag/UP colorés | bloc AZK vert) — plus, depuis le 03.09.2026
//     (Q10), la case « (offen) » les jours où des heures n'ont pas de code,
//     pour que le damier imprimé reste la somme des lignes imprimées,
//   · le tableau journalier À GAUCHE (Tag Datum | Funktion: als von bis
//     Pause | Arbeitstunden: Std. ÜZ NZ SZ FZ | Baustelle | VMA, pied
//     Gesamt) et le panneau LOHNKOSTEN À DROITE, côte à côte — depuis le
//     06.09.2026 (décision 39), la place d'une majoration porte une ligne
//     PAR VERSION quand le mois est à cheval sur deux « gültig ab »,
//   · grille noire sur fond blanc — les couleurs UNIQUEMENT sur les
//     lignes du template (jamais d'en-têtes navy).
//  Les cellules viennent de nachweisVorlageDaten (pur) — jamais un
//  deuxième calcul. jsPDF + autotable en import dynamique.
//
//  Bloc 29 (Wortlaut 50) : le Mitarbeiter-Verlauf télécharge le MÊME
//  gabarit — nachweisVerlaufPdfErzeugen rend UNE page de Vorlage par mois.
// ============================================================
import { nachweisVorlageDaten, leereVorlageDaten, vmaLabel, mindestLabel } from "./nachweisVorlage.js"; import { tt } from "../../i18n.js"; import { winAnsiSchuetzen } from "../../lib/export/winansi.js"; // T5 #13 : la phrase « Istzeit fehlt » du feuillet

const hex = (h) => {
  const m = String(h || "").replace("#", "");
  return [parseInt(m.slice(0, 2), 16) || 0, parseInt(m.slice(2, 4), 16) || 0, parseInt(m.slice(4, 6), 16) || 0];
};
const INK = [0, 0, 0], LINIE = [0, 0, 0];
const fh = (x) => (x == null || x === "" ? "" : (Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE"));
const eu = (x) => (x == null ? "" : (Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE", { minimumFractionDigits: 2 }));

// 09.08 : le mois EN TOUTES LETTRES sur le document officiel.
//  `kopf.monat` vaut « 2026-08 » — la bonne valeur technique, celle qui trie
//  les fichiers dans l'ordre chronologique, et c'est très bien pour le NOM du
//  fichier. Mais le PDF l'imprimait tel quel dans la case « Monat: » du
//  gabarit, là où l'écran affiche « August 2026 ». Un Stundenzettel remis à un
//  salarié ou à un contrôleur ne porte pas une date ISO.
const MONAT_LANG = ["Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember"];
const monatLang = (m) => {
  const t = String(m || "").match(/^(\d{4})-(\d{2})$/);
  if (!t) return String(m || "");
  const nom = MONAT_LANG[+t[2] - 1];
  return nom ? `${nom} ${t[1]}` : String(m);
};

// ---------- LE DAMIER IMPRIMÉ : la grille 4 × 6 du gabarit ----------
//  colonnes : 4 paires de codes | Krank/Urlaub/Feiertag/UP (couleurs) |
//  bloc AZK (vert). n°98 : STRICTEMENT les cellules du template.
//
//  09.08 : `Büro` n'était sur AUCUNE case de cette grille. La grille est
//  écrite à la main ; la donnée, elle, était bien produite —
//  nachweisVorlage.js la calcule et son commentaire l'annonce (« n°71 : les
//  heures Büro validées ont leur compteur au damier »), et l'écran l'affiche.
//  Seul le PDF la perdait, alors que trois cases restaient VIDES juste à côté.
//  Conséquence mesurée : le damier du document officiel totalisait 70 h quand
//  le tableau journalier, dix lignes plus bas, affichait « Gesamt 77,5 ».
//  Deux chiffres qui se contredisent sur la même page.
//
//  03.09.2026 — WILFRID TRANCHE (Q10) : LA CASE « (offen) » S'IMPRIME AUSSI.
//  Même panne, même page, autre case. Une Schicht 06:45–15:20, 485 min
//  nettes, SANS code de fonction (une saisie ordinaire depuis Q25) :
//  « Gesamt 8,08 » dans le tableau journalier, 0,00 h partout au damier du
//  MÊME feuillet. `nachweis.js` compte ces heures (`zaehler.ohneFunktion`) et
//  l'écran leur donne une colonne ; le papier, lui, les perdait. « (offen) »
//  prend la case libre sous Büro — et seulement quand elle porte des heures :
//  `nachweisVorlageDaten` ne la produit pas à zéro, et `damierGitter` rend
//  alors la case VIDE, exactement comme avant. Le gabarit de Wilfrid reste
//  intact dans le cas normal.
const GRID = [
  ["100", "225", "325", "425", "Krank", "AZK Aufbau (-)"],
  ["150", "250", "350", "Büro", "Urlaub", "AZK Abbau (+)"],
  ["175", "275", "375", "(offen)", "Feiertag", "AZK Vormonat"],
  ["200", "300", "400", "", "UP", "AZK NEU"],
];
const OFFEN = "(offen)";

/** La grille RÉELLEMENT peinte : GRID, moins la case « (offen) » quand la
 *  Vorlage ne l'a pas produite (donc quand elle vaudrait zéro). */
export function damierGitter(damier) {
  const produziert = new Set((damier || []).map((c) => c && c.label));
  const gitter = GRID.map((row) => row.map((l) => (l === OFFEN && !produziert.has(OFFEN) ? "" : l)));
  // 16.09.2026 — UNE FONCTION DE LA MAISON A SA CASE, ELLE AUSSI.
  //  Le catalogue se règle désormais dans les Stammdaten (funktionen.js,
  //  `setEigeneFunktionen`). Ses codes sont comptés (`zaehler.funktionen`),
  //  affichés à l'écran (NachweisTab) et produits par la Vorlage — mais GRID
  //  est écrit à la main et ne les connaît pas : le papier les aurait perdus,
  //  exactement comme la case Büro le 09.08 et « (offen) » le 03.09. Même
  //  règle que « (offen) » : une case seulement quand elle porte des heures,
  //  posée dans une case libre du gabarit, et une ligne de plus quand les
  //  cases libres manquent. Sans fonction maison, la grille est celle de
  //  Wilfrid, à la cellule près.
  // 29.09.2026 — WORTLAUT 229 : « les nouvelles fonctions ajoutées qui sont
  //  actives doivent être également dans le nachweis template ». Une fonction
  //  de la maison a donc sa case TOUJOURS, comme les treize du gabarit — à
  //  zéro comme à dix heures : `nachweisVorlageDaten` la produit pour chaque
  //  fonction du catalogue actif, et le papier la peint. La règle « seulement
  //  quand elle porte des heures » (16.09) tombe pour les fonctions ; elle
  //  reste pour « (offen) », qui n'est pas une fonction mais un manque.
  const bekannt = new Set(GRID.flat());
  const eigene = (damier || [])
    .filter((c) => c && /^\d{3}$/.test(String(c.label)) && !bekannt.has(String(c.label)))
    .map((c) => String(c.label));
  for (let r = 0; r < gitter.length && eigene.length; r++)
    for (let i = 0; i < gitter[r].length && eigene.length; i++)
      if (gitter[r][i] === "") gitter[r][i] = eigene.shift();
  while (eigene.length) gitter.push(GRID[0].map(() => eigene.shift() || ""));
  return gitter;
}

// ============================================================
//  n°452 (24.09.2026) — LE TITRE ÉCRASAIT LA CASE « MONAT: ».
//
//  MESURE, sur le PDF que Wilfrid a sorti de l'application
//  (`Nachweis_Baustelle_M01_Jonas_Weber_2026-10.pdf`, relu par pdfjs) :
//    x=155,3  largeur 198,5  « Stundenzettel – Zusammenstellung · Baustelle »
//    x=325,0               « Monat: Oktober 2026 »
//  Le titre déborde de presque 29 points DANS la case du mois : à l'écran du
//  lecteur, les deux textes se mélangent. Ce n'est pas un défaut de police,
//  c'est une colonne trop courte pour ce qu'on y met.
//
//  POURQUOI MAINTENANT. L'en-tête pose ses quatre textes à des FRACTIONS
//  fixes de la largeur (0 · 0,24 · 0,55 · droite). Le titre de base tient
//  dans ses 170 points ; `nachweisPdfErzeugen` lui ajoute « · Baustelle »
//  (ou « · Büro ») pour distinguer les deux paies, et c'est ce suffixe qui
//  fait déborder. Les cinq langues n'ont pas la même longueur non plus.
//
//  CE QU'ON FAIT : le titre TIENT DANS SA COLONNE, toujours. On réduit son
//  corps par paliers tant qu'il dépasse ; si même au plancher il ne rentre
//  pas, on le coupe à son « · » et la marque passe sur la deuxième ligne du
//  titre, qui est libre dans cette colonne — le gabarit garde ses deux
//  lignes, personne ne perd d'information, et rien n'est tronqué.
//
//  24.09, APRÈS COUP — LA DEUXIÈME LIGNE TOUCHAIT LE NOM. Rendu puis relu
//  par pdfjs, en encre RÉELLE et non en boîte nominale : posée à y=44, la
//  marque « Baustelle » (x 155,3 … 195,4) mordait de 0,46 point sur les
//  hampes de « Mitarbeiter: Yves Fabrice Ngassom Tchoukouassi » (y=50,
//  x 24 … 237,1), le nom le plus large du registre. Douze points de pas
//  pour du 9 pt, c'est trop peu quand la ligne d'en dessous est pleine.
//  La deuxième ligne remonte donc à y=41 et son corps part de 8,5 : il
//  reste alors de l'air des deux côtés, au-dessus comme au-dessous.
//  Le plancher de 8,5 pt vaut pour le titre posé SUR UNE LIGNE ; la marque
//  seule, elle, peut descendre plus bas sans détonner.
//
//  Le reste de l'en-tête ne bouge pas d'un point.
// ============================================================
// Sur UNE ligne on ne descend qu'à 8,5 : en dessous, le titre devient plus
// petit que ses voisins (« Josan GmbH », « Monat: »), et un corps qui détonne
// se lit comme un défaut d'impression. Plus bas, on préfère DEUX lignes à
// taille normale — le gabarit en a la place dans cette colonne.
const TITEL_EINE_ZEILE = [9, 8.5];
const TITEL_GROESSEN = [8.5, 8, 7.5, 7];

export function kopfTitelSchreiben(doc, titel, x, xEnde, y = 32, y2 = 41) {
  const platz = xEnde - x;
  const text = String(titel || "");
  const breiteBei = (t, gr) => { doc.setFontSize(gr); return doc.getTextWidth(t); };
  for (const gr of TITEL_EINE_ZEILE) {
    if (breiteBei(text, gr) <= platz) {
      doc.setFontSize(gr); doc.text(text, x, y); doc.setFontSize(9);
      return { zeilen: 1, groesse: gr };
    }
  }
  // Deux lignes : le titre du gabarit, puis ce que la marque ajoute.
  const i = text.lastIndexOf(" · ");
  const oben = i > 0 ? text.slice(0, i) : text;
  const unten = i > 0 ? text.slice(i + 3) : "";
  let gewaehlt = TITEL_GROESSEN[TITEL_GROESSEN.length - 1];
  for (const gr of TITEL_GROESSEN) {
    if (breiteBei(oben, gr) <= platz && breiteBei(unten, gr) <= platz) { gewaehlt = gr; break; }
  }
  doc.setFontSize(gewaehlt);
  doc.text(oben, x, y);
  if (unten) doc.text(unten, x, y2);
  doc.setFontSize(9);
  return { zeilen: unten ? 2 : 1, groesse: gewaehlt };
}

/** Dessine UN mois sur le gabarit — la page courante du document. */
function zeichneSeite(doc, autoTable, d) {
  const W = doc.internal.pageSize.getWidth();
  const M = 24, contentW = W - 2 * M;
  const S = { font: "helvetica", textColor: INK, lineColor: LINIE, lineWidth: 0.6 };

  // ---------- 1. En-tête — deux lignes, comme sur le gabarit ----------
  doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...INK);
  doc.text(d.kopf.firma, M, 32);
  // n°452 : le titre tient dans sa colonne — jusqu'au « Monat: », moins une
  // respiration de six points. Il ne mord plus sur la case du mois.
  kopfTitelSchreiben(doc, d.kopf.titel, M + contentW * 0.24, M + contentW * 0.55 - 6);
  doc.text(`Monat: ${monatLang(d.kopf.monat)}`, M + contentW * 0.55, 32);
  doc.text("Stand - Arbeitsvertrag", W - M, 32, { align: "right" });
  const maText = `Mitarbeiter: ${d.kopf.mitarbeiter}`; for (const gr of [9, 8.5, 8, 7.5, 7, 6.5]) { doc.setFontSize(gr); if (doc.getTextWidth(maText) <= contentW * 0.55 - 6) break; } doc.text(maText, M, 50); doc.setFontSize(9); // R34 : un nom très long ne mord plus sur « Jahr: » (paliers comme le titre, n°452)
  doc.text(`Jahr: ${d.kopf.jahr}`, M + contentW * 0.55, 50);
  doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
  doc.text(String(d.kopf.standArbeitsvertrag || ""), W - M, 44, { align: "right" });

  // ---------- 2a. Mini-tableau Stunden — en haut à DROITE ----------
  const miniW = 150;
  autoTable(doc, {
    startY: 60,
    body: d.kopf.zaehlerRechts.map((z) => [z.label, `${fh(z.wert)} ${z.einheit}`]),
    margin: { left: W - M - miniW, right: M },
    tableWidth: miniW,
    styles: { ...S, fontSize: 7.5, cellPadding: { top: 2.5, right: 4, bottom: 2.5, left: 4 } },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: miniW * 0.5 }, 1: { halign: "right" } },
    theme: "grid",
  });

  // ---------- 2b. Le DAMIER — la grille 4 lignes du gabarit ----------
  //  Sa carte (GRID) et sa règle d'affichage (damierGitter) sont en tête de
  //  module, avec leurs deux mesures : la case Büro perdue (09.08) et la case
  //  « (offen) » posée le 03.09.2026 (Q10).
  const von = (label) => d.damier.find((c) => c.label === label) || { wert: "" };
  const gitter = damierGitter(d.damier);
  const damierBody = gitter.map((row) => row.flatMap((label) =>
    label ? [label, fh(von(label).wert)] : ["", ""]));
  const damierW = contentW - miniW - 14;
  autoTable(doc, {
    startY: 60,
    body: damierBody,
    margin: { left: M, right: M + miniW + 14 },
    tableWidth: damierW,
    styles: { ...S, fontSize: 6.6, cellPadding: { top: 2.2, right: 2, bottom: 2.2, left: 2 } },
    theme: "grid",
    didParseCell: (h) => {
      // La grille PEINTE, pas la carte : une case « (offen) » masquée ne doit
      // pas ramener une couleur ni un gras sur une cellule vide (Q10).
      const label = gitter[h.row.index][Math.floor(h.column.index / 2)];
      const c = label ? d.damier.find((x) => x.label === label) : null;
      if (c && c.farbe) h.cell.styles.fillColor = hex(c.farbe);
      if (h.column.index % 2 === 0) h.cell.styles.fontStyle = "bold";
      else h.cell.styles.halign = "right";
    },
  });

  // ---------- 3. Corps : journalier à GAUCHE, Lohnkosten à DROITE ----------
  const yStart = Math.max(doc.lastAutoTable.finalY, 60 + 3 * 16) + 10;
  const panelW = contentW * 0.34;
  const tagW = contentW - panelW - 10;

  //  3a. Le tableau journalier — en-têtes groupés Funktion / Arbeitstunden. R34 (27.10.2026) — LE SAUT DE PAGE : un mois chargé dépasse une page ; avant, le pied « Gesamt » du MOIS tombait au bas de la page 1, la page 2 ne disait ni QUI ni QUEL mois, et le panneau Lohnkosten partait en page 2. Maintenant : pied à la fin seulement, rappel d'en-tête sur chaque page de suite, panneau en page 1 à côté du tableau.
  const seite = () => (doc.getCurrentPageInfo() || {}).pageNumber || 1, seiteStart = seite(); const fortsetzungKopf = () => { if (seite() <= seiteStart) return; const t = `${d.kopf.firma} · Mitarbeiter: ${d.kopf.mitarbeiter} · Monat: ${monatLang(d.kopf.monat)} (Fortsetzung)`; doc.setFont("helvetica", "bold"); doc.setTextColor(...INK); for (const gr of [8, 7, 6]) { doc.setFontSize(gr); if (doc.getTextWidth(t) <= contentW) break; } doc.text(t, M, 28); }; autoTable(doc, { showFoot: "lastPage", didDrawPage: fortsetzungKopf,
    startY: yStart,
    head: [[
      { content: "Tag", rowSpan: 2 }, { content: "Datum", rowSpan: 2 },
      { content: "Funktion", colSpan: 4 }, { content: "Arbeitstunden", colSpan: 5 },
      { content: "Baustelle", rowSpan: 2 }, { content: "VMA", rowSpan: 2 },
    ], ["als", "von", "bis", "Pause", "Std.", "ÜZ", "NZ", "SZ", "FZ"]],
    body: d.tabelle.zeilen.length
      ? d.tabelle.zeilen.map((z) => z.map((x, i) => (i >= 5 && i <= 10 ? fh(x) : i === 12 ? (x ? eu(x) : "") : String(x ?? ""))))
      : [d.tabelle.spalten.map(() => "")],
    foot: [d.tabelle.gesamt.map((x, i) => (i >= 5 && i <= 10 ? fh(x) : i === 12 ? (x ? eu(x) : "") : String(x ?? "")))],
    margin: { left: M, right: M + panelW + 10 },
    tableWidth: tagW,
    styles: { ...S, fontSize: 6.4, cellPadding: { top: 2.2, right: 2.5, bottom: 2.2, left: 2.5 } },
    headStyles: { fillColor: [255, 255, 255], textColor: INK, fontStyle: "bold", halign: "center", fontSize: 6.4, lineColor: LINIE, lineWidth: 0.6 },
    footStyles: { fillColor: [255, 255, 255], textColor: INK, fontStyle: "bold", lineColor: LINIE, lineWidth: 0.6 },
    theme: "grid",
    columnStyles: { 5: { halign: "right" }, 6: { halign: "right" }, 7: { halign: "right" },
      8: { halign: "right" }, 9: { halign: "right" }, 10: { halign: "right" }, 12: { halign: "right" } },
  });
  const tagEndY = doc.lastAutoTable.finalY, tagEndSeite = seite(); doc.setPage(seiteStart); // R34 : le panneau Lohnkosten revient en page 1

  //  3b. Le panneau Lohnkosten — l'ordre du gabarit, ligne vide avant le bloc
  //  AZK, totaux en pied.
  //
  //  BÜRO Y FIGURE — décision de Wilfrid du 09.08, en test final. La Vorlage
  //  fournie (n°98) n'a pas de ligne Büro : le compteur en était donc exclu, et
  //  le PDF ne montrait pas ce que l'écran montrait. C'est le document de
  //  Wilfrid, il tranche. La ligne prend sa place naturelle, juste après
  //  Feiertag et avant le bloc AZK — l'ordre que `nachweisVorlageDaten`
  //  produit déjà, et celui de l'écran.
  //
  //  Le total ne bouge pas : les heures Büro sont DÉJÀ dans le Grundlohn
  //  (`nachweis.js` : « mémo des heures, déjà dans grundlohn »), et
  //  `stdUndZulagen` n'additionne que Grundlohn + fonctions + majorations.
  //  La ligne informe, elle ne recompte pas.
  //
  //  06.09.2026 — DÉCISION 39 : LES DEUX VERSIONS D'UNE MAJORATION S'IMPRIMENT.
  //  Ce panneau ne compte pas ses lignes : il PEINT celles que
  //  `nachweisVorlageDaten` lui donne, dans leur ordre. Un mois à cheval sur
  //  deux « gültig ab » lui en donne donc une par version (« FZ - 125% » puis
  //  « FZ - 200% »), et le papier sort tel quel. Ce qui est vérifié ici : le
  //  repère du bloc AZK reste un LIBELLÉ (`AZK Auf`), jamais un rang — sans
  //  quoi la ligne vide du gabarit se serait décalée dès la première version
  //  supplémentaire. La grille dessinée à la main de ce module est le DAMIER
  //  (`GRID`, 4 × 6) : elle ne gagne aucune case, aucune version n'y entre.
  //  La hauteur : dans le cas ordinaire `nachweisVorlageDaten` rend 25 lignes
  //  (Grundlohn, 13 codes, 5 catégories, AZK Auf/Ab, 4 majorations — mesuré au
  //  banc e39, describe ③) et ce panneau en peint 29, la ligne vide et les
  //  trois totaux compris. Le tableau journalier, à sa gauche, en porte une
  //  par jour saisi du mois plus deux d'en-tête et un pied : c'est LUI qui
  //  borne la page, et une version de plus ne le touche pas.
  const lz = d.lohnkosten.zeilen;
  const azkStart = lz.findIndex((z) => z.label === "AZK Auf");
  const panelBody = [
    ...lz.slice(0, azkStart).map((z) => [z.label, fh(z.total),
      z.menge == null ? "" : eu(z.menge), z.summe == null ? (z.imGrundlohn ? "im Grundlohn" : "") : eu(z.summe)]),   // ÉCRAN G1 : l'euro d'une catégorie payée est dans Grundlohn
    ["", "", "", ""], // la ligne vide du gabarit avant le bloc AZK
    ...lz.slice(azkStart).map((z) => [z.label, fh(z.total),
      z.menge == null ? "" : eu(z.menge), z.summe == null ? "" : eu(z.summe)]),
    ["Lohnkosten-Std. + Zulagen", "", "", eu(d.lohnkosten.stdUndZulagen)], ...(d.lohnkosten.mindest ? [[mindestLabel(d.lohnkosten), d.lohnkosten.mindestMin ? fh(d.lohnkosten.mindestMin / 60) : "", "", eu(d.lohnkosten.mindest)]] : []),   // R3.3 : le plancher de 8 h est DANS « Lohnkosten-Gesamt » — sa ligne le dit, sinon Std.+Zulagen + VMA ne font pas le total
    // 05.09.2026 · BEFUND LNS-005 — LA GRILLE NE BOUGE PAS, L'ÉTIQUETTE DIT
    // LA VÉRITÉ. Même ligne, même place, mêmes quatre cellules ; en régime
    // « hinweis » elle s'annonce comme une INFORMATION, et « Lohnkosten-
    // Gesamt » (calculé par `nachweis.js`) ne la compte plus. Le document
    // remis au Mitarbeiter cesse ainsi d'annoncer un montant que sa fiche de
    // paie ne verse pas — 910,00 € sur six documents du monde VT-LNS.
    [vmaLabel(d.lohnkosten), "", "", eu(d.lohnkosten.vma)], // 27.10.2026 R3.3 (Koordinator, Merge) : la ligne du plancher est UNE fois, plus haut (B, avec ses heures) — R34 en avait posé une seconde
    ["Lohnkosten-Gesamt", "", "", eu(d.lohnkosten.gesamt)],
  ];
  const farbeVon = (label) => {
    const z = lz.find((x) => x.label === label);
    return z && z.farbe ? hex(z.farbe) : null;
  };
  autoTable(doc, {
    startY: yStart,
    head: [[{ content: "Lohnkosten", colSpan: 4 }], ["Funktion", "Total", "Menge", "Summe"]],
    body: panelBody,
    margin: { left: M + tagW + 10, right: M },
    tableWidth: panelW,
    styles: { ...S, fontSize: 6.4, cellPadding: { top: 2.2, right: 3, bottom: 2.2, left: 3 } },
    headStyles: { fillColor: [255, 255, 255], textColor: INK, fontStyle: "bold", halign: "center", fontSize: 6.4, lineColor: LINIE, lineWidth: 0.6 },
    theme: "grid",
    columnStyles: { 0: { cellWidth: panelW * 0.46 }, 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" } },
    didParseCell: (h) => {
      if (h.section !== "body") return;
      const label = panelBody[h.row.index][0];
      const f = farbeVon(label);
      if (f) h.cell.styles.fillColor = f;
      if (String(label).startsWith("Lohnkosten-")) h.cell.styles.fontStyle = "bold";
    },
  });
  const panelEndY = doc.lastAutoTable.finalY, panelEndSeite = seite(); doc.setPage(Math.max(tagEndSeite, panelEndSeite)); // R34 : la note sous la DERNIÈRE page du corps

  // La note Unterdeckung (le compte AZK est dans le minus) — sous le corps.
  let notizY = (tagEndSeite === panelEndSeite ? Math.max(tagEndY, panelEndY) : tagEndSeite > panelEndSeite ? tagEndY : panelEndY) + 12; const ohneIst = d.istzeitFehlt || []; if ((d.azk.unterdeckung || ohneIst.length) && notizY > doc.internal.pageSize.getHeight() - 40) { doc.addPage(); notizY = 40; } /* R34 : la note ne tombe plus hors de la feuille */ if (d.azk.unterdeckung) { // T5 #13 : les journees payees sur le plan faute d'Istzeit (`nachweisVorlageDaten`), sous le corps comme l'Unterdeckung
    doc.setFont("helvetica", "italic"); doc.setFontSize(7); doc.setTextColor(180, 57, 43);
    doc.text("AZK-Unterdeckung: das Konto ist im Minus.", M, notizY);
  } if (ohneIst.length) { doc.setFont("helvetica", "italic"); doc.setFontSize(7); doc.setTextColor(180, 57, 43); doc.text(doc.splitTextToSize(`${tt("Istzeit fehlt — der Lohn rechnet auf dem Plan, nicht auf erfassten Zeiten.")} ${ohneIst.map((t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`).join(", ")}`, contentW), M, notizY + (d.azk.unterdeckung ? 10 : 0)); } // T5 #13 : le feuillet dit sur quoi il a compte ; la MEME cle que l'ecran (5 langues), aucune neuve. 1:1 — ce bloc garde ses quatre lignes
}

async function neuesDok() {
  const { jsPDF } = await import("jspdf");
  const atm = await import("jspdf-autotable");
  return { doc: winAnsiSchuetzen(new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" })), // R34 : WinAnsi
    autoTable: atm.default || atm.autoTable };
}

/** Génère et télécharge le Nachweis d'un mois sur LE template (strict).
 *
 *  `bereich` ('baustelle' | 'buero') — n°143 (09.08) : un Mitarbeiter qui fait
 *  les deux a DEUX Nachweise indépendants. Sans marque, les deux PDF du même
 *  mois portaient le MÊME nom de fichier et le même titre : le second écrasait
 *  le premier au téléchargement, et sur le bureau du Lohnbüro rien ne disait
 *  lequel était lequel. La marque est le minimum que la règle impose — le
 *  gabarit (n°98) reste intact partout ailleurs. */
export async function nachweisPdfErzeugen(n, { dateiname, bereich } = {}) {
  const d = nachweisVorlageDaten(n);
  if (!d) throw new Error("Kein Nachweis berechnet");
  const marke = bereich === "buero" ? "Büro" : bereich === "baustelle" ? "Baustelle" : "";
  if (marke) d.kopf = { ...d.kopf, titel: `${d.kopf.titel} · ${marke}` };
  const { doc, autoTable } = await neuesDok();
  zeichneSeite(doc, autoTable, d);
  const name = dateiname || `Nachweis_${marke ? marke.replace("ü", "ue") + "_" : ""}${String(d.kopf.mitarbeiter).replace(/\s+/g, "_")}_${d.kopf.monat}.pdf`;
  doc.save(name);
  return name;
}

/** Wortlaut 229 (29.09.2026) — LE GABARIT VIERGE À TÉLÉCHARGER : le même
 *  feuillet, à la case près, vide, avec une case et une ligne pour CHAQUE
 *  fonction du catalogue actif (les treize officielles plus celles de la
 *  maison). C'est le « nouveau template de nachweis … avec les nouvelles
 *  fonctions ajoutées » ; il remplace le fichier figé de 2026-08 pour qui
 *  veut la feuille vierge. */
export async function nachweisLeereVorlagePdf({ dateiname, zuschlaege, bytes = false } = {}) {
  const d = leereVorlageDaten({ zuschlaege });
  const { doc, autoTable } = await neuesDok();
  zeichneSeite(doc, autoTable, d);
  // `bytes` : les octets au lieu du téléchargement — pour le banc qui relit le
  // gabarit par pdfjs-dist, comme un écran se relit dans le navigateur.
  if (bytes) return new Uint8Array(doc.output("arraybuffer"));
  const name = dateiname || "Nachweis_Vorlage_leer.pdf";
  doc.save(name);
  return name;
}

/** Bloc 29 (Wortlaut 50) : le PDF du Mitarbeiter-Verlaufs — UNE page de
 *  Vorlage PAR MOIS, dans l'ordre chronologique, même gabarit strict. */
/** n°277 : LES PAGES DE LA SÉRIE, CHACUNE AVEC SA MARQUE.
 *
 *  La série porte désormais DEUX documents pour un mois où le Mitarbeiter a
 *  fait les deux — « deux nachweis independant l un de l autre » (Wortlaut
 *  n°143). Sans la marque, deux pages du même mois portent le même titre et
 *  rien ne dit laquelle est laquelle : c'est le motif exact qui a imposé la
 *  marque au PDF d'un mois seul (voir `nachweisPdfErzeugen`), et il vaut ici
 *  page à page. */
export function verlaufSeiten(ns) {
  return (Array.isArray(ns) ? ns : []).map((n) => {
    const d = nachweisVorlageDaten(n);
    if (!d) return null;
    const marke = n && n.bereich === "buero" ? "Büro"
      : n && n.bereich === "baustelle" ? "Baustelle" : "";
    return marke ? { ...d, kopf: { ...d.kopf, titel: `${d.kopf.titel} · ${marke}` } } : d;
  }).filter(Boolean);
}

export async function nachweisVerlaufPdfErzeugen(ns, { dateiname } = {}) {
  const daten = verlaufSeiten(ns);
  if (!daten.length) throw new Error("Kein Nachweis berechnet");
  const { doc, autoTable } = await neuesDok();
  daten.forEach((d, i) => { if (i) doc.addPage(); zeichneSeite(doc, autoTable, d); });
  const erster = daten[0].kopf, letzter = daten[daten.length - 1].kopf;
  const spanne = daten.length === 1 ? erster.monat : `${erster.monat}_bis_${letzter.monat}`;
  const name = dateiname
    || `Nachweis_${String(erster.mitarbeiter).replace(/\s+/g, "_")}_${spanne}.pdf`;
  doc.save(name);
  return name;
}

// ============================================================
//  30.10.2026 · W2-e LOHN-MONATSENDE, AUDIT 15-M4 — « STUNDENZETTEL NUR
//  EINZELN, KEIN MONATS-SAMMEL-PDF ». Toutes les feuilles d'un mois dans UN
//  fichier : une page de Vorlage par Mitarbeiter (la MÊME `zeichneSeite`, la
//  même marque que la série du Verlauf, `verlaufSeiten`). `ns` vient de
//  `monatsende.js#sammelNachweise`. `bytes` : les octets, pour le banc.
// ============================================================
export async function nachweisSammelPdfErzeugen(ns, { monat, dateiname, bytes = false } = {}) {
  const daten = verlaufSeiten(ns);
  if (!daten.length) throw new Error("Kein freigegebener Nachweis in diesem Monat");
  const { doc, autoTable } = await neuesDok();
  daten.forEach((d, i) => { if (i) doc.addPage(); zeichneSeite(doc, autoTable, d); });
  if (bytes) return { bytes: new Uint8Array(doc.output("arraybuffer")), seiten: doc.getNumberOfPages(), blaetter: daten.length };
  const name = dateiname || `Nachweise_Baustelle_${monat || daten[0].kopf.monat}_alle.pdf`;
  doc.save(name);
  return name;
}
