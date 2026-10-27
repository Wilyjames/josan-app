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
//  les porte parce qu'une PERSONNE les a saisis. Les cases ne se cochent jamais.
//
//  Les annexes de la maison (Personal, Maßnahmen, Kontakte, Vorgaben), l'en-
//  tête de la préparation et la QM-Freigabe ne sont pas sur le formulaire :
//  ils partent sur la feuille annexe, nommée comme telle.
// ============================================================
import { dokumentFeld } from "../objekt.js";
import { stift, zeitBerlin, unterschriftenNachZone, sicherText } from "./werkzeug.js";
// 06.10.2026 — où se pose chaque trait : la MÊME table que l'écran lit.
import { UNTERSCHRIFT_FELDER } from "./unterschriftFelder.js";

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
  bemerkung_8: [{ x: 100, y: 289, max: 440 }, { x: 46, y: 267, max: 494 }],
});
const SIGNATUR = Object.freeze({ kontrolleur: 151, sa: 125 });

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
  for (const [feld, linien] of Object.entries(ZEILEN_S1)) freitext(s1, fonts, feld, wert(D, feld), linien);

  const s2 = stift(pdf, pdf.getPage(1), fonts, protokoll, 2);
  for (const [feld, linien] of Object.entries(ZEILEN_S2)) freitext(s2, fonts, feld, wert(D, feld), linien);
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
