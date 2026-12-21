// ============================================================
//  EINSTELLUNG 1218 — la sonde lecture-seule.sql jouée en PGlite (base entière, toutes les migrations), puis l'inventaire
//  relu avec cet état. Prouve : ① la sonde passe dans une transaction READ ONLY (aucune écriture possible) ; ② elle ne rend
//  aucune valeur de clé secrète ni aucun nom ; ③ le SQL d'allumage d'une entrée allume exactement sa clé et ne touche
//  aucune autre (contre-épreuve : la clé voisine reste absente) ; il est idempotent ; le retour la retire.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { weltAufbauen } from "../../../../__tests__/m2-s-droits/_welt.js";

const SONDE = readFileSync(path.join(process.cwd(), "scripts/einstellung-1218/lecture-seule.sql"), "utf8");
let db;
const lesen = async () => { await db.exec("begin transaction read only"); try { return (await db.query(SONDE)).rows[0].ist; } finally { await db.exec("rollback"); } };

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec(`insert into public.app_config (key, value) values ('lexoffice_api_key', '"GEHEIM-123456"'::jsonb), ('deadline_bestaetigung_h', '0'::jsonb)
                 on conflict (key) do update set value = excluded.value`);
  await db.exec(`update public.app_config set value = value || '{"hotfix:texte_1214":"an","zz:lang":"${"x".repeat(60)}"}'::jsonb where key = 'read_from'`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("EINSTELLUNG 1218 · sonde en lecture seule", () => {
  it("passe dans une transaction READ ONLY et rend les six parties", async () => {
    const ist = await lesen();
    for (const k of ["read_from", "app_config", "profile_aktiv", "signale_plan", "cron", "c15", "mindest"]) expect(ist).toHaveProperty(k);
    expect(ist.read_from["hotfix:texte_1214"]).toBe("an");
    expect(Array.isArray(ist.signale_plan)).toBe(true);
  }, 120000);
  it("aucun secret, aucune valeur longue, aucun nom", async () => {
    const ist = await lesen();
    const t = JSON.stringify(ist);
    expect(t).not.toContain("GEHEIM");
    const z = ist.app_config.find((x) => x.key === "lexoffice_api_key");
    expect(z.wert).toBeNull(); expect(z.typ).toBe("string");
    expect(ist.read_from["zz:lang"]).toBe("<long>");
    expect(t).not.toMatch(/"(vorname|nachname|email|telefon)"/);
    for (const n of Object.values(ist.profile_aktiv)) expect(typeof n).toBe("number");   // comptes : comptés, jamais nommés
    expect(ist.app_config.find((x) => x.key === "zuschlaege").wert).toBeNull();          // paie : ni lue ni proposée
    expect(ist.app_config.find((x) => x.key === "pausenregeln").wert).toBeNull();
  }, 120000);
  it("contre-épreuve : une écriture dans la même transaction READ ONLY est refusée", async () => {
    await db.exec("begin transaction read only");
    await expect(db.exec("update public.app_config set value = value where key = 'read_from'")).rejects.toThrow(/read-only|read only/i);
    await db.exec("rollback");
  }, 120000);
});

describe("EINSTELLUNG 1218 · inventaire relu avec l'état lu, SQL d'allumage", () => {
  let inv, dir;
  beforeAll(async () => {
    const ist = await lesen();
    const d = mkdtempSync(path.join(os.tmpdir(), "einst-"));
    writeFileSync(path.join(d, "ist.json"), JSON.stringify({ ist }));
    // le script n'écrit que dans le dépôt : on le lance dans une copie de lecture, sortie lue puis jetée
    execFileSync("node", ["scripts/einstellung-1218/inventaire.mjs", "--ist-prod", path.join(d, "ist.json"), "--ist-staging", path.join(d, "ist.json"), "--aus", d], { encoding: "utf8" });
    inv = JSON.parse(readFileSync(path.join(d, "einstellung-1218.json"), "utf8")); dir = d;
  }, 300000);
  it("une clé lue AN est AN, une clé absente est absente ; un paramètre à 0 est signalé VIDE/0", () => {
    expect(inv.schalter.find((s) => s.cle === "hotfix:texte_1214").prod).toBe("AN");
    expect(inv.schalter.find((s) => s.cle === "hotfix:texte_1214").a_allumer).toBe(false);
    expect(inv.schalter.find((s) => s.cle === "hotfix:glossar_1216").prod).toBe("absente (AUS)");
    expect(inv.parameter.find((p) => p.key === "deadline_bestaetigung_h").prod).toMatch(/VIDE\/0/);
  });
  it("aucune entrée PAIE ou PROJEKTE n'est à toucher ; chaque entrée read_from porte son SQL", () => {
    for (const s of inv.schalter) { expect(s.sql_ein).toMatch(/^update public\.app_config set value = value \|\| jsonb_build_object\(/); if (["PAIE", "PROJEKTE"].includes(s.klasse)) expect(s.toucher).toBe(false); }
    expect(inv.schalter.find((s) => s.cle.startsWith("lohn:")).klasse).toBe("PAIE");
    expect(inv.schalter.find((s) => s.cle.startsWith("projekte:")).klasse).toBe("PROJEKTE");
  });
  it("une bascule du navigateur (localStorage) est LOCAL, jamais un SQL de lot", () => {
    expect(inv.schalter.find((s) => s.cle === "ma.heute").klasse).toBe("LOCAL");
    expect(inv.schalter.find((s) => s.cle === "ma.heute").toucher).toBe(false);
  });
  it("les lots SQL ne contiennent ni PAIE, ni PROJEKTE, ni DANGEREUX, ni LOCAL, ni un « aus » posé, ni une clé déjà AN ; le lot à précondition finit en rollback", () => {
    const verboten = new Set(inv.schalter.filter((s) => ["PAIE", "PROJEKTE", "DANGEREUX", "LOCAL"].includes(s.klasse) || s.aus_explicite).map((s) => s.cle));
    for (const n of ["1-hotfix-fix.sql", "2-concept-v2.sql", "3-precondition.sql", "4-apres-pose-l.sql", "5-planspiel.sql"]) {
      const t = readFileSync(path.join(dir, "einstellung-1218", n), "utf8");
      for (const m of t.matchAll(/jsonb_build_object\('([^']+)'/g)) expect(verboten.has(m[1]), `${n} : ${m[1]}`).toBe(false);
      expect(t).not.toContain("'hotfix:texte_1214'");   // déjà AN : aucun lot ne la réécrit
    }
    expect(readFileSync(path.join(dir, "einstellung-1218", "3-precondition.sql"), "utf8").trim().split("\n").pop()).toMatch(/^rollback;/);
  });
  it("le SQL d'allumage allume sa clé seule, est idempotent ; le retour la retire", async () => {
    const s = inv.schalter.find((x) => x.cle === "hotfix:glossar_1216");
    const vorher = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
    await db.exec(s.sql_ein); await db.exec(s.sql_ein);
    const nach = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
    expect(nach["hotfix:glossar_1216"]).toBe(s.valeur_ein);
    expect({ ...nach, "hotfix:glossar_1216": undefined }).toEqual({ ...vorher, "hotfix:glossar_1216": undefined });
    expect(nach["hotfix:guten_tag_1215"]).toBeUndefined();   // contre-épreuve : la voisine n'est pas allumée
    await db.exec(s.sql_retour);
    expect((await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value).toEqual(vorher);
  }, 120000);
});

describe("EINSTELLUNG 1218 · lecture des valeurs (sans base)", () => {
  it("Notschalter absent = AN ; « ein » acceptée par le code = AN ; « aus » posé = décision, hors lots", () => {
    const d = mkdtempSync(path.join(os.tmpdir(), "einst-"));
    const ist = { gelesen_am: "T", read_from: { "ln:ordre_entscheid_ln": "ein", "planung:arbzg_streng": "aus" }, app_config: [] };
    writeFileSync(path.join(d, "ist.json"), JSON.stringify(ist));
    execFileSync("node", ["scripts/einstellung-1218/inventaire.mjs", "--ist-prod", path.join(d, "ist.json"), "--ist-staging", path.join(d, "ist.json"), "--aus", d], { encoding: "utf8" });
    const inv = JSON.parse(readFileSync(path.join(d, "einstellung-1218.json"), "utf8"));
    const z = (k) => inv.schalter.find((s) => s.cle === k);
    expect(z("bestaetigung:erinnerung_ep_server").prod).toBe("AN");           // coalesce(…, 'an') = 'aus' : absente = AN
    expect(z("bestaetigung:erinnerung_ep_server").a_allumer).toBe(false);
    expect(z("ln:ordre_entscheid_ln").prod).toMatch(/^AN/);                    // le client accepte « an » OU « ein »
    expect(z("planung:arbzg_streng").aus_explicite).toBe(true);
    const lots = ["1-hotfix-fix.sql", "2-concept-v2.sql", "5-planspiel.sql"].map((n) => readFileSync(path.join(d, "einstellung-1218", n), "utf8")).join("\n");
    expect(lots).not.toContain("'planung:arbzg_streng'");                       // contre-épreuve : un « aus » posé n'entre dans aucun lot
    expect(lots).not.toContain("'bestaetigung:erinnerung_ep_server'");
    expect(lots).toContain("'hotfix:signal_trous_1217'");                       // absente et sans réserve : dans le lot
  }, 120000);
});
