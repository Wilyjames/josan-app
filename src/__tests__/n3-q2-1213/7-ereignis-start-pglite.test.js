// ============================================================
//  N3 « reste Q2 » (13.12.2026), A5 = ligne 159 de C (concept ch. 7, manque 1) — L'ÉVÉNEMENT DU JOURNAL DÉMARRE SON
//  ABLAUF : 20261213661000_n3_ereignis_start.sql, sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
//   ⓪ AUS (clé absente) : l'événement est écrit comme hier, rien n'est proposé, la lage du moteur est celle d'hier
//   ① AN : l'événement pose la proposition « starten » de l'Ablauf qui lui correspond (file du Netz), tracée une fois
//   ② une seule fois : second envoi, réouverture, second poste → rien de plus
//   ③ la correspondance : ausfall → abwesenheit_ersatz SANS motif ; ln_abgelehnt → melden ln_anforderung#4 ;
//      planaenderung → rien ; krankmeldung / arbeitsunfall → refusés par la porte, rien de posé ; modèle absent → rien
//   ④ les niveaux du moteur : niveau 2 sur le signal → le moteur pose le départ (mode test : « würde starten ») ; niveau 1
//      (défaut) → la proposition attend son Ja ; paie (l'absence en est) → niveau 0, jamais ; le fait fermé → signal_weg
//   ⑤ la lecture du bureau : GF / Administrator / Einsatzleitung (profil principal) ; autres → 42501 ; AUS → 55000
//   ⑥ l'inverse : refusé sous la clé AN, et (INV 13.12) tant que 730000 / 730700 sont posées par-dessus ; dans l'ordre inverse
//      strict, les corps d'hier, la table et ses lignes restent
// ============================================================
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const INV = lies("supabase/rollback/20261213661000_n3_ereignis_start_inverse.sql");
const CLE = "n3:q2_reste_1213";
const ZUSTAND = "zwilling:ein_zustand_1213";
const sub = (k) => KONTEN[k].sub;
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const melden = (k, art, objektArt, ref, frist = null) =>
  als(k, "select public.zwilling_ereignis_melden($1, $2, $3, 'frei', $4::date) r", [art, objektArt, ref, frist]);
const ausfall = (k, ref, tag = "2026-12-16") => als(k, "select public.zwilling_ausfall_melden($1, $2::date, 'einsatzleiter') r", [ref, tag]);
const vorschlaege = () => q("select tun, ablauf_id, nr, anlass, quelle, stufe, stand from public.tagesbericht_netz_vorschlaege where quelle like 'ereignis:zwilling:%' order by anlass");
const spur = () => q("select fakt_id, tun, ablauf_id, nr, art, anlass, stufe, vorschlag_id is not null hat from public.n3_ereignis_start order by fakt_id");
const S = (n, f, t) => ({ nr: n, funktion_id: f, titel: t, frist_werktage: 2 });
/** Les mots de santé ou d'absence qui ne doivent JAMAIS paraître dans une proposition née d'un Ausfall. */
const GESUNDHEIT = /krank|unfall|urlaub|diagnos|grund|motiv|attest|verletz|arzt/i;

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.tagesbericht_funktionen (id, name) values ('n3_bau', 'Bauleitung (Bank)') on conflict (id) do update set archiviert_am = null");
  for (const [id, name, titel] of [["neue_baustelle", "Neue Baustelle (Bank)", "Baustelle anlegen"], ["baustellenende", "Baustellenende (Bank)", "Abschluss planen"],
    ["neueinstellung", "Neueinstellung (Bank)", "Einstieg vorbereiten"], ["abwesenheit_ersatz", "Ersatz finden (Bank)", "Ersatz suchen"],
    ["ln_anforderung", "LN-Anforderung (Bank)", "LN anfordern"]]) {
    const schritte = [1, 2, 3, 4].map((n) => S(n, "n3_bau", `${titel} ${n}`));
    await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ($1, $2, $3::jsonb) on conflict (id) do update set name = excluded.name, schritte = excluded.schritte, archiviert_am = null", [id, name, J(schritte)]);
  }
  await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where id = 'nachweis_ablauf'");   // un modèle absent : rien ne part
  await schalter({ [ZUSTAND]: "an" });
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("⓪ AUS — l'événement d'hier, rien de proposé", () => {
  it("clé absente : le fait est écrit, aucune proposition, aucune trace ; la lage du moteur n'a pas de groupe « zwilling »", async () => {
    await ohne(CLE);
    const r = await melden("projektmanager", "neuer_auftrag", "projekt", "aaaa000000000001");
    expect(r).toMatchObject({ id: "ereignis:neuer_auftrag:projekt:aaaa000000000001" });
    expect(await vorschlaege()).toEqual([]);
    expect(await spur()).toEqual([]);
    const lage = (await eins("select public.netz_motor_ereignisse() r")).r;
    expect(lage.gelesen).not.toContain("zwilling");
    expect(J(lage.liste)).not.toContain("zwilling:");
    expect((await eins("select public.n3_ereignis_start('ereignis:neuer_auftrag:projekt:aaaa000000000001') r")).r).toBeNull();
  });
});

