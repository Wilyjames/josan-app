// K-GARDE 1219 (ordre n°30 COORD2) — deux défauts de la garde de paie corrigés :
//  (1) JOURNAL des refus : chaque refus (lecture ou processus fils) écrit SUR-LE-CHAMP (synchrone) chemin + pile, dans TOUS les
//      processus (fil principal, worker_threads, processus fils) — pas seulement un compteur ;
//  (2) exception « …lOhne… » au chemin EXACT relatif à la racine : x/src/modules/ln/digitalOhneDokument.js est REFUSÉ.
// Ce banc ne lit AUCUN fichier de paie du dépôt : tous les chemins de paie sont FICTIFS (créés dans un dossier temporaire).
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { istPaie, istPaieStreng, istOhneAusnahme, gardeFs, gardeFsStreng, OHNE_AUSNAHMEN, WURZEL as GARDE_WURZEL, journalPfad, JOURNAL_STANDARD } from "../../scripts/paie-garde.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const WACHE = path.join(WURZEL, "scripts/paie-garde.wache.mjs");
const [DIGITAL, SIGNAL] = OHNE_AUSNAHMEN;

function baum() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "k-garde-"));
  const w = (rel, txt) => { const p = path.join(d, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, txt); return p; };
  w("src/a/bLohnC.js", "FICTIF\n");
  w("x/src/modules/ln/digitalOhneDokument.js", "FICTIF\n");
  w("src/modules/ln/digitalOhneDokument.js", "FICTIF\n");
  w("src/a/neutre.js", "NEUTRE\n");
  return d;
}
const zeilen = (j) => (fs.existsSync(j) ? fs.readFileSync(j, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const node = (args, env = {}, cwd = WURZEL) => { try { return { rc: 0, out: execFileSync(process.execPath, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_OPTIONS: "", ...env } }) }; } catch (e) { return { rc: e.status, out: String(e.stdout) + String(e.stderr) }; } };

const vorEnv = process.env.PAIE_GARDE_JOURNAL;
afterEach(() => { if (vorEnv === undefined) delete process.env.PAIE_GARDE_JOURNAL; else process.env.PAIE_GARDE_JOURNAL = vorEnv; });

describe("(2) exception « …lOhne… » : chemin EXACT relatif à la racine", () => {
  it("la racine de la garde est la racine du dépôt", () => { expect(GARDE_WURZEL).toBe(WURZEL); });
  it("passent : les deux chemins exacts (relatifs depuis la racine, absolus, barre doublée)", () => {
    for (const a of [DIGITAL, SIGNAL]) {
      expect(istPaie(path.join(WURZEL, a)), a).toBe(false);
      expect(istPaie(`${WURZEL}/${a.replace("/modules/", "//modules/")}`), a).toBe(false);
      expect(istOhneAusnahme(path.join(WURZEL, a)), a).toBe(true);
      if (process.cwd() === WURZEL) expect(istPaie(a), a).toBe(false);
    }
  });
  it("REFUSÉS : chemin préfixé, autre racine, « .. », relatif hors racine", () => {
    for (const a of [DIGITAL, SIGNAL]) {
      for (const p of [`x/${a}`, path.join(WURZEL, "x", a), `/r/${a}`, path.join(os.tmpdir(), a), `${WURZEL}/src/x/../${a.slice(4)}`, `./${a}`, `${WURZEL}/./${a}`]) {
        expect(istPaie(p), p).toBe(true);
        expect(istPaieStreng(p), p).toBe(true);
        expect(istOhneAusnahme(p), p).toBe(false);
      }
    }
  });
  it("REFUSÉS : un relatif exact mais résolu hors de la racine (cwd ailleurs)", () => {
    const d = baum();
    const r = node(["--input-type=module", "-e", `const { istPaie } = await import(${JSON.stringify("file://" + path.join(WURZEL, "scripts/paie-garde.mjs"))}); console.log(istPaie(${JSON.stringify(DIGITAL)}));`], {}, d);
    expect(r.out.trim()).toBe("true");
  });
  it("REFUSÉS : src/a/bLohnC.js et ses variantes ; noms voisins de l'exception", () => {
    for (const p of ["src/a/bLohnC.js", path.join(WURZEL, "src/a/bLohnC.js"), "src/modules/ln/digitalOhneDokument2.js", "src/modules/ln/lohn/digitalOhneDokument.js", "src/modules/LN/digitalOhneDokument.js"]) expect(istPaie(p), p).toBe(true);
  });
  it("gardeFs / gardeFsStreng : le préfixé (fictif, tmp) lève, comme bLohnC.js", () => {
    const d = baum(); process.env.PAIE_GARDE_JOURNAL = path.join(d, "journal.ndjson");
    for (const g of [gardeFs(fs), gardeFsStreng(fs)]) {
      for (const f of ["x/src/modules/ln/digitalOhneDokument.js", "src/modules/ln/digitalOhneDokument.js", "src/a/bLohnC.js"]) {
        expect(() => g.readFileSync(path.join(d, f), "utf8"), f).toThrow(/garde de paie/);
        expect(g.existsSync(path.join(d, f)), f).toBe(false);
      }
      expect(g.readdirSync(path.join(d, "src/modules/ln"))).toEqual([]);
      expect(g.readFileSync(path.join(d, "src/a/neutre.js"), "utf8")).toBe("NEUTRE\n");   // contre-épreuve
    }
  });
});

