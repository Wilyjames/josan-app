// ============================================================
//  LES TROIS GABARITS VIDES, FAITS DES GABARITS DE LE PROPRIÉTAIRE.
//
//  01.10.2026, le propriétaire : « tu dois d abord creer la version vide de ces 3
//  gabaris », puis « enleve encore les petit carrer vide qui avait les numro
//  et enleve egalement les couleur illustrative...le ln doit etre vraiment
//  vide ».
//
//  CE QUE CE SCRIPT FAIT. Il RETIRE du flux de dessin de la page 1 ce qui
//  n appartient pas au formulaire, au lieu de le recouvrir de blanc. Un
//  masque blanc cache sans retirer : l exemple restait lisible par une
//  machine, et une couleur posee SOUS un libelle aurait emporte le libelle en
//  disparaissant. Ici les instructions elles-memes s en vont.
//
//  TOUT SE DECIDE DANS LE FLUX, ET C EST LA LECON DU PREMIER ESSAI. J avais
//  d abord fait decider pdfjs et executer le flux, en reliant les deux par un
//  INDEX. Les deux ne comptent pas la meme chose : 2046 glyphes vus par pdfjs
//  pour 1943 chaines ecrites, parce qu une chaine peut porter deux glyphes ;
//  et la peinture n est meme pas une operation separee chez pdfjs, elle vit
//  dans `constructPath`. Une garde a refuse de poser le resultat, et elle a
//  bien fait : couper par un index qui ne correspond pas, c est couper au
//  hasard. Le flux porte lui-meme sa couleur et sa position : on ne relie
//  donc plus rien.
//
//  TROIS COUPES, CHACUNE SUR UN CRITERE LU DANS LE FLUX.
//   ① LES TRACES EN COULEUR. Le formulaire est en noir, gris et blanc. Les
//     pastilles des renvois et le bandeau du titre sont en vert, olive,
//     rouge, bleu, turquoise. Un trace dont la couleur n a pas ses trois
//     composantes egales n appartient pas au formulaire : son operateur de
//     peinture devient `n`, le chemin est construit et jamais peint.
//   ② LE TEXTE BLANC. Un formulaire n imprime pas du blanc sur du papier
//     blanc : ici le blanc est le titre pose sur le bandeau et les numeros
//     poses sur les pastilles. Sa chaine devient vide.
//   ③ L EXEMPLE, PAR SA PLACE. Les valeurs d exemple sont ecrites dans la
//     meme encre que les libelles : aucune couleur ne les distingue. On les
//     designe par leur position, calculee en suivant la matrice courante et
//     la matrice de texte, et les regles sont declarees plus bas.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, decodePDFRawStream, PDFRawStream, PDFArray, PDFName, rgb } from "pdf-lib";

const RACINE = "docs/AUTOPILOT/V10/VORLAGEN";
const ZIEL = path.join(RACINE, "leer");

// ------------------------------------------------------------
//  Les matrices, en convention PDF.
// ------------------------------------------------------------
const UNITE = [1, 0, 0, 1, 0, 0];
/** m1 appliquee d abord, puis m2. */
function mal(m1, m2) {
  return [
    m1[0] * m2[0] + m1[1] * m2[2],
    m1[0] * m2[1] + m1[1] * m2[3],
    m1[2] * m2[0] + m1[3] * m2[2],
    m1[2] * m2[1] + m1[3] * m2[3],
    m1[4] * m2[0] + m1[5] * m2[2] + m2[4],
    m1[4] * m2[1] + m1[5] * m2[3] + m2[5],
  ];
}
const ursprung = (m) => ({ x: Math.round(m[4] * 10) / 10, y: Math.round(m[5] * 10) / 10 });

/** Une couleur du formulaire : ses trois composantes sont egales. */
const neutre = (c) => !c || (Math.abs(c[0] - c[1]) < 0.02 && Math.abs(c[1] - c[2]) < 0.02);
const blanc = (c) => c && c[0] > 0.95 && c[1] > 0.95 && c[2] > 0.95;

