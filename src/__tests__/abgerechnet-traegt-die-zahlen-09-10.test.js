// 09.10.2026 · Wilfrid : « c'est le nom abgerechnet als qui va tatsächlich au
// chantier, c'est lui qui est payé… tout sauf la Doppelschicht se calcule avec
// abgerechnet als, il n'y a pas d'alternative ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { effektiveZelle } from "../lib/woche.js";
import { zellenEntscheidung } from "../modules/einsatzsteuerung/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const zelle = (anker) => { const i = APP.indexOf(`anker="${anker}"`); return APP.slice(i, APP.indexOf("</td>", i)); };
const SD = { mitarbeiter: [{ id: "a", name: "Antoine Kamdem" }, { id: "f", name: "Franck Nami" }, { id: "r", name: "Reza Ansari" }] };

describe("la personne effective est « Abgerechnet als », sans alternative", () => {
  it("abgerechnet décide dès qu'il est écrit, même contre gemeldet", () => {
    expect(effektiveZelle({ gemeldet: "Antoine Kamdem", abgerechnet: "Reza Ansari", abMaId: "r" })).toEqual({ name: "Reza Ansari", maId: "r", quelle: "abgerechnet" });
  });

  it("écrire « Gemeldet als » recopie le nom dans « Abgerechnet als » vide", () => {
    const e = zellenEntscheidung({ zelle: {}, feld: "gemeldet", wert: "Antoine Kamdem", stammdaten: SD });
    expect(e.patch).toMatchObject({ gemeldet: "Antoine Kamdem", maId: "a", abgerechnet: "Antoine Kamdem", abMaId: "a" });
  });

  it("… et le suit quand il portait l'ancien nom", () => {
    const e = zellenEntscheidung({ zelle: { gemeldet: "Antoine Kamdem", maId: "a", abgerechnet: "Antoine Kamdem", abMaId: "a" }, feld: "gemeldet", wert: "Franck Nami", stammdaten: SD });
    expect(e.patch).toMatchObject({ gemeldet: "Franck Nami", abgerechnet: "Franck Nami", abMaId: "f" });
  });

  it("… mais n'écrase jamais un remplaçant déjà écrit", () => {
    const e = zellenEntscheidung({ zelle: { gemeldet: "Antoine Kamdem", maId: "a", abgerechnet: "Reza Ansari", abMaId: "r" }, feld: "gemeldet", wert: "Franck Nami", stammdaten: SD });
    expect(e.patch.abgerechnet).toBeUndefined();
  });
});

describe("Kasten · tout s'affiche sous « Abgerechnet als », sauf le Doppel", () => {
  it("h/W, repos, note, absence, Scheine, ArbZG et remplacement sont sous Abgerechnet, calculés sur abgerechnet seul", () => {
    const ab = zelle("k2-abgerechnet");
    expect(ab).toMatch(/auslChip\(nmC\)/);
    expect(ab).toMatch(/Zert\. abgelaufen/);
    expect(ab).toMatch(/Ersatz vorbereiten/);
    expect(ab).toMatch(/Arbeitszeitgesetz/);
    expect(APP).toMatch(/const nmC=effektiveZelle\(pd\)\.name;/);
  });
  it("sous Gemeldet ne reste que le Doppel, compté sur « Gemeldet als »", () => {
    const i = APP.indexOf('onLeeren={()=>setP(bi,pi,d,"gemeldet","")}');
    const gm = APP.slice(i, APP.indexOf("</td>", i));
    const c = gm.slice(gm.indexOf("chips={<>"), gm.indexOf("</>}", gm.indexOf("chips={<>")));
    expect(c).toMatch(/Doppel:/);
    expect(c).not.toMatch(/auslChip|Zert\. abgelaufen|Ersatz vorbereiten|\{a&&/);
    expect(APP).toMatch(/dayCount\[pd\.gemeldet\+"\|"\+d\]/);
  });
});
