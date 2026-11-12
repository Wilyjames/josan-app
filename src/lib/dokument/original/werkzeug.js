// ============================================================
//  01.10.2026 · Wortlaut 336 et 337 — L'OUTIL QUI ÉCRIT SUR UN PDF ORIGINAL.
//
//  « ils doivent remplir surle pdf original » (le propriétaire). La Baustellen-
//  Checkliste, la Baustellenkontrolle et les Leistungsnachweise ne sont plus
//  REDESSINÉS par la maison : le fichier de le propriétaire est chargé tel quel, et la
//  maison y écrit, à ses emplacements, ce qu'elle sait.
//
//  CE FICHIER NE CONNAÎT AUCUN FORMULAIRE. Il porte les gestes communs :
//  mesurer un texte dans la police réellement embarquée, le réduire, le
//  replier, le couper en le DISANT, écrire un chiffre par case, poser le trait
//  d'une signature. Les emplacements vivent dans un fichier par formulaire.
//
//  LA RÈGLE DU n°452 TIENT ICI AUSSI : ON MESURE AVANT D'ÉCRIRE. Un texte qui
//  ne tient pas dans sa case est d'abord réduit, puis replié ; s'il ne tient
//  toujours pas, il est coupé par « … » et le protocole le NOMME (`gekuerzt`),
//  pour que la feuille annexe porte le texte entier. Rien ne déborde en
//  silence sur la case voisine.
//
//  CE QUE CET OUTIL N'ÉCRIT JAMAIS : une case cochée, une signature que
//  personne n'a donnée, une valeur que la maison ne connaît pas. Un inconnu
//  laisse l'emplacement VIDE sur le formulaire, tel que l'original l'imprime.
// ============================================================
import { rgb } from "pdf-lib";

const txt = (v) => String(v == null ? "" : v);

export const TINTE = Object.freeze([0.07, 0.09, 0.15]);
export const GEDAEMPFT = Object.freeze([0.42, 0.45, 0.5]);
export const WEISS = Object.freeze([1, 1, 1]);

/** Les lettres que la police standard ne porte pas, rendues à leur lettre de
 *  base. Helvetica (WinAnsi) n'a ni « ş », ni « ł », ni « ț » : pdf-lib LÈVE
 *  sur un tel signe, et une feuille qui ne sort pas à cause d'un nom serait
 *  pire qu'un nom écrit sans sa cédille. */
const ERSATZ = Object.freeze({
  "ł": "l", "Ł": "L", "ı": "i", "İ": "I", "đ": "d", "Đ": "D", "☐": "", "□": "",
});

function kodierbar(font, zeichen) {
  try { font.encodeText(zeichen); return true; } catch { return false; }
}

/** Le texte, signe par signe, tel que la police peut l'écrire. */
export function sicherText(font, s) {
  let out = "";
  for (const z of txt(s).replace(/\s+/g, " ")) {
    if (kodierbar(font, z)) { out += z; continue; }
    const e = ERSATZ[z];
    if (e != null && (e === "" || kodierbar(font, e))) { out += e; continue; }
    const basis = z.normalize("NFD").replace(/[̀-ͯ]/g, "");
    out += basis && [...basis].every((b) => kodierbar(font, b)) ? basis : "?";
  }
  return out.trim();
}

export const breite = (font, s, size) => font.widthOfTextAtSize(txt(s), size);

/** Le repli d'un texte dans une largeur : mot par mot, et un mot plus large
 *  que la case est coupé signe par signe plutôt que de sortir de la case. */
export function umbrechen(font, s, max, size) {
  const zeilen = [];
  let akt = "";
  const passt = (t) => breite(font, t, size) <= max;
  for (const wort of txt(s).split(" ").filter(Boolean)) {
    const versuch = akt ? akt + " " + wort : wort;
    if (passt(versuch)) { akt = versuch; continue; }
    if (akt) zeilen.push(akt);
    if (passt(wort)) { akt = wort; continue; }
    let stueck = "";
    for (const z of wort) {
      if (passt(stueck + z)) stueck += z;
      else { if (stueck) zeilen.push(stueck); stueck = z; }
    }
    akt = stueck;
  }
  if (akt) zeilen.push(akt);
  return zeilen;
}

/**
 *  LA MESURE D'UNE CASE. Rend `{ size, zeilen, gekuerzt }` : la taille
 *  retenue, les lignes telles qu'elles seront écrites, et `gekuerzt` vrai
 *  quand le texte entier ne tient pas, même réduit et replié.
 */
export function passend(font, s, { max, size = 8, min = 5.5, zeilenMax = 1, umbruchAb = Infinity, marke = "" } = {}) {
  const text = txt(s);
  for (let g = size; g >= min - 0.001; g -= 0.5) {
    const zeilen = umbrechen(font, text, max, g);
    // Une case basse ne porte deux lignes qu en petit corps : au-dessus de
    // `umbruchAb`, seule une ligne unique est acceptee, et on reduit d abord.
    if (zeilen.length <= (g > umbruchAb ? 1 : zeilenMax)) return { size: g, zeilen, gekuerzt: false };
  }
  const zeilen = umbrechen(font, text, max, min).slice(0, zeilenMax);
  let letzte = zeilen[zeilen.length - 1] || "";
  // R34 · Koordinator 27.10 : la coupe porte sa marque (« …*1 ») ; le texte
  // entier se lit à l'écran sous la même marque (« Im Formular gekürzt »).
  const ende = "…" + (marke || "");
  while (letzte && breite(font, letzte + ende, min) > max) letzte = letzte.slice(0, -1);
  zeilen[zeilen.length - 1] = letzte + ende;
  return { size: min, zeilen, gekuerzt: true };
}

