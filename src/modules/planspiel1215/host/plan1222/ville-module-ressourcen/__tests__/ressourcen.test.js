import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { MODULE_K3 } from "../module.js";
import { montieren } from "../teil.js";
import { SCHLUESSEL, an, laden } from "../../compte4/lots/ville-module-ressourcen.js";
import { modulRechnen } from "../../ville-module/lauf.js";
import { modulSicht } from "../../ville-module/sicht.js";
import { QUELLEN } from "../../ville-module/quellen.js";
import { ansichtenVon } from "../../../../../../lib/roles.js";

const HEUTE = "2026-12-22";
const je = (id) => MODULE_K3.find((m) => m.id === id);
const lauf = (id, welt, rechte = ansichtenVon("chefin")) => modulRechnen(je(id), { heute: HEUTE, jetzt: Date.parse(`${HEUTE}T09:00:00Z`), rechte, um: "10:00", app: null, lies: async (n) => (n in welt ? welt[n] : null) });

describe("K3 : la forme des modules", () => {
  it("chaque module : ses sources existent, une vue que la Geschäftsführung a, un lieu, une phrase, un id unique", () => {
    const v = ansichtenVon("chefin");
    for (const m of MODULE_K3) {
      expect(m.tut.length, m.id).toBeGreaterThan(20); expect(m.haus, m.id).toMatch(/^(prof|org|ort|bed)\./);
      expect(m.rechte.length && m.rechte.every((r) => v.includes(r)), m.id).toBeTruthy(); if (m.ansicht) expect(v, m.id).toContain(m.ansicht);
      for (const [q] of m.quellen) expect(typeof QUELLEN[q], `${m.id}/${q}`).toBe("function");
    }
    expect(new Set(MODULE_K3.map((m) => m.id)).size).toBe(MODULE_K3.length);
  });
  it("aucune source : chaque module dit « nicht gelesen », aucun nombre", async () => {
    for (const m of MODULE_K3) expect(modulSicht(m, await lauf(m.id, {})), m.id).toMatchObject({ stand: "nicht_gelesen", wartet: null });
  });
});

describe("Ressourcen : la règle de l'app, montrée", () => {
  it("Unterkunft : un lit payé et vide attend ; une maison sans réservation passe", async () => {
    const haus = { id: "u1", name: "Haus Probe", status: "Aktiv", plaetze: 2, kostenMonat: 1, belegungen: [{ id: "b", maId: "m", name: "Alba Test", von: "2026-12-01" }] };
    const r = await lauf("unterkunft", { wochen: [], unterkuenfte: [haus] });
    expect(r.stand).toBe("gelesen"); expect(modulSicht(je("unterkunft"), r, { namen: true })).toMatchObject({ wartet: 1 });
    expect(JSON.stringify(r.befund)).not.toContain("Nachte");
    expect(modulSicht(je("unterkunft"), await lauf("unterkunft", { wochen: [], unterkuenfte: [{ ...haus, belegungen: [] }] })).wartet).toBe(0);
  });
  it("Material : sous le minimum = rouge", async () => {
    const r = await lauf("material", { wochen: [], material: { inventar: [{ id: "a", name: "Lampe", bestand: 1, mindest: 6, einheit: "Stück" }], bewegungen: [], rueckgaben: [] } });
    expect(modulSicht(je("material"), r)).toMatchObject({ wartet: 1, ton: "rot" });
  });
  it("Fuhrpark et Fahrgemeinschaft : lus et vides = barrière ouverte", async () => {
    expect(modulSicht(je("fuhrpark"), await lauf("fuhrpark", { wochen: [], fuhrpark: { fahrzeuge: [] }, stammdaten: { mitarbeiter: [] } })).wartet).toBe(0);
    expect(modulSicht(je("fahrgemeinschaft"), await lauf("fahrgemeinschaft", { wochen: [], fahrgemeinschaften: [], fgVorschlaege: [] })).wartet).toBe(0);
  });
});

describe("la clé", () => {
  it("absente = AUS ; la fiche existe et dit an", () => {
    expect(an()).toBe(false); expect(montieren(null)).toBeNull();
    const f = fs.readFileSync("docs/schalter/planspiel-ville-module-ressourcen-1222.md", "utf8");
    expect(f).toContain(SCHLUESSEL); expect(f).toContain("**Empfehlung: an**");
  });
  it("AN : l'app reçoit l'étiquette des bâtiments, deux passages ne doublent rien", async () => { vi.useFakeTimers(); const app = {}, t = await laden(); expect(t.montieren(app)).toBe(app); t.montieren(app); expect(typeof app.villeModul).toBe("function"); vi.useRealTimers(); });
});
