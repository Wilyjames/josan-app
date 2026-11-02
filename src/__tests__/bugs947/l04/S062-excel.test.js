// ============================================================
//  BUGS-947 · L04 · S062-2 / S062-3 / S062-4 / S062-6 / S062-8 — L IMPORT
//  EXCEL : UN NOMBRE TAPE A LA MAIN, UNE LISTE TRONQUEE, UN MOT DE PASSE
//  PUBLIC.  `src/lib/excel.js`.
//
//   · S062-2 / S062-4 — les colonnes d argent et les cellules S7/S8 se
//     lisaient avec `+v`. « 1.234,56 » ou « 8,5 » tapes a la main donnaient
//     NaN, devenu 0 sans un mot (S062-2) ou ignore, l ancienne valeur restant
//     en place (S062-4). Un seul lecteur desormais : `zahlAusZelle`.
//   · S062-3 / S062-6 — la boucle d import s arretait a la ligne 220 alors que
//     l export n a aucune borne : au-dela de 217 salaries, l aller-retour en
//     PERDAIT sans un mot.
//   · S062-8 — le PIN valait les quatre derniers chiffres du telephone, et
//     « 0000 » sans telephone. Un compte s ouvrait avec quatre zeros.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { parseWorkbook, parseRegister, zahlAusZelle, neuePin } from "../../../lib/excel.js";

/** Une feuille Stammdaten telle que le classeur de la maison la porte :
 *  H = nom, I = Startpunkt, J = telephone. */
function classeurStammdaten(zeilen, extra = {}) {
  const aoa = [];
  for (let i = 0; i < 3; i++) aoa.push([]);
  for (const [i, z] of zeilen.entries()) {
    const r = [];
    r[7] = z.name; r[8] = z.start || "Musterstadt"; r[9] = z.tel || "";
    aoa[3 + i] = r;
  }
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  for (const [addr, v] of Object.entries(extra)) ws[addr] = { t: typeof v === "number" ? "n" : "s", v };
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Stammdaten");
  return wb;
}

