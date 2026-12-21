// ============================================================
//  T38 · R16 (DB-Verpflichtungserklärung, M10/M11 « auf Verlangen vorlegen ») — M2.fautes-serveur, 12.11.2026.
//  « un profil de lecture seule, limité dans le temps et journalisé, pour un auditeur ou un donneur d'ordre »
//  (docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:123). Constat : src/lib/audit/db-anforderungen.js:249/:279.
//  Périmètre v1 validé par M2 (08:46Z), serveur seul, derrière read_from["db:pflichten"] = "ein" :
//   (a) public.pruefer_zugang, ajout seul (le retrait est une ligne « widerruf », jamais un DELETE) ;
//   (b) pruefer_zugang_erteilen / _widerrufen, config.write seul, 30 jours au plus (borné au serveur), journalisés ;
//   (c) un compte au Prüfer-Zugang actif n'écrit rien dans app_state (v1 ; les portes des tables : paquet suivant) — AUS : aucun effet ;
//   (d) pruefer_lesen(familie, von, bis) : seulement les familles du umfang, dans la durée ; chaque appel journalisé.
//  Monde : TOUTES les migrations de l'arbre. Sans la migration R16, ①…⑨ sont ROUGES ; avec, tout est vert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";

const uid = (i) => `00000000-0000-4000-8000-0000000f3b${String(i).padStart(2, "0")}`;
const GF = uid(1), PRUEFER = uid(2), VERW = uid(3), ANDERER = uid(4);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };
const schalter = async (an) => {
  if (an) await q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('db:pflichten', 'ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  else await q("update public.app_config set value = value - 'db:pflichten' where key = 'read_from'");
};
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const erteilen = (wer, rolle, profil, umfang, tage, grund = "DB-Audit Los 7") => als(wer, rolle, async () =>
  (await q("select public.pruefer_zugang_erteilen($1::uuid, $2::text[], now() + make_interval(days => $3), $4) id", [profil, umfang, tage, grund]))[0].id);
const lesen = (wer, rolle, familie) => als(wer, rolle, async () =>
  (await q("select public.pruefer_lesen($1, now() - interval '1 day', now() + interval '1 day') r", [familie]))[0].r);
/** Écriture app_state sous la session (UPDATE réel) ; true = écrit. Rien ne reste. */
async function schreibt(sub, rolle, key) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await db.query("update public.app_state set value = value where key = $1 returning key", [key]);
    return r.rows.length === 1;
  } catch { return false; } finally { await db.exec("rollback"); }
}
const journal = async (typ) => (await q("select count(*)::int n from public.event_log where typ = $1", [typ]))[0].n;

