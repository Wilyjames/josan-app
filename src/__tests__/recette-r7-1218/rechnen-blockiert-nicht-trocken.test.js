// ============================================================
//  18.12.2026 · BANC À SEC de la recette R7 PERF (scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs).
//  Il juge l'INSTRUMENT, pas l'app : ① les nombres et le verdict (seuils, quantiles, contre-épreuves vert/rouge) ;
//  ② les gardes (variable manquante → code 3 et son nom, production → code 2, sortie dans le dépôt → code 2) ;
//  ③ un passage --trocken réel (taille « klein », processeur non ralenti) : la scène s'ouvre, l'écran Krise V2 calcule,
//     chaque nombre est MESURÉ (aucun « null » maquillé en 0), le verdict suit les seuils.
//  Le verdict de l'app lui-même (vert ou rouge) est un CONSTAT rendu à la coordination, pas une condition du banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { spawnSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { SEUILS, quantil, auswerten, urteil, tabelle, SONDE } from "../../../scripts/recette-r7-1218/rechnen-pruefung.mjs";
import { PROD_REF } from "../../../scripts/recette-r7-1218/ziel.mjs";

const SKRIPT = "scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs";
const VARS = ["VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "SUPABASE_SERVICE_KEY_STAGING", "RECETTE_ADMIN_EMAIL", "RECETTE_ADMIN_PASSWORT"];
const ohne = (env) => { const e = { ...env }; for (const k of VARS) delete e[k]; return e; };

describe("① R7 perf — les nombres et le verdict", () => {
  it("quantiles et mesure : un calcul qui rend la main est vert, un calcul qui bloque est rouge", () => {
    expect(quantil([5, 1, 3, 2, 4], 0.95)).toBe(5);
    expect(quantil([], 0.95)).toBe(null);
    const gut = auswerten({ groesse: "x", start: 0, ersteAntwort: 300, erstesErgebnis: 600, ende: 900, fertig: true, aufgaben: [{ start: 100, dauer: 80 }], echo: [5, 8, 9, 12, 20, 30] });
    expect(urteil(gut).every((f) => f.ok)).toBe(true);
    const blockiert = auswerten({ groesse: "x", start: 0, ersteAntwort: 2500, erstesErgebnis: 2500, ende: 4000, fertig: true, aufgaben: [{ start: 10, dauer: 2400 }], echo: [5, 2300, 9, 12, 20, 30] });
    const u = urteil(blockiert);
    expect(u.find((f) => f.pruefung.includes("längste Aufgabe")).ok).toBe(false);
    expect(u.find((f) => f.pruefung.includes("erste Antwort")).ok).toBe(false);
    expect(u.find((f) => f.pruefung.includes("erstes Ergebnis (Lage)")).ok).toBe(false);   // PERF-LAUF : la bande d'attente seule ne suffit pas
    const nurBand = urteil(auswerten({ groesse: "x", start: 0, ersteAntwort: 10, erstesErgebnis: 2600, ende: 4000, fertig: true, aufgaben: [], echo: [5, 6, 7, 8, 9] }));
    expect(nurBand.find((f) => f.pruefung.includes("erste Antwort")).ok).toBe(true);
    expect(nurBand.find((f) => f.pruefung.includes("erstes Ergebnis (Lage)")).ok).toBe(false);
    expect(u.find((f) => f.pruefung.includes("Echo")).ok).toBe(false);
  });
  it("ce qui n'est pas mesuré est dit « nicht gemessen », jamais compté comme 0 ni comme vert", () => {
    const leer = auswerten({ groesse: "x", start: 0 });
    const u = urteil(leer, { beobachtbar: false });
    expect(u.every((f) => !f.ok)).toBe(true);
    expect(u.filter((f) => /nicht gemessen|nicht fertig/.test(f.detail)).length).toBeGreaterThanOrEqual(3);
  });
  it("les seuils sont ceux annoncés, et le tableau les porte", () => {
    expect(SEUILS).toEqual({ laengsteAufgabeMs: 200, echoP95Ms: 100, ersteAntwortMs: 2000 });
    expect(tabelle(urteil(auswerten({ groesse: "klein", start: 0 })))).toMatch(/längste Aufgabe ≤ 200 ms/);
    expect(SONDE).toMatch(/longtask/);
    expect(SONDE).toMatch(/requestAnimationFrame/);
  });
});

describe("② R7 perf — les gardes", () => {
  it("staging sans variables : code 3 et les NOMS", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "r7-garde-1")], { encoding: "utf8", env: ohne(process.env), timeout: 60000 });
    expect(r.status).toBe(3);
    expect(r.stderr).toMatch(/manquante : VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING, RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT/);
  });
  it("la production : code 2, sans rien joindre ; aucune valeur imprimée", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "r7-garde-2")], { encoding: "utf8", timeout: 60000,
      env: { ...ohne(process.env), VITE_SUPABASE_URL_STAGING: `https://${PROD_REF}.supabase.co`, VITE_SUPABASE_KEY_STAGING: "sb_secret_banc", RECETTE_ADMIN_EMAIL: "a@b.invalid", RECETTE_ADMIN_PASSWORT: "geheimes-Wort-123" } });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/PRODUCTION visée/);
    expect(r.stdout + r.stderr).not.toMatch(/geheimes-Wort-123|sb_secret_banc/);
  });
  it("une sortie dans le dépôt : code 2", () => {
    const r = spawnSync("node", [SKRIPT, "--trocken", "--sortie", "docs/r7-interdit"], { encoding: "utf8", env: ohne(process.env), timeout: 60000 });
    expect(r.status).toBe(2);
    expect(fs.existsSync("docs/r7-interdit")).toBe(false);
  });
  it("l'en-tête porte les commandes exactes ; le mode staging ne fait que lire", () => {
    const src = fs.readFileSync(SKRIPT, "utf8");
    expect(src).toContain("node scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs --sortie /tmp/recette-r7-1218/rechnen-staging");
    expect(src).toContain("node scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs --trocken --sortie /tmp/recette-r7-1218/rechnen-trocken");
    expect(src).not.toMatch(/method:\s*"(POST|PATCH|DELETE)"/);
  });
});

