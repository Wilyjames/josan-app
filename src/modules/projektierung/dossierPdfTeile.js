// ============================================================
//  PROJEKTIERUNG · LES PIÈCES DU DOSSIER EN PDF (calcul pur)
//
//  Demande du propriétaire (16.11.2026) : « tous les dessins » et tout le
//  dossier dans UN PDF. `dossierPdf.js` assemble ; ce fichier porte ce qui
//  s'assemble, et rien n'y touche à pdf-lib sauf le traceur du bas :
//
//    1. le texte que la police standard sait écrire (`druckText`) ;
//    2. les outils de mise en page : on MESURE avant d'écrire, comme
//       `blattPlan.js` — un texte trop long est réduit, replié ou coupé avec
//       « … », jamais écrit sur la case voisine, et ce qui a été coupé sort
//       dans `ueberlaeufe` ;
//    3. les pages que le dossier fabrique lui-même : page de garde,
//       Tabelle 3.1, Warnsystem, Feste Absperrung, autres Projektierungen,
//       journal des Hinweise, Rechenregeln, signatures. Chaque fonction
//       rend des pages = des listes d'éléments (rect, linie, text, pfad,
//       kreis), le vocabulaire de `blattPlan.js` un peu élargi ;
//    4. le traceur (`elementeZeichnen`), le seul endroit qui dessine.
//
//  Les feuilles existantes (Projektierungsblatt, Feste Absperrung, plan de
//  postes, Sh 2, Lf) ne sont PAS recodées ici : `dossierPdf.js` appelle leurs
//  fabricants et recopie leurs pages.
//
//  Rien n'est inventé : une valeur absente s'écrit « — », une règle sans
//  valeur « nicht festgelegt », une signature reste une case vide.
//
//  Le texte allemand imprimé vit ici (table W), comme dans
//  `blattWeitereWortlaut.js` : ce sont les mots d'un document, pas des
//  libellés d'écran.
// ============================================================
import { SEITE } from "./blattPlan.js";
import { kmSpanne, kmText } from "./schema.js";
import { PARAMETER } from "./regelwerk.js";
import { PARAMETER_WEITERE } from "./weitereProjektierungen.js";
import { GRENZEN_FELDER, QUELLEN, STANDARD_PROFIL, profilVon } from "./systeme.js";
import { GRENZE_WORT } from "./hinweisTextSysteme.js";
import { hinweisBezug, hinweisText } from "./hinweisText.js";
import { HINWEIS_ART, ZUSTAND, hinweisArt, hinweisSchluessel } from "./dossier.js";
import { STATUS_VOLLSTAENDIG, VOLLSTAENDIG_WORT } from "./ausgabeStatus.js";
import { ENTWURF, FUSS, ROLLE_PLANER, ROLLE_PRUEFER, ROLLE_SICHERUNGSAUFSICHT, SPALTE_DATUM, SPALTE_FIRMA, SPALTE_NAME, SPALTE_UNTERSCHRIFT } from "./blattWeitereWortlaut.js";

// ─────────────────────────────────────────────────────────────────────
//  1. Le texte que la police standard sait écrire
// ─────────────────────────────────────────────────────────────────────

/** Les signes de WinAnsi au-delà du Latin-1 (0x80 à 0x9F du codage). */
const WINANSI_OBEN = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
const ERSATZ = Object.freeze({
  "→": "->", "←": "<-", "↔": "<->", "≤": "<=", "≥": ">=", "≈": "ca.", "−": "-", "‐": "-", "‑": "-", "‒": "-", "―": "-",
  "′": "'", "″": "\"", "ł": "l", "Ł": "L", "đ": "d", "Đ": "D", "ı": "i", "ẞ": "SS",
});
// Les signes sans largeur, les espaces de toute sorte et les accents combinants : écrits par leur numéro, pour qu'aucun éditeur ne les avale.
const bereich = (...paare) => new RegExp(`[${paare.map(([von, bis]) => `\\u{${von.toString(16)}}-\\u{${bis.toString(16)}}`).join("")}]`, "gu");
const UNSICHTBAR = bereich([0xAD, 0xAD], [0x200B, 0x200F], [0x2060, 0x2060], [0xFE0E, 0xFE0F], [0xFEFF, 0xFEFF]);
const LEERRAUM = bereich([0x09, 0x0D], [0x1680, 0x1680], [0x2000, 0x200A], [0x2028, 0x2029], [0x202F, 0x202F], [0x205F, 0x205F], [0x3000, 0x3000]);
const AKZENTE = bereich([0x300, 0x36F]);
const schreibbar = (zeichen) => {
  const c = zeichen.codePointAt(0);
  return (c >= 0x20 && c <= 0x7E) || (c >= 0xA0 && c <= 0xFF) || WINANSI_OBEN.includes(zeichen);
};

/**
 * La police standard de pdf-lib ne connaît que WinAnsi : un signe hors de
 * ce jeu fait échouer la page entière. `druckbar` de `blatt.js` le remplace
 * par « ? » ; ici un NOM doit rester lisible (le journal dit qui a
 * acquitté) : une lettre accentuée hors Latin-1 garde sa lettre de base
 * (« Ş » → « S », « ł » → « l »), et seul ce qui n'a aucune lettre de base
 * (un pictogramme, une autre écriture) devient « ? ».
 */
export function druckText(text) {
  let aus = "";
  for (const zeichen of String(text ?? "").normalize("NFC").replace(UNSICHTBAR, "").replace(LEERRAUM, " ")) {
    if (schreibbar(zeichen)) { aus += zeichen; continue; }
    if (ERSATZ[zeichen] != null) { aus += ERSATZ[zeichen]; continue; }
    const basis = zeichen.normalize("NFKD").replace(AKZENTE, "");
    aus += basis && [...basis].every(schreibbar) ? basis : "?";
  }
  return aus;
}

// ─────────────────────────────────────────────────────────────────────
//  2. Les outils de mise en page
// ─────────────────────────────────────────────────────────────────────

export const FORMAT_QUER = SEITE;
export const FORMAT_HOCH = Object.freeze({ breite: SEITE.hoehe, hoehe: SEITE.breite });

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
/** Les couleurs du dessin à l'écran (LageplanZeichnung.jsx) : les mêmes, au signe près. */
export const PLAN_FARBEN = Object.freeze({ ROT: "#c00000", BLAU: "#0b5cad", DUNKEL: "#1a1a1a", GELB: "#f5c400", WEISS: "#ffffff" });
export const FARBEN = Object.freeze({
  schwarz: [0, 0, 0], rot: [0.8, 0, 0], blau: [0.05, 0.3, 0.7], grau: [0.86, 0.86, 0.86], hellgrau: [0.93, 0.93, 0.93],
  dunkelgrau: [0.4, 0.4, 0.4], gelb: [1, 0.85, 0.2], weiss: [1, 1, 1],
  planRot: hex(PLAN_FARBEN.ROT), planBlau: hex(PLAN_FARBEN.BLAU), planDunkel: hex(PLAN_FARBEN.DUNKEL), planGelb: hex(PLAN_FARBEN.GELB),
});

const KLEINSTE_SCHRIFT = 5;
const STRICH = "—";
const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const zahl = (v) => (v == null || v === "" ? STRICH : String(v).replace(".", ","));
const fest = (v, stellen) => (istZahl(v) ? v.toFixed(stellen).replace(".", ",") : STRICH);

/** Découpe un texte en lignes qui tiennent dans `max`. Un mot plus large que la colonne (une empreinte, une adresse) est coupé lettre à lettre. */
export function umbruch(text, max, size, fett, messen) {
  const aus = [];
  for (const absatz of String(text ?? "").split(/\r?\n/)) {
    let zeile = "";
    for (let wort of absatz.split(/\s+/).filter(Boolean)) {
      while (wort.length > 1 && messen(wort, size, fett) > max) {
        if (zeile) { aus.push(zeile); zeile = ""; }
        let n = wort.length - 1;
        while (n > 1 && messen(wort.slice(0, n), size, fett) > max) n -= 1;
        aus.push(wort.slice(0, n));
        wort = wort.slice(n);
      }
      const probe = zeile ? `${zeile} ${wort}` : wort;
      if (zeile && messen(probe, size, fett) > max) { aus.push(zeile); zeile = wort; } else zeile = probe;
    }
    aus.push(zeile);
  }
  return aus;
}

/** Les outils de tracé d'une page : ils posent des éléments, ils ne dessinent rien. Coordonnées depuis le coin haut gauche, en points. */
export function zeichner(messen) {
  const el = [];
  const ueberlaeufe = [];
  const rect = (x, y, w, h, mehr = {}) => { el.push({ t: "rect", x, y, w, h, ...mehr }); };
  const linie = (x1, y1, x2, y2, mehr = {}) => { el.push({ t: "linie", x1, y1, x2, y2, ...mehr }); };
  const pfad = (punkte, mehr = {}) => { if (punkte.length > 1) el.push({ t: "pfad", punkte, ...mehr }); };
  const kreis = (x, y, r, mehr = {}) => { el.push({ t: "kreis", x, y, r, ...mehr }); };
  const text = (wert, x, y, { size = 8, fett = false, anker = "l", farbe = "schwarz", max = null, feld = null, halo = null } = {}) => {
    const s = String(wert ?? "");
    if (!s) return;
    let g = size;
    let aus = s;
    if (max != null) {
      while (g > KLEINSTE_SCHRIFT && messen(s, g, fett) > max) g -= 0.5;
      if (messen(s, g, fett) > max) {
        ueberlaeufe.push({ feld: feld || s.slice(0, 24), text: s });
        while (aus.length > 1 && messen(`${aus}…`, g, fett) > max) aus = aus.slice(0, -1);
        aus = `${aus}…`;
      }
    }
    el.push({ t: "text", text: aus, x, y, size: g, fett, anker, farbe, ...(halo ? { halo } : {}) });
  };
  return { el, ueberlaeufe, rect, linie, pfad, kreis, text };
}

/** Titre, mention ENTWURF et cadre : les mêmes places que sur les feuilles de la maison ; le cadre s'arrête plus haut, pour le pied de page. */
export function kopfzeile(z, kopf, format = FORMAT_QUER) {
  z.text(kopf.titel, 15, 50, { size: 10, fett: true, max: format.breite - 30 - (kopf.entwurf ? 150 : 0), feld: "titel" });
  if (kopf.entwurf) z.text(ENTWURF, format.breite - 15, 50, { size: 10, fett: true, anker: "r", farbe: "rot" });
  z.rect(15, 58, format.breite - 30, format.hoehe - 81, { strich: 1.6 });
}

/** Le pied de page d'une page fabriquée ici : ce qu'est le document à gauche, « Seite x von y » à droite. */
export function fussElemente(messen, format, links, rechts) {
  const z = zeichner(messen);
  z.text(links, 15, format.hoehe - 11, { size: 6.5, farbe: "dunkelgrau", max: format.breite - 130, feld: "fuss" });
  z.text(rechts, format.breite - 15, format.hoehe - 11, { size: 6.5, anker: "r", farbe: "dunkelgrau" });
  return z.el;
}

const INNEN = Object.freeze({ x: 27, w: 788, oben: 72, unten: 562 });

/**
 * Le fil d'une partie : des titres, des paragraphes, des paires et des
 * tableaux qui coulent d'une page à la suivante. L'en-tête d'un tableau se
 * répète en haut de chaque page.
 * @param {(text:string,size:number,fett:boolean)=>number} messen
 * @param {{titel:string, entwurf:boolean}} kopf
 */
