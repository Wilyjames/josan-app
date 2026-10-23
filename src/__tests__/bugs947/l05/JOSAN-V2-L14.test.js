//  JOSAN-V2-L14 — la version d'une regle ne changeait pas quand la regle
//  changeait.
//
//  `regelVersion` est l'empreinte de la DEFINITION d'une exigence : c'est par
//  elle qu'une couverture ancienne se relit avec la regle de son temps. Mais
//  l'empreinte ne hachait que famille, code, typ, funktionen, regime,
//  blockierend, zielArt et faellig. Quatre champs qui FONT la regle en etaient
//  absents :
//    · `gilt` (de quand a quand elle s'applique),
//    · `autoritaet` (qui en repond),
//    · `kategorie` (ou vit la preuve, donc qui a le droit de la voir),
//    · `quelle` (d'ou l'obligation vient).
//  Une periode de validite deplacee, une autorite transferee, une categorie
//  changee : meme empreinte. Le changement n'etait pas historise, et un
//  dossier d'hier se relisait avec la regle d'aujourd'hui sans que rien ne le
//  dise.
import { describe, it, expect } from "vitest";
import { katalogAusHaus } from "../../../lib/dokument/katalog.js";

const typ = (o = {}) => ({ id: "g25", name: "G25", pflicht: true, ...o });
const regel = (typen) => {
  const k = katalogAusHaus({ dokumentTypen: typen, einstellungen: { dokumentRegel: "nur_abgelaufen", warnungTage: [30] } });
  return k.anforderungen.find((a) => a.code === "g25");
};

describe("JOSAN-V2-L14 — l'empreinte d'une regle porte toute la regle", () => {
  it("une periode de validite deplacee change la version", () => {
    const a = regel([typ({ wirksamVon: "2026-01-01" })]);
    const b = regel([typ({ wirksamVon: "2026-07-01" })]);
    expect(a.gilt.von).toBe("2026-01-01");
    expect(b.gilt.von).toBe("2026-07-01");
    expect(a.regelVersion).not.toBe(b.regelVersion);
  });

  it("une fin de validite posee change la version", () => {
    const a = regel([typ({})]);
    const b = regel([typ({ wirksamBis: "2026-12-31" })]);
    expect(a.regelVersion).not.toBe(b.regelVersion);
  });

  it("les deux bornes ensemble aussi", () => {
    const a = regel([typ({ wirksamVon: "2026-01-01", wirksamBis: "2026-06-30" })]);
    const b = regel([typ({ wirksamVon: "2026-01-01", wirksamBis: "2026-12-31" })]);
    expect(a.regelVersion).not.toBe(b.regelVersion);
  });

  it("la meme definition garde la meme version", () => {
    expect(regel([typ({ wirksamVon: "2026-01-01" })]).regelVersion)
      .toBe(regel([typ({ wirksamVon: "2026-01-01" })]).regelVersion);
  });

  it("et le libelle seul ne la change PAS", () => {
    //  « Sa version est l'empreinte de sa DEFINITION, jamais de son libelle
    //  seul » : la promesse du fichier reste tenue.
    const a = regel([typ({ name: "G25" })]);
    const b = regel([typ({ name: "G 25 Bildschirmarbeit" })]);
    expect(a.regelVersion).toBe(b.regelVersion);
  });
});
