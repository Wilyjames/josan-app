// K-GARDE-ABS 1219 (COORD3) — l'exception « …lOhne… » (règle 13:18Z) se compare APRÈS passage du chemin en RELATIF à la racine du dépôt
// (WURZEL) : un chemin ABSOLU qui désigne EXACTEMENT RACINE/src/modules/ln/digitalOhneDokument.js (ou l'autre exception), ou son URL
// file://, est le même chemin. Avant, une copie stricte de la wache qui comparait la chaîne brute refusait l'absolu
// (le script du manifeste des clés lit en absolu → son contrôle sortait rc=1).
// Rien n'est affaibli : /lohn/i sur le chemin entier, istPaie, refus readdir/opendir, journal, workers : inchangés. Hors racine : jamais.
// Ce banc se lance SOUS LA WACHE STRICTE LOCALE (règles 13:08Z, 18:16Z, 18:33Z) : les refus attendus (contre-épreuves) y sont journalisés.
// Aucun fichier de paie du dépôt n'est lu : les chemins « lohn » sont FICTIFS (dossier temporaire) ou absents (refus avant lecture).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { istPaie, istPaieStrikt, istOhneAusnahme, relZurWurzel, OHNE_AUSNAHMEN, WURZEL as GARDE_WURZEL } from "../../scripts/paie-garde.mjs";
import { unterWache } from "./_unter-wache-1221.js";   // C2-ROUGES-SUITE (21.12) : hors surveillant, le banc se relance sous lui
const blk = unterWache({ wache: "scripts/bank-wache.mjs", datei: import.meta.url, mindestens: 7 });

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const WACHE = path.join(WURZEL, "scripts/paie-garde.wache.mjs");
const [DIGITAL, SIGNAL] = OHNE_AUSNAHMEN;
const node = (args, cwd = WURZEL) => { try { return { rc: 0, out: execFileSync(process.execPath, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_OPTIONS: "" } }) }; } catch (e) { return { rc: e.status, out: String(e.stdout) + String(e.stderr) }; } };
// processus fils qui HÉRITE de NODE_OPTIONS (sous la wache stricte locale, elle s'y inscrit : le fils est gardé par elle)
const nodeErbt = (args, cwd = WURZEL) => { expect(String(process.env.NODE_OPTIONS || "")).toMatch(/--import \S*wache/); try { return { rc: 0, out: execFileSync(process.execPath, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) }; } catch (e) { return { rc: e.status, out: String(e.stdout) + String(e.stderr) }; } };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "k-garde-abs-"));