describe("(1) journal des refus : chemin + pile, sur-le-champ, tous les processus", () => {
  it("le journal par défaut est hors git (.gitignore) et sans « lohn » dans son nom", () => {
    expect(path.basename(JOURNAL_STANDARD)).toBe(".paie-garde-journal.ndjson");
    expect(fs.readFileSync(path.join(WURZEL, ".gitignore"), "utf8")).toMatch(/^\.paie-garde-journal\.ndjson$/m);
    expect(/lohn/i.test(JOURNAL_STANDARD)).toBe(false);
  });
  it("même processus : la ligne est écrite AVANT le throw, même si l'erreur est avalée", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); process.env.PAIE_GARDE_JOURNAL = j;
    expect(journalPfad()).toBe(j);
    const g = gardeFs(fs); const ziel = path.join(d, "src/a/bLohnC.js");
    try { g.readFileSync(ziel); } catch { /* avalée exprès */ }
    const z = zeilen(j);
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ art: "lecture", chemin: ziel, pid: process.pid });
    expect(z[0].pile).toMatch(/paie-garde-journal-1219\.test\.js/);
    expect(z[0].pile).toMatch(/PaieGelesen|garde de paie/);
    expect(typeof z[0].t).toBe("string");
  });
  it("contre-épreuve : une lecture neutre n'écrit rien au journal", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); process.env.PAIE_GARDE_JOURNAL = j;
    gardeFs(fs).readFileSync(path.join(d, "src/a/neutre.js"));
    expect(fs.existsSync(j)).toBe(false);
  });
  it("surveillant (processus séparé) : refus journalisé, sortie « 1 REFUS DE PAIE » (plus « 0 paie »)", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); const ziel = path.join(d, "x/src/modules/ln/digitalOhneDokument.js");
    const r = node(["--import", WACHE, "-e", `try { require("node:fs").readFileSync(${JSON.stringify(ziel)}) } catch {}`], { PAIE_GARDE_JOURNAL: j });
    expect(r.rc).toBe(0);
    const z = zeilen(j);
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ art: "lecture", chemin: ziel, threadId: 0 });
    expect(z[0].pile).toMatch(/\[eval\]|evalScript|eval/);
    const r2 = node(["--import", WACHE, "-e", `try { require("node:fs").readFileSync(${JSON.stringify(ziel)}) } catch {} ; process.exitCode = 3`], { PAIE_GARDE_JOURNAL: j });
    expect(r2.out).toMatch(/1 REFUS DE PAIE \(journal : /);
    expect(zeilen(j)).toHaveLength(2);   // ajout, jamais écrasé
  });
  it("contre-épreuve surveillant : rien de refusé → « 0 paie », pas de journal", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson");
    const r = node(["--import", WACHE, "-e", `require("node:fs").readFileSync(${JSON.stringify(path.join(d, "src/a/neutre.js"))}); process.exitCode = 3`], { PAIE_GARDE_JOURNAL: j });
    expect(r.out).toMatch(/\[wache\] \d+ lectures, 0 paie/); expect(fs.existsSync(j)).toBe(false);
  });
  it("WORKERS (worker_threads, 5 formes) : chaque refus est journalisé avec son threadId, son chemin et sa pile", () => {
    // Trou mesuré avant correction : un worker « eval: true » ne recevait pas le --import du surveillant et LISAIT le fichier fictif.
    const d = baum(); const j = path.join(d, "journal.ndjson"); const ziel = path.join(d, "src/a/bLohnC.js");
    const corps = (n) => `function imWorker_${n}() { fs.readFileSync(${JSON.stringify(ziel)}); } try { imWorker_${n}(); parentPort.postMessage("LU"); } catch (e) { parentPort.postMessage(String(e.message)); }`;
    fs.writeFileSync(path.join(d, "w.cjs"), `const fs = require("node:fs"); const { parentPort } = require("node:worker_threads"); ${corps("datei")}`);
    fs.writeFileSync(path.join(d, "w.mjs"), `import fs from "node:fs"; import { parentPort } from "node:worker_threads"; ${corps("modul")}`);
    const formen = {
      evalCjs: [`const fs = require("node:fs"); const { parentPort } = require("node:worker_threads"); ${corps("evalCjs")}`, { eval: true }],
      evalEsm: [`import fs from "node:fs"; import { parentPort } from "node:worker_threads"; ${corps("evalEsm")}`, { eval: true }],
      evalStrict: [`"use strict"; const fs = require("node:fs"); const { parentPort } = require("node:worker_threads"); ${corps("evalStrict")}`, { eval: true }],
      dateiOhneExecArgv: [path.join(d, "w.cjs"), { execArgv: [] }],
      modul: [path.join(d, "w.mjs"), {}],
    };
    const src = `const { Worker } = require("node:worker_threads"); const F = ${JSON.stringify(formen)};
      for (const [n, [f, o]] of Object.entries(F)) new Worker(f, o).on("message", (m) => console.log(n + "=" + m)).on("error", (e) => console.log(n + "=ERR " + e.message));`;
    const r = node(["--import", WACHE, "-e", src], { PAIE_GARDE_JOURNAL: j });
    for (const n of Object.keys(formen)) expect(r.out, n).toContain(`${n}=garde de paie : lecture refusée (bLohnC.js)`);
    expect(r.out).not.toMatch(/=LU\b|=ERR/);
    const z = zeilen(j);
    expect(z).toHaveLength(5);
    for (const x of z) { expect(x.threadId).toBeGreaterThan(0); expect(x).toMatchObject({ art: "lecture", chemin: ziel }); }
    for (const n of ["evalCjs", "evalEsm", "evalStrict", "datei", "modul"]) expect(z.some((x) => x.pile.includes(`imWorker_${n}`)), n).toBe(true);
  });
  it("WORKER sans PAIE_GARDE_JOURNAL hérité de l'appelant : le surveillant le pose, le worker écrit au même journal", () => {
    const d = baum(); const ziel = path.join(d, "src/a/bLohnC.js");
    const src = `const { Worker } = require("node:worker_threads"); console.log("J=" + process.env.PAIE_GARDE_JOURNAL);
      new Worker(${JSON.stringify(`require("node:worker_threads").parentPort.postMessage("W=" + process.env.PAIE_GARDE_JOURNAL)`)}, { eval: true }).on("message", (m) => console.log(m));`;
    const env = { ...process.env, NODE_OPTIONS: "" }; delete env.PAIE_GARDE_JOURNAL;
    let out = ""; try { out = execFileSync(process.execPath, ["--import", WACHE, "-e", src], { cwd: WURZEL, encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { out = String(e.stdout) + String(e.stderr); }
    expect(out).toContain(`J=${JOURNAL_STANDARD}`); expect(out).toContain(`W=${JOURNAL_STANDARD}`);
    expect(ziel).toBeTruthy();
  });
  it("PROCESSUS FILS (node lancé par node) : hérite du surveillant et du journal, son refus est journalisé avec son pid", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); const ziel = path.join(d, "src/a/bLohnC.js");
    const enfant = `function imKindLesen() { require("node:fs").readFileSync(${JSON.stringify(ziel)}); } try { imKindLesen(); } catch (e) { console.log("KIND:" + process.pid); }`;
    const src = `const out = require("node:child_process").execFileSync(process.execPath, ["-e", ${JSON.stringify(enfant)}], { encoding: "utf8" }); console.log(out.trim()); console.log("VATER:" + process.pid);`;
    const r = node(["--import", WACHE, "-e", src], { PAIE_GARDE_JOURNAL: j });
    const kind = Number((/KIND:(\d+)/.exec(r.out) || [])[1]); const vater = Number((/VATER:(\d+)/.exec(r.out) || [])[1]);
    expect(kind).toBeGreaterThan(0); expect(kind).not.toBe(vater);
    const z = zeilen(j);
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ art: "lecture", chemin: ziel, pid: kind });
    expect(z[0].pile).toMatch(/imKindLesen/);
  });
  it("refus de PROCESSUS FILS (grep visant un fichier de paie fictif) : journalisé avec le chemin complet", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); const ziel = path.join(d, "src/a/bLohnC.js");
    const src = `try { require("node:child_process").execFileSync("grep", ["FICTIF", ${JSON.stringify(ziel)}]); console.log("PARTI"); } catch (e) { console.log("REFUS:" + e.code); }`;
    const r = node(["--import", WACHE, "-e", src], { PAIE_GARDE_JOURNAL: j });
    expect(r.out).toMatch(/REFUS:PAIE/); expect(r.out).not.toMatch(/PARTI/);
    const z = zeilen(j);
    expect(z).toHaveLength(1);
    expect(z[0].art).toBe("processus"); expect(z[0].chemin).toBe(`grep ${ziel}`); expect(z[0].pile).toMatch(/PaieKind|processus fils refusé/);
  });
  it("K-REVUE-2 R1 : grep -h sur une ligne « …lohn… » — la ligne (contenu) n'apparaît NI dans le journal NI dans l'erreur", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); const neutre = path.join(d, "t/neutral.txt");
    fs.mkdirSync(path.dirname(neutre), { recursive: true });
    fs.writeFileSync(neutre, "zeile ohne doppelpunkt GEHEIM-12345 mit lohnwort\nzwei: GEHEIM-67890 lohnfeld: x\n");
    for (const args of [["-h", "GEHEIM-12345", neutre], ["-h", "GEHEIM-67890", neutre]]) {
      const src = `try { require("node:child_process").execFileSync("grep", ${JSON.stringify(args)}, { encoding: "utf8" }); console.log("PASSE"); } catch (e) { console.log("REFUS:" + e.code + ":" + e.message + ":" + e.stack); }`;
      const r = node(["--import", WACHE, "-e", src], { PAIE_GARDE_JOURNAL: j });
      expect(r.out).toMatch(/REFUS:PAIE:garde de paie : processus fils refusé/);
      expect(r.out).not.toMatch(/GEHEIM|lohnwort|lohnfeld|doppelpunkt/);
    }
    const roh = fs.readFileSync(j, "utf8");
    expect(roh).not.toMatch(/GEHEIM|lohnwort|lohnfeld|doppelpunkt/);
    const z = zeilen(j); expect(z).toHaveLength(2);
    for (const x of z) expect(x).toMatchObject({ art: "processus", chemin: "(sortie de processus)" });
  });
  it("K-REVUE-2 R1 contre-épreuve : un vrai CHEMIN de sortie (grep -r, fichier fictif) reste journalisé comme chemin, sans la ligne", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); fs.writeFileSync(path.join(d, "src/a/bLohnC.js"), "GEHEIM-ABC\n");
    const src = `try { require("node:child_process").execFileSync("grep", ["-r", "GEHEIM-ABC", ${JSON.stringify(path.join(d, "src"))}], { encoding: "utf8" }); console.log("PASSE"); } catch (e) { console.log("REFUS:" + e.code + ":" + e.message); }`;
    const r = node(["--import", WACHE, "-e", src], { PAIE_GARDE_JOURNAL: j });
    expect(r.out).toMatch(/REFUS:PAIE/); expect(r.out).not.toMatch(/GEHEIM-ABC/);
    expect(fs.readFileSync(j, "utf8")).not.toMatch(/GEHEIM-ABC/);
    expect(zeilen(j)[0]).toMatchObject({ art: "processus", chemin: path.join(d, "src/a/bLohnC.js") });
  });
  it("K-REVUE-2 R2 : un journal qui viserait un fichier de paie (woche.js, AbwesenheitenView.jsx, vertretungQuelle.js, migration) n'est PAS écrit ; refus maintenu, stderr averti", () => {
    const d = baum(); const ziel = path.join(d, "src/a/bLohnC.js");
    for (const rel of ["src/lib/woche.js", "AbwesenheitenView.jsx", "x/vertretungQuelle.js", "x/maLohnSicht.js", "supabase/migrations/20990101000000_x.sql".replace("_x", "_x_lohn")]) {
      const j = path.join(d, "fictif", rel); fs.mkdirSync(path.dirname(j), { recursive: true });
      const r = node(["--import", WACHE, "-e", `try { require("node:fs").readFileSync(${JSON.stringify(ziel)}); console.log("LU") } catch (e) { console.log("REFUS") } ; process.exitCode = 3`], { PAIE_GARDE_JOURNAL: j });
      expect(r.out, rel).toMatch(/REFUS/); expect(r.out, rel).not.toMatch(/\bLU\b/);
      expect(r.out, rel).toMatch(/journal des refus NON écrit \(chemin de journal refusé/);
      expect(fs.existsSync(j), rel).toBe(false);
    }
  });
  it("ligne « [wache] » : celle du worker dit son refus (une ligne par fil, sans relecture du journal)", () => {
    const d = baum(); const j = path.join(d, "journal.ndjson"); const ziel = path.join(d, "src/a/bLohnC.js");
    const src = `const { Worker } = require("node:worker_threads"); new Worker(${JSON.stringify(`try { require("node:fs").readFileSync(${JSON.stringify(ziel)}) } catch {}`)}, { eval: true }).on("exit", () => { process.exitCode = 3; });`;
    const r = node(["--import", WACHE, "-e", src], { PAIE_GARDE_JOURNAL: j });
    const w = r.out.split("\n").filter((l) => l.startsWith("[wache]"));
    expect(w.filter((l) => /1 REFUS DE PAIE/.test(l))).toHaveLength(1);
    expect(zeilen(j)).toHaveLength(1);
  });
  it("K-REVUE-3 R3 : journal = woche.js / AbwesenheitenView.jsx fictif → à la sortie, AUCUNE lecture de ce chemin (sonde fs posée AVANT la wache)", () => {
    const d = baum(); const ziel = path.join(d, "src/a/bLohnC.js");
    const sonde = path.join(d, "sonde.mjs");
    fs.writeFileSync(sonde, `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module";
      for (const f of ["readFileSync", "readFile", "openSync", "open", "createReadStream"]) { const o = fs[f]; fs[f] = function (p, ...r) { try { fs.writeSync(2, "SONDE-LU:" + String(p && p.href ? p.href : p) + "\\n"); } catch {} return o.call(this, p, ...r); }; }
      { const o = fs.promises.readFile; fs.promises.readFile = function (p, ...r) { try { fs.writeSync(2, "SONDE-LU:" + String(p) + "\\n"); } catch {} return o.call(this, p, ...r); }; }
      syncBuiltinESMExports();`);
    for (const rel of ["fictif/src/lib/woche.js", "fictif/AbwesenheitenView.jsx"]) {
      const j = path.join(d, rel); fs.mkdirSync(path.dirname(j), { recursive: true });
      const src = `try { require("node:fs").readFileSync(${JSON.stringify(ziel)}) } catch {} ; process.exitCode = 3`;
      const r = node(["--import", sonde, "--import", WACHE, "-e", src], { PAIE_GARDE_JOURNAL: j });
      expect(r.out, rel).toMatch(/\[wache\] .*1 REFUS DE PAIE/);   // la sortie a bien eu lieu
      expect(r.out, rel).toMatch(/SONDE-LU:/);                       // la sonde voit les lectures (elle marche)
      expect(r.out.split("\n").filter((l) => l.startsWith("SONDE-LU:") && l.includes(j)), rel).toEqual([]);
      expect(fs.existsSync(j), rel).toBe(false);
    }
  });
  it("contre-épreuve : un journal dont le nom contient « lohn » n'est pas écrit, le refus a lieu quand même et stderr le dit", () => {
    const d = baum(); const j = path.join(d, "journal-lohn.ndjson"); const ziel = path.join(d, "src/a/bLohnC.js");
    const r = node(["--import", WACHE, "-e", `try { require("node:fs").readFileSync(${JSON.stringify(ziel)}); console.log("LU") } catch (e) { console.log("REFUS") } ; process.exitCode = 3`], { PAIE_GARDE_JOURNAL: j });
    expect(r.out).toMatch(/REFUS/); expect(r.out).not.toMatch(/\bLU\b/);
    expect(r.out).toMatch(/journal des refus NON écrit/);
    expect(fs.existsSync(j)).toBe(false);
  });
});
