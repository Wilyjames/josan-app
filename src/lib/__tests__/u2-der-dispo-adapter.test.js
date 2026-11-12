// ============================================================
//  UPDATE 2 · 29.09.2026 — L'ADAPTATEUR DE LA GRAMMAIRE DE LA DISPO.
//
//  Le relevé D1 du 28.09 a mesuré le verdict de `parseWorkbook` sur le vrai
//  classeur : zéro semaine, zéro Kasten, zéro ligne, et pourtant `verbrauch`
//  et `preis` revenaient peuplés par les défauts du code. Un silence qui a
//  l'air normal. `dispoImport.js` est la réponse.
//
//  DEUX ÉTAGES.
//    UNITÉ  — les fonctions pures : la découpe Kunde / A-Nr sur ses quatre
//             formes, la quantité et l'article, le contact, l'absence, le
//             classement par le texte.
//    CHAÎNE — un VRAI classeur, construit par `xlsx` dans le banc, écrit dans
//             un tampon et relu comme l'application le relirait ; puis la
//             fusion d'un réimport.
//
//  LES FIXTURES SONT INVENTÉES. Le classeur de la Dispo porte des coordonnées
//  personnelles réelles ; aucun nom, aucun numéro réel n'entre dans le dépôt.
//  Ce qui est reproduit à l'identique, c'est la GRAMMAIRE : les onglets
//  `JJ.MM.AA-JJ.MM.AA`, le lundi en A1 comme vraie date, les sept groupes de
//  six colonnes en A, G, M, S, Y, AE, AK, le triplet LN/LO/RE aux offsets 1 à
//  3, les valeurs d'étiquette en offset 1, 2 ou 4, le Kunde et l'A-Nr dans une
//  seule cellule, les absences en colonne A — et les phrases sans personne des
//  cinq faits de la recette, qui sont la matière du défaut.
//
//  LES FUSIONS DU VRAI CLASSEUR NE SONT PAS REPRODUITES, et c'est sans
//  conséquence : `xlsx` ne stocke la valeur d'une plage fusionnée que dans sa
//  cellule en haut à gauche, exactement là où le banc la pose.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import {
  DISPO_BLATT_MUSTER, DISPO_TAG_SPALTEN, DISPO_SPALTEN_SCHRITT, DISPO_TD_ARTIKEL,
  DISPO_SCHREIBWEISEN, DISPO_HELFER_MIT, spalteName, kundeAnrTeilen, dispoMengeTeilen, dispoKontaktLesen,
  dispoAbsenzLesen, dispoTextErkennen, dispoErkennen, dispoLesen, dispoZusammenfuehren,
} from "../dispoImport.js";
import { packWeek, unpackWeek, zusatzZusammenfassen } from "../woche.js";
import { funktionsCode } from "../funktionen.js";
import { clean } from "../format.js";
import { MATERIAL_STAMMDATEN } from "../../modules/material/logic.js";

/** Le texte mesuré par D1, au caractère près. Il ne nomme personne. */
const ACHTUNG = "ACHTUNG  MAßNAHME IST NICHT VON JOSAN ";
const UNTERLAGEN = "Alle Unterlagen sind in Papierform mitzunehmen, um einen Vorfall wie am Montag zu vermeiden. Ansonsten ist auf die PSA und co. zu achten.";
const ABGESAGT = "Abgesagt Flapo hat kein Einweisung bekommt";

// ------------------------------------------------------------
//  Le classeur inventé
// ------------------------------------------------------------
const adr = (c, r) => XLSX.utils.encode_cell({ c: c - 1, r: r - 1 });
/** Une feuille à partir de `{ "M9": "…" }` — un `Date` devient une vraie
 *  cellule de date, comme en A1 du classeur réel. */
function blatt(zellen, maxZeile, fusionen) {
  const ws = {};
  for (const [a, v] of Object.entries(zellen)) {
    if (v == null || v === "") continue;
    ws[a] = v instanceof Date ? { v, t: "d", z: "dd.mm.yyyy" } : { v: String(v), t: "s" };
  }
  ws["!ref"] = `A1:AP${maxZeile}`;
  // Les fusions du classeur réel sont verticales autant qu'horizontales
  // (D1 §2.3) ; `xlsx` ne stocke la valeur que dans la cellule en haut à
  // gauche, et c'est exactement ce que le banc reproduit.
  if (fusionen) ws["!merges"] = fusionen.map((f) => XLSX.utils.decode_range(f));
  return ws;
}
/** Les sept dates de la ligne 1, plus les abréviations et les deux colonnes
 *  « Gemeldet als » / « Abgerechnet als » — D1 §2.2, première preuve. */
function kopfzeile(montag) {
  const abk = ["MO", "DI", "MI", "DO", "FR", "SA", "SO"];
  const out = {};
  DISPO_TAG_SPALTEN.forEach((b, d) => {
    out[adr(b, 1)] = new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + d);
    out[adr(b + 2, 1)] = abk[d];
    out[adr(b + 4, 1)] = "Gemeldet als";
    out[adr(b + 5, 1)] = "Abgerechnet als";
  });
  return out;
}

const BLATT_21 = "21.09.26-27.09.26";
const BLATT_28 = "28.09.26-04.10.26";

