// ============================================================
//  AUD-D02-G1-003 (05.11.2026, lot E1) — fiche Mitarbeiter active
//  incomplète : Stammdaten le signale en NOMMANT les champs manquants
//  (Funktion, DATEV-PNr., Eintritt). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { ficheLuecken, ficheLueckenListe } from "../../modules/stammdaten/ficheLuecken.js";
import FicheLueckenHinweis from "../../modules/stammdaten/FicheLueckenHinweis.jsx";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const sd = { mitarbeiter: [
  { id: "m1", name: "AUDIT Voll", funktionen: ["SAS"], datevPersonalnr: "123", eintritt: "2025-01-01" },
  { id: "m2", name: "AUDIT Ohne PNr", funktionen: ["SAS"], eintritt: "2025-01-01" },
  { id: "m3", name: "AUDIT Leer" },
  { id: "m4", name: "AUDIT Ausgetreten", austritt: "2026-01-31" },
  { id: "m5", name: "AUDIT Inaktiv", aktiv: false },
] };

describe("AUD-D02-G1-003 — Pflichtangaben fehlen", () => {
  it("① les champs manquants sont nommés, fiche par fiche", () => {
    expect(ficheLuecken(sd.mitarbeiter[0])).toEqual([]);
    expect(ficheLuecken(sd.mitarbeiter[1])).toEqual(["DATEV-PNr."]);
    expect(ficheLuecken(sd.mitarbeiter[2])).toEqual(["Funktion", "DATEV-PNr.", "Eintritt"]);
  });
  it("② seules les fiches actives comptent ; la Zuordnung de la Verwaltung fait foi", () => {
    const r = ficheLueckenListe(sd, null, "2026-11-05");
    expect(r.aktiv).toBe(3);
    expect(r.liste.map((e) => e.id)).toEqual(["m2", "m3"]);
    expect(r.jeFeld).toEqual({ Funktion: 1, "DATEV-PNr.": 2, Eintritt: 1 });
    const r2 = ficheLueckenListe(sd, { m3: ["SAS"] }, "2026-11-05");
    expect(r2.jeFeld.Funktion).toBe(0);
  });
  it("③ l'alerte rend les champs et les noms ; rien pendant le chargement", () => {
    const html = renderToStaticMarkup(createElement(FicheLueckenHinweis, { sd, heute: "2026-11-05" }));
    expect(html).toContain("2 / 3");
    expect(html).toContain("Pflichtangaben fehlen");
    expect(html).toContain("DATEV-PNr. (2)");
    expect(html).toContain("AUDIT Leer");
    expect(html).toContain("Funktion, DATEV-PNr., Eintritt");
    expect(renderToStaticMarkup(createElement(FicheLueckenHinweis, { sd, laedt: true }))).toBe("");
  });
  it("④ la table MITARBEITER (App.jsx) porte l'alerte", () => {
    const s = quelle();
    expect(s).toContain("<FicheLueckenHinweis sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!(vwFn.laedt||vwFn.lesefehler||vwFn.ohneWert)} heute={heuteIso()}/>");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
