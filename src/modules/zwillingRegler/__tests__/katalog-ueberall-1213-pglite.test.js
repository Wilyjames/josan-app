// ============================================================
//  Z1 · CORRECTIF APRÈS L'AUDIT (13.12.2026, ch. 10) — 20261213110000_zwilling_katalog_ueberall, sur l'arbre ENTIER des
//  migrations (PGlite).
//   ① le fichier : additif (aucun DELETE / TRUNCATE / DROP TABLE|FUNCTION ; seul ALTER : le contrôle élargi de
//      zwilling_anker) ; l'inverse n'efface rien
//   ② les rattachements : 132 cloches + 1 non sûr + 7 événements ; ceux d'hier intacts ; le catalogue intact (1535, 91 eig,
//      aucune ligne changée) ; rejouable
//   ③ clé AUS : la porte des cloches répond 55000 ; aucune absence lue ; les événements gardent leurs profils d'hier
//   ④ droits : la lecture des absences n'a aucun appel direct ; la porte des cloches : comptes actifs seulement
//   ⑤ L'ABSENCE APPROUVÉE : seuls (konto, von, bis) sortent — ni le type (Urlaub / Krank), ni le motif, ni le nom ;
//      demandée, refusée ou archivée : ne compte pas ; elle déclenche la Vertretung (zwilling_verteilung, l'écran)
//   ⑥ les destinataires d'une cloche = la règle de zwilling_verteilung (profils + Vertretung du jour) ; ligne non
//      rattachée : rien
//   ⑦ les événements : en plus (sans l'étape 8), seuls (avec) ; Krankmeldung et Arbeitsunfall : d'hier
//   ⑧ inverse : porte fermée, corps d'hier, rattachements gardés
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213110000_zwilling_katalog_ueberall.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const KAT = "zwilling:katalog_verteilung_1213";
const CLE = "zwilling:katalog_ueberall_1213";
const RUECK = "zwilling:alt_rueckbau_1213";
const sub = (k) => KONTEN[k].sub;
const GEHEIM = "GRUND-ERFUNDEN-7Q";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};
const heute = (d = 0) => { const t = new Date(Date.now() + d * 86400000); return t.toISOString().slice(0, 10); };

beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① ② le fichier, les rattachements, le catalogue intact", () => {
  it("additif ; seul ALTER : le contrôle de zwilling_anker ; l'inverse n'efface rien", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").replace(/\$ueberall\$[\s\S]*?\$ueberall\$/g, "");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\btruncate\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|policy|column|index)\b/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1])).toEqual(["public.zwilling_anker", "public.zwilling_anker"]);
    expect(code).not.toMatch(/\bupdate\s+public\.zwilling_katalog\b/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
  it("140 rattachements neufs ; ceux d'hier intacts ; le catalogue intact ; rejouable", async () => {
    const H = helfer(W);
    const arten = async () => Object.fromEntries((await H.q("select art, count(*)::int n from public.zwilling_anker group by 1")).map((r) => [r.art, r.n]));
    expect(await arten()).toMatchObject({ regel: 46, modell: 53, kette: 36, glocke: 133, ereignis: 7 });
    expect((await H.q("select count(*)::int n from public.zwilling_anker where art = 'glocke' and not sicher"))[0].n).toBe(1);
    const kat = async () => (await H.q(`select count(*)::int n, count(*) filter (where herkunft = 'inhaberin')::int i,
      count(*) filter (where profile <> profile_vorschlag or geaendert_am is not null)::int g from public.zwilling_katalog`))[0];
    expect(await kat()).toEqual({ n: 1535, i: 91, g: 0 });
    // Z1 F5b (13.12, migration 20261213740400 accordée par Z1) : l'arbre porte désormais une ligne art='band', que le contrôle
    // de 110000 ne connaît pas. Rejouer 110000 SEULE sur l'arbre entier n'est donc plus un état atteignable ; on rejoue
    // l'arbre DANS L'ORDRE à partir de 110000 : la ligne de bande est mise de côté (banc seulement), 110000 rejouée,
    // puis 740400 rejouée la rend. Les comptes d'hier restent exigés à l'identique, et la ligne de bande revient.
    const band = await H.q("select art, element, katalog_id, sicher, notiz from public.zwilling_anker where art = 'band'");
    expect(band).toHaveLength(1);
    await H.q("delete from public.zwilling_anker where art = 'band'");
    await W.exec(MIG);
    expect(await arten()).toMatchObject({ regel: 46, modell: 53, kette: 36, glocke: 133, ereignis: 7 });
    await W.exec(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213740400_zwilling_band_eine_hand.sql"), "utf8"));
    expect(await H.q("select art, element, katalog_id, sicher, notiz from public.zwilling_anker where art = 'band'")).toEqual(band);
    expect(await kat()).toEqual({ n: 1535, i: 91, g: 0 });
  });
});

describe("③ ④ clé et droits", () => {
  it("clé AUS : 55000 ; aucune absence ; événements d'hier", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an" });
    await H.ohne(CLE, RUECK);
    expect(await H.als("einsatzleiter", "select public.zwilling_glocke_ziele(array['9daa4470ca']) r")).toBe("55000");
    expect((await H.q("select public.zwilling_ereignis_profile('neuer_auftrag') r"))[0].r).toEqual(["projektmanager", "einsatzleiter", "material", "unterkunft"]);
  });
  it("aucun appel direct à la lecture des absences ; porte des cloches : comptes actifs seulement", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    for (const k of ["chefin", "lohn", "ma", "anon"]) expect(await H.als(k, "select count(*) r from public.zwilling_abwesenheit_zeitraeume()"), k).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_konto_abwesend(auth.uid(), current_date) r")).toBe("42501");
    for (const k of ["einsatzleiter", "lohn", "ma"]) expect(typeof (await H.als(k, "select public.zwilling_glocke_ziele(array['9daa4470ca']) r")), k).toBe("object");
    for (const k of ["inaktiv", "ohne", "anon"]) expect(await H.als(k, "select public.zwilling_glocke_ziele(array['9daa4470ca']) r"), k).toBe("42501");
    expect(await H.als("lohn", "select public.zwilling_glocke_ziele(array_fill('9daa4470ca'::text, array[201])) r")).toBe("22023");
  });
});