// ------------------------------------------------------------
//  Les regles de l exemple, mesurees sur chaque page.
// ------------------------------------------------------------
const GABARITE = [
  {
    datei: "Vorlage_LNW_DB_Infrago.pdf",
    tableau: { xVon: 18, xBis: 830, yVon: 105, yBis: 302 },
    ziel: "Vorlage_LNW_DB_Infrago_LEER.pdf",
    // Les regles qui suivent restent ECRITES et ne sont plus JOUEES : elles
    // disent comment la reconstruction se faisait, au cas ou il faudrait un
    // jour repartir de la source. C est le vierge de le propriétaire qui fait foi.
    nichtNeuBauen: "le vierge pose vient du classeur de le propriétaire (01.10, « Vorlage LNW _Infrago-Josan_leer.xls »),"
      + " pas de cette reconstruction. Le reconstruire effacerait son fichier.",
    zonen: [
      { nom: "titre de l exemple", yVon: 552, yBis: 600 },
      { nom: "lignes d exemple", yVon: 110, yBis: 284, xVon: 40 },
      // les renvois noirs poses au-dessus du tableau : a cette hauteur, la
      // page ne porte QUE ces chiffres.
      { nom: "renvois au-dessus du tableau", yVon: 348, yBis: 356 },
    ],
    stellen: [
      { nom: "Auftraggeber", x: 88.8, y: 428.2, w: 67.9 },
      { nom: "Projekt-Nr.", x: 266.8, y: 428.2, w: 40.3 },
      { nom: "Einsatzort", x: 84.6, y: 390.2, w: 30.3 },
      { nom: "Monat", x: 371.9, y: 441.6, w: 12.1 },
      { nom: "Jahr", x: 405.9, y: 441.6, w: 24.3 },
      { nom: "Stand", x: 680.7, y: 534.6, w: 22.1 },
      { nom: "Firma SAKRA", x: 595, y: 399.2, w: 52 },
    ],
  },
  {
    // 01.10.2026, le propriétaire : « pour fwd ca doit etre exactement comme
    // LNW_Tagesnachweis_Protokoll_Personal_TEMPLATE_LEER.pdf ». Le FWD n a
    // donc pas a etre reconstruit : ce formulaire nu EST le sien, et le
    // depot le porte deja. On le copie, sans y toucher.
    nackt: "docs/UPDATES-13/vorlagen/LNW_Tagesnachweis_Protokoll_Personal_TEMPLATE_LEER.pdf",
    datei: "Vorlage_LNW_FWD.pdf",
    tableau: { xVon: 18, xBis: 830, yVon: 105, yBis: 302 },
    ziel: "Vorlage_LNW_FWD_LEER.pdf",
    zonen: [
      { nom: "titre de l exemple", yVon: 552, yBis: 600 },
      { nom: "lignes d exemple", yVon: 110, yBis: 288, xVon: 40 },
      { nom: "cases a chiffres", yVon: 428, yBis: 492, xVon: 190, xBis: 620 },
    ],
    stellen: [
      { nom: "Baumassnahme", x: 30.3, y: 452, w: 38.2 },
      { nom: "Ort", x: 30.3, y: 420.7, w: 28.8 },
      { nom: "Datum", x: 199, y: 397.7, w: 47.1 },
      { nom: "Auftragnehmer", x: 462.9, y: 397.7, w: 58.1 },
    ],
  },
  {
    // LE FSG EST LE MEME IMPRIME, et le nu ne porte aucun nom d entreprise :
    // « FSG GmbH » s ecrit au REMPLISSAGE, dans la case Auftragnehmer, comme
    // « Josan GmbH » pour le FWD. Le meme formulaire nu sert donc aux deux.
    // Si ce n est pas ce que veut le propriétaire, c est cette ligne qui change.
    nackt: "docs/UPDATES-13/vorlagen/LNW_Tagesnachweis_Protokoll_Personal_TEMPLATE_LEER.pdf",
    datei: "Vorlage_LNW_FSG.pdf",
    tableau: { xVon: 18, xBis: 830, yVon: 105, yBis: 302 },
    ziel: "Vorlage_LNW_FSG_LEER.pdf",
    zonen: [
      { nom: "titre de l exemple", yVon: 552, yBis: 600 },
      { nom: "lignes d exemple", yVon: 110, yBis: 288, xVon: 40 },
      { nom: "cases a chiffres", yVon: 428, yBis: 492, xVon: 190, xBis: 620 },
    ],
    stellen: [
      { nom: "Baumassnahme", x: 30.3, y: 452, w: 38.2 },
      { nom: "Ort", x: 30.3, y: 420.7, w: 28.8 },
      { nom: "Datum", x: 199, y: 397.7, w: 47.1 },
      { nom: "Auftragnehmer", x: 462.9, y: 397.7, w: 50.2 },
    ],
  },
];

