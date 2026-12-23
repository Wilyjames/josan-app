// ============================================================
//  PROJEKTIERUNG · LA FEUILLE, MESURÉE AVANT D'ÊTRE ÉCRITE (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 2 (la feuille
//  A4 paysage de la maison) et section 7 (le schéma).
//
//  Même règle que le moteur des documents sortants (lib/dokument/pdf.js) :
//  on MESURE avant d'écrire. Ce fichier rend un plan — chaque trait, chaque
//  cadre, chaque texte avec sa place et sa taille — et la liste des textes
//  qui débordent de leur case. Il ne trace rien et n'importe pas pdf-lib :
//  un banc le joue, l'écran peut l'afficher, et `blatt.js` le trace tel quel.
//
//  Ce que la feuille de l'app change par rapport à la feuille faite à la main,
//  chaque fois pour une erreur relevée dans les plans lus (concept, section 5) :
//    · la longueur est en mètres sous l'unité « m » (la feuille à la main
//      écrivait des km, avec un signe moins) ;
//    · l'Annäherungsstrecke est écrite PAR CÔTÉ ;
//    · la voie avertie est nommée (deux feuilles d'un même plan ne se
//      distinguaient pas) ;
//    · tant que le dossier n'est pas contrôlé, la feuille porte « ENTWURF ».
//  Les signatures ne sont jamais fabriquées : la colonne reste vide tant que personne n'a signé dans
//  l'app (dossier.js, `unterschriftSetzen`) ; la signature tracée est alors posée dans sa case.
// ============================================================
import { kmText, schema } from "./schema.js";
import { istEntwurf } from "./ausgabeStatus.js";
import { einschaltstellenVon } from "./weichen.js";
import { zentraleKmFuer } from "./zentraleKm.js";
import { warngeberStandorte } from "./aufstellplan.js";
import {
  AUFTRAGSORT_FREIE_STRECKE, EINSCHALTUNG_HFE, EINSCHALTUNG_TD, FIRMA_VORGABE, LEGENDE_LAGEPLAN, WARNSIGNAL_WA2,
  LEGENDE_HFE as W_LEGENDE_HFE, LEGENDE_SIPO as W_LEGENDE_SIPO, LEGENDE_OFFEN as W_LEGENDE_OFFEN, LEGENDE_TD as W_LEGENDE_TD,
} from "./blattWortlaut.js";

export const SEITE = Object.freeze({ breite: 842, hoehe: 595 });

const KLEINSTE_SCHRIFT = 5;
const AN = "X";

const zahlText = (n) => (n == null ? "" : String(n).replace(".", ","));
/** Inconnu : un trait, jamais une valeur inventée. */
const LEER = "—";
const oderStrich = (t) => (t == null || String(t).trim() === "" ? LEER : t);
const meterText = (b) => (b.links.annaeherungsstreckeM === b.rechts.annaeherungsstreckeM
  ? String(b.links.annaeherungsstreckeM) : `${b.links.annaeherungsstreckeM} / ${b.rechts.annaeherungsstreckeM}`);

/** La place du plan de voies sur la feuille (17.11.2026, le propriétaire devant les feuilles de la maison :
 *  « tout ce qui est fait sur le schéma doit être superposé sur le Lageplan ») : toute la zone de dessin,
 *  de l'en-tête à la remarque. Le plan y garde ses proportions, centré ; le schéma synthétique ne se
 *  dessine plus que sans plan. */
export const LAGEPLAN = Object.freeze({ links: 19, rechts: 823, oben: 109, hoehe: 156 });
/** Où la maison pose ses symboles sur le plan quand personne ne les a déplacés : en parts de la largeur
 *  et de la hauteur du plan (postes aux deux bouts, Warngeber de part et d'autre, Zentrale au milieu). */
export const LAGEPLAN_ORTE = Object.freeze({ zfs_links: { x: 0.07, y: 0.42 }, wg_links: { x: 0.36, y: 0.42 }, zp: { x: 0.5, y: 0.42 }, wg_rechts: { x: 0.64, y: 0.42 }, zfs_rechts: { x: 0.93, y: 0.42 } });
/** Hauteur d'un symbole sur le plan (points), et sa largeur par rapport à sa hauteur (symbolBilder.js). */
export const SYMBOL_MASS = Object.freeze({ zfs: { hoehe: 42, verhaeltnis: 87 / 147 }, wg: { hoehe: 34, verhaeltnis: 82 / 128 }, zp: { hoehe: 32, verhaeltnis: 92 / 125 }, td: { hoehe: 16, verhaeltnis: 1 } });

/** La largeur d'une ligne de l'étiquette sous un poste (« ZFS … », « km … »). */
const PERSON_BREITE = 84;

