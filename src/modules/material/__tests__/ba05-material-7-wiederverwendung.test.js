// BA-05 · VT2609 material-7 — DÉCISION M1 (12.11.2026, option A) : la proposition de réemploi
// classe « bereits beim Team » (Team = la MÊME BAUSTELLE que le besoin) puis « durch Stornierung
// frei geworden » ; l'écran (MaterialLage) les lui donne. Données inventées.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wiederverwendung, lageVon } from "../bestandslage.js";

const vorhanden = [
  { artikelId: "k", name: "Kegel", menge: 2, baustelle: "B1", lage: "geliefert" },
  { artikelId: "k", name: "Kegel", menge: 2, baustelle: "B0", lage: "geliefert" },
  { artikelId: "k", name: "Kegel", menge: 2, baustelle: "B2", lage: "verfuegbar", storniert: true },
];
it("Team = même Baustelle, d'abord ; puis la Stornierung ; puis le voisin", () => {
  const r = wiederverwendung({ artikelId: "k", name: "Kegel", menge: 6, baustelle: "B0" }, { vorhanden });
  expect(r.quellen.map((q) => [q.baustelle, q.grund])).toEqual([
    ["B0", "bereits beim Team"], ["B2", "durch Stornierung frei geworden"], ["B1", "auf B1"]]);
});
it("sans Baustelle de besoin : pas de « Team » inventé", () => {
  const r = wiederverwendung({ artikelId: "k", name: "Kegel", menge: 6 }, { vorhanden });
  expect(r.quellen[0].grund).toBe("durch Stornierung frei geworden");
});
it("l'écran passe team (Baustelle choisie), storniert (freigeworden) et benutzt", () => {
  const lage = readFileSync(new URL("../components/MaterialLage.jsx", import.meta.url), "utf8");
  const zone = lage.slice(lage.indexOf("wiederverwendung("), lage.indexOf("}, [suche"));
  expect(zone).toMatch(/baustelle: zielBs/);
  expect(zone).toMatch(/freigeworden\.map\(\(p\) => \(\{ \.\.\.p, lage: p\.lage \|\| "verfuegbar", storniert: true \}\)\)/);
  expect(zone).toMatch(/benutzt: p\.benutzt/);
  expect(lage).toMatch(/data-anker="material-lage-ziel-baustelle"/);
  expect(lageVon("im Lager")).toBeTruthy();
});
