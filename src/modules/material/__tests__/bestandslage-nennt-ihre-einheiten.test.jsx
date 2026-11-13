// ============================================================
//  11.11.2026 · REVUE c-material §17.24 — « BESTANDSLAGE · 77 Einheiten ».
//
//  Les onze nombres de cet écran (les neuf états, `frei`, `gebunden`) et le
//  compte du titre sont des sommes de TOUS les articles : 20 Kegel + 50 Meter
//  de câble + 7 Rollen s'affichent « 77 Einheiten ». Le mot « Einheiten »
//  RECOUVRE le mélange au lieu de le dire (BUGS-947 · S169-4/6).
//
//  CE QUE JE PEUX, ET CE QUE JE NE PEUX PAS. Les lignes de cet écran sont
//  fabriquées par `App.jsx` (l. 15766-15777) et NE PORTENT PAS l'unité de
//  l'article — alors que l'objet article est sous la main des deux côtés.
//  `src/legacy/App.jsx` n'est pas à moi (jeton) : la demande est partie.
//
//  DONC : le juge PRÉPARE la vérité et ne l'invente pas. Quand les lignes
//  portent leur unité, il rend `einheiten` par famille et dit
//  `einheitenVollstaendig` ; tant qu'une seule ligne ne la porte pas, il le
//  dit AUSSI et l'écran s'en tient au nombre d'aujourd'hui. « Inconnu se dit,
//  il ne se chiffre pas » — on ne signe pas « Stück » par défaut.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bestandsLage } from "../bestandslage.js";
import MaterialLage from "../components/MaterialLage.jsx";

const MIT = [
  { artikelId: "l24-kegel", name: "Kegel L24", menge: 20, status: "im Lager", einheit: "Stück" },
  { artikelId: "l24-kabel", name: "Kabel L24", menge: 50, status: "im Lager", einheit: "Meter" },
  { artikelId: "l24-rolle", name: "Band L24", menge: 7, status: "auf Baustelle", einheit: "Rolle" },
];

describe("§17.24 ① le juge prépare la vérité par famille d'unité", () => {
  it("les sommes brutes restent — rien n'est jeté", () => {
    const r = bestandsLage(MIT);
    expect(r.gesamt).toBe(77);
    expect(r.frei).toBe(70);
  });

  it("et à côté, chaque unité pour elle", () => {
    const r = bestandsLage(MIT);
    expect(r.einheiten.gesamt.map((x) => [x.einheit, x.menge]))
      .toEqual([["Meter", 50], ["Stück", 20], ["Rolle", 7]]);
    expect(r.einheiten.frei.map((x) => [x.einheit, x.menge])).toEqual([["Meter", 50], ["Stück", 20]]);
    expect(r.einheitenVollstaendig).toBe(true);
    expect(r.mengeOhneEinheit).toBe(0);
  });

  it("UNE ligne sans unité suffit à le DIRE — on ne signe pas « Stück » par défaut", () => {
    const r = bestandsLage([...MIT, { artikelId: "l24-x", menge: 3, status: "im Lager" }]);
    expect(r.einheitenVollstaendig).toBe(false);
    expect(r.mengeOhneEinheit).toBe(3);
    expect(r.gesamt).toBe(80);                       // la somme brute, elle, compte tout
    // et la ligne muette n'est entrée dans AUCUNE famille
    expect(r.einheiten.gesamt.reduce((s, x) => s + x.menge, 0)).toBe(77);
  });

  it("les familles se plient : « Stck », « Stuck » et « pcs » sont la même (§17.22)", () => {
    const r = bestandsLage([{ menge: 2, status: "im Lager", einheit: "Stck" },
      { menge: 3, status: "im Lager", einheit: "Stuck" }, { menge: 1, status: "im Lager", einheit: "pcs" }]);
    expect(r.einheiten.gesamt.map((x) => [x.einheit, x.menge])).toEqual([["Stück", 6]]);
  });
});

const rendre = (positionen, bestand = []) => renderToStaticMarkup(
  createElement(MaterialLage, { positionen, bestand }));

describe("§17.24 ② l'écran dit les unités QUAND elles sont là, et se tait quand elles manquent", () => {
  it("avec les unités : « 50 Meter · 20 Stück · 7 Rolle », jamais « 77 »", () => {
    const h = rendre(MIT);
    expect(h).toContain("50 Meter · 20 Stück · 7 Rolle");
    expect(h).not.toContain("77 Einheiten");
  });

  it("SANS les unités (ce que l'app envoie aujourd'hui) : l'écran d'avant, au chiffre près", () => {
    const h = rendre(MIT.map(({ einheit, ...r }) => r));   // eslint-disable-line no-unused-vars
    expect(h).toContain("77 Einheiten");
    expect(h).not.toContain("Meter");
  });

  it("une seule ligne muette suffit : l'écran ne chiffre pas ce qu'il ne sait pas", () => {
    const h = rendre([...MIT, { artikelId: "l24-x", name: "X", menge: 3, status: "im Lager" }]);
    expect(h).toContain("80 Einheiten");
    expect(h).not.toContain("50 Meter · 20 Stück");
  });
});