function klasseur() {
  const s21 = blatt({
    ...kopfzeile(new Date(2026, 8, 21)),
    // Le bandeau et deux absences, en colonne A, hors de tout chantier.
    A3: "Mitarbeiter Abwesendheit",
    A5: "R. Fehlende : Von 21.09.2026 bis 25.09.2026",
    A7: "T. Fehlender : Von 23.09.2026 bis 24.09.2026",
    // Ligne de titre : mercredi (groupe M) et vendredi (groupe Y).
    M9: " FSG   (Bf Musterheim)", N9: "LN", O9: "LO", P9: "RE", Q9: "22:00 - 05:00", R9: "FWD  821904",
    Y9: " FSG   (Bf Musterstadt)", Z9: "LN", AA9: "LO", AB9: "RE", AC9: "22:00 - 05:00", AD9: "FWD  A822635",
    // Ligne de personnel : une fonction en offset 0, les croix, les deux noms.
    M10: "SA", N10: "X", P10: "X", Q10: "M. Mustermann", R10: "M. Mustermann",
    // FAIT ④ : l'avertissement se pose en « Gemeldet als » du VENDREDI.
    AC12: ABGESAGT,
    // FAIT ② : deux contacts d'Einweisung différents, en offset 0 du mercredi.
    M14: "Einweisung Flapo und ZMP: 01512345678",
    M15: "Einweisung SAS: T. Muster: 01612345678 / 01712345678",
    // L'écriture « BAE » de la Dispo, que le Wortlaut 223 §28 traduit.
    M17: "BAE", Q17: "K. Musterfrau", R17: "K. Musterfrau",
    // « BED », que le Wortlaut 223 laissait à vérifier et que le Wortlaut 250 (4)
    // tranche : « BED = Bedienner » → 400 ATWS BED. La ligne ouvre du personnel.
    M18: "BED", Q18: "P. Musterknabe",
    // Une fonction FUSIONNÉE sur deux lignes : la seconde n'a pas de cellule.
    M19: "SAS", Q19: "A. Musterperson", Q20: "B. Musterperson",
  }, 22, ["M19:M20"]);
  const s28 = blatt({
    ...kopfzeile(new Date(2026, 8, 28)),
    // Quatre chantiers sur la même ligne de titre.
    A3: " FSG   (Musterkarl)", B3: "LN", C3: "LO", D3: "RE", E3: "21:00 - 06:00", F3: "FWD  A831300",
    G3: "Musterheim.", H3: "LN", I3: "LO", J3: "RE", K3: "Ab 08:50-17:00",
    M3: " FSG   (Musterkarl)", N3: "LN", O3: "LO", P3: "RE", Q3: "22:00 - 06:00", R3: "FWD  ",
    S3: "Musterstadt Nord", T3: "LN", U3: "LO", V3: "RE", W3: "Ab 08:30", X3: "Infrago STG-5335",
    // FAIT ① : l'avertissement de propriété en offset 1 d'une ligne dont
    // l'offset 0 porte l'étiquette `Treffpunkt`.
    A4: "Treffpunkt", B4: ACHTUNG,
    A5: "Einweisung SAS: L. Muster: 01612345678",
    // FAIT ③ : la quantité et l'article côte à côte, offsets 0 et 1.
    M6: "130m ATWS", N6: "4TD",
    // FAIT ⑤ : la consigne documentaire, offset 0 du mardi.
    G7: UNTERLAGEN,
    S8: "SIPLA FÜR VEGETATION BEACHTEN",
    A9: "Ansprechpartner", E9: "F. Muster : 01512345678",
    G10: "Art der Arbeit", H10: "Vegetationsarbeiten",
    A11: "3 X Erdungsgarnitur",
    G12: "Arge Musterfirma",
  }, 20);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, blatt({ A1: "Sicherungsaufsicht", A2: "VOLLZEIT", A4: "M. Mustermann" }, 10), "Mitarbeiter-Liste");
  XLSX.utils.book_append_sheet(wb, blatt({ A3: "Raum" }, 5), "UV-RAUM ( KOBLENZ )");
  XLSX.utils.book_append_sheet(wb, blatt({ A4: "x" }, 5), "FSG Schichten");
  XLSX.utils.book_append_sheet(wb, blatt({ A1: "x" }, 2), "Tabelle1");
  XLSX.utils.book_append_sheet(wb, s21, BLATT_21);
  XLSX.utils.book_append_sheet(wb, s28, BLATT_28);
  // Les deux écritures IRRÉGULIÈRES mesurées par D1 : une semaine à cheval sur
  // deux années, et un onglet dont le tiret est remplacé par une espace.
  XLSX.utils.book_append_sheet(wb, blatt({ A1: "x" }, 2), "29.12-04.01.2026");
  XLSX.utils.book_append_sheet(wb, blatt({ A1: "x" }, 2), "04.05.26 10.05.26");
  // Écrit puis relu : le banc mesure sur un classeur que `xlsx` a produit,
  // pas sur un objet fabriqué à la main.
  return XLSX.read(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }), { type: "buffer", cellDates: true });
}

const WB = klasseur();
const FENSTER_28 = { von: "2026-09-28", bis: "2026-10-04" };
const lesen = (f = FENSTER_28) => dispoLesen(WB, f);
const woche28 = () => lesen().wochen.find((w) => w.blatt === BLATT_28);
const woche21 = () => dispoLesen(WB, { von: "2026-09-21", bis: "2026-09-27" }).wochen.find((w) => w.blatt === BLATT_21);
// 07.10.2026 · Wortlaut 374 et 377 — UNE BAUSTELLE, UNE LIGNE. La lecture ne
// range plus quatre chantiers d'une même ligne de titre dans UN Kasten : chaque
// jour lit sa colonne, et deux noms différents font deux Kästen. Le banc
// cherche donc le Kasten qui PORTE un jour, au lieu de prendre le premier.
const kastenMit = (week, tag) => week.blocks.find((b) => (b.titles[tag] || "").trim());

