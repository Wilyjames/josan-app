// ============================================================
//  BUGS-947 · L07 · JOSAN-V2-F17 (C-SUR)
//
//  Le vehicule PRIVE saisi a l etape ④ de KraftstoffAnfrage n arrivait
//  jamais a la disposition. Le champ existait, le brouillon le gardait,
//  l ecran effacait meme `fahrzeugId` quand on le remplissait — mais la
//  charge utile de `einreichen` ne portait que `fahrzeugId`/`fahrzeugTyp`.
//  Resultat : une fahrt faite en voiture personnelle arrivait « sans
//  vehicule », et le gestionnaire n avait aucun moyen de le savoir.
//
//  Le banc n a pas de DOM (la maison tourne en environnement node) : on
//  lit donc la charge utile dans la source, et on verifie qu elle porte
//  le champ ET la regle (un `fahrzeugId` choisi l emporte).
//  Le second volet est un VRAI tour du magasin : la porte `einreichen`
//  garde bien ce qu on lui donne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";

const SRC = path.resolve(process.cwd(), "src/modules/kraftstoff/components/KraftstoffAnfrage.jsx");
const src = fs.readFileSync(SRC, "utf8");

/** Le bloc d'objet passe a `kraftstoff.einreichen({ … })`, accolades equilibrees. */
function einreichenNutzlast(text) {
  const start = text.indexOf("kraftstoff.einreichen({");
  if (start < 0) return null;
  let i = text.indexOf("{", start);
  let tiefe = 0;
  for (let j = i; j < text.length; j++) {
    if (text[j] === "{") tiefe++;
    else if (text[j] === "}") { tiefe--; if (tiefe === 0) return text.slice(i, j + 1); }
  }
  return null;
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("JOSAN-V2-F17 — le vehicule prive part avec la demande", () => {
  const nutzlast = einreichenNutzlast(src);

  it("la charge utile de l ecran existe et porte `privatFahrzeug`", () => {
    expect(nutzlast, "le bloc kraftstoff.einreichen({…}) doit etre lisible").toBeTruthy();
    expect(nutzlast).toMatch(/privatFahrzeug/);
  });

  it("un `fahrzeugId` choisi l emporte sur la saisie libre", () => {
    const zeile = (nutzlast || "").split("\n").find((l) => /privatFahrzeug\s*:/.test(l)) || "";
    expect(zeile, "la ligne doit rendre null quand un vehicule du parc est choisi").toMatch(/entwurf\.fahrzeugId\s*\?\s*null/);
    expect(zeile, "et nettoyer la saisie libre sinon").toMatch(/clean\(entwurf\.privatFahrzeug\)/);
  });

  it("la porte `einreichen` garde le champ tel quel", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: "ma-p", name: "Paula Privat", zielAdresse: "Ziel",
      fahrzeugId: null, fahrzeugTyp: "auto", privatFahrzeug: "SP-AB 123",
      betragVorschlag: 40,
    });
    expect(a.privatFahrzeug).toBe("SP-AB 123");
    const lt = await kraftstoffRepository.leitstand();
    expect((lt.anfragen.find((x) => x.id === a.id) || {}).privatFahrzeug).toBe("SP-AB 123");
  });
});
