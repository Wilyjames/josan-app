// LOT C · P070-08 — Mein Konto : un téléphone illisible (« abc », 3 chiffres, émoji) n'est pas enregistré.
// ROUGE sur la prod c600df34a1 : la ligne `saveInfo` de la prod (P060-F5) refuse « abc » et l'émoji mais
// enregistre « 123 » (3 chiffres) ; son texte de refus est aussi autre. Le contrôle 6–15 chiffres du lot C
// n'est pas rejoué dans App.jsx (fichier du wagon u-app d'A) : FAUTE P070-08 à A.u-app1.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { normTel } from "../../lib/format.js";
import { nameLeerUrteil } from "../../modules/konto/nameLeerHinweis.js";   // T44 konto:name_leer_hinweis : harnais complété — les trois noms neufs de saveInfo, clé ÉTEINTE (nameLeerUrteil lit la carte, AUS au banc). Aucune assertion touchée.

const code = block("const saveInfo=()=>{if(!em){", 'toast&&toast(tt("Gespeichert"));');
const sauber = code.slice(0, code.lastIndexOf("};") + 2);
const STABLE = block("export const stableJson=(v)=>{", "try{return JSON.stringify(norm(v));}").replace("export const ", "const ") + "\n};";
const stableJson = ausfuehren(`${STABLE}\nreturn stableJson;`, {});
async function saveInfo({ urteil, pTel }) {
  const toasts = []; const geschrieben = [];
  const fn = ausfuehren(`${sauber}\nreturn saveInfo;`, { nameLeerUrteil, setKNameHinweis: () => {}, nameRef: { current: null }, em: "konto@beispiel.invalid", toast: (t, k) => toasts.push([t, k]), tt: (x) => x, normTel, stableJson, pTel, pName: " Test Konto ", pGeb: "", drole: "qm",
    account: { email: "konto@beispiel.invalid" }, dispoProfiles: { "konto@beispiel.invalid": { tel: "0171 1234567", alt: 1 } },
    setDispoProfiles: (v) => { geschrieben.push(v); return urteil; } });
  fn();
  await new Promise((r) => setTimeout(r, 0));
  return { toasts, geschrieben };
}
describe("LOT C · P070-08 — un téléphone illisible n'est pas enregistré", () => {
  it("« abc », 3 chiffres : refus, aucune écriture", async () => {
    for (const pTel of ["abc", "123", "😀"]) {
      const r = await saveInfo({ urteil: Promise.resolve(true), pTel });
      expect(r.geschrieben, pTel).toEqual([]);
      expect(r.toasts).toEqual([["Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567", "warn"]]);
    }
  });
});