/** Découpe un texte en lignes qui tiennent dans `max`. Les sauts de ligne voulus restent. */
export function umbrechen(text, max, size, fett, messen) {
  const aus = [];
  for (const absatz of String(text || "").split("\n")) {
    let zeile = "";
    for (const wort of absatz.split(/\s+/).filter(Boolean)) {
      const probe = zeile ? `${zeile} ${wort}` : wort;
      if (zeile && messen(probe, size, fett) > max) { aus.push(zeile); zeile = wort; } else zeile = probe;
    }
    aus.push(zeile);
  }
  return aus;
}

/**
 * @param {object} blatt     une feuille de planen()
 * @param {(text:string,size:number,fett:boolean)=>number} messen  largeur d'un texte, en points
 * @param {object} optionen  { nr, von, status, planer:{firma,name,datum}, pruefer:{…} }
 * @returns {{elemente:Array, ueberlaeufe:Array<{feld:string,text:string}>}}
 */
/** La légende du dessin : ce que vaut le symbole posé au Beginn der Annäherungsstrecke. */
const LEGENDE = Object.freeze({
  handschalter: W_LEGENDE_HFE,
  technisch: W_LEGENDE_TD,
  posten: W_LEGENDE_SIPO,
});

/** Le nom d'une voie de pleine ligne tel que le Vordruck l'écrit (« 5102-1 / VzG-Strecke: … Gleis der freien
 *  Strecke von A nach B ») ne tient pas dans une case de la feuille : on garde le numéro et le sens
 *  (« 5102-1, von A nach B »), comme les feuilles de la maison. Tout autre nom reste tel quel. */
export const kurzGleis = (name) => (name == null ? name : String(name).replace(/\s*\/\s*VzG-Strecke:.*?\bGleis der freien Strecke\s+/, ", ").replace(/,\s*$/, ""));

