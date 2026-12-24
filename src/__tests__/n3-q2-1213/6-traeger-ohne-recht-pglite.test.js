// ============================================================
//  N3 « reste Q2 » (13.12.2026), concept 6.V5 — TRÄGER OU VERTRETUNG SANS LE DROIT, côté serveur :
//  20261213660700_n3_traeger_ohne_recht.sql. Monde = toutes les migrations + seed + droits de PRODUCTION
//  (droits-fuites/_basis.js), comptes des 15 profils. DONNÉES INVENTÉES.
//   ⓪ le manque : sans la migration, aucune porte ne nomme le titulaire sans droit (seul konto_akte existait) ;
//   ① AUS (clé absente / « aus ») : 55000 avant toute lecture ;
//   ② AN : Hauptträger et Vertretung d'une fonction portée par un Ablauf actif, dont le rôle PRINCIPAL n'a pas le droit
//      de l'écran de l'étape → un fait (nom, fonction, art, droit, libellé, Abläufe) ; le reste se tait : droit présent,
//      Zuordnung échue, Ablauf archivé, fonction hors liste (paie), compte inactif ;
//   ③ TOUS les profils du compte (20261224004500, le Chef 24.12. : la cloche change de profil et ouvre la chose) : un `droles` secondaire qui porte le droit couvre ; un droit ajouté à role_permissions
//      fait disparaître le fait (les droits réels du serveur) ;
//   ④ appelants : Administrator et GF (profil principal) ; tout autre → 42501 (MA, bureau, un master seulement en droles) ;
//   ⑤ forme : SECURITY DEFINER, search_path vide, lecture seule ; la liste fermée = WO_FUNKTION de ablaufSicht.js ;
//   ⑥ inverse : 55000 sous la clé « an », sinon retire les fonctions, aucune donnée touchée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { WO_FUNKTION } from "../../modules/tagesbericht/ablaufSicht.js";
import { traegerOhneRechtListe } from "../../lib/n3TraegerOhneRecht1213.js";