describe("① AN — l'événement démarre son Ablauf", () => {
  it("neuer_auftrag → proposition « starten neue_baustelle », niveau 1, tracée", async () => {
    await schalter({ [CLE]: "an" });
    await melden("projektmanager", "neuer_auftrag", "projekt", "aaaa000000000002");
    expect(await vorschlaege()).toEqual([{ tun: "starten", ablauf_id: "neue_baustelle", nr: 1, anlass: "zwilling:neuer_auftrag:aaaa000000000002",
      quelle: "ereignis:zwilling:neuer_auftrag", stufe: 1, stand: "offen" }]);
    expect(await spur()).toEqual([{ fakt_id: "ereignis:neuer_auftrag:projekt:aaaa000000000002", tun: "starten", ablauf_id: "neue_baustelle", nr: 1,
      art: "neuer_auftrag", anlass: "zwilling:neuer_auftrag:aaaa000000000002", stufe: 1, hat: true }]);
  });
  it("le moteur voit l'événement (groupe « zwilling ») et le juge présent", async () => {
    const lage = (await eins("select public.netz_motor_ereignisse() r")).r;
    expect(lage.gelesen).toContain("zwilling");
    expect(lage.liste).toContainEqual({ typ: "zwilling:neuer_auftrag", objekt: "aaaa000000000002" });
    const da = await eins("select public.netz_motor_fakt_da('ereignis:zwilling:neuer_auftrag', 'zwilling:neuer_auftrag:aaaa000000000002', jsonb_build_object('ereignisse', public.netz_motor_ereignisse())) r");
    expect(da.r).toBe(true);
  });
});

describe("② une seule fois", () => {
  it("second envoi, autre poste, réouverture (date changée) : une proposition, une trace", async () => {
    await melden("projektmanager", "neuer_auftrag", "projekt", "aaaa000000000002");
    await melden("einsatzleiter", "neuer_auftrag", "projekt", "aaaa000000000002");
    await q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = 'ereignis:neuer_auftrag:projekt:aaaa000000000002'");
    await melden("projektmanager", "neuer_auftrag", "projekt", "aaaa000000000002", "2026-12-20");
    expect((await eins("select offen from public.zwilling_fakten where id = 'ereignis:neuer_auftrag:projekt:aaaa000000000002'")).offen).toBe(true);
    expect((await vorschlaege()).filter((v) => v.anlass.endsWith("aaaa000000000002"))).toHaveLength(1);
    expect((await spur()).filter((s) => s.anlass.endsWith("aaaa000000000002"))).toHaveLength(1);
    expect((await eins("select public.n3_ereignis_start('ereignis:neuer_auftrag:projekt:aaaa000000000002') r")).r).toEqual({ grund: "schon" });
  });
});