export function blattPlan(blatt, messen, optionen = {}) {
  const el = [];
  const ueberlaeufe = [];
  const rect = (x, y, w, h, mehr = {}) => el.push({ t: "rect", x, y, w, h, ...mehr });
  const linie = (x1, y1, x2, y2, mehr = {}) => el.push({ t: "linie", x1, y1, x2, y2, ...mehr });
  const text = (wert, x, y, { size = 8, fett = false, anker = "l", farbe = "schwarz", max = null, feld = null, hoch = false } = {}) => {
    const s = String(wert ?? "");
    if (!s) return;
    let g = size;
    if (max != null) {
      while (g > KLEINSTE_SCHRIFT && messen(s, g, fett) > max) g -= 0.5;
      if (messen(s, g, fett) > max) {
        // Avant de couper : deux lignes à la plus petite taille, autour de la
        // ligne de base (un long nom de gare ou de voie reste lisible en entier).
        const zwei = umbrechen(s, max, g, fett, messen);
        if (zwei.length === 2 && zwei.every((z) => messen(z, g, fett) <= max)) {
          // `hoch` : la seconde ligne reste sur la ligne de base, la première monte (ce qui est écrit dessous reste libre).
          el.push({ t: "text", text: zwei[0], x, y: hoch ? y - g * 1.1 : y - g * 0.5, size: g, fett, anker, farbe });
          el.push({ t: "text", text: zwei[1], x, y: hoch ? y : y + g * 0.55, size: g, fett, anker, farbe });
          return;
        }
        // Même à la plus petite taille le texte ne tient pas : il est coupé,
        // jamais écrit par-dessus la case voisine, et le débordement est rendu
        // pour que l'écran le montre au planificateur.
        ueberlaeufe.push({ feld: feld || s.slice(0, 24), text: s });
        let kurz = s;
        while (kurz.length > 1 && messen(`${kurz}…`, g, fett) > max) kurz = kurz.slice(0, -1);
        el.push({ t: "text", text: `${kurz}…`, x, y, size: g, fett, anker, farbe });
        return;
      }
    }
    el.push({ t: "text", text: s, x, y, size: g, fett, anker, farbe });
  };
  /** Une case : cadre, fond gris au besoin, texte centré. */
  const zelle = (x, y, w, h, wert, o = {}) => {
    rect(x, y, w, h, { fill: o.grau ? "grau" : null, strich: o.strich ?? 0.8 });
    const size = o.size ?? 8;
    const anker = o.anker || "m";
    const tx = anker === "m" ? x + w / 2 : anker === "r" ? x + w - 3 : x + 3;
    text(wert, tx, y + h / 2 + size * 0.35, { ...o, size, anker, max: w - 5 });
  };
  const absatz = (wert, x, y, max, { size = 7, fett = false, farbe = "schwarz", zeilen = 3, anker = "l", feld = null } = {}) => {
    const z = umbrechen(wert, max, size, fett, messen);
    if (z.length > zeilen) ueberlaeufe.push({ feld: feld || "absatz", text: String(wert) });
    z.slice(0, zeilen).forEach((s, i) => text(s, x, y + i * (size + 1.6), { size, fett, farbe, anker, max, feld }));
  };
  /** Le personnage de la feuille de la maison : poste avec émetteur (ZFS), debout au bord de la voie. */
  const bildEl = (art, x, y, w, h) => el.push({ t: "bild", art, x, y, w, h });
  /** Les lignes d'une étiquette de point d'enclenchement, la première en gras ; aucune ne dépasse `breite`. */
  const etikettReihen = (etikett, breite) => String(etikett || "").split("\n").flatMap((z, i) =>
    (messen(z, KLEINSTE_SCHRIFT, i === 0) > breite ? umbrechen(z, breite, KLEINSTE_SCHRIFT, i === 0, messen) : [z]).map((t) => [t, i === 0]));
  const person = (x, y, etikett, breite = PERSON_BREITE) => {
    // Le poste de la feuille de la maison : l'homme qui porte l'émetteur (symbolBilder.js), 24 points de haut.
    bildEl("zfs", x - 12 * SYMBOL_MASS.zfs.verhaeltnis, y - 1.5, 24 * SYMBOL_MASS.zfs.verhaeltnis, 24);
    // Un nom trop long pour une ligne prend SA ligne suivante : le km écrit dessous descend d'autant,
    // il n'est jamais recouvert (« ZFS Prellbock Gleis 22G109 » puis « km 71,320 »).
    for (const [i, [z, fett]] of etikettReihen(etikett, breite).entries()) {
      // Un fond blanc : l'étiquette reste lisible quand la première voie passe à sa hauteur.
      const b = Math.min(breite, messen(z, 5.2, fett)) + 3;
      rect(x - b / 2, y + 23.4 + i * 6, b, 5.6, { fill: "weiss", strich: 0 });
      text(z, x, y + 28 + i * 6, { size: 5.2, anker: "m", fett, max: breite, feld: "person" });
    }
  };
  const kasten = (x, y, an) => { rect(x, y, 9, 9, { strich: 1 }); if (an) text(AN, x + 4.5, y + 7.2, { size: 8, fett: true, anker: "m" }); };

  const [vonName, nachName] = blatt.vonNach || ["", ""];
  const entwurf = istEntwurf(optionen.status);
  // Une seule source pour toute la feuille : posé par planen() ; un plan figé avant se relit dans les réglages.
  const zentraleKm = blatt.zentraleKm ?? zentraleKmFuer(optionen, (optionen.nr || 1) - 1).km;
  const mitEinschaltung = blatt.blattArt !== "postenplan" && ["handschalter", "technisch"].includes(blatt.einschaltArt);
  const fahrwege = !mitEinschaltung ? [] : blatt.fahrwegPunkte || einschaltstellenVon(blatt, (optionen.nr || 1) - 1, optionen.handschalter, { werte: optionen.werte }).punkte;

  // ── Titre au-dessus du cadre ──
  const teil = optionen.von > 1 ? ` · Blatt ${optionen.nr} von ${optionen.von}` : "";
  text(`Projektierung zum Sicherungsplan Nr. ${blatt.sicherungsplanNr || ""}${teil}`, 15, 50, { size: 10, fett: true, max: 560, feld: "titel" });
  if (entwurf) text("ENTWURF – nicht geprüft", 827, 50, { size: 10, fett: true, anker: "r", farbe: "rot" });
  rect(15, 58, 812, 527, { strich: 1.6 });

  // ── En-tête : un côté, le centre, l'autre côté ──
  const seite = (xVon, xBeginn, xStrecke, name, s, wo) => {
    zelle(xVon, 58, 100, 24, "Von und Nach", { fett: true, size: 9 });
    zelle(wo === "l" ? xVon : xVon - 12, 82, 112, 24, name, { fett: true, size: 9, feld: `vonNach_${wo}` });
    zelle(xBeginn, 58, 75, 22, "Beginn der AS", { fett: true, size: 8 });
    rect(xBeginn, 80, 75, 13, { strich: 0.8 });
    text("km:", xBeginn + 3, 90, { size: 8, fett: true });
    text(kmText(s.beginnKm), xBeginn + 47, 90, { size: 8, anker: "m" });
    zelle(xStrecke, 58, 84, 22, "Annäherungsstrecke", { fett: true, size: 8 });
    zelle(xStrecke, 80, 84, 13, `${s.annaeherungsstreckeM} m`, { size: 8.5 });
  };
  seite(15, 136, 220, vonName, blatt.links, "l");
  seite(727, 631, 538, nachName, blatt.rechts, "r");
  zelle(316, 58, 210, 13, "Auftragsort / Betriebsstelle", { fett: true, size: 8.5 });
  zelle(316, 71, 210, 12, [blatt.auftragsort, blatt.auftragsort === AUFTRAGSORT_FREIE_STRECKE ? blatt.strecke : null].filter(Boolean).join(" · "), { size: 8, feld: "auftragsort" });
  zelle(316, 83, 210, 11, "Arbeitsstellenausdehnung", { fett: true, size: 8 });
  zelle(316, 94, 210, 12, `${zahlText(blatt.ausdehnungM)} m`, { size: 8.5 });

  // ── Le plan de voies du Sicherungsplan, dans toute la zone de dessin, comme sur la feuille de la maison ──
  // Les symboles de la maison (poste avec émetteur, Warngeber, Zentrale) sont posés DESSUS, chacun avec
  // son km : ce que le schéma synthétique montrait est ici sur le vrai plan. Sans plan, le schéma reste.
  const lp = optionen.lageplan && optionen.lageplan.breite > 0 && optionen.lageplan.hoehe > 0 ? optionen.lageplan : null;
  if (lp) {
    const k = Math.min((LAGEPLAN.rechts - LAGEPLAN.links) / lp.breite, LAGEPLAN.hoehe / lp.hoehe);
    const w = lp.breite * k; const h = lp.hoehe * k;
    const x = (LAGEPLAN.links + LAGEPLAN.rechts) / 2 - w / 2; const y = LAGEPLAN.oben + (LAGEPLAN.hoehe - h) / 2;
    el.push({ t: "hintergrund", x, y, w, h });
    if (mitEinschaltung) {
      const td = blatt.einschaltArt === "technisch";
      const orte = { ...LAGEPLAN_ORTE, ...(lp.orte || {}) };
      // Une étiquette : fond blanc, pour rester lisible sur les voies du plan.
      const etikett = (cx, oben, zeilen) => zeilen.filter(Boolean).forEach((z, i) => {
        const fett = i === 0; const size = fett ? 6.5 : 5.2;
        const b = messen(z, size, fett) + 3;
        rect(cx - b / 2, oben + i * 6.6, b, 6.2, { fill: "weiss", strich: 0 });
        text(z, cx, oben + 5 + i * 6.6, { size, fett, anker: "m" });
      });
      const symbol = (art, id, zeilen) => {
        const o = orte[id]; const m = SYMBOL_MASS[art];
        const sh = Math.min(m.hoehe, h * 0.5); const sw = sh * m.verhaeltnis;
        // Le symbole et son étiquette restent dans le cadre de la zone de dessin, même posés au bord du plan.
        const cx = Math.min(LAGEPLAN.rechts - sw / 2 - 2, Math.max(LAGEPLAN.links + sw / 2 + 2, x + o.x * w));
        const oben = Math.min(LAGEPLAN.oben + LAGEPLAN.hoehe - sh - 1 - zeilen.filter(Boolean).length * 6.6, Math.max(LAGEPLAN.oben, y + o.y * h - sh / 2));
        if (art === "td") rect(cx - 4, oben + sh / 2 - 4, 8, 8, { fill: "rot", strich: 0.6 });
        else bildEl(art, cx - sw / 2, oben, sw, sh);
        etikett(cx, oben + sh + 0.8, zeilen);
      };
      const kmZeile = (km) => (km == null ? null : `km ${kmText(km)}`);
      symbol(td ? "td" : "zfs", "zfs_links", [td ? "TD" : "ZFS", kmZeile(blatt.links.beginnKm)]);
      symbol(td ? "td" : "zfs", "zfs_rechts", [td ? "TD" : "ZFS", kmZeile(blatt.rechts.beginnKm)]);
      // Le km sous « WG » est la limite du Warnbereich. Une chaîne plus courte que la zone n'a pas d'appareil à
      // chaque limite : la troisième ligne le dit, sinon la feuille contredirait l'Aufstellplan.
      const kette = warngeberStandorte(blatt.kmKlein, blatt.kmGross, (blatt.warngeber || {}).gesamt, (blatt.warngeber || {}).abstandM);
      const wgLage = kette.fehler || kette.deckt ? null : blatt.wanderndeBaustelle ? "wandert mit" : "Lage: Aufstellplan";
      symbol("wg", "wg_links", ["WG", kmZeile(blatt.links.km), wgLage]);
      symbol("wg", "wg_rechts", ["WG", kmZeile(blatt.rechts.km), wgLage]);
      symbol("zp", "zp", ["ZP", kmZeile(zentraleKm)]);
      // Les itinéraires par aiguilles : dessinés là où le Lageplan les place ; les autres sont écrits, jamais tus.
      const ohneOrt = [];
      for (const p of fahrwege) {
        const name = `${td ? "TD" : "ZFS"} ${p.vonNach || p.name || ""}`.trim();
        const zeile = `km ${p.beginnKm == null ? LEER : kmText(p.beginnKm)}`;
        if (orte[`fahrweg_${p.fahrweg}`]) symbol(td ? "td" : "zfs", `fahrweg_${p.fahrweg}`, [name, zeile]);
        else ohneOrt.push(`${name} · ${zeile} (${p.seite === "rechts" ? nachName || "rechts" : vonName || "links"})`);
      }
      if (ohneOrt.length) {
        const liste = ["Weitere Einschaltstellen:", ...ohneOrt];
        const b = Math.min(330, Math.max(...liste.map((z, i) => messen(z, 6, i === 0)))) + 6;
        const oben = LAGEPLAN.oben + 2;
        rect(LAGEPLAN.links + 2, oben, b, liste.length * 7.4 + 3, { fill: "weiss", strich: 0.5 });
        liste.forEach((z, i) => text(z, LAGEPLAN.links + 5, oben + 7 + i * 7.4, { size: 6, fett: i === 0, max: b - 6, feld: "einschaltstelle" }));
      }
    }
  }

  // ── Le schéma des voies : seulement sans plan de voies ──
  const bild = lp ? null : schema(blatt, { x: 27, y: 112, w: 788, h: 150 });
  if (!bild) { /* le plan de voies tient la zone de dessin */ }
  else if (bild.fehler) text("Schema nicht darstellbar: km fehlt", 27 + 788 / 2, 190, { anker: "m", farbe: "rot" });
  else {
    for (const m of bild.marken) linie(m.x, bild.oben + 11, m.x, bild.achse.y - 4, { breite: 0.4, farbe: "dunkelgrau", gestrichelt: true });
    for (const g of bild.gleise) {
      linie(g.x0, g.y, g.x1, g.y, { breite: g.aufDiesemBlatt ? 1.8 : 0.9, farbe: g.status === "gesperrt" ? "dunkelgrau" : "schwarz", gestrichelt: g.status === "gesperrt" });
      text(kurzGleis(g.name), g.nameX, g.y - 0.5, { size: 6.5, fett: g.aufDiesemBlatt, max: g.nameBreite, feld: "gleisname", hoch: true });
      text(g.text, g.nameX, g.y + 6.5, { size: 5.5, farbe: g.aufDiesemBlatt ? "schwarz" : "dunkelgrau", fett: g.aufDiesemBlatt, max: g.nameBreite });
    }
    if (bild.zone.nebenDemGleis) text("Arbeitsstelle neben dem Gleis", bild.zone.nameX, bild.zone.y + 2, { size: 6.5, farbe: "rot" });
    linie(bild.zone.x0, bild.zone.y, bild.zone.x1, bild.zone.y, { breite: 4, farbe: "rot" });
    for (const a of bild.annaeherung) {
      linie(a.x0, a.y, a.x1, a.y, { breite: 1, farbe: "blau" });
      // Le nombre de mètres ne se coupe jamais : quand la place manque, c'est
      // le mot qui raccourcit.
      const platz = Math.max(20, Math.abs(a.x1 - a.x0) - 4);
      const wort = [`Annäherungsstrecke ${a.meter} m`, `AS ${a.meter} m`, `${a.meter} m`].find((w) => messen(w, 6.5, false) <= platz) || `${a.meter} m`;
      text(wort, (a.x0 + a.x1) / 2, a.y - 3, { size: 6.5, anker: "m", farbe: "blau", max: platz, feld: "annaeherung" });
    }
    text("Arbeitsstelle", (bild.zone.x0 + bild.zone.x1) / 2, bild.annaeherung[0].y - 3, { size: 6.5, anker: "m", farbe: "rot", max: Math.max(48, Math.abs(bild.zone.x1 - bild.zone.x0) - 4), feld: "arbeitsstelle" });
    linie(bild.achse.x0, bild.achse.y, bild.achse.x1, bild.achse.y, { breite: 0.8 });
    for (const m of bild.marken) {
      linie(m.x, bild.achse.y - 4, m.x, bild.achse.y + 4, { breite: 0.8 });
      if (m.label) text(`km ${m.label}`, m.labelX, bild.achse.y + 12, { size: 6.5, anker: "m", fett: m.art === "beginn_as" });
    }
    // Zone courte sur l'axe : les deux Warngeber s'écartent de la Zentrale au lieu de la recouvrir
    // (leur trait de km, lui, reste à sa place).
    const zentrale = bild.symbole.find((s) => s.art === "zentrale");
    for (const s of bild.symbole) {
      const b = s.art === "zentrale" ? 34 : 20;
      const sx = s.art === "warngeber" && zentrale ? (s.x <= zentrale.x ? Math.min(s.x, zentrale.x - 27) : Math.max(s.x, zentrale.x + 27)) : s.x;
      rect(sx - b / 2, s.y, b, 11, { fill: s.art === "posten" ? "weiss" : "gelb", strich: 0.8 });
      text(s.art === "zentrale" ? "ZP" : s.kuerzel, sx, s.y + 8, { size: 6.5, fett: true, anker: "m" });
    }
    // Les personnages au Beginn der AS : un par point d'enclenchement, itinéraires par aiguilles compris (weichen.js).
    if (mitEinschaltung) {
      const posten = bild.symbole.filter((s) => s.art === "posten");
      const td = blatt.einschaltArt === "technisch";
      [["links", posten[0], vonName, 1], ["rechts", posten[posten.length - 1], nachName, -1]].forEach(([seite, s, name, innen]) => {
        if (!s) return;
        const punkte = [{ vonNach: name, beginnKm: blatt[seite].beginnKm }, ...fahrwege.filter((p) => p.seite === seite)];
        // Chaque point a sa colonne, entre le Beginn et le Warngeber de son côté : les étiquettes se rangent côte à
        // côte et se resserrent quand il y en a beaucoup ; un personnage ne se pose pas sur « WG ».
        const wg = bild.symbole.filter((q) => q.art === "warngeber")[seite === "links" ? 0 : 1];
        const platz = Math.abs((wg ? wg.x : (posten[0].x + posten[posten.length - 1].x) / 2) - s.x) - 40;
        const spalte = Math.max(34, Math.min(PERSON_BREITE + 4, platz / Math.max(1, punkte.length - 1)));
        const breite = spalte - 4;
        punkte.forEach((p, k) => {
          const x = s.x + innen * (16 + k * spalte);
          const etikett = `${td ? "TD" : "ZFS"}${p.vonNach ? ` ${p.vonNach}` : p.name ? ` ${p.name}` : ""}\nkm ${p.beginnKm == null ? LEER : kmText(p.beginnKm)}`;
          if (td) { rect(x - 3, bild.oben + 6, 6, 6, { fill: "rot", strich: 0.6 }); for (const [i, [z, fett]] of etikettReihen(etikett, breite).entries()) text(z, x, bild.oben + 20 + i * 6, { size: 5.2, anker: "m", fett, max: breite, feld: "person" }); }
          else person(x, bild.oben - 4, etikett, breite);
        });
      });
    }
  }

  // ── Remarque sous le dessin ──
  rect(27, 268, 420, 40, { strich: 0.8 });
  absatz(blatt.bemerkung, 31, 278, 412, { size: 7, fett: true, zeilen: 4, feld: "bemerkung" });
  const legende = LEGENDE[blatt.blattArt === "postenplan" ? "posten" : blatt.einschaltArt] || W_LEGENDE_OFFEN;
  // La légende du schéma ne vaut que pour lui : avec le plan de voies, les symboles portent leur nom et leur km.
  if (!lp) absatz(legende, 455, 278, 355, { size: 6.5, zeilen: 4, farbe: "dunkelgrau", feld: "legende" });
  else {
    // Chaque symbole tracé est nommé, et la légende dit combien sont vraiment à leur place.
    const td = blatt.einschaltArt === "technisch";
    const wer = td ? "TD = technische Detektion am Beginn der Annäherungsstrecke" : "ZFS = Sicherungsposten mit Handschalter (HFE) am Beginn der Annäherungsstrecke";
    const gesetzt = Object.keys(LAGEPLAN_ORTE).filter((id) => lp.orte && lp.orte[id]).length;
    const lage = gesetzt === Object.keys(LAGEPLAN_ORTE).length ? "Die Symbole stehen dort, wo sie im Lageplan eingezeichnet wurden."
      : gesetzt ? "Eingezeichnete Symbole stehen an ihrem Ort, die übrigen schematisch: Es gilt der angeschriebene Kilometer."
        : "Die Symbole sind schematisch in den Lageplan eingetragen, nicht lagerichtig: Es gilt der angeschriebene Kilometer.";
    absatz(mitEinschaltung ? `${LEGENDE_LAGEPLAN} (Anlage, Seite ${lp.seite}): ${wer}, WG = Warngeber, ZP = Zentrale. ${lage}`
      : `${LEGENDE_LAGEPLAN} (Anlage, Seite ${lp.seite}): ohne eingezeichnete Symbole. ${blatt.blattArt === "postenplan" ? "Die Standorte der Sicherungsposten stehen im Postenplan." : "Die Einschaltung ist noch nicht festgelegt."}`,
    455, 278, 355, { size: 6.5, zeilen: 4, farbe: "dunkelgrau", feld: "legende" });
  }

  // ── ATWS Konfiguration ──
  const R0 = 327;
  const H = 11;
  rect(27, 316, 478, 141, { strich: 1.4 });
  zelle(27, 316, 478, 11, "ATWS Konfiguration", { fett: true, size: 8.5 });
  // Les deux désignations de voie prennent toute la largeur : ce sont les
  // textes les plus longs de la feuille.
  const breit = (i, label, wert) => {
    text(label, 199, R0 + i * H + 8, { size: 8, anker: "r", max: 168, feld: label });
    zelle(202, R0 + i * H, 303, H, oderStrich(wert), { grau: true, size: 7.5, anker: "l", feld: label });
  };
  // `platz` : la largeur libre à gauche du libellé — il rétrécit plutôt que de mordre sur la case voisine.
  const halb = (xLabel, xWert, bWert, bEinheit, platz) => (i, label, wert, einheit) => {
    const y = R0 + i * H;
    text(label, xLabel, y + 8, { size: 8, anker: "r", max: platz, feld: label });
    if (einheit == null) zelle(xWert, y, bWert + bEinheit, H, oderStrich(wert), { grau: true, size: 7.5, feld: label });
    else { zelle(xWert, y, bWert, H, oderStrich(wert), { grau: true, size: 7.5, feld: label }); zelle(xWert + bWert, y, bEinheit, H, einheit, { size: 7.5 }); }
  };
  const links = halb(199, 202, 54, 30, 166);
  // À droite, le libellé commence après la case d'unité de la colonne de gauche (qui finit à 286).
  const rechts = halb(432, 435, 40, 30, 141);
  const wg = blatt.warngeber || {};
  breit(0, "Arbeitsgleisbereich:", kurzGleis(blatt.arbeitsgleisbereich));
  breit(1, "Gewarnt vor Fahrten in:", (blatt.schutzgleise || []).map(kurzGleis).join(" / "));
  links(2, "Baustellenbereich von:", kmText(blatt.links.km), "km");
  links(3, "bis:", kmText(blatt.rechts.km), "km");
  links(4, "Länge der Arbeitsbereiche:", zahlText(blatt.ausdehnungM), "m");
  links(5, "Annäherungsstrecke:", meterText(blatt), "m");
  links(6, "Räumzeit:", zahlText(blatt.raeumzeitS), "s");
  links(7, "Sicherheitszuschlag:", zahlText(blatt.zuschlagS), "s");
  links(8, "Störschallpegel:", blatt.stoerschallpegel, "dB(A)");
  text("Wandernde Baustelle:", 199, R0 + 9 * H + 8, { size: 8, anker: "r" });
  text("Ja", 206, R0 + 9 * H + 8, { size: 8 }); kasten(218, R0 + 9 * H + 1, blatt.wanderndeBaustelle === true);
  text("Nein", 238, R0 + 9 * H + 8, { size: 8 }); kasten(260, R0 + 9 * H + 1, blatt.wanderndeBaustelle === false);
  // L'endroit écrit à la main pour cette feuille passe devant le km saisi ailleurs.
  const ortVonHand = Boolean(blatt.eingaben && blatt.eingaben.zentraleOrt);
  rechts(2, "Aufbauort der Zentrale:", zentraleKm != null && !ortVonHand ? `km ${kmText(zentraleKm)}` : blatt.zentrale);
  // Une ligne par sens, nommée par le repère « Von und Nach » ; le nombre est celui de la feuille calculée.
  const jeRi = (seite) => (wg[seite] && wg[seite].anzahl != null ? wg[seite].anzahl : wg.jeRichtung);
  rechts(3, `Anz Warngeber in Richtung ${vonName || "links"}:`, oderStrich(zahlText(jeRi("links"))), "Stück");
  rechts(4, `Anz Warngeber in Richtung ${nachName || "rechts"}:`, oderStrich(zahlText(jeRi("rechts"))), "Stück");
  rechts(5, "Abstand der Warngeber:", zahlText(wg.abstandM), "m");
  // Les cases de « Art der Einschaltung » et de « Warnsignal » sont l'une sous l'autre, à la même abscisse.
  text("Art der Einschaltung:", 432, R0 + 6 * H + 8, { size: 8, anker: "r" });
  text("HFE", 438, R0 + 6 * H + 8, { size: 8 }); kasten(459, R0 + 6 * H + 1, blatt.einschaltung === EINSCHALTUNG_HFE);
  text("TD", 476, R0 + 6 * H + 8, { size: 8 }); kasten(490, R0 + 6 * H + 1, blatt.einschaltung === EINSCHALTUNG_TD);
  // « Warnsignal » : une case cochée, comme sur la feuille de la maison (jamais une valeur inventée : sans signal, un trait).
  text("Warnsignal:", 432, R0 + 7 * H + 8, { size: 8, anker: "r" });
  if (blatt.warnsignal) { text(blatt.warnsignal, 438, R0 + 7 * H + 8, { size: 8, max: blatt.warnsignal === WARNSIGNAL_WA2 ? 20 : 50, feld: "Warnsignal:" }); kasten(blatt.warnsignal === WARNSIGNAL_WA2 ? 459 : 490, R0 + 7 * H + 1, true); }
  else text(LEER, 438, R0 + 7 * H + 8, { size: 8 });
  rechts(8, "Warnsignalpegel bis:", zahlText(blatt.warnsignalpegelDbA), "dB(A)");
  linie(27, R0 + 10 * H, 505, R0 + 10 * H, { breite: 0.8 });
  text("Besonderheiten:", 199, R0 + 10 * H + 12, { size: 8, anker: "r" });
  absatz(oderStrich(blatt.besonderheiten), 204, R0 + 10 * H + 8, 297, { size: 6.5, farbe: "rot", zeilen: 2, feld: "besonderheiten" });

  // ── Angaben zur Projektierung ──
  rect(512, 316, 301, 141, { strich: 1.4 });
  zelle(512, 316, 301, 11, "Angaben zur Projektierung", { fett: true, size: 8.5 });
  zelle(512, 327, 125, 22, "Sicherungsplan Nr.:", { size: 9 });
  zelle(637, 327, 176, 22, blatt.sicherungsplanNr, { size: 13, feld: "sicherungsplanNr" });
  zelle(512, 349, 150, 22, "Gültig vom", { size: 9 });
  zelle(662, 349, 151, 22, "Gültig bis", { size: 9 });
  const vom = blatt.gueltigVom || {};
  const bis = blatt.gueltigBis || {};
  [["Datum:", vom.datum, bis.datum, 371], ["Uhrzeit:", vom.uhrzeit, bis.uhrzeit, 393]].forEach(([label, a, b, y]) => {
    zelle(512, y, 50, 22, label, { size: 8.5 }); zelle(562, y, 100, 22, oderStrich(a), { size: 9 });
    zelle(662, y, 50, 22, label, { size: 8.5 }); zelle(712, y, 101, 22, oderStrich(b), { size: 9 });
  });
  absatz(blatt.roteZeile, 662.5, 430, 292, { size: 8.5, farbe: "rot", anker: "m", zeilen: 3, feld: "roteZeile" });

  // ── Signatures : jamais fabriquées ──
  rect(27, 464, 478, 107, { strich: 1.4 });
  const spalten = [[100, 115, "Firma"], [215, 105, "Name"], [320, 75, "Datum"], [395, 110, "Unterschrift"]];
  for (const [x, w, titel] of spalten) zelle(x, 464, w, 11, titel, { size: 8 });
  const zeilen = [["Planer", optionen.planer], ["Planprüfer", optionen.pruefer], ["Montage / Funktionsprüfung", optionen.montage || null], ["TFA", optionen.tfa || null]];
  zeilen.forEach(([rolle, wer], i) => {
    const y = 475 + i * 24;
    zelle(27, y, 73, 24, rolle, { fett: true, size: rolle.length > 12 ? 6 : 8.5, feld: rolle });
    const w = wer || {};
    // « Firma » : la maison par défaut sur les lignes Planer et Planprüfer (17.11.2026) ; nom, date et signature ne sont jamais fabriqués.
    const firma = w.firma || (i < 2 ? FIRMA_VORGABE : "");
    [firma, w.name, w.datum, ""].forEach((v, k) => zelle(spalten[k][0], y, spalten[k][1], 24, v, { size: 8.5, feld: `${rolle}_${spalten[k][2]}` }));
    // La signature tracée dans l'app (une image), dans sa case ; sans elle la case reste vide.
    if (w.bild) el.push({ t: "signatur", bild: w.bild, x: spalten[3][0] + 4, y: y + 2, w: spalten[3][1] - 8, h: 20 });
  });
  rect(512, 464, 150, 107, { strich: 1.4 });
  rect(662, 464, 151, 107, { strich: 1.4 });
  text("Anschrift", 668, 474, { size: 8, fett: true });

  return { elemente: el, ueberlaeufe };
}
