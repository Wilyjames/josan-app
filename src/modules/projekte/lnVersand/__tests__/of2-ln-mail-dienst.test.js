// OF-2 (M12, 04.12) — 20261204001200 : le tic prouve par un aléa né dans la base, vérifié PAR la base (demande M3 :
// la clé service_role n'apparaît jamais nulle part). Monde = toutes les migrations + droits de production. Valeurs inventées.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, sql, p) {
  await db.exec("begin"); await db.exec(`set local role ${rolle}`);
  try { return (await db.query(sql, p)).rows; } catch (e) { return e.code; } finally { await db.exec("rollback"); }
}
let ALEA = "";   // lu ici par le banc SEUL, pour comparer ; en vrai, personne ne le lit
const ok = (p) => q("select public.ln_mail_dienst_ok($1) r", [p]).then((r) => r[0].r);

beforeAll(async () => {
  db = await basisAufbauen();
  // la prod garde les droits de la migration (le décor du banc ouvre tout) : on rejoue SES lignes revoke/grant
  const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261204001200_ln_mail_dienst.sql"), "utf8");
  for (const l of mig.split("\n").filter((x) => /^(revoke|grant) /.test(x))) await db.exec(l);
}, 240_000);
afterAll(async () => { await db?.close(); });

describe("ln_mail_dienst_ok", () => {
  it("sans secret au Vault : faux", async () => { expect(await ok("f".repeat(64))).toBe(false); });
  it("le geste de la fiche (aléa né dans la base) : vrai pour lui seul ; faux pour un autre, un préfixe, trop court, null", async () => {
    await q("select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'ln_mail_schluessel')");
    ALEA = (await q("select decrypted_secret s from vault.decrypted_secrets where name = 'ln_mail_schluessel'"))[0].s;
    expect(ALEA).toMatch(/^[0-9a-f]{64}$/);
    expect(await ok(ALEA)).toBe(true);
    expect(await ok(ALEA.slice(0, -1) + (ALEA.endsWith("0") ? "1" : "0"))).toBe(false);
    expect(await ok(ALEA.slice(0, 40))).toBe(false);
    expect(await ok("kurz")).toBe(false);
    expect(await ok(null)).toBe(false);
  });
  it("EXECUTE : service_role seul ; anon et authenticated refusés (42501)", async () => {
    expect(await als("anon", "select public.ln_mail_dienst_ok($1)", [ALEA])).toBe("42501");
    expect(await als("authenticated", "select public.ln_mail_dienst_ok($1)", [ALEA])).toBe("42501");
    expect((await als("service_role", "select public.ln_mail_dienst_ok($1) r", [ALEA]))[0].r).toBe(true);
  });
});

describe("edge ln-mail : la porte du tic", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/ln-mail/index.ts"), "utf8");
  it("clé service_role toujours acceptée ; aléa vérifié par la base, pour « faellig » seulement, jamais un JWT (points)", () => {
    expect(src).toContain('let dienst = gleich(kopf, `Bearer ${key}`);');
    expect(src).toContain('if (!dienst && aktion === "faellig" && /^Bearer [A-Za-z0-9_-]{32,200}$/.test(kopf)) {');
    expect(src).toContain('const ok = await sb.rpc("ln_mail_dienst_ok", { p_schluessel: kopf.slice(7) });');
    expect(src).not.toMatch(/console\.\w+\([^)]*kopf/);
  });
});