const MIG = "20261213660700_n3_traeger_ohne_recht.sql";
// les migrations d'après qui recréent la même fonction : le « monde sans » n'en porte aucune
const MIG_SPAETER = ["20261223307000_josan_vertretung_gedeckt_1223.sql", "20261224004500_traeger_recht_alle_profile_1224.sql"];
const INVERSE = fs.readFileSync(path.join(process.cwd(), `supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`), "utf8");
const MIG_TEXT = fs.readFileSync(path.join(process.cwd(), `supabase/migrations/${MIG}`), "utf8");
let db, ohne;
let HEUTE;
const q = async (sql, p, d = db) => (await d.query(sql, p)).rows;
async function probe(fn, d = db) { await d.exec("begin"); try { return await fn(); } finally { await d.exec("rollback"); } }
async function als(wer, fn, d = db) {
  await d.exec("savepoint n3tor");
  await d.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await d.exec("set role authenticated");
  let r;
  try { r = await fn(); await d.exec("reset role"); }
  catch (e) { await d.exec("rollback to savepoint n3tor"); await d.exec("reset role"); r = e.code || String(e.message || e); }
  await d.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const schalten = (wert, d = db) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('n3:q2_reste_1213', $1::text))
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert], d);
const lesen = async () => (await q("select public.n3_traeger_ohne_recht() r"))[0].r;
const plus = (iso, n) => { const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const sub = (k) => KONTEN[k].sub;
let nr = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++nr).padStart(12, "0")}`;

/** Le décor : les anciennes Zuordnungen et Abläufe archivés, puis les nôtres. */
async function welt(d = db) {
  await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where archiviert_am is null", [], d);
  await q("update public.tagesbericht_zuordnungen set archiviert_am = now() where archiviert_am is null", [], d);
  for (const [id, name] of [["einsatzleitung", "Einsatzleitung"], ["verwaltung", "Verwaltung"], ["ln_ausgang", "LN-Ausgang"], ["personal_lohn", "Personal & Lohn"], ["material_logistik", "Material-Logistik"]])
    await q("insert into public.tagesbericht_funktionen (id, name) values ($1, $2) on conflict (id) do update set name = excluded.name, archiviert_am = null", [id, name], d);
  const S = (n, f, t) => ({ nr: n, funktion_id: f, titel: t, frist_werktage: 1 });
  await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ($1, $2, $3::jsonb) on conflict (id) do update set schritte = excluded.schritte, name = excluded.name, archiviert_am = null",
    ["n3_neueinstellung", "Neueinstellung (Bank)", JSON.stringify([S(1, "einsatzleitung", "Einsatz planen"), S(2, "verwaltung", "Unterlagen prüfen"), S(3, "ln_ausgang", "LN versenden"), S(4, "personal_lohn", "Stunden vermerken")])], d);
  await q("insert into public.tagesbericht_ablaeufe (id, name, schritte, archiviert_am) values ($1, $2, $3::jsonb, now()) on conflict (id) do update set schritte = excluded.schritte, archiviert_am = now()",
    ["n3_alt", "Alter Ablauf (archiviert)", JSON.stringify([S(1, "material_logistik", "Material packen")])], d);
  const Z = (konto, f, art, ab = plus(HEUTE, -30), bis = null) => q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis) values ($1, $2, $3, $4, $5, $6)",
    [uuid(), sub(konto), f, art, ab, bis], d);
  await Z("einsatzleiter", "verwaltung", "haupt");          // ✗ ansicht.dokumente
  await Z("verwaltung", "verwaltung", "vertretung");        // ✓
  await Z("fuhrpark", "ln_ausgang", "vertretung");          // ✗ ansicht.ln
  await Z("kraftstoff", "einsatzleitung", "haupt");         // ✓ ansicht.plan
  await Z("lohn", "personal_lohn", "haupt");                // hors liste (paie) : jamais jugé
  await Z("einsatzleiter", "ln_ausgang", "haupt", plus(HEUTE, -30), plus(HEUTE, -1));   // échue
  await Z("statistiker", "material_logistik", "haupt");     // Ablauf archivé
  await Z("unterkunft", "ln_ausgang", "haupt");             // ✗ … mais compte inactif
  await q("update public.profiles set aktiv = false where id = $1", [sub("unterkunft")], d);
}

beforeAll(async () => {
  db = await basisAufbauen();
  HEUTE = (await q("select ((now() at time zone 'Europe/Berlin')::date)::text t"))[0].t;
}, 300000);
afterAll(async () => { if (db) await db.close(); if (ohne) await ohne.close(); });

describe("⓪ le manque : sans la migration, rien ne nomme le titulaire sans droit", () => {
  it("monde sans 20261213660700 : aucune porte, même clé AN", async () => {
    ohne = await basisAufbauen({ ohne: [MIG, ...MIG_SPAETER] });
    const r = await probe(async () => { await schalten("an", ohne); return als("master", async () => (await q("select public.n3_traeger_ohne_recht() r", [], ohne))[0].r, ohne); }, ohne);
    expect(r).toBe("42883");   // la fonction n'existe pas : le fait n'est produit nulle part
    const f = await q("select count(*)::int n from pg_proc where proname like '%traeger%recht%'", [], ohne);
    expect(f[0].n).toBe(0);
  }, 300000);
});

describe("① AUS", () => {
  it("clé absente puis « aus » : 55000 pour l'Administrator et la GF", async () => {
    const r = await probe(async () => {
      await welt();
      const a = [await als("master", lesen), await als("chefin", lesen)];
      await schalten("aus");
      a.push(await als("master", lesen));
      return a;
    });
    expect(r).toEqual(["55000", "55000", "55000"]);
  });
});

describe("② AN : le titulaire et la Vertretung sans le droit de l'écran", () => {
  it("deux faits, et seulement eux ; nom, fonction, art, droit, libellé, Abläufe", async () => {
    const r = await probe(async () => { await welt(); await schalten("an"); return [await als("master", lesen), await als("chefin", lesen)]; });
    expect(r[1]).toEqual(r[0]);
    expect(r[0].heute).toBe(HEUTE);
    const z = r[0].zeilen.map((x) => [x.profil_id, x.funktion_id, x.art, x.recht, x.profil]);
    expect(z).toEqual(expect.arrayContaining([
      [sub("einsatzleiter"), "verwaltung", "haupt", "ansicht.dokumente", "einsatzleiter"],
      [sub("fuhrpark"), "ln_ausgang", "vertretung", "ansicht.ln", "fuhrpark"],
    ]));
    expect(z).toHaveLength(2);
    const el = r[0].zeilen.find((x) => x.profil_id === sub("einsatzleiter"));
    expect(el).toMatchObject({ funktion: "Verwaltung", ablaeufe: ["Neueinstellung (Bank)"] });
    expect(el.recht_label).toMatch(/Dokumente/);
    expect(typeof el.name).toBe("string");
    expect(el.name.length).toBeGreaterThan(0);
    // la forme de la file : un objet par fait, la personne hors de la phrase, réservé aux deux profils
    const l = traegerOhneRechtListe(r[0]);
    expect(l).toHaveLength(2);
    expect(l.find((x) => x.stand === "vertretung")).toMatchObject({ name: expect.stringMatching(/^LN-Ausgang \(Vertretung\) — fehlt „.+“$/), fuer: ["master", "chefin"] });
    expect(l.find((x) => x.stand === "haupt").grund).toMatch(/^Es fehlt das Recht „.*Dokumente.*“ \(ansicht\.dokumente\) · Ablauf: Neueinstellung \(Bank\)$/);
  });
});

describe("③ tous les profils du compte et droits réels", () => {
  it("un droles secondaire (verwaltung) couvre ; un droit posé dans role_permissions fait disparaître le fait", async () => {
    const r = await probe(async () => {
      await welt(); await schalten("an");
      await q("update public.profiles set droles = array['verwaltung'] where id = $1", [sub("statistiker")]);
      await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, 'verwaltung', 'vertretung', $3)", [uuid(), sub("statistiker"), plus(HEUTE, -2)]);
      const vor = await als("master", lesen);
      await q("insert into public.role_permissions (rolle, permission) values ('einsatzleiter', 'ansicht.dokumente') on conflict do nothing");
      const nach = await als("master", lesen);
      return { vor: vor.zeilen.map((x) => `${x.profil}:${x.funktion_id}`), nach: nach.zeilen.map((x) => `${x.profil}:${x.funktion_id}`) };
    });
    expect(r.vor).not.toContain("statistiker:verwaltung");
    expect(r.vor).toContain("einsatzleiter:verwaltung");
    expect(r.nach).not.toContain("einsatzleiter:verwaltung");
    expect(r.nach).not.toContain("statistiker:verwaltung");
  });
});

describe("④ appelants", () => {
  it("MA, bureau, Teamleiter → 42501 ; un compte qui n'a « master » qu'en droles → 42501", async () => {
    const r = await probe(async () => {
      await welt(); await schalten("an");
      const a = {};
      for (const k of ["ma", "teamleiter", "verwaltung", "einsatzleiter", "qm"]) a[k] = await als(k, lesen);
      await q("update public.profiles set droles = array['master'] where id = $1", [sub("qm")]);
      a.qmMitMaster = await als("qm", lesen);
      return a;
    });
    expect(r).toEqual({ ma: "42501", teamleiter: "42501", verwaltung: "42501", einsatzleiter: "42501", qm: "42501", qmMitMaster: "42501" });
  });
  it("anon ne peut pas appeler ; les aides internes sont fermées à authenticated", async () => {
    const r = await q(`select has_function_privilege('anon', 'public.n3_traeger_ohne_recht()', 'execute') a,
      has_function_privilege('authenticated', 'public.n3_traeger_recht(text)', 'execute') b,
      has_function_privilege('authenticated', 'public.n3_traeger_ohne_recht_an()', 'execute') c,
      has_function_privilege('authenticated', 'public.n3_traeger_ohne_recht()', 'execute') d`);
    expect(r[0]).toEqual({ a: false, b: false, c: false, d: true });
  });
});

describe("⑤ forme", () => {
  it("SECURITY DEFINER, search_path vide, STABLE ; aucune écriture dans le texte", async () => {
    const r = await q(`select p.proname, p.prosecdef, p.provolatile, p.proconfig from pg_proc p where p.proname in ('n3_traeger_ohne_recht', 'n3_traeger_ohne_recht_an') order by 1`);
    for (const x of r) { expect(x.prosecdef).toBe(true); expect(x.provolatile).toBe("s"); expect(x.proconfig).toContain("search_path=\"\""); }
    expect(MIG_TEXT).not.toMatch(/\b(insert|update|delete)\b\s+(into\s+)?public\./i);
    expect(MIG_TEXT).not.toMatch(/create table/i);
  });
  it("la liste fermée est celle du « Wo? » des étapes (WO_FUNKTION) ; chaque droit existe au catalogue ; la paie n'y est pas", async () => {
    for (const f of Object.keys(WO_FUNKTION)) {
      const r = (await q("select public.n3_traeger_recht($1) r, (select count(*)::int from public.rechte_katalog k where k.recht = public.n3_traeger_recht($1)) n", [f]))[0];
      expect(r.r, f).toMatch(/^ansicht\./);
      expect(r.n, f).toBe(1);
    }
    const n = (await q("select count(*)::int n from regexp_matches(pg_get_functiondef('public.n3_traeger_recht(text)'::regprocedure), 'when ''', 'g')"))[0].n;
    expect(n).toBe(Object.keys(WO_FUNKTION).length);
    expect((await q("select public.n3_traeger_recht('personal_lohn') r"))[0].r).toBeNull();
  });
});

describe("⑥ inverse", () => {
  it("55000 sous la clé « an » ; sinon les fonctions partent, rien d'autre", async () => {
    const r = await probe(async () => {
      await schalten("an");
      let a = "ok";
      await db.exec("savepoint inv");
      try { await db.exec(INVERSE); } catch (e) { a = e.code; await db.exec("rollback to savepoint inv"); }
      await schalten("aus");
      const zVor = (await q("select count(*)::int n from public.tagesbericht_zuordnungen"))[0].n;
      await db.exec(INVERSE);
      const rest = (await q("select count(*)::int n from pg_proc where proname in ('n3_traeger_ohne_recht', 'n3_traeger_recht', 'n3_traeger_ohne_recht_an')"))[0].n;
      const zNach = (await q("select count(*)::int n from public.tagesbericht_zuordnungen"))[0].n;
      return { a, rest, gleich: zVor === zNach };
    });
    expect(r).toEqual({ a: "55000", rest: 0, gleich: true });
  });
});