/** L'heure de BERLIN, celle du chantier (Wortlaut 260). */
export function datumBerlin(zeit) {
  const d = new Date(txt(zeit));
  return isNaN(d) ? "" : d.toLocaleDateString("de-DE", {
    timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
  });
}
export function zeitBerlin(zeit) {
  const d = new Date(txt(zeit));
  return isNaN(d) ? "" : d.toLocaleString("de-DE", {
    timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function bildBytes(datenUrl) {
  const m = /^data:image\/(png|jpe?g);base64,(.+)$/i.exec(txt(datenUrl));
  if (!m) return null;
  const roh = typeof atob === "function" ? atob(m[2]) : globalThis.Buffer.from(m[2], "base64").toString("binary");
  const bytes = new Uint8Array(roh.length);
  for (let i = 0; i < roh.length; i += 1) bytes[i] = roh.charCodeAt(i);
  return { art: m[1].toLowerCase() === "png" ? "png" : "jpg", bytes };
}

/**
 *  LE STYLO D'UNE PAGE. `protokoll` est partagé par tout le document :
 *  `geschrieben` (ce qui a été posé, pour le banc) et `gekuerzt` (ce qui n'a
 *  pas tenu, pour la feuille annexe).
 */
export function stift(pdf, page, fonts, protokoll, seite) {
  const farbe = (f) => rgb(...(f || TINTE));
  const merke = (ort, text, extra) => protokoll.geschrieben.push({ seite, ort, text, ...extra });

  /** Une case : le texte entier, réduit puis replié, autour de sa ligne de
   *  base. `y` est la ligne de base de la PREMIÈRE ligne quand `oben` est
   *  vrai, sinon celle d'une ligne unique autour de laquelle on centre. */
  function zelle(ort, wert, { x, y, max, size = 8, min = 5.5, zeilenMax = 1, fett = false, ton = null,
    ausrichtung = "left", oben = false, aufwaerts = false, umbruchAb = Infinity, volltext = null } = {}) {
    if (wert == null || txt(wert).trim() === "") return null;
    const font = fett ? fonts.fett : fonts.normal;
    const roh = sicherText(font, wert);
    if (!roh) return null;
    const marke = `*${(protokoll.marken || 0) + 1}`;
    const m = passend(font, roh, { max, size, min, zeilenMax, umbruchAb, marke });
    const abstand = m.size + 0.8;
    // `aufwaerts` : la DERNIÈRE ligne reste sur le trait, les autres montent
    // dans le blanc au-dessus (R34 : replier là où la feuille a la place).
    const start = oben ? y : aufwaerts ? y + (m.zeilen.length - 1) * abstand : y + ((m.zeilen.length - 1) * abstand) / 2;
    m.zeilen.forEach((z, i) => {
      const w = breite(font, z, m.size);
      const xx = ausrichtung === "center" ? x + (max - w) / 2 : ausrichtung === "right" ? x + max - w : x;
      page.drawText(z, { x: xx, y: start - i * abstand, size: m.size, font, color: farbe(ton) });
    });
    if (m.gekuerzt) {
      protokoll.marken = (protokoll.marken || 0) + 1;
      protokoll.gekuerzt.push({ seite, ort, text: volltext != null ? sicherText(font, volltext) : roh, marke });
    }
    merke(ort, roh, { size: m.size, zeilen: m.zeilen.length, gekuerzt: m.gekuerzt });
    return m;
  }

  /** Un signe par case (les peignes du Tagesnachweis). Une valeur plus longue
   *  que le peigne ne perd aucun signe : elle s'écrit d'un seul tenant sur la
   *  largeur du peigne, réduite. */
  function kamm(ort, wert, { x, y, kasten, anzahl, size = 9 } = {}) {
    const font = fonts.normal;
    const roh = sicherText(font, txt(wert).replace(/\s+/g, ""));
    if (!roh) return null;
    if (roh.length > anzahl) return zelle(ort, roh, { x: x + 1, y, max: kasten * anzahl - 2, size, min: 4.5 });
    [...roh].forEach((z, i) => {
      const w = breite(font, z, size);
      page.drawText(z, { x: x + i * kasten + (kasten - w) / 2, y, size, font, color: farbe(null) });
    });
    merke(ort, roh, { size, kamm: true });
    return { size, zeilen: [roh], gekuerzt: false };
  }

  /** Recouvrir un texte d'attente (« ____ | __.__.____ ») avant d'écrire la
   *  valeur à sa place. La couleur est celle du fond À CET ENDROIT. */
  function decke({ x, y, w, h, ton = WEISS }) {
    page.drawRectangle({ x, y, width: w, height: h, color: farbe(ton) });
  }

  /** Le trait d'une signature donnée dans l'app, dans sa proportion, calé en
   *  bas à gauche de sa place. Un trait illisible ne s'invente pas. */
  async function bild(ort, datenUrl, { x, y, w, h } = {}) {
    const b = bildBytes(datenUrl);
    if (!b) return false;
    try {
      const img = b.art === "png" ? await pdf.embedPng(b.bytes) : await pdf.embedJpg(b.bytes);
      const k = Math.min(w / img.width, h / img.height);
      page.drawImage(img, { x, y, width: img.width * k, height: img.height * k });
      merke(ort, "(Unterschrift)", { bild: true });
      return true;
    } catch { return false; }
  }

  return { zelle, kamm, decke, bild };
}

/** Les signatures données dans l'app, par zone. */
export function unterschriftenNachZone(D) {
  return new Map(((D && D.unterschriften) || []).map((s) => [s.zone, s]));
}