export function seitenBauer(messen, kopf) {
  const seiten = [];
  const ueberlaeufe = [];
  let z = null;
  let y = 0;
  const neueSeite = () => { z = zeichner(messen); seiten.push(z); kopfzeile(z, kopf); y = INNEN.oben; };
  const platz = (h) => { if (!z || y + h > INNEN.unten) neueSeite(); };
  const zh = (size) => size + 2.4;

  // Le dernier titre posé : un tableau qui ne tient plus sous lui l'emmène sur la page suivante.
  let letzterTitel = null;
  function ueberschrift(text) {
    platz(40);
    if (y > INNEN.oben) y += 6;
    const start = z.el.length;
    z.text(text, INNEN.x, y + 9, { size: 9.5, fett: true, max: INNEN.w, feld: "ueberschrift" });
    z.linie(INNEN.x, y + 12.5, INNEN.x + INNEN.w, y + 12.5, { breite: 0.6, farbe: "dunkelgrau" });
    y += 19;
    letzterTitel = { neu: () => ueberschrift(text), z, start, ende: z.el.length, y };
  }
  /** Un sous-titre (gras, 8,5 pt) qui reste, lui aussi, avec le tableau qu'il annonce. */
  function zwischentitel(text) {
    const size = 8.5;
    platz(zh(size) + 3);
    const start = z.el.length;
    z.text(text, INNEN.x, y + size, { size, fett: true, max: INNEN.w, feld: "zwischentitel" });
    y += zh(size) + 3;
    letzterTitel = { neu: () => zwischentitel(text), z, start, ende: z.el.length, y };
  }
  /** Un titre suivi directement de `h` points qui ne tiennent plus : le titre passe à la page suivante. */
  function titelMitnehmen(h) {
    const t = letzterTitel;
    if (!t || t.z !== z || t.y !== y || y + h <= INNEN.unten || t.ende !== z.el.length) return;
    z.el.splice(t.start, t.ende - t.start);
    neueSeite();
    t.neu();
  }

  function absatz(text, { size = 8, fett = false, farbe = "schwarz", einzug = 0, nach = 3 } = {}) {
    for (const zeile of umbruch(text, INNEN.w - einzug, size, fett, messen)) {
      platz(zh(size));
      z.text(zeile, INNEN.x + einzug, y + size, { size, fett, farbe });
      y += zh(size);
    }
    y += nach;
  }

  function paare(zeilen, { bLabel = 210, size = 8 } = {}) {
    for (const [label, wert] of zeilen) {
      const links = umbruch(label, bLabel - 8, size, false, messen);
      const rechts = umbruch(wert == null || wert === "" ? STRICH : wert, INNEN.w - bLabel, size, true, messen);
      const h = Math.max(links.length, rechts.length) * zh(size) + 1.5;
      platz(h);
      links.forEach((s, i) => z.text(s, INNEN.x, y + size + i * zh(size), { size, farbe: "dunkelgrau" }));
      rechts.forEach((s, i) => z.text(s, INNEN.x + bLabel, y + size + i * zh(size), { size, fett: true }));
      y += h;
    }
    y += 3;
  }

  /** Une case : un texte, ou plusieurs morceaux empilés ({text, farbe, fett, size}). */
  const stuecke = (zelle, size) => (Array.isArray(zelle) ? zelle : [zelle]).filter((s) => s != null && s !== "")
    .map((s) => (typeof s === "object" ? { size, ...s, text: String(s.text ?? "") } : { size, text: String(s) })).filter((s) => s.text);

  /**
   * @param {Array<{titel:string, w:number|null, anker?:"l"|"m"|"r"}>} spalten  une seule largeur peut manquer : elle prend le reste
   * @param {Array<Array>} zeilen
   */
  function tabelle(spalten, zeilen, { size = 7.5, feld = "tabelle" } = {}) {
    const rest = INNEN.w - spalten.reduce((s, c) => s + (c.w || 0), 0);
    const breiten = spalten.map((c) => c.w || Math.max(40, rest));
    const xs = breiten.map((_, i) => INNEN.x + breiten.slice(0, i).reduce((a, b) => a + b, 0));
    const titel = spalten.map((c, i) => umbruch(c.titel, breiten[i] - 6, size, true, messen));
    const kopfH = Math.max(...titel.map((t) => t.length)) * zh(size) + 4;
    const kopfReihe = () => {
      spalten.forEach((c, i) => {
        z.rect(xs[i], y, breiten[i], kopfH, { fill: "grau", strich: 0.6 });
        titel[i].forEach((s, k) => z.text(s, xs[i] + 3, y + size + 1 + k * zh(size), { size, fett: true }));
      });
      y += kopfH;
    };
    const voll = INNEN.unten - INNEN.oben - kopfH;
    const zellenVon = (zeile) => spalten.map((c, i) => stuecke(zeile[i], size).map((s) => ({ ...s, zeilen: umbruch(s.text, breiten[i] - 6, s.size, Boolean(s.fett), messen) })));
    const hoeheVon = (zellen) => Math.max(zh(size), ...zellen.map((zelle) => zelle.reduce((h, s) => h + s.zeilen.length * zh(s.size), 0))) + 4;
    // Le titre, l'en-tête et la première ligne restent ensemble.
    const erste = zeilen.length ? Math.min(hoeheVon(zellenVon(zeilen[0])), voll) : 0;
    titelMitnehmen(kopfH + erste);
    platz(kopfH + Math.max(24, erste));
    kopfReihe();
    for (const zeile of zeilen) {
      const zellen = zellenVon(zeile);
      let h = hoeheVon(zellen);
      if (h > voll) { ueberlaeufe.push({ feld, text: String(zeile[0] ?? "") }); h = voll; }
      if (y + h > INNEN.unten) { neueSeite(); kopfReihe(); }
      zellen.forEach((zelle, i) => {
        z.rect(xs[i], y, breiten[i], h, { strich: 0.6 });
        let cy = y + 1.5;
        const anker = spalten[i].anker || "l";
        const tx = anker === "m" ? xs[i] + breiten[i] / 2 : anker === "r" ? xs[i] + breiten[i] - 3 : xs[i] + 3;
        for (const s of zelle) for (const text of s.zeilen) {
          if (cy + zh(s.size) > y + h + 0.01) break;
          z.text(text, tx, cy + s.size, { size: s.size, fett: Boolean(s.fett), farbe: s.farbe || "schwarz", anker });
          cy += zh(s.size);
        }
      });
      y += h;
    }
    y += 6;
  }

  return {
    ueberschrift, zwischentitel, absatz, paare, tabelle, platz,
    abstand: (h) => { y += h; },
    /** Pour une mise en page à la main (signatures) : les outils de la page courante et la place du fil. */
    hand: (h) => { platz(h); const oben = y; y += h; return { z, y: oben }; },
    fertig: () => { if (!seiten.length) neueSeite(); return { seiten: seiten.map((s) => ({ format: FORMAT_QUER, elemente: s.el })), ueberlaeufe: [...ueberlaeufe, ...seiten.flatMap((s) => s.ueberlaeufe)] }; },
  };
}

// ─────────────────────────────────────────────────────────────────────
//  3. Le Wortlaut imprimé
// ─────────────────────────────────────────────────────────────────────

