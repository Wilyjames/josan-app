// ============================================================
//  E8 · GARDE (COORD 18.12 22:37) : la ville ne MONTRE aucun texte de la maquette (« Übungswelt », « erfunden » hors noms des
//  données inventées du banc navigateur). Relevé Chromium : scripts/planspiel-1218/maquette-sichtbar.mjs — DOM, title/aria-label,
//  texte dessiné (canvas), chaque élément ouvert (was/passiert/wenn), les six questions. Après CHAQUE régénération de
//  planspiel.gen.js (scripts/planspiel-1215/app-bauen.mjs), anzahl.maquette = 0. Les « (erfunden) » du banc sont comptés, voulus.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SKRIPT = path.join(WURZEL, "scripts/planspiel-1218/maquette-sichtbar.mjs");

describe("Planspiel · E8 — aucun texte de la maquette à l'écran", () => {
  it.each([["p=chefin&an=1&bau=1&design=1&innen=1"], ["p=chefin&an=1"]])("scène %s : anzahl.maquette = 0, aucun texte dessiné", (query) => {
    const aus = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "maquette-")), "r.json");
    execFileSync(process.execPath, [SKRIPT, `--query=${query}`, `--aus=${aus}`], { cwd: WURZEL, stdio: "pipe", timeout: 900000 });
    const r = JSON.parse(fs.readFileSync(aus, "utf8"));
    expect(r.maquette).toEqual([]);
    expect(r.anzahl.maquette).toBe(0);
    expect(r.canvas).toEqual([]);
    // le relevé a bien regardé : la ville et ses éléments étaient là (sinon 0 ne prouverait rien)
    expect(r.query).toBe(query);
    expect(r.elemente).toBeGreaterThan(20);
  }, 1000000);
});
