// ============================================================
//  BA-06 · T1 (11.11.2026, geste terrain « déposer un LN au Postfach ») —
//  UN JOUR DÉJÀ GEPRÜFT NE FAIT PLUS ÉCHOUER TOUT LE DÉPÔT.
//
//  Joué en local (banc PGlite, Teamleiter, 390 px) : Postfach › Karlsruhe Gbf
//  KW 46 › Einsatzzeitraum Mo→So › PDF › « 📎 LN hochladen ». Le lundi porte
//  déjà un LN geprüft : la porte ln/managementRepository.js:886 (rev-ln P092-3)
//  exige `ersetzenBestaetigt`, le Postfach ne le demandait jamais → toast
//  « Upload fehlgeschlagen … ersetzen nur nach Bestätigung », et le lot
//  s'arrêtait au 1er jour : les autres jours « ohne LN » ne recevaient rien.
//
//  Désormais : `lnZieleTeilen` sépare les cases déjà geprüft des cases libres ;
//  addLn demande « Ja, ersetzen » (comme lnSelbstHochladen, ln/hooks.js:803) ;
//  oui → `ersetzenBestaetigt` pour ces cases ; non → seules les cases libres.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lnZieleTeilen, lnZielKey } from "../logic.js";

const z = (weekTag, bi, d0) => ({ weekTag, bi, tage: [d0], title: "Karlsruhe Gbf" });

describe("BA-06 T1 · Postfach : LN déjà geprüft sur un des jours", () => {
  it("lnZielKey rend la clé de state:ln de la case (semaine|Kasten|1er jour)", () => {
    expect(lnZielKey(z("09.11-15.11.26", 0, 2))).toBe("09.11-15.11.26|0|2");
  });
  it("sépare les cases geprüft (à confirmer) des cases libres", () => {
    const ziele = [z("w", 0, 0), z("w", 0, 1), z("w", 0, 2)];
    const ln = { "w|0|0": { st: "geprueft" }, "w|0|1": { st: "hochgeladen" } };
    const { geprueft, frei } = lnZieleTeilen(ziele, ln);
    expect(geprueft.map(lnZielKey)).toEqual(["w|0|0"]);
    expect(frei.map(lnZielKey)).toEqual(["w|0|1", "w|0|2"]);
  });
  it("sans state:ln lisible, tout est libre (la porte reste juge)", () => {
    const { geprueft, frei } = lnZieleTeilen([z("w", 0, 0)], null);
    expect(geprueft).toEqual([]); expect(frei.length).toBe(1);
  });
  it("addLn demande la confirmation et passe ersetzenBestaetigt à la porte", () => {
    const src = readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const addLn = async"); const body = src.slice(i, src.indexOf("const addRechnung", i) > 0 ? src.indexOf("const addRechnung", i) : i + 6000);
    expect(body).toContain("lnZieleTeilen(");
    expect(body).toContain("Geprüften Leistungsnachweis ersetzen?");
    expect(body).toMatch(/ersetzenBestaetigt:/);
  });
});