export const W = Object.freeze({
  DOSSIER: "Projektierungsdossier",
  ZUM_PLAN: "zum Sicherungsplan Nr.",
  FUSS_DOSSIER: "Projektierungsdossier zum Sicherungsplan Nr.",
  SEITE_VON: (x, y) => `Seite ${x} von ${y}`,
  VERSION: "Version",
  ERZEUGT: "erzeugt am",
  JA: "ja", NEIN: "nein", OFFEN: "offen",
  ARBEITSGLEIS: "Arbeitsgleis", NACHBARGLEIS: "Nachbargleis",
  LINKS: "links", RECHTS: "rechts",

  // ── Page de garde ──
  D_NR: "Sicherungsplan Nr.", D_BETRA: "Betra Nr.", D_ORT: "Betriebsstelle / Strecke", D_ARBEITEN: "Art der Arbeiten", D_GLEISE: "Gleise",
  D_VOM: "Gültig vom", D_BIS: "Gültig bis", D_ZUSTAND: "Zustand", D_VERSION: "Version", D_PLANER: "Planer", D_PRUEFER: "Planprüfer",
  D_FIRMA: "Sicherungsunternehmen", D_DATEI: "Datei des Sicherungsplans", D_GEAENDERT: "Dossier zuletzt geändert", D_ERZEUGT: "PDF erzeugt am",
  D_FREIE_STRECKE: "Freie Strecke",
  D_ZUR_PRUEFUNG: "zur Planprüfung gegeben am", D_GEPRUEFT_AM: "geprüft am", D_NICHT_GEPRUEFT: "noch nicht geprüft", D_PRUEFER_OFFEN: "Bestätigung durch Unterschrift (siehe Unterschriften)",
  D_INHALT: "Inhalt", D_SEITE: "Seite", D_SEITEN: "Seiten", D_NICHT_ENTHALTEN: "Nicht enthalten",
  D_FESTGESCHRIEBEN: "Die Berechnung ist seit der Planprüfung festgeschrieben: Ausgegeben wird, was geprüft wurde.",
  D_ENTWURF: "Dieses Dossier ist nicht geprüft. Die Berechnung kann sich bis zur Planprüfung noch ändern.",
  D_VOLLSTAENDIG: "Die Planung ist abgeschlossen: Alle Hinweise sind geklärt oder quittiert. Die Planprüfung bestätigt der Planprüfer mit seiner Unterschrift.",
  D_OHNE_PLAN: "Der Sicherungsplan selbst ist nicht Teil dieses Dossiers.",
  ZUSTAND: Object.freeze({
    [ZUSTAND.ENTWURF]: "Entwurf – nicht geprüft", [ZUSTAND.ZUR_PRUEFUNG]: "zur Planprüfung gegeben – nicht geprüft",
    [ZUSTAND.GEPRUEFT]: "geprüft", [ZUSTAND.EXPORTIERT]: "geprüft und ausgegeben", [STATUS_VOLLSTAENDIG]: VOLLSTAENDIG_WORT,
  }),

  // ── Tabelle 3.1 ──
  T_TITEL: "Tabelle 3.1 · Ermittlung der Annäherungsstrecken",
  T_NOETIG: "Für diesen Plan ist eine Projektierung nötig.", T_NICHT_NOETIG: "Für diesen Plan ist keine Projektierung nötig.",
  T_BERECHNET: "Aus dem gelesenen Sicherungsplan, den Eingaben des Planers und den Rechenregeln dieses Dossiers neu berechnet.",
  T_FEST: "Stand der Planprüfung: Die Werte sind festgeschrieben.",
  T_KM: "km von – bis", T_V: "Geschwindigkeit aus 2.9 [km/h]",
  T_REIHEN: Object.freeze([
    ["sperrung", "Sperrung"], ["festeAbsperrung", "Feste Absperrung"], ["raeumzeit", "Räumzeit [s]"], ["zuschlag", "Sicherheitszuschlag [s]"],
    ["frist", "Sicherheitsfrist [s]"], ["annaeherungsstrecke", "Annäherungsstrecke [m]"], ["signal", "Warnsignal"], ["arbeitsunterbrechung", "Arbeitsunterbrechung"],
  ]),
  T_ABSCHNITT3: "Angaben für Abschnitt 3 des Sicherungsplans",
  T_A3: Object.freeze([["3.1", "3.1"], ["3.2", "3.2"], ["3.4", "3.4"], ["3.5", "3.5"], ["3.6", "3.6"], ["3.7", "3.7"], ["3.8", "3.8"], ["anlagen", "Anlagen"]]),
  T_EINGABEN: "Eingaben des Planers (nicht aus dem Sicherungsplan gelesen)",
  T_E_GLEIS: "Gleis", T_E_ANGABE: "Angabe", T_E_WERT: "Wert", T_E_VON: "eingegeben von", T_E_AM: "am",
  FELD: Object.freeze({
    vArbeitKmh: "Geschwindigkeit aus 2.9 [km/h]", vZulKmh: "Zulässige Geschwindigkeit aus 2.8 [km/h]", kmVon: "von km", kmBis: "bis km",
    massnahme: "Sicherungsmaßnahme (Nummer)", raeumzeitS: "Räumzeit [s]",
  }),

  // ── Warnsystem ──
  S_TITEL: "Warnsystem und Stückliste",
  S_BLATT: "Gewarnt vor Fahrten in", S_SYSTEM: "Warnsystem", S_OHNE_HERSTELLER: "ohne Hersteller (keine Grenzen geprüft)",
  S_EINSCHALTUNG: "Einschaltung", S_WARNSIGNAL: "Warnsignal", S_AS: "Annäherungsstrecke links / rechts",
  S_KEINE_LISTE: "Für dieses Blatt wird keine Stückliste berechnet.",
  S_GERAET: "Gerät", S_ANZAHL: "Anzahl", S_ANGABE: "Angabe",
  S_ZENTRALE: "Zentrale", S_WARNGEBER: "Warngeber", S_ABSTAND: "Abstand", S_FUNK: "Funk", S_KABEL: "Kabel",
  S_AUFSTELLREGEL: "nach Aufstellregel der DB", S_EINSCHALTSTELLE: "Einschaltstelle", S_BIS_ZENTRALE: "bis zur Zentrale",
  S_HANDSCHALTER: "Handschalter", S_DETEKTOREN: "Zugdetektoren", S_DETEKTOR_OFFEN: "Zugdetektor nicht gewählt", S_SENDER: "Sender",
  S_AUSSCHALTSTELLEN: "Ausschaltstellen", S_REPEATER: "Repeater", S_KABEL_M: "Kabel [m]", S_KABEL_HINWEIS: "geometrische Länge, ohne Reserve",
  S_GRENZEN: "Grenzen des Systems und ihre Quellen", S_GRENZE: "Grenze des Systems", S_WERT: "Wert", S_QUELLE: "Quelle",
  S_GRENZE_OFFEN: "keine öffentliche Quelle, siehe Betriebsanleitung",
  S_GRENZEN_KEINE: "Ohne gewähltes System werden keine Grenzen geprüft.",
  S_FREIGABE: "Freigabe", S_FREIGABE_JA: "in der DB-Liste der bahntechnisch freigegebenen Komponenten geführt",
  S_VERMERK: Object.freeze({ bis_zu: "bis zu", zirka: "ca.", ueblich: "üblich", abgelesen: "aus Diagramm abgelesen", abgeleitet: "abgeleitet" }),
  S_KETTEN: "Ausschaltung einzelner ATWS-Ketten (Abschnitt 2.12)",
  S_ANLAGE3: "Anlage 3 (Einweisung in die Abschaltung von ATWS-Ketten) ist beizufügen.",
  S_36: "Abschnitt 3.6: Kennzeichnung der Warnbereichsgrenzen", S_36_OFFEN: "noch nicht eingetragen",
  EINSCHALTUNG: Object.freeze({ handschalter: "Sicherungsposten mit Handschalter (HFE)", technisch: "technische Detektion (TD)", posten: "Sicherungsposten ohne Warnsystem" }),

  // ── Feste Absperrung ──
  FA_TITEL: "Feste Absperrung · Übersicht",
  FA_GLEIS: "Nachbargleis", FA_KM: "km von – bis", FA_LAENGE: "Länge [m]", FA_ELEMENTE: "Elemente", FA_PFOSTEN: "Pfosten",
  FA_HOEHE: "Mindesthöhe über Schienenoberkante [m]", FA_REGEL: "Regelabstand zur Gleismitte [m]", FA_MIN: "Mindestabstand [m]",
  FA_IST: "Abstand zur Gleismitte, eingetragen [m]", FA_OEFFNUNGEN: "Öffnungen",
  FA_BLAETTER: "Die Blätter zur Festen Absperrung folgen auf den nächsten Seiten.",

  // ── Autres Projektierungen ──
  WE_TITEL: "Weitere Projektierungen · Übersicht",
  WE_RAUM: "Gefahrenbereich und Sicherheitsraum",
  WE_GLEIS: "Gleis", WE_V: "v [km/h]", WE_GEFAHR: "Gefahrenbereich [m]", WE_SEITLICH: "Seitlicher Gleisbereich: ist / soll [m]",
  WE_BREITE: "Arbeitsbreite: ist / Platz [m]", WE_RAUM_AB: "Sicherheitsraum ab Gleismitte: ist / mindestens [m]", WE_PRUEFUNG: "Prüfung",
  WE_ERFUELLT: "erfüllt", WE_NICHT_ERFUELLT: "nicht erfüllt", WE_NICHT_GEPRUEFT: "offen (Angabe fehlt)",
  WE_GLEISBEREICH: "Gleisbereich", WE_ARBEITSBREITE: "Arbeitsbreite", WE_SICHERHEITSRAUM: "Sicherheitsraum",
  WE_VERSICHERTE: "Versicherte an der Arbeitsstelle",
  WE_POSTEN: "Postenpläne", WE_POSTEN_FUER: "Postenplan für", WE_AUSSEN: "Außenposten", WE_ZWISCHEN: "Zwischenposten",
  WE_INNEN: "Sicherungsposten an der Arbeitsstelle", WE_UEBERWACHUNG: "Überwachungsposten", WE_GESAMT: "Posten gesamt",
  WE_UEBERWACHUNG_TITEL: "Überwachungsposten",
  WE_ASP: "Absperrposten", WE_ASP_FUER: "Absperrposten für", WE_ASP_VERS: "Versicherte", WE_ASP_JE: "Versicherte je Posten", WE_ASP_ANZAHL: "Absperrposten",
  WE_SH2: "Signale am gesperrten Gleis (Sh 2)", WE_SH2_GLEIS: "Gesperrtes Gleis", WE_SH2_VON: "Sperrung von [km]", WE_SH2_BIS: "Sperrung bis [km]",
  WE_SH2_KLEIN: "Sh 2 am kleinen Kilometer", WE_SH2_GROSS: "Sh 2 am großen Kilometer",
  WE_OL: "Oberleitung", WE_OL_SCHUTZ: "Schutzabstand zur Oberleitung", WE_OL_KV: "Nennspannung", WE_OL_AUS: "Oberleitung ausgeschaltet",
  WE_OL_ABSCHNITT: "Schaltabschnitt", WE_OL_EL6: "El 6", WE_OL_ERDUNG: "Erdungen", WE_VORSCHLAG: "Vorschlag",
  WE_TUNNEL: "Tunnel", WE_TUNNEL_KM: "Tunnel von – bis", WE_TUNNEL_BETROFFEN: "Arbeitsstelle im Tunnel oder in dessen Nähe",
  WE_TUNNEL_NISCHEN: "Nischen oder Sicherheitsraum vorhanden", WE_SFS: "Schnellfahrstrecke", WE_UNTERBRECHUNG: "Arbeitsunterbrechung bei Fahrten",
  WE_HG: "Geschwindigkeit über 200 km/h", WE_HG_VMAX: "Höchste Geschwindigkeit", WE_HG_NGL: "Geschwindigkeit im Nachbargleis",
  WE_WEG: "Weg zur Arbeitsstelle (Abschnitt 2.11)",
  WE_BLAETTER: "Die Blätter (Postenplan, Signale am gesperrten Gleis) folgen auf den nächsten Seiten.",

  // ── Journal des Hinweise ──
  H_TITEL: "Hinweise und Quittungen",
  H_KEINE: "Keine Hinweise zu diesem Plan.",
  H_NR: "Nr.", H_ART: "Art", H_HINWEIS: "Hinweis", H_QUITTUNG: "Quittung: wer, wann, Bemerkung",
  H_ART_WORT: Object.freeze({ [HINWEIS_ART.SPERREND]: "muss korrigiert werden", [HINWEIS_ART.ZU_QUITTIEREN]: "zu quittieren", [HINWEIS_ART.INFO]: "zur Kenntnis" }),
  H_SPERREND: "nicht quittierbar: muss korrigiert werden", H_OFFEN: "noch nicht quittiert", H_INFO: "keine Quittung nötig",
  H_QUITTIERT: "quittiert von", H_OHNE_BEMERKUNG: "ohne Bemerkung", H_BEMERKUNG: "Bemerkung:",
  H_SUMME: (n, sperrend, zu, quittiert, info) => `${n} Hinweise: ${sperrend} müssen korrigiert werden, ${zu} sind zu quittieren (davon ${quittiert} quittiert), ${info} zur Kenntnis.`,
  H_VERWAIST: "Quittungen zu Hinweisen, die die Berechnung nicht mehr ausgibt",

  // ── Rechenregeln ──
  R_TITEL: "Rechenregeln und ihre Quellen",
  R_EINLEITUNG: "Jede Regel hat einen Standardwert und eine Quelle. Aufgeführt ist der Wert, mit dem dieses Dossier gerechnet wurde, und woher er stammt.",
  R_DOSSIER: "Einstellungen des Dossiers",
  R_KM_ABSTEIGEND: "Im Lageplan fallen die Kilometer von links nach rechts",
  R_EINSCHALTUNG: "Einschaltung, wenn die BzS sie offen lässt", R_NICHT_GEWAEHLT: "nicht gewählt",
  R_ALLGEMEIN: "Annäherungsstrecke, Warnung, Feste Absperrung, Lf-Signalisierung",
  R_WEITERE: "Weitere Projektierungen",
  R_REGEL: "Regel", R_WERT: "Wert", R_GRENZEN: "Grenzen der Regel", R_HERKUNFT: "Herkunft", R_QUELLE: "Quelle",
  R_NICHT_FESTGELEGT: "nicht festgelegt (wird eingegeben)",
  R_MIND: "mindestens", R_HOECHST: "höchstens",
  R_HERKUNFT_WORT: Object.freeze(["Standard", "Vorgabe des Hauses", "aus dem Plan gelesen", "im Dossier eingestellt"]),
  R_HERKUNFT_WEITERE: Object.freeze(["Standard", "Vorgabe des Hauses", "im Dossier eingestellt"]),
  WAHL: Object.freeze({
    tabelle: "nach amtlicher Tabelle", stufe: "nächste Geschwindigkeitsstufe, dann Formel", formel: "genaue Geschwindigkeit, Formel",
    durchgehend: "auf der ganzen Annäherungsstrecke", arbeitsstelle: "nur an der Arbeitsstelle (Langsamfahrstelle)",
    aufstellregel: "nach Aufstellregel (Länge durch Abstand, aufgerundet, plus 1 je Kette)", haus: "nach Vorgabe des Hauses (Länge durch Abstand)",
  }),

  // ── Signatures ──
  U_TITEL: "Unterschriften",
  U_ROLLE: "Rolle",
  U_STAND: (nr, version, zustand) => `Projektierung zum Sicherungsplan Nr. ${nr} · Version ${version} · ${zustand}`,
  U_REGEL: "Die Person, die die Planung durchführt, darf nicht die Planprüfung durchführen (Vordruck 132.0118V10).",
  U_NICHT_ERZEUGT: "Namen und Daten stammen aus dem Dossier. Unterschriften werden nicht erzeugt: Die Felder bleiben für die eigenhändige Unterschrift frei.",
});

