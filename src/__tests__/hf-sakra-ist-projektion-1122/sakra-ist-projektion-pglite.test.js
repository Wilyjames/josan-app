// ============================================================
//  22.11.2026 · PROTECTION DES DONNÉES (constat n°585) — LE SAKRA NE REÇOIT PLUS
//  L'ENTRÉE IST ENTIÈRE DE SES COLLÈGUES.
//
//  Migration 20261122190000_sakra_ist_projektion.sql (greffe de
//  app_state_ma_ist_sicht), clé read_from["sakra:ist_projektion_1122"] = "an".
//  PGlite, TOUTES les migrations du dépôt ; les comptes passent par les portes
//  réelles (app_state_eigen_lesen, kv_tabellen_lesen, app_state_eigen_schreiben).
//   ① AUS (migration posée, clé absente) = la sortie d'AVANT la migration, à l'octet ;
//   ② AN : le Sakra garde SES entrées entières ; celles des collègues de sa Schicht
//      sont réduites (geprueft → { am }, meldung → { von, bis, ts }) ;
//   ③ AN : un Mitarbeiter garde SES Ist entières ;
//   ④ AN : le Sakra ÉCRIT toujours (EXT-20) et rien ne se perd en base ;
//   ⑤ seules « an » allume ; ⑥ md5 avant / après, rejouable, inverse, ACL ;
//   ⑦ fail-closed ; ⑧ le retour (clé retirée, part projetée restée en cache) : MESURÉ.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { teilAendern } from "../droits-fuites/_teil-schreiben.js";

const MIG = "20261122190000_sakra_ist_projektion.sql";
const INVERSE = "supabase/rollback/20261122190000_sakra_ist_projektion_inverse.sql";
const DA = fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG));
const KLE = "sakra:ist_projektion_1122";
const F = "public.app_state_ma_ist_sicht(text,jsonb,text,text)";
//  md5(pg_get_functiondef) — AVANT : la définition en place après toutes les migrations de fd93c08627 ; APRÈS : greffée.
const MD5_VOR = "15f86e85bec3c6c38c20aab35f0f0d6b";
const MD5_NACH = "daa3dda3743aeda0e656263807956608";

const TAG = "KW47";
const jetzt = new Date();
const MONTAG = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth(), jetzt.getUTCDate() + 8 - (jetzt.getUTCDay() || 7))).toISOString();
const uid = (i) => `00000000-0000-4000-8000-0000190000${String(i).padStart(2, "0")}`;
const TA = { sub: uid(1), maId: "test-a", name: "Test A" };   // Sakra
const TB = { sub: uid(2), maId: "test-b", name: "Test B" };   // MA, même Schicht — son Ist est GEPRÜFT
const TC = { sub: uid(3), maId: "test-c", name: "Test C" };   // MA, même Schicht — son Ist n'est pas geprüft
const TD = { maId: "test-d", name: "Test D" };                 // autre chantier
const ALLE = [TA, TB, TC, TD];
const zeile = (fn, p, d = 1) => Array.from({ length: 7 }, (_, i) => (i === d ? [fn, p.name, "", "", p.maId, ""] : ["", "", "", "", "", ""]));
const tag = (uhr) => [uhr, "Kunde 190", "", "", "", "", "", "", "", "", "", "", "", ""];
const WOCHE = { tag: TAG, monday: MONTAG, blocks: [
  { a: "Baustelle T1", rn: "", t: ["", "Baustelle T1", "", "", "", "", ""], m: [], d: [null, tag("07:00-15:00"), null, null, null, null, null],
    p: [zeile("150 SA", TA), zeile("200 ARB", TB), zeile("200 ARB", TC)] },
  { a: "Baustelle T2", rn: "", t: ["", "Baustelle T2", "", "", "", "", ""], m: [], d: [null, tag("06:00-14:00"), null, null, null, null, null],
    p: [zeile("200 ARB", TD)] }] };