describe("BUGS-947 L04 · S062 · l import Excel ne perd plus ni chiffre ni personne", () => {
  it("① S062-4 — « 8,5 » en S7 est un nombre, plus un NaN ignore", () => {
    const wb = classeurStammdaten([{ name: "Anna Weber", tel: "+49 171 1234567" }],
      { S7: "8,5", S8: "1.234,56" });
    const r = parseWorkbook(wb);
    expect(r.stammdaten.verbrauch, "huit litres et demi aux cent").toBe(8.5);
    expect(r.stammdaten.preis, "mille deux cent trente-quatre euros cinquante-six").toBe(1234.56);
  });

  it("② le lecteur de nombre connait la maison allemande, et refuse l ambigu", () => {
    expect(zahlAusZelle("1.234,56")).toBe(1234.56);
    expect(zahlAusZelle("8,5")).toBe(8.5);
    expect(zahlAusZelle("37.5"), "un point suivi d un seul chiffre est la decimale").toBe(37.5);
    expect(zahlAusZelle(12.25)).toBe(12.25);
    expect(zahlAusZelle("1.500"), "mille cinq cents").toBe(1500);
    expect(Number.isNaN(zahlAusZelle("acht komma fuenf")), "ce qui ne se lit pas rend NaN").toBe(true);
    expect(Number.isNaN(zahlAusZelle("")), "une cellule vide n est pas zero").toBe(true);
  });

  it("③ S062-3 / S062-6 — le 240e salarie du classeur entre aussi", () => {
    const zeilen = [];
    for (let i = 0; i < 240; i++) zeilen.push({ name: `MA ${String(i + 1).padStart(3, "0")}`, tel: "" });
    const r = parseWorkbook(classeurStammdaten(zeilen));
    expect(r.stammdaten.mitarbeiter.length, "l import ne s arrete plus a la ligne 220").toBe(240);
    expect(r.stammdaten.mitarbeiter.map((m) => m.name)).toContain("MA 240");
  });

  // 27.10.2026 (R3.2) : plus strict que « pas 0000 » — l'import ne pose plus aucun PIN
  // (connexion PIN éteinte), ni de fiche ni de dispoPin « 2026 ».
  it("④ S062-8 — l import ne pose plus de PIN (ni « 0000 », ni de telephone, ni dispoPin)", () => {
    const r = parseWorkbook(classeurStammdaten([
      { name: "Anna Weber", tel: "" }, { name: "Bogdan Klein", tel: "0170 1234567" }]));
    for (const m of r.stammdaten.mitarbeiter) expect(m.pin, m.name).toBeUndefined();
    expect(r.stammdaten.dispoPin).toBeUndefined();
    expect(neuePin()).toMatch(/^\d{4}$/);
  });

  it("⑤ S062-2 — une colonne d argent tapee en texte n entre plus a zero", () => {
    const aoa = [
      ["Nummer", "Netto", "Brutto", "eingegangenes Brutto", "Offen", "Status", "Baustelle"],
      ["R-2026-001", "1.234,56", "1.469,13", "1.469,13", "0", "bez.", "Musterstadt"],
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), "Register");
    const [z] = parseRegister(wb);
    expect(z, "la ligne entre").toBeTruthy();
    expect(z.netto, "mille deux cent trente-quatre euros cinquante-six").toBe(1234.56);
    expect(z.brutto).toBe(1469.13);
    expect(z.eingNetto, "payee en entier : le net est encaisse").toBe(1234.56);
  });

  // ⑥ A.2/L536-540-② — SIGNALE PAR LE LOT L16 LE 16.10.2026, et c etait la
  // seule moitie de sa liste qui vivait encore chez moi. Je ne l avais pas vue
  // en corrigeant ① (le nombre tape en texte) : les deux defauts etaient
  // nommes par la MEME ligne de son rapport, et je n ai traite que le premier.
  //
  // `seen` etait cree HORS de la boucle sur les feuilles, donc le dedoublonnage
  // des numeros portait sur tout le classeur. Un registre de factures se tient
  // une feuille PAR ANNEE — la colonne « Jahr » est la, et chaque ligne rendue
  // porte deja son `blatt` — et la numerotation RECOMMENCE a chaque exercice.
  // Mesure sur le code d avant : deux feuilles « 2025 » et « 2026 » portant
  // chacune une « RE-0001 » -> UNE SEULE ligne rendue. Pas d erreur, pas de
  // total faux a l ecran : une facture simplement absente du registre lu.
  //
  // Monde INVENTE : ni client, ni chantier reels.
  it("⑥ A.2/L536-540-② — le meme numero sur DEUX feuilles donne DEUX lignes", () => {
    const tete = ["Nummer", "Objekt", "Baustelle", "Kunde", "Netto", "Brutto",
      "Eingegangenes Brutto", "Status", "Leistungszeitraum", "Datum", "Fälligkeit", "Jahr", "Offen"];
    const ligne = (nr, bst, netto, jahr) =>
      [nr, "", bst, "", netto, null, null, "offen", "", "", "", jahr, null];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,
      XLSX.utils.aoa_to_sheet([tete, ligne("RE-0001", "Chantier A (invente)", 100, 2025)]), "2025");
    XLSX.utils.book_append_sheet(wb,
      XLSX.utils.aoa_to_sheet([tete, ligne("RE-0001", "Chantier B (invente)", 2500, 2026)]), "2026");
    const r = parseRegister(wb);
    expect(r.length, "la facture de 2026 n est plus jetee").toBe(2);
    expect(r.map((z) => z.blatt)).toEqual(["2025", "2026"]);
    expect(r.map((z) => z.netto), "et c est bien l argent des deux exercices").toEqual([100, 2500]);
  });

  it("⑥ bis — mais un numero doublé DANS une feuille reste jeté, comme avant", () => {
    // Le dedoublonnage intra-feuille sert : une ligne d en-tete repetee, une
    // ligne doublee par un copier-coller. Il ne change pas d un caractere.
    const tete = ["Nummer", "Netto", "Baustelle", "Jahr"];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([tete,
      ["RE-7", 10, "Chantier A (invente)", 2026],
      ["RE-7", 99, "Chantier A bis (invente)", 2026]]), "2026");
    const r = parseRegister(wb);
    expect(r.length).toBe(1);
    expect(r[0].netto, "la PREMIERE gagne, comme avant").toBe(10);
  });
});