/** Le nom imprimé de chaque paramètre de `regelwerk.js`. Un paramètre sans nom sort sous sa clé : il n'est jamais passé sous silence. */
export const REGEL_WORT = Object.freeze({
  sicherheitszuschlagS: "Sicherheitszuschlag",
  raeumzeitNglS: "Räumzeit im Nachbargleis",
  raeumzeitAglS: "Räumzeit im gewarnten Arbeitsgleis",
  raeumzeitMaxSipoS: "Höchste Räumzeit mit Sicherungsposten im nicht gesperrten Arbeitsgleis",
  raeumzeitMaxAtwsS: "Höchste Räumzeit mit ATWS im nicht gesperrten Arbeitsgleis",
  fristMinUeberwachungspostenS: "Kleinste Sicherheitsfrist mit Überwachungsposten",
  fristMaxUeberwachungspostenS: "Größte Sicherheitsfrist mit Überwachungsposten",
  fristMinBisDreiVersicherteS: "Kleinste Sicherheitsfrist bei bis zu drei Versicherten",
  asVerfahren: "Ermittlung der Annäherungsstrecke",
  stufeKmh: "Geschwindigkeitsstufe",
  laVerfahren: "Herabgesetzte Geschwindigkeit gilt",
  maschinenWarnanlageM: "Verlängerung der Annäherungsstrecke im nicht gesperrten Gleis",
  maschineneigeneWarnanlage: "Maschineneigene Warnanlage im nicht gesperrten Gleis (Verlängerung)",
  handschalterVerlaengerung: "Handschalter im nicht gesperrten Gleis (Verlängerung)",
  vMaxAbsperrpostenKmh: "Höchste Geschwindigkeit im Nachbargleis mit Absperrposten",
  vMaxAglNichtGesperrtKmh: "Höchste Geschwindigkeit im nicht gesperrten Arbeitsgleis",
  abstandWarngeberM: "Abstand der Warngeber", abstandWarngeberMaschineM: "Abstand der Warngeber auf Maschinen",
  warngeberJeRichtungMin: "Warngeber je Richtung, mindestens",
  warngeberZaehlung: "Zählung der Warngeber",
  warnsignalpegelDbA: "Warnsignalpegel",
  warnsignalUeberStoerschallDb: "Warnsignal über dem Störschall, mindestens",
  faHoeheMinM: "Feste Absperrung: Mindesthöhe über Schienenoberkante",
  faElementLaengeM: "Feste Absperrung: Länge eines Elements",
  faPfostenAbstandM: "Feste Absperrung: Abstand der Pfosten",
  faUeberstandM: "Feste Absperrung: Überstand je Seite",
  lfBremswegM: "Lf-Signalisierung: Bremsweg der Strecke",
  lfEndeVersatzM: "Lf-Signalisierung: Versatz des Signals Lf 3 hinter dem Ende",
});

/** Le nom imprimé de chaque paramètre de `weitereProjektierungen.js`. */
export const REGEL_WORT_WEITERE = Object.freeze({
  sicherheitsraumNebenGleisM: "Sicherheitsraum neben dem Gleis: Mindestbreite",
  sicherheitsraumZwischenGleisenM: "Sicherheitsraum zwischen Gleisen: Mindestbreite",
  sicherheitsraumHoeheM: "Sicherheitsraum: Mindesthöhe",
  sicherheitsraumLueGrenzeM: "Sicherheitsraum: Abstand zur Gleismitte, unter dem Lü-Sendungen zu prüfen sind",
  faReduzierungM: "Feste Absperrung: Reduzierung des seitlichen Gleisbereichs",
  faAbstandMinM: "Feste Absperrung: Mindestabstand zur Gleismitte",
  faHolmMaxM: "Feste Absperrung: größte Holmlänge",
  faVMaxOhneWarnungKmh: "Feste Absperrung ohne Warnung: höchste Geschwindigkeit im Nachbargleis",
  faVMaxKmh: "Feste Absperrung: höchste Geschwindigkeit im Nachbargleis",
  faGleisabstandMinGbmM: "Feste Absperrung mit Gleisbaumaschinen: kleinster Gleisabstand",
  faMobilFelderMin: "Feste Absperrung: Felder, mindestens",
  absperrpostenGleisbereichM: "Absperrposten: seitlicher Gleisbereich, mindestens",
  absperrpostenVersicherteJePosten: "Absperrposten: Versicherte je Posten",
  zwischenpostenMaxNichtGesperrt: "Zwischenposten je Richtung im nicht gesperrten Arbeitsgleis, höchstens",
  innenpostenMaxNichtGesperrt: "Sicherungsposten an der Arbeitsstelle im nicht gesperrten Arbeitsgleis, höchstens",
  innenpostenLaengePraxisM: "Länge der Arbeitsstelle, über der ein Sicherungsposten an der Arbeitsstelle zu prüfen ist",
  postenVerbindungM: "Reichweite der Sicht- und Hörverbindung zwischen Posten",
  sh2SicherheitsabstandM: "Sh 2: Sicherheitsabstand vor der Sperrgrenze",
  querungFristMinS: "Gleisquerung: kleinste Sicherheitsfrist",
  kleingruppeMax: "Bis zu drei Versicherte: höchste Anzahl",
  kleingruppeFristMinS: "Bis zu drei Versicherte: kleinste Sicherheitsfrist",
  kleingruppeRaeumzeitMaxS: "Bis zu drei Versicherte: größte Räumzeit",
  kleingruppeVMaxKmh: "Bis zu drei Versicherte: höchste Geschwindigkeit",
  tunnelVMaxNglKmh: "Tunnel ohne Nischen: höchste Geschwindigkeit im Nachbargleis",
  tunnelSfsVMaxNglKmh: "Tunnel an Schnellfahrstrecken: höchste Geschwindigkeit im Nachbargleis",
  sfsGrenzeKmh: "Schnellfahrstrecke: zulässige Geschwindigkeit über",
  sfsNglOhneUnterbrechungMaxKmh: "Schnellfahrstrecke: Nachbargleis ohne Arbeitsunterbrechung bis",
  oberleitungNennspannungKV: "Oberleitung: Nennspannung",
  erdungsgarniturenAnzahl: "Oberleitung: Anzahl der Erdungsgarnituren",
});

// ─────────────────────────────────────────────────────────────────────
//  4. Les pages du dossier
//
//  `ctx` : { dossier, plan, modell, firma, haus, kopf:{nummer, entwurf},
//            blattAngaben, datum, zeitText(iso), datumText(iso) }
// ─────────────────────────────────────────────────────────────────────

/** L'état de ce qui sort (ausgabeStatus.js) ; sans lui, celui du dossier. */
const standVon = (ctx) => (ctx.kopf && ctx.kopf.status) || (ctx.dossier && ctx.dossier.zustand) || ZUSTAND.ENTWURF;
const titelVon = (ctx, teil) => ({ titel: `${teil} · ${W.D_NR} ${ctx.kopf.nummer || ""}`.trim(), entwurf: ctx.kopf.entwurf });
const zelle = (v) => (v == null || v === "" || v === "gestrichen" ? STRICH : String(v).replace(".", ","));

/** « ngl1 » → « Nachbargleis 1 » ; tout autre nom reste tel quel. */
export function gleisWort(schluessel) {
  const m = /^(agl|ngl)(\d+)$/.exec(String(schluessel || ""));
  return m ? `${m[1] === "agl" ? W.ARBEITSGLEIS : W.NACHBARGLEIS} ${m[2]}` : String(schluessel || "");
}
const gleisVoll = (schluessel, name) => [gleisWort(schluessel), name && name !== schluessel ? name : null].filter(Boolean).join(" · ");
const schluesselVon = (g) => `${g.art}${g.nr}`;

/** Où se trouve le chantier, comme sur la feuille : la Betriebsstelle, ou « Freie Strecke » et la ligne. */
export function ortText(modell) {
  const erstes = (modell && modell.abschnitte1 && modell.abschnitte1[0]) || {};
  return erstes.ort === "freie_strecke" ? [W.D_FREIE_STRECKE, erstes.strecke].filter(Boolean).join(" · ") : [erstes.betriebsstelle, erstes.strecke].filter(Boolean).join(" · ");
}

/**
 * La page de garde. Toujours une seule page : ce qui ne tient pas est coupé et signalé.
 * @param {{teile:Array<{titel:string, seite:number, seiten:number}>, fehlend:Array<{titel:string, grund:string}>}} inhalt
 */
