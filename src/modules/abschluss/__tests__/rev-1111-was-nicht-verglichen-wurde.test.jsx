// ============================================================
//  REVUE 11.11.2026 (domaine abschluss) — CE QU'ON N'A PAS COMPARÉ NE SE DIT
//  PAS « INCHANGÉ », ET UN GESTE NE SE POSE QU'UNE FOIS.
//
//  R1 · Une photo sans brut (mois fermé sans calcul de paie) : la porte DATEV
//       écrivait « MonatAbweichung 0.00 » — un écart nul AFFIRMÉ là où rien
//       n'a été comparé. Attendu : la colonne reste vide (« geschlossen;;;; »).
//  R2 · Même photo à l'écran : « ✓ Unverändert seit dem Abschluss » s'affichait.
//  R3 · Une photo sans `lohn` (forme abîmée) blanchissait le panneau entier.
//  R4 · Double tap : deux questions, la seconde finissait en erreur.
//  R5 · Un jour civil « 2026-09-01 » comptait pour août sur un appareil à
//       l'ouest de Greenwich.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";
import { schnappschuss, abschlussVermerk, vermerkFelder, abschlussPruefung } from "../logic.js";
import { nurEinmal } from "../dialogTexte.js";

const lohnRes = (brutto) => ({ summe: { brutto, mitarbeiter: 3, netMin: 600, count: 4 }, rows: [] });
const rendre = (lr) => renderToStaticMarkup(
  <QueryClientProvider client={queryClient}>
    <MonatsAbschluss monat="2026-08" monatLabel="August 2026" pruefung={null}
      lohnRes={lr} drole="master" toast={() => {}} goto={() => {}} />
  </QueryClientProvider>,
);
const geschlossen = (snap) => queryClient.setQueryData(["abschluss", "2026-08"],
  { status: "geschlossen", geschlossenVon: "Chefin", schnappschuss: snap, verlauf: [] });

describe("R1 · la porte d'export ne fabrique pas un écart nul", () => {
  it("photo sans brut → colonnes d'écart VIDES, pas « 0.00 »", () => {
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: schnappschuss({ monat: "2026-08" }) }, lohnRes(709.29));
    expect(vermerkFelder(v)).toBe("geschlossen;;;;");
  });
  it("photo AVEC brut → l'écart nul reste écrit « 0.00 » (inchangé)", () => {
    const snap = schnappschuss({ monat: "2026-08", lohnRes: lohnRes(709.29) });
    expect(vermerkFelder(abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, lohnRes(709.29))))
      .toBe("geschlossen;709.29;0.00;;");
  });
});

describe("R2/R3 · l'écran du mois clos", () => {
  beforeEach(() => { queryClient.clear(); queryClient.setQueryData(["abschluss"], {}); });
  it("photo sans brut : pas de « ✓ Unverändert »", () => {
    geschlossen(schnappschuss({ monat: "2026-08" }));
    expect(rendre(lohnRes(709.29))).not.toContain("Unverändert seit dem Abschluss");
  });
  it("photo avec brut identique : « ✓ Unverändert » reste dit", () => {
    geschlossen(schnappschuss({ monat: "2026-08", lohnRes: lohnRes(709.29) }));
    expect(rendre(lohnRes(709.29))).toContain("Unverändert seit dem Abschluss");
  });
  it("photo sans `lohn` : le panneau rend sa porte de retour au lieu de jeter", () => {
    geschlossen({ monat: "2026-08" });
    const html = rendre(lohnRes(709.29));
    expect(html).toContain("Monat wieder öffnen");
  });
});

describe("R4 · un geste à la fois", () => {
  it("deux appels pendant que le premier court → la fonction ne part qu'une fois", async () => {
    const ref = { current: false };
    let n = 0, lacher;
    const fn = () => { n += 1; return new Promise((r) => { lacher = r; }); };
    const a = nurEinmal(ref, fn); const b = nurEinmal(ref, fn);
    expect(await b).toBeUndefined();
    lacher("ok"); expect(await a).toBe("ok");
    expect(n).toBe(1);
    await nurEinmal(ref, async () => { n += 1; });
    expect(n, "le verrou retombe après le geste").toBe(2);
  });
  it("une exception libère le verrou", async () => {
    const ref = { current: false };
    await expect(nurEinmal(ref, async () => { throw new Error("x"); })).rejects.toThrow("x");
    expect(ref.current).toBe(false);
  });
});

describe("R5 · un jour civil appartient à son mois, quel que soit le fuseau", () => {
  const tz = globalThis.process.env.TZ;
  afterEach(() => { if (tz === undefined) delete globalThis.process.env.TZ; else globalThis.process.env.TZ = tz; });
  it("New York : l'Einsatz du 2026-09-01 compte en septembre", () => {
    globalThis.process.env.TZ = "America/New_York";
    const p = abschlussPruefung({ monat: "2026-09",
      einsaetze: [{ id: "e1", date: "2026-09-01", wirk: { zaehlt: true }, block: "b", tag: "t" }] });
    expect(p.einsaetze).toBe(1);
  });
});
