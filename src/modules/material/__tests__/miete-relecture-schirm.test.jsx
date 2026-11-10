// ============================================================
//  10.11.2026 · MIETMATERIAL — LE BANC DE LA RELECTURE, CÔTÉ ÉCRAN.
//  Un constat, un `describe`. Rendu serveur (sans navigateur) et gestes joués
//  à la main ; aucun regex sur la source. Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialMiete from "../components/MaterialMiete.jsx";
import { entwurfAus, leererEntwurf } from "../mieteGesten.js";
import { mieteFehler, mieteNormieren } from "../miete.js";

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

describe("C9 · le formulaire dit AVANT le clic qu'un Beginn après le retour confirmé est refusé", () => {
  const rendue = m({ rueckgabeIst: "2026-11-04", rueckgabeVon: "Nadja Lager", status: "zurueckgegeben" });
  const knopf = (html) => (html.match(/<button[^>]*data-anker="material-miete-speichern"[^>]*>/) || [""])[0];
  it("Beginn après le retour : « Speichern » grisé, le motif en title et sous le formulaire", () => {
    const html = rendern([rendue], { drole: "material", kannSchreiben: true, startEntwurf: { ...entwurfAus(rendue), beginn: "2026-11-06" } });
    expect(knopf(html)).toContain('disabled=""');
    expect(knopf(html)).toContain('title="Der Beginn liegt nach der bestätigten Rückgabe"');
    expect(html).toMatch(/data-anker="material-miete-formular-fehler">Der Beginn liegt nach der bestätigten Rückgabe</);
  });
  it("Beginn le jour du retour : « Speichern » actif", () => {
    const html = rendern([rendue], { drole: "material", kannSchreiben: true, startEntwurf: { ...entwurfAus(rendue), beginn: "2026-11-04" } });
    expect(knopf(html)).not.toContain("disabled");
  });
});

describe("C13 · la Notiz et la Notiz du retour se lisent sur la carte", () => {
  it("location ouverte : sa Notiz est sur la carte ; sans Notiz, pas de ligne vide", () => {
    const html = rendern([m({ notiz: "Schlüssel beim Polier" })], { drole: "teamleiter", kannSchreiben: false });
    expect(html).toMatch(/data-anker="material-miete-notiz"><dt>Notiz<\/dt><dd>Schlüssel beim Polier<\/dd>/);
    const ohne = rendern([m()], { drole: "material", kannSchreiben: true });
    expect(ohne).not.toContain('data-anker="material-miete-notiz"');
    expect(ohne).not.toContain('data-anker="material-miete-rueckgabe-notiz"');
  });
  it("location rendue : la Notiz saisie à la confirmation du retour est sur la carte", () => {
    const html = rendern([m({ rueckgabeIst: "2026-11-05", rueckgabeVon: "Nadja Lager", rueckgabeNotiz: "Kratzer am Ausleger gemeldet", status: "zurueckgegeben" })],
      { drole: "material", kannSchreiben: true });
    expect(html).toMatch(/data-anker="material-miete-rueckgabe-notiz"><dt>Notiz zur Rückgabe<\/dt><dd>Kratzer am Ausleger gemeldet<\/dd>/);
  });
});

describe("C18 · l'allemand des deux messages", () => {
  it("Menge 0 : « größer als 0 » — dans le juge et sur le bouton grisé du formulaire", () => {
    expect(mieteFehler(mieteNormieren({ bezeichnung: "Bauzaun", menge: "0" }))).toBe("Die Menge muss größer als 0 sein");
    const html = rendern([], { drole: "material", kannSchreiben: true, startEntwurf: { ...leererEntwurf("2026-11-10"), bezeichnung: "Bauzaun", menge: "0" } });
    expect(html).toMatch(/<button[^>]*title="Die Menge muss größer als 0 sein"[^>]*data-anker="material-miete-speichern"/);
    expect(html).not.toContain("größer 0");
  });
  it("sans droit d'écriture : le motif nomme le profil « Materialwirtschaft », pas « Material »", () => {
    const html = rendern([m()], { drole: "teamleiter", kannSchreiben: false });
    const titel = [...html.matchAll(/<button[^>]*disabled=""[^>]*title="([^"]+)"/g)].map((x) => x[1]);
    expect(titel.length).toBeGreaterThan(0);
    for (const t of titel) {
      expect(t).toContain("(Materialwirtschaft, Einsatzleitung, Geschäftsführung, Administrator)");
      expect(t).not.toMatch(/\(Material,/);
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
