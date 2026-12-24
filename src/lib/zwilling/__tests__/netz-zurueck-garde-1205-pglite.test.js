// ============================================================
//  M40-NZ (05.12) — lot 29 : 20261205100700 LA GARDE DE netz_steuerung_zurueck (clé netz:zurueck_garde_1205, AUS).
//  Réponse 29 de M3 ; D63, D64, D65 de M40. Sous la décision du 02.12 « tous les Abläufe » (20261202000520), un Zurücksetzen
//  général vers une version qui n'est pas celle d'avant la décision mettait des lignes Lohn à 0 et le défaut 3 → 1 (R5 de A3).
//  Monde : la prod (toutes les migrations SAUF 20261205100700) + le modèle prod (fixture du 28.11 ; ids, noms, titres — aucune
//  personne, aucune donnée de paie) + des lignes de niveau INVENTÉES posées par le chemin réel de la Steuerung. Chaque retour est
//  joué dans une transaction ANNULÉE ; on mesure AVANT la garde, on joue 20261205100700, on mesure APRÈS.
//   ① R5 de A3 : passe avant la garde (Lohn 1 → 0, défaut 3 → 1), REFUSÉ après (22023, message allemand)
//   ② un retour sûr (hors de la décision « tous les Abläufe ») passe, à l'identique d'avant la garde
//   ③ le retour sur vorher_version (l'interrupteur en un clic de 000520) passe toujours, à l'identique d'avant la garde
//   ④ netz_stufe3_vorschlag_zuruecksetzen n'est pas touchée ; aucune autre fonction ne change
//   ⑤ les lignes Lohn (et toutes les lignes, le défaut, les versions) sont identiques avant et après le cas refusé — aussi joué
//      pour de vrai, sans transaction annulée (sans la garde, la Lohn y passerait à 0)
//   ⓐ AUS (clé absente) : le corps de 000520 à l'octet hors du bloc « lot 29 » ; R5 passe comme hier
//   ⓑ le client montre le message du refus (fehlerAus, 22023) ; ⓒ inverse : 55000 sous la clé, puis la fonction d'hier à l'octet
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { ohneSupabaseExtension } from "../../../../scripts/lib/migrations-bootstrap.mjs";
import { fehlerAus } from "../../../modules/tagesbericht/repository.js";

