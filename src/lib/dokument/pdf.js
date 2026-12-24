// ============================================================
//  F4 · 29.09.2026 — LE MOTEUR PDF DES DOCUMENTS SORTANTS.
//  (Concept du 28.09, clause 219, F4 et charte 4B point 9.)
//  Wortlaut 218 : les PDF sont de nouveau permis — les documents qui sortent
//  de la maison se produisent « en PDF fidèles au gabarit, paginés, en-tête et
//  zone de signature répétés, avec un aperçu à l'écran avant la sortie » ; et
//  l'application ne fabrique jamais une signature ni une case OK.
//
//  POURQUOI UN SECOND MOTEUR À CÔTÉ DE `lib/export/pdf.js`. Celui-là rend le
//  gabarit PREMIUM de la maison — bandeau navy, cartes KPI, tableaux zébrés —
//  pour ce que la maison s'envoie à elle-même. Un document qui SORT doit au
//  contraire être « fidèle aux libellés du gabarit » (F4) : la Checkliste D3,
//  la Kontrolle D5, le LNW D7 ont leurs titres, leurs numéros de ligne et leurs
//  cases, et l'update 3 le dit mot pour mot — « le PDF TEMPLATE_LEER fait foi ».
//  Le gabarit est donc une DONNÉE passée en paramètre, pas du code.
//
//  CE QUE LES DEUX MOTEURS PARTAGENT : `export/brand.js`. Les couleurs, le
//  logo, le nom de la maison et les formats de nombre viennent de là et de là
//  seulement (charte 4B point 1 : « les couleurs viennent du thème et de lui
//  seul »). Aucune couleur en dur n'est écrite ici.
//
//  ============================================================
//  LA RÈGLE QUI A COÛTÉ LE n°452 : ON MESURE AVANT D'ÉCRIRE.
//
//  Le 24.09, l'en-tête du Stundenzettel entrait dans la case « Monat: » : un
//  texte posé à une place fixe, sans mesure. Ici la composition se fait en
//  DEUX temps, et le premier ne dessine rien :
//
//    ① `messeDokumentPdf(gabarit, dok)` construit un PLAN — chaque bloc, sa
//       page, son y, ses lignes réellement découpées par la police du document,
//       et la liste des DÉBORDEMENTS (`ueberlaeufe`) : un mot insécable plus
//       large que sa colonne, une case d'en-tête trop courte pour son libellé.
//       Elle ne trace pas un pixel ; elle peut donc être jouée dans un banc.
//    ② `baueDokumentPdf` reçoit ce plan et le trace. Elle n'invente aucune
//       position : ce qui a été mesuré est ce qui est écrit.
//
//  ============================================================
//  LES TROIS INTERDITS DE F4, TENUS PAR CE FICHIER.
//
//  · UN INCONNU S'IMPRIME « zu ergänzen » (`ZU_ERGAENZEN_TEXT`), jamais un
//    exemple, jamais un zéro, jamais une date déduite. C'est `feldText` de
//    `objekt.js` qui décide — ce moteur ne lit jamais `dok.felder` lui-même.
//  · LES ZONES DE SIGNATURE SORTENT VIDES tant que personne ne les a signées.
//    Le moteur trace le trait et le libellé, et RIEN au-dessus : aucun nom,
//    aucune date, aucune croix. Le banc le relit par pdfjs-dist.
//    30.09.2026 · Wortlaut 260 — une zone SIGNÉE DANS L'APP porte, au-dessus
//    du trait, le trait de SA personne, son nom et l'heure de son geste (et,
//    pour le client, « auf dem Gerät des Sakra … »). Rien d'autre : une zone
//    ouverte reste vide, et la feuille à moitié signée se complète à la main.
//  · AUCUNE CASE « OK » N'EST COCHÉE. Une case se dessine vide ; seul un
//    contrôle humain la remplit, et il le fait hors de l'application.
// ============================================================
import { FARBEN, FIRMA, rgb, exJetzt } from "../export/brandText.js";
import { ZU_ERGAENZEN_TEXT, feldText, offeneErgaenzungen, normDokument } from "./objekt.js";
// 08.10.2026 · Wortlaut 451 : la Checkliste et la Baustellenkontrolle sortent sur
// l'original seul, sans feuille annexe, et jamais sur la feuille de la maison.
import { nurOriginalGabarit, KEIN_ORIGINAL_TEXT } from "./nurOriginal.js"; import { winAnsiSchuetzen } from "../export/winansi.js"; import { dateiAusgeben, mobilGeraet } from "../dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune

// Toutes les mesures en points (unité jsPDF « pt »), A4 = 595 × 842.
export const RAND = 38;
export const KOPF_H = 54;          // bandeau répété en tête de CHAQUE page
export const FUSS_H = 34;          // pied réservé sur chaque page
export const ZEILE = 11;           // interligne du corps
export const FS = { titel: 13, abschnitt: 9.5, feld: 8, wert: 8.5, klein: 7 };

const txt = (v) => String(v == null ? "" : v);

// ------------------------------------------------------------
//  OUTILS DE MESURE. Ils prennent le `doc` jsPDF parce que la largeur d'un
//  texte dépend de la POLICE réellement embarquée : mesurer avec une règle
//  approchée, c'est ne pas mesurer.
// ------------------------------------------------------------
function breite(doc, text, taille, fett = false) {
  doc.setFont("helvetica", fett ? "bold" : "normal");
  doc.setFontSize(taille);
  return doc.getTextWidth(txt(text));
}

function umbruch(doc, text, maxBreite, taille, fett = false) {
  doc.setFont("helvetica", fett ? "bold" : "normal");
  doc.setFontSize(taille);
  const zeilen = doc.splitTextToSize(txt(text), Math.max(1, maxBreite));
  return zeilen.length ? zeilen : [""];
}

/** Le plus long mot INSÉCABLE d'un texte. C'est lui qui déborde : un texte
 *  ordinaire se replie, un « Baustellenkontrollprotokoll-2026-0001 » non. */
function laengstesWort(doc, text, taille, fett = false) {
  const mots = txt(text).split(/\s+/).filter(Boolean);
  let max = 0;
  for (const m of mots) max = Math.max(max, breite(doc, m, taille, fett));
  return max;
}

// ------------------------------------------------------------
//  LE GABARIT. Une donnée, pas du code. Forme minimale attendue :
//
//    { id, version, titel, untertitel?,
//      kopf:   [{ feld, label }],                       // la grille d'en-tête
//      abschnitte: [
//        { art: "felder",  titel, felder: [{ feld, label, schichtZeigen? }] },
//        { art: "tabelle", titel, tabelle: "<clé de dok.tabellen>",
//          spalten: [{ feld, label, ausrichtung?, gewicht? }] },
//        { art: "hinweis", text },
//        { art: "kaesten", titel, zeilen: [{ nr, label }] },   // cases à cocher, VIDES
//      ],
//      unterschriften: [{ label, art?, id?, recht?, blockschrift?, kennung? }] }
//        · art : « zone » (signature), « kennung » (champ d'identification),
//          « papier » (obligation manuscrite) — le contrat de complétude du
//          concept LN digital §4, lu par `unterschrift.js` ;
//        · id + recht : signable dans l'app (Wortlaut 260) ;
//        · blockschrift: { vonZone, firma } : une zone de PAPIER qui porte, en
//          lettres, la firme et le nom de la signature d'une AUTRE zone —
//          écrite seulement quand cette zone-là est signée (Wortlaut 263 ⑤) ;
//        · kennung: { vonZone, aus: "kunde", felder } : la même chose, mais les
//          lettres viennent des données que LE CLIENT a déclarées en signant
//          (§4 : aucune organisation déduite). Sans donnée déclarée, la case
//          sort vide et reste une obligation manuscrite.
//
//  `normGabarit` ne remplit rien non plus : un gabarit sans `abschnitte` rend
//  `null` là où un `|| []` aurait fait croire à un document vide mais valide.
// ------------------------------------------------------------
export function normGabarit(g) {
  if (!g || typeof g !== "object") return null;
  const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : null);
  return {
    id: txt(g.id), version: txt(g.version), titel: txt(g.titel),
    untertitel: txt(g.untertitel) || null,
    quelle: txt(g.quelle) || null,
    // 29.09.2026 — UPDATE 5 : L'ORIENTATION APPARTIENT AU GABARIT, pas à
    // l'appelant. Les deux imprimés relevés le 28.09 sont des A4 PAYSAGE
    // (842×595 pt, `docs/UPDATES-13/D6-D11-lnw-matrices.md` §0), et le FWD
    // porte quinze colonnes : en portrait, chacune vaut 34 pt et la mesure ne
    // rend que des débordements. Laisser l'orientation à l'option aurait voulu
    // dire que `ablage.js#exportieren` — qui appelle `messeDokumentPdf(g, d)`
    // sans option — tire toujours en portrait, et que l'aperçu de l'écran et
    // la feuille exportée divergent. L'option passée explicitement garde la
    // main ; sans elle, le gabarit décide.
    querformat: g.querformat == null ? null : !!g.querformat,
    kopf: liste(g.kopf),
    abschnitte: liste(g.abschnitte),
    unterschriften: liste(g.unterschriften),
  };
}