describe("③ R7 perf — un passage à sec réel", () => {
  it("la scène calcule, chaque nombre est mesuré, le verdict suit les seuils", async () => {
    const sortie = fs.mkdtempSync(path.join(os.tmpdir(), "r7-rechnen-"));
    const port = 5300 + Math.floor(Math.random() * 400);
    const p = spawn("node", [SKRIPT, "--trocken", "--groessen", "klein", "--cpu", "1", "--port", String(port), "--sortie", sortie], { env: ohne(process.env), stdio: ["ignore", "pipe", "pipe"] });
    let out = ""; p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; });
    const code = await new Promise((r) => p.on("close", r));
    const e = JSON.parse(fs.readFileSync(path.join(sortie, "ergebnis.json"), "utf8"));
    expect([0, 1], out.slice(-800)).toContain(code);
    expect(e.modus).toBe("trocken");
    const z = e.zahlen[0];
    expect(z.groesse).toBe("klein");
    expect(z.fertig, out.slice(-800)).toBe(true);
    expect(z.ersteAntwortMs).toBeGreaterThan(0);
    expect(z.gesamtMs).toBeGreaterThanOrEqual(z.ersteAntwortMs);
    expect(z.echoAnzahl).toBeGreaterThanOrEqual(1);
    expect(z.masse && z.masse.kaesten).toBe(12);
    // le verdict suit les seuils, case par case
    const f = (s) => e.faelle.find((x) => x.pruefung.includes(s));
    expect(f("längste Aufgabe").ok).toBe(z.laengsteAufgabeMs <= SEUILS.laengsteAufgabeMs);
    expect(f("erste Antwort").ok).toBe(z.ersteAntwortMs <= SEUILS.ersteAntwortMs);
    expect(e.gruen).toBe(code === 0);
    expect(e.faelle.some((x) => x.pruefung === "kein anderes Hôte")).toBe(false);
  }, 300000);
});
