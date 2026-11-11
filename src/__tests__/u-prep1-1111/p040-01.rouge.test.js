// P040-01, part App.jsx (PATCHS-APPJSX/P040-01.md) — favoris et récents sont par COMPTE : le profil du moment
// ne voit (menu FAVORITEN, loupe) que ceux dont il a la vue. Rien n'est effacé de la liste elle-même.
import { describe, it, expect } from "vitest";
import { APP, zeile, zeileNr, klammerAb, ausfuehren, jsxAusfuehren, elemente, texte } from "./_app.js";
import { adresseLesen } from "../../lib/navigation/adresse.js";

const MERK = { favoriten: [{ pfad: "/fahrzeuge", titel: "Fahrzeugliste" }, { pfad: "/plan", titel: "Wochenplan" }], zuletzt: [{ pfad: "/fahrzeuge", titel: "Fahrzeugliste" }, { pfad: "/konto", titel: "Mein Konto" }, { pfad: "/plan", titel: "Wochenplan" }] };
const ALLOW_TL = ["plan", "konto"];          // le profil du moment n'a pas la vue « fahrzeuge »
const ALLOW_EL = ["plan", "konto", "fahrzeuge"];

/** Ce que la ligne de `merkSetzen` pose pour le rendu (rien de plus sur l'App.jsx d'avant le patch). */
function sicht(allow) {
  const z = zeile("const merkSetzen=(n)=>{setMerk(n);merkSchreiben(n,merkSpeicher());};");
  return ausfuehren(z + "\nreturn typeof merkSicht===\"undefined\"?undefined:merkSicht;", { merk: MERK, allow, adresseLesen, setMerk: () => {}, merkSchreiben: () => {}, merkSpeicher: () => null });
}
async function menue(allow) {
  const i = zeileNr('data-anker="menue-favoriten"');
  const text = APP.slice(i, i + 12).join("\n");
  const el = await jsxAusfuehren(klammerAb(text, text.indexOf("{")).slice(1, -1), { merk: MERK, merkSicht: sicht(allow), ortPfad: "/konto", tt: (s) => s });
  return elemente(el, (x) => x.props && x.props["data-anker"] === "nav-fav-zeile").map((x) => texte(elemente(x, (y) => y.typ === "button")[0]).replace("★", ""));
}
async function lupe(allow) {
  const z = zeile("zuletzt={merk");
  const prop = (name) => klammerAb(z, z.indexOf(name + "={") + name.length + 1).slice(1, -1);
  const namen = { merk: MERK, merkSicht: sicht(allow), ortPfad: "/konto" };
  return { favoriten: (await jsxAusfuehren(prop("favoriten"), namen)).map((x) => x.titel), zuletzt: (await jsxAusfuehren(prop("zuletzt"), namen)).map((x) => x.titel) };
}
describe("A.u-prep1 · P040-01 — favoris et récents d'un autre profil", () => {
  it("menu FAVORITEN : la vue que le profil n'a pas n'est pas offerte", async () => {
    expect(await menue(ALLOW_TL)).toEqual(["Wochenplan"]);
  });
  it("loupe : ni dans Favoriten, ni dans Zuletzt (l'écran courant reste retiré de Zuletzt)", async () => {
    expect(await lupe(ALLOW_TL)).toEqual({ favoriten: ["Wochenplan"], zuletzt: ["Wochenplan"] });
  });
  it("rien n'est effacé : le profil qui a la vue revoit tout", async () => {
    expect(await menue(ALLOW_EL)).toEqual(["Fahrzeugliste", "Wochenplan"]);
    expect(await lupe(ALLOW_EL)).toEqual({ favoriten: ["Fahrzeugliste", "Wochenplan"], zuletzt: ["Fahrzeugliste", "Wochenplan"] });
    expect(MERK.favoriten.length).toBe(2);
    expect(MERK.zuletzt.length).toBe(3);
  });
  it("une adresse illisible reste montrée (c'est `ortOeffnen` qui dit « Nicht mehr vorhanden »)", () => {
    const z = zeile("const merkSetzen=(n)=>{setMerk(n);merkSchreiben(n,merkSpeicher());};");
    const s = ausfuehren(z + "\nreturn typeof merkSicht===\"undefined\"?merk:merkSicht;", { merk: { favoriten: [{ pfad: "///", titel: "?" }], zuletzt: [] }, allow: [], adresseLesen, setMerk: () => {}, merkSchreiben: () => {}, merkSpeicher: () => null });
    expect(s.favoriten.map((x) => x.titel)).toEqual(["?"]);
  });
});