/**
 *  01.10.2026 · concept LN digital §4 — LA BLOCKSCHRIFT D'UNE SIGNATURE DU
 *  CLIENT, composée de ses SEULES données déclarées.
 *
 *  `felder` dit ce que le modèle demande, dans son ordre : « organisation »
 *  puis « name » sur l'InfraGO, « name » seul sur le FWD et le FSG. La première
 *  ligne (en gras, à la place de la firme) est la première donnée demandée qui
 *  existe ; la seconde est le reste. Rien n'est inventé, rien n'est retouché :
 *  « la maison ne réécrit pas un nom », et elle n'en déduit pas davantage une
 *  organisation.
 *
 *  Rend `null` quand le client n'a rien déclaré de ce que le modèle demande —
 *  la case reste alors vide sur la feuille, et le dossier la compte comme une
 *  obligation manuscrite ouverte. Ce n'est pas un oubli : c'est la vérité.
 */
export function kundenBlockschrift(unterschrift, felder) {
  const a = unterschrift && unterschrift.angaben && typeof unterschrift.angaben === "object"
    ? unterschrift.angaben : null;
  const werte = (Array.isArray(felder) ? felder : []).map((f) => {
    const k = txt(f);
    if (k === "name") return txt(unterschrift && unterschrift.name);
    return txt(a && a[k]);
  }).filter(Boolean);
  if (!werte.length) return null;
  return { firma: werte[0], name: werte.slice(1).join(" · ") };
}

/** La ligne qui dit qui a signé une zone, et quand — l'heure de BERLIN, celle
 *  du chantier, jamais celle d'un serveur (Wortlaut 260). */