export function deckblattSeiten(ctx, messen, inhalt) {
  const z = zeichner(messen);
  const { dossier, modell } = ctx;
  kopfzeile(z, titelVon(ctx, W.DOSSIER));
  z.text(W.DOSSIER, 40, 100, { size: 22, fett: true });
  z.text(`${W.ZUM_PLAN} ${ctx.kopf.nummer || STRICH}`, 40, 122, { size: 13, max: 380, feld: "nummer" });

  const kopf = (modell && modell.kopf) || {};
  const erstes = (modell && modell.abschnitte1 && modell.abschnitte1[0]) || {};
  const zeit = (d) => (d ? [d.datum, d.uhrzeit].filter(Boolean).join(" ") : null);
  const letzte = (aktion) => [...(dossier.spur || [])].reverse().find((s) => s.aktion === aktion);
  const abgabe = letzte("zur_pruefung");
  const planer = dossier.planer ? [dossier.planer.name, abgabe && dossier.zustand !== ZUSTAND.ENTWURF ? `${W.D_ZUR_PRUEFUNG} ${ctx.datumText(abgabe.zeit)}` : null].filter(Boolean).join(" · ") : null;
  const pruefer = dossier.pruefer ? [dossier.pruefer.name, dossier.pruefer.zeit ? `${W.D_GEPRUEFT_AM} ${ctx.datumText(dossier.pruefer.zeit)}` : null].filter(Boolean).join(" · ") : standVon(ctx) === STATUS_VOLLSTAENDIG ? W.D_PRUEFER_OFFEN : W.D_NICHT_GEPRUEFT;
  const datei = dossier.datei ? [dossier.datei.name, dossier.datei.sha256 ? `SHA-256 ${dossier.datei.sha256}` : null].filter(Boolean).join(" · ") : null;
  const zeilen = [
    [W.D_NR, kopf.nummer || dossier.nummer], [W.D_BETRA, kopf.betra], [W.D_ORT, ortText(modell)], [W.D_ARBEITEN, erstes.arbeiten],
    [W.D_GLEISE, ((modell && modell.gleise) || []).map((g) => gleisVoll(schluesselVon(g), g.name)).join("\n")],
    [W.D_VOM, zeit(kopf.inKraft)], [W.D_BIS, zeit(kopf.ausserKraft)],
    [W.D_ZUSTAND, W.ZUSTAND[standVon(ctx)] || W.ZUSTAND[ZUSTAND.ENTWURF]], [W.D_VERSION, dossier.version != null ? String(dossier.version) : null],
    [W.D_PLANER, planer], [W.D_PRUEFER, pruefer], [W.D_FIRMA, ctx.firma], [W.D_DATEI, datei],
    [W.D_GEAENDERT, dossier.geaendert ? ctx.zeitText(dossier.geaendert) : null], [W.D_ERZEUGT, ctx.datum],
  ];
  const UNTEN = 520;
  let y = 146;
  for (const [label, wert] of zeilen) {
    const rechts = umbruch(wert == null || wert === "" ? STRICH : wert, 262, 8.5, true, messen);
    const h = rechts.length * 11 + 3;
    if (y + h > UNTEN) { z.ueberlaeufe.push({ feld: label, text: String(wert ?? "") }); continue; }
    z.text(label, 40, y + 8.5, { size: 8.5, farbe: "dunkelgrau", max: 128, feld: label });
    rechts.forEach((s, i) => z.text(s, 172, y + 8.5 + i * 11, { size: 8.5, fett: true }));
    y += h;
  }

  // ── Sommaire ──
  const X = 452;
  const B = 357;
  z.rect(X, 84, B, 436, { strich: 1 });
  z.rect(X, 84, B, 14, { fill: "grau", strich: 1 });
  z.text(W.D_INHALT, X + 6, 94, { size: 9, fett: true });
  z.text(W.D_SEITE, X + B - 6, 94, { size: 9, fett: true, anker: "r" });
  let iy = 112;
  for (const t of inhalt.teile) {
    const seite = t.seiten > 1 ? `${t.seite} – ${t.seite + t.seiten - 1}` : String(t.seite);
    z.text(t.titel, X + 6, iy, { size: 9, max: B - 90, feld: "inhalt" });
    z.text(seite, X + B - 6, iy, { size: 9, fett: true, anker: "r" });
    z.linie(X + 6, iy + 3.5, X + B - 6, iy + 3.5, { breite: 0.3, farbe: "grau" });
    iy += 15;
  }
  if (inhalt.fehlend.length) {
    iy += 8;
    z.text(W.D_NICHT_ENTHALTEN, X + 6, iy, { size: 8, fett: true, farbe: "dunkelgrau" });
    iy += 12;
    for (const f of inhalt.fehlend) {
      const zeilenF = umbruch(`${f.titel}: ${f.grund}`, B - 12, 7.5, false, messen);
      if (iy + zeilenF.length * 9.5 > 516) { z.ueberlaeufe.push({ feld: "nicht_enthalten", text: f.titel }); continue; }
      zeilenF.forEach((s, i) => z.text(s, X + 6, iy + i * 9.5, { size: 7.5, farbe: "dunkelgrau" }));
      iy += zeilenF.length * 9.5 + 2;
    }
  }

  // ── Ce que le lecteur doit savoir avant de tourner la page ──
  const vermerk = [ctx.kopf.entwurf ? W.D_ENTWURF : standVon(ctx) === STATUS_VOLLSTAENDIG ? W.D_VOLLSTAENDIG : W.D_FESTGESCHRIEBEN, W.D_OHNE_PLAN, FUSS];
  vermerk.forEach((s, i) => z.text(s, 40, 536 + i * 11, { size: 8, fett: i === 0, farbe: i === 0 && ctx.kopf.entwurf ? "rot" : "schwarz", max: 770, feld: "vermerk" }));
  return { seiten: [{ format: FORMAT_QUER, elemente: z.el }], ueberlaeufe: z.ueberlaeufe };
}

/** La Tabelle 3.1 recalculée, les réponses de l'Abschnitt 3, et les saisies du planificateur qui y entrent. */
export function tabelle31Seiten(ctx, messen) {
  const { dossier, plan, modell } = ctx;
  const b = seitenBauer(messen, titelVon(ctx, W.T_TITEL));
  const gleise = (modell && modell.gleise) || [];
  const spalten31 = plan.tabelle31 || [];
  b.absatz(plan.projektierungNoetig ? W.T_NOETIG : W.T_NICHT_NOETIG, { fett: true, size: 9 });
  b.absatz(ctx.kopf.entwurf || standVon(ctx) === STATUS_VOLLSTAENDIG ? W.T_BERECHNET : W.T_FEST, { farbe: "dunkelgrau" });
  const JE_SEITE = 6;
  for (let von = 0; von < Math.max(1, spalten31.length); von += JE_SEITE) {
    const teil = spalten31.slice(von, von + JE_SEITE);
    const w = Math.floor((INNEN.w - 190) / Math.max(1, teil.length));
    const gleisVon = (s) => gleise.find((g) => schluesselVon(g) === s.gleis) || {};
    b.tabelle(
      [{ titel: "", w: 190 }, ...teil.map((s) => ({ titel: [gleisWort(s.gleis), s.name].filter(Boolean).join("\n"), w, anker: "m" }))],
      [
        [W.T_KM, ...teil.map((s) => { const g = gleisVon(s); return kmSpanne(g.kmVon, g.kmBis, STRICH); })],
        [W.T_V, ...teil.map((s) => zelle(gleisVon(s).vArbeitKmh))],
        ...W.T_REIHEN.map(([feld, wort]) => [wort, ...teil.map((s) => (feld === "annaeherungsstrecke" ? { text: zelle(s[feld]), fett: true } : zelle(s[feld])))]),
      ],
      { size: 8, feld: "tabelle31" },
    );
  }
  const a3 = plan.abschnitt3 || {};
  b.ueberschrift(W.T_ABSCHNITT3);
  b.paare(W.T_A3.map(([k, wort]) => [wort, a3[k]]), { bLabel: 60 });

  const eingaben = Object.entries(dossier.korrekturen || {}).flatMap(([gleis, je]) => Object.entries(je || {}).map(([feld, k]) => ({ gleis, feld, ...k })));
  if (eingaben.length) {
    b.ueberschrift(W.T_EINGABEN);
    b.tabelle(
      [{ titel: W.T_E_GLEIS, w: 150 }, { titel: W.T_E_ANGABE, w: 230 }, { titel: W.T_E_WERT, w: 90, anker: "r" }, { titel: W.T_E_VON, w: null }, { titel: W.T_E_AM, w: 120 }],
      eingaben.map((e) => [gleisWort(e.gleis), W.FELD[e.feld] || e.feld, e.feld === "kmVon" || e.feld === "kmBis" ? kmText(e.wert) : zahl(e.wert), (e.von && e.von.name) || STRICH, e.zeit ? ctx.zeitText(e.zeit) : STRICH]),
      { feld: "eingaben" },
    );
  }
  return b.fertig();
}

const quelleText = (feld) => {
  const q = feld && (typeof feld.quelle === "string" ? QUELLEN[feld.quelle] : feld.quelle);
  return q ? [q.dokument, q.stand, feld.stelle].filter(Boolean).join(" · ") : "";
};

/** Le profil du système posé, comme `planen()` le résout : le profil de la maison d'abord, puis la liste de la DB. */
export function systemProfil(ctx) {
  const wahl = (ctx.dossier.optionen || {}).systemProfil;
  const haus = (ctx.haus && ctx.haus.systemProfile) || {};
  return profilVon(haus[wahl] || wahl || STANDARD_PROFIL);
}

/** Le système posé : par feuille d'avertissement sa liste de matériel, puis les limites du système avec leur source. */
export function warnsystemSeiten(ctx, messen) {
  const { plan, dossier } = ctx;
  const b = seitenBauer(messen, titelVon(ctx, W.S_TITEL));
  const profil = systemProfil(ctx);
  const profilName = profil && profil.hersteller ? `${profil.hersteller} · ${profil.baureihe}` : W.S_OHNE_HERSTELLER;
  for (const blatt of (plan.blaetter || []).filter((x) => x.blattArt === "warnsystem")) {
    const s = blatt.stueckliste;
    b.ueberschrift(`${W.S_BLATT}: ${(blatt.schutzgleise || []).join(" / ")}`);
    b.paare([
      [W.S_SYSTEM, blatt.system && blatt.system.hersteller ? `${blatt.system.hersteller} · ${blatt.system.baureihe}` : profilName],
      [W.S_EINSCHALTUNG, W.EINSCHALTUNG[blatt.einschaltArt] || null],
      [W.S_WARNSIGNAL, [blatt.warnsignal, blatt.warnsignalpegelDbA != null ? `${zahl(blatt.warnsignalpegelDbA)} dB(A)` : null].filter(Boolean).join(" · ")],
      [W.S_AS, `${zahl(blatt.links && blatt.links.annaeherungsstreckeM)} m / ${zahl(blatt.rechts && blatt.rechts.annaeherungsstreckeM)} m`],
    ]);
    if (!s) { b.absatz(W.S_KEINE_LISTE, { fett: true, farbe: "rot" }); continue; }
    const wg = s.warngeber || {};
    const technisch = blatt.einschaltArt === "technisch";
    b.tabelle([{ titel: W.S_GERAET, w: 220 }, { titel: W.S_ANZAHL, w: 70, anker: "r" }, { titel: W.S_ANGABE, w: null }], [
      [W.S_ZENTRALE, zahl(s.zentralen), ""],
      [W.S_WARNGEBER, zahl(wg.gesamt), [
        `${W.S_ABSTAND} ${zahl(wg.abstandM)} m`, wg.kabel > 0 && wg.funk > 0 ? `${W.S_FUNK} ${wg.funk} · ${W.S_KABEL} ${wg.kabel}` : null,
        wg.nachAufstellregel != null && wg.nachAufstellregel !== wg.gesamt ? `${W.S_AUFSTELLREGEL} ${wg.nachAufstellregel}` : null,
      ].filter(Boolean).join(" · ")],
      ...(s.einschaltstellen || []).map((e) => [`${W.S_EINSCHALTSTELLE} ${e.seite === "links" ? W.LINKS : W.RECHTS}`, "1", [
        e.km != null ? `km ${kmText(e.km)}` : null, e.entfernungZurZentraleM != null ? `${W.S_BIS_ZENTRALE}${e.entfernungHoechstens ? " höchstens" : ""} ${Math.round(e.entfernungZurZentraleM)} m` : null,
      ].filter(Boolean).join(" · ")]),
      s.handschalter > 0 ? [W.S_HANDSCHALTER, zahl(s.handschalter), ""] : null,
      technisch ? [W.S_DETEKTOREN, zahl(s.detektoren), s.detektor || W.S_DETEKTOR_OFFEN] : null,
      s.sender > 0 ? [W.S_SENDER, zahl(s.sender), ""] : null,
      s.ausschaltstellen && s.ausschaltstellen.anzahl > 0 ? [W.S_AUSSCHALTSTELLEN, zahl(s.ausschaltstellen.anzahl), ""] : null,
      s.repeater != null && s.repeater > 0 ? [W.S_REPEATER, zahl(s.repeater), ""] : null,
      s.kabel ? [W.S_KABEL_M, zahl(s.kabel.gesamtM ?? s.kabel.ketteM), W.S_KABEL_HINWEIS] : null,
    ].filter(Boolean), { size: 8, feld: "stueckliste" });
  }

  b.ueberschrift(W.S_GRENZEN);
  if (!profil || !profil.hersteller) b.absatz(W.S_GRENZEN_KEINE);
  else {
    const freigabe = profil.dbFreigabe && QUELLEN[profil.freigabeQuelle];
    b.paare([[W.S_SYSTEM, profilName], ...(freigabe ? [[W.S_FREIGABE, `${W.S_FREIGABE_JA} (${[freigabe.dokument, freigabe.stand].filter(Boolean).join(", ")})`]] : [])]);
    const grenzen = profil.grenzen || {};
    const belegt = Object.keys(GRENZEN_FELDER).filter((k) => grenzen[k] && grenzen[k].wert != null);
    const offen = Object.keys(GRENZEN_FELDER).filter((k) => !grenzen[k] || grenzen[k].wert == null);
    const wert = (g) => [W.S_VERMERK[g.vermerk] && g.vermerk !== "abgelesen" && g.vermerk !== "abgeleitet" && g.vermerk !== "ueblich" ? W.S_VERMERK[g.vermerk] : null,
      zahl(g.wert), g.einheit, ["abgelesen", "abgeleitet", "ueblich"].includes(g.vermerk) ? `(${W.S_VERMERK[g.vermerk]})` : null].filter(Boolean).join(" ");
    b.tabelle([{ titel: W.S_GRENZE, w: 230 }, { titel: W.S_WERT, w: 130, anker: "r" }, { titel: W.S_QUELLE, w: null }], [
      ...belegt.map((k) => [GRENZE_WORT[k] || k, { text: wert(grenzen[k]), fett: true }, quelleText(grenzen[k])]),
      ...offen.map((k) => [GRENZE_WORT[k] || k, STRICH, { text: W.S_GRENZE_OFFEN, farbe: "dunkelgrau" }]),
    ], { feld: "grenzen" });
  }

  const ketten = plan.kettenAusschaltung;
  if (ketten && ketten.anlage3) {
    b.ueberschrift(W.S_KETTEN);
    if (ketten.text) b.absatz(ketten.text);
    b.absatz(W.S_ANLAGE3, { fett: true });
    b.paare([[W.S_36, (dossier.optionen || {}).kennzeichnung36 || W.S_36_OFFEN]], { bLabel: 260 });
  }
  return b.fertig();
}