// ============================================================
//  UNITÉ
// ============================================================
describe("UNITÉ · la grille et la découpe", () => {
  it("① les sept groupes commencent bien en A, G, M, S, Y, AE, AK, de six en six", () => {
    expect(DISPO_SPALTEN_SCHRITT).toBe(6);
    expect(DISPO_TAG_SPALTEN.map(spalteName)).toEqual(["A", "G", "M", "S", "Y", "AE", "AK"]);
    // Sept fois six font quarante-deux, et AP est la quarante-deuxième colonne.
    expect(spalteName(DISPO_TAG_SPALTEN[6] + 5)).toBe("AP");
  });

  it("② le filtre d'onglets accepte les DEUX écritures d'année, et refuse les listes", () => {
    for (const n of ["07.09.26-13.09.26", "12.01-18.01.26", "09.02.2026-15.02.2026",
      "29.12-04.01.2026", "04.05.26 10.05.26", "04.01.27-10.01.2027"])
      expect(DISPO_BLATT_MUSTER.test(n), n).toBe(true);
    for (const n of ["Mitarbeiter-Liste", "UV-RAUM ( KOBLENZ )", "Tabelle1", "FSG Schichten",
      "UV Listen 2026", "Stammdaten"])
      expect(DISPO_BLATT_MUSTER.test(n), n).toBe(false);
  });

  it("③ le Kunde et l'A-Nr se découpent sur les QUATRE formes, et le brut reste", () => {
    const a = kundeAnrTeilen("Infrago A719293");
    expect(a).toMatchObject({ kunde: "Infrago", anr: "A719293", regel: "A-Nummer", verlustfrei: true });
    expect(kundeAnrTeilen("FWD  821904")).toMatchObject({ kunde: "FWD", anr: "821904", regel: "sechs Ziffern" });
    expect(kundeAnrTeilen("Musterbau SBR - 5163")).toMatchObject({ kunde: "Musterbau", anr: "SBR - 5163", regel: "SBR" });
    expect(kundeAnrTeilen("Infrago STG-5335")).toMatchObject({ kunde: "Infrago", anr: "STG-5335", regel: "STG" });
    // Et le cas où il n'y a PAS de numéro : `anr` reste VIDE, jamais inventé.
    for (const t of ["Arge Musterfirma", "Infrago Projekt FSG", "FWD  "]) {
      const r = kundeAnrTeilen(t);
      expect(r.anr, t).toBe("");
      expect(r.kunde, t).toBe(t.replace(/\s+/g, " ").trim());
      expect(r.regel).toBe("kein Aktenzeichen");
    }
    expect(a.roh, "le texte d'origine ne bouge pas").toBe("Infrago A719293");
    expect(kundeAnrTeilen("FWD  A822635").roh).toBe("FWD  A822635");
  });

  it("④ « 4TD » est une quantité de matériel, JAMAIS un nombre de Box", () => {
    expect(dispoMengeTeilen("130m ATWS")).toMatchObject({ menge: "130", einheit: "m", name: "ATWS" });
    expect(dispoMengeTeilen("4TD")).toMatchObject({ menge: "4", einheit: "", name: "TD" });
    expect(dispoMengeTeilen("3 X Erdungsgarnitur")).toMatchObject({ menge: "3", einheit: "", name: "Erdungsgarnitur" });
    expect(dispoMengeTeilen("6 X Sh2")).toMatchObject({ menge: "6", name: "Sh2" });
    expect(dispoMengeTeilen("5Sh2 Scheiben")).toMatchObject({ menge: "5", name: "Sh2 Scheiben" });
    expect(dispoMengeTeilen("12 x Sh2 Scheiben")).toMatchObject({ menge: "12", name: "Sh2 Scheiben" });
    // Et ce que la règle REFUSE, pour ne pas attraper une consigne (D1 §7-2).
    for (const t of ["hier wurde nur 100m aufgebaut", "Gleismagnet 1000 Hz", "09:00-17:00",
      "821904", "01512345678", ACHTUNG, UNTERLAGEN])
      expect(dispoMengeTeilen(t), t).toBeNull();
  });

  it("⑤ les articles TD nommés ici sont exactement ceux du CATALOGUE", () => {
    const ausKatalog = MATERIAL_STAMMDATEN.filter((x) => /-td$/.test(x.id)).map((x) => x.id);
    expect([...DISPO_TD_ARTIKEL].sort()).toEqual(ausKatalog.sort());
    expect(DISPO_TD_ARTIKEL).toHaveLength(2);
  });

  it("⑤ bis chaque écriture propre à la Dispo mène à une fonction RÉELLE", () => {
    // La table locale ne doit contenir que ce que le Wortlaut a tranché, et
    // chaque cible doit exister dans le catalogue de la maison — sinon elle
    // traduirait vers le vide, et la fonction disparaîtrait à la relecture.
    for (const [sigle, ziel] of Object.entries(DISPO_SCHREIBWEISEN)) {
      expect(funktionsCode(sigle), `${sigle} est bien INCONNU de la maison`).toBeNull();
      expect(funktionsCode(ziel), `${sigle} → ${ziel} existe au catalogue`).toBeTruthy();
    }
    // 07.10.2026 : BAE est devenu le sigle officiel de 250 ; la maison le lit
    // elle-même, il sort de la table de la Dispo.
    // 08.10.2026 : Wortlaut 463 ①, « Absperrposten » est SIPO (le propriétaire : « oui »).
    expect(DISPO_SCHREIBWEISEN).toEqual({ BED: "ATWS BED", ABSPERRPOSTEN: "SIPO" });
    expect(funktionsCode("SIPO"), "Wortlaut 463 ① : Absperrposten = 100").toBe("100");
    // Wortlaut 463 ② puis 464 à 466 : « HFE » mène le Helfer à 425, et
    // « ATWS » à 200 ARB (le propriétaire : « je crois  que Helfer atws = arbeiter ») ;
    // ni 375 HIB (464, 465) ni 400 ATWS BED (465).
    expect(DISPO_HELFER_MIT).toEqual({ "400": "ARB", "425": "HFE" });
    expect(funktionsCode("ARB"), "Wortlaut 466 : Helfer ATWS = Arbeiter, 200").toBe("200");
    expect(funktionsCode("HFE")).toBe("425");
    expect(funktionsCode("BAE"), "Wortlaut 223 §28 : BAE = 250 BAE").toBe("250");
    expect(funktionsCode("BE"), "l'ancien sigle reste lu").toBe("250");
    // « BED » est entré le 29.09 : Wortlaut 250 (4), « BED = Bedienner », et la
    // seule fonction « Bediener » sans qualificatif du catalogue est 400 ATWS BED.
    expect(funktionsCode("ATWS BED"), "Wortlaut 250 (4) : BED = 400 ATWS BED").toBe("400");
  });

  it("⑥ le contact se lit avec ou sans étiquette, et « 15H » n'est pas un téléphone", () => {
    expect(dispoKontaktLesen("F. Muster : 01512345678", 0)).toEqual({ name: "F. Muster", tel: "01512345678" });
    expect(dispoKontaktLesen("Einweisung SAS: T. Muster: 01612345678", 1)).toEqual({ name: "T. Muster", tel: "01612345678" });
    expect(dispoKontaktLesen("Einweisung Flapo und ZMP: 01512345678", 1).name).toBe("");
    expect(dispoKontaktLesen("Einweisung Flapo und ZMP: 01512345678", 1).tel).toBe("01512345678");
  });

  it("⑦ une absence se lit, et son nom n'est rapproché de PERSONNE", () => {
    const a = dispoAbsenzLesen("R. Fehlende : Von 21.09.2026 bis 25.09.2026");
    expect(a).toEqual({ name: "R. Fehlende", von: "2026-09-21", bis: "2026-09-25",
      roh: "R. Fehlende : Von 21.09.2026 bis 25.09.2026" });
    expect(Object.prototype.hasOwnProperty.call(a, "maId"), "aucun identifiant deviné").toBe(false);
    expect(dispoAbsenzLesen("Mitarbeiter Abwesendheit")).toBeNull();
    expect(dispoAbsenzLesen("Reutlingen")).toBeNull();
  });

  it("⑧ le classement par le texte suit son échelle, et ne confirme jamais rien", () => {
    expect(dispoTextErkennen(ACHTUNG)).toMatchObject({ art: "warnung", eigentum: "fremd", kritisch: true });
    expect(dispoTextErkennen("Einweisung Flapo und ZMP: 01512345678")).toMatchObject({ art: "kontakt", kontaktArt: "einweisung_flapo" });
    expect(dispoTextErkennen("Einweisung SAS: T. Muster: 01612345678")).toMatchObject({ art: "kontakt", kontaktArt: "einweisung_sas" });
    // Sans numéro, « Einweisung » est une CONSIGNE, pas un contact vide.
    expect(dispoTextErkennen("EINWEISUNG VOR ORT")).toMatchObject({ art: "hinweis", kategorie: "organisation" });
    expect(dispoTextErkennen("EINWEISUNG um 15H voer Ort :")).toMatchObject({ art: "hinweis" });
    expect(dispoTextErkennen(ABGESAGT)).toMatchObject({ art: "warnung", kritisch: true });
    expect(dispoTextErkennen("AUSFALL")).toMatchObject({ art: "warnung" });
    expect(dispoTextErkennen("BITTE  SIPLA  BEACHTEN")).toMatchObject({ art: "warnung" });
    expect(dispoTextErkennen(UNTERLAGEN), "« Unterlagen » vient avant « PSA »")
      .toMatchObject({ art: "hinweis", kategorie: "dokumente" });
    expect(dispoTextErkennen("SIPLA FÜR VEGETATION BEACHTEN")).toMatchObject({ art: "hinweis", kategorie: "sicherheit" });
    // Et ce que la règle ne sait pas nommer reste sans nom.
    expect(dispoTextErkennen("Arge Musterfirma")).toBeNull();
    expect(dispoTextErkennen("")).toBeNull();
  });
});