const nah = (a, b, t) => Math.abs(a - b) < (t || 2.5);

/**
 *  UNE VALEUR N EST PAS UN POINT, ET C EST LA FAUTE QUE LE PROPRIÉTAIRE A VUE.
 *  Mes premieres regles designaient chaque valeur d en-tete par la position de
 *  son DEBUT. Or chaque glyphe est une operation separee, posee a sa propre
 *  place : seul le premier tombait sur le point designe. Il restait donc
 *  « B Infrago AG », « 746331 », « anau », « osan GmbH », « 026 ». Une valeur
 *  se designe par sa LARGEUR, mesuree sur la page, et pas par son origine.
 */
function grundFuer(g, p) {
  for (const z of g.zonen) {
    if (p.y < z.yVon || p.y > z.yBis) continue;
    if (z.xVon != null && p.x <= z.xVon) continue;
    if (z.xBis != null && p.x > z.xBis) continue;
    return z.nom;
  }
  for (const s of g.stellen) {
    if (!nah(s.y, p.y, 2)) continue;
    if (p.x < s.x - 1.5 || p.x > s.x + s.w + 1.5) continue;
    return "valeur d en-tete (" + s.nom + ")";
  }
  return "";
}

// ------------------------------------------------------------
//  Le decoupage du flux en jetons.
// ------------------------------------------------------------
function jetons(s) {
  const out = [];
  let i = 0;
  const n = s.length;
  const blanc0 = (c) => c === " " || c === "\n" || c === "\r" || c === "\t" || c === "\f" || c === "\0";
  while (i < n) {
    const c = s[i];
    if (blanc0(c)) { i++; continue; }
    if (c === "%") { while (i < n && s[i] !== "\n" && s[i] !== "\r") i++; continue; }
    const debut = i;
    if (c === "(") {
      let p = 1; i++;
      while (i < n && p > 0) {
        if (s[i] === "\\") i += 2;
        else { if (s[i] === "(") p++; else if (s[i] === ")") p--; i++; }
      }
      out.push({ art: "chaine", texte: s.slice(debut, i), debut, fin: i });
      continue;
    }
    if (c === "<" && s[i + 1] !== "<") {
      i++;
      while (i < n && s[i] !== ">") i++;
      i++;
      out.push({ art: "hex", texte: s.slice(debut, i), debut, fin: i });
      continue;
    }
    if (c === "<" || c === ">") { i += 2; out.push({ art: "dict", texte: s.slice(debut, i), debut, fin: i }); continue; }
    if (c === "[" || c === "]" || c === "{" || c === "}") { i++; out.push({ art: "signe", texte: c, debut, fin: i }); continue; }
    if (c === "/") {
      i++;
      while (i < n && !blanc0(s[i]) && !"()<>[]{}/%".includes(s[i])) i++;
      out.push({ art: "nom", texte: s.slice(debut, i), debut, fin: i });
      continue;
    }
    if ("+-.0123456789".includes(c)) {
      i++;
      while (i < n && "+-.0123456789eE".includes(s[i])) i++;
      out.push({ art: "nombre", texte: s.slice(debut, i), debut, fin: i, val: parseFloat(s.slice(debut, i)) || 0 });
      continue;
    }
    i++;
    while (i < n && !blanc0(s[i]) && !"()<>[]{}/%+-.0123456789".includes(s[i])) i++;
    out.push({ art: "op", texte: s.slice(debut, i), debut, fin: i });
  }
  return out;
}

