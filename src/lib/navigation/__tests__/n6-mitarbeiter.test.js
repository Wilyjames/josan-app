// ============================================================
//  CLAUSE 407, LOT N6 — LE MITARBEITER ET LE TÉLÉPHONE. (Concept §3.7 ;
//  clause 417 : 8A « barre du bas inchangée, loupe en haut, geste retour ».)
//
//  Étage 1 : l'onglet s'écrit `/ma/<onglet>` et se relit ; la coque de la
//  Disposition ne prend jamais une adresse du Mitarbeiter pour un écran.
//  Étage 2 : la coque du Mitarbeiter écrit et relit, la vue empruntée
//  n'écrit rien, les sept onglets sont toujours ceux de la barre, et la
//  barre du bas de la Disposition n'a pas reçu d'entrée neuve.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { maAdresseBauen, maAdresseLesen, adresseLesen, MA_ADRESS_TABS } from "../adresse.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

describe("N6 · étage 1 : l'adresse de l'onglet", () => {
  it("chaque onglet s'écrit et se relit", () => {
    for (const t of MA_ADRESS_TABS) expect(maAdresseLesen(maAdresseBauen(t))).toBe(t);
    expect(maAdresseLesen("/ma/heute?notif=3")).toBe("heute");
    expect(maAdresseLesen("/ma/inconnu")).toBeNull();
    expect(maAdresseLesen("/plan/kw41-2026")).toBeNull();
  });

  it("la coque de la Disposition ne lit jamais une adresse du Mitarbeiter comme un écran", () => {
    // TÉMOIN : « /ma/plan » lu comme l'écran « ma » ferait refuser par `go`
    // un écran qui n'existe pas, à chaque connexion après un Mitarbeiter.
    for (const t of MA_ADRESS_TABS) expect(adresseLesen(maAdresseBauen(t))).toBeNull();
  });
});

describe("N6 · étage 2 : la coque du Mitarbeiter", () => {
  const APP = lire("legacy/App.jsx");
  const MA = APP.slice(APP.indexOf("function MA({"), APP.indexOf("function MA({") + 60000);

  it("elle écrit l'onglet, le relit au chargement et au Retour", () => {
    expect(MA).toMatch(/const pfad=maAdresseBauen\(tab\);/);
    expect(MA).toMatch(/const t0=maAdresseLesen\(window\.location\.pathname\)/);
    expect(MA).toMatch(/const t=maAdresseLesen\(window\.location\.pathname\);if\(t\)setTab\(t\);/);
  });

  it("la vue empruntée n'écrit rien, et le mode client garde son piège", () => {
    expect(MA).toMatch(/useEffect\(\(\)=>\{if\(viewAs\|\|typeof window==="undefined"\|\|!window\.history\)return;/);
    expect(MA).toMatch(/if\(e&&e\.state&&e\.state\.kundenmodus\)return;/);
  });

  it("les onglets de l'adresse sont exactement ceux de la barre", () => {
    // 07.11 T2-a v20 (recalage nommé) : antr et profil sortent de la barre mais gardent leur écran
    // (tab==="antr" / tab==="profil") ; toute adresse a un écran, et la barre n'a que des adresses.
    for (const t of MA_ADRESS_TABS) expect(MA.includes(`["${t}",tt(`) || MA.includes(`tab==="${t}"`), t).toBe(true);
    for (const t of ["antr", "profil"]) expect(MA, t).not.toContain(`["${t}",tt(`);
  });
});
