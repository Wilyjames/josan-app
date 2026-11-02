// ============================================================
//  V10 · PIECE B3 — LE GREFFIER V2, SOUS BANC (concept 6.2 et 11).
//
//  Deux etages. UNIT : la discipline des registres — ids monotones
//  attribues par le registre seul, doublon de fait ouvert refuse,
//  cloture exigeant un fait ouvert, banc d'unicite qui attrape la
//  collision (la lecon apprise deux fois par la campagne). Le banc
//  ecrit dans un BAC A SABLE : les registres reels ne recoivent
//  jamais une entree d'essai.
//  KETTE : l'instruction lit le Wortlaut VERBATIM a la source (jamais
//  une seconde autorite) ; le dossier instruit contient le dossier
//  inchange ; la propagation d'une decision retrouve le code livre
//  qui la porte reellement.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import process from "node:process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const bac = mkdtempSync(join(tmpdir(), "josan-v10-register-"));
process.env.JOSAN_V10_REGISTER_DIR = bac;

const { schreibeEintrag, offeneEintraege, pruefeRegisterIntegritaet, REGISTER, liesRegister } =
  await import("../../scripts/v10/greffier/register.mjs");
const { clauseVerbatim, instruisDossier, propageEntscheidung } =
  await import("../../scripts/v10/greffier/instruktion.mjs");

afterAll(() => { try { rmSync(bac, { recursive: true, force: true }); } catch { } });

beforeEach(() => {
  for (const { datei } of Object.values(REGISTER))
    try { rmSync(join(bac, datei), { force: true }); } catch { }
});