const STAMM = { firma: "Test", schreibrechte: {}, mitarbeiter: ALLE.map((p, i) => ({ id: p.maId, name: p.name, email: `${p.maId}@sakra-ist.test`, tel: String(i + 1) })) };
const K = { a: `${TAG}_0_1_0`, b: `${TAG}_0_1_1`, c: `${TAG}_0_1_2`, d: `${TAG}_1_1_0` };
const T0 = "2026-11-21T08:00:00.000Z";
const geheim = (p, feld) => `${feld}-geheim-190-${p.maId}`;
//  La forme RÉELLE (zeitbefundRepository.istSetzen ; maRecht.js : geprueft { von, rolle, am }) + un champ inconnu.
const ist = (p, geprueft) => ({ von: "07:00", bis: "15:00", pause: 30, plan: 7.5, st: "ok", maId: p.maId, ts: T0,
  ...(geprueft ? { geprueft: { von: geheim(p, "pruefer"), rolle: "lohn", am: T0 } } : {}),
  meldung: { von: "07:00", bis: "15:00", wer: geheim(p, "melder"), ts: T0 }, notiz: geheim(p, "notiz") });
const IST = () => ({ [K.a]: ist(TA, false), [K.b]: ist(TB, true), [K.c]: ist(TC, false), [K.d]: ist(TD, true) });
const PROJ = (p, geprueft) => ({ von: "07:00", bis: "15:00", pause: 30, plan: 7.5, st: "ok", maId: p.maId, ts: T0,
  ...(geprueft ? { geprueft: { am: T0 } } : {}), meldung: { von: "07:00", bis: "15:00", ts: T0 } });