describe("③ la correspondance — jamais de santé", () => {
  it("ausfall → starten abwesenheit_ersatz, au niveau 0 (le Netz classe l'absence avec la paie : jamais automatique) ; aucun motif", async () => {
    await ausfall("einsatzleiter", "bbbb000000000001");
    const v = (await vorschlaege()).filter((x) => x.quelle === "ereignis:zwilling:ausfall");
    expect(v).toEqual([{ tun: "starten", ablauf_id: "abwesenheit_ersatz", nr: 1, anlass: "zwilling:ausfall:bbbb000000000001", quelle: "ereignis:zwilling:ausfall", stufe: 0, stand: "offen" }]);
    expect((await eins("select public.netz_motor_schutz('abwesenheit_ersatz', 1, 'ereignis:zwilling:ausfall') r")).r).toBe("paie");
    expect(J(v)).not.toMatch(GESUNDHEIT);
    expect(J((await spur()).filter((s) => s.art === "ausfall"))).not.toMatch(GESUNDHEIT);
  });
  it("ln_abgelehnt → melden ln_anforderung, étape 4 ; baustellenende, aufnahme → leur Ablauf", async () => {
    await melden("lnb", "ln_abgelehnt", "ln", "cccc000000000001");
    await melden("projektmanager", "baustellenende", "baustelle", "cccc000000000002");
    await melden("verwaltung", "aufnahme", "person", "cccc000000000003");
    const v = await vorschlaege();
    expect(v).toContainEqual(expect.objectContaining({ tun: "melden", ablauf_id: "ln_anforderung", nr: 4, anlass: "zwilling:ln_abgelehnt:cccc000000000001" }));
    expect(v).toContainEqual(expect.objectContaining({ tun: "starten", ablauf_id: "baustellenende", nr: 1, anlass: "zwilling:baustellenende:cccc000000000002" }));
    expect(v).toContainEqual(expect.objectContaining({ tun: "starten", ablauf_id: "neueinstellung", nr: 1, anlass: "zwilling:aufnahme:cccc000000000003" }));
  });
  it("planaenderung : aucun Ablauf ; nachweis_ablauf au modèle archivé : rien (ni proposition ni trace) ; santé : refusée", async () => {
    const vor = (await vorschlaege()).length;
    const spurVor = (await spur()).length;
    await melden("einsatzleiter", "planaenderung", "projekt", "dddd000000000001", "2026-12-14");
    await melden("verwaltung", "nachweis_ablauf", "dokument", "dddd000000000002");
    expect(await melden("einsatzleiter", "krankmeldung", "person", "dddd000000000003")).toBe("42501");
    expect(await melden("einsatzleiter", "arbeitsunfall", "person", "dddd000000000004")).toBe("42501");
    expect((await vorschlaege()).length).toBe(vor);
    expect((await spur()).length).toBe(spurVor);
    expect((await eins("select public.n3_ereignis_start('ereignis:planaenderung:projekt:dddd000000000001') r")).r).toEqual({ grund: "ohne_ablauf" });
    expect((await eins("select public.n3_ereignis_start('ereignis:nachweis_ablauf:dokument:dddd000000000002') r")).r).toEqual({ grund: "ohne_modell" });
  });
});

describe("④ les niveaux d'autonomie du moteur (mode test du Netz, celui de la prod tant que la décision écrite manque)", () => {
  const ticken = () => q("select public.netz_motor_ticken()");
  const starts = (anlass) => q("select schluessel, zustand, stufe from public.netz_motor_aktionen where aktion = 'starten' and anlass = $1", [anlass]);
  /** Le moteur démarre (son départ = maintenant), PUIS l'événement arrive : seules les propositions nées après le départ comptent. */
  async function imLauf(fn) {
    await db.exec("begin");
    try {
      await schalter({ "netz:motor_1201": "an" });
      await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "stufe_max": 3}'::jsonb where id = 1`);
      await ticken();
      return await fn();
    } finally { await db.exec("rollback"); }
  }
  it("niveau 1 (défaut) : aucun départ, la proposition attend son Ja", () => imLauf(async () => {
    await melden("projektmanager", "neuer_auftrag", "projekt", "aaaa000000000011");
    await ticken();
    expect(await starts("zwilling:neuer_auftrag:aaaa000000000011")).toEqual([]);
    expect((await vorschlaege()).find((v) => v.anlass === "zwilling:neuer_auftrag:aaaa000000000011").stand).toBe("offen");
  }));
  it("niveau 2 sur le signal : le moteur pose UN départ « starten » de niveau 2 (en mode test : « würde starten »)", () => imLauf(async () => {
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('signal', 'ereignis:zwilling:neuer_auftrag', 'starten', 2) on conflict (art, element, aktion) do update set stufe = 2");
    await melden("projektmanager", "neuer_auftrag", "projekt", "aaaa000000000012");
    await ticken();
    await ticken();
    const st = await starts("zwilling:neuer_auftrag:aaaa000000000012");
    expect(st).toHaveLength(1);
    expect(st[0].stufe).toBe(2);
    expect(st[0].schluessel).toMatch(/^(sim:)?starten:vorschlag:/);
  }));
  it("paie (ausfall → abwesenheit_ersatz) : niveau 0 — aucun départ, même avec le signal au niveau 2", () => imLauf(async () => {
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('signal', 'ereignis:zwilling:ausfall', 'starten', 2) on conflict (art, element, aktion) do update set stufe = 2");
    await ausfall("einsatzleiter", "bbbb000000000012");
    await ticken();
    expect((await vorschlaege()).find((v) => v.anlass === "zwilling:ausfall:bbbb000000000012").stufe).toBe(0);
    expect(await starts("zwilling:ausfall:bbbb000000000012")).toEqual([]);
  }));
  it("le fait fermé : le moteur ferme la proposition (signal_weg)", () => imLauf(async () => {
    await melden("projektmanager", "baustellenende", "baustelle", "cccc000000000012");
    await q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = 'ereignis:baustellenende:baustelle:cccc000000000012'");
    await ticken();
    const zu = await q("select grund from public.netz_motor_aktionen where aktion = 'schliessen' and anlass = 'zwilling:baustellenende:cccc000000000012'");
    expect(zu.map((x) => x.grund)).toEqual(["signal_weg"]);
  }));
});