// ============================================================
//  CHAÎNE · le classeur
// ============================================================
describe("CHAÎNE · reconnaître les onglets", () => {
  it("⑨ seuls les onglets de SEMAINE sont retenus, avec leur lundi lu en A1", () => {
    const e = dispoErkennen(WB);
    expect(e.map((x) => x.blatt)).toEqual([BLATT_21, BLATT_28, "29.12-04.01.2026", "04.05.26 10.05.26"]);
    expect(e[0]).toMatchObject({ tag: "21.09-27.09.26", montag: "2026-09-21", quelle: "A1" });
    expect(e[1]).toMatchObject({ tag: "28.09-04.10.26", montag: "2026-09-28", quelle: "A1" });
    // Sans date en A1, le lundi se reconstruit depuis le nom — et une semaine
    // à cheval sur deux années retrouve la BONNE année de début.
    expect(e[2]).toMatchObject({ montag: "2025-12-29", quelle: "blattname" });
    expect(e[3]).toMatchObject({ montag: "2026-05-04", quelle: "blattname" });
  });

  it("⑩ SANS fenêtre, rien n'est lu : « jamais toute l'année sans choix »", () => {
    const r = dispoLesen(WB, {});
    expect(r.fenster.fehlt).toBe(true);
    expect(r.wochen).toHaveLength(0);
    expect(r.uebersprungen.map((x) => x.grund)).toEqual(Array(4).fill("kein Zeitraum"));
    expect(dispoLesen(WB).wochen).toHaveLength(0);
  });

  it("⑪ la fenêtre borne l'import à la semaine choisie", () => {
    const r = lesen();
    expect(r.wochen.map((w) => w.blatt)).toEqual([BLATT_28]);
    expect(r.uebersprungen.find((x) => x.blatt === BLATT_21).grund).toBe("ausserhalb");
    // Une fenêtre à cheval prend les deux semaines qu'elle coupe.
    expect(dispoLesen(WB, { von: "2026-09-25", bis: "2026-09-29" }).wochen.map((w) => w.blatt))
      .toEqual([BLATT_21, BLATT_28]);
  });
});

