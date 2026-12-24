// 24.12.2026 (A4) — les longues listes derrière un onglet défilent dans leur boîte, au téléphone aussi (ordre du Chef, au plus 8 écrans).
// Mesuré dans le grand monde inventé, 360 px : Unterkünfte 62 197 → 4 862, Fahrten 32 049 → 3 349, Verträge 26 474 → 5 367, AZK 13 097 → 4 303.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { regelnFuer, PAKETE } from "../lib/ressourcenCss1222.jsx";
import { LANG, LANG_TABELLE } from "../styles/listenBox1224.js";
const lies = (p) => fs.readFileSync(new URL("../modules/" + p, import.meta.url), "utf8");
const BOX = /<div className="(sec-b )?lange-liste"[^>]*>/;

describe("A4 — la liste est dans la boîte, le titre et le formulaire restent dehors", () => {
  it.each([
    ["unterkunft/components/UnterkunftHaeuser.jsx", "{gezeigt.map("],
    ["unterkunft/components/UnterkunftVertraege.jsx", "{ausHausdaten.map("],
    ["unterkunft/components/UnterkunftZuordnungen.jsx", "{unterkuenfte.map((u) => {"],
    ["unterkunft/components/UnterkunftUebersicht.jsx", "{nachfass.map("],
    ["fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "{fgFahrten.map("],
    ["lohn/components/AzkModusJeMa.jsx", "{liste.map("],
  ])("%s", (datei, liste) => {
    const q = lies(datei), i = q.indexOf(liste);
    expect(i).toBeGreaterThan(0);
    expect(q.slice(0, i).trimEnd()).toMatch(new RegExp(BOX.source + "$"));
  });
  it("la semaine du Fuhrpark porte la boîte elle-même", () => {
    expect(lies("fuhrpark/components/FahrzeugBedarf.jsx")).toContain('<div className="sec-b lange-liste">');
  });
});

describe("A4 — le téléphone n'ouvre plus que les listes courtes", () => {
  it.each(PAKETE.map((p) => [p.view, p]))("%s", (_, p) => {
    const regel = regelnFuer(p).find((r) => r.includes("max-width:40rem") && r.includes("max-height:none") && r.includes(".lange-liste"));
    expect(regel).toBeTruthy();
    expect(regel).toContain(`.lange-liste:not(${LANG}`);
    expect(regel).toContain(`.sec-b:not(${LANG}`);
    expect(regel).toContain(`.table-scroll:not(${LANG_TABELLE})`);
  });
});