describe("⑤ la lecture du bureau", () => {
  it("GF, Administrator, Einsatzleitung : les départs, sans nom ni motif ; autres → 42501 ; AUS → 55000", async () => {
    for (const k of ["chefin", "master", "einsatzleiter"]) {
      const r = await als(k, "select public.n3_ereignis_starts_lesen() r");
      expect(Array.isArray(r.starts), k).toBe(true);
      expect(r.starts.map((s) => s.ablauf)).toEqual(expect.arrayContaining(["neue_baustelle", "abwesenheit_ersatz", "ln_anforderung", "baustellenende", "neueinstellung"]));
      expect(r.starts.find((s) => s.ablauf === "neue_baustelle")).toMatchObject({ art: "neuer_auftrag", tun: "starten", nr: 1, stufe: 1, name: "Neue Baustelle (Bank)", stand: "offen", gestartet: false });
      expect(J(r)).not.toMatch(GESUNDHEIT);
    }
    for (const k of ["lohn", "verwaltung", "teamleiter", "ma", "inaktiv"]) expect(await als(k, "select public.n3_ereignis_starts_lesen() r"), k).toBe("42501");
    await ohne(CLE);
    expect(await als("chefin", "select public.n3_ereignis_starts_lesen() r")).toBe("55000");
    await schalter({ [CLE]: "an" });
  });
  it("aucun accès direct à la trace", async () => {
    expect(await als("chefin", "select count(*) r from public.n3_ereignis_start")).toBe("42501");
  });
});

// INV (13.12, ordre Z1) : posées après 661000, elles redéfinissent zwilling_ereignis_melden (N4) ; l'inverse de 661000 refuse
// (55000) tant que leur corps est en place — il n'efface plus en silence la clause « material » de 730700.
const NACH_661000 = ["20261213730000_n4_zwilling_objekt_material", "20261213730700_n4_zwilling_ereignis_n3_material",
  "20261218200000_v2_ueberwachung", "20261218595600_zwilling_ereignis_frist_vorwaerts",
  "20261223623000_zwilling_fakten_melden_auf_einmal_1223"]   // SRV2-SCHNELL (23.12) : redéfinit zwilling_fakten_melden de 200000 ;   // rouges pose n (DOSSIER, 19.12) : 200000 (V2-TERRAIN R8) redéfinit zwilling_fakten_melden de 730000 ; C2-PATCHS-SQL (19.12) : 595600 (F44) redéfinit aussi zwilling_ereignis_melden — ordre de pose
  .filter((f) => fs.existsSync(path.join(process.cwd(), `supabase/migrations/${f}.sql`)));
