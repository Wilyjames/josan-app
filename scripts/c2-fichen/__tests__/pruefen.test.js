// C2-FICHEN (lot F32, compte 2) · banc du script scripts/c2-fichen/pruefen.mjs — les fiches de clé du compte 2
// (docs/schalter/*-1219.md) portent toutes **Profil** (allemand), « Empfehlung: an », **Rückweg** (app identique + ce qui
// reste en base), « Lohn/Projekte : manuell, auf Wunsch des Chefs » et les valeurs par défaut avec leur source.
// Vert quand `pruefen.mjs --check` ne trouve aucun manque. Les fiches du compte 1 ne sont que listées (jamais rouges).
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { ficheMaengel, pruefen, autorenVon, GEWOLLT_AUS } from "../pruefen.mjs";

const SKRIPT = resolve(__dirname, "../pruefen.mjs");
const WURZEL = resolve(__dirname, "../../..");

const VOLL = [
  "# concept:v2_beispiel_1219",
  "",
  "**Profil** : kein Bildschirm — reiner Motor, nur über die V2-Bildschirme sichtbar.",
  "",
  "**Empfehlung: an** (nach der Pose).",
  "",
  "**Rückweg** : clé absente ou ≠ \"an\" → rien n'est appelé, app identique à l'octet.",
  "En base : rien n'est écrit, aucune migration.",
  "",
  "**Valeurs par défaut posées (sources)** : seuil 60 Min. (source : `v2/resilienz/modell.js`).",
  "",
  "**Lohn/Projekte : manuell, auf Wunsch des Chefs.**",
  "",
].join("\n");

