// ============================================================
//  M40-NZ (05.12) — lot 29-bis : 20261205101100 LE MESSAGE DE LA GARDE DE netz_steuerung_zurueck (D73, décision 134).
//  Le défaut (M40-RC) : l'écran Steuerung (netzSteuerung.js#steuerungFehler) teste /Schutz/ puis /Grund/ AVANT le 22023 générique ;
//  le message du lot 29 contenait « Grundeinstellung » ⇒ la Leitung lisait « Bitte einen Grund angeben ». Seul le message change.
//  Monde : la prod (toutes les migrations SAUF 20261205101100 ; 20261205100700 posée) + le modèle prod (fixture du 28.11 ; ids, noms,
//  titres — aucune personne, aucune donnée de paie) + des lignes de niveau INVENTÉES posées par le chemin réel de la Steuerung, sous
//  la décision « tous les Abläufe » (ligne Lohn à 1, défaut 3). Chaque retour est joué dans une transaction ANNULÉE.
//   ⑦ le message neuf, exact, sans « Grund » ni « Schutz » ; steuerungFehler et fehlerAus le montrent mot pour mot (ROUGE avant :
//      le message du lot 29 tombait sur « Bitte einen Grund angeben ») ; seule la ligne du message diffère du corps de 100700
//   ⑤ trois cas de plus : le défaut seul baissé → refusé ; la décision éteinte → passe ; un retour plus ancien que vorher_version
//      → refusé (voulu, point 4) ; vorher_version passe toujours
//   ⓐ AUS (clé absente) : chaque retour rend ce qu'il rendait avec 20261205100700 seule
//   ⑥ inverse : 55000 sous la clé, puis le corps de 100700 ; l'inverse de 000520 refuse 55000 tant que la marque du lot 29 est là
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { ohneSupabaseExtension } from "../../../../scripts/lib/migrations-bootstrap.mjs";
import { fehlerAus } from "../../../modules/tagesbericht/repository.js";
import { steuerungFehler, STEUERUNG_TEXT } from "../../../modules/tagesbericht/netzSteuerung.js";

