// ============================================================
//  27.10.2026 — le propriétaire : « rien ne doit être redondant… corrige tous les
//  bugs ». Une absence se pose par DEUX portes : la Zeiterfassung (bureau,
//  `zeitbefundRepository.abwesenheitEintragen`) et le formulaire des Anträge
//  (téléphone et bureau, App.jsx). Mesuré : elles n'appliquaient pas la même
//  règle. La Zeiterfassung posait « Urlaub » (majuscule, ignoré par Lohn, les
//  compteurs et le plan), acceptait deux absences sur le même jour et une date
//  « 61005-02-20 » ; l'Antrag accordé sur-le-champ passait un mois clos.
//  Ce banc tient les deux portes à la même règle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { zeitbefundRepository, abwesenheitMonatsWache } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});

const eintragen = (extra = {}) => zeitbefundRepository.abwesenheitEintragen({
  person: { name: "Muster, Max" }, von: "2026-11-02", bis: "2026-11-04",
  art: "urlaub", akteur: "Büro", kanal: "lohn", ...extra,
});

describe("une absence, une règle, deux portes", () => {
  it("« Urlaub » saisi en majuscule est rangé dans le vocabulaire des lecteurs", async () => {
    await eintragen({ art: "Urlaub" });
    const liste = await sGet("state:antraege", []);
    expect(liste).toHaveLength(1);
    expect(liste[0].typ).toBe("urlaub");
  });

  it("un jour ne compte pas deux fois : le second congé qui chevauche est refusé, rien n'est écrit", async () => {
    await eintragen();
    await expect(eintragen({ von: "2026-11-04", bis: "2026-11-06" })).rejects.toThrow(/bereits erfasst/);
    const liste = await sGet("state:antraege", []);
    expect(liste).toHaveLength(1);
  });

  it("la maladie pendant le congé reste permise — la règle de l'Antrag ne compare que le même type", async () => {
    await eintragen();
    await eintragen({ von: "2026-11-04", bis: "2026-11-04", art: "krank" });
    expect(await sGet("state:antraege", [])).toHaveLength(2);
  });

  it("une date hors du calendrier humain est refusée", async () => {
    await expect(eintragen({ von: "61005-02-20", bis: "61005-02-20" })).rejects.toThrow();
    expect(await sGet("state:antraege", [])).toEqual([]);
  });

  it("le verrou du mois est exporté pour l'autre porte", () => {
    expect(typeof abwesenheitMonatsWache).toBe("function");
  });

  it("l'Antrag accordé sur-le-champ passe le même verrou du mois avant d'écrire", () => {
    const app = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).toMatch(/const sofort=darfEntscheiden\(teTyp\);if\(sofort\)\{try\{await abwesenheitMonatsWache\(/);
  });
});
