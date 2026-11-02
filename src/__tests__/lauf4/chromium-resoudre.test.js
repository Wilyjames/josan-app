// ============================================================
//  LAUF 4 · L'ÉCRAN : TROUVER LE CHROMIUM DÉJÀ INSTALLÉ (lot K9).
//  Garde le repli trouvé par le contrôle du 11.10.2026 : quand la révision
//  Chromium que @playwright/test attend n'est pas celle installée sous
//  PLAYWRIGHT_BROWSERS_PATH, l'exécuteur doit quand même trouver le
//  binaire déjà présent, sans réseau. Ce banc ne lance aucun navigateur.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import process from "node:process";
import { resoudreCheminChromium } from "../../../scripts/v10/lauf4/ecran/chromium-resoudre.mjs";

const dossiers = [];

function poserBinaire(racine, revision, dossierBinaire = "chrome-linux") {
  const dossier = join(racine, revision, dossierBinaire);
  mkdirSync(dossier, { recursive: true });
  const chemin = join(dossier, "chrome");
  writeFileSync(chemin, "#!/bin/sh\nexit 0\n");
  chmodSync(chemin, 0o755);
  return chemin;
}

function nouveauDossier() {
  const d = mkdtempSync(join(tmpdir(), "pw-browsers-"));
  dossiers.push(d);
  return d;
}

afterEach(() => {
  while (dossiers.length) rmSync(dossiers.pop(), { recursive: true, force: true });
});

describe("LAUF 4 · résoudre le Chromium déjà installé", () => {
  it("① trouve le binaire même si la révision ne correspond pas à celle attendue", () => {
    const racine = nouveauDossier();
    const attendu = poserBinaire(racine, "chromium-1194");
    expect(resoudreCheminChromium(racine)).toBe(attendu);
  });

  it("② prend la révision la plus récente quand plusieurs sont installées", () => {
    const racine = nouveauDossier();
    poserBinaire(racine, "chromium-1100");
    const plusRecent = poserBinaire(racine, "chromium-1248");
    expect(resoudreCheminChromium(racine)).toBe(plusRecent);
  });

  it("③ reconnaît la mise en page chrome-linux64 aussi", () => {
    const racine = nouveauDossier();
    const chemin = poserBinaire(racine, "chromium-1248", "chrome-linux64");
    expect(resoudreCheminChromium(racine)).toBe(chemin);
  });

  it("④ rend undefined sans lancer d'exception : racine absente, vide, ou sans binaire", () => {
    expect(resoudreCheminChromium(join(tmpdir(), "nexistepas-" + Date.now()))).toBeUndefined();
    const vide = nouveauDossier();
    expect(resoudreCheminChromium(vide)).toBeUndefined();
    const sansBinaire = nouveauDossier();
    mkdirSync(join(sansBinaire, "chromium-1248", "chrome-linux"), { recursive: true });
    expect(resoudreCheminChromium(sansBinaire)).toBeUndefined();
  });

  it("⑤ sans argument, lit PLAYWRIGHT_BROWSERS_PATH (comme dans l'environnement du contrôle)", () => {
    const avant = process.env.PLAYWRIGHT_BROWSERS_PATH;
    const racine = nouveauDossier();
    const attendu = poserBinaire(racine, "chromium-1194");
    process.env.PLAYWRIGHT_BROWSERS_PATH = racine;
    try {
      expect(resoudreCheminChromium()).toBe(attendu);
    } finally {
      process.env.PLAYWRIGHT_BROWSERS_PATH = avant;
    }
  });
});