export function unterschriftZeile(s) {
  const d = new Date(txt(s && s.zeit));
  const wann = isNaN(d) ? "" : d.toLocaleString("de-DE", {
    timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
  return [txt(s && s.name), wann].filter(Boolean).join(" · ");
}

// ------------------------------------------------------------
//  ① LA MESURE. Aucun trait n'est tracé ici.
// ------------------------------------------------------------
/**
 *  Rend `{ seiten, bloecke, ueberlaeufe, kopfZellen, unterschriften }`.
 *  · `bloecke[i].seite` / `.y` : où chaque bloc tombera, après pagination.
 *  · `ueberlaeufe` : tout texte dont le plus long mot ne tient pas dans sa
 *    place. Une liste VIDE est la preuve que rien ne débordera — c'est ce que
 *    le banc lit avant de laisser sortir un document.
 */
/**  BUGS-947/S054-7 — LA HAUTEUR DU PREMIER ELEMENT D'UNE SECTION.
 *  Reserver « le titre plus une ligne » ne suffit pas : un premier champ qui
 *  se coupe en trois lignes part a la page suivante et laisse son titre seul
 *  en bas de la precedente. Ces deux fonctions mesurent ce premier element
 *  exactement comme la boucle le fera, pour que la reservation soit juste.
 *  Sans element, on garde le minimum d'avant (une ligne). */
function hoeheErstesFeld(doc, D, felder, labelSpalte, wertMax) {
  const f = (Array.isArray(felder) ? felder : []).filter(Boolean)[0];
  if (!f) return ZEILE + 6;
  const wert = feldText(D, f.feld);
  const label = txt(f.label || f.feld);
  const zeilen = umbruch(doc, wert, wertMax, FS.wert);
  const labelZeilen = umbruch(doc, label, labelSpalte, FS.feld, true);
  return Math.max(zeilen.length, labelZeilen.length) * ZEILE + 4;
}

function hoeheErsteKastenZeile(doc, zeilen, labelMax) {
  const z = (Array.isArray(zeilen) ? zeilen : []).filter(Boolean)[0];
  if (!z) return ZEILE + 6;
  return Math.max(umbruch(doc, txt(z.label), labelMax, FS.wert).length, 1) * ZEILE + 6;
}

/**  l-revue-b (11.11.2026) — LA MESURE D'UNE LIGNE DE TABLE, EN UN SEUL
 *  ENDROIT. Elle vivait dans la boucle, et la réservation de place qui
 *  précède la table n'y avait donc pas accès : elle réservait une constante.
 *  La recopier aurait mis deux exemplaires de la règle des cellules (la case
 *  à cocher, la cellule « frei », la ligne vide, la graisse de `hervorheben`,
 *  l'atténuation d'`entfaellt`) dans le même fichier — « deux copies d'une
 *  règle finissent par différer ». Elle est donc UNE fonction, appelée deux
 *  fois : une fois pour réserver, une fois pour poser.
 *
 *  Les débordements sont RENDUS, jamais poussés : la passe de réservation les
 *  jette, la passe qui pose les garde. Sinon la même cellule serait signalée
 *  deux fois.
 *
 *  @returns {{zellen: object[], hoehe: number, ueberlaeufe: object[]}}
 */
function tabellenZeileMessen(doc, spalten, breiten, r) {
  const ueber = [];
    const ganzLeer = !!(r && typeof r === "object" && r.leer);
    const freiFelder = r && typeof r === "object" && Array.isArray(r.frei) ? r.frei.map(txt) : null;
    const zellen = spalten.map((c, i) => {
      // 29.09.2026 · UPDATE 3 — LA COLONNE « OK » EST UNE COLONNE DE CASES.
      // La Checkliste D3 porte 29 lignes de contrôle et une case par ligne.
      // Sans cette porte, la cellule vide se lisait comme une valeur
      // manquante et le moteur imprimait « zu ergänzen » 29 fois — un
      // manque annoncé là où le gabarit demande un carré vide que SEUL un
      // humain remplit, à la main, hors de l'application. La case ne porte
      // donc aucun texte, ne déborde jamais, et rien ne la coche.
      if (txt(c.art) === "kasten") {
        return { text: "", zeilen: [""], ausrichtung: "left", unbekannt: false, kasten: true };
      }
      const v = r && typeof r === "object" ? r[txt(c.feld)] : null;
      // La troisième case, expliquée juste au-dessus : blanche, sans trait,
      // et surtout sans « zu ergänzen ». Une LIGNE vide garde tout de même
      // ce qu'elle porte vraiment — le formulaire InfraGO numérote ses dix
      // rangs, et la ligne de séparation garde son numéro.
      if (txt(c.art) === "frei"
        || (freiFelder && freiFelder.includes(txt(c.feld)))
        || (ganzLeer && (v == null || v === ""))) {
        return { text: "", zeilen: [""], ausrichtung: txt(c.ausrichtung) || "left", unbekannt: false };
      }
      const s = v == null || v === "" ? ZU_ERGAENZEN_TEXT : String(v);
      const max = breiten[i] - 8;
      // 29.09.2026 · Wortlaut 246 — CE QUE LE PLAN APPORTE SE MET EN AVANT.
      // Une colonne (`hervorheben: true`) ou une cellule nommée par sa ligne
      // (`hervorheben: ["angabe"]`) s'imprime en gras — mais jamais un
      // « zu ergänzen » : un manque mis en gras se lirait comme un fait. Une
      // ligne qui tombe (`entfaellt`) s'imprime atténuée, et jamais en gras.
      // La mesure prend la graisse réelle : un mot gras est plus large, et
      // un débordement mesuré en maigre serait un débordement caché.
      const gedaempft = !!(r && r.entfaellt === true);
      const fett = !gedaempft && s !== ZU_ERGAENZEN_TEXT && (c.hervorheben === true
        || (!!r && Array.isArray(r.hervorheben) && r.hervorheben.includes(txt(c.feld))));
      const wortW = laengstesWort(doc, s, FS.wert, fett);
      if (wortW > max) ueber.push({ ort: "tabelle", feld: txt(c.feld), label: txt(c.label), text: s, breite: wortW, maxBreite: max });
      return { text: s, zeilen: umbruch(doc, s, max, FS.wert, fett), ausrichtung: txt(c.ausrichtung) || "left", unbekannt: s === ZU_ERGAENZEN_TEXT, fett, gedaempft };
    });

  const hoehe = Math.max(...zellen.map((z) => z.zeilen.length), 1) * ZEILE + 5;
  return { zellen, hoehe, ueberlaeufe: ueber };
}

export async function messeDokumentPdf(gabarit, dokument, opt = {}) {
  const G = normGabarit(gabarit);
  const D = normDokument(dokument);
  if (!G || !G.titel) throw new Error("Kein gültiges Gabarit");
  if (!D) throw new Error("Kein gültiges Dokument");
  // L'option explicite d'abord, le gabarit ensuite, portrait en dernier.
  const querformat = opt.querformat == null ? !!G.querformat : !!opt.querformat;

  const { jsPDF } = await import("jspdf");
  const doc = winAnsiSchuetzen(new jsPDF({ orientation: querformat ? "landscape" : "portrait", unit: "pt", format: "a4" })); // R34 : WinAnsi
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const inhaltW = W - 2 * RAND;
  const obenY = KOPF_H + 16;
  const untenY = H - FUSS_H;

  const ueberlaeufe = [];
  const bloecke = [];
  let seite = 1;
  let y = obenY;

  const neueSeite = () => { seite += 1; y = obenY; };
  /**  BUGS-947/S054-8 — UN BLOC PLUS HAUT QU'UNE PAGE SE SIGNALE.
   *  `platz` ouvrait une page neuve et le bloc était posé quand même : au-delà
   *  de la hauteur utile d'une page, il courait sous le pied et sortait de la
   *  feuille, sans qu'une seule ligne n'entre dans `ueberlaeufe` — seul le mot
   *  le plus LARGE était mesuré, jamais la hauteur. La mesure doit dire ce
   *  qu'elle ne peut pas tenir, sinon elle rend un faux vert. Rend `true`
   *  quand le bloc tient. */
  const platz = (h, extra = null) => {
    if (y + h > untenY) neueSeite();
    if (y + h > untenY) {
      ueberlaeufe.push({ ort: "seite", ...(extra && typeof extra === "object" ? extra : {}),
        hoehe: h, maxHoehe: untenY - obenY });
      return false;
    }
    return true;
  };

  // --- la grille d'en-tête : deux colonnes de « Label : valeur » ---
  // C'est LA place du n°452 : une case étroite, un texte qu'on y pose.
  const kopfZellen = [];
  if (G.kopf && G.kopf.length) {
    const spalten = 2;
    const zellW = (inhaltW - 12) / spalten;
    G.kopf.forEach((k, i) => {
      const label = txt(k.label || k.feld) + ":";
      const wert = feldText(D, k.feld);
      const labelW = breite(doc, label, FS.feld, true);
      const wertMax = zellW - labelW - 6;
      const zeilen = umbruch(doc, wert, wertMax, FS.wert);
      const wortW = laengstesWort(doc, wert, FS.wert);
      const ueberlauf = wortW > wertMax;
      if (ueberlauf) {
        ueberlaeufe.push({ ort: "kopf", feld: txt(k.feld), label, text: wert, breite: wortW, maxBreite: wertMax });
      }
      kopfZellen.push({
        feld: txt(k.feld), label, labelW, wert, zeilen, ueberlauf,
        spalte: i % spalten, reihe: Math.floor(i / spalten), zellW, wertMax,
      });
    });
    //  BUGS-947/JOSAN-V2-F04 — CHAQUE RANGEE EST HAUTE COMME SA CASE LA PLUS
    //  HAUTE. La hauteur etait figee a `reihen * (ZEILE + 4) + 10` et chaque
    //  rangee posee a `reihe * (ZEILE + 4)` : une valeur coupee en trois
    //  lignes debordait sur la rangee suivante puis hors du cadre, sans qu'un
    //  seul debordement soit signale — `laengstesWort` ne voit rien quand la
    //  valeur se coupe proprement. C'est la place du n°452, celle que la
    //  mesure devait justement garder.
    const reiheH = [];
    for (const z of kopfZellen) {
      reiheH[z.reihe] = Math.max(reiheH[z.reihe] || 0, z.zeilen.length * ZEILE + 4);
    }
    let yOff = 0;
    for (let r = 0; r < reiheH.length; r += 1) {
      const hoch = reiheH[r] || (ZEILE + 4);
      for (const z of kopfZellen) if (z.reihe === r) z.yOff = yOff;
      yOff += hoch;
    }
    const h = yOff + 10;
    platz(h);
    bloecke.push({ art: "kopfgitter", seite, y, hoehe: h, zellen: kopfZellen, zellW, spalten });
    y += h;
  }

  // --- les sections ---
  for (const a of (G.abschnitte || [])) {
    const art = txt(a.art);
    if (art === "felder") {
      const titelH = a.titel ? 20 : 0;
      const labelSpalte = Math.min(190, inhaltW * 0.42);
      const wertMax = inhaltW - labelSpalte - 8;
      //  BUGS-947/S054-7 — LE TITRE NE RESTE PAS SEUL EN BAS DE PAGE. La place
      //  reservee etait « le titre plus UNE ligne ». Un premier champ plus haut
      //  que cela appelait ensuite `platz(h)`, partait a la page suivante, et
      //  laissait son titre tout seul au bas de la precedente. On reserve donc
      //  le titre PLUS la hauteur reelle du premier element.
      platz(titelH + hoeheErstesFeld(doc, D, a.felder, labelSpalte, wertMax));
      if (a.titel) { bloecke.push({ art: "abschnittTitel", seite, y, titel: txt(a.titel) }); y += titelH; }
      for (const f of (a.felder || [])) {
        const label = txt(f.label || f.feld);
        const wert = feldText(D, f.feld);
        const zeilen = umbruch(doc, wert, wertMax, FS.wert);
        const labelZeilen = umbruch(doc, label, labelSpalte, FS.feld, true);
        const h = Math.max(zeilen.length, labelZeilen.length) * ZEILE + 4;
        platz(h, { feld: txt(f.feld), label, text: wert });
        const wortW = laengstesWort(doc, wert, FS.wert);
        if (wortW > wertMax) {
          ueberlaeufe.push({ ort: "feld", feld: txt(f.feld), label, text: wert, breite: wortW, maxBreite: wertMax });
        }
        const labelWortW = laengstesWort(doc, label, FS.feld, true);
        if (labelWortW > labelSpalte) {
          ueberlaeufe.push({ ort: "feldlabel", feld: txt(f.feld), label, text: label, breite: labelWortW, maxBreite: labelSpalte });
        }
        bloecke.push({ art: "feld", seite, y, hoehe: h, label, labelZeilen, zeilen, labelSpalte, unbekannt: wert === ZU_ERGAENZEN_TEXT });
        y += h;
      }
      y += 6;
    } else if (art === "kaesten") {
      // Les cases à cocher du gabarit — DESSINÉES VIDES. Sur les 38 fiches
      // réelles de D4, 0 case sur 1 102 était cochée : ce n'est pas un oubli à
      // rattraper par l'application, c'est un geste humain qu'elle n'usurpe pas.
      const titelH = a.titel ? 20 : 0;
      const labelMax = inhaltW - 64;
      //  BUGS-947/S054-7 — meme regle pour les cases a cocher.
      platz(titelH + hoeheErsteKastenZeile(doc, a.zeilen, labelMax));
      if (a.titel) { bloecke.push({ art: "abschnittTitel", seite, y, titel: txt(a.titel) }); y += titelH; }
      for (const z of (a.zeilen || [])) {
        const nr = txt(z.nr);
        const label = txt(z.label);
        const zeilen = umbruch(doc, label, labelMax, FS.wert);
        const h = zeilen.length * ZEILE + 5;
        platz(h);
        const wortW = laengstesWort(doc, label, FS.wert);
        if (wortW > labelMax) ueberlaeufe.push({ ort: "kasten", feld: nr, label, text: label, breite: wortW, maxBreite: labelMax });
        bloecke.push({ art: "kasten", seite, y, hoehe: h, nr, zeilen, labelMax });
        y += h;
      }
      y += 6;
    } else if (art === "tabelle") {
      const titelH = a.titel ? 20 : 0;
      // ------------------------------------------------------------
      //  l-revue-b (11.11.2026) — LE TITRE D'UNE TABLE RESTAIT SEUL EN BAS DE
      //  PAGE. C'est le défaut S054-7, réparé pour les champs
      //  (`hoeheErstesFeld`) et pour les cases (`hoeheErsteKastenZeile`), mais
      //  resté entier dans cette branche-ci : la place réservée avant le titre
      //  était la constante `30`, et non la hauteur RÉELLE de l'élément qui le
      //  suit — son en-tête de colonnes.
      //
      //  Un en-tête vaut `lignes × 11 + 6` : 17 pt sur une ligne, mais 39 pt
      //  sur trois et 61 pt sur cinq, ce que quinze colonnes atteignent sans
      //  peine (la matrice FWD en porte quinze). Dès que `20 + kopfH` dépasse
      //  les 50 pt réservés, il existe une fenêtre de `kopfH - 30` points où
      //  le titre tient sur la page et son en-tête non : le titre reste seul
      //  en bas, la table commence à la page suivante.
      //
      //  MESURÉ (gabarit de 15 colonnes, un rang) : paysage, 60 champs avant
      //  la table — titre « DIE TABELLE » seul en bas de la page 2 (y=511,0),
      //  en-tête page 3, kopfH=39, et ZÉRO débordement signalé ; portrait,
      //  43 et 44 champs — même rupture, kopfH=61.
      //
      //  L'en-tête est donc mesuré AVANT la réservation, et la réservation le
      //  porte. Rien d'autre ne bouge : les lignes de la table se mesurent où
      //  elles se mesuraient.
      // ------------------------------------------------------------
      const spalten = (a.spalten || []).filter(Boolean);
      const gesamtGewicht = spalten.reduce((s, c) => s + (Number(c.gewicht) > 0 ? Number(c.gewicht) : 1), 0) || 1;
      const breiten = spalten.map((c) => inhaltW * ((Number(c.gewicht) > 0 ? Number(c.gewicht) : 1) / gesamtGewicht));
      const kopfZeilen = spalten.map((c, i) => umbruch(doc, txt(c.label), breiten[i] - 8, FS.feld, true));
      const kopfH = Math.max(...kopfZeilen.map((z) => z.length), 1) * ZEILE + 6;
      // Les lignes viennent de `dok.tabellen[<clé>]` — `null` (jamais alimenté)
      // et `[]` (alimenté, rien dedans) ne disent pas la même chose, et le PDF
      // ne les confond pas : l'un s'imprime « zu ergänzen », l'autre « — ».
      const roh = D.tabellen ? D.tabellen[txt(a.tabelle)] : undefined;
      const nieGefuellt = roh == null;
      const zeilenRoh = Array.isArray(roh) ? roh : [];
      //  ET L'EN-TÊTE NE RESTE PAS SEUL NON PLUS. Mesuré de la même façon :
      //  l'en-tête tombait en bas d'une page et sa première ligne passait à la
      //  suivante. Le report de ligne RÉPÈTE l'en-tête (`wiederholt: true`) :
      //  la page précédente gardait donc une bande d'en-tête sans rien
      //  dessous, et une table VIDE (`tabelleLeer`, qui n'a pas ce report)
      //  laissait son « zu ergänzen » tout seul, sans en-tête du tout.
      //  MESURÉ (15 colonnes, un rang) : paysage 26, 27, 58 et 59 champs avant
      //  la table, kopfH=39, zéro débordement signalé ; portrait 41 et 42,
      //  kopfH=61. La réservation porte donc le titre, l'en-tête ET la
      //  première ligne — dont la hauteur se MESURE, avec la seule copie de la
      //  règle des cellules (`tabellenZeileMessen`).
      const ersteZeileH = nieGefuellt || !zeilenRoh.length
        ? ZEILE + 6
        : tabellenZeileMessen(doc, spalten, breiten, zeilenRoh[0]).hoehe;
      platz(titelH + kopfH + ersteZeileH);
      if (a.titel) { bloecke.push({ art: "abschnittTitel", seite, y, titel: txt(a.titel) }); y += titelH; }
      platz(kopfH);
      //  BUGS-947/S058-2, S058-3 — LE BLOC NOMME SA TABLE. Sans elle,
      //  `freigabePapierPruefen` ne pouvait pas verifier que le plan place
      //  vraiment la colonne d'une obligation manuscrite.
      bloecke.push({ art: "tabelleKopf", seite, y, hoehe: kopfH, tabelle: txt(a.tabelle), spalten, breiten, kopfZeilen });
      y += kopfH;
      if (nieGefuellt || !zeilenRoh.length) {
        const h = ZEILE + 6;
        platz(h);
        bloecke.push({
          art: "tabelleLeer", seite, y, hoehe: h, breiten,
          text: nieGefuellt ? ZU_ERGAENZEN_TEXT : "—",
        });
        y += h;
      }
      for (const r of zeilenRoh) {
        // 29.09.2026 · MISSION L1 — LA TROISIÈME CASE : « LA MAISON N'A RIEN À
        // ÉCRIRE ICI, PAR RÈGLE ».
        //
        // Ce moteur connaissait deux états de cellule : une valeur, ou un
        // inconnu qui s'imprime « zu ergänzen » en ambre. Les trois formulaires
        // du Leistungsnachweis en exigent un troisième, et il n'est ni l'un ni
        // l'autre :
        //  · les colonnes du bureau de l'InfraGO (SVS, NK, ÜZ, NZ, SZ, FZ,
        //    PKW/km) — « *** Im Büro auszufüllen!!! *** », et clause 238 ② :
        //    « ça doit rester vide … tu retires ça » ;
        //  · les colonnes matériel et la remarque des salariés qui ne sont pas
        //    la Sakra — « Die Materialspalten und die Bemerkung der anderen
        //    Mitarbeiter bleiben leer » (règle 2 des trois manuels) ;
        //  · la colonne « Unterschrift Mitarbeiter », que chacun signe de sa
        //    main ;
        //  · la LIGNE VIDE qui suit chaque jour (règle 4) : c'est une ligne du
        //    formulaire, pas un oubli.
        //
        // Sans ce troisième état, une feuille InfraGO de dix lignes sortait
        // avec soixante-dix « zu ergänzen » ambre dans des cases que personne
        // ne doit remplir — un faux manque, qui bloque un envoi pour rien et
        // fait douter le donneur d'ordre de tout le reste du document.
        //
        // La règle ne s'affaiblit pas pour autant : une cellule n'est blanche
        // QUE si le gabarit l'a nommée (`art: "frei"` sur la colonne) ou si la
        // ligne l'a nommée (`frei: ["sh2", …]`, ou `leer: true` pour la ligne
        // entière). Tout ce qui n'est pas nommé reste un inconnu, et s'imprime.
        const mass = tabellenZeileMessen(doc, spalten, breiten, r);
        const zellen = mass.zellen;
        for (const u of mass.ueberlaeufe) ueberlaeufe.push(u);
        const h = mass.hoehe;
        // Une LIGNE de tableau ne se coupe jamais en deux pages : la même règle
        // que les images du moteur premium (« jamais coupée en deux »). Quand
        // elle change de page, l'en-tête du tableau la suit.
        if (y + h > untenY) {
          neueSeite();
          platz(kopfH);
          bloecke.push({ art: "tabelleKopf", seite, y, hoehe: kopfH, tabelle: txt(a.tabelle), spalten, breiten, kopfZeilen, wiederholt: true });
          y += kopfH;
          //  BUGS-947/S054-8 — la ligne a son propre saut de page : elle doit
          //  donc dire elle-meme ce qui ne tient pas, meme apres la page neuve.
          if (y + h > untenY) {
            ueberlaeufe.push({ ort: "seite", tabelle: txt(a.tabelle), zeile: zeilenRoh.indexOf(r),
              hoehe: h, maxHoehe: untenY - obenY });
          }
        }
        bloecke.push({ art: "tabelleZeile", seite, y, hoehe: h, breiten, zellen });
        y += h;
      }
      y += 8;
    } else if (art === "hinweis") {
      const zeilen = umbruch(doc, txt(a.text), inhaltW - 16, FS.wert);
      const h = zeilen.length * ZEILE + 12;
      platz(h, { feld: null, label: "hinweis", text: txt(a.text) });
      bloecke.push({ art: "hinweis", seite, y, hoehe: h, zeilen });
      y += h;
    }
  }

  // --- la liste « zu ergänzen », imprimée AVEC le document ---
  //  F4 : « Les valeurs incertaines figurent dans la liste à compléter, jamais
  //  comme certitude dans le PDF. » Celui qui reçoit la feuille voit donc, sur
  //  la feuille elle-même, ce que la maison ne savait pas au moment du tirage.
  const offen = offeneErgaenzungen(D);
  if (offen.length) {
    platz(26);
    bloecke.push({ art: "abschnittTitel", seite, y, titel: "Noch zu ergänzen" });
    y += 20;
    for (const o of offen) {
      const text = `${o.pflicht ? "Pflicht · " : ""}${o.label}${o.grund ? " — " + o.grund : ""}`;
      const zeilen = umbruch(doc, text, inhaltW - 14, FS.wert);
      const h = zeilen.length * ZEILE + 3;
      platz(h);
      bloecke.push({ art: "ergaenzung", seite, y, hoehe: h, zeilen, pflicht: o.pflicht });
      y += h;
    }
    y += 8;
  }

  // --- les zones de signature : VIDES, sauf celles qu'une personne a signées
  //     elle-même dans l'app (Wortlaut 260) ---
  const unterschriften = [];
  if (G.unterschriften && G.unterschriften.length) {
    const n = G.unterschriften.length;
    const gap = 18;
    const zellW = (inhaltW - gap * (n - 1)) / n;
    // ------------------------------------------------------------
    //  l-revue-b (11.11.2026) — LE LIBELLÉ SOUS LE TRAIT TENAIT SUR UNE LIGNE,
    //  ET LA HAUTEUR DU BLOC ÉTAIT FIGÉE À 52.
    //
    //  Le tracé pose le libellé à `y + 45` avec `maxWidth: zellW` : jsPDF le
    //  REPLIE, et sa deuxième ligne tombe à `y + 53` — hors du bloc, donc dans
    //  le pied de page ou sur ce qui suit. Et la mesure ne le voyait pas :
    //  elle ne compare que le MOT le plus large à la largeur de la case
    //  (`laengstesWort`), jamais le nombre de lignes du replis. C'est le défaut
    //  de BUGS-947/S054-8 (« seul le mot le plus LARGE était mesuré, jamais la
    //  hauteur »), resté dans ce bloc-ci.
    //
    //  MESURÉ sur les deux modèles réels (A4 paysage, 4 cases, zellW 178 pt,
    //  FS.klein 7) : « Nr. 12 · Sachlich richtig durch Auftraggeber — Datum,
    //  Unterschrift » (InfraGO) et « Firmenintern geprüft; sachlich richtig —
    //  Datum, Unterschrift » (FWD) se replient en DEUX lignes, dont la seconde
    //  à y+53 — hors du bloc — et `ueberlaeufe` restait vide.
    //
    //  CE QUE CE DÉFAUT N'EST PAS, et je le dis parce que je l'ai cru d'abord :
    //  la feuille LNW que le client signe ne SORT PAS d'ici. Les cinq gabarits
    //  qui portent des signatures (`Baustellen-Checkliste`, `JOS-QM-FB-IBK-001`,
    //  `LNW-FWD`, `LNW-FSG`, `LNW-INFRAGO`) ont tous un original
    //  (`original/tabelle.js`), donc `dokumentPdfAusgabe` les remplit sur leur
    //  formulaire, et la feuille annexe est bâtie avec `unterschriften: null`.
    //  Le tracé de ce bloc-ci n'est donc atteint aujourd'hui par AUCUN gabarit
    //  de la maison. Le défaut est dans le MOTEUR, et il est latent : un
    //  gabarit sans original — que `dokumentPdfAusgabe` sait sortir — tomberait
    //  dedans, et la mesure continuerait de dire que tout tient.
    //
    //  La hauteur suit donc le repli, et UNIQUEMENT quand il y en a un : un
    //  libellé d'une seule ligne garde exactement les 52 pt d'avant, donc
    //  aucune feuille existante ne bouge.
    // ------------------------------------------------------------
    const labelZeilen = G.unterschriften.map((u) => umbruch(doc, txt(u.label), zellW, FS.klein).length);
    const h = 52 + (Math.max(...labelZeilen, 1) - 1) * (FS.klein * 1.15);
    platz(h + 10);
    const signiert = new Map(((D && D.unterschriften) || []).map((s) => [s.zone, s]));
    G.unterschriften.forEach((u, i) => {
      const label = txt(u.label);
      const wortW = laengstesWort(doc, label, FS.klein, false);
      if (wortW > zellW) ueberlaeufe.push({ ort: "unterschrift", feld: label, label, text: label, breite: wortW, maxBreite: zellW });
      const s = txt(u.id) ? signiert.get(txt(u.id)) || null : null;
      // 30.09.2026 · Wortlaut 263 ⑤ — « Firma und Name des SAKRA in
      // Blockschrift ». Une zone de PAPIER peut porter, en lettres, la firme
      // et le NOM d'une autre zone — mais SEULEMENT quand cette zone-là a été
      // signée dans l'app, et le nom TEL QUE la signature le porte. Rien
      // n'est écrit avant la signature, rien n'est déduit d'un autre nom, et
      // la casse n'est pas retouchée : la maison ne réécrit pas un nom.
      //
      // 01.10.2026 · concept LN digital §4 — LA BLOCKSCHRIFT DU CLIENT, ET
      // AUCUNE ORGANISATION DÉDUITE.
      //
      // La maison connaît sa propre firme (« Josan GmbH », posée sur le gabarit
      // par `AUFTRAGNEHMER`) : la Blockschrift du SAKRA se remplit donc d'elle.
      // Celle du CLIENT, non. Le concept est net : « Les données déclarées par
      // le client alimentent les emplacements correspondants ; aucune
      // organisation déduite. » Écrire ici le Kunde du chantier mettrait sur la
      // feuille le nom d'une entreprise que le Bauüberwacher n'a pas donné, à
      // l'endroit où il s'engage. Tant qu'il n'a rien déclaré, la case sort
      // VIDE et se remplit à la main — et `unterschriftenStand` la compte alors
      // parmi les obligations manuscrites encore ouvertes.
      //
      // `kennung: { vonZone, aus: "kunde", felder }` lit donc les données que la
      // signature PORTE (`angaben`, posées par `unterschriftEintrag`) et rien
      // d'autre. « name » vient du nom tapé par le client, « organisation » et
      // « funktion » de ce qu'il a écrit lui-même.
      const b = u.blockschrift && typeof u.blockschrift === "object" ? u.blockschrift : null;
      const kg = u.kennung && typeof u.kennung === "object" ? u.kennung : null;
      const quelle = b || kg;
      const bs = quelle && txt(quelle.vonZone) ? signiert.get(txt(quelle.vonZone)) || null : null;
      const block = !bs ? null
        : txt(quelle.aus) === "kunde"
          ? kundenBlockschrift(bs, Array.isArray(quelle.felder) ? quelle.felder : [])
          : { firma: txt(quelle.firma), name: txt(bs.name) };
      if (block) {
        for (const [z, fett] of [[block.firma, true], [block.name, false]]) {
          if (!z) continue;
          const w = laengstesWort(doc, z, FS.klein, fett);
          if (w > zellW) ueberlaeufe.push({ ort: "unterschrift", feld: label, label, text: z, breite: w, maxBreite: zellW });
        }
      }
      unterschriften.push({
        //  BUGS-947/S058-2, S058-3 — la case porte son ID, pas seulement son
        //  libelle : c'est par lui qu'une obligation manuscrite retrouve sa
        //  place sur la feuille.
        id: txt(u.id), label, x: RAND + i * (zellW + gap), zellW,
        unterschrift: s ? { name: s.name, zeit: s.zeit, geraet: s.geraet, bild: s.bild, zeile: unterschriftZeile(s) } : null,
        blockschrift: block,
      });
    });
    bloecke.push({ art: "unterschriften", seite, y, hoehe: h, felder: unterschriften });
    y += h;
  }

  return {
    seiten: seite, bloecke, ueberlaeufe, kopfZellen, unterschriften,
    inhaltW, obenY, untenY, seitenBreite: W, seitenHoehe: H, querformat: !!querformat,
    gabarit: G, dokument: D,
  };
}

// ------------------------------------------------------------
//  ② LE TRACÉ. Il ne calcule rien : il suit le plan.
// ------------------------------------------------------------
function zeichneRahmen(doc, plan, seite, logoBild) {
  const { seitenBreite: W, seitenHoehe: H, gabarit: G, dokument: D } = plan;

  doc.setFillColor(...rgb(FARBEN.navy));
  doc.rect(0, 0, W, KOPF_H, "F");
  let textX = RAND;
  if (logoBild) {
    try {
      const h = 26, w = h * (logoBild.width / logoBild.height);
      doc.addImage(logoBild.data, "PNG", RAND, (KOPF_H - h) / 2, w, h);
      textX = RAND + w + 12;
    } catch { /* le logo est un ornement : son absence ne casse pas la pièce */ }
  }
  doc.setTextColor(...rgb(FARBEN.goldSoft));
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(FIRMA.name.toUpperCase(), textX, 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(FS.klein);
  doc.setTextColor(...rgb(FARBEN.goldPale));
  doc.text(FIRMA.claim, textX, 38);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(FS.titel);
  doc.setTextColor(...rgb(FARBEN.weiss));
  doc.text(G.titel, W - RAND, 23, { align: "right" });
  // LA VERSION DU GABARIT EST IMPRIMÉE. Update 4 : « l'écran affiche quelle
  // version il suit », et le conflit D5 (nom de fichier V3.1, pied « 2.0 ») ne
  // se tranche pas en silence — on montre ce qu'on suit.
  const unter = [G.untertitel, G.version ? `Vorlage ${G.version}` : "", `Version ${D.version}`]
    .filter(Boolean).join("  ·  ");
  if (unter) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(FS.klein);
    doc.setTextColor(...rgb(FARBEN.goldSoft));
    doc.text(unter, W - RAND, 38, { align: "right" });
  }
  doc.setDrawColor(...rgb(FARBEN.gold));
  doc.setLineWidth(1.2);
  doc.line(0, KOPF_H, W, KOPF_H);

  const fy = H - 16;
  doc.setDrawColor(...rgb(FARBEN.line));
  doc.setLineWidth(0.5);
  doc.line(RAND, fy - 11, W - RAND, fy - 11);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...rgb(FARBEN.slate2));
  doc.text(FIRMA.fuss, RAND, fy, { maxWidth: W - 2 * RAND - 170 });
  doc.setTextColor(...rgb(FARBEN.slate));
  doc.text(`Seite ${seite} von ${plan.seiten}  ·  ${plan.erstelltAm}`, W - RAND, fy, { align: "right" });
}

/** Trace le plan mesuré et rend l'instance jsPDF, sans rien enregistrer. */
export async function baueDokumentPdf(gabarit, dokument, opt = {}) {
  const plan = opt.plan || await messeDokumentPdf(gabarit, dokument, opt);
  // L'horodatage du TIRAGE vient de l'appelant s'il le dit ; sinon c'est
  // maintenant — c'est la seule date que ce fichier a le droit de produire,
  // parce qu'elle décrit son propre geste et rien du métier.
  plan.erstelltAm = txt(opt.erstelltAm) || exJetzt();

  const { jsPDF } = await import("jspdf");
  const doc = winAnsiSchuetzen(new jsPDF({ orientation: plan.querformat ? "landscape" : "portrait", unit: "pt", format: "a4" })); // R34 : WinAnsi
  for (let s = 2; s <= plan.seiten; s++) doc.addPage();

  let logoBild = null;
  try {
    const { LOGO_GOLD } = await import("../logo.js"), p = doc.getImageProperties(LOGO_GOLD);   // 24.12 : l'image arrive avec le PDF, plus au démarrage
    logoBild = { data: LOGO_GOLD, width: p.width, height: p.height };
  } catch { /* logo absent */ }

  const setze = (taille, fett, farbe) => {
    doc.setFont("helvetica", fett ? "bold" : "normal");
    doc.setFontSize(taille);
    doc.setTextColor(...rgb(farbe));
  };

  for (const b of plan.bloecke) {
    doc.setPage(b.seite);
    if (b.art === "kopfgitter") {
      doc.setFillColor(...rgb(FARBEN.cream));
      doc.setDrawColor(...rgb(FARBEN.line));
      doc.setLineWidth(0.5);
      doc.roundedRect(RAND, b.y, plan.inhaltW, b.hoehe - 6, 4, 4, "FD");
      for (const z of b.zellen) {
        const x = RAND + 8 + z.spalte * (b.zellW + 6);
        //  BUGS-947/JOSAN-V2-F04 — le decalage REEL de la rangee, somme des
        //  hauteurs au-dessus, et non `reihe * (ZEILE + 4)`.
        const yy = b.y + 12 + (z.yOff == null ? z.reihe * (ZEILE + 4) : z.yOff);
        setze(FS.feld, true, FARBEN.slate);
        doc.text(z.label, x, yy);
        setze(FS.wert, false, z.wert === ZU_ERGAENZEN_TEXT ? FARBEN.amber : FARBEN.ink);
        doc.text(z.zeilen, x + z.labelW + 5, yy, { maxWidth: z.wertMax });
      }
    } else if (b.art === "abschnittTitel") {
      setze(FS.abschnitt, true, FARBEN.navy3);
      doc.text(b.titel, RAND, b.y + 12);
      doc.setDrawColor(...rgb(FARBEN.goldSoft));
      doc.setLineWidth(0.7);
      doc.line(RAND, b.y + 16, RAND + plan.inhaltW, b.y + 16);
    } else if (b.art === "feld") {
      setze(FS.feld, true, FARBEN.slate);
      doc.text(b.labelZeilen, RAND, b.y + 9);
      setze(FS.wert, false, b.unbekannt ? FARBEN.amber : FARBEN.ink);
      doc.text(b.zeilen, RAND + b.labelSpalte + 8, b.y + 9);
    } else if (b.art === "kasten") {
      // La case : un carré VIDE. Rien ne la coche.
      doc.setDrawColor(...rgb(FARBEN.slate2));
      doc.setLineWidth(0.7);
      doc.rect(RAND, b.y + 1, 9, 9);
      if (b.nr) {
        setze(FS.klein, true, FARBEN.slate);
        doc.text(b.nr, RAND + 15, b.y + 9);
      }
      setze(FS.wert, false, FARBEN.ink);
      doc.text(b.zeilen, RAND + 52, b.y + 9);
    } else if (b.art === "tabelleKopf") {
      doc.setFillColor(...rgb(FARBEN.navy));
      doc.rect(RAND, b.y, plan.inhaltW, b.hoehe, "F");
      let x = RAND;
      b.kopfZeilen.forEach((zeilen, i) => {
        setze(FS.feld, true, FARBEN.goldSoft);
        doc.text(zeilen, x + 4, b.y + 10);
        x += b.breiten[i];
      });
    } else if (b.art === "tabelleLeer") {
      setze(FS.wert, false, b.text === ZU_ERGAENZEN_TEXT ? FARBEN.amber : FARBEN.slate);
      doc.text(b.text, RAND + 4, b.y + 9);
    } else if (b.art === "tabelleZeile") {
      doc.setDrawColor(...rgb(FARBEN.line));
      doc.setLineWidth(0.4);
      doc.line(RAND, b.y + b.hoehe - 1, RAND + plan.inhaltW, b.y + b.hoehe - 1);
      let x = RAND;
      b.zellen.forEach((z, i) => {
        if (z.kasten) {
          // Le même carré vide que `art: "kasten"` plus haut, et la même
          // règle : le trait, rien dedans.
          doc.setDrawColor(...rgb(FARBEN.slate2));
          doc.setLineWidth(0.7);
          doc.rect(x + 4, b.y + 1, 9, 9);
          x += b.breiten[i];
          return;
        }
        setze(FS.wert, !!z.fett, z.unbekannt ? FARBEN.amber : z.gedaempft ? FARBEN.slate : FARBEN.ink);
        const rechts = z.ausrichtung === "right";
        doc.text(z.zeilen, rechts ? x + b.breiten[i] - 4 : x + 4, b.y + 9, rechts ? { align: "right" } : undefined);
        x += b.breiten[i];
      });
    } else if (b.art === "hinweis") {
      doc.setFillColor(...rgb(FARBEN.lineSoft));
      doc.roundedRect(RAND, b.y, plan.inhaltW, b.hoehe - 6, 4, 4, "F");
      setze(FS.wert, false, FARBEN.body);
      doc.text(b.zeilen, RAND + 8, b.y + 12);
    } else if (b.art === "ergaenzung") {
      setze(FS.wert, false, b.pflicht ? FARBEN.red : FARBEN.amber);
      doc.text(b.zeilen, RAND + 10, b.y + 8);
    } else if (b.art === "unterschriften") {
      for (const u of b.felder) {
        // Wortlaut 260 — une zone signée dans l'app : le trait de SA personne
        // dans sa proportion, puis qui et quand. Un trait illisible ne
        // s'invente pas : la ligne du nom dit seule qui a signé.
        const s = u.unterschrift;
        if (s) {
          try {
            const p = doc.getImageProperties(s.bild);
            const hMax = 22;
            const k = Math.min(hMax / p.height, u.zellW / p.width);
            doc.addImage(s.bild, "PNG", u.x, b.y + 1 + (hMax - p.height * k), p.width * k, p.height * k);
          } catch { /* la ligne du nom reste */ }
          setze(6.5, false, FARBEN.body);
          if (s.geraet) doc.text(s.geraet, u.x, b.y + 26, { maxWidth: u.zellW });
          doc.text(s.zeile, u.x, b.y + 31.5, { maxWidth: u.zellW });
        }
        // Wortlaut 263 ⑤ — la firme en gras, puis le nom, tous deux
        // au-dessus du trait, et seulement parce qu'une signature existe.
        if (u.blockschrift) {
          if (u.blockschrift.firma) {
            setze(FS.klein, true, FARBEN.ink);
            doc.text(u.blockschrift.firma, u.x, b.y + 21, { maxWidth: u.zellW });
          }
          if (u.blockschrift.name) {
            setze(FS.klein, false, FARBEN.ink);
            doc.text(u.blockschrift.name, u.x, b.y + 30, { maxWidth: u.zellW });
          }
        }
        // LE TRAIT, PUIS LE LIBELLÉ SOUS LE TRAIT. Au-dessus : RIEN que la
        // signature d'une personne.
        doc.setDrawColor(...rgb(FARBEN.slate2));
        doc.setLineWidth(0.7);
        doc.line(u.x, b.y + 34, u.x + u.zellW, b.y + 34);
        setze(FS.klein, false, FARBEN.slate);
        doc.text(u.label, u.x, b.y + 45, { maxWidth: u.zellW });
      }
    }
  }

  for (let s = 1; s <= plan.seiten; s++) {
    doc.setPage(s);
    zeichneRahmen(doc, plan, s, logoBild);
  }
  return { doc, plan };
}

/** Nom de fichier d'un document sortant : gabarit, numéro, A-Nummer, version.
 *  L'A-Nummer y entre (Wortlaut 246, 248) : deux Checklisten d'une même AKTE
 *  descendaient sous le MÊME nom, et la seconde écrasait la première dans le
 *  dossier de téléchargement. */
export function dokumentDateiName(gabarit, dokument) {
  const G = normGabarit(gabarit) || { id: "Dokument" };
  const D = normDokument(dokument) || { version: 1 };
  const teil = [G.id || "Dokument", D.akte || D.id, D.anr, "v" + D.version]
    .filter(Boolean).join("_").replace(/[^\w.-]+/g, "-");
  return `Josan_${teil}.pdf`;
}

// ------------------------------------------------------------
//  ③ LA SORTIE. 01.10.2026 · Wortlaut 336 et 337 — « ils doivent remplir surle
//  pdf original » ; « les leistungsnachweis font la meme chose...il nutilise
//  pas le vorlage officiel..ca doit etre corriger ».
//
//  LE FAIT. Les quatre sorties ci-dessous traçaient TOUJOURS la feuille que la
//  maison dessine (`baueDokumentPdf`) : mêmes rubriques que le formulaire de
//  Proprietaire, autre mise en page, autre papier. La Baustellen-Checkliste, la
//  Baustellenkontrolle et les trois Leistungsnachweise sortaient donc sur un
//  document qui RESSEMBLAIT à l'original sans l'être.
//
//  CE QUI CHANGE. Un gabarit qui a un original (`original/index.js`) sort sur
//  CE fichier, rempli à ses emplacements. Ce que le formulaire ne peut pas
//  porter (la liste « Noch zu ergänzen », les annexes de la maison, un article
//  sans ligne imprimée, un texte coupé faute de place) part sur une FEUILLE
//  ANNEXE ajoutée après le formulaire et tracée par le moteur de la maison :
//  rien n'est tu, et le formulaire reste celui de Proprietaire.
//
//  Un gabarit sans original sort comme avant. La MESURE (`messeDokumentPdf`)
//  ne change pas : elle sert toujours l'aperçu et le jugement de l'écran.
// ------------------------------------------------------------
export const BEIBLATT_UNTERTITEL = "Beiblatt zur Vorbereitung · nicht Teil der Vorlage";
export const GEKUERZT_TITEL = "Im Formular gekürzt · voller Wortlaut";

/** Ce gabarit sort-il sur un original ? */
export async function hatOriginal(gabarit) {
  const { originalSchluessel } = await import("./original/index.js");
  return !!originalSchluessel(gabarit);
}

/**
 *  Les octets de la pièce qui SORT, et ce qu'on sait d'elle : `original` (le
 *  formulaire qui la porte, ou `null`), `seiten`, `formularSeiten`,
 *  `beiblattSeiten`, et `protokoll` (chaque texte posé sur l'original, et
 *  ceux qui n'ont pas tenu dans leur case).
 */
export async function dokumentPdfAusgabe(gabarit, dokument, opt = {}) {
  const { originalSchluessel, fuelleOriginal, anhaengen, druckenBeimOeffnen } = await import("./original/index.js");
  const schluessel = originalSchluessel(gabarit);
  // Wortlaut 451 : sans original, ces deux catégories ne sortent pas du tout.
  const nurDasOriginal = nurOriginalGabarit(gabarit);
  if (!schluessel && nurDasOriginal) throw new Error(KEIN_ORIGINAL_TEXT);
  if (!schluessel) {
    const { doc, plan } = await baueDokumentPdf(gabarit, dokument, opt);
    if (opt.drucken) doc.autoPrint();
    return { bytes: new Uint8Array(doc.output("arraybuffer")), original: null, seiten: plan.seiten,
      formularSeiten: 0, beiblattSeiten: 0, protokoll: null };
  }
  const { vorlageLaden } = await import("./original/laden.js");
  const vorlage = opt.vorlage || await vorlageLaden(schluessel);
  const r = await fuelleOriginal({ gabarit, dokument, vorlage, pruefungen: opt.pruefungen || null }); // R34 : les coches (Note 29) vont sur la Checkliste

  const G = normGabarit(gabarit);
  const D = normDokument(dokument);
  const abschnitte = r.beiblatt.abschnitte.slice();
  const tabellen = { ...D.tabellen, ...r.beiblatt.tabellen };
  if (r.protokoll.gekuerzt.length) {
    tabellen.im_formular_gekuerzt = r.protokoll.gekuerzt.map((g) => ({ seite: String(g.seite), text: (g.marke ? g.marke + " " : "") + g.text }));
    abschnitte.push({ art: "tabelle", titel: GEKUERZT_TITEL, tabelle: "im_formular_gekuerzt",
      spalten: [{ feld: "seite", label: "Seite", gewicht: 1 }, { feld: "text", label: "Wortlaut", gewicht: 9 }] });
  }
  let beiblattSeiten = 0;
  // Wortlaut 451 (clause 450 étendue) : pour la Checkliste et la Kontrolle,
  // aucune feuille « nicht Teil der Vorlage » ne se joint au formulaire. Ce
  // qu'elle aurait porté est rendu à l'appelant (`ausserhalb`) pour l'écran.
  if (!nurDasOriginal && (abschnitte.length || offeneErgaenzungen(D).length)) {
    const blatt = { id: G.id, version: G.version, titel: G.titel, untertitel: BEIBLATT_UNTERTITEL,
      quelle: G.quelle, querformat: false, kopf: G.kopf, abschnitte, unterschriften: null };
    const { doc } = await baueDokumentPdf(blatt, { ...D, tabellen }, { erstelltAm: opt.erstelltAm });
    beiblattSeiten = await anhaengen(r.pdf, new Uint8Array(doc.output("arraybuffer")));
  }
  if (opt.drucken) druckenBeimOeffnen(r.pdf);
  // Sans flux d'objets : la pièce reste lisible par les lecteurs anciens, et
  // pdf.js la relit sans avertissement.
  const bytes = await r.pdf.save({ useObjectStreams: false });
  return { bytes, original: schluessel, seiten: r.seiten + beiblattSeiten, formularSeiten: r.seiten,
    beiblattSeiten, protokoll: r.protokoll,
    ausserhalb: nurDasOriginal ? { abschnitte, tabellen, gekuerzt: r.protokoll.gekuerzt } : null };
}

function base64(bytes) {
  if (typeof globalThis.Buffer !== "undefined") return globalThis.Buffer.from(bytes).toString("base64");
  let roh = "";
  for (let i = 0; i < bytes.length; i += 0x8000) roh += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(roh);
}

/** Les octets — pour entrer dans le magasin ou une archive. */
export async function dokumentPdfBytes(gabarit, dokument, opt = {}) {
  return (await dokumentPdfAusgabe(gabarit, dokument, opt)).bytes;
}

/**
 *  La pièce prête à déposer, ET son nombre de pages RÉEL. Le plan mesuré
 *  (`messeDokumentPdf`) compte les pages de la feuille que la maison dessine ;
 *  une pièce sortie sur un original en a d'autres (le formulaire, puis la
 *  feuille annexe). Qui range la pièce doit noter les siennes.
 */
export async function dokumentPdfDatei(gabarit, dokument, opt = {}) {
  const a = await dokumentPdfAusgabe(gabarit, dokument, opt);
  return {
    datei: {
      name: dokumentDateiName(gabarit, dokument),
      type: "application/pdf",
      data: "data:application/pdf;base64," + base64(a.bytes),
    },
    seiten: a.seiten, original: a.original, formularSeiten: a.formularSeiten, beiblattSeiten: a.beiblattSeiten,
    gekuerzt: (a.protokoll && a.protokoll.gekuerzt) || [], // R34 : ce qui est coupé sur le formulaire, pour l'écran
  };
}

/** La pièce prête à déposer (`lib/files.js#saveFile`) ou à faire voyager. */
export async function dokumentPdfDatenUrl(gabarit, dokument, opt = {}) {
  return (await dokumentPdfDatei(gabarit, dokument, opt)).datei;
}

/** Le téléchargement (navigateur). */
export async function dokumentPdfHerunterladen(gabarit, dokument, opt = {}) {
  const { bytes } = await dokumentPdfAusgabe(gabarit, dokument, opt);
  // MOBIL-B (30.11.2026) : par la porte de sortie commune — au téléphone le partage
  // (ou le lecteur intégré), au bureau le même lien `download` qu'hier.
  await dateiAusgeben({ bytes, type: "application/pdf", name: dokumentDateiName(gabarit, dokument) });
  return true;
}

/** L'impression : la même pièce, ouverte dans la fenêtre d'impression. */
export async function dokumentPdfDrucken(gabarit, dokument, opt = {}) {
  const { bytes } = await dokumentPdfAusgabe(gabarit, dokument, { ...opt, drucken: true });
  // MOBIL-B (30.11.2026) — AU TÉLÉPHONE, PAS D'ONGLET APRÈS L'ATTENTE : la PWA iOS refuse
  // `window.open` une fois le geste consommé par la fabrication. La fenêtre de partage
  // (qui propose « Drucken » sur iOS et Android), sinon le lecteur intégré.
  if (mobilGeraet()) { await dateiAusgeben({ bytes, type: "application/pdf", name: dokumentDateiName(gabarit, dokument), ansehen: true }); return true; }
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  //  BUGS-947/S055-3 — L'IMPRESSION DISAIT « OUI » SANS SAVOIR. La fonction
  //  rendait `true` meme sans `window.open`, et meme quand le navigateur
  //  BLOQUE la fenetre (`window.open` rend alors `null`) : l'ecran annoncait
  //  une impression qui n'avait pas eu lieu, et personne ne proposait le
  //  telechargement a la place. Et l'URL du blob n'etait jamais relachee —
  //  les octets du PDF restaient en memoire jusqu'au rechargement de la page,
  //  alors que sa jumelle `dokumentPdfHerunterladen` les relache deja.
  const fenster = typeof window !== "undefined" && typeof window.open === "function"
    ? window.open(url, "_blank") : null;
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return !!fenster;
}
