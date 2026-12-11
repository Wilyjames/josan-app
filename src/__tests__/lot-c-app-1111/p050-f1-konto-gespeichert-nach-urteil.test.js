// 050-F1 / P020-F8 — Mein Konto › Speichern, deux onglets sur le même compte : « Gespeichert » s'affichait
// en même temps que « NICHT gespeichert ». Attendu : « Gespeichert » attend le verdict de l'écriture.
// 11.11 (fusion prod c600df34a1) : vise la ligne `saveInfo` de la prod (P060-F4/F5, u-app1) ; P070-08 → p070-08-telefon-ziffern.rouge.test.js (FAUTE à A).
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { normTel } from "../../lib/format.js";
import { startWahlSetzen } from "../../modules/schale/startWahl.js";   // T44 · 41 P47b : voir le harnais, plus bas

// T44 · 41 P47b (correctif CTRL 0nzf, QUATRIÈME harnais — celui-ci n'était pas
// dans la passe de CTRL) : MÊME GESTE QUE p050 et les deux p060, même raison.
// `saveInfo` lit quatre noms de plus, ceux de la coche F15 (QCM du 30.10.2026),
// posée sous la clé `schale:qcm_p1_schirm` — ÉTEINTE. Le harnais est COMPLÉTÉ,
// pas allégé : aucune assertion n'est touchée, et la clé est injectée ÉTEINTE,
// donc le corps mesuré est exactement celui d'avant (`kNeu` vaut `kBasis`).
// `startWahlSetzen` est la VRAIE fonction du module : si le code se mettait à
// écrire la coche sans sa clé, ce banc tomberait.
import { nameLeerUrteil } from "../../modules/konto/nameLeerHinweis.js";   // T44 konto:name_leer_hinweis : harnais complété — les trois noms neufs de saveInfo, clé ÉTEINTE (nameLeerUrteil lit la carte, AUS au banc). Aucune assertion touchée.
import { isoDay } from "../../lib/dates.js";   // rot-i 11.12 : saveInfo lit FIX4()/isoDay (app:fix_tranche4_1208, 6528f3dd26) — harnais complété, clé ALLUMÉE comme en prod (même geste que rot-g d0d3e8edd4 / P060-F4/F5 5e4eb51d29). Aucune assertion touchée.

const code = block("const saveInfo=()=>{if(!em){", 'toast&&toast(tt("Gespeichert"));');
const STABLE = block("export const stableJson=(v)=>{", "try{return JSON.stringify(norm(v));}").replace("export const ", "const ") + "\n};";
const stableJson = ausfuehren(`${STABLE}\nreturn stableJson;`, {});
const sauber = code.slice(0, code.lastIndexOf("};") + 2);
async function saveInfo({ urteil, pTel = "0171 1234567", ohneSetter = false, profile = null }) {
  const toasts = []; const geschrieben = [];
  const fn = ausfuehren(`${sauber}\nreturn saveInfo;`, { nameLeerUrteil, setKNameHinweis: () => {}, nameRef: { current: null }, em: "konto@beispiel.invalid", toast: (t, k) => toasts.push([t, k]), tt: (x) => x, normTel, stableJson, pTel, pName: " Test Konto ", pGeb: "", drole: "qm",
    account: { email: "konto@beispiel.invalid" }, dispoProfiles: profile || { "konto@beispiel.invalid": { tel: "0171 1234567", alt: 1 } },
    setDispoProfiles: ohneSetter ? null : (v) => { geschrieben.push(v); return urteil; },
    qcmP1SchirmAn: () => false, startWahlSetzen, startPlanDa: false, pStartPlan: false,
    FIX4: () => true, isoDay });   // rot-i 11.12 : read_from["app:fix_tranche4_1208"]="an" en prod   // T44 · 41 P47b : la clé ÉTEINTE, la coche non offerte et non cochée — l'écran d'avant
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
    const gleich = { "konto@beispiel.invalid": { tel: "0171 1234567", alt: 1, email: "konto@beispiel.invalid", drole: "qm", name: "Test Konto", geburtstag: "" } };
    expect((await saveInfo({ urteil: false, profile: gleich })).toasts).toEqual([["Gespeichert", undefined]]);
  });
});
