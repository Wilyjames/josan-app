// ============================================================
//  10.11.2026 · MIETMATERIAL — LE BANC DE LA RELECTURE, CÔTÉ ÉCRAN.
//  Un constat, un `describe`. Rendu serveur (sans navigateur) et gestes joués
//  à la main ; aucun regex sur la source. Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialMiete from "../components/MaterialMiete.jsx";

const JETZT = new Date("2026-11-10T10:00:00Z");
const m = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Muster-Verleih", kontakt: "0000 111" },
  baustelle: "Bahnhof Nord", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: 45,
  nebenkosten: [], vertragNr: "MS-0042", status: "im_einsatz", ...x });
const rendern = (liste, props) => renderToStaticMarkup(createElement(MaterialMiete, {
  mat: { miete: liste }, weeks: [], jetzt: JETZT, wer: "Nadja Lager", ...props }));

describe("C5 · l'ordre des totaux ne trahit pas le plus cher à un profil sans euro", () => {
  const liste = [m({ id: "z", baustelle: "Zeche West", vermieter: { name: "Zentral-Mietpark" }, preis: 900 }),
    m({ id: "a", baustelle: "Alte Mühle", vermieter: { name: "Anker-Verleih" }, preis: 1 })];
  const namen = (html, anker) => {
    const block = html.slice(html.indexOf(`data-anker="${anker}"`));
    return [...block.slice(0, block.indexOf("</div></div></div>") + 1).matchAll(/class="kf-item-t">([^<]+)</g)].map((x) => x[1]);
  };
  it("avec le droit aux montants : du plus cher au moins cher", () => {
    const html = rendern(liste, { drole: "lohn", startAnsicht: "buchhaltung" });
    expect(namen(html, "material-miete-summe-baustelle")).toEqual(["Zeche West", "Alte Mühle"]);
  });
  it("Teamleiter / QM : par nom, et toujours sans un euro", () => {
    for (const drole of ["teamleiter", "qm"]) {
      const html = rendern(liste, { drole, startAnsicht: "buchhaltung" });
      expect(namen(html, "material-miete-summe-baustelle"), drole).toEqual(["Alte Mühle", "Zeche West"]);
      expect(namen(html.slice(html.indexOf('data-anker="material-miete-summe-vermieter"')), "material-miete-summe-vermieter"), drole).toEqual(["Anker-Verleih", "Zentral-Mietpark"]);
      expect(html, drole).not.toMatch(/\d,\d\d €/);
    }
  });
});

describe("C2 · le Mietschein porte les prix : il ne s'ouvre qu'avec le droit aux montants", () => {
  const liste = [m({ anhangId: "matmiete-1", anhangName: "mietschein.pdf" })];
  it("Teamleiter, QM, profil vide ou inconnu : pas de bouton « Mietschein ansehen »", () => {
    for (const drole of ["teamleiter", "qm", "", "irgendwer"]) {
      const html = rendern(liste, { drole, kannSchreiben: false });
      expect(html, drole).toContain("Minibagger 1,7 t");
      expect(html, drole).not.toContain("Mietschein ansehen");
    }
  });
  it("les profils d'argent : le bouton est là", () => {
    for (const drole of ["master", "chefin", "lohn", "material", "einsatzleiter"])
      expect(rendern(liste, { drole, kannSchreiben: true }), drole).toContain("Mietschein ansehen");
  });
  it("sans pièce jointe : pas de bouton, même pour l'administrateur", () => {
    expect(rendern([m()], { drole: "master", kannSchreiben: true })).not.toContain("Mietschein ansehen");
  });
});
