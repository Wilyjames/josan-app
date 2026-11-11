// 050-F1 / P020-F8 — Mein Konto › Speichern, deux onglets sur le même compte : « Gespeichert » s'affichait
// en même temps que « NICHT gespeichert ». Attendu : « Gespeichert » attend le verdict de l'écriture.
// P070-08 — Telefon « abc » → « Gespeichert » : attendu un refus, rien n'est écrit.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { normTel } from "../../lib/format.js";

const code = block("const saveInfo=()=>{if(!em){", 'toast&&toast(tt("Gespeichert"));');
const sauber = code.slice(0, code.lastIndexOf("};") + 2);
async function saveInfo({ urteil, pTel = "0171 1234567", ohneSetter = false }) {
  const toasts = []; const geschrieben = [];
  const fn = ausfuehren(`${sauber}\nreturn saveInfo;`, { em: "konto@beispiel.invalid", toast: (t, k) => toasts.push([t, k]), tt: (x) => x, normTel, pTel, pName: " Test Konto ", pGeb: "", drole: "qm",
    account: { email: "konto@beispiel.invalid" }, dispoProfiles: { "konto@beispiel.invalid": { tel: "0171 1234567", alt: 1 } },
    setDispoProfiles: ohneSetter ? null : (v) => { geschrieben.push(v); return urteil; } });
  fn();
  await new Promise((r) => setTimeout(r, 0));
  return { toasts, geschrieben };
}
describe("LOT C · 050-F1 / P020-F8 — « Gespeichert » ne se dit qu'après l'écriture", () => {
  it("l'écriture est refusée (un autre onglet a été plus rapide) : pas de « Gespeichert »", async () => {
    expect((await saveInfo({ urteil: Promise.resolve(false) })).toasts).toEqual([]);
  });
  it("l'écriture réussit : « Gespeichert », une fois, après la réponse", async () => {
    const r = await saveInfo({ urteil: Promise.resolve(true) });
    expect(r.toasts).toEqual([["Gespeichert", undefined]]);
    expect(r.geschrieben[0]["konto@beispiel.invalid"]).toMatchObject({ name: "Test Konto", tel: "0171 1234567", alt: 1, drole: "qm" });
  });
  it("rien n'a changé (le magasin rend false tout de suite) : « Gespeichert » comme avant", async () => {
    expect((await saveInfo({ urteil: false })).toasts).toEqual([["Gespeichert", undefined]]);
  });
});
describe("LOT C · P070-08 — un téléphone illisible n'est pas enregistré", () => {
  it("« abc », 3 chiffres : refus, aucune écriture", async () => {
    for (const pTel of ["abc", "123", "😀"]) {
      const r = await saveInfo({ urteil: Promise.resolve(true), pTel });
      expect(r.geschrieben, pTel).toEqual([]);
      expect(r.toasts).toEqual([["Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567", "warn"]]);
    }
  });
  it("vide (effacer son numéro) et un vrai numéro : enregistrés, tels que saisis", async () => {
    expect((await saveInfo({ urteil: Promise.resolve(true), pTel: "" })).geschrieben[0]["konto@beispiel.invalid"].tel).toBe("");
    expect((await saveInfo({ urteil: Promise.resolve(true), pTel: " +49 170 7654321 " })).geschrieben[0]["konto@beispiel.invalid"].tel).toBe("+49 170 7654321");
  });
});
