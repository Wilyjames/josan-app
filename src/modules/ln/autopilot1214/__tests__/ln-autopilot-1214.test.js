// =============================================================================
// Z1 / AUTO-LN (14.12.2026) — la règle de ② (pure) et l'inventaire du domaine. Le moteur, le registre et la carte sont
// retirés (décision DOK 14.12 : une seule main = la bande du Zwilling). DONNÉES FICTIVES.
// =============================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { anfrageErinnerungRang, MAX_MAHNUNGEN, KATALOG_ERINNERN } from "../regeln.js";
import { LN_AUTOPILOT_INVENTAR } from "../inventar.js";

const JETZT = new Date("2026-12-14T10:00:00+01:00");
const anfrage = (id, key, { mahnungen = 0, createdAt = "2026-12-10T08:00:00Z", letzteMahnung, status = "offen" } = {}) =>
  ({ id, key, titel: "Ort Gamma", status, mahnungen, createdAt, letzteMahnung });

describe("② relance : la règle seule (rien ne part d'ici)", () => {
  it("3 jours sans LN depuis la demande → rang 1 ; depuis la dernière relance ; au plus 3 ; servie → 0", () => {
    expect(anfrageErinnerungRang(anfrage("a", "k", { createdAt: "2026-12-12T08:00:00Z" }), JETZT)).toBe(0);
    expect(anfrageErinnerungRang(anfrage("a", "k"), JETZT)).toBe(1);
    expect(anfrageErinnerungRang(anfrage("a", "k", { mahnungen: 1, letzteMahnung: "2026-12-13T08:00:00Z" }), JETZT)).toBe(0);
    expect(anfrageErinnerungRang(anfrage("a", "k", { mahnungen: 2, letzteMahnung: "2026-12-10T08:00:00Z" }), JETZT)).toBe(3);
    expect(anfrageErinnerungRang(anfrage("a", "k", { mahnungen: MAX_MAHNUNGEN }), JETZT)).toBe(0);
    expect(anfrageErinnerungRang(anfrage("a", "k"), JETZT, () => false)).toBe(0);
  });
  it("aucun moteur : le dossier ne contient plus que la règle, l'inventaire et leurs bancs ; aucune écriture, aucun réseau", () => {
    const dir = path.join(process.cwd(), "src/modules/ln/autopilot1214");
    expect(fs.readdirSync(dir).filter((f) => !f.startsWith("__")).sort()).toEqual(["inventar.js", "regeln.js"]);
    const src = fs.readFileSync(path.join(dir, "regeln.js"), "utf8");
    expect(src).not.toMatch(/^import /m);
    expect(KATALOG_ERINNERN).toBe("790a060994");
  });
});

describe("inventaire", () => {
  it("inventaire : chaque ligne d'action/décision du catalogue « leistung » (ln, projekte) est classée ; rien de paie automatique ; eig=true jamais automatique", () => {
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
    expect(LN_AUTOPILOT_INVENTAR.filter((z) => z.wird === "automatisch").map((z) => z.id).sort()).toEqual(["ba5bb34441", "ad821d01a3"].sort());   // DOK 14.12 : la 1re demande passe par la bande « Handeln » (existant), pas par un moteur d'ici
    expect(LN_AUTOPILOT_INVENTAR.find((z) => z.id === "790a060994").wird).toBe("geplant");   // ② : en attente de la décision sur le rückweg de la bande
    // décision de la propriétaire (14.12, via DOK) : RIEN d'automatique ni de prévu dans Projekte (Nachträge, LV, Abrufe, LN-Versand, Doku…)
    for (const z of LN_AUTOPILOT_INVENTAR) if (/^Projekt/.test(z.ort)) expect(z.wird, `${z.id} ${z.ort}`).toBe("mensch");
  });
});
