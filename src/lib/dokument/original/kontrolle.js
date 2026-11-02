// ============================================================
//  01.10.2026 · Wortlaut 336 — LA BAUSTELLENKONTROLLE, ÉCRITE SUR L'ORIGINAL.
//  (`JOS-QM-FB-IBK-001_V3.1_Interne-Baustellenkontrolle_aktuel.pdf`, deux
//   pages A4 portrait, aucun champ de formulaire.)
//
//  CE QUE LA MAISON ÉCRIT : la section 1 (Baustelle, Datum, Strecke, Firma,
//  Bauüberwacher, Sicherungsaufsicht) et, section 2, « Art der Arbeiten » et
//  « Besonderheiten der Baustelle », quand le document les porte.
//
//  CE QU'ELLE N'ÉCRIT PAS D'ELLE-MÊME : les `Bemerkung:` des sections 2 à 8,
//  le `Kontrolleur`, `Ort / Datum`, les deux cases « in Ordnung / nicht in
//  Ordnung » et le tableau de la section 4. Ils appartiennent à celui qui
//  contrôle (`KONTROLLEUR_FELDER`) ; ils ne s'écrivent ici que si le document
//  les porte parce qu'une PERSONNE les a saisis.
//
//  R34 · 27.10.2026 (Inhaber : « on doit pouvoir choisir ») — un bogen
//  « In der App ausfüllen » (`lib/kontrolleErfassung.js`) porte ce que le
//  Kontrolleur a saisi : la croix dans la case de sa Bewertung, le tableau de
//  la section 4, les Mängel dans la Bemerkung de leur section, le second
//  espace de la section 7. Un bogen « Auf Papier » sort comme avant.
//
//  Les annexes de la maison (Personal, Maßnahmen, Kontakte, Vorgaben), l'en-
//  tête de la préparation et la QM-Freigabe ne sont pas sur le formulaire :
//  ils partent sur la feuille annexe, nommée comme telle.
// ============================================================
import { dokumentFeld } from "../objekt.js";
import { stift, zeitBerlin, unterschriftenNachZone, sicherText } from "./werkzeug.js";
// 06.10.2026 — où se pose chaque trait : la MÊME table que l'écran lit.
import { UNTERSCHRIFT_FELDER } from "./unterschriftFelder.js";
import {
  erfassungsModus, bemerkungAufDemBogen, ERFASSUNG, PRUEFPUNKTE, KRAEFTE_TABELLE, KRAEFTE_SPALTEN,
  KRAEFTE_ZEILEN_AUF_DEM_BOGEN,
} from "../../kontrolleErfassung.js";

const wert = (D, name) => { const f = dokumentFeld(D, name); return f.bekannt ? String(f.wert) : null; };

// Section 1 : quatre rangs, deux valeurs par rang (colonnes 2 et 4 du tableau).
const IDENT = Object.freeze([
  { y: 670, links: "baustelle", rechts: "datum" },
  { y: 656, links: "strecke_von", rechts: "strecke_nach" },
  { y: 642, links: "ausfuehrende_firma", rechts: "bauueberwacher" },
  { y: 628, links: "sicherungsaufsicht", rechts: "kontrolleur" },
]);
const LINKS = Object.freeze({ x: 157, max: 138 });
const RECHTS = Object.freeze({ x: 418, max: 130 });

// Les lignes d'écriture : la première à la suite du libellé, la seconde pleine.
const ZEILEN_S1 = Object.freeze({
  art_der_arbeiten: [{ x: 118, y: 606, max: 426 }],
  besonderheiten: [{ x: 175, y: 584, max: 369 }, { x: 46, y: 565, max: 403 }],
  bemerkung_2: [{ x: 100, y: 497, max: 440 }, { x: 46, y: 475, max: 494 }],
  bemerkung_3: [{ x: 100, y: 379, max: 440 }, { x: 46, y: 357, max: 494 }, { x: 46, y: 338, max: 403 }],
  bemerkung_4: [{ x: 100, y: 150, max: 440 }, { x: 46, y: 128, max: 494 }],
});
const ZEILEN_S2 = Object.freeze({
  bemerkung_5: [{ x: 100, y: 659, max: 440 }, { x: 46, y: 637, max: 494 }],
  bemerkung_6: [{ x: 100, y: 541, max: 440 }, { x: 46, y: 519, max: 494 }],
  bemerkung_7: [{ x: 46, y: 438, max: 403 }, { x: 46, y: 416, max: 403 }],
  // R34 : le second espace de la section 7 (Sicherungsposten), O8.
  bemerkung_7b: [{ x: 46, y: 366, max: 403 }, { x: 46, y: 343.5, max: 403 }],
  bemerkung_8: [{ x: 100, y: 289, max: 440 }, { x: 46, y: 267, max: 494 }],
});
const SIGNATUR = Object.freeze({ kontrolleur: 151, sa: 125 });

// R34 : les cases « in Ordnung / nicht in Ordnung » (centre de la case) et
// le tableau de la section 4 (six rangs, six colonnes de même largeur).
const KAESTCHEN = Object.freeze({
  bewertung_3: { seite: 1, y: 401.4 },
  bewertung_6: { seite: 2, y: 563.5 },
});
const KAESTCHEN_X = Object.freeze({ in_ordnung: 360.7, nicht_in_ordnung: 483.3 });
const KRAEFTE_Y = Object.freeze([266.4, 247.4, 229.4, 211.4, 192.4, 174.4]);
const KRAEFTE_X = Object.freeze([46.5, 131, 215.5, 300, 384.5, 469]);

