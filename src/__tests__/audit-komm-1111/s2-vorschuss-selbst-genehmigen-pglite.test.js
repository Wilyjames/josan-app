// AUDIT-1111 komm S2 (MAJEURE) — app_state_vorschuss_garde
// (supabase/migrations/20261107152800_*.sql:44) laissait passer DÈS QUE
// authorize('antraege.vorschuss_entscheiden') est vrai, sans comparer le compte
// (profiles.mitarbeiter_id) au bénéficiaire (antrag.mitarbeiterId).
// Cas : un compte Lohn lié à SA fiche Mitarbeiter accorde son propre Vorschuss.
// CORRECTION : 20261111429100, interrupteur read_from["antraege.vorschuss_nicht_selbst"]
// (docs/schalter/antraege.vorschuss_nicht_selbst.md).
//   ① AUS (défaut) = la prod d'aujourd'hui, case pour case : le rouge de l'audit
//     (Lohn accorde le sien) est CONSTATÉ accepté.
//   ② EIN : le sien est jugé comme par un compte sans le droit ; ceux des autres
//     restent libres (témoins) ; un autre décideur accorde.
//   ③ rejouable (marque) ; retour AUS = comportement d'avant.
// Droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json, _basis.js).
// DONNÉES INVENTÉES. Avant la migration (prod 32i @c15b37dde7), ② était ROUGE : S2_ROT=1 le rejoue.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const K = "state:sonstige_antraege";
const MIG = "20261111429100_s2_vorschuss_nicht_selbst.sql";
const SELBST_MSG = "Ein eigener Vorschuss wird von einer anderen Person entschieden";
const EIN = `insert into public.app_config (key, value) values ('read_from', '{"antraege.vorschuss_nicht_selbst": "ein"}'::jsonb)
             on conflict (key) do update set value = public.app_config.value || '{"antraege.vorschuss_nicht_selbst": "ein"}'::jsonb`;
const AUS = "update public.app_config set value = value - 'antraege.vorschuss_nicht_selbst' where key = 'read_from'";

const vor = (id, ma, status = "beantragt", extra = {}) => ({ id, mitarbeiterId: ma, name: "Erfunden " + ma, typ: "vorschuss", status, betrag: 300, createdAt: "2026-11-10T08:00:00Z", ...extra });
let db;

async function lesen() {
  const r = (await db.query("select value, version from public.app_state where key = $1", [K])).rows[0];
  return { value: JSON.parse(r.value), version: Number(r.version) };
}
async function setzen(antraege) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [K, JSON.stringify({ antraege, checkins: [] })]);
}
/** L'écriture REST du client (CAS) sous le compte `wer`, avec la liste transformée par `fn`. */
async function schreiben(wer, fn) {
  const alt = await lesen();
  const neu = { ...alt.value, antraege: fn(alt.value.antraege) };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    await db.query("update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4",
      [K, JSON.stringify(neu), alt.version + 1, alt.version]);
    return "ok";
  } catch (e) { return `${e.code} ${e.message}`; } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const setze = (id, patch) => (l) => l.map((a) => (a.id === id ? { ...a, ...patch } : a));
const status = async (id) => (await lesen()).value.antraege.find((a) => a.id === id)?.status;