describe("⑤ l'absence approuvée : période et compte, rien d'autre", () => {
  it("seuls konto, von, bis sortent ; ni type, ni motif, ni nom ; demandée / refusée / archivée ne comptent pas", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    await H.q("update public.profiles set mitarbeiter_id = 'lohn-bank' where id = $1", [sub("lohn")]);
    await H.q("update public.profiles set mitarbeiter_id = 'qm-bank' where id = $1", [sub("qm")]);
    const antraege = [
      { id: "a1", typ: "krank", status: "genehmigt", maId: "lohn-bank", name: "Name erfunden", von: heute(-1), bis: heute(2), detail: GEHEIM, grund: GEHEIM, notiz: GEHEIM },
      { id: "a2", typ: "urlaub", status: "eingereicht", maId: "qm-bank", von: heute(-1), bis: heute(3), detail: GEHEIM },
      { id: "a3", typ: "urlaub", status: "abgelehnt", maId: "qm-bank", von: heute(-1), bis: heute(3) },
      { id: "a4", typ: "urlaub", status: "genehmigt", maId: "qm-bank", von: heute(-1), bis: heute(3), deletedAt: "2026-12-01T10:00:00Z" },
      { id: "a5", typ: "gespraech", status: "genehmigt", maId: "qm-bank", von: heute(0), bis: heute(0) },
      { id: "a6", typ: "urlaub", status: "genehmigt", maId: "qm-bank", von: "2026-02-30", bis: heute(3) },
    ];
    await H.q("insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value", [J(antraege)]);
    const res = await W.query("select * from public.zwilling_abwesenheit_zeitraeume()");
    expect(res.fields.map((f) => f.name)).toEqual(["konto", "von", "bis"]);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].konto).toBe(sub("lohn"));
    const text = J(res.rows);
    for (const wort of ["krank", "urlaub", "Krank", "Urlaub", GEHEIM, "Name erfunden", "lohn-bank", "genehmigt"]) expect(text).not.toContain(wort);
    // clé éteinte : rien
    await H.ohne(CLE);
    expect((await W.query("select * from public.zwilling_abwesenheit_zeitraeume()")).rows).toEqual([]);
    expect((await H.q("select public.zwilling_konto_abwesend($1, (now() at time zone 'Europe/Berlin')::date) r", [sub("lohn")]))[0].r).toBe(false);
  });
  it("l'absence approuvée déclenche la Vertretung ; l'écran ne dit jamais pourquoi", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    expect((await H.q("select public.zwilling_konto_abwesend($1, (now() at time zone 'Europe/Berlin')::date) r", [sub("lohn")]))[0].r).toBe(true);
    expect((await H.q("select public.zwilling_konto_abwesend($1, (now() at time zone 'Europe/Berlin')::date) r", [sub("qm")]))[0].r).toBe(false);
    const id = (await H.q("select id from public.zwilling_katalog where profile = '{lohn}' limit 1"))[0].id;
    expect((await H.als("chefin", "select public.zwilling_verteilung($1) r", [id])).empfang[0]).toMatchObject({ profil: "lohn", abwesend: true, ohne_vertretung: true });
    expect(await H.als("chefin", "select public.zwilling_vertretung_setzen('lohn', 'chefin') r")).toMatchObject({ vertretung: "chefin" });
    expect((await H.als("chefin", "select public.zwilling_verteilung($1) r", [id])).empfang[0].vertretung).toMatchObject({ profil: "chefin", konten: [sub("chefin")] });
    expect((await H.als("chefin", "select public.zwilling_katalog_stand() r")).vertreten).toEqual([{ profil: "lohn", durch: "chefin" }]);
    const lesen = await H.als("chefin", "select public.zwilling_katalog_lesen() r");
    expect(lesen.vertretungen.find((x) => x.profil === "lohn")).toMatchObject({ abwesend: true, vertretung: "chefin" });
    const text = J(lesen.vertretungen) + J(await H.als("chefin", "select public.zwilling_verteilung($1) r", [id]));
    for (const wort of ["krank", "urlaub", GEHEIM, "Name erfunden"]) expect(text).not.toContain(wort);
  });
});