describe("C2-FICHEN · pruefen.mjs", () => {
  it("--check : aucune fiche du compte 2 n'a de manque (code 0)", () => {
    const r = spawnSync(process.execPath, [SKRIPT, "--check"], { cwd: WURZEL, encoding: "utf8" });
    expect(r.stdout).toMatch(/Konto 2 : \d+ Fichen geprüft, 0 mit Mängeln/);
    expect(r.status).toBe(0);
  });

  it("les fiches du compte 2 sont bien lues (au moins 34) et le compte 1 n'est que listé — compte = AUTEUR du commit de création (décision COORD 19.12)", () => {
    const D = join(WURZEL, "docs/schalter");
    const { konto2, konto1, klassierung } = pruefen(D);
    const autoren = autorenVon(D);
    expect(klassierung).toBe("Klassierung: Autor des Erstellungs-Commits");   // dans le dépôt : aucune fiche classée par la date
    expect(konto2.length).toBeGreaterThanOrEqual(34);
    expect(konto2.every((x) => autoren.get(x.fiche) === "COMPTE2")).toBe(true);
    expect(konto1.every((x) => autoren.get(x.fiche) !== "COMPTE2")).toBe(true);
    // témoins : une fiche -1219 du compte 1 (REPRISE) n'est que listée ; une fiche -1219 du compte 2 reste soumise aux règles c2
    expect(konto1.map((x) => x.fiche)).toContain("fix-quellen-widerspruch-1219.md");
    expect(konto2.map((x) => x.fiche)).toContain("concept-v2-faisable-1219.md");
  });

  it("une fiche complète : aucun manque", () => {
    expect(ficheMaengel(VOLL)).toEqual([]);
  });

  it("« Rückweg : » sans gras ou sous un titre seul n'est pas reconnu (format de c2registre.mjs)", () => {
    expect(ficheMaengel(VOLL.replace("**Rückweg** :", "Rückweg :"))).toContain("**Rückweg**");
    expect(ficheMaengel(VOLL.replace("**Rückweg** : ", "## Rückweg\n\n"))).toContain("**Rückweg**");
  });

  it("le Rückweg doit dire l'app identique ET ce qui reste en base", () => {
    const ohneBasis = VOLL.replace("En base : rien n'est écrit, aucune migration.\n", "");
    expect(ficheMaengel(ohneBasis)).toEqual(["Rückweg: was in der Datenbank bleibt"]);
    const ohneIdent = VOLL.replace(", app identique à l'octet", "");
    expect(ficheMaengel(ohneIdent)).toEqual(["Rückweg: App identisch"]);
  });

  it("une ligne qui commence par « #149 » (numéro de lot, pas un titre Markdown) reste dans le paragraphe du Rückweg ; un vrai titre « ## » le ferme", () => {
    const mitNummer = VOLL.replace("En base : rien n'est écrit, aucune migration.", "#149 choix-tor/01 : app identique à l'octet. Aucune donnée, aucune migration.").replace(", app identique à l'octet", "");
    expect(ficheMaengel(mitNummer)).toEqual([]);
    const mitTitel = VOLL.replace("En base : rien n'est écrit, aucune migration.", "## Suite\nEn base : rien n'est écrit, aucune migration.");
    expect(ficheMaengel(mitTitel)).toEqual(["Rückweg: was in der Datenbank bleibt"]);
  });

  it("Profil manquant ou en français, Empfehlung, Lohn/Projekte, valeurs par défaut : chacun signalé", () => {
    expect(ficheMaengel(VOLL.replace(/^\*\*Profil\*\*.*$/m, ""))).toContain("Profil");
    expect(ficheMaengel(VOLL.replace(/^\*\*Profil\*\* : .*$/m, "**Profil** : seulement le moteur, pour les profils du bureau."))).toContain("Profil nicht deutsch");
    expect(ficheMaengel(VOLL.replace("**Empfehlung: an** (nach der Pose).", ""))).toContain("Empfehlung: an");
    expect(ficheMaengel(VOLL.replace("**Lohn/Projekte : manuell, auf Wunsch des Chefs.**", "Projekte : rien."))).toContain("Lohn/Projekte : manuell");
    expect(ficheMaengel(VOLL.replace(/^\*\*Valeurs par défaut.*$/m, ""))).toContain("Standardwerte");
  });

  it("clés OFF voulues (décision du Chef) : liste fermée ; seule une fiche listée peut dire « Empfehlung: aus (Entscheidung Chef) »", () => {
    // 21.12 : audit-zwilling sortie de la liste, passée « an » par le Chef (n°159, 84c53f141db)
    expect(GEWOLLT_AUS).toEqual(["concept-v2-events-factures-1219.md", "concept-v2-zwilling-suite-1218.md"]);
    expect(Object.isFrozen(GEWOLLT_AUS)).toBe(true);
    const aus = VOLL.replace("**Empfehlung: an** (nach der Pose).", "**Empfehlung: aus (Entscheidung Chef).**");
    expect(ficheMaengel(aus, "concept-v2-events-factures-1219.md")).toEqual([]);
    // hors liste : « aus » reste un manque, et une fiche sans nom aussi
    expect(ficheMaengel(aus, "concept-v2-beispiel-1219.md")).toContain("Empfehlung: an");
    expect(ficheMaengel(aus)).toContain("Empfehlung: an");
    // listée mais encore « an », ou « aus » sans la décision du Chef : signalée
    expect(ficheMaengel(VOLL, "concept-v2-events-factures-1219.md")).toContain("Empfehlung: aus (Entscheidung Chef)");
    expect(ficheMaengel(VOLL.replace("**Empfehlung: an** (nach der Pose).", "**Empfehlung: aus.**"), "concept-v2-events-factures-1219.md")).toContain("Empfehlung: aus (Entscheidung Chef)");
    // le reste de la garde est inchangé pour une fiche listée
    expect(ficheMaengel(aus.replace("**Rückweg** :", "Rückweg :"), "concept-v2-events-factures-1219.md")).toContain("**Rückweg**");
    // les fiches du dépôt : chacune listée dit bien « aus (Entscheidung Chef) »
    const D = join(WURZEL, "docs/schalter");
    for (const f of GEWOLLT_AUS) expect(readFileSync(join(D, f), "utf8")).toMatch(/Empfehlung: aus \(Entscheidung Chef\)/);
  });

  it("--check rend 1 sur un dossier où une fiche du compte 2 manque une ligne, et ignore le compte 1", () => {
    const d = mkdtempSync(join(tmpdir(), "c2fichen-"));
    writeFileSync(join(d, "concept-v2-gut-1219.md"), VOLL);
    writeFileSync(join(d, "concept-v2-alt-1216.md"), "# alt\n");
    let r = spawnSync(process.execPath, [SKRIPT, "--check", "--dir", d], { encoding: "utf8" });
    expect(r.status).toBe(0);
    writeFileSync(join(d, "concept-v2-schlecht-1219.md"), VOLL.replace("**Rückweg** :", "Rückweg :"));
    r = spawnSync(process.execPath, [SKRIPT, "--check", "--dir", d, "--konto1"], { encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/concept-v2-schlecht-1219\.md — \*\*Rückweg\*\*/);
    expect(r.stdout).toMatch(/Konto 1 \(nur gelistet\) : 1 Fichen/);
    expect(r.stdout).toMatch(/^Klassierung: 3 Fichen nach Datum \(kein git-Autor\)$/m);   // hors dépôt : la règle de date, dite en une ligne
  });
});
