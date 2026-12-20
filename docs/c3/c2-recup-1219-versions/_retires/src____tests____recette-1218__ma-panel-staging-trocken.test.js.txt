// ============================================================
//  18.12.2026 · BANC À SEC de la recette staging du panel Mitarbeiter (scripts/recette-1218/ma-panel-staging.mjs,
//  clé stammdaten:ma_anlage_1218). Ordre COORD 20:28Z : « banc à sec en PGlite ou avec des mocks ».
//  ① la partie pure (garde de cible, analyse des écritures, verdict, masquage) ;
//  ② les gardes du script : production refusée, staging sans identifiants refusé, sortie dans le dépôt refusée ;
//  ③ le parcours complet À SEC (--trocken) : vite local, harnais ?dev=dispo, Supabase et admin API simulés —
//     fiche créée par le brouillon, nom retouché sans blur puis « Einladen », Geburtstag, rechargement, lien
//     token_hash ouvert deux fois puis « Speichern », fiche et compte retirés ; tout vert, aucun secret dans la sortie.
//  Rien n'est joint hors de 127.0.0.1 ; aucun champ de paie n'est lu.
// ============================================================
import { describe, it, expect } from "vitest";
import { spawnSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { STAGING_BASE, STAGING_SUPABASE, PROD_REF, TEST_NAME, TEST_GEBURTSTAG, zielPruefen, hostErlaubt, testMail, fichenAus,
  schreibAnalyse, urteil, maskieren } from "../../../scripts/recette-1218/ma-panel-pruefung.mjs";

const SKRIPT = "scripts/recette-1218/ma-panel-staging.mjs";
const VARS = ["VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "SUPABASE_SERVICE_KEY_STAGING", "RECETTE_ADMIN_EMAIL", "RECETTE_ADMIN_PASSWORT"];
const ohneGeheim = (env) => { const e = { ...env }; for (const k of VARS) delete e[k]; return e; };

describe("① recette panel MA — la partie pure", () => {
  it("la cible : staging accepté ; production refusée sous toutes ses formes ; à sec seulement en local", () => {
    expect(zielPruefen({ base: STAGING_BASE, supabaseUrl: STAGING_SUPABASE }).ok).toBe(true);
    expect(zielPruefen({ base: "https://josan-cockpit.de", supabaseUrl: STAGING_SUPABASE }).ok).toBe(false);
    expect(zielPruefen({ base: STAGING_BASE, supabaseUrl: `https://${PROD_REF}.supabase.co` }).ok).toBe(false);
    expect(zielPruefen({ base: "https://autre.workers.dev", supabaseUrl: STAGING_SUPABASE }).ok).toBe(false);
    expect(zielPruefen({ base: "http://127.0.0.1:5241", trocken: true }).ok).toBe(true);
    expect(zielPruefen({ base: STAGING_BASE, trocken: true }).ok).toBe(false);
    expect(zielPruefen({ base: "http://127.0.0.1:5241", supabaseUrl: `https://${PROD_REF}.supabase.co`, trocken: true }).ok).toBe(false);
  });
  it("le navigateur : staging et son Supabase seulement ; jamais la production", () => {
    expect(hostErlaubt(STAGING_BASE + "/x", { base: STAGING_BASE })).toBe(true);
    expect(hostErlaubt(STAGING_SUPABASE + "/rest/v1/app_state", { base: STAGING_BASE })).toBe(true);
    expect(hostErlaubt(`https://${PROD_REF}.supabase.co/rest/v1/x`, { base: STAGING_BASE })).toBe(false);
    expect(hostErlaubt("https://josan-cockpit.de/", { base: STAGING_BASE })).toBe(false);
    expect(hostErlaubt("https://ailleurs.example/", { base: STAGING_BASE })).toBe(false);
    expect(hostErlaubt("http://127.0.0.1:9/auth/v1/verify", { base: "http://127.0.0.1:5241", trocken: true })).toBe(true);
  });
  it("le compte de test : un domaine qui ne reçoit rien (staging : aucun courriel ne part)", () => {
    expect(testMail("2026-12-18T20-30-00")).toBe("recette-1218-20261218t203000@josan-test.invalid");
  });
  it("les fiches se trouvent dans un blob, un dok partiel ou un corps texte", () => {
    const f = { id: "x1", name: "A", email: "", funktionen: [] };
    expect(fichenAus({ value: { mitarbeiter: [f] } })).toEqual([f]);
    expect(fichenAus(JSON.stringify([{ key: "app:stammdaten", value: { mitarbeiter: [f] } }]))).toEqual([f]);
    expect(fichenAus({ p_dok: JSON.stringify({ mitarbeiter: [f] }) })).toEqual([f]);
  });
  it("l'analyse voit les trois défauts du constat (comme l'app d'hier) et ne voit rien quand tout va bien", () => {
    const fiche = (name, geburtstag = "") => ({ id: "t1", name, email: "", funktionen: [], geburtstag });
    const gestern = [
      { am: 1, fichen: [fiche("Neuer Mitarbeiter")] },
      { am: 2, fichen: [fiche("Neuer Mitarbeiter", "0001-10-10")] }, { am: 3, fichen: [fiche("Neuer Mitarbeiter", "0019-10-10")] },
      { am: 4, fichen: [fiche("Neuer Mitarbeiter", "0199-10-10")] }, { am: 5, fichen: [fiche("Neuer Mitarbeiter", TEST_GEBURTSTAG)] },
      { am: 9, fichen: [fiche(TEST_NAME, TEST_GEBURTSTAG)] },
    ];
    const a = schreibAnalyse(gestern, { ficheId: "t1", vorherIds: [], einladungAm: 7 });
    expect(a.leereNeue).toEqual(["t1"]);
    expect(a.geburtstagWerte).toHaveLength(4);
    expect(a.nameVorEinladung).toBe(false);
    const heute = [{ am: 1, fichen: [fiche("Test Recette")] }, { am: 2, fichen: [fiche("Test Recette", TEST_GEBURTSTAG)] }, { am: 5, fichen: [fiche(TEST_NAME, TEST_GEBURTSTAG)] }];
    const b = schreibAnalyse(heute, { ficheId: "t1", vorherIds: [], einladungAm: 6 });
    expect(b).toEqual({ geburtstagWerte: [TEST_GEBURTSTAG], leereNeue: [], nameErstAm: 5, nameVorEinladung: true });
  });
  it("le verdict : rouge sans la clé, et sur chaque case manquante", () => {
    const u = urteil({ schluesselAn: false });
    expect(u.gruen).toBe(false);
    expect(u.faelle.find((f) => f.pruefung.startsWith("Schlüssel")).ok).toBe(false);
  });
  it("le masquage : ni jeton, ni clé, ni mot de passe ne sortent", () => {
    const s = maskieren("a eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoic2VydmljZSJ9.abcdefghijk b sb_secret_ABCdef123 ?token_hash=pkce_123&type=invite geheimPW", ["geheimPW"]);
    expect(s).not.toMatch(/eyJhbGci|ABCdef123|pkce_123|geheimPW/);
  });
});

describe("② recette panel MA — les gardes du script", () => {
  it("staging sans variables : code 3, le NOM de chaque variable manquante, jamais une valeur", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "rec-garde-1")], { encoding: "utf8", env: ohneGeheim(process.env), timeout: 60000 });
    expect(r.status).toBe(3);
    expect(r.stderr).toMatch(/manquante : VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING, RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT/);
    const teil = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "rec-garde-2")], { encoding: "utf8", timeout: 60000,
      env: { ...ohneGeheim(process.env), RECETTE_ADMIN_EMAIL: "admin@beispiel.invalid", RECETTE_ADMIN_PASSWORT: "geheimes-Wort-123", SUPABASE_SERVICE_KEY_STAGING: "sb_secret_banc" } });
    expect(teil.status).toBe(3);
    expect(teil.stderr).toMatch(/manquante : VITE_SUPABASE_URL_STAGING$/m);
    expect(teil.stdout + teil.stderr).not.toMatch(/geheimes-Wort-123|sb_secret_banc|admin@beispiel/);
  });
  it("la production en variable : refus, code 2 (garde de cible), sans rien joindre", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "rec-garde-3")], { encoding: "utf8", timeout: 60000,
      env: { ...ohneGeheim(process.env), VITE_SUPABASE_URL_STAGING: `https://${PROD_REF}.supabase.co`, VITE_SUPABASE_KEY_STAGING: "x", RECETTE_ADMIN_EMAIL: "a@b.invalid", RECETTE_ADMIN_PASSWORT: "y" } });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/PRODUCTION visée/);
  });
  it("l'en-tête porte la commande exacte", () => {
    expect(fs.readFileSync(SKRIPT, "utf8")).toContain("node scripts/recette-1218/ma-panel-staging.mjs --sortie /tmp/recette-1218-ma-panel/staging");
  });
  it("une sortie dans le dépôt : refus, code 2", () => {
    const r = spawnSync("node", [SKRIPT, "--trocken", "--sortie", "docs/rec-interdit"], { encoding: "utf8", env: ohneGeheim(process.env), timeout: 60000 });
    expect(r.status).toBe(2);
    expect(fs.existsSync("docs/rec-interdit")).toBe(false);
  });
  it("la source : la cible staging est une constante, la production n'est jamais une cible ; aucun module de paie", () => {
    const src = fs.readFileSync(SKRIPT, "utf8") + fs.readFileSync("scripts/recette-1218/ma-panel-pruefung.mjs", "utf8");
    expect(src).not.toMatch(/lohn|lohnsaetze|steuerklasse|datevPersonalnr/i);
    expect(src).not.toMatch(/console\.log\([^)]*(ENV\.(pw|key)|PASSWORT_NEU)/);
  });
});

