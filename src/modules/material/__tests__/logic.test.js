// Tests de la logique pure Materialwirtschaft (P5) : Verlauf (aplati +
// filtre Tag/Woche/Monat), Bestand (dernier état), Rückgabe-Radar (sorti
// trop longtemps), Nachbestell-Radar (seuil min), Kachel de synthèse et
// « Kosten besonders Kraftstoff / Tag » (Anfragen Besonderheit genehmigt).
import { describe, it, expect } from "vitest";
import {
  mengeZahl, materialVerlauf, verlaufFiltern, materialBestand,
  rueckgabeRadar, radarWert, nachbestellRadar, stornoMaterial, materialKachel,
} from "../logic.js";

// Deux semaines : matériel sorti « auf Baustelle » il y a longtemps (radar)
// + un matériel sous le seuil min + un jour storniert.
const MONTAG_ALT = "2026-06-01";   // > 7 Tage avant NOW
const MONTAG_NEU = "2026-07-13";
const NOW = new Date("2026-07-18T10:00:00");

const weeks = [
  { tag: "01.06-07.06", monday: MONTAG_ALT,
    blocks: [{
      titles: ["Baustelle Alpha", "", "", "", "", "", ""],
      days: Array.from({ length: 7 }, () => ({ status: "" })),
      mat: [
        { tag: 0, name: "Absperrgitter", menge: "10", status: "auf Baustelle", standort: "Gleis 3" },
        { tag: 1, name: "Warnwesten", menge: "2", status: "im Lager", standort: "Lager" },
      ],
    }] },
  { tag: "13.07-19.07", monday: MONTAG_NEU,
    blocks: [{
      titles: ["Baustelle Beta", "", "", "", "", "", ""],
      days: [{ status: "" }, { status: "Storniert" }, {}, {}, {}, {}, {}],
      mat: [
        { tag: 0, name: "Warnwesten", menge: "1", status: "auf Baustelle", standort: "Beta" },
        { tag: 1, name: "Kabeltrommel", menge: "1", status: "bei Mitarbeiter", standort: "Teddy" },
      ],
    }] },
];

describe("mengeZahl", () => {
  it("extrait le nombre en tête", () => {
    expect(mengeZahl("2 Rollen")).toBe(2);
    expect(mengeZahl("10")).toBe(10);
    expect(mengeZahl("1,5 t")).toBe(1.5);
    expect(mengeZahl("")).toBeNull();
    expect(mengeZahl(null)).toBeNull();
    expect(mengeZahl("Stück")).toBeNull();
  });
});

describe("materialVerlauf", () => {
  it("aplati tous les mouvements, plus récents d'abord, avec dayStatus", () => {
    const v = materialVerlauf(weeks);
    expect(v).toHaveLength(4);
    expect(v[0].baustelle).toBe("Baustelle Beta"); // semaine la plus récente d'abord
    const stor = v.find((x) => x.baustelle === "Baustelle Beta" && x.dtag === 1);
    expect(stor.dayStatus).toBe("Storniert");
  });
});

describe("verlaufFiltern", () => {
  const v = materialVerlauf(weeks);
  it("filtre par période (monat)", () => {
    const juni = verlaufFiltern(v, { periode: "monat", ankerIso: "2026-06-15T00:00:00" });
    expect(juni.every((x) => x.baustelle === "Baustelle Alpha")).toBe(true);
    expect(juni).toHaveLength(2);
  });
  it("recherche texte + statut", () => {
    expect(verlaufFiltern(v, { suche: "warnwesten" })).toHaveLength(2);
    expect(verlaufFiltern(v, { status: "auf Baustelle" })).toHaveLength(2);
  });
  it("période alle = pas de filtre temps", () => {
    expect(verlaufFiltern(v, { periode: "alle" })).toHaveLength(4);
  });
});

describe("materialBestand", () => {
  it("garde le dernier état par matériel", () => {
    const b = materialBestand(materialVerlauf(weeks));
    const ww = b.find((x) => x.name === "Warnwesten");
    expect(ww.baustelle).toBe("Baustelle Beta"); // dernière buchung
    expect(ww.status).toBe("auf Baustelle");
    expect(b.map((x) => x.name)).toEqual(["Absperrgitter", "Kabeltrommel", "Warnwesten"]); // trié
  });
});

describe("rueckgabeRadar", () => {
  it("remonte le matériel sorti depuis plus de 7 jours", () => {
    const r = rueckgabeRadar(materialBestand(materialVerlauf(weeks)), NOW);
    // Absperrgitter (auf Baustelle, semaine du 01.06 → > 7 j) ; Warnwesten
    // et Kabeltrommel datent du 13.07 (< 7 j) → hors radar.
    expect(r.map((x) => x.name)).toEqual(["Absperrgitter"]);
  });
  it("radarWert additionne les prix connus", () => {
    const r = rueckgabeRadar(materialBestand(materialVerlauf(weeks)), NOW);
    expect(radarWert(r, { Absperrgitter: 25 })).toBe(25);
  });
});

describe("nachbestellRadar", () => {
  it("remonte les matériels sous le seuil minimum", () => {
    const b = materialBestand(materialVerlauf(weeks));
    // Warnwesten dernier connu = 1, seuil 5 → fehlt 4 ; Absperrgitter 10, seuil 4 → ok.
    const n = nachbestellRadar(b, { Warnwesten: 5, Absperrgitter: 4 });
    expect(n).toHaveLength(1);
    expect(n[0]).toMatchObject({ name: "Warnwesten", menge: 1, min: 5, fehlt: 4 });
  });
  it("ignore les matériels sans seuil ou sans quantité numérique", () => {
    expect(nachbestellRadar([{ name: "X", menge: "viele" }], { X: 3 })).toHaveLength(0);
    expect(nachbestellRadar([{ name: "X", menge: "1" }], {})).toHaveLength(0);
  });
});

describe("stornoMaterial", () => {
  it("remonte le matériel posé sur un jour storniert", () => {
    const s = stornoMaterial(materialVerlauf(weeks));
    expect(s).toHaveLength(1);
    expect(s[0].dayStatus).toBe("Storniert");
  });
});

describe("materialKachel", () => {
  it("agrège positions / radar / nachbestellen", () => {
    const k = materialKachel(weeks, { matmin: { Warnwesten: 5 }, now: NOW });
    expect(k.positionen).toBe(4);
    expect(k.materialien).toBe(3);
    expect(k.radar).toBe(1);
    expect(k.nachbestellen).toBe(1);
  });
});