blk("K-GARDE-ABS 1219 : exception au chemin exact relatif à la racine", () => {
  it("la racine de la garde est celle du dépôt ; les 2 exceptions sont celles de la règle 13:18Z", () => {
    expect(GARDE_WURZEL).toBe(WURZEL);
    expect([...OHNE_AUSNAHMEN]).toEqual(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
    expect(relZurWurzel(path.join(WURZEL, DIGITAL))).toBe(DIGITAL);
    expect(relZurWurzel(pathToFileURL(path.join(WURZEL, SIGNAL)))).toBe(SIGNAL);
  });

  it("ACCEPTÉ : relatif exact, absolu RACINE/…, URL file:// (objet et chaîne) — pour les 2 exceptions", () => {
    expect(process.cwd()).toBe(WURZEL);
    for (const a of [DIGITAL, SIGNAL]) {
      const abs = path.join(WURZEL, a);
      for (const p of [a, abs, pathToFileURL(abs), pathToFileURL(abs).href]) {
        expect(istOhneAusnahme(p), String(p)).toBe(true);
        expect(istPaie(p), String(p)).toBe(false);
        expect(istPaieStrikt(p), String(p)).toBe(false);
      }
      expect(fs.readFileSync(a, "utf8").length).toBeGreaterThan(0);     // lu sous la wache stricte (relatif)
      expect(fs.readFileSync(abs, "utf8").length).toBeGreaterThan(0);   // lu sous la wache stricte (ABSOLU) : le défaut corrigé
    }
  });

  it("REFUSÉ : x-préfixe, .bak, hors racine qui finit pareil, bLohnC.js relatif ET absolu, « . » / « .. », %6C décodé", () => {
    const d = tmp();
    const autre = path.join(d, "autre", DIGITAL); fs.mkdirSync(path.dirname(autre), { recursive: true }); fs.writeFileSync(autre, "FICTIF\n");
    const refus = [
      path.join(WURZEL, "src/modules/ln/xdigitalOhneDokument.js"),
      path.join(WURZEL, DIGITAL + ".bak"),
      path.join(WURZEL, "src/modules/planspiel1215/lesen/innen/xsignalOhneAblauf.js"),
      path.join(WURZEL, SIGNAL + ".bak"),
      "/tmp/autre/src/modules/ln/digitalOhneDokument.js",
      "/tmp/autre/src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js",
      autre,
      pathToFileURL(autre).href,
      "src/a/bLohnC.js",
      path.join(WURZEL, "src/a/bLohnC.js"),
      pathToFileURL(path.join(WURZEL, "src/a/bLohnC.js")).href,
      `${WURZEL}/src/x/../modules/ln/digitalOhneDokument.js`,
      `${WURZEL}/src/modules/ln/./digitalOhneDokument.js`,
      `file://${WURZEL}/src/a/b%6Cohn.js`,
      "src/modules/LN/digitalOhneDokument.js",
    ];
    for (const p of refus) {
      expect(istOhneAusnahme(p), p).toBe(false);
      expect(istPaieStrikt(p), p).toBe(true);
    }
    // lectures DANS LE DÉPÔT : dans un processus fils (wache commune + NODE_OPTIONS hérité = wache stricte locale), pour que le setup
    // de la suite (setup-paie-wache.mjs) ne compte pas ces refus VOULUS comme une tentative du banc ; refus AVANT lecture (pas ENOENT).
    for (const p of [path.join(WURZEL, "src/modules/ln/xdigitalOhneDokument.js"), path.join(WURZEL, DIGITAL + ".bak"), "src/a/bLohnC.js", path.join(WURZEL, "src/a/bLohnC.js")]) {
      expect(istPaie(p), p).toBe(true);   // la garde commune (non stricte) les refuse aussi
      for (const r of [node(["--import", WACHE, "-e", `require("node:fs").readFileSync(${JSON.stringify(p)})`]), nodeErbt(["-e", `require("node:fs").readFileSync(${JSON.stringify(p)})`])]) {
        expect(r.rc, p).not.toBe(0); expect(r.out, p).toMatch(/garde de paie : lecture refusée/); expect(r.out).not.toMatch(/ENOENT/);
      }
    }
    expect(istPaie(autre)).toBe(true);
    expect(() => fs.readFileSync(autre)).toThrow(/garde de paie/);   // hors racine (dossier temporaire) : l'exception ne vaut jamais
  });

  it("REFUSÉ (relecture D1) : URL file:// en CHAÎNE dont « xLohnY/.. », « a/.. » ou « %6Cohn/.. » s'effaceraient à la conversion", () => {
    for (const p of [
      `file://${WURZEL}/src/modules/xLohnY/../ln/digitalOhneDokument.js`,
      `file://${WURZEL}/src/a/../modules/ln/digitalOhneDokument.js`,
      `file://${WURZEL}/src/modules/%6Cohn/../ln/digitalOhneDokument.js`,
      `file://${WURZEL}/src/modules/x/%2e%2e/ln/digitalOhneDokument.js`,
      `file://${WURZEL}/src/modules/ln/%2e/digitalOhneDokument.js`,
    ]) {
      expect(istOhneAusnahme(p), p).toBe(false);
      expect(istPaie(p), p).toBe(true);
      expect(istPaieStrikt(p), p).toBe(true);
    }
  });

  it("REFUSÉ (relecture D2) : « %6Cohn » décodé — chaîne file:// ET objet URL ; lecture refusée par la wache COMMUNE (fils, fichier FICTIF sous /tmp)", () => {
    const chaine = `file://${WURZEL}/src/lib/%6Cohnsaetze.js`;
    expect(istPaie(chaine)).toBe(true);
    expect(istPaie(new URL(chaine))).toBe(true);
    const d = tmp();
    const f = path.join(d, "src/lib/lohnsaetze.js"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, "FICTIF\n");
    const url = pathToFileURL(f).href.replace(/\/lohnsaetze\.js$/, "/%6Cohnsaetze.js");
    expect(url).toMatch(/^file:\/\/\/tmp\/.*\/src\/lib\/%6Cohnsaetze\.js$/);
    expect(istPaie(new URL(url))).toBe(true);
    const r = node(["--import", WACHE, "-e", `require("node:fs").readFileSync(new URL(${JSON.stringify(url)}))`]);
    expect(r.rc).not.toBe(0); expect(r.out).toMatch(/garde de paie : lecture refusée/);
  });

  it("REFUSÉ : readdir / opendir (sync, callback, promises) d'un dossier fabriqué contenant « lohn » ; un dossier neutre est listé SANS filtre", async () => {
    const d = tmp();
    const dl = path.join(d, "x-Lohn-dossier"); fs.mkdirSync(dl); fs.writeFileSync(path.join(dl, "a.txt"), "FICTIF\n");
    const neutre = path.join(d, "neutre"); fs.mkdirSync(neutre); fs.writeFileSync(path.join(neutre, "bLohnC.js"), "FICTIF\n"); fs.writeFileSync(path.join(neutre, "n.js"), "N\n");
    expect(() => fs.readdirSync(dl)).toThrow(/garde de paie/);
    expect(() => fs.opendirSync(dl)).toThrow(/garde de paie/);
    await expect(fs.promises.readdir(dl)).rejects.toThrow(/garde de paie/);
    await expect(fs.promises.opendir(dl)).rejects.toThrow(/garde de paie/);
    await expect(new Promise((ok, nein) => fs.readdir(dl, (e, x) => (e ? nein(e) : ok(x))))).rejects.toThrow(/garde de paie/);
    expect(fs.readdirSync(neutre).sort()).toEqual(["bLohnC.js", "n.js"]);   // des NOMS, pas de contenu : jamais filtrés
    expect(() => fs.readFileSync(path.join(neutre, "bLohnC.js"))).toThrow(/garde de paie/);
  });

  it("wache COMMUNE (processus fils) : l'absolu RACINE/exception est lu (rc 0) ; hors racine qui finit pareil : refusé", () => {
    const d = tmp();
    const autre = path.join(d, "autre", DIGITAL); fs.mkdirSync(path.dirname(autre), { recursive: true }); fs.writeFileSync(autre, "FICTIF\n");
    for (const a of [DIGITAL, SIGNAL]) {
      const r = node(["--import", WACHE, "-e", `require("node:fs").readFileSync(${JSON.stringify(path.join(WURZEL, a))}); require("node:fs").readFileSync(new URL(${JSON.stringify(pathToFileURL(path.join(WURZEL, a)).href)}))`]);
      expect(r.rc, r.out).toBe(0);
    }
    const nein = node(["--import", WACHE, "-e", `require("node:fs").readFileSync(${JSON.stringify(autre)})`]);
    expect(nein.rc).not.toBe(0); expect(nein.out).toMatch(/garde de paie : lecture refusée \(digitalOhneDokument\.js\)/);
  });
});
