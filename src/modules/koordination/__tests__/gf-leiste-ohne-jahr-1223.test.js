// 23.12 (C2) · La barre des Abteilungen calcule l'année seulement pour les tuiles qui en montrent un chiffre.
//  Les champs que useGfZahlen tire de l'année (GfCockpit.jsx, kachelDaten) : kraftstoff.betrag, fuhrpark.kfzKosten,
//  verwaltung.kosten, lohn.summe / stunden, statistiker.*. On les change tous : la tuile des trois rôles ne doit pas bouger.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gfAbteilungsKontrolle } from "../gfKontrolle.js";
import { gfAbteilungWerkzeuge, GF_STEUERUNG_GRUPPEN, GF_STEUERUNG_OHNE_JAHR } from "../gfAbteilungSteuerung.js";

const daten = (j) => ({ einsatz: { schichten: 5, unbestaetigt: 2 }, kraftstoff: { betrag: j * 3, offen: 1, belegeFehlen: 1 }, fuhrpark: { kfzKosten: j * 5, fahrzeuge: 3, tuevFaellig: 1 },
  verwaltung: { kosten: j * 7, nichtPlanbar: 1, dokLaeuftAb: 1 }, lohn: { summe: j * 11, mitarbeiter: 4, stunden: j }, ln: { offen: 1, gesamt: 4, abgelehnt: 1 },
  material: { positionen: 1, radar: 1, nachbestellen: 1 }, statistiker: { gewinn: j * 13, plus: j, minus: j, ohneErloes: j }, qm: { wirksamkeitOffen: 1, massnahmenUeberfaellig: 1 }, koordination: { aufgabenUeberfaellig: 1, aufgabenBlockiert: 1 } });
const sicht = (rolle, j) => JSON.stringify(gfAbteilungWerkzeuge({ rolle, kachel: gfAbteilungsKontrolle(daten(j), null, null).kacheln.find((k) => k.rolle === rolle) || null, todos: [], ziele: [], berichte: [], jetzt: new Date("2026-12-23T10:00:00Z") }));

describe("GF_STEUERUNG_OHNE_JAHR", () => {
  const rollen = [...new Set(Object.values(GF_STEUERUNG_GRUPPEN))];
  it("ces rôles : même tuile quelle que soit l'année ; tous les autres rôles de la barre la montrent", () => {
    expect(rollen.filter((r) => sicht(r, 0) === sicht(r, 1000)).sort()).toEqual([...GF_STEUERUNG_OHNE_JAHR].sort());
  });
  it("la liste des champs de l'année suit GfCockpit.jsx : une tuile neuve oblige à relire ce banc", () => {
    const src = readFileSync(fileURLToPath(new URL("../components/GfCockpit.jsx", import.meta.url)), "utf8"), i = src.indexOf("const kacheln = abteilungsKacheln({");
    const block = src.slice(i, src.indexOf("\n    });", i));
    expect([...block.matchAll(/^ {6}([a-z]\w*): \{/gm)].map((m) => m[1])).toEqual(["kraftstoff", "fuhrpark", "verwaltung", "lohn", "ln", "material", "statistiker"]);
  });
});