describe("CHAÎNE · les cinq faits de la recette D1", () => {
  it("⑫ FAIT ① — l'avertissement de propriété n'est PAS un Treffpunkt", () => {
    const { week, zellen } = woche28();
    const lundi = week.blocks[0].days[0];
    expect(lundi.tp, "la ligne Treffpunkt n'a trouvé aucune valeur, et c'est juste").toBe("");
    expect(lundi.z.eigentum).toEqual({ massnahme: "fremd", quelle: "import", roh: ACHTUNG });
    // Le reste de la propriété reste À RENSEIGNER : la cellule ne dit rien du
    // personnel, du matériel, de la prestation ni du nom de l'entreprise.
    for (const f of ["personal", "material", "leistung", "firma"])
      expect(Object.prototype.hasOwnProperty.call(lundi.z.eigentum, f), f).toBe(false);
    const h = lundi.z.hinweise.find((x) => x.roh === ACHTUNG);
    expect(h.kritisch).toBe(true);
    expect(h.klassifizierung, "proposé, jamais confirmé").toBe("vorgeschlagen");
    expect(h.roh).toHaveLength(38);
    const z = zellen.find((x) => x.adresse === "B4");
    expect(z).toMatchObject({ art: "warnung", ziel: "feld", klassifizierung: "vorgeschlagen", regel: "eigentum-fremd" });
    expect(zellen.find((x) => x.adresse === "A4")).toMatchObject({ art: "etikette", ziel: null });
  });

  it("⑬ FAIT ② — M14 et M15 deviennent DEUX contacts d'Einweisung différents", () => {
    const { week } = woche21();
    const mittwoch = week.blocks[0].days[2];
    expect(mittwoch.z.kontakte).toHaveLength(2);
    expect(mittwoch.z.kontakte.map((k) => k.art)).toEqual(["einweisung_flapo", "einweisung_sas"]);
    expect(mittwoch.z.kontakte[1]).toMatchObject({ name: "T. Muster", geltung: "schicht", quelle: "import" });
    expect(mittwoch.z.kontakte[1].tel).toContain("01612345678");
    expect(mittwoch.z.kontakte[0].roh).toBe("Einweisung Flapo und ZMP: 01512345678");
    // Une note importée ne pose JAMAIS l'état d'une Einweisung.
    expect(mittwoch.z.einweisung).toBeUndefined();
  });

  it("⑭ FAIT ③ — « 130m ATWS » et « 4TD » : quantité et unité distinctes, aucune Box", () => {
    const { week } = woche28();
    const mat = week.blocks[0].mat;
    expect(mat).toHaveLength(3);
    const atws = mat.find((m) => m.name === "ATWS");
    expect(atws).toMatchObject({ tag: 2, menge: "130", einheit: "m" });
    const td = mat.find((m) => m.name === "TD");
    expect(td).toMatchObject({ tag: 2, menge: "4", einheit: "" });
    // Wortlaut 224 ② : « 4TD » n'est JAMAIS un nombre de Box.
    for (const m of mat) expect(Object.prototype.hasOwnProperty.call(m, "boxen"), m.name).toBe(false);
    expect(mat.find((m) => m.name === "Erdungsgarnitur")).toMatchObject({ tag: 0, menge: "3" });
    // Et le texte d'origine reste accessible à côté de ce qui en a été classé.
    const roh = week.blocks[0].days[2].z.bemerkungen.map((b) => b.roh);
    expect(roh).toEqual(["130m ATWS", "4TD"]);
  });

  it("⑮ FAIT ④ — l'annulation reste sur CE jour, et n'annule rien", () => {
    const { week } = woche21();
    const freitag = kastenMit(week, 4).days[4];
    const h = freitag.z.hinweise[0];
    expect(h.kritisch).toBe(true);
    expect(h.text, "la cause d'annulation est conservée mot pour mot").toBe(ABGESAGT);
    expect(h.geltung).toBe("schicht");
    expect(h.klassifizierung).toBe("vorgeschlagen");
    // Le statut du jour n'est PAS posé : une note ne décide pas d'une Schicht.
    expect(freitag.status).toBe("");
    expect(freitag.kritisch).toBe("");
    // Et le mercredi, lui, n'a reçu AUCUN avertissement : l'annulation du
    // vendredi ne s'est pas répandue sur les autres jours du Kasten.
    expect(((kastenMit(week, 2).days[2].z || {}).hinweise || []).some((x) => x.kritisch)).toBe(false);
    expect(JSON.stringify(kastenMit(week, 2).days[2])).not.toContain("Abgesagt");
    // Enfin : la colonne « Gemeldet als » n'a fabriqué AUCUN faux Mitarbeiter.
    const noms = week.blocks.flatMap((b) => b.pers.flatMap((p) => p.perDay.map((x) => x.gemeldet))).filter(Boolean);
    expect(noms).not.toContain(ABGESAGT);
    expect(noms.some((n) => /abgesagt/i.test(n))).toBe(false);
  });

  it("⑯ FAIT ⑤ — G9 apparaît comme consigne DOCUMENTAIRE", () => {
    const { week, zellen } = woche28();
    const dienstag = kastenMit(week, 1).days[1];
    const h = dienstag.z.hinweise.find((x) => x.roh === UNTERLAGEN);
    expect(h.kategorie).toBe("dokumente");
    expect(h.text).toBe(UNTERLAGEN);
    expect(h.klassifizierung).toBe("vorgeschlagen");
    // Une consigne ne reçoit pas `kritisch: false` : on ne sait pas qu'elle
    // est anodine, et absent se lit « à renseigner » (n°450).
    expect(Object.prototype.hasOwnProperty.call(h, "kritisch")).toBe(false);
    expect(zellen.find((x) => x.adresse === "G7")).toMatchObject({ art: "hinweis", ziel: "feld", regel: "kategorie:dokumente" });
    expect(dienstag.z.artDerArbeit).toBe("Vegetationsarbeiten");
  });
});