describe("③ recette panel MA — le parcours complet à sec (--trocken)", () => {
  it("tout vert : brouillon, nom sans blur avant l'invitation, Geburtstag une fois, rechargement, lien, nettoyage", async () => {
    const sortie = fs.mkdtempSync(path.join(os.tmpdir(), "rec-ma-panel-"));
    const port = 5300 + Math.floor(Math.random() * 400);
    const p = spawn("node", [SKRIPT, "--trocken", "--sortie", sortie, "--port", String(port)], { env: ohneGeheim(process.env), stdio: ["ignore", "pipe", "pipe"] });
    let out = ""; p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; });
    const code = await new Promise((r) => p.on("close", r));
    const e = JSON.parse(fs.readFileSync(path.join(sortie, "ergebnis.json"), "utf8"));
    const rot = e.urteil.faelle.filter((f) => !f.ok);
    expect(rot, out.slice(-1500)).toEqual([]);
    expect(code).toBe(0);
    expect(e.modus).toBe("trocken");
    expect(e.befund.analyse.geburtstagWerte).toEqual([TEST_GEBURTSTAG]);
    expect(e.befund.analyse.nameVorEinladung).toBe(true);
    expect(e.befund.nachLadenName).toBe(TEST_NAME);
    expect(e.urteil.faelle.length).toBeGreaterThanOrEqual(12);
    expect(fs.readFileSync(path.join(sortie, "ergebnis.json"), "utf8") + out).not.toMatch(/eyJ[A-Za-z0-9_-]{8,}\.|sb_secret_[A-Za-z0-9]/);
  }, 300000);
});