describe("⑥ l'inverse", () => {
  it("INV (13.12) témoin : les md5 « posé » de la garde sont ceux des trois corps du fichier 20261213661000", () => {
    const mig = lies("supabase/migrations/20261213661000_n3_ereignis_start.sql");
    const korpus = (name) => { const i = mig.lastIndexOf(`create or replace function public.${name}(`); const a = mig.indexOf("as $$", i) + 5; return mig.slice(a, mig.indexOf("$$;", a)); };
    const md5 = (t) => crypto.createHash("md5").update(t, "utf8").digest("hex");
    for (const [f, m] of [["zwilling_ereignis_melden", "0d48ec9c167bb57f0fc43baa28b6e9d0"], ["zwilling_ausfall_melden", "c8319918be12a10881b903ea50abd3ef"], ["netz_motor_ereignisse", "9a386f0a2c39d926b3823ce4ac2d6b5e"]]) {
      expect(md5(korpus(f)), f).toBe(m);
      expect(INV, f).toContain(`'${m}'`);
    }
  });
  it("INV (13.12) contre-épreuve : 730700 posé par-dessus → 55000, les trois corps inchangés ; après 730700⁻¹ seul, encore 55000 (corps de 730000)", async () => {
    const korpus = async () => (await q("select proname, md5(prosrc) m from pg_proc where pronamespace = 'public'::regnamespace and proname in ('zwilling_ereignis_melden', 'zwilling_ausfall_melden', 'netz_motor_ereignisse') order by 1"));
    await db.exec("begin");
    try {
      await ohne(CLE);
      expect(NACH_661000).toHaveLength(5);   // 730000, 730700, 200000 (rouges pose n), 595600 (C2-PATCHS-SQL) et 623000 (SRV2-SCHNELL, 23.12) — [1] reste 730700
      expect((await eins("select prosrc from pg_proc where proname = 'zwilling_ereignis_melden'")).prosrc).toContain("zwilling_material_objekt_an");
      const vor = await korpus();
      await db.exec("savepoint s1");
      await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("redéfini") });
      await db.exec("rollback to savepoint s1");
      expect(await korpus()).toEqual(vor);
      await db.exec(lies(`supabase/rollback/${NACH_661000[1]}_inverse.sql`));
      await db.exec("savepoint s2");
      await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("redéfini") });
      await db.exec("rollback to savepoint s2");
    } finally { await db.exec("rollback"); }
  });
  it("refusé sous la clé AN ; sinon les corps d'hier, la table et ses lignes restent", async () => {
    await db.exec("begin");
    try {
      await schalter({ [CLE]: "an" });
      await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    } finally { await db.exec("rollback"); }
    await db.exec("begin");
    try {
      await ohne(CLE);
      const n = (await eins("select count(*)::int n from public.n3_ereignis_start")).n;
      for (const f of NACH_661000.slice().reverse()) await db.exec(lies(`supabase/rollback/${f}_inverse.sql`));   // INV (13.12) : l'ordre inverse strict — ce qui est posé par-dessus d'abord
      await db.exec(INV);
      expect((await eins("select count(*)::int n from public.n3_ereignis_start")).n).toBe(n);
      expect((await eins("select to_regprocedure('public.n3_ereignis_start(text)') r")).r).toBeNull();
      const src = (await eins("select prosrc from pg_proc where proname = 'zwilling_ereignis_melden'")).prosrc;
      expect(src).not.toContain("N3 A5");
      // les trois corps écrits = ceux d'avant 661000 (les md5 « hier » de la garde, mesurés au monde arrêté à 660900)
      expect(await q("select proname, md5(prosrc) m from pg_proc where pronamespace = 'public'::regnamespace and proname in ('zwilling_ereignis_melden', 'zwilling_ausfall_melden', 'netz_motor_ereignisse') order by 1"))
        .toEqual([{ proname: "netz_motor_ereignisse", m: "98a02d6ea9ba83ff986d9ab28b014f42" }, { proname: "zwilling_ausfall_melden", m: "09d2742869e40c97c34346f24ca0d45b" },
          { proname: "zwilling_ereignis_melden", m: "9e94ae127903087ddf74d56b65e9eeb7" }]);
      expect((await eins("select prosrc from pg_proc where proname = 'netz_motor_ereignisse'")).prosrc).not.toContain("zwilling");
      await schalter({ [ZUSTAND]: "an" });
      expect(await melden("projektmanager", "neuer_auftrag", "projekt", "ffff000000000001")).toMatchObject({ id: "ereignis:neuer_auftrag:projekt:ffff000000000001" });
    } finally { await db.exec("rollback"); }
  });
});