/** Un texte libre sur ses lignes d'écriture : il remplit la première, le
 *  reste passe sur la suivante. Ce qui ne tient pas se dit (`gekuerzt`). */
function freitext(s, fonts, ort, text, linien) {
  if (!text) return;
  let rest = sicherText(fonts.normal, text); // mesurer un signe hors WinAnsi (« ı », « → ») levait
  // R34 : la dernière ligne d'écriture porte deux lignes en petit corps quand
  // le texte ne tient pas sur une seule (le blanc au-dessus du trait suffit) ;
  // ce qui ne tient toujours pas est coupé, marqué, et dit en entier.
  const voll = text;
  linien.forEach((l, i) => {
    if (!rest) return;
    const letzte = i === linien.length - 1;
    if (letzte) { s.zelle(ort, rest, { ...l, size: 8, min: 5, zeilenMax: 2, umbruchAb: 6.5, aufwaerts: true, volltext: voll }); rest = ""; return; }
    // Combien de mots tiennent sur cette ligne, à la taille du corps.
    const worte = rest.split(/\s+/);
    let n = worte.length;
    while (n > 1 && fonts.normal.widthOfTextAtSize(worte.slice(0, n).join(" "), 8) > l.max) n -= 1;
    s.zelle(ort, worte.slice(0, n).join(" "), { ...l, size: 8, min: 5.5 });
    rest = worte.slice(n).join(" ");
  });
}

export async function kontrolleFuellen({ pdf, fonts, G, D, protokoll }) {
  const s1 = stift(pdf, pdf.getPage(0), fonts, protokoll, 1);
  for (const r of IDENT) {
    s1.zelle(r.links, wert(D, r.links), { ...LINKS, y: r.y, size: 8, min: 5, zeilenMax: 2, umbruchAb: 5.5 });
    s1.zelle(r.rechts, wert(D, r.rechts), { ...RECHTS, y: r.y, size: 8, min: 5, zeilenMax: 2, umbruchAb: 5.5 });
  }
  const app = erfassungsModus(D) === ERFASSUNG.APP;
  // En app : la Bemerkung porte aussi les Mängel de sa section.
  // Auf Papier : ce que la saisie de l'app a posé (`herkunft: "kontrolleur"`)
  // ne s'imprime pas — la main l'écrit. Le reste sort comme avant.
  const text = (feld) => (app && /^bemerkung_/.test(feld) ? bemerkungAufDemBogen(D, feld) || null
    : !app && dokumentFeld(D, feld).herkunft === "kontrolleur" ? null : wert(D, feld));
  for (const [feld, linien] of Object.entries(ZEILEN_S1)) freitext(s1, fonts, feld, text(feld), linien);

  const s2 = stift(pdf, pdf.getPage(1), fonts, protokoll, 2);
  for (const [feld, linien] of Object.entries(ZEILEN_S2)) freitext(s2, fonts, feld, text(feld), linien);
  if (app) {
    const seiten = { 1: s1, 2: s2 };
    for (const p of PRUEFPUNKTE) {
      const k = KAESTCHEN[p.feld], w = wert(D, p.feld);
      if (!k || !KAESTCHEN_X[w]) continue;
      seiten[k.seite].zelle(`${p.feld}.${w}`, "X", { x: KAESTCHEN_X[w] - 6, y: k.y, max: 12, size: 8, min: 8, fett: true, ausrichtung: "center" });
    }
    const kraefte = D.tabellen && Array.isArray(D.tabellen[KRAEFTE_TABELLE]) ? D.tabellen[KRAEFTE_TABELLE] : [];
    kraefte.slice(0, KRAEFTE_ZEILEN_AUF_DEM_BOGEN).forEach((r, i) => KRAEFTE_SPALTEN.forEach((sp, j) => {
      s1.zelle(`${KRAEFTE_TABELLE}.${i + 1}.${sp.feld}`, r[sp.feld], { x: KRAEFTE_X[j], y: KRAEFTE_Y[i], max: 80, size: 7, min: 5, zeilenMax: 2, umbruchAb: 6 });
    }));
    // Ce que le tableau n'a pas la place de porter se dit, comme la Checkliste.
    for (const r of kraefte.slice(KRAEFTE_ZEILEN_AUF_DEM_BOGEN)) {
      protokoll.gekuerzt.push({ seite: 1, ort: `${KRAEFTE_TABELLE}.ohne_zeile`,
        text: KRAEFTE_SPALTEN.map((sp) => r[sp.feld]).filter(Boolean).join(" · ") });
    }
  }
  s2.zelle("ort_datum", wert(D, "ort_datum"), { x: 222, y: 178, max: 322, size: 8, min: 5.5 });

  // Les deux signatures : le trait de la personne, puis qui et quand. Une
  // zone que personne n'a signée reste vide, et se signe sur le papier.
  const signiert = unterschriftenNachZone(D);
  for (const [zone, y] of Object.entries(SIGNATUR)) {
    const u = signiert.get(zone);
    if (!u) continue;
    await s2.bild(`unterschrift.${zone}.bild`, u.bild, UNTERSCHRIFT_FELDER.kontrolle[zone]);
    s2.zelle(`unterschrift.${zone}.name`, [u.name, zeitBerlin(u.zeit)].filter(Boolean).join(" · "),
      { x: 380, y, max: 166, size: 6.5, min: 5, zeilenMax: 2 });
  }

  // La feuille annexe : tout ce que le gabarit de la maison porte EN PLUS des
  // neuf sections du formulaire.
  const abschnitte = (G.abschnitte || []).filter((a) => a && (a.art === "hinweis" || /^Anlage /.test(String(a.titel || ""))));
  return { abschnitte, tabellen: {}, mitKopf: true };
}
