// ============================================================
//  BANC · HOTFIX 19.11 — PLANUNG NACH VERTRAG (hf-vertrag-planung-3) : la
//  saisie du quota d'un Mitarbeiter SANS contrat, hors de l'écran Stammdaten.
//  AUS : rien n'est monté, la fonction Stammdaten n'est pas touchée (t36/e1, e2).
//  AN : la section liste seulement les Mitarbeiter actifs sans contrat.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import WochenkontingentListe from "../../../modules/stammdaten/WochenkontingentListe.jsx";
import { maOhneVertrag } from "../vertragsKontingent.js";

const SD = { mitarbeiter: [
  { id: "ma-s-1", name: "Mitvertrag Testperson", vertrag: "vollzeit_168" },
  { id: "ma-s-2", name: "Ohnevertrag Testperson" },
  { id: "ma-s-3", name: "Kontingent Testperson", planKontingentH: 12 },
  { id: "ma-s-4", name: "Ausgetreten Testperson", aktiv: false },
] };

describe("la section « Wochenkontingent ohne Vertrag »", () => {
  it("liste les actifs SANS contrat ; un quota déjà saisi ne fait pas un contrat", () => {
    expect(maOhneVertrag(SD).map((m) => m.id)).toEqual(["ma-s-3", "ma-s-2"]);
  });
  it("peint le champ, l'alerte pour qui n'a encore rien, et le quota saisi", () => {
    const html = renderToStaticMarkup(h(WochenkontingentListe, { sd: SD, drole: "master", mutiere: () => Promise.resolve() }));
    expect(html).toContain('data-anker="stamm.wochenkontingent"');
    expect(html).not.toContain("Mitvertrag Testperson");
    expect(html).not.toContain("Ausgetreten Testperson");
    expect(html.match(/data-anker="stamm\.ma-wochenkontingent"/g)).toHaveLength(2);
    expect(html.match(/Kein Vertrag hinterlegt/g)).toHaveLength(1);
    expect(html).toContain('value="12"');
  });
  it("sans droit d'écrire (ou sans écrivain), le champ est grisé", () => {
    const html = renderToStaticMarkup(h(WochenkontingentListe, { sd: SD, drole: "master", mutiere: null }));
    expect(html.match(/disabled=""/g)).toHaveLength(2);
  });
  it("App.jsx la monte seulement sous l'interrupteur, à côté de l'écran Stammdaten ; StammdatenSchirm n'en sait rien", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).toContain('{view==="stamm"&&kontingentAn()&&<Sec anker="stammdaten.wochenkontingent"');
    const schirm = fs.readFileSync(path.join(process.cwd(), "src/modules/stammdaten/StammdatenSchirm.jsx"), "utf8");
    expect(schirm).not.toMatch(/kontingent/i);
  });
});