/** La Feste Absperrung en un tableau : les longueurs et les quantités de `planen()`, les écarts de `weitereVon()`. */
export function festeAbsperrungSeiten(ctx, messen, { mitBlaettern = false } = {}) {
  const { plan } = ctx;
  const b = seitenBauer(messen, titelVon(ctx, W.FA_TITEL));
  const weitere = (plan.weitere && plan.weitere.festeAbsperrungen) || [];
  b.tabelle(
    [{ titel: W.FA_GLEIS, w: null }, { titel: W.FA_KM, w: 96, anker: "r" }, { titel: W.FA_LAENGE, w: 52, anker: "r" }, { titel: W.FA_ELEMENTE, w: 56, anker: "r" },
      { titel: W.FA_PFOSTEN, w: 50, anker: "r" }, { titel: W.FA_HOEHE, w: 86, anker: "r" }, { titel: W.FA_REGEL, w: 76, anker: "r" },
      { titel: W.FA_MIN, w: 70, anker: "r" }, { titel: W.FA_IST, w: 80, anker: "r" }, { titel: W.FA_OEFFNUNGEN, w: 80 }],
    (plan.festeAbsperrungen || []).map((f) => {
      const p = weitere.find((x) => x.gleis === f.gleis) || {};
      const fehler = f.fehler || p.fehler;
      return [
        [{ text: gleisVoll(f.gleis, f.name) }, fehler ? { text: hinweisText(fehler), farbe: "rot" } : null],
        f.fehler ? STRICH : `${kmText(f.kmVon)} – ${kmText(f.kmBis)}`, { text: zahl(f.gesamtM), fett: true }, zahl(f.elemente), zahl(f.pfosten), fest(f.hoeheMinM, 2),
        fest(p.abstandRegelM, 2), fest(p.abstandMinM, 2), istZahl(p.abstandIstM) ? fest(p.abstandIstM, 2) : W.OFFEN,
        (p.oeffnungen || []).length ? p.oeffnungen.map((o) => `km ${kmText(o.km)}`).join(", ") : W.NEIN,
      ];
    }),
    { feld: "feste_absperrung" },
  );
  if (mitBlaettern) b.absatz(W.FA_BLAETTER, { farbe: "dunkelgrau" });
  return b.fertig();
}

const urteil = (ok) => (ok == null ? W.WE_NICHT_GEPRUEFT : ok ? W.WE_ERFUELLT : W.WE_NICHT_ERFUELLT);
const jaNein = (v) => (v == null ? W.OFFEN : v ? W.JA : W.NEIN);
const fehlerZelle = (code) => ({ text: hinweisText(code), farbe: "rot" });

/** Ce qui se projette en dehors de la feuille d'avertissement et ne figure sur aucune feuille : Gefahrenbereich, postes, Sh 2, caténaire, tunnel. */
export function weitereSeiten(ctx, messen, { mitBlaettern = false } = {}) {
  const w = ctx.plan.weitere || {};
  const b = seitenBauer(messen, titelVon(ctx, W.WE_TITEL));
  const paar = (ist, soll) => `${ist == null ? W.OFFEN : fest(ist, 2)} / ${soll == null ? STRICH : fest(soll, 2)}`;

  if ((w.raum || []).length) {
    b.ueberschrift(W.WE_RAUM);
    b.tabelle(
      [{ titel: W.WE_GLEIS, w: null }, { titel: W.WE_V, w: 50, anker: "r" }, { titel: W.WE_GEFAHR, w: 76, anker: "r" }, { titel: W.WE_SEITLICH, w: 96, anker: "r" },
        { titel: W.WE_BREITE, w: 86, anker: "r" }, { titel: W.WE_RAUM_AB, w: 110, anker: "r" }, { titel: W.WE_PRUEFUNG, w: 190 }],
      w.raum.map((r) => (r.fehler ? [gleisVoll(r.gleis, r.name), STRICH, STRICH, STRICH, STRICH, STRICH, fehlerZelle(r.fehler)] : [
        gleisVoll(r.gleis, r.name), zahl(r.vKmh), { text: fest(r.gefahrenbereichM, 2), fett: true }, paar(r.seitlich.istM, r.seitlich.sollM),
        paar(r.arbeitsbreite.istM, r.arbeitsbreite.platzM), paar(r.sicherheitsraum.istM, r.sicherheitsraum.mindestabstandGleismitteM),
        [`${W.WE_GLEISBEREICH}: ${urteil(r.seitlich.ok)}`, `${W.WE_ARBEITSBREITE}: ${urteil(r.arbeitsbreite.ok)}`, `${W.WE_SICHERHEITSRAUM}: ${urteil(r.sicherheitsraum.ok)}`],
      ])),
      { feld: "raum" },
    );
  }
  b.paare([[W.WE_VERSICHERTE, w.versicherte != null ? String(w.versicherte) : W.OFFEN]]);

  if ((w.postenplaene || []).length) {
    b.ueberschrift(W.WE_POSTEN);
    const n = (v) => (v == null ? W.OFFEN : String(v));
    b.tabelle(
      [{ titel: W.WE_POSTEN_FUER, w: null }, { titel: W.WE_AUSSEN, w: 80, anker: "r" }, { titel: W.WE_ZWISCHEN, w: 90, anker: "r" },
        { titel: W.WE_INNEN, w: 120, anker: "r" }, { titel: W.WE_UEBERWACHUNG, w: 110, anker: "r" }, { titel: W.WE_GESAMT, w: 80, anker: "r" }],
      w.postenplaene.map((p) => {
        const name = ((p.blatt && p.blatt.schutzgleise) || []).join(" / ");
        if (p.fehler) return [[name, fehlerZelle(p.fehler)], STRICH, STRICH, STRICH, STRICH, STRICH];
        const a = p.anzahl || {};
        return [name, n(a.aussenposten), n(a.zwischenposten), n(a.innenposten), n(a.ueberwachungsposten), { text: n(a.gesamt), fett: true }];
      }),
      { feld: "postenplaene" },
    );
  }
  if ((w.ueberwachung || []).length) {
    b.ueberschrift(W.WE_UEBERWACHUNG_TITEL);
    b.tabelle([{ titel: W.WE_GLEIS, w: null }, { titel: W.S_ANZAHL, w: 120, anker: "r" }],
      w.ueberwachung.map((u) => [gleisVoll(u.gleis, u.name), u.anzahl == null ? W.OFFEN : String(u.anzahl)]), { feld: "ueberwachung" });
  }
  if ((w.absperrposten || []).length) {
    b.ueberschrift(W.WE_ASP);
    b.tabelle(
      [{ titel: W.WE_ASP_FUER, w: null }, { titel: W.WE_ASP_VERS, w: 100, anker: "r" }, { titel: W.WE_ASP_JE, w: 130, anker: "r" }, { titel: W.WE_ASP_ANZAHL, w: 110, anker: "r" }],
      w.absperrposten.map((a) => (a.fehler ? [[gleisVoll(a.gleis, a.name), fehlerZelle(a.fehler)], STRICH, STRICH, STRICH]
        : [gleisVoll(a.gleis, a.name), zahl(a.versicherte), zahl(a.versicherteJePosten), { text: zahl(a.anzahl), fett: true }])),
      { feld: "absperrposten" },
    );
  }
  if ((w.sperrsignale || []).length) {
    b.ueberschrift(W.WE_SH2);
    const km = (s, ende) => { const x = !s.fehler && (s.signale || []).find((v) => v.ende === ende); return x ? { text: kmText(x.km), fett: true } : STRICH; };
    b.tabelle(
      [{ titel: W.WE_SH2_GLEIS, w: null }, { titel: W.WE_SH2_VON, w: 100, anker: "r" }, { titel: W.WE_SH2_BIS, w: 100, anker: "r" },
        { titel: W.WE_SH2_KLEIN, w: 130, anker: "r" }, { titel: W.WE_SH2_GROSS, w: 130, anker: "r" }],
      w.sperrsignale.map((s) => [s.fehler ? [gleisVoll(s.gleis, s.name), fehlerZelle(s.fehler)] : gleisVoll(s.gleis, s.name),
        s.fehler ? STRICH : kmText(s.kmVon), s.fehler ? STRICH : kmText(s.kmBis), km(s, "klein"), km(s, "gross")]),
      { feld: "sperrsignale" },
    );
  }
  const ol = w.oberleitung;
  if (ol) {
    b.ueberschrift(W.WE_OL);
    if (ol.fehler) b.absatz(hinweisText(ol.fehler), { farbe: "rot" });
    else b.paare([
      [W.WE_OL_SCHUTZ, `${fest(ol.schutzabstandM, 1)} m`], [W.WE_OL_KV, `${zahl(ol.nennspannungKV)} kV`], [W.WE_OL_AUS, jaNein(ol.ausgeschaltet)],
      ...(ol.ausgeschaltet ? [
        [W.WE_OL_ABSCHNITT, `km ${kmText(ol.schaltKmVon)} – ${kmText(ol.schaltKmBis)} · ${zahl(ol.laengeM)} m`],
        [W.WE_OL_EL6, (ol.signale || []).map((s) => `km ${kmText(s.km)}${s.vorschlag ? ` (${W.WE_VORSCHLAG})` : ""}`).join(", ")],
        [W.WE_OL_ERDUNG, (ol.erdungen || []).length ? ol.erdungen.map((e) => `km ${kmText(e.km)}`).join(", ") : ol.erdungsgarniturenAnzahl != null ? String(ol.erdungsgarniturenAnzahl) : W.OFFEN],
      ] : []),
    ]);
  }
  const t = w.tunnel;
  if (t) {
    b.ueberschrift(W.WE_TUNNEL);
    if (t.fehler) b.absatz(hinweisText(t.fehler), { farbe: "rot" });
    else b.paare([
      [W.WE_TUNNEL_KM, `km ${kmText(t.kmVon)} – ${kmText(t.kmBis)}`], [W.WE_TUNNEL_BETROFFEN, jaNein(t.betroffen)],
      ...(t.betroffen ? [[W.WE_TUNNEL_NISCHEN, jaNein(t.nischen)], [W.WE_SFS, jaNein(t.schnellfahrstrecke)],
        ...(t.arbeitsunterbrechung != null ? [[W.WE_UNTERBRECHUNG, jaNein(t.arbeitsunterbrechung)]] : [])] : []),
    ]);
  }
  const hg = w.hochgeschwindigkeit;
  if (hg && hg.betroffen) {
    b.ueberschrift(W.WE_HG);
    b.paare([[W.WE_HG_VMAX, `${zahl(hg.vMaxKmh)} km/h`], [W.WE_HG_NGL, hg.vNglKmh != null ? `${zahl(hg.vNglKmh)} km/h` : STRICH], [W.WE_UNTERBRECHUNG, jaNein(hg.arbeitsunterbrechung)]]);
  }
  if (w.weg && w.weg.vorgabe) {
    b.ueberschrift(W.WE_WEG);
    b.absatz(w.weg.vorgabe);
  }
  if (mitBlaettern) b.absatz(W.WE_BLAETTER, { farbe: "dunkelgrau" });
  return b.fertig();
}

