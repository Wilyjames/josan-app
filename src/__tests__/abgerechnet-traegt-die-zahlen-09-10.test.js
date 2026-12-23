// 09.10.2026 · Proprietaire : « c'est le nom abgerechnet als qui va tatsächlich au
// chantier, c'est lui qui est payé… tout sauf la Doppelschicht se calcule avec
// abgerechnet als, il n'y a pas d'alternative ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { effektiveZelle } from "../lib/woche.js";
import { zellenEntscheidung } from "../modules/einsatzsteuerung/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const zelle = (anker) => { const i = APP.indexOf(`anker="${anker}"`); return APP.slice(i, APP.indexOf("</td>", i)); };
const SD = { mitarbeiter: [{ id: "a", name: "Mitarbeiter X" }, { id: "f", name: "Arvid Brachfeld" }, { id: "r", name: "Tuzuro Dunetu" }] };

describe("la personne effective est « Abgerechnet als », sans alternative", () => {
  it("abgerechnet décide dès qu'il est écrit, même contre gemeldet", () => {
    expect(effektiveZelle({ gemeldet: "Mitarbeiter X", abgerechnet: "Tuzuro Dunetu", abMaId: "r" })).toEqual({ name: "Tuzuro Dunetu", maId: "r", quelle: "abgerechnet" });
  });

  it("écrire « Gemeldet als » recopie le nom dans « Abgerechnet als » vide", () => {
    const e = zellenEntscheidung({ zelle: {}, feld: "gemeldet", wert: "Mitarbeiter X", stammdaten: SD });
    expect(e.patch).toMatchObject({ gemeldet: "Mitarbeiter X", maId: "a", abgerechnet: "Mitarbeiter X", abMaId: "a" });
  });

  it("… et le suit quand il portait l'ancien nom", () => {
    const e = zellenEntscheidung({ zelle: { gemeldet: "Mitarbeiter X", maId: "a", abgerechnet: "Mitarbeiter X", abMaId: "a" }, feld: "gemeldet", wert: "Arvid Brachfeld", stammdaten: SD });
    expect(e.patch).toMatchObject({ gemeldet: "Arvid Brachfeld", abgerechnet: "Arvid Brachfeld", abMaId: "f" });
  });

  it("… mais n'écrase jamais un remplaçant déjà écrit", () => {
    const e = zellenEntscheidung({ zelle: { gemeldet: "Mitarbeiter X", maId: "a", abgerechnet: "Tuzuro Dunetu", abMaId: "r" }, feld: "gemeldet", wert: "Arvid Brachfeld", stammdaten: SD });
    expect(e.patch.abgerechnet).toBeUndefined();
  });
});

describe("Kasten · tout s'affiche sous « Abgerechnet als », sauf le Doppel", () => {
  it("h/W, repos, note, absence, Scheine, ArbZG et remplacement sont sous Abgerechnet, calculés sur abgerechnet seul", () => {
    const ab = zelle("k2-abgerechnet");
    expect(ab).toMatch(/auslChip\(nmC(,true)?\)/);   // 20.11 · HF Vertrag 1119 : la pastille Kasten passe voll=true ; ce banc garde que la personne est nmC (Abgerechnet), pas la forme de l appel
    expect(ab).toMatch(/nachweisMarke\(exp,tuer\(/);   // C2-SPERRE (23.12) : « Nachweis abgelaufen », rouge seulement si une Sperre activée ferme la fonction
    expect(ab).toMatch(/Ersatz vorbereiten/);
    expect(ab).toMatch(/Arbeitszeitgesetz/);
    expect(APP).toMatch(/const nmC=effektiveZelle\(pd\)\.name;/);
  });
  it("sous Gemeldet ne reste que le Doppel, compté sur « Gemeldet als »", () => {
    const i = APP.indexOf('onLeeren={()=>setP(bi,pi,d,"gemeldet","")}');
    const gm = APP.slice(i, APP.indexOf("</td>", i));
    const c = gm.slice(gm.indexOf("chips={<>"), gm.indexOf("</>}", gm.indexOf("chips={<>")));
    expect(c).toMatch(/Doppel:/);
    expect(c).not.toMatch(/auslChip|Zert\. abgelaufen|nachweisMarke|Ersatz vorbereiten|\{a&&/);
    // 22.10, 19 h 05 — REFORMULEE PLUS ETROITE, par la decision §0 bis
    // de la coordination (O1 : la clef de `dayCount` etait rangee
    // `clean(...)` et relue BRUTE — n°321/n°393, la puce se taisait sur un
    // nom a double espace). L'assertion exige EXACTEMENT la forme
    // normalisee de la MEME colonne, et n'accepte aucune autre forme :
    // `Gemeldet als` reste la colonne du Doppel (Proprietaire, 09.10).
    expect(APP).toMatch(/dayCount\[namensSchluessel\(pd\.gemeldet\)\+"\|"\+d\]/);
    expect(APP, "la concatenation brute n'est plus acceptee").not.toMatch(/dayCount\[pd\.gemeldet\+/);
    expect(APP, "et le Doppel ne se lit jamais sur abgerechnet").not.toMatch(/dayCount\[[^\]]*abgerechnet/);
  });
});
