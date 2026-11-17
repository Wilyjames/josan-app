// LOT C (11.11.2026) — P060-F4 (= 050-F1 = P020-F8), MAJEUR, demandé par M1.r16c.
// Mein Konto : après un refus de l'écriture (409), l'écran disait À LA FOIS
// « Gespeichert » et « NICHT gespeichert ». Ce banc EXÉCUTE la vraie `saveInfo`
// d'App.jsx (trouvée par son contenu) : un `setDispoProfiles` qui rend
// `Promise.resolve(false)` ne doit produire AUCUN toast « Gespeichert ».
// Rouge sur coord/train-ecrans-5 @fddbebab1e (LOTC_APP=<son App.jsx>) ; vert sur la prod c600df34a1 (P060-F4 posé par u-app1).
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "../lot-c-app-1111/_app.js";
import { nameLeerUrteil } from "../../modules/konto/nameLeerHinweis.js";   // T44 konto:name_leer_hinweis : harnais complété — les trois noms neufs de saveInfo, clé ÉTEINTE (nameLeerUrteil lit la carte, AUS au banc). Aucune assertion touchée.

const ROH = block("const saveInfo=()=>{if(!em)", 'toast&&toast(tt("Gespeichert"));');
const CODE = ROH.slice(0, ROH.lastIndexOf("};") + 2) + "\nreturn saveInfo;";   // 11.11 : vise la ligne de la prod (P060-F4/F5, u-app1)
const STABLE = block("export const stableJson=(v)=>{", "try{return JSON.stringify(norm(v));}").replace("export const ", "const ") + "\n};";
const stableJson = ausfuehren(`${STABLE}\nreturn stableJson;`, {});

function spielen(antwort) {
  const toasts = [];
  const schreibe = [];
  const saveInfo = ausfuehren(CODE, {
    nameLeerUrteil, setKNameHinweis: () => {}, nameRef: { current: null }, 
    em: "ma@example.org", account: { email: "ma@example.org" }, drole: "dispo",
    dispoProfiles: {}, pName: "Name", pTel: "0171 1234567", pGeb: "",
    tt: (s) => s, normTel: (s) => String(s || ""), stableJson,
    toast: (t, art) => toasts.push([t, art]),
    setDispoProfiles: (x) => { schreibe.push(x); return antwort; },
  });
  saveInfo();
  return { toasts, schreibe };
}
const ruhe = () => new Promise((r) => setTimeout(r, 0));

describe("P060-F4 · Mein Konto : « Gespeichert » attend le verdict de l'écriture", () => {
  it("écriture refusée (Promise → false) : aucun « Gespeichert »", async () => {
    const { toasts, schreibe } = spielen(Promise.resolve(false));
    await ruhe();
    expect(schreibe.length).toBe(1);
    expect(toasts.filter(([t]) => t === "Gespeichert")).toEqual([]);
  });
  it("écriture acceptée (Promise → true) : « Gespeichert » une fois", async () => {
    const { toasts } = spielen(Promise.resolve(true));
    await ruhe();
    expect(toasts.filter(([t]) => t === "Gespeichert").length).toBe(1);
  });
});