describe("CHAÎNE · ce que la lecture rend, et ce qu'elle ne touche pas", () => {
  it("⑰ la grille est lue : titres, horaires, Kunde et A-Nr, croix et fonctions", () => {
    const { week } = woche28();
    expect(week.tag).toBe("28.09-04.10.26");
    // Quatre titres sur une ligne, trois chantiers : « FSG (Musterkarl) » le
    // lundi et le mercredi (une Baustelle, une ligne), « Musterheim. » le mardi,
    // « Musterstadt Nord » le jeudi (Wortlaut 374).
    expect(week.blocks).toHaveLength(3);
    const b = kastenMit(week, 0);
    // Le titre est NETTOYÉ, comme partout dans la maison (le classeur écrit
    // « ␣FSG␣␣␣(Musterkarl) ») ; le brut reste dans la cellule de l'aperçu.
    expect(b.titles.slice(0, 4)).toEqual(["FSG (Musterkarl)", "", "FSG (Musterkarl)", ""]);
    expect(kastenMit(week, 1).titles.slice(0, 4)).toEqual(["", "Musterheim.", "", ""]);
    expect(kastenMit(week, 3).titles.slice(0, 4)).toEqual(["", "", "", "Musterstadt Nord"]);
    expect(b.days[0]).toMatchObject({ uhrzeit: "21:00 - 06:00", kunde: "FWD", anr: "A831300" });
    expect(kastenMit(week, 1).days[1]).toMatchObject({ uhrzeit: "Ab 08:50-17:00", kunde: "", anr: "" });
    expect(b.days[2]).toMatchObject({ uhrzeit: "22:00 - 06:00", kunde: "FWD", anr: "" });
    expect(kastenMit(week, 3).days[3]).toMatchObject({ kunde: "Infrago", anr: "STG-5335" });
    expect(b.days[0].ap).toBe("F. Muster : 01512345678");
    const k = b.days[0].z.kontakte;
    expect(k.map((x) => x.art)).toEqual(["einweisung_sas", "ansprechpartner"]);
    expect(k[1]).toMatchObject({ name: "F. Muster", tel: "01512345678" });
    const w21 = woche21().week;
    expect(kastenMit(w21, 2).days[2]).toMatchObject({ ln: "X", re: "X", lo: "" });
    expect(kastenMit(w21, 2).pers[0].perDay[2]).toMatchObject({ funktion: "SA", gemeldet: "M. Mustermann", abgerechnet: "M. Mustermann" });
  });

  it("⑰ bis « BAE » et « BED » sont traduits parce que le Wortlaut les a tranchés (223 §28, 250 (4))", () => {
    const b = woche21().week.blocks[0];
    const zeilen = b.pers.map((p) => p.perDay[2]).filter((x) => clean(x.gemeldet) || clean(x.funktion));
    // Wortlaut 223 §28 : « BAE = Bahnerder (250 BAE dans l'application) ».
    const bae = zeilen.find((x) => x.gemeldet === "K. Musterfrau");
    expect(bae, "la ligne existe, elle ne part plus en « à classifier »").toBeTruthy();
    // 07.10.2026 : BAE est un sigle de la maison ; il se garde tel quel, comme
    // « SA » (⑥), et la relecture le réécrit en écriture officielle.
    expect(bae.funktion).toBe("BAE");
    expect(unpackWeek(packWeek(woche21().week)).blocks[0].pers
      .flatMap((p) => p.perDay).find((x) => x.gemeldet === "K. Musterfrau").funktion).toBe("250 BAE");
    // « BED » : Wortlaut 250 (4), « BED = Bedienner » → 400 ATWS BED. La ligne
    // devient du personnel ; son nom n'attend plus un humain.
    const bed = zeilen.find((x) => x.gemeldet === "P. Musterknabe");
    expect(bed, "Wortlaut 250 (4) : la ligne BED ouvre du personnel").toBeTruthy();
    expect(bed.funktion).toBe("400 ATWS BED");
    const q18 = woche21().zellen.find((x) => x.adresse === "Q18");
    expect(q18 && q18.art, "Q18 n est plus « à classifier »").not.toBe("unbekannt");
  });

  it("⑰ ter une fonction FUSIONNÉE sur deux lignes couvre la seconde", () => {
    // D1 §2.3 : « une fusion verticale fait qu'une même valeur couvre deux
    // lignes, et la valeur n'est stockée que dans la cellule en haut à
    // gauche ». Sans cela, le nom de la seconde ligne partait en « à
    // classifier » alors que c'est un nom, tout simplement.
    const w = woche21();
    const noms = w.week.blocks[0].pers.map((p) => p.perDay[2])
      .filter((x) => /Musterperson$/.test(x.gemeldet));
    expect(noms.map((x) => x.gemeldet)).toEqual(["A. Musterperson", "B. Musterperson"]);
    expect(noms.map((x) => x.funktion)).toEqual(["SAS", "SAS"]);
    // La fonction n'est enregistrée qu'UNE fois, à son ancre : la ligne
    // couverte en hérite pour se faire reconnaître, elle n'ajoute pas une
    // seconde cellule là où le classeur n'en a qu'une.
    expect(w.zellen.filter((x) => x.adresse === "M20")).toHaveLength(0);
    expect(w.zellen.filter((x) => x.adresse === "M19")).toHaveLength(1);
  });

  it("⑱ les absences sortent À PART, et rien ne les écrit dans la semaine", () => {
    const r = dispoLesen(WB, { von: "2026-09-21", bis: "2026-09-27" });
    expect(r.absenzen).toHaveLength(2);
    expect(r.absenzen[0]).toMatchObject({ name: "R. Fehlende", von: "2026-09-21", bis: "2026-09-25", blatt: BLATT_21 });
    expect(r.absenzen[1]).toMatchObject({ name: "T. Fehlender", von: "2026-09-23", bis: "2026-09-24" });
    // Aucun nom d'absence n'est entré dans un Kasten.
    expect(JSON.stringify(r.wochen[0].week)).not.toContain("Fehlend");
    const z = r.wochen[0].zellen.find((x) => x.adresse === "A5");
    expect(z).toMatchObject({ art: "absenz", ziel: null });
  });

  it("⑲ le classeur ne TOUCHE JAMAIS au personnel de la maison", () => {
    const r = lesen();
    // Ni feuille `Stammdaten` lue, ni `Mitarbeiter-Liste` interprétée : le
    // résultat n'a pas de fiche de personnel du tout (D1 §4, cause 4).
    expect(Object.prototype.hasOwnProperty.call(r, "stammdaten")).toBe(false);
    expect(JSON.stringify(r)).not.toContain("VOLLZEIT");
    expect(JSON.stringify(r)).not.toContain("Sicherungsaufsicht");
  });

  it("⑳ RIEN n'est perdu : les comptes bouclent, et l'inconnu se montre", () => {
    const { zellen, statistik } = woche28();
    expect(statistik.gelesen).toBe(zellen.length);
    expect(statistik.zugeordnet + statistik.struktur + statistik.ohneZiel).toBe(statistik.gelesen);
    expect(statistik.unbekannt).toBeGreaterThan(0);
    expect(statistik.vorgeschlagen).toBeGreaterThan(0);
    // « Arge Musterfirma » n'a pas de règle : il garde son texte, sans
    // catégorie proposée et sans `kritisch`, et il attend un humain.
    const z = zellen.find((x) => x.adresse === "G12");
    expect(z).toMatchObject({ art: "unbekannt", ziel: "feld", klassifizierung: "vorgeschlagen" });
    const h = kastenMit(woche28().week, 1).days[1].z.hinweise.find((x) => x.roh === "Arge Musterfirma");
    expect(h.text).toBe("Arge Musterfirma");
    expect(Object.prototype.hasOwnProperty.call(h, "kategorie")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(h, "kritisch")).toBe(false);
  });

  it("㉑ chaque cellule dit son chantier, sa date et son champ — c'est l'aperçu", () => {
    const { zellen } = woche28();
    const z = zellen.find((x) => x.adresse === "F3");
    expect(z).toMatchObject({ tag: 0, datum: "2026-09-28", kasten: 0, ziel: "tag", feld: "kunde + anr", regel: "kunde-anr:A-Nummer" });
    expect(zellen.find((x) => x.adresse === "M6")).toMatchObject({ datum: "2026-09-30", feld: "mat[]" });
  });

  it("㉒ la semaine lue traverse le magasin compact sans rien perdre", () => {
    const w = woche28().week;
    const relu = unpackWeek(packWeek(w));
    expect(relu.blocks[0].days[0].z.eigentum.roh).toBe(ACHTUNG);
    expect(packWeek(relu)).toEqual(packWeek(w));
    const badge = zusatzZusammenfassen(relu.blocks[0].days[0].z);
    expect(badge).toMatchObject({ kritisch: true, fremd: true, alarm: true, prioritaet: "kritisch" });
    expect(badge.kontakte).toBe(2);
  });
});