beforeAll(async () => {
  db = await basisAufbauen(process.env.S2_ROT === "1" ? { ohne: [MIG] } : {});   // S2_ROT=1 : monde sans la migration (② rouge)
  // Le compte Lohn est lié à SA fiche (carl-c) ; Admin (master) aussi (dora-d). GF (chefin) : sans fiche.
  await db.query("update public.profiles set mitarbeiter_id = 'carl-c', name = 'Carl Conrad' where id = $1", [KONTEN.lohn.sub]);
  await db.query("update public.profiles set mitarbeiter_id = 'dora-d' where id = $1", [KONTEN.master.sub]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS (défaut) — la prod d'aujourd'hui, mot pour mot", () => {
  it("AUS : Lohn accorde le Vorschuss d'anna-a (témoin) — accepté", async () => {
    await db.exec(AUS);
    await setzen([vor("v-anna", "anna-a")]);
    const r = await schreiben("lohn", setze("v-anna", { status: "genehmigt", genehmigtVon: "Lohn" }));
    expect(r).toBe("ok");
    expect(await status("v-anna")).toBe("genehmigt");
  }, 120000);
  it("AUS : Lohn (fiche carl-c) accorde SON Vorschuss — ACCEPTÉ (constat de l'audit S2, non corrigé sans l'interrupteur)", async () => {
    await db.exec(AUS);
    await setzen([vor("v-carl", "carl-c")]);
    const r = await schreiben("lohn", setze("v-carl", { status: "genehmigt", genehmigtVon: "Lohn" }));
    expect(r).toBe("ok");
    expect(await status("v-carl")).toBe("genehmigt");
  }, 120000);
});

describe("② EIN — personne ne décide son propre Vorschuss", () => {
  beforeAll(async () => { await db.exec(EIN); });

  it("témoin : Lohn accorde / refuse les Vorschüsse des autres", async () => {
    await setzen([vor("v-anna", "anna-a"), vor("v-bert", "bert-b")]);
    expect(await schreiben("lohn", setze("v-anna", { status: "genehmigt" }))).toBe("ok");
    expect(await schreiben("lohn", setze("v-bert", { status: "abgelehnt" }))).toBe("ok");
    expect(await status("v-anna")).toBe("genehmigt");
    expect(await status("v-bert")).toBe("abgelehnt");
  }, 120000);

  it("Lohn (fiche carl-c) accorde SON Vorschuss → 42501, reste « beantragt »", async () => {
    await setzen([vor("v-carl", "carl-c"), vor("v-anna", "anna-a")]);
    const r = await schreiben("lohn", setze("v-carl", { status: "genehmigt", genehmigtVon: "Lohn" }));
    expect(r).toBe(`42501 ${SELBST_MSG}`);
    expect(await status("v-carl")).toBe("beantragt");
  }, 120000);

  it("le sien : refuser, id préfixé « ma: », dépôt direct en « genehmigt », sans mitarbeiterId mais à son nom → 42501", async () => {
    await setzen([vor("v-carl", "carl-c"), vor("v-carl-ma", "ma:carl-c")]);
    expect(await schreiben("lohn", setze("v-carl", { status: "abgelehnt" }))).toMatch(/^42501/);
    expect(await schreiben("lohn", setze("v-carl-ma", { status: "genehmigt" }))).toMatch(/^42501/);
    expect(await schreiben("lohn", (l) => [...l, vor("v-carl-neu", "carl-c", "genehmigt")])).toMatch(/^42501/);
    expect(await schreiben("lohn", (l) => [...l, vor("v-carl-name", null, "genehmigt", { name: "Carl  Conrad" })])).toMatch(/^42501/);
    expect((await lesen()).value.antraege.map((a) => a.status)).toEqual(["beantragt", "beantragt"]);
  }, 120000);

  it("le sien, déjà accordé (par un autre) : montant, entfallen, corbeille, retrait de la liste, autre bénéficiaire → 42501", async () => {
    await setzen([vor("v-carl", "carl-c", "genehmigt"), vor("v-anna", "anna-a", "genehmigt")]);
    expect(await schreiben("lohn", setze("v-carl", { betrag: 900 }))).toMatch(/^42501/);
    expect(await schreiben("lohn", setze("v-carl", { status: "entfallen" }))).toMatch(/^42501/);
    expect(await schreiben("lohn", setze("v-carl", { status: "beantragt" }))).toMatch(/^42501/);
    expect(await schreiben("lohn", setze("v-carl", { geloescht: true }))).toMatch(/^42501/);
    expect(await schreiben("lohn", (l) => l.filter((a) => a.id !== "v-carl"))).toBe(`42501 ${SELBST_MSG}`);
    expect(await schreiben("lohn", setze("v-carl", { mitarbeiterId: "anna-a" }))).toMatch(/^42501/);
    expect(await status("v-carl")).toBe("genehmigt");
  }, 120000);

  it("le sien : ce qu'un Mitarbeiter peut, le décideur le peut (retrait avant décision ; retenue genehmigt → abgezogen par le Lohn)", async () => {
    await setzen([vor("v-carl", "carl-c"), vor("v-carl2", "carl-c", "genehmigt")]);
    expect(await schreiben("lohn", setze("v-carl", { status: "entfallen" }))).toBe("ok");
    expect(await schreiben("lohn", setze("v-carl2", { status: "abgezogen" }))).toBe("ok");
    expect(await schreiben("lohn", (l) => [...l, vor("v-carl3", "carl-c")]))  .toBe("ok");   // déposer le sien
  }, 120000);

  it("témoin : les accordés des AUTRES restent libres pour le décideur (montant, corbeille, entfallen)", async () => {
    await setzen([vor("v-anna", "anna-a", "genehmigt"), vor("v-bert", "bert-b", "genehmigt"), vor("v-carl", "carl-c", "genehmigt")]);
    expect(await schreiben("lohn", setze("v-anna", { betrag: 250 }))).toBe("ok");
    expect(await schreiben("lohn", setze("v-bert", { geloescht: true }))).toBe("ok");
    expect(await schreiben("lohn", setze("v-anna", { status: "entfallen" }))).toBe("ok");
  }, 120000);

  it("un AUTRE décideur accorde le Vorschuss de carl-c : GF (sans fiche) et Admin (fiche dora-d)", async () => {
    await setzen([vor("v-carl", "carl-c"), vor("v-carl2", "carl-c"), vor("v-dora", "dora-d")]);
    expect(await schreiben("chefin", setze("v-carl", { status: "genehmigt" }))).toBe("ok");
    expect(await schreiben("master", setze("v-carl2", { status: "abgelehnt" }))).toBe("ok");
    // … mais l'Admin pas le sien ; le Lohn, lui, accorde celui de l'Admin
    expect(await schreiben("master", setze("v-dora", { status: "genehmigt" }))).toMatch(/^42501/);
    expect(await schreiben("lohn", setze("v-dora", { status: "genehmigt" }))).toBe("ok");
  }, 120000);

  it("témoin : sans le droit, rien ne change (Mitarbeiter anna-a, EL) — même message qu'avant", async () => {
    await setzen([vor("v-anna", "anna-a")]);
    const r = await schreiben("ma", setze("v-anna", { status: "genehmigt" }));
    expect(r).not.toContain(SELBST_MSG);
    expect(await status("v-anna"), r).toBe("beantragt");
    expect(await schreiben("einsatzleiter", setze("v-anna", { status: "genehmigt" }))).not.toContain(SELBST_MSG);   // EL ne voit pas la ligne (RLS : 0 ligne) ou 42501 — jamais accordé
    expect(await status("v-anna")).toBe("beantragt");
  }, 120000);
});

describe("③ rejouable, retour arrière", () => {
  it("la migration rejouée ne change rien (marque) ; la greffe est posée une fois", async () => {
    const avant = (await db.query("select pg_get_functiondef('public.app_state_vorschuss_garde()'::regprocedure) d")).rows[0].d;
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")));
    const nach = (await db.query("select pg_get_functiondef('public.app_state_vorschuss_garde()'::regprocedure) d")).rows[0].d;
    expect(nach).toBe(avant);
    expect(nach.split("/* 20261111429100").length).toBe(2);
    const sec = (await db.query("select prosecdef, proconfig from pg_proc where oid = 'public.app_state_vorschuss_garde()'::regprocedure")).rows[0];
    expect(sec.prosecdef).toBe(true);
    expect(String(sec.proconfig)).toContain("search_path");
  }, 120000);
  it("les fonctions neuves ne sont pas appelables en REST (authenticated, anon)", async () => {
    for (const f of ["vorschuss_nicht_selbst_an()", "vorschuss_selbst_ids()", "vorschuss_ist_eigen(jsonb, text[], text)"]) {
      for (const r of ["authenticated", "anon"]) {
        const ok = (await db.query("select has_function_privilege($1, $2, 'execute') x", [r, `public.${f}`])).rows[0].x;
        expect(ok, `${r} ${f}`).toBe(false);
      }
    }
  }, 120000);
  it("ROLLBACK : interrupteur AUS → Lohn accorde de nouveau le sien (comme avant)", async () => {
    await db.exec(AUS);
    await setzen([vor("v-carl", "carl-c")]);
    expect(await schreiben("lohn", setze("v-carl", { status: "genehmigt" }))).toBe("ok");
  }, 120000);
});

describe("④ la greffe tient aussi sur une base sans S-PAIE-10 (forme ⑤ bis, 20261107152800)", () => {
  let haupt;
  beforeAll(async () => {
    haupt = db;
    db = await basisAufbauen({ ohne: ["20261111420500_s_paie_10_sonstige_gardes_linear.sql"] });
    await db.query("update public.profiles set mitarbeiter_id = 'carl-c' where id = $1", [KONTEN.lohn.sub]);
    await db.exec(EIN);
  }, 300000);
  afterAll(async () => { await db.close(); db = haupt; });
  it("EIN : le sien refusé (accorder, retirer de la liste) ; celui d'anna-a accordé", async () => {
    const def = (await db.query("select pg_get_functiondef('public.app_state_vorschuss_garde()'::regprocedure) d")).rows[0].d;
    expect(def).not.toContain("S-PAIE-10");
    expect(def).toContain("/* 20261111429100");
    await setzen([vor("v-carl", "carl-c"), vor("v-anna", "anna-a"), vor("v-carl2", "carl-c", "genehmigt")]);
    expect(await schreiben("lohn", setze("v-carl", { status: "genehmigt" }))).toBe(`42501 ${SELBST_MSG}`);
    expect(await schreiben("lohn", (l) => l.filter((a) => a.id !== "v-carl2"))).toBe(`42501 ${SELBST_MSG}`);
    expect(await schreiben("lohn", setze("v-anna", { status: "genehmigt" }))).toBe("ok");
  }, 120000);
});