beforeAll(async () => {
  db = await r32Base();
  for (const [id, mail, drole] of [[GF, "gf", "chefin"], [PRUEFER, "pruefer", "verwaltung"], [VERW, "verw", "verwaltung"], [ANDERER, "anderer", "verwaltung"]]) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `${mail}.t38r16@test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true) on conflict (id) do nothing", [id, `${mail}.t38r16@test`, drole]);
  }
  await q("insert into public.app_state (key, value, version) values ('state:verwaltung', '{}', 1) on conflict (key) do nothing");   // la Verwaltung l'écrit aujourd'hui (sonde 12.11)
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T38 · R16 · Prüfer-Zugang : lecture seule, limitée dans le temps, journalisée", () => {
  it("① la porte existe : table pruefer_zugang et RPC erteilen / widerrufen / lesen", async () => {
    expect((await q("select to_regclass('public.pruefer_zugang') is not null r"))[0].r).toBe(true);
    for (const sig of ["public.pruefer_zugang_erteilen(uuid,text[],timestamptz,text)", "public.pruefer_zugang_widerrufen(uuid,text)", "public.pruefer_lesen(text,timestamptz,timestamptz)"])
      expect((await q("select to_regprocedure($1) is not null r", [sig]))[0].r, sig).toBe(true);
  });

  it("② EIN : la GF accorde (journalisé) ; la Verwaltung ne peut pas ; plus de 30 jours refusé ; sans motif refusé", async () => {
    await schalter(true);
    const vor = await journal("pruefer.zugang_erteilt");
    const id = await erteilen(GF, "geschaeftsfuehrung", PRUEFER, ["verlauf", "ln"], 7);
    expect(id).toBeTruthy();
    expect(await journal("pruefer.zugang_erteilt")).toBe(vor + 1);
    expect(await fehler(erteilen(VERW, "verwaltung", ANDERER, ["verlauf"], 7)), "Verwaltung").not.toBeNull();
    expect(await fehler(erteilen(GF, "geschaeftsfuehrung", ANDERER, ["verlauf"], 31)), "31 jours").not.toBeNull();
    expect(await fehler(erteilen(GF, "geschaeftsfuehrung", ANDERER, ["verlauf"], 7, "  ")), "sans motif").not.toBeNull();
    expect(await fehler(erteilen(GF, "geschaeftsfuehrung", ANDERER, ["lohn"], 7)), "famille inconnue").not.toBeNull();
  });

  it("③ (d) le Prüfer lit les familles de son umfang ; chaque lecture est journalisée", async () => {
    await schalter(true);
    const vor = await journal("pruefer.gelesen");
    const r = await lesen(PRUEFER, "verwaltung", "verlauf");
    expect(r).toMatchObject({ familie: "verlauf" });
    expect(Array.isArray(r.zeilen)).toBe(true);
    await lesen(PRUEFER, "verwaltung", "ln");
    expect(await journal("pruefer.gelesen")).toBe(vor + 2);
  });

  it("④ (d) une famille HORS umfang est refusée ; un compte sans accès est refusé", async () => {
    await schalter(true);
    expect(await fehler(lesen(PRUEFER, "verwaltung", "kette")), "hors umfang").not.toBeNull();
    expect(await fehler(lesen(ANDERER, "verwaltung", "verlauf")), "sans accès").not.toBeNull();
  });

  it("⑤ (c) EIN : le compte au Prüfer-Zugang actif n'écrit rien ; un autre compte du même rôle écrit", async () => {
    await schalter(true);
    expect(await schreibt(PRUEFER, "verwaltung", "state:verwaltung"), "Prüfer").toBe(false);
    expect(await schreibt(VERW, "verwaltung", "state:verwaltung"), "témoin Verwaltung").toBe(true);
  });

  it("⑥ (c) AUS : aucun effet — le même compte écrit comme aujourd'hui", async () => {
    await schalter(false);
    expect(await schreibt(PRUEFER, "verwaltung", "state:verwaltung")).toBe(true);
  });

  it("⑦ AUS : la porte est fermée (accorder, lire)", async () => {
    await schalter(false);
    expect(await fehler(erteilen(GF, "geschaeftsfuehrung", ANDERER, ["verlauf"], 7))).not.toBeNull();
    expect(await fehler(lesen(PRUEFER, "verwaltung", "verlauf"))).not.toBeNull();
  });

  it("⑧ widerruf : une LIGNE de plus (aucun DELETE), journalisée ; ensuite plus de lecture, l'écriture revient", async () => {
    await schalter(true);
    const id = (await q("select id from public.pruefer_zugang where profil_id = $1 and art = 'erteilt' order by erteilt_am desc limit 1", [PRUEFER]))[0].id;
    const n = (await q("select count(*)::int n from public.pruefer_zugang"))[0].n;
    const vor = await journal("pruefer.zugang_widerrufen");
    await als(GF, "geschaeftsfuehrung", () => q("select public.pruefer_zugang_widerrufen($1, 'Audit beendet')", [id]));
    expect((await q("select count(*)::int n from public.pruefer_zugang"))[0].n).toBe(n + 1);
    expect(await journal("pruefer.zugang_widerrufen")).toBe(vor + 1);
    expect(await fehler(lesen(PRUEFER, "verwaltung", "verlauf"))).not.toBeNull();
    expect(await schreibt(PRUEFER, "verwaltung", "state:verwaltung")).toBe(true);
  });

  it("⑨ ajout seul : pruefer_zugang ne se modifie ni ne se vide ; aucun client n'y écrit directement", async () => {
    expect(await fehler(q("update public.pruefer_zugang set gueltig_bis = now() + interval '1 year'"))).not.toBeNull();
    expect(await fehler(q("delete from public.pruefer_zugang"))).not.toBeNull();
    expect(await fehler(q("truncate public.pruefer_zugang"))).not.toBeNull();
    expect(await fehler(als(GF, "geschaeftsfuehrung", () => q("insert into public.pruefer_zugang (profil_id, umfang, gueltig_bis, grund) values ($1, array['verlauf'], now() + interval '1 day', 'x')", [ANDERER])))).not.toBeNull();
  });

  it("⑩ un accès échu ne vaut plus (borne de temps au serveur)", async () => {
    await schalter(true);
    await erteilen(GF, "geschaeftsfuehrung", ANDERER, ["verlauf"], 1);
    expect((await lesen(ANDERER, "verwaltung", "verlauf")).familie).toBe("verlauf");
    // la borne se juge à now() : on rejoue la lecture « dans deux jours » par une transaction à horloge avancée
    const echu = await als(ANDERER, "verwaltung", async () =>
      (await q("select public.pruefer_aktiv_umfang($1::uuid, now() + interval '2 days') u", [ANDERER]))[0].u);
    expect(echu == null || echu.length === 0).toBe(true);
  });
});