/**
 * Les alertes du calcul, chacune avec son espèce et son acquittement, et les
 * acquittements dont l'alerte a disparu. Lu sur le `plan` reçu (figé s'il est
 * contrôlé) : même résultat que `hinweiseVon()`, sans refaire le calcul.
 */
export function hinweisListe(dossier, plan) {
  const quittiert = dossier.quittiert || {};
  const liste = ((plan && plan.hinweise) || []).map((h) => {
    const schluessel = hinweisSchluessel(h);
    return { ...h, schluessel, art: hinweisArt(h.code), quittiert: quittiert[schluessel] || null };
  });
  const bekannt = new Set(liste.map((h) => h.schluessel));
  const verwaist = Object.entries(quittiert).filter(([k]) => !bekannt.has(k)).map(([schluessel, quittung]) => ({ schluessel, code: schluessel.split("|")[0], quittiert: quittung }));
  return { liste, verwaist };
}

const ART_FOLGE = [HINWEIS_ART.SPERREND, HINWEIS_ART.ZU_QUITTIEREN, HINWEIS_ART.INFO];

/** Le journal : chaque alerte, ce qu'elle vise, et qui l'a acquittée, quand, avec quel texte. */
export function hinweisSeiten(ctx, messen) {
  const b = seitenBauer(messen, titelVon(ctx, W.H_TITEL));
  const { liste, verwaist } = hinweisListe(ctx.dossier, ctx.plan);
  const quittung = (q) => [
    { text: `${W.H_QUITTIERT} ${(q.von && q.von.name) || STRICH}`, fett: true },
    q.zeit ? ctx.zeitText(q.zeit) : null,
    q.bemerkung ? `${W.H_BEMERKUNG} ${q.bemerkung}` : { text: W.H_OHNE_BEMERKUNG, farbe: "dunkelgrau" },
  ];
  const spalten = [{ titel: W.H_NR, w: 28, anker: "r" }, { titel: W.H_ART, w: 100 }, { titel: W.H_HINWEIS, w: null }, { titel: W.H_QUITTUNG, w: 250 }];
  if (!liste.length) b.absatz(W.H_KEINE, { size: 9 });
  else {
    const anzahl = (art) => liste.filter((h) => h.art === art).length;
    b.absatz(W.H_SUMME(liste.length, anzahl(HINWEIS_ART.SPERREND), anzahl(HINWEIS_ART.ZU_QUITTIEREN),
      liste.filter((h) => h.art === HINWEIS_ART.ZU_QUITTIEREN && h.quittiert).length, anzahl(HINWEIS_ART.INFO)), { fett: true });
    const geordnet = ART_FOLGE.flatMap((art) => liste.filter((h) => h.art === art));
    b.tabelle(spalten, geordnet.map((h, i) => {
      const bezug = hinweisBezug({ ...h, gleis: h.gleis ? gleisWort(h.gleis) : h.gleis });
      return [
        String(i + 1),
        { text: W.H_ART_WORT[h.art], fett: h.art === HINWEIS_ART.SPERREND, farbe: h.art === HINWEIS_ART.SPERREND ? "rot" : "schwarz" },
        [hinweisText(h), bezug ? { text: bezug, farbe: "dunkelgrau" } : null],
        h.quittiert ? quittung(h.quittiert)
          : h.art === HINWEIS_ART.SPERREND ? { text: W.H_SPERREND, farbe: "rot" }
            : h.art === HINWEIS_ART.ZU_QUITTIEREN ? { text: W.H_OFFEN, fett: true } : { text: W.H_INFO, farbe: "dunkelgrau" },
      ];
    }), { feld: "hinweise" });
  }
  if (verwaist.length) {
    b.ueberschrift(W.H_VERWAIST);
    b.tabelle(spalten, verwaist.map((v, i) => [
      String(i + 1), "", [hinweisText(v), { text: v.schluessel.split("|").slice(1).filter(Boolean).map(gleisWort).join(" · "), farbe: "dunkelgrau" }], quittung(v.quittiert || {}),
    ]), { feld: "quittungen" });
  }
  return b.fertig();
}

function regelZeile(k, p, wert, herkunft, wort) {
  const wertText = wert == null ? { text: W.R_NICHT_FESTGELEGT, farbe: "dunkelgrau" }
    : { text: typeof wert === "boolean" ? (wert ? W.JA : W.NEIN) : typeof wert === "string" ? W.WAHL[wert] || wert : [zahl(wert), p.einheit].filter(Boolean).join(" "), fett: true };
  const grenzen = p.werte ? "" : p.min != null && p.max != null ? `${zahl(p.min)} – ${zahl(p.max)}` : p.min != null ? `${W.R_MIND} ${zahl(p.min)}` : p.max != null ? `${W.R_HOECHST} ${zahl(p.max)}` : "";
  return [[wort[k] || k, { text: k, farbe: "dunkelgrau", size: 6 }], wertText, grenzen, herkunft, p.quelle || ""];
}

/** Les règles avec lesquelles ce dossier a été calculé : valeur en vigueur, bornes, d'où elle vient, source. */
export function regelSeiten(ctx, messen) {
  const { plan, dossier } = ctx;
  const b = seitenBauer(messen, titelVon(ctx, W.R_TITEL));
  const optionen = dossier.optionen || {};
  b.absatz(W.R_EINLEITUNG, { farbe: "dunkelgrau" });
  b.ueberschrift(W.R_DOSSIER);
  b.paare([[W.R_KM_ABSTEIGEND, optionen.planKmAbsteigend === true ? W.JA : W.NEIN], [W.R_EINSCHALTUNG, W.EINSCHALTUNG[optionen.einschaltungWahl] || W.R_NICHT_GEWAEHLT]], { bLabel: 300 });
  const spalten = [{ titel: W.R_REGEL, w: 250 }, { titel: W.R_WERT, w: 120 }, { titel: W.R_GRENZEN, w: 80 }, { titel: W.R_HERKUNFT, w: 100 }, { titel: W.R_QUELLE, w: null }];
  const rw = plan.regelwerk || {};
  b.ueberschrift(W.R_ALLGEMEIN);
  b.tabelle(spalten, Object.entries(PARAMETER).map(([k, p]) => regelZeile(k, p, rw.werte && k in rw.werte ? rw.werte[k] : p.wert,
    W.R_HERKUNFT_WORT[(rw.herkunft && rw.herkunft[k]) || 0] || W.R_HERKUNFT_WORT[0], REGEL_WORT)), { size: 7, feld: "regeln" });
  const rwW = (plan.weitere && plan.weitere.regelwerk) || {};
  b.ueberschrift(W.R_WEITERE);
  b.tabelle(spalten, Object.entries(PARAMETER_WEITERE).map(([k, p]) => regelZeile(k, p, rwW.werte && k in rwW.werte ? rwW.werte[k] : p.wert,
    W.R_HERKUNFT_WEITERE[(rwW.herkunft && rwW.herkunft[k]) || 0] || W.R_HERKUNFT_WEITERE[0], REGEL_WORT_WEITERE)), { size: 7, feld: "regeln_weitere" });
  return b.fertig();
}

/** La page de signatures : les noms et les dates du dossier, jamais une signature. */
export function unterschriftSeiten(ctx, messen) {
  const { dossier } = ctx;
  const b = seitenBauer(messen, titelVon(ctx, W.U_TITEL));
  b.absatz(W.U_STAND(ctx.kopf.nummer || STRICH, dossier.version ?? STRICH, W.ZUSTAND[standVon(ctx)] || W.ZUSTAND[ZUSTAND.ENTWURF]), { size: 10, fett: true, nach: 8 });
  b.absatz(W.U_REGEL);
  b.absatz(W.U_NICHT_ERZEUGT, { nach: 10 });
  const spalten = [[150, W.U_ROLLE], [170, SPALTE_FIRMA], [170, SPALTE_NAME], [100, SPALTE_DATUM], [198, SPALTE_UNTERSCHRIFT]];
  const zeilen = [[ROLLE_PLANER, ctx.blattAngaben.planer], [ROLLE_PRUEFER, ctx.blattAngaben.pruefer], [ROLLE_SICHERUNGSAUFSICHT, null]];
  const H = 46;
  const { z, y } = b.hand(16 + zeilen.length * H + 10);
  let x = INNEN.x;
  for (const [w, titel] of spalten) {
    z.rect(x, y, w, 16, { fill: "grau", strich: 0.8 });
    z.text(titel, x + w / 2, y + 11, { size: 8.5, fett: true, anker: "m" });
    x += w;
  }
  zeilen.forEach(([rolle, wer], i) => {
    const oben = y + 16 + i * H;
    const werte = [rolle, wer && wer.firma, wer && wer.name, wer && wer.datum, ""];
    let cx = INNEN.x;
    spalten.forEach(([w], k) => {
      z.rect(cx, oben, w, H, { strich: 0.8 });
      z.text(werte[k], cx + w / 2, oben + H / 2 + 3, { size: k === 0 ? 9.5 : 9, fett: k === 0, anker: "m", max: w - 8, feld: `${rolle}_${spalten[k][1]}` });
      cx += w;
    });
  });
  b.absatz(FUSS, { farbe: "dunkelgrau" });
  return b.fertig();
}

// ─────────────────────────────────────────────────────────────────────
//  5. Le traceur : le seul endroit qui dessine
// ─────────────────────────────────────────────────────────────────────

const rund2 = (v) => Math.round(v * 100) / 100;
const drehungVon = (winkel) => (((Math.round((winkel || 0) / 90) * 90) % 360) + 360) % 360;

/** Les deux polices standard, embarquées UNE fois par document, et la mesure qui va avec. */
export async function schriftenLaden(pdfLib, doc) {
  const normal = await doc.embedFont(pdfLib.StandardFonts.Helvetica);
  const fett = await doc.embedFont(pdfLib.StandardFonts.HelveticaBold);
  return { normal, fett, messen: (t, size, f) => (f ? fett : normal).widthOfTextAtSize(druckText(t), size) };
}