// ------------------------------------------------------------
//  La coupe.
// ------------------------------------------------------------
const PEINTURES = new Set(["f", "F", "f*", "B", "B*", "b", "b*", "S", "s"]);

function schneiden(flux, g, ankerBlanc) {
  const js = jetons(flux);
  const remplacements = [];
  const motifs = {};
  const compte = (k) => { motifs[k] = (motifs[k] || 0) + 1; };
  const blancsVus = [];
  // ④ LES RONDS DES RENVOIS. Ils ne sont ni en couleur ni blancs : ils sont
  //    gris ou cernes de noir, donc la regle ① ne les voit pas. On les
  //    reconnait a ce qu ils PORTAIENT : chaque rond entourait un numero
  //    blanc, deja retire au premier passage. Un trace petit, centre sur la
  //    place d un de ces numeros, est ce rond.
  //    CE QU IL NE FAUT SURTOUT PAS PRENDRE AVEC EUX : les petits carres a
  //    chiffres du FWD et du FSG (AAR, SAP, objet). Ils sont petits eux aussi
  //    et ils ont porte un chiffre de l exemple, mais ce chiffre etait NOIR.
  //    L ancre est donc le blanc, et le blanc seul.
  const pres = (p) => ankerBlanc && ankerBlanc.some((a) => Math.abs(a.x - p.x) < 16 && Math.abs(a.y - p.y) < 16);

  let ctm = UNITE.slice();
  const pile = [];
  let fill = [0, 0, 0];
  let stroke = [0, 0, 0];
  let tm = UNITE.slice();
  let tlm = UNITE.slice();
  let tl = 0;
  const pin = [];                      // les operandes qui precedent l operateur
  let chemin = [];                     // les points du trace en cours, en place sur la feuille
  let courbe = false;                  // ce trace porte-t-il une courbe ?
  let segments = [];                   // ses segments DROITS, pour pouvoir les rendre
  const lignesPerdues = [];            // ce qu une coupe emporte et qu il faut redessiner
  const couleursCoupees = [];          // de quoi juger ce que la regle des couleurs retire
  const segmentsGardes = [];           // les traits qui RESTENT : la grille telle qu elle est
  const point = (x, y) => { const m = mal([1, 0, 0, 1, x, y], ctm); chemin.push({ x: m[4], y: m[5] }); };

  for (let k = 0; k < js.length; k++) {
    const j = js[k];
    if (j.art !== "op") { pin.push(j); continue; }
    const o = j.texte;
    const nb = (p) => { const t = pin[pin.length - p]; return t && t.art === "nombre" ? t.val : 0; };

    if (o === "q") { pile.push({ ctm: ctm.slice(), fill: fill.slice(), stroke: stroke.slice() }); }
    else if (o === "Q") { const e = pile.pop(); if (e) { ctm = e.ctm; fill = e.fill; stroke = e.stroke; } }
    else if (o === "cm") { ctm = mal([nb(6), nb(5), nb(4), nb(3), nb(2), nb(1)], ctm); }
    else if (o === "rg") fill = [nb(3), nb(2), nb(1)];
    else if (o === "RG") stroke = [nb(3), nb(2), nb(1)];
    else if (o === "g") fill = [nb(1), nb(1), nb(1)];
    else if (o === "G") stroke = [nb(1), nb(1), nb(1)];
    else if (o === "k") fill = [1 - Math.min(1, nb(4) + nb(1)), 1 - Math.min(1, nb(3) + nb(1)), 1 - Math.min(1, nb(2) + nb(1))];
    else if (o === "K") stroke = [1 - Math.min(1, nb(4) + nb(1)), 1 - Math.min(1, nb(3) + nb(1)), 1 - Math.min(1, nb(2) + nb(1))];
    else if (o === "BT") { tm = UNITE.slice(); tlm = UNITE.slice(); }
    else if (o === "Tm") { tm = [nb(6), nb(5), nb(4), nb(3), nb(2), nb(1)]; tlm = tm.slice(); }
    else if (o === "Td") { tlm = mal([1, 0, 0, 1, nb(2), nb(1)], tlm); tm = tlm.slice(); }
    else if (o === "TD") { tl = -nb(1); tlm = mal([1, 0, 0, 1, nb(2), nb(1)], tlm); tm = tlm.slice(); }
    else if (o === "TL") { tl = nb(1); }
    else if (o === "T*") { tlm = mal([1, 0, 0, 1, 0, -tl], tlm); tm = tlm.slice(); }
    else if (o === "Tj" || o === "'" || o === '"') {
      const p = ursprung(mal(tm, ctm));
      let grund = "";
      if (blanc(fill)) grund = "texte blanc";
      else grund = grundFuer(g, p);
      if (grund) {
        if (grund === "texte blanc") blancsVus.push(p);
        // la chaine qui precede devient vide
        for (let q = pin.length - 1; q >= 0; q--) {
          const t = pin[q];
          if (t.art === "hex") { remplacements.push({ debut: t.debut, fin: t.fin, par: "<>" }); compte(grund); break; }
          if (t.art === "chaine") { remplacements.push({ debut: t.debut, fin: t.fin, par: "()" }); compte(grund); break; }
          if (t.art === "op") break;
        }
      }
    } else if (o === "TJ") {
      const p = ursprung(mal(tm, ctm));
      let grund = blanc(fill) ? "texte blanc" : grundFuer(g, p);
      if (grund) {
        let ouvre = -1;
        for (let q = pin.length - 1; q >= 0; q--) if (pin[q].art === "signe" && pin[q].texte === "[") { ouvre = q; break; }
        if (ouvre >= 0) {
          remplacements.push({ debut: pin[ouvre].debut, fin: pin[pin.length - 1].fin, par: "[]" });
          compte(grund);
        }
      }
    } else if (o === "m") { point(nb(2), nb(1)); }
    else if (o === "l") {
      const avant = chemin[chemin.length - 1];
      point(nb(2), nb(1));
      const apres = chemin[chemin.length - 1];
      if (avant && apres) segments.push({ a: avant, b: apres });
    }
    else if (o === "c") { courbe = true; point(nb(6), nb(5)); point(nb(4), nb(3)); point(nb(2), nb(1)); }
    else if (o === "v" || o === "y") { courbe = true; point(nb(4), nb(3)); point(nb(2), nb(1)); }
    else if (o === "re") {
      const x = nb(4); const y = nb(3); const w = nb(2); const h = nb(1);
      const n0 = chemin.length;
      point(x, y); point(x + w, y); point(x + w, y + h); point(x, y + h);
      const c0 = chemin[n0]; const c1 = chemin[n0 + 1]; const c2 = chemin[n0 + 2]; const c3 = chemin[n0 + 3];
      segments.push({ a: c0, b: c1 }, { a: c1, b: c2 }, { a: c2, b: c3 }, { a: c3, b: c0 });
    }
    else if (PEINTURES.has(o) || o === "n") {
      const parTrait = o === "S" || o === "s";
      const c = parTrait ? stroke : fill;
      const autre = parTrait ? fill : stroke;
      let grund = "";
      if (o !== "n" && (!neutre(c) || (!neutre(autre) && (o === "B" || o === "B*" || o === "b" || o === "b*")))) {
        grund = "trace en couleur";
        if (chemin.length) {
          const xs = chemin.map((p) => p.x); const ys = chemin.map((p) => p.y);
          couleursCoupees.push({
            l: Math.round(Math.max(...xs) - Math.min(...xs)),
            h: Math.round(Math.max(...ys) - Math.min(...ys)),
            x: Math.round(Math.min(...xs)), y: Math.round(Math.min(...ys)),
            c: c.map((v) => Math.round(v * 255)).join(","), courbe,
          });
        }
      } else if (o !== "n" && chemin.length) {
        // UN ROND EST COURBE ET A PEU PRES CARRE, et c est la correction que
        // le propriétaire a demandee : ma premiere regle prenait TOUT petit trace pose
        // pres d un numero, segments de grille compris, et elle a efface des
        // lignes du formulaire. Un trait, lui, n a aucune courbe et sa boite
        // est plate : une de ses deux dimensions est presque nulle.
        const xs = chemin.map((p) => p.x); const ys = chemin.map((p) => p.y);
        const l = Math.max(...xs) - Math.min(...xs);
        const ht = Math.max(...ys) - Math.min(...ys);
        const centre = { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 };
        const carre = l > 2 && ht > 2 && l / ht > 0.55 && l / ht < 1.8;
        if (courbe && carre && l < 34 && ht < 34 && pres(centre)) grund = "rond d un renvoi";
      }
      if (!grund && o !== "n") {
        // le trace reste : ses segments droits decrivent la grille reelle.
        for (const sg of segments) segmentsGardes.push(sg);
      }
      if (grund) {
        remplacements.push({ debut: j.debut, fin: j.fin, par: "n" });
        compte(grund);
        // CE QUE LA COUPE EMPORTE AVEC ELLE. Un meme trace porte souvent la
        // pastille ET le trait qui la relie a sa case : couper sa peinture
        // enleve les deux. Les segments DROITS de ce trace sont donc releves
        // ici, et redessines apres coup. Seul le rond devait partir.
        if (grund === "rond d un renvoi") {
          for (const s of segments) {
            const dx = Math.abs(s.a.x - s.b.x); const dy = Math.abs(s.a.y - s.b.y);
            if (dx + dy < 3) continue;                 // un point n est pas un trait
            if (dx > 1.5 && dy > 1.5) continue;        // ni horizontal ni vertical : c est le rond
            lignesPerdues.push(s);
          }
        }
      }
      chemin = [];
      segments = [];
      courbe = false;
    }
    pin.length = 0;
  }

  remplacements.sort((a, b) => a.debut - b.debut);
  let out = "";
  let pos = 0;
  for (const r of remplacements) {
    if (r.debut < pos) continue;
    out += flux.slice(pos, r.debut) + r.par;
    pos = r.fin;
  }
  out += flux.slice(pos);
  return { out, motifs, nbJetons: js.length, blancsVus, lignesPerdues, couleursCoupees, segmentsGardes };
}