const J = (x) => JSON.stringify(x);
const NEU = "20261205101100_netz_steuerung_zurueck_garde_bis.sql";
const CLE = "netz:zurueck_garde_1205";
const ALLES = "netz:echt_alles_1202";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies(`supabase/migrations/${NEU}`);
const INV = lies("supabase/rollback/20261205101100_netz_steuerung_zurueck_garde_bis_inverse.sql");
const INV100700 = lies("supabase/rollback/20261205100700_netz_steuerung_zurueck_garde_inverse.sql");
const INV000520 = lies("supabase/rollback/20261202000520_netz_echt_alles_inverse.sql");
const ALT = lies("supabase/migrations/20261205100700_netz_steuerung_zurueck_garde.sql");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const LOHN = "schritt|abwesenheit_ersatz#1|alle|";
const FOTO = `select p.oid::regprocedure::text sig, md5(p.prosrc) k, p.prosecdef d, coalesce(p.proconfig::text, '') c,
  coalesce(p.proacl::text, '') a from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;
const SRC = "select prosrc s from pg_proc where oid = 'public.netz_steuerung_zurueck(int, text, uuid)'::regprocedure";
const NEU_TEXT = (v) => `Zurücksetzen auf Version ${v} abgelehnt: Dieser Stand würde Lohn-Abläufe oder die Standardstufen unter die Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung.`;
const ALT_TEXT = (v) => `Zurücksetzen auf Version ${v} verweigert: Es würde Lohn-Stufen oder die Grundeinstellung unter die Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung.`;
const corps = (text) => /create or replace function public\.netz_steuerung_zurueck\([\s\S]*?\nas \$\$([\s\S]*?)\$\$;/.exec(text)[1];

const welt = async ({ alles }) => {
  const db = await weltAufbauen({ ohne: [NEU, "20261223661000_planspiel_rechte_1223.sql"] })   // P1 (24.12) : + 661000, qui greffe sa garde dans netz_steuerung_zurueck   // 20261205100700 posée, 101100 non;
  const q = async (s, p) => (await db.query(s, p)).rows;
  const eins = async (s, p) => (await q(s, p))[0];
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  const zeilen = async () => (await q("select art, element, aktion, stufe from public.netz_motor_stufen order by 1, 2, 3")).map((x) => `${x.art}|${x.element}|${x.aktion}|${x.stufe}`);
  const grund = async () => (await eins("select public.netz_motor_werte() -> 'stufen_standard' r")).r;
  const versionen = async () => (await eins("select count(*)::int n, max(version) m from public.netz_steuerung_versionen")).n;
  const anw = async (z, g) => {
    const v = (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
    const stand = (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s;
    const m = await als("chefin", "select public.netz_steuerung_simulation_melden('{}'::jsonb, $1::jsonb, $2, $3::jsonb) r", [J(z), v, J({ verlauf_stand: stand, verlauf_tage: 28, banc: "NZ" })]);
    const r = await als("chefin", "select public.netz_steuerung_anwenden('{}'::jsonb, $1::jsonb, $2, $3, $4) r", [J(z), g, v, m && m.simulation_id]);
    if (typeof r !== "object") throw new Error(`anwenden : ${r} / ${J(m)}`);
    return r;
  };
  // un retour, joué par la Leitung dans une transaction ANNULÉE : son résultat (ou son refus) et l'état qu'il laisserait
  const zurueck = async (v) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      const r = (await q("select public.netz_steuerung_zurueck($1, 'Banc NZ', null) r", [v]))[0].r;
      return { ok: true, r, z: await zeilen(), g: await grund(), n: await versionen() };
    } catch (e) { return { ok: false, code: e.code, message: e.message }; } finally { await db.exec("rollback"); }
  };
  await schalter(KEYS);
  for (const a of PROD) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(PSCHRITTE(a))]);
  const S = {};
  S.echt = (await eins("select public.netz_echt_anwenden() r")).r;
  if (alles) { await schalter({ "netz:echt_alles_1202": "an" }); S.alles = (await eins("select public.netz_echt_alles_anwenden() r")).r; }
  // hors de « tous les Abläufe » (monde A), la paie reste plafonnée à 0 : la ligne Lohn y est posée à 0
  const L = (z) => z.map(([art, element, aktion, stufe]) => ({ art, element, aktion, stufe }));
  S.v1 = await anw(L([["schritt", "abwesenheit_ersatz#1", "alle", alles ? 1 : 0], ["ablauf", "problem_baustelle", "alle", 2], ["ablauf", "vorschuss", "erinnern", 0]]), "Banc NZ V1");
  S.v2 = await anw(L([["ablauf", "problem_baustelle", "alle", 3]]), "Banc NZ V2");
  return { db, q, eins, schalter, ohne, zeilen, grund, versionen, zurueck, S, anw };
};

let B;
const R = {};
beforeAll(async () => {
  B = await welt({ alles: true });
  const W = B; const S = W.S;
  const alle = async () => ({ v1: await W.zurueck(S.v1.version), alt: await W.zurueck(1), vv: await W.zurueck(S.alles.vorher_version) });
  R.foto0 = await W.q(FOTO);
  R.src0 = (await W.eins(SRC)).s;
  R.zeilen = await W.zeilen(); R.grund = await W.grund(); R.n = await W.versionen();
  R.vorAus = await alle();                                             // 100700 seule, clé AUS
  await W.schalter({ [CLE]: "an" }); R.vorAn = await alle(); await W.ohne(CLE);   // 100700 seule, clé AN (le message du lot 29)
  await spielen(W.db, NEU);
  R.foto1 = await W.q(FOTO);
  R.src1 = (await W.eins(SRC)).s;
  R.aus = await alle();                                                // 101100, clé AUS
  await W.schalter({ [CLE]: "an" });
  R.an = await alle();                                                 // 101100, clé AN
  R.anZeilen = await W.zeilen(); R.anGrund = await W.grund(); R.anN = await W.versionen();
  // la décision éteinte (clé netz:echt_alles_1202 retirée), garde AN puis AUS
  await W.ohne(ALLES);
  R.ausDecision = { frei: (await W.eins("select public.netz_echt_alles_frei() r")).r, an: await W.zurueck(S.v1.version) };
  await W.ohne(CLE);
  R.ausDecision.aus = await W.zurueck(S.v1.version);
  await W.schalter({ [ALLES]: "an" });
  // le défaut SEUL : V3 pose la ligne Lohn à 0 (une descente) — V2 n'est plus en vigueur ; y revenir ne baisse aucune ligne Lohn
  //  (un retour plafonne la paie à 0, déjà atteint) mais rabat le défaut 3 → 1 (R5) et problem_baustelle 3 → 1 (hors paie)
  S.v3 = await W.anw([{ art: "schritt", element: "abwesenheit_ersatz#1", aktion: "alle", stufe: 0 }], "Banc NZ V3");
  R.defaut = { zeilen: await W.zeilen(), grund: await W.grund(), n: await W.versionen() };
  await W.schalter({ [CLE]: "an" }); R.defaut.an = await W.zurueck(S.v2.version);
  R.defaut.nachZeilen = await W.zeilen(); R.defaut.nachN = await W.versionen();
  await W.ohne(CLE); R.defaut.aus = await W.zurueck(S.v2.version);
}, 3_600_000);
afterAll(async () => { await B?.db.close(); });

describe("le décor", () => {
  it("la décision du 02.12 en vigueur, la ligne Lohn à 1, le défaut à 3 ; la version 1 est plus ancienne que vorher_version", async () => {
    expect(B.S.alles).toMatchObject({ version: expect.any(Number), vorher_version: expect.any(Number) });
    expect(B.S.alles.vorher_version).toBeGreaterThan(1);
    expect(R.zeilen).toContain(`${LOHN}1`);
    expect(R.grund).toEqual({ starten: 3, erinnern: 3, schliessen: 3, weitergeben: 3 });
    expect(R.src0).toBe(corps(ALT));   // le monde porte 20261205100700, pas 101100
    expect((await B.eins("select public.netz_echt_alles_frei() r")).r).toBe(true);
  });
});

describe("⑦ le message de la garde", () => {
  it("ROUGE avant 101100 : le refus du lot 29 (22023) tombe sur « Bitte einen Grund angeben » à l'écran Steuerung", () => {
    const r = R.vorAn.v1;
    expect(r.ok, J(r)).toBe(false);
    expect(r).toMatchObject({ code: "22023", message: ALT_TEXT(B.S.v1.version) });
    expect(steuerungFehler({ code: r.code, fehler: r.message }).text).toBe(STEUERUNG_TEXT.grund_fehlt);   // le défaut constaté par M40-RC
  });
  it("après 101100 (clé AN) : refusé en 22023, le message neuf exact, sans « Grund » ni « Schutz »", () => {
    const r = R.an.v1;
    expect(r.ok, J(r)).toBe(false);
    expect(r.code).toBe("22023");
    expect(r.message).toBe(NEU_TEXT(B.S.v1.version));
    expect(r.message).not.toMatch(/Grund/);
    expect(r.message).not.toMatch(/Schutz/);
  });
  it("steuerungFehler montre le message du serveur mot pour mot ; fehlerAus aussi (aucun changement de front)", () => {
    const r = R.an.v1;
    const d = fehlerAus({ code: r.code, message: r.message }, "Nicht gespeichert — bitte erneut versuchen.");
    expect(d).toEqual({ fehler: r.message, code: "22023" });
    expect(steuerungFehler(d)).toEqual({ text: r.message, gesperrt: false, neuLaden: false });
    expect(steuerungFehler({ code: "22023", fehler: NEU_TEXT(7) }).text).toBe(NEU_TEXT(7));
  });
  it("seule la ligne du message diffère du corps de 20261205100700 (plus un commentaire « lot 29-bis ») ; la marque du lot 29 reste", () => {
    const a = R.src0.split("\n");
    const n = R.src1.split("\n").filter((l) => !l.trimStart().startsWith("-- lot 29-bis (20261205101100"));
    expect(R.src1.split("\n").length).toBe(a.length + 1);
    expect(n.length).toBe(a.length);
    const diff = a.map((l, i) => (l === n[i] ? null : i)).filter((i) => i !== null);
    expect(diff.length).toBe(1);
    expect(a[diff[0]]).toContain("raise exception 'Zurücksetzen auf Version % verweigert");
    expect(n[diff[0]]).toBe(a[diff[0]].replace(/'Zurücksetzen[^']*'/, `'${NEU_TEXT("%")}'`));
    expect(R.src1).toContain("-- lot 29 (netz-zurueck-garde");
    expect(MIG).not.toMatch(/raise exception '[^']*(Grund|Schutz)/);
  });
  it("seule netz_steuerung_zurueck change ; droits, security definer et search_path réémis à l'identique", () => {
    const namen = [...MIG.matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1]);
    expect(namen).toEqual(["netz_steuerung_zurueck"]);
    const k0 = new Map(R.foto0.map((r) => [r.sig, r])); const k1 = new Map(R.foto1.map((r) => [r.sig, r]));
    expect([...k1.keys()]).toEqual([...k0.keys()]);
    expect(R.foto0.filter((r) => J(r) !== J(k1.get(r.sig))).map((r) => r.sig)).toEqual(["netz_steuerung_zurueck(integer,text,uuid)"]);
    const z0 = k0.get("netz_steuerung_zurueck(integer,text,uuid)"); const z1 = k1.get("netz_steuerung_zurueck(integer,text,uuid)");
    expect({ d: z1.d, c: z1.c, a: z1.a }).toEqual({ d: z0.d, c: z0.c, a: z0.a });
  });
  it("aucune écriture de données, aucun DELETE (hors du corps de fonction)", () => {
    const code = MIG.replace(/\$\$[\s\S]*?\$\$/g, "").split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete|truncate|drop table|insert into|update public)\b/i);
  });
});

describe("⑤ trois cas de plus (clé AN)", () => {
  it("le défaut SEUL baissé (retour sur V2 après V3 : aucune ligne Lohn ne baisse, le défaut retomberait à 1) → refusé, même message ; passait sans la clé", () => {
    const D = R.defaut; const lohn = (z) => z.filter((x) => x.startsWith("schritt|abwesenheit_ersatz#"));
    expect(D.zeilen).toContain(`${LOHN}0`);
    expect(D.grund).toEqual({ starten: 3, erinnern: 3, schliessen: 3, weitergeben: 3 });
    expect(D.aus.ok, J(D.aus)).toBe(true);
    expect(D.aus.r).toMatchObject({ zurueck_auf: B.S.v2.version, mit_simulation: false });
    expect(lohn(D.aus.z)).toEqual(lohn(D.zeilen));   // aucune ligne Lohn ne baisse
    expect(D.aus.g).toEqual({ starten: 1, erinnern: 1, schliessen: 1, weitergeben: 1 });   // le défaut, oui
    expect(D.an).toEqual({ ok: false, code: "22023", message: NEU_TEXT(B.S.v2.version) });
    expect(D.nachZeilen).toEqual(D.zeilen);
    expect(D.nachN).toBe(D.n);
  });
  it("la décision éteinte (netz:echt_alles_1202 retirée) : le même retour R5 passe sous la clé AN, comme sous la clé AUS", () => {
    expect(R.ausDecision.frei).toBe(false);
    expect(R.ausDecision.an.ok, J(R.ausDecision.an)).toBe(true);
    expect(R.ausDecision.an).toEqual(R.ausDecision.aus);
    expect(R.ausDecision.an.r).toMatchObject({ zurueck_auf: B.S.v1.version });
  });
  it("un retour PLUS ANCIEN que vorher_version (version 1) → refusé (voulu, point 4) ; il passait sans la clé", () => {
    expect(R.aus.alt.ok, J(R.aus.alt)).toBe(true);
    expect(R.an.alt).toEqual({ ok: false, code: "22023", message: NEU_TEXT(1) });
  });
  it("vorher_version (l'interrupteur en un clic de 000520) passe toujours, à l'identique de la clé AUS", () => {
    expect(R.an.vv.ok, J(R.an.vv)).toBe(true);
    expect(R.an.vv).toEqual(R.aus.vv);
  });
  it("les refus n'écrivent rien : lignes, défaut, versions identiques", () => {
    expect(R.anZeilen).toEqual(R.zeilen);
    expect(R.anGrund).toEqual(R.grund);
    expect(R.anN).toBe(R.n);
  });
});

describe("ⓐ AUS (clé absente)", () => {
  it("chaque retour rend, à l'identique, ce qu'il rendait avec 20261205100700 seule (clé AUS)", () => {
    expect(R.aus).toEqual(R.vorAus);
    expect(R.aus.v1.ok).toBe(true);
    expect(R.aus.v1.z).toContain(`${LOHN}0`);   // comme hier : la garde AUS ne garde rien
  });
  it("clé AN : seul le texte du refus change par rapport à 100700 (mêmes cas refusés, mêmes cas permis)", () => {
    const V = { v1: B.S.v1.version, alt: 1, vv: B.S.alles.vorher_version };
    for (const k of Object.keys(V)) {
      expect(R.an[k].ok, k).toBe(R.vorAn[k].ok);
      if (R.an[k].ok) expect(R.an[k], k).toEqual(R.vorAn[k]);
      else {
        expect(R.vorAn[k], k).toEqual({ ok: false, code: "22023", message: ALT_TEXT(V[k]) });
        expect(R.an[k], k).toEqual({ ok: false, code: "22023", message: NEU_TEXT(V[k]) });
      }
    }
  });
});

describe("⑥ inverses", () => {
  it("inverse de 101100 : 55000 sous la clé AN ; clé AUS : le corps de 20261205100700 à l'octet ; rejouable", async () => {
    await B.schalter({ [CLE]: "an" });
    let code = null;
    try { await B.db.exec(ohneSupabaseExtension(INV)); } catch (e) { code = e.code; }
    expect(code).toBe("55000");
    expect(await B.q(FOTO)).toEqual(R.foto1);
    await B.ohne(CLE);
    await B.db.exec(ohneSupabaseExtension(INV));
    expect(await B.q(FOTO)).toEqual(R.foto0);
    expect((await B.eins(SRC)).s).toBe(R.src0);
    await B.db.exec(ohneSupabaseExtension(INV));
    expect(await B.q(FOTO)).toEqual(R.foto0);
  });
  it("inverse de 000520 : clé netz:echt_alles_1202 AUS mais la marque du lot 29 en vigueur → 55000, rien ne change ; après l'inverse de 100700, il passe", async () => {
    await B.ohne(ALLES);
    let e1 = null;
    try { await B.db.exec(ohneSupabaseExtension(INV000520)); } catch (e) { e1 = e; }
    expect(e1 && e1.code).toBe("55000");
    expect(e1.message).toMatch(/lot 29 \(netz-zurueck-garde/);
    expect(await B.q(FOTO)).toEqual(R.foto0);
    await B.db.exec(ohneSupabaseExtension(INV100700));
    expect((await B.eins(SRC)).s).not.toContain("-- lot 29 (netz-zurueck-garde");
    await B.db.exec(ohneSupabaseExtension(INV000520));
    expect((await B.eins("select count(*)::int n from pg_proc where proname like 'netz_echt_alles%'")).n).toBe(0);
  });
});
