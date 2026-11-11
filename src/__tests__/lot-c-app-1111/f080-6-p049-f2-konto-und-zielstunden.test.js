// F-080-6 — Mein Konto › Mein Zugang : Geburtstag 01.01.2030 et un nom de 300 caractères étaient « Gespeichert ».
//   Attendu : refus dit, rien d'écrit. (Le téléphone est déjà jugé : P070-08. Un nom VIDE reste admis : la maison
//   affiche alors le libellé du profil — anzeigeName — et l'exiger bloquerait la simple saisie d'un numéro.)
// P049-F2 — « Ziel-Stunden/Woche » : « 37,5 » était perdu (type=number jette la virgule avant zielStundenNormal).
//   Attendu : champ texte, la virgule arrive au normaliseur.
import { describe, it, expect } from "vitest";
import { block, zeile, ausfuehren } from "./_app.js";
import { zielStundenNormal } from "../../modules/stammdaten/stammSchirm.js";

describe("LOT C · F-080-6 — Mein Zugang juge la date de naissance et la longueur du nom", () => {
  const code = block("const saveInfo=()=>{if(!em){", "if(r===false||!setDispoProfiles){");
  function speichern({ pGeb = "1990-05-01", pName = "Anna Beispiel", pTel = "" }) {
    const toasts = [], geschrieben = [];
    const fn = ausfuehren(`${code}\nreturn saveInfo;`, { em: "a@b.de", toast: (...x) => toasts.push(x), tt: (x) => x, normTel: (x) => String(x || ""), pTel, pGeb, pName,
      heuteIso: () => "2026-11-11", setDispoProfiles: (p) => { geschrieben.push(p); return true; }, dispoProfiles: {}, account: { email: "a@b.de" }, drole: "qm" });
    fn();
    return { toasts, geschrieben };
  }
  it("Geburtstag dans le futur : refusé, rien d'écrit", () => {
    const { toasts, geschrieben } = speichern({ pGeb: "2030-01-01" });
    expect(geschrieben).toEqual([]);
    expect(toasts).toEqual([["Geburtstag liegt in der Zukunft", "warn"]]);
  });
  it("nom de 300 caractères : refusé, rien d'écrit", () => {
    const { toasts, geschrieben } = speichern({ pName: "x".repeat(300) });
    expect(geschrieben).toEqual([]);
    expect(toasts).toEqual([["Name: höchstens 80 Zeichen", "warn"]]);
  });
  it("aujourd'hui, une date passée, pas de date, 80 caractères, nom vide : écrit comme avant", async () => {
    for (const fall of [{ pGeb: "2026-11-11" }, { pGeb: "1990-05-01" }, { pGeb: "" }, { pName: "x".repeat(80) }, { pName: "" }]) {
      const { toasts, geschrieben } = speichern(fall);
      await new Promise((r) => setTimeout(r, 0));
      expect(geschrieben.length, JSON.stringify(fall)).toBe(1);
      expect(toasts).toEqual([["Gespeichert"]]);
    }
  });
});
describe("LOT C · P049-F2 — Ziel-Stunden lit la virgule", () => {
  it("le champ n'est plus type=number ; « 37,5 » arrive entier au normaliseur de la maison", () => {
    const z = zeile('{tt("Ziel-Stunden/Woche (Auslastung)")}<StammTextFeld');
    const feld = z.slice(z.indexOf("<StammTextFeld"));
    expect(feld).not.toMatch(/type="number"/);
    expect(feld).toMatch(/type="text" inputMode="decimal"/);
    expect(feld).toContain("normalisieren={zielStundenNormal(sd.zielStunden)}");
    expect(zielStundenNormal(40)("37,5")).toBe(zielStundenNormal(40)("37.5"));
  });
});