/**
 *  LES VERTICALES QUI MANQUENT DANS LE TABLEAU, RECONSTRUITES.
 *
 *  01.10.2026, le propriétaire : « recontruit maintenant les lignes manquante..les
 *  ligne horizontale et verticalles qui ont ete effacer », puis « je t ai
 *  demander de les redessiner ».
 *
 *  CE QUE LA MESURE A MONTRE, et il faut le dire parce que cela change le
 *  travail : ces verticales NE SONT PAS des traits que j ai effaces. Elles
 *  manquent DEJA dans le gabarit d origine, sur les rangees laissees libres
 *  entre deux jours (4, 7 et 10 de l exemple). Le gabarit est une
 *  reconstruction du formulaire, et son auteur n a pas trace la grille de ces
 *  rangees-la. Le resultat est le meme : il faut les dessiner.
 *
 *  COMMENT ELLES SE DEDUISENT, SANS RIEN INVENTER. Les rangees completes
 *  portent les colonnes : leurs verticales donnent les abscisses. Les traits
 *  horizontaux longs donnent les hauteurs des rangees. Pour chaque bande
 *  entre deux horizontales, chaque colonne connue qui n est pas couverte par
 *  une verticale est tracee. Aucune abscisse n est choisie : toutes viennent
 *  du tableau lui-meme.
 */