let db; let vorAus = null; let md5Vor = null; let md5Nach = null;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const alsFn = (k) => (fn) => als(k, fn);
const setzen = (key, v) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(v)]);
const schalter = async (wert) => {
  await db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [KLE]);
  if (wert !== undefined) await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [KLE]: wert })]);
};
const teil = (k) => als(k, async () => { const r = json((await q("select public.app_state_eigen_lesen('state:ist') r"))[0].r); return r ? json(r.value) : null; });
const teilKv = (k) => als(k, async () => { const r = (await q("select value from public.kv_tabellen_lesen($1::text[])", [["state:ist"]]))[0]; return r ? json(r.value) : null; });
const voll = async () => json((await q("select value from public.app_state where key = 'state:ist'"))[0].value);
const md5 = async () => (await q(`select md5(pg_get_functiondef('${F}'::regprocedure)) m`))[0].m;
const messen = async () => ({ sakra: await teil(TA), sakraKv: await teilKv(TA), b: await teil(TB), c: await teil(TC) });

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });   // le monde d'AVANT la migration
  for (const k of [TA, TB, TC]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${k.maId}@sakra-ist.test`]);
    await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', $3, $4, true)", [k.sub, `${k.maId}@sakra-ist.test`, k.maId, k.name]);
  }
  await setzen("app:stammdaten", STAMM);
  await setzen(`plan:week:${TAG}`, WOCHE);
  await setzen("plan:index", [TAG]);
  await setzen("state:ist", IST());
  await schalter(undefined);
  md5Vor = await md5();
  vorAus = await messen();
  if (DA) await spielen(db, MIG);
  md5Nach = await md5();
}, 600000);
afterAll(async () => { await db?.close(); });

describe("le monde est vivant, et la fuite est là AVANT (sinon le banc ne mesure rien)", () => {
  it("avant la migration : le Sakra reçoit l'entrée ENTIÈRE de Test B et Test C (prüfer, melder, notiz), rien de Test D", () => {
    expect(Object.keys(vorAus.sakra).sort()).toEqual([K.a, K.b, K.c].sort());
    expect(vorAus.sakra[K.b]).toEqual(ist(TB, true));
    expect(JSON.stringify(vorAus.sakra)).toContain(geheim(TB, "pruefer"));
    expect(vorAus.b).toEqual({ [K.b]: ist(TB, true) });
  });
});

describe("① AUS — la migration posée, la clé absente : la sortie d'avant, à l'octet", () => {
  it("la migration existe et greffe la fonction (md5 changé)", () => {
    expect(DA, "supabase/migrations/" + MIG).toBe(true);
    expect(md5Nach).not.toBe(md5Vor);
  });
  it("Sakra (les deux portes de lecture), Test B, Test C : identiques à avant", async () => {
    await schalter(undefined);
    expect(await messen()).toEqual(vorAus);
  });
});

describe("② AN — le Sakra", () => {
  it("garde SES entrées entières ; celles des collègues de SA Schicht sont réduites ; rien de Test D", async () => {
    await schalter("an");
    try {
      for (const lesen of [teil, teilKv]) {
        const t = await lesen(TA);
        expect(Object.keys(t).sort()).toEqual([K.a, K.b, K.c].sort());
        expect(t[K.a], "SON entrée : entière").toEqual(ist(TA, false));
        expect(t[K.b], "collègue geprüft : { am } seul, la case reste « geprüft »").toEqual(PROJ(TB, true));
        expect(t[K.c]).toEqual(PROJ(TC, false));
        const txt = JSON.stringify(t);
        for (const p of [TB, TC, TD]) for (const feld of ["pruefer", "melder", "notiz"]) expect(txt, `${feld} de ${p.maId}`).not.toContain(geheim(p, feld));
        expect(txt).not.toContain('"rolle"');
      }
    } finally { await schalter(undefined); }
  });
  it("ce que l'écran du Sakra lit reste : la case de Test B est « geprüft » (objet), la Meldung garde von / bis", async () => {
    const { istGeprueft } = await import("../../modules/zeitbefund/maRecht.js");
    await schalter("an");
    try {
      const t = await teil(TA);
      expect(istGeprueft(t[K.b])).toBe(true);
      expect(istGeprueft(t[K.c])).toBe(false);
      expect([t[K.b].meldung.von, t[K.b].meldung.bis]).toEqual(["07:00", "15:00"]);
    } finally { await schalter(undefined); }
  });
});

describe("②b REVUE M8 — « name » reste : un vieux relevé de collègue AVEC name et SANS maId (case réattribuée, L25)", () => {
  //  Le relevé de l'ANCIEN occupant de la case de Test C (saveIst écrivait { …, name } ; pas de maId).
  const ALT = { von: "06:00", bis: "17:00", st: "offen", ts: T0, plan: 7.5, name: "Vorgaenger Alt", meldung: { von: "06:00", bis: "17:00", wer: geheim(TC, "melder"), ts: T0 } };
  it("sous AN le relevé garde « name » (le Sakra voit ce nom au plan : pas une donnée nouvelle) ; meldung.wer tombe toujours", async () => {
    await setzen("state:ist", { ...IST(), [K.c]: ALT }); await schalter("an");
    try {
      const t = await teil(TA);
      expect(t[K.c]).toEqual({ von: "06:00", bis: "17:00", st: "offen", ts: T0, plan: 7.5, name: "Vorgaenger Alt", meldung: { von: "06:00", bis: "17:00", ts: T0 } });
    } finally { await schalter(undefined); await setzen("state:ist", IST()); }
  });
  it("côté client, zeitbefund:ist_folgt_person = an : istGehoertZu rend LE MÊME verdict sous AUS et sous AN (le relevé de l'ancien occupant n'est PAS rendu à Test C)", async () => {
    const { _readFromFuerBank } = await import("../../data/backendFlag.js");
    const { istGehoertZu, IST_FOLGT_PERSON_SCHALTER } = await import("../../modules/zeitbefund/adapter.js");
    await setzen("state:ist", { ...IST(), [K.c]: ALT });
    _readFromFuerBank({ [IST_FOLGT_PERSON_SCHALTER]: "an" });
    try {
      const e = { maId: TC.maId, name: TC.name };
      await schalter(undefined); const aus = await teil(TA);
      await schalter("an"); const an = await teil(TA);
      expect(istGehoertZu(aus[K.c], e), "AUS : l'ancien relevé n'appartient pas à Test C").toBe(false);
      expect(istGehoertZu(an[K.c], e), "AN : le même verdict").toBe(false);
      //  et un relevé qui porte le maId du collègue lui appartient, sous AUS comme sous AN
      expect([istGehoertZu(aus[K.b], { maId: TB.maId, name: TB.name }), istGehoertZu(an[K.b], { maId: TB.maId, name: TB.name })]).toEqual([true, true]);
    } finally { _readFromFuerBank({}); await schalter(undefined); await setzen("state:ist", IST()); }
  });
});

describe("③ AN — le Mitarbeiter garde SES Ist entières", () => {
  it("Test B et Test C : leur propre entrée, entière, et rien d'autre", async () => {
    await schalter("an");
    try {
      expect(await teil(TB)).toEqual({ [K.b]: ist(TB, true) });
      expect(await teil(TC)).toEqual({ [K.c]: ist(TC, false) });
      expect(await teilKv(TB)).toEqual({ [K.b]: ist(TB, true) });
    } finally { await schalter(undefined); }
  });
});

describe("④ AN — le Sakra écrit toujours les Ist de sa Schicht (EXT-20), et rien ne se perd en base", () => {
  it("il change SON entrée : les cases des collègues, renvoyées telles que reçues (projetées), restent ENTIÈRES en base", async () => {
    await setzen("state:ist", IST()); await schalter("an");
    try {
      const { st: _st, ...ohneSt } = ist(TA, false);   // « st » (l'Abgleich) ne se pose pas depuis un compte Mitarbeiter (garde en place)
      const neu = { ...ohneSt, bis: "16:00" };
      const r = await teilAendern(db, alsFn(TA), "state:ist", (t) => ({ ...t, [K.a]: neu }));
      expect(r, JSON.stringify(r)).toEqual({ ok: true });
      const v = await voll();
      expect(v[K.a]).toEqual(neu);
      expect(v[K.b], "Test B : prüfer, rolle, melder, notiz toujours en base").toEqual(ist(TB, true));
      expect(v[K.c]).toEqual(ist(TC, false));
      expect(v[K.d]).toEqual(ist(TD, true));
    } finally { await schalter(undefined); }
  });
  it("il réécrit la case de Test C (non geprüft) : acceptée, sa valeur est posée ; Test B intact", async () => {
    await setzen("state:ist", IST()); await schalter("an");
    try {
      const wert = { von: "08:00", bis: "15:00", pause: 30, plan: 7.5, maId: TC.maId, ts: "2026-11-21T16:00:00.000Z",
        meldung: { von: "08:00", bis: "15:00", wer: TA.name, ts: "2026-11-21T16:00:00.000Z" } };
      const r = await teilAendern(db, alsFn(TA), "state:ist", (t) => ({ ...t, [K.c]: wert }));
      expect(r, JSON.stringify(r)).toEqual({ ok: true });
      const v = await voll();
      //  Un champ que le Sakra ne VOIT pas (ici « notiz », hors liste) n'est pas retiré par son écriture : il reste en base.
      expect(v[K.c]).toEqual({ ...wert, notiz: geheim(TC, "notiz") });
      expect(v[K.b]).toEqual(ist(TB, true));
    } finally { await schalter(undefined); }
  });
  it("la case GEPRÜFT de Test B reste en lecture seule pour lui (42501), comme aujourd'hui ; rien n'est écrit", async () => {
    await setzen("state:ist", IST()); await schalter("an");
    try {
      const r = await teilAendern(db, alsFn(TA), "state:ist", (t) => ({ ...t, [K.b]: { ...t[K.b], bis: "17:00" } }));
      expect(r.ok).toBe(false);
      expect(r.code).toBe("42501");
      expect(await voll()).toEqual(IST());
    } finally { await schalter(undefined); }
  });
});

describe("⑤ seule la valeur « an » allume", () => {
  for (const wert of ["ein", "AN", "aus", true, 1, ""]) {
    it(`${JSON.stringify(wert)} : AUS`, async () => {
      await schalter(wert);
      try { expect((await teil(TA))[K.b]).toEqual(ist(TB, true)); } finally { await schalter(undefined); }
    });
  }
});

describe("⑥ la greffe : md5, rejouable, inverse, droits", () => {
  it("md5 avant / après épinglés (fiche docs/schalter/sakra-ist-projektion-1122.md)", () => {
    expect(md5Vor).toBe(MD5_VOR);
    expect(md5Nach).toBe(MD5_NACH);
  });
  it("rejouée : rien ne change ; aucun EXECUTE pour public / anon / authenticated ; STABLE, SECURITY DEFINER", async () => {
    await spielen(db, MIG);
    expect(await md5()).toBe(md5Nach);
    const [r] = await q(`select p.prosecdef, p.provolatile, has_function_privilege('authenticated', p.oid, 'execute') a,
      has_function_privilege('anon', p.oid, 'execute') n from pg_proc p where p.oid = '${F}'::regprocedure`);
    expect(r).toEqual({ prosecdef: true, provolatile: "s", a: false, n: false });
  });
  it("l'inverse rend la définition d'avant, à l'octet ; la migration se repose ensuite", async () => {
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await md5()).toBe(md5Vor);
    await db.exec(fs.readFileSync(INVERSE, "utf8"));   // rejouable : greffe absente → rien
    expect(await md5()).toBe(md5Vor);
    await spielen(db, MIG);
    expect(await md5()).toBe(md5Nach);
  });
});

describe("⑦ fail-closed", () => {
  it("AN : une entrée de collègue qui n'est pas un objet devient null ; « geprueft » / « meldung » qui ne sont pas des objets tombent", async () => {
    await setzen("state:ist", { ...IST(), [K.b]: "texte-" + geheim(TB, "roh"), [K.c]: { ...ist(TC, false), geprueft: geheim(TC, "pruefer"), meldung: geheim(TC, "melder") } });
    await schalter("an");
    try {
      const t = await teil(TA);
      expect(t[K.b]).toBeNull();
      expect(t[K.c]).toEqual({ von: "07:00", bis: "15:00", pause: 30, plan: 7.5, st: "ok", maId: TC.maId, ts: T0 });
      expect(JSON.stringify(t)).not.toContain("geheim-190-test-b");
    } finally { await schalter(undefined); await setzen("state:ist", IST()); }
  });
});

describe("⑧ LE RETOUR (clé retirée) avec une part PROJETÉE restée en cache — mesuré, dit dans la fiche", () => {
  it("collègue geprüft dans la Schicht : l'écriture du Sakra est REFUSÉE (42501) tant qu'il n'a pas relu — rien ne se perd", async () => {
    await setzen("state:ist", IST()); await schalter("an");
    const cache = await teil(TA);
    await schalter(undefined);
    const r = await als(TA, async () => {
      const v = Number(json((await q("select public.app_state_eigen_lesen('state:ist') r"))[0].r).version);
      try { await q("select public.app_state_eigen_schreiben($1, $2, $3)", ["state:ist", JSON.stringify({ ...cache, [K.a]: { von: "07:00", bis: "16:00", pause: 30, plan: 7.5, maId: TA.maId, ts: T0, meldung: cache[K.a].meldung } }), v]); return { ok: true }; }
      catch (e) { return { ok: false, code: e.code }; }
    });
    expect(r).toEqual({ ok: false, code: "42501" });
    expect(await voll()).toEqual(IST());
  });
  it("AUCUN collègue geprüft : l'écriture passe et les champs cachés des collègues (meldung.wer, notiz) SONT RETIRÉS en base — le risque du retour", async () => {
    const ohne = { [K.a]: ist(TA, false), [K.b]: ist(TB, false), [K.c]: ist(TC, false), [K.d]: ist(TD, true) };
    await setzen("state:ist", ohne); await schalter("an");
    const cache = await teil(TA);
    await schalter(undefined);
    const r = await als(TA, async () => {
      const v = Number(json((await q("select public.app_state_eigen_lesen('state:ist') r"))[0].r).version);
      try { await q("select public.app_state_eigen_schreiben($1, $2, $3)", ["state:ist", JSON.stringify({ ...cache, [K.a]: { von: "07:00", bis: "16:00", pause: 30, plan: 7.5, maId: TA.maId, ts: T0, meldung: cache[K.a].meldung } }), v]); return { ok: true }; }
      catch (e) { return { ok: false, code: e.code }; }
    });
    const v = await voll();
    //  Ce test ÉPINGLE le risque tel qu'il est : il ne le corrige pas (fiche § Rückweg : relire avant d'écrire).
    expect({ r, b: v[K.b], d: v[K.d] }).toEqual({ r: { ok: true }, b: PROJ(TB, false), d: ist(TD, true) });
    await setzen("state:ist", IST());
  });
});