describe("v10 · Greffier UNIT — la discipline des registres", () => {
  it("① l'id est attribue par le registre, monotone — jamais par l'appelant", () => {
    const a = schreibeEintrag("deriven", { was: "sept cones, le livre en promet dix" });
    const b = schreibeEintrag("deriven", { was: "un paiement que la banque ignore" });
    expect(a.id).toBe("D-0001");
    expect(b.id).toBe("D-0002");
    expect(() => schreibeEintrag("deriven", { id: "D-0099", was: "x" }))
      .toThrow(/attribue par le registre/);
  });

  it("② un fait OUVERT ne se re-declare pas — la cloture le cite, puis il peut renaitre", () => {
    schreibeEintrag("deriven", { schluessel: "kegel|T12", was: "7 vus, 10 promis" });
    expect(() => schreibeEintrag("deriven", { schluessel: "kegel|T12", was: "encore" }))
      .toThrow(/Deja au registre, ouvert/);
    schreibeEintrag("deriven", { schluessel: "kegel|T12", art: "clot", was: "scan du 28.08 : 10 vus" });
    const encore = schreibeEintrag("deriven", { schluessel: "kegel|T12", was: "nouvelle derive" });
    expect(encore.id).toBe("D-0003");
  });

  it("③ clore un fait qui n'est pas ouvert est refuse — jamais une cloture dans le vide", () => {
    expect(() => schreibeEintrag("urteile", { schluessel: "jamais-vu", art: "clot" }))
      .toThrow(/Rien a clore/);
  });

  it("④ offeneEintraege ne rend que les faits vivants", () => {
    schreibeEintrag("voraussicht", { schluessel: "verfall-30-03", was: "8 jours de reste chez 3 hommes" });
    schreibeEintrag("voraussicht", { schluessel: "tuev-n334", was: "TÜV dans 12 jours" });
    schreibeEintrag("voraussicht", { schluessel: "verfall-30-03", art: "clot", was: "pris avant le 30.03" });
    const offen = offeneEintraege("voraussicht");
    expect(offen.map((e) => e.schluessel)).toEqual(["tuev-n334"]);
  });

  it("⑤ le banc d'unicite attrape la collision et la ligne illisible — a froid", () => {
    writeFileSync(join(bac, "URTEILE.jsonl"),
      '{"id":"U-0001","was":"a"}\n{"id":"U-0001","was":"b"}\npas du json\n', "utf8");
    const fautes = pruefeRegisterIntegritaet("urteile");
    expect(fautes.some((f) => f.includes("collision"))).toBe(true);
    expect(fautes.some((f) => f.includes("illisible"))).toBe(true);
  });

  it("⑥ un registre inconnu est refuse par son nom", () => {
    expect(() => schreibeEintrag("inconnu", { was: "x" })).toThrow(/Registre inconnu/);
  });

  it("⑥bis six ecrivains CONCURRENTS, zero collision d'id — le verrou du 02.09", async () => {
    // Cinq collisions reelles au registre des constats (K-1169, K-1257,
    // K-1266, K-1278, K-1299) : deux processus relisaient le meme fichier a
    // 8 ms d'ecart et numerotaient pareil. Le banc a froid (⑤) ne voyait
    // qu'un fichier deja faux ; celui-ci fait ecrire six processus a la fois.
    const { spawn } = await import("node:child_process");
    const { pathToFileURL } = await import("node:url");
    const lib = pathToFileURL(join(RACINE, "scripts", "v10", "greffier", "register.mjs")).href;
    const code = `const { schreibeEintrag } = await import(${JSON.stringify(lib)});
      for (let i = 0; i < 5; i++) schreibeEintrag("konstate", { art: "bericht", was: "banc concurrent " + process.pid + " " + i });`;
    const avant = liesRegister("konstate").length;
    const fins = Array.from({ length: 6 }, () => new Promise((res) => {
      const p = spawn(process.execPath, ["--input-type=module", "-e", code],
        { env: { ...process.env, JOSAN_V10_REGISTER_DIR: bac }, stdio: ["ignore", "ignore", "pipe"] });
      let err = ""; p.stderr.on("data", (d) => { err += d; });
      p.on("exit", (c) => res({ code: c, err }));
    }));
    const r = await Promise.all(fins);
    expect(r.map((x) => x.code), r.map((x) => x.err).join("\n")).toEqual([0, 0, 0, 0, 0, 0]);
    expect(liesRegister("konstate").length - avant, "trente entrees, aucune perdue").toBe(30);
    expect(pruefeRegisterIntegritaet("konstate"), "aucune collision, aucun saut en arriere").toEqual([]);
  }, 60000);
});

describe("v10 · Greffier KETTE — l'instruction lit la source, jamais une copie", () => {
  it("⑦ clauseVerbatim rend le texte EXACT du Wortlaut — compare a la lecture directe", () => {
    const c = clauseVerbatim(172);
    expect(c).toBeTruthy();
    const source = readFileSync(join(RACINE, "docs", "ANFORDERUNGEN-WORTLAUT.md"), "utf8");
    expect(source).toContain(c.slice(0, 400));
    expect(c).toContain("LA CLOCHE DE LA DISPOSITION SUIT L'UNION");
    expect(clauseVerbatim(99999)).toBeNull();
  });

  it("⑧ le dossier instruit contient le dossier inchange et ses clauses verbatim", () => {
    const r = instruisDossier("R01");
    expect(r.clauses).toBeGreaterThan(0);
    const instruit = readFileSync(join(RACINE, r.fichier), "utf8");
    const dossier = readFileSync(join(RACINE, "docs", "AUTOPILOT", "V10", "DOSSIERS", "R01.md"), "utf8");
    expect(instruit).toContain(dossier.trimEnd().slice(0, 600));
    expect(instruit).toContain("## Les clauses du Wortlaut, verbatim");
  });

  it("⑨ la propagation d'une decision retrouve le code livre qui la porte", () => {
    const r = propageEntscheidung(170);
    expect(r.bancs_et_code.some((f) => f.includes("fahrgemeinschaft"))).toBe(true);
    expect(r.clause).toContain("(170)");
  });
});
