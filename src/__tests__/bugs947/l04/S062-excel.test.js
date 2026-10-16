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

  it("④ S062-8 — sans telephone, le PIN n est pas « 0000 »", () => {
    const r = parseWorkbook(classeurStammdaten([
      { name: "Anna Weber", tel: "" }, { name: "Bogdan Klein", tel: "" }]));
    const pins = r.stammdaten.mitarbeiter.map((m) => m.pin);
    for (const p of pins) {
      expect(p, "quatre chiffres").toMatch(/^\d{4}$/);
      expect(p, "et pas la constante que la porte de connexion acceptait aussi").not.toBe("0000");
    }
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
});