describe("⑥ les destinataires d'une cloche", () => {
  it("la règle de zwilling_verteilung (profils + Vertretung du jour) ; au Mitarbeiter : les noms seuls ; ligne non rattachée : rien", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    // une ligne de cloche qui va au Lohn (absent, Vertretung chefin) : kraftstoff_lohnabzug (4446ee4961 → kraftstoff, lohn)
    const r = await H.als("ma", "select public.zwilling_glocke_ziele(array['9daa4470ca', '4446ee4961', '75626bf8d8', 'kaputt']) r");
    expect(r).toEqual({ "9daa4470ca": { profile: ["einsatzleiter"] }, "4446ee4961": { profile: ["chefin", "kraftstoff", "lohn"] } });
    const v = await H.als("chefin", "select public.zwilling_verteilung('4446ee4961') r");
    const ausV = new Set(v.empfang.flatMap((e) => [e.profil, ...(e.vertretung ? [e.vertretung.profil] : [])]));
    expect([...ausV].sort()).toEqual([...r["4446ee4961"].profile].sort());
    expect(J(r)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);   // au Mitarbeiter : aucun compte
  });
  it("PROFIL PRINCIPAL : au bureau, les comptes dont c'est le drole — jamais ceux qui ne l'ont qu'en droles", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    await H.q("update public.profiles set droles = $2::text[] where id = $1", [sub("master"), ["einsatzleiter", "kraftstoff", "lohn", "chefin"]]);
    const r = await H.als("lnb", "select public.zwilling_glocke_ziele(array['9daa4470ca', '4446ee4961']) r");
    expect(r["9daa4470ca"]).toEqual({ profile: ["einsatzleiter"], konten: [sub("einsatzleiter")] });
    expect([...r["4446ee4961"].konten].sort()).toEqual([sub("chefin"), sub("kraftstoff"), sub("lohn")].sort());   // lohn absent : sa Vertretung chefin en plus
    expect(J(r)).not.toContain(sub("master"));
  });
});

describe("⑦ les événements", () => {
  it("sans l'étape 8 : en plus ; avec : la ligne seule ; Krankmeldung et Arbeitsunfall : d'hier", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    await H.ohne(RUECK);
    const p = async (art) => (await H.q("select public.zwilling_ereignis_profile($1) r", [art]))[0].r;
    expect(await p("neuer_auftrag")).toEqual(["einsatzleiter", "statistiker", "fuhrpark", "material", "projektmanager", "unterkunft"]);
    await H.schalter({ [RUECK]: "an" });
    expect(await p("neuer_auftrag")).toEqual(["statistiker", "fuhrpark", "projektmanager"]);
    expect(await p("krankmeldung")).toEqual(["einsatzleiter", "lohn", "fahrgemeinschaft", "unterkunft", "lnb"]);
    expect(await p("arbeitsunfall")).toEqual(["chefin", "fuhrpark", "verwaltung", "einsatzleiter", "qm"]);
    expect(await p("planaenderung")).toEqual(["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projektmanager"]);
    expect(await p("gibtsnicht")).toBeNull();
    await H.ohne(RUECK);
  });
});

describe("⑧ inverse", () => {
  it("porte fermée, corps d'hier, rattachements gardés", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an" });
    await W.exec(INV);
    expect(await H.als("lohn", "select public.zwilling_glocke_ziele(array['9daa4470ca']) r")).toBe("42501");
    expect((await H.q("select public.zwilling_konto_abwesend($1, (now() at time zone 'Europe/Berlin')::date) r", [sub("lohn")]))[0].r).toBe(false);
    expect((await H.q("select public.zwilling_ereignis_profile('neuer_auftrag') r"))[0].r).toEqual(["projektmanager", "einsatzleiter", "material", "unterkunft"]);
    expect((await H.q("select count(*)::int n from public.zwilling_anker where art in ('glocke', 'ereignis')"))[0].n).toBe(140);
    expect((await H.q("select count(*)::int n from public.zwilling_katalog"))[0].n).toBe(1535);
  });
});