function fehlendeSenkrechte(segments, zone) {
  const dans = (p) => p.x >= zone.xVon && p.x <= zone.xBis && p.y >= zone.yVon && p.y <= zone.yBis;
  const waag = [];
  const senk = [];
  for (const s of segments) {
    if (!dans(s.a) || !dans(s.b)) continue;
    const dx = Math.abs(s.a.x - s.b.x);
    const dy = Math.abs(s.a.y - s.b.y);
    if (dy < 0.8 && dx > 30) waag.push({ y: Math.round(s.a.y * 2) / 2, x1: Math.min(s.a.x, s.b.x), x2: Math.max(s.a.x, s.b.x) });
    else if (dx < 0.8 && dy > 2) senk.push({ x: Math.round(s.a.x * 2) / 2, y1: Math.min(s.a.y, s.b.y), y2: Math.max(s.a.y, s.b.y) });
  }
  if (!waag.length || !senk.length) return [];

  // les hauteurs de rangee : les horizontales qui traversent le tableau
  const largeurMax = Math.max(...waag.map((w) => w.x2 - w.x1));
  const bords = [...new Set(waag.filter((w) => w.x2 - w.x1 > largeurMax * 0.55).map((w) => w.y))].sort((a, b) => a - b);

  // les colonnes : une abscisse qui porte des verticales dans PLUSIEURS rangees
  const parX = new Map();
  for (const v of senk) parX.set(v.x, (parX.get(v.x) || 0) + 1);
  const colonnes = [...parX.entries()].filter(([, n]) => n >= 3).map(([x]) => x).sort((a, b) => a - b);

  const manquantes = [];
  for (let i = 0; i + 1 < bords.length; i++) {
    const yA = bords[i];
    const yB = bords[i + 1];
    if (yB - yA < 4) continue;
    for (const x of colonnes) {
      const couvre = senk.some((v) => Math.abs(v.x - x) < 0.8 && v.y1 <= yA + 1.5 && v.y2 >= yB - 1.5);
      if (!couvre) manquantes.push({ x, y1: yA, y2: yB });
    }
  }
  return { manquantes, colonnes: colonnes.length, rangees: bords.length - 1 };
}