// ============================================================
//  CHAÎNE · le réimport
// ============================================================
describe("CHAÎNE · dispoZusammenfuehren", () => {
  it("㉓ réimporter le même classeur ne DOUBLE ni une note ni un contact", () => {
    const a = woche28().week;
    const b = woche28().week;
    const m = dispoZusammenfuehren(a, b);
    expect(m.blocks).toHaveLength(3);
    const lundiA = kastenMit(a, 0).days[0], lundiM = kastenMit(m, 0).days[0];
    expect(lundiM.z.hinweise).toHaveLength(lundiA.z.hinweise.length);
    expect(lundiM.z.kontakte).toHaveLength(lundiA.z.kontakte.length);
    expect(kastenMit(m, 2).days[2].z.bemerkungen.map((x) => x.roh)).toEqual(["130m ATWS", "4TD"]);
    expect(kastenMit(m, 0).mat).toHaveLength(3);
    for (const tag of [0, 1, 3]) expect(kastenMit(m, tag).pers).toHaveLength(kastenMit(a, tag).pers.length);
    // Et un troisième tour ne change plus rien.
    expect(JSON.stringify(kastenMit(dispoZusammenfuehren(m, woche28().week), 0).days[0].z))
      .toBe(JSON.stringify(lundiM.z));
  });

  it("㉔ une correction humaine n'est JAMAIS écrasée par un réimport", () => {
    const maison = woche28().week;
    const lundi = maison.blocks[0].days[0];
    // La maison a relu l'avertissement, corrigé son texte et l'a CONFIRMÉ.
    const h = lundi.z.hinweise.find((x) => x.roh === ACHTUNG);
    h.text = "Maßnahme gehört der Musterbau GmbH";
    h.klassifizierung = "bestaetigt";
    h.kategorie = "sicherheit";
    // Elle a nommé l'entreprise, et posé l'état de l'Einweisung à la main.
    lundi.z.eigentum = { massnahme: "fremd", firma: "Musterbau GmbH", personal: "fremd", quelle: "hand" };
    lundi.z.einweisung = { pflicht: true, status: "erfolgt", quelle: "hand", zeit: "2026-09-28T12:00:00.000Z" };
    lundi.z.bemerkungen = [{ id: "hand:7", text: "Mit dem Bauleiter geklärt", quelle: "hand", geltung: "baustelle" }];
    lundi.tp = "Parkplatz Nord";

    const m = dispoZusammenfuehren(maison, woche28().week);
    const nach = m.blocks[0].days[0];
    const hn = nach.z.hinweise.filter((x) => x.roh === ACHTUNG);
    expect(hn, "une seule note, pas deux").toHaveLength(1);
    expect(hn[0].text).toBe("Maßnahme gehört der Musterbau GmbH");
    expect(hn[0].klassifizierung).toBe("bestaetigt");
    expect(hn[0].kategorie).toBe("sicherheit");
    expect(nach.z.eigentum).toEqual({ massnahme: "fremd", firma: "Musterbau GmbH", personal: "fremd", quelle: "hand" });
    expect(nach.z.einweisung.status, "l'import ne pose ni ne défait un état").toBe("erfolgt");
    expect(nach.z.bemerkungen.filter((x) => x.quelle === "hand")).toHaveLength(1);
    expect(nach.tp, "un champ de base déjà rempli ne bouge pas").toBe("Parkplatz Nord");
  });

  it("㉕ un champ VIDE, lui, se remplit — la fusion comble les trous", () => {
    const maison = woche28().week;
    maison.blocks[0].days[2].uhrzeit = "";
    maison.blocks[0].days[2].kunde = "";
    delete maison.blocks[0].days[2].z;
    maison.blocks[0].mat = [];
    const m = dispoZusammenfuehren(maison, woche28().week);
    expect(m.blocks[0].days[2].uhrzeit).toBe("22:00 - 06:00");
    expect(m.blocks[0].days[2].kunde).toBe("FWD");
    expect(m.blocks[0].days[2].z.bemerkungen).toHaveLength(2);
    expect(m.blocks[0].mat).toHaveLength(3);
  });

  it("㉖ un Kasten INCONNU de la maison s'ajoute, il n'écrase personne", () => {
    const maison = { tag: "28.09-04.10.26", monday: woche28().week.monday, blocks: [] };
    const m = dispoZusammenfuehren(maison, woche28().week);
    expect(m.blocks).toHaveLength(3);
    expect(kastenMit(m, 0).days[0].z.eigentum.massnahme).toBe("fremd");
    // Elle est PURE : ni l'une ni l'autre des deux entrées n'a bougé.
    expect(maison.blocks).toHaveLength(0);
    expect(dispoZusammenfuehren(null, null)).toBeNull();
    expect(dispoZusammenfuehren(maison, null).blocks).toHaveLength(0);
  });
});