const J = (x) => JSON.stringify(x);
const NEU = "20261205100700_netz_steuerung_zurueck_garde.sql";
const CLE = "netz:zurueck_garde_1205";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies(`supabase/migrations/${NEU}`);
const INV = lies("supabase/rollback/20261205100700_netz_steuerung_zurueck_garde_inverse.sql");
const ALT = lies("supabase/migrations/20261202000520_netz_echt_alles.sql");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const LOHN = "schritt|abwesenheit_ersatz#1|alle|";
const FOTO = `select p.oid::regprocedure::text sig, md5(p.prosrc) k, p.prosecdef d, coalesce(p.proconfig::text, '') c,
  coalesce(p.proacl::text, '') a from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;

// P1 (24.12) : + 20261223661000 (Rechte des Planspiels), qui greffe sa garde dans netz_steuerung_zurueck ; l'inverse de ce lot rend le corps d'avant elle
const welt = async ({ alles }) => {
  const db = await weltAufbauen({ ohne: [NEU, "20261223661000_planspiel_rechte_1223.sql", "20261205101100_netz_steuerung_zurueck_garde_bis.sql"] });   // M40-NZ (05.12) lot 29-bis : 101100 repose la fonction après 100700 — le monde du lot 29 est aussi sans elle (ajout à la liste)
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
  return { db, q, eins, schalter, ohne, zeilen, grund, versionen, zurueck, S };
};

let A, B;   // A : sans la décision « tous les Abläufe » ; B : avec
const M = {};
beforeAll(async () => {
  A = await welt({ alles: false });
  B = await welt({ alles: true });
  for (const W of [A, B]) {
    W.foto0 = (await W.q(FOTO));
    W.vorher = { v1: await W.zurueck(W.S.v1.version), zeilen: await W.zeilen(), grund: await W.grund(), n: await W.versionen() };
    if (W.S.alles) W.vorher.vv = await W.zurueck(W.S.alles.vorher_version);
    await spielen(W.db, NEU);
    W.foto1 = (await W.q(FOTO));
    W.aus = { v1: await W.zurueck(W.S.v1.version) };
    if (W.S.alles) W.aus.vv = await W.zurueck(W.S.alles.vorher_version);
    await W.schalter({ [CLE]: "an" });
    W.an = { v1: await W.zurueck(W.S.v1.version), zeilen: await W.zeilen(), grund: await W.grund(), n: await W.versionen() };
    if (W.S.alles) W.an.vv = await W.zurueck(W.S.alles.vorher_version);
    await W.ohne(CLE);
  }
  M.ok = true;
}, 3_600_000);
afterAll(async () => { await A?.db.close(); await B?.db.close(); });

describe("① R5 de A3 : passe avant la garde, refusé après", () => {
  it("le décor : la décision du 02.12 en vigueur, la ligne Lohn à 1, le défaut à 3", async () => {
    expect(B.S.alles).toMatchObject({ version: expect.any(Number), vorher_version: expect.any(Number) });
    expect(B.vorher.zeilen).toContain(`${LOHN}1`);
    expect(B.vorher.grund).toEqual({ starten: 3, erinnern: 3, schliessen: 3, weitergeben: 3 });
    expect((await B.eins("select public.netz_motor_schutz_element('schritt', 'abwesenheit_ersatz#1') s")).s).toBe("paie");
    expect(B.S.v1.version).not.toBe(B.S.alles.vorher_version);
  });
  it("AVANT la garde : le retour sur V1 passe, sans simulation, et pose la Lohn à 0 et le défaut à 1", () => {
    const r = B.vorher.v1;
    expect(r.ok, J(r)).toBe(true);
    expect(r.z).toContain(`${LOHN}0`);
    expect(r.g).toEqual({ starten: 1, erinnern: 1, schliessen: 1, weitergeben: 1 });
    expect(r.r).toMatchObject({ zurueck_auf: B.S.v1.version, mit_simulation: false });
  });
  it("APRÈS la garde (clé AN) : refusé en 22023, message allemand qui nomme la version et la décision du 02.12", () => {
    const r = B.an.v1;
    expect(r.ok, J(r)).toBe(false);
    expect(r.code).toBe("22023");
    expect(r.message).toBe(`Zurücksetzen auf Version ${B.S.v1.version} verweigert: Es würde Lohn-Stufen oder die Grundeinstellung unter die Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung.`);
  });
});

describe("② un retour sûr passe", () => {
  it("hors de la décision « tous les Abläufe » : le même retour passe sous la clé AN, à l'identique d'avant la garde", () => {
    expect(A.S.alles).toBeUndefined();
    expect(A.vorher.v1.ok, J(A.vorher.v1)).toBe(true);
    expect(A.an.v1).toEqual(A.vorher.v1);
    expect(A.aus.v1).toEqual(A.vorher.v1);
  });
});

describe("③ l'interrupteur en un clic de 000520 n'est pas touché", () => {
  it("le retour sur vorher_version passe toujours, à l'identique d'avant la garde (clé AN comme AUS)", () => {
    const r = B.vorher.vv;
    expect(r.ok, J(r)).toBe(true);
    expect(r.r).toMatchObject({ zurueck_auf: B.S.alles.vorher_version });
    expect(r.g).toEqual({ starten: 3, erinnern: 3, schliessen: 3, weitergeben: 3 });   // la décision du 02.12 telle quelle : le défaut gardé
    expect(B.an.vv).toEqual(r);
    expect(B.aus.vv).toEqual(r);
  });
});

describe("④ rien d'autre n'est touché", () => {
  it("netz_stufe3_vorschlag_zuruecksetzen n'est ni nommée ni redéfinie par 20261205100700", () => {
    expect(MIG.includes("function public.netz_stufe3_vorschlag_zuruecksetzen")).toBe(false);
    const sig = (f) => f.filter((r) => r.sig.startsWith("netz_stufe3_vorschlag_zuruecksetzen("));
    expect(sig(B.foto1)).toEqual(sig(B.foto0));
  });
  it("seules netz_steuerung_zurueck (redéfinie) et netz_zurueck_garde_an (neuve) changent ; droits réémis à l'identique", () => {
    const namen = [...MIG.matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1]).sort();
    expect(namen).toEqual(["netz_steuerung_zurueck", "netz_zurueck_garde_an"]);
    for (const W of [A, B]) {
      const k0 = new Map(W.foto0.map((r) => [r.sig, r])); const k1 = new Map(W.foto1.map((r) => [r.sig, r]));
      expect([...k1.keys()].filter((s) => !k0.has(s))).toEqual(["netz_zurueck_garde_an()"]);
      expect([...k0.keys()].filter((s) => !k1.has(s))).toEqual([]);
      const diff = W.foto0.filter((r) => J(r) !== J(k1.get(r.sig))).map((r) => r.sig);
      expect(diff).toEqual(["netz_steuerung_zurueck(integer,text,uuid)"]);
      const z0 = k0.get("netz_steuerung_zurueck(integer,text,uuid)"); const z1 = k1.get("netz_steuerung_zurueck(integer,text,uuid)");
      expect({ d: z1.d, c: z1.c, a: z1.a }).toEqual({ d: z0.d, c: z0.c, a: z0.a });
      expect(k1.get("netz_zurueck_garde_an()")).toMatchObject({ d: true, c: k0.get("netz_echt_alles_an()").c, a: k0.get("netz_echt_alles_an()").a });   // comme les autres clés du réseau
    }
  });
  it("aucune écriture de données, aucun DELETE, aucune table de paie nommée", () => {
    // hors des corps de fonction ($$ … $$ : le corps de 000520 garde son insert de version, inchangé) et hors des commentaires
    const code = MIG.replace(/\$\$[\s\S]*?\$\$/g, "").split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete|truncate|drop table|insert into|update public)\b/i);
    expect(code).not.toMatch(/\b(lohn_|loehne|stundenzettel|abwesenheit[a-z_]*\s*\(|urlaub_)/i);
  });
});

describe("⑤ le cas refusé ne change rien", () => {
  it("lignes Lohn, toutes les lignes, défaut et nombre de versions identiques avant et après le refus", () => {
    expect(B.an.zeilen).toEqual(B.vorher.zeilen);
    expect(B.an.zeilen.filter((z) => z.startsWith("schritt|abwesenheit_ersatz#"))).toEqual(B.vorher.zeilen.filter((z) => z.startsWith("schritt|abwesenheit_ersatz#")));
    expect(B.an.grund).toEqual(B.vorher.grund);
    expect(B.an.n).toBe(B.vorher.n);
  });
  it("joué POUR DE VRAI (sans transaction annulée), clé AN : refusé, et rien n'a bougé — lignes Lohn, défaut, versions", async () => {
    await B.schalter({ [CLE]: "an" });
    let fehler = null;
    try {
      await B.db.exec("begin");
      await B.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await B.q("select public.netz_steuerung_zurueck($1, 'Banc NZ', null)", [B.S.v1.version]);
      await B.db.exec("commit");
    } catch (e) { fehler = e.code; await B.db.exec("rollback"); }
    await B.ohne(CLE);
    expect(fehler).toBe("22023");
    expect(await B.zeilen()).toEqual(B.vorher.zeilen);
    expect((await B.zeilen()).find((z) => z.startsWith(LOHN))).toBe(`${LOHN}1`);
    expect(await B.grund()).toEqual(B.vorher.grund);
    expect(await B.versionen()).toBe(B.vorher.n);
  });
});

describe("ⓐ AUS : la fonction d'hier", () => {
  it("clé absente : le retour R5 passe comme avant la garde, à l'identique", () => {
    expect(B.aus.v1).toEqual(B.vorher.v1);
  });
  it("le corps posé = le corps de 20261202000520 à l'octet, plus le seul bloc « lot 29 »", async () => {
    const neu = (await B.eins("select prosrc s from pg_proc where oid = 'public.netz_steuerung_zurueck(int, text, uuid)'::regprocedure")).s;
    const alt = /create or replace function public\.netz_steuerung_zurueck\([\s\S]*?\nas \$\$([\s\S]*?)\$\$;/.exec(ALT)[1];
    const block = /\n {2}-- lot 29 \(netz-zurueck-garde[\s\S]*?\n {4}end if;\n {2}end if;\n/.exec(neu);
    expect(block).not.toBe(null);
    expect(neu.replace(block[0], "\n")).toBe(alt);
    expect(block[0]).toContain("public.netz_zurueck_garde_an() and public.netz_echt_alles_tx()");
  });
});

describe("ⓑ le client montre le refus", () => {
  it("fehlerAus rend le message du serveur pour ce 22023 (aucun changement de l'écran)", () => {
    const r = B.an.v1;
    expect(fehlerAus({ code: r.code, message: r.message }, "Nicht gespeichert — bitte erneut versuchen.")).toEqual({ fehler: r.message, code: "22023" });
  });
});

describe("ⓒ inverse", () => {
  it("55000 sous la clé AN ; clé AUS : netz_steuerung_zurueck d'hier à l'octet, netz_zurueck_garde_an retirée", async () => {
    await B.schalter({ [CLE]: "an" });
    let code = null;
    try { await B.db.exec(ohneSupabaseExtension(INV)); } catch (e) { code = e.code; }
    expect(code).toBe("55000");
    expect(await B.q(FOTO)).toEqual(B.foto1);
    await B.ohne(CLE);
    await B.db.exec(ohneSupabaseExtension(INV));
    expect(await B.q(FOTO)).toEqual(B.foto0);
    await B.db.exec(ohneSupabaseExtension(INV));   // rejouable
    expect(await B.q(FOTO)).toEqual(B.foto0);
  });
});