// ------------------------------------------------------------
for (const g of GABARITE) {
  // 02.10.2026 — UN GABARIT QUE LE PROPRIÉTAIRE A FOURNI NE SE RECONSTRUIT PLUS.
  // Mesure du jour : le vierge pose dans le depot pour l InfraGO ne vient pas
  // d ici. Il vient du classeur « Vorlage LNW _Infrago-Josan_leer.xls » que
  // le propriétaire a donne le 01.10, converti en PDF, et il REMPLACE la
  // reconstruction que ce script faisait (mon propre commit 15391798 le dit :
  // « il vaut mieux qu elle : douze lignes, la rangee SUMME, les legendes,
  // rien d invente »). La preuve que ce n est plus le meme document : la
  // source porte « Datum, Unterschrift: » a 595/420,7 et le vierge pose le
  // porte a 542,4/472,4, avec une date residuelle que la source n a pas.
  // Lance sans ce garde, le script ecrasait en silence le fichier de le propriétaire
  // par la reconstruction qu il a ecartee. Il ne l ecrase plus, et il DIT
  // pourquoi.
  if (g.nichtNeuBauen) {
    console.log(String.fromCharCode(10) + "=== " + g.ziel + " ===  NON reconstruit");
    console.log("    " + g.nichtNeuBauen);
    continue;
  }
  // Un gabarit qui a deja son formulaire NU se copie, il ne se reconstruit pas.
  if (g.nackt) {
    fs.mkdirSync(ZIEL, { recursive: true });
    const sortie = path.join(ZIEL, g.ziel);
    fs.copyFileSync(g.nackt, sortie);
    console.log(String.fromCharCode(10) + "=== " + g.ziel + " ===  copie du formulaire nu du depot");
    console.log("    source : " + g.nackt);
    console.log("    pose : " + sortie);
    continue;
  }
  const quelle = path.join(RACINE, g.datei);
  const pdf = await PDFDocument.load(fs.readFileSync(quelle));
  while (pdf.getPageCount() > 1) pdf.removePage(pdf.getPageCount() - 1);
  const page = pdf.getPage(0);

  const c = page.node.Contents();
  const refs = c instanceof PDFArray ? c.asArray() : [c];
  let flux = "";
  for (const r of refs) {
    const s = pdf.context.lookup(r);
    if (!(s instanceof PDFRawStream)) continue;
    flux += Buffer.from(decodePDFRawStream(s).decode()).toString("latin1");
  }

  // DEUX PASSAGES, et le premier ne pose rien : il releve seulement OU se
  // trouvaient les numeros blancs des renvois. Le second s en sert pour
  // retirer les ronds qui les portaient. Sans ce releve, un rond gris est
  // indiscernable d un cadre du formulaire.
  const premier = schneiden(flux, g, null);
  const { out, motifs, nbJetons, lignesPerdues: lignes, couleursCoupees: couleurs, segmentsGardes: grille } = schneiden(flux, g, premier.blancsVus);
  console.log("\n=== " + g.ziel + " ===  " + nbJetons + " jetons · " + flux.length + " → " + out.length
    + " octets · " + premier.blancsVus.length + " numeros blancs releves");
  for (const [k, v] of Object.entries(motifs).sort((a, b) => b[1] - a[1])) console.log("    " + k + " : " + v);

  // LE FLUX ENTIER EST ENFERME DANS q ... Q, et ce n est pas un detail : la
  // page pose un `cm` global des sa premiere ligne, hors de toute pile. Sans
  // cette enveloppe, tout ce qu on ajoute APRES hériterait de cette matrice,
  // et les traits redessines atterriraient ailleurs, a l envers et au quart
  // de leur taille.
  const neuf = pdf.context.flateStream(Buffer.from(["q", out, "Q", ""].join(String.fromCharCode(10)), "latin1"));
  page.node.set(PDFName.of("Contents"), pdf.context.register(neuf));

  // LES TRAITS QUE LA COUPE A EMPORTES, redessines a leur place, en noir.
  const vus = new Set();
  let rendus = 0;
  for (const s of lignes) {
    const cle = [s.a.x, s.a.y, s.b.x, s.b.y].map((v) => Math.round(v * 2) / 2).join("|");
    if (vus.has(cle)) continue;
    vus.add(cle);
    page.drawLine({
      start: { x: s.a.x, y: s.a.y },
      end: { x: s.b.x, y: s.b.y },
      thickness: 0.6,
      color: rgb(0.07, 0.07, 0.07),
    });
    rendus++;
  }
  console.log("    traits redessines : " + rendus);
  // les verticales manquantes du tableau, deduites de la grille qui reste
  const r = fehlendeSenkrechte(grille, g.tableau);
  let senkrecht = 0;
  for (const m of (r.manquantes || [])) {
    page.drawLine({ start: { x: m.x, y: m.y1 }, end: { x: m.x, y: m.y2 }, thickness: 0.6, color: rgb(0.07, 0.07, 0.07) });
    senkrecht++;
  }
  console.log("    grille lue : " + (r.colonnes || 0) + " colonnes, " + (r.rangees || 0) + " rangees · verticales redessinees : " + senkrecht);
  const gros = couleurs.filter((x) => x.l > 60 || x.h > 60);
  console.log("    traces en couleur retires : " + couleurs.length + ", dont " + gros.length + " longs (plus de 60 px)");
  for (const x of gros.slice(0, 8)) console.log("      " + x.l + "x" + x.h + " en " + x.x + "," + x.y + " couleur " + x.c + (x.courbe ? " (courbe)" : " (droit)"));
  fs.mkdirSync(ZIEL, { recursive: true });
  const sortie = path.join(ZIEL, g.ziel);
  fs.writeFileSync(sortie, await pdf.save());
  console.log("    pose : " + sortie);
}