/**
 * Trace des éléments sur une page, sans rien décider.
 * @param {object} pdfLib   le module pdf-lib déjà chargé
 * @param {object} page     une PDFPage
 * @param {Array}  elemente rect · linie · text (avec `halo`) · pfad · kreis · hintergrund
 * @param {{normal:object, fett:object}} schrift  rendu par schriftenLaden()
 * @param {{hintergrund?: {seite:object, drehung:number}}} [mehr]  la page d'origine incrustée, pour l'élément `hintergrund`
 */
export function elementeZeichnen(pdfLib, page, elemente, schrift, mehr = {}) {
  const { rgb, degrees, LineCapStyle, LineJoinStyle, TextRenderingMode } = pdfLib;
  const hoehe = page.getHeight();
  const y = (oben) => hoehe - oben;
  const farbe = (name) => rgb(...(FARBEN[name] || FARBEN.schwarz));
  const striche = (e) => (e === true ? [4, 3] : Array.isArray(e) && e.length ? e.map(rund2) : undefined);
  for (const e of elemente) {
    if (e.t === "rect") {
      page.drawRectangle({
        x: e.x, y: y(e.y + e.h), width: e.w, height: e.h, color: e.fill ? farbe(e.fill) : undefined, opacity: e.fuellDeckkraft,
        borderColor: e.ohneRand ? undefined : farbe(e.rand || "schwarz"), borderWidth: e.ohneRand ? 0 : e.strich ?? 0.8,
      });
    } else if (e.t === "linie") {
      page.drawLine({
        start: { x: e.x1, y: y(e.y1) }, end: { x: e.x2, y: y(e.y2) }, thickness: e.breite ?? 0.8, color: farbe(e.farbe),
        dashArray: striche(e.gestrichelt), opacity: e.deckkraft, lineCap: e.kappe === "rund" ? LineCapStyle.Round : undefined,
      });
    } else if (e.t === "pfad") {
      // Un chemin SVG se lit y vers le bas depuis l'origine donnée : le coin haut gauche de la page.
      const d = `${e.punkte.map(([px, py], i) => `${i ? "L" : "M"} ${rund2(px)} ${rund2(py)}`).join(" ")}${e.geschlossen ? " Z" : ""}`;
      page.pushOperators(pdfLib.pushGraphicsState(), pdfLib.setLineJoin(e.rund ? LineJoinStyle.Round : LineJoinStyle.Miter));
      page.drawSvgPath(d, {
        x: 0, y: hoehe, color: e.fill ? farbe(e.fill) : undefined, opacity: e.fuellDeckkraft,
        borderColor: e.farbe ? farbe(e.farbe) : undefined, borderWidth: e.farbe ? e.breite ?? 0.8 : 0, borderOpacity: e.deckkraft,
        borderDashArray: striche(e.gestrichelt), borderLineCap: e.kappe === "rund" ? LineCapStyle.Round : undefined,
      });
      page.pushOperators(pdfLib.popGraphicsState());
    } else if (e.t === "kreis") {
      page.drawCircle({
        x: e.x, y: y(e.y), size: e.r, color: e.fill ? farbe(e.fill) : undefined, opacity: e.fuellDeckkraft,
        borderColor: e.farbe ? farbe(e.farbe) : undefined, borderWidth: e.farbe ? e.breite ?? 0.8 : 0, borderDashArray: striche(e.gestrichelt),
      });
    } else if (e.t === "text") {
      const s = druckText(e.text);
      const f = e.fett ? schrift.fett : schrift.normal;
      const b = f.widthOfTextAtSize(s, e.size);
      const x = e.anker === "m" ? e.x - b / 2 : e.anker === "r" ? e.x - b : e.x;
      if (e.halo) {
        // Le liseré blanc de l'écran (paint-order: stroke) : le contour d'abord, le texte par-dessus.
        const kennung = page.node.newFontDictionary(f.name, f.ref);
        page.pushOperators(
          pdfLib.pushGraphicsState(), pdfLib.setStrokingColor(farbe("weiss")), pdfLib.setLineWidth(e.halo), pdfLib.setLineJoin(LineJoinStyle.Round),
          pdfLib.beginText(), pdfLib.setFontAndSize(kennung, e.size), pdfLib.setTextRenderingMode(TextRenderingMode.Outline),
          pdfLib.setTextMatrix(1, 0, 0, 1, x, y(e.y)), pdfLib.showText(f.encodeText(s)), pdfLib.endText(), pdfLib.popGraphicsState(),
        );
      }
      page.drawText(s, { x, y: y(e.y), size: e.size, font: f, color: farbe(e.farbe) });
    } else if (e.t === "bild") {
      // Un symbole de la maison (lageplanPdf.js) : l'image incrustée par l'appelant ; absente, rien ne se trace.
      const bild = mehr.symbole && mehr.symbole[e.art];
      if (bild) page.drawImage(bild, { x: e.x, y: y(e.y + e.h), width: e.w, height: e.h });
    } else if (e.t === "hintergrund" && mehr.hintergrund) {
      // La page d'origine, dans le sens où le lecteur de PDF la montre : sa rotation est appliquée ici.
      const { seite, drehung } = mehr.hintergrund;
      const d = drehungVon(drehung);
      const s = e.w / (d === 90 || d === 270 ? seite.height : seite.width);
      const X = e.x;
      const Y = y(e.y + e.h);
      const lage = { 0: [X, Y, 0], 90: [X, Y + seite.width * s, -90], 180: [X + seite.width * s, Y + seite.height * s, 180], 270: [X + seite.height * s, Y, 90] }[d];
      page.drawPage(seite, { x: lage[0], y: lage[1], xScale: s, yScale: s, rotate: degrees(lage[2]) });
    }
  }
}

// ─────────────────────────────────────────────────────────────────────
//  5. Le besoin en personnel et en matériel (ordre du propriétaire, 16.11.2026 :
//  « le matériel requis et le personnel doivent sortir »). Rien n'est recalculé :
//  le personnel vient de besetzung.js, le matériel de bedarf.js (Warngeber = blatt.warngeber.gesamt).
// ─────────────────────────────────────────────────────────────────────

/** Le nom imprimé de chaque rôle de besetzung.js. */
export const ROLLE_WORT = Object.freeze({
  sicherungsaufsicht: "Sicherungsaufsicht", bediener_warnsystem: "Bediener des Warnsystems (ATWS)",
  posten_handschalter: "Sicherungsposten mit Handschalter (HFE)", sicherungsposten: "Sicherungsposten",
  absperrposten: "Absperrposten", bahnerder: "Bahnerder",
});
const FAMILIE_TITEL = Object.freeze({
  warnsystem: "Warnsystem", festeAbsperrung: "Feste Absperrung", feste_absperrung: "Feste Absperrung", signalisierung: "Signalisierung",
  posten: "Ausrüstung der Posten", oberleitung: "Oberleitung", lf: "Lf-Signalisierung", weitere: "Weitere Listen",
});
const familieTitel = (f) => FAMILIE_TITEL[f] || (f ? String(f).charAt(0).toUpperCase() + String(f).slice(1) : "Weiteres");
const herkunftText = (p) => (Array.isArray(p.herkunft) ? p.herkunft.map((h) => [h.ort || h.gleis, h.menge != null ? zahl(h.menge) : null].filter(Boolean).join(": ")).filter(Boolean).join(" · ") : "");

/**
 * Les deux listes, prêtes à imprimer ou à montrer.
 * @param {{rollen?:Array}} personal  besetzung.js bedarfVon(plan)
 * @param {{positionen?:Array}} material  bedarf.js bedarfVon(plan, …)
 * @returns {{personal:Array<{rolle, wort, anzahl, offen, codes, quelle}>, material:Array<{familie, titel, bezeichnung, menge, einheit, reserve, gesamt, herkunft, quelle, offen}>}}
 */
export function bedarfListen(personal, material) {
  const p = ((personal && personal.rollen) || []).filter((r) => r && (r.anzahl == null || r.anzahl > 0 || r.offen)).map((r) => ({
    rolle: r.rolle, wort: ROLLE_WORT[r.rolle] || r.rolle, anzahl: r.anzahl ?? null, offen: Boolean(r.offen),
    codes: (r.codes || []).join(", "), quelle: r.quelle || "",
  }));
  const m = ((material && material.positionen) || []).map((x) => ({
    familie: x.familie, titel: familieTitel(x.familie), bezeichnung: x.bezeichnung || x.art || "", menge: x.menge ?? null,
    einheit: x.einheit === "meter" ? "m" : x.einheit === "stueck" ? "Stück" : x.einheit || "", reserve: x.reserve || 0,
    gesamt: x.mengeMitReserve ?? x.menge ?? null, herkunft: herkunftText(x), quelle: x.quelle || "", offen: x.menge == null,
  }));
  return { personal: p, material: m };
}

/** La partie « Material- und Personalbedarf » : le personnel d'abord, le matériel ensuite. */
export function bedarfSeiten(ctx, messen) {
  const { personal, material } = bedarfListen(ctx.personal, ctx.material);
  const b = seitenBauer(messen, titelVon(ctx, "Material- und Personalbedarf"));
  b.absatz("Aus dem berechneten Plan abgeleitet: Personal je Schicht nach Rolle, Material mit Menge, Reserve und Herkunft. Eine Menge, die der Plan nicht berechnet, steht als „Angabe fehlt“ und wird nicht angenommen.", { farbe: "dunkelgrau" });
  b.ueberschrift("Personalbedarf je Schicht");
  if (!personal.length) b.absatz("Der Plan verlangt kein Sicherungspersonal.");
  else b.tabelle([{ titel: "Rolle", w: 220 }, { titel: "Anzahl", w: 60, anker: "r" }, { titel: "Funktion", w: 70 }, { titel: "Quelle", w: null }],
    personal.map((r) => [r.wort, { text: r.anzahl == null ? "Angabe fehlt" : `${r.anzahl}${r.offen ? " +" : ""}`, fett: true }, r.codes || STRICH, r.quelle]), { size: 7.5, feld: "personal" });
  b.ueberschrift("Materialbedarf");
  if (!material.length) b.absatz("Der Plan verlangt kein Material.");
  for (const titel of [...new Set(material.map((x) => x.titel))]) {
    b.zwischentitel(titel);
    b.tabelle([{ titel: "Position", w: 200 }, { titel: "Menge", w: 55, anker: "r" }, { titel: "Reserve", w: 50, anker: "r" }, { titel: "Gesamt", w: 70, anker: "r" }, { titel: "Herkunft", w: 150 }, { titel: "Quelle", w: null }],
      material.filter((x) => x.titel === titel).map((x) => [x.bezeichnung, x.menge == null ? { text: "Angabe fehlt", farbe: "rot" } : zahl(x.menge),
        x.reserve ? zahl(x.reserve) : STRICH, x.gesamt == null ? STRICH : { text: `${zahl(x.gesamt)} ${x.einheit}`.trim(), fett: true }, x.herkunft || STRICH, x.quelle]), { size: 7, feld: "material" });
  }
  return b.fertig();
}

/** Les lignes de personnel du CSV : rôle, nombre, fonction, source. */
export function personalCsv(personal) {
  const feld = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const zeilen = bedarfListen(personal, null).personal.map((r) => [r.wort, r.anzahl == null ? "Angabe fehlt" : `${r.anzahl}${r.offen ? "+" : ""}`, r.codes, r.quelle].map(feld).join(";"));
  return ["Personalbedarf je Schicht", ["Rolle", "Anzahl", "Funktion", "Quelle"].map(feld).join(";"), ...zeilen, "", ""].join("\r\n");
}
