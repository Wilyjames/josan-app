// =============================================================================
// Z1 / AUTO-LN (14.12.2026) — l'inventaire du domaine « LN & Projekte » (classement seul, rien ne tourne d'ici).
// Décisions DOK 14.12 : une seule main (la bande « Handeln » du Zwilling) ; ② « Erneut erinnern » reste un clic ;
// Projekte reste humain. DONNÉES : le catalogue du dépôt.
// =============================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { LN_AUTOPILOT_INVENTAR } from "../inventar.js";

describe("inventaire", () => {
  it("chaque ligne d'action/décision du catalogue « leistung » (ln, projekte) est classée ; rien de paie automatique ; eig=true jamais automatique", () => {
    const kat = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
    const soll = kat.filter((x) => x.d === "leistung" && ["aktion", "entscheidung"].includes(x.art) && ["ln", "projekte"].includes(x.m));
    const ist = new Map(LN_AUTOPILOT_INVENTAR.map((z) => [z.id, z]));
    for (const k of soll) expect(ist.has(k.id), `${k.id} ${k.e}`).toBe(true);
    for (const z of LN_AUTOPILOT_INVENTAR) {
      expect(["automatisch", "geplant", "mensch"]).toContain(z.wird);
      if (z.wird !== "mensch") expect(/lohn|stundenzettel|abwesen/i.test(`${z.ort} ${z.was}`)).toBe(false);
      const k = kat.find((x) => x.id === z.id);
      if (k && k.eig) expect(z.wird).toBe("mensch");
      expect(String(z.warum || "").length).toBeGreaterThan(5);
    }
    // « automatisch » = ce qui part DÉJÀ seul par la bande « Handeln » (existant), pas par un moteur d'ici
    expect(LN_AUTOPILOT_INVENTAR.filter((z) => z.wird === "automatisch").map((z) => z.id).sort()).toEqual(["ad821d01a3", "ba5bb34441"]);
    for (const z of LN_AUTOPILOT_INVENTAR.filter((x) => x.wird === "automatisch")) expect(z.warum).toMatch(/Zwilling-Bande/);
    expect(LN_AUTOPILOT_INVENTAR.find((z) => z.id === "790a060994").wird).toBe("mensch");   // DOK 14.12, option (b)
    for (const z of LN_AUTOPILOT_INVENTAR) if (/^Projekt/.test(z.ort)) expect(z.wird, `${z.id} ${z.ort}`).toBe("mensch");
  });
  it("aucun moteur : le dossier ne contient que l'inventaire (aucune écriture, aucun réseau, aucun import)", () => {
    const dir = path.join(process.cwd(), "src/modules/ln/autopilot1214");
    expect(fs.readdirSync(dir).filter((f) => !f.startsWith("__")).sort()).toEqual(["inventar.js"]);
    expect(fs.readFileSync(path.join(dir, "inventar.js"), "utf8")).not.toMatch(/^import /m);
  });
});