// ============================================================
//  29.09 · LES DOUBLONS SONT MESURÉS (B4, point 2). L'aperçu disait « Kein
//  Doppel gefunden » sans que l'importeur ait jamais cherché un doublon : un
//  inconnu montré comme un fait. Un doublon est une cellule qui redit, dans le
//  même Kasten, le même jour, la même colonne et le même champ, le même texte
//  qu'une cellule déjà lue sur une AUTRE ligne. Les étiquettes se répètent par
//  construction et n'en sont jamais ; « Gemeldet als » et « Abgerechnet als »
//  portent le même nom côte à côte par construction et n'en sont pas non plus.
//  Le premier exemplaire reste, les suivants sont marqués.
// ============================================================
describe("CHAÎNE · les doublons sont mesurés, jamais supposés", () => {
  const BLATT_05 = "05.10.26-11.10.26";
  const FENSTER_05 = { von: "2026-10-05", bis: "2026-10-11" };
  function klasseurMit(doppelt) {
    const zellen = {
      ...kopfzeile(new Date(2026, 9, 5)),
      A3: " FSG   (Bf Musterdorf)", B3: "LN", C3: "LO", D3: "RE", E3: "22:00 - 05:00", F3: "FWD  900001",
      A4: "SA", B4: "X", D4: "X", E4: "M. Mustermann", F4: "M. Mustermann",
      A6: "130m ATWS", B6: "4TD",
    };
    if (doppelt) {
      zellen.A5 = "SA"; zellen.B5 = "X"; zellen.D5 = "X"; zellen.E5 = "M. Mustermann"; zellen.F5 = "M. Mustermann";
      zellen.A7 = "130m ATWS"; zellen.B7 = "4TD";
    }
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, blatt(zellen, 10), BLATT_05);
    return XLSX.read(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }), { type: "buffer", cellDates: true });
  }
  const ligne = (a) => Number(String(a).replace(/^[A-Z]+/, ""));

  it("㉗ sans répétition, zéro doublon — et le compte EXISTE, il ne manque pas", () => {
    const e = dispoLesen(klasseurMit(false), FENSTER_05);
    const w = e.wochen.find((x) => x.blatt === BLATT_05);
    expect(w.statistik.duplikate).toBe(0);
    expect(e.statistik.duplikate).toBe(0);
    expect(w.zellen.some((z) => z.duplikat === true)).toBe(false);
    // « Gemeldet als » et « Abgerechnet als » côte à côte ne sont pas un doublon.
    expect(w.zellen.filter((z) => clean(z.wert) === "M. Mustermann")).toHaveLength(2);
  });

  it("㉘ la même personne et la même position redites sur une autre ligne sont marquées, la première reste", () => {
    const e = dispoLesen(klasseurMit(true), FENSTER_05);
    const w = e.wochen.find((x) => x.blatt === BLATT_05);
    const doppel = w.zellen.filter((z) => z.duplikat === true);
    expect(w.statistik.duplikate).toBeGreaterThan(0);
    expect(w.statistik.duplikate).toBe(doppel.length);
    expect(e.statistik.duplikate).toBe(doppel.length);
    for (const z of doppel) { expect(z.ziel, z.adresse).toBeTruthy(); expect(z.art, z.adresse).not.toBe("etikette"); }
    // La répétition est aux lignes 5 et 7 ; les lignes 4 et 6 restent telles quelles.
    expect(doppel.every((z) => [5, 7].includes(ligne(z.adresse)))).toBe(true);
    expect(w.zellen.filter((z) => [4, 6].includes(ligne(z.adresse))).some((z) => z.duplikat)).toBe(false);
    expect(doppel.some((z) => clean(z.wert) === "M. Mustermann"), "le nom redit est vu").toBe(true);
    expect(doppel.some((z) => /ATWS|TD/.test(String(z.wert))), "la position redite est vue").toBe(true);
    // L'invariant de B1 tient toujours.
    const s = w.statistik;
    expect(s.gelesen).toBe(s.zugeordnet + s.struktur + s.ohneZiel);
  });
});
