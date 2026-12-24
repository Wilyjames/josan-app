// ============================================================
//  20261106140300 — glocke_meldungen porte LES DEUX MASQUES : m6
//  (anrufen-glocke 140200 : pas de Melder hors bureau) et ⑩ (droits-fuites
//  120500 : la cloche d'une pièce médicale cachée à qui ne lit pas le médical).
//
//  CE BANC EXIGE L'ARBRE FUSIONNÉ avec coord/droits-fuites (le décor
//  ../droits-fuites/_basis.js et 120000…120500). La base est jouée dans
//  l'ORDRE RÉEL DE LA PROD : 140200 (train 22), puis 120000…120500, puis 140300.
//   (i)  après 120500 seul, m6 a disparu (le constat) ; après 140300, les deux
//        masques sont là ; rejeu ×2 sans effet ;
//   (ii) le retour arrière de droits-fuites (082aefc7d : défaire 140300, puis
//        glocke_meldungen de 140200) retire ⑩ et GARDE m6 ; c'est le texte de
//        rollback-140300.sql ; joué TROP TÔT (120500 encore posé), ce texte
//        effacerait ⑩ — d'où sa règle.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { KONTEN, als, DF_ALLE } from "../droits-fuites/_basis.js";

const MIG = path.join(RACINE, "supabase", "migrations");
const A140200 = "20261106140200_anrufen_glocke_melder_vom_server.sql";
const Z140300 = "20261106140300_glocke_meldungen_zwei_masken.sql";
const A5_540200 = "20261223540200_eskalation_dokument_nennt_1223.sql";   // 23.12.2026 : redéfinit glocke_meldungen (les deux masques compris) ; elle demande droits-fuites, donc elle serait rejouée APRÈS 120500 et le constat ne se mesurerait plus — hors de ce monde, comme 140300 ; son banc : a5-mitteilungen/eskalation-dokument-nennt-pglite
const ROLLBACK_140300 = fs.readFileSync(path.join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "POSE-GLOCKE-140300", "rollback-140300.sql"), "utf8");
//  Le retour arrière de droits-fuites pour CETTE fonction (082aefc7d, en-tête de 120500 l.100) :
//  « 140300 posée ? la défaire d'abord » (⑩ de 120500 rejoué), puis glocke_meldungen de 20261106140200.
const ligne = (f, von, bis) => fs.readFileSync(path.join(MIG, f), "utf8").split("\n").slice(von - 1, bis).join("\n");
const DF_ZEHN = ligne("20261106120500_droits_fuites_b2_verwaltung_medizin.sql", 897, 930);
const DF_ZURUECK_140200 = ligne(A140200, 414, 450);

const VK = "state:verwaltung";
const ID = { med: "dok-ablauf:med-bert-g25:2026-10-01:abgelaufen", frei: "dok-ablauf:frei-anna-sipo:2027-03-01:30", notfall: "ma-meldung:zm-1:notfall" };
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const lesen = (name) => als(db, name, async () => Object.fromEntries((await q("select quelle_id, daten from public.glocke_meldungen(null)")).map((r) => [r.quelle_id, r.daten])));
const md5 = async () => (await q("select md5(prosrc) as m from pg_proc where proname = 'glocke_meldungen' and pronamespace = 'public'::regnamespace"))[0].m;

/** Les deux masques, lus comme l'app les lit. */
async function masken() {
  const lohn = await lesen("lohn");          // bureau, NON médical
  const verw = await lesen("verwaltung");    // bureau, médical
  const ma = await lesen("ma");              // pas un bureau
  return {
    medVerdeckt: !(ID.med in lohn) && (ID.frei in lohn) && (ID.med in verw),
    buero: lohn[ID.notfall] && lohn[ID.notfall].anrufen_ma === "anna-a",
    maOhneMelder: ID.notfall in ma ? !(ma[ID.notfall] && "anrufen_ma" in ma[ID.notfall]) : null,
    maSieht: ID.notfall in ma,
  };
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const L = migrationsListe();
  for (const f of DF_ALLE.concat([A140200, Z140300])) expect(L.map((x) => path.basename(x)), `l'arbre fusionné porte ${f}`).toContain(f);
  const nom = (x) => path.basename(x);
  const avant = L.filter((x) => !DF_ALLE.includes(nom(x)) && nom(x) !== Z140300 && nom(x) !== A5_540200);
  const nachDf = []; for (const f of avant) { await db.exec("begin"); try { await spielen(db, f); await db.exec("commit"); } catch { await db.exec("rollback"); nachDf.push(f); } }   // … 140200 (train 22) ; INVENTAIRE ZÉRO (A.t32, décision A.chef-train) : une migration qui dépend de DF (ex. 304200 → verlauf_med_verdeckt) n'y tient pas encore : annulée entière, rejouée APRÈS DF
  for (const f of DF_ALLE) await spielen(db, L.find((x) => nom(x) === f)); for (const f of nachDf) await spielen(db, f);   // droits-fuites, puis ce qui en dépend, dans l'ordre des numéros (sans filet : doit passer)
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(RACINE, "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const [name, k] of Object.entries(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@zm.test`]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, `${name}@zm.test`, k.role, k.drole || null, k.maId || null, k.name || null]);
  }
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "anna-a" }, { id: "bert-b", name: "bert-b" }] });
  await setzen(VK, {
    dokumentTypen: [{ id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch" }, { id: "t-sipo", name: "SiPo-Schein", kategorie: "schein" }],
    maDokumente: [{ id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25", ablaufAm: "2026-10-01" },
      { id: "frei-anna-sipo", mitarbeiterId: "anna-a", typId: "t-sipo", ablaufAm: "2027-03-01" }],
  });
  const S = (n) => KONTEN[n].sub;
  await db.exec("set session_replication_role = replica");
  const ein = (emp, an, typ, qid, daten) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id, daten)
    values ($1, $2, $3, 'wichtig', 't', 't', $4, $5, $6::jsonb)`, [emp, an, typ, qid, S("verwaltung"), daten ? JSON.stringify(daten) : null]);
  await ein(S("verwaltung"), "dispo:verwaltung", "dokument_ablauf", ID.med, null);
  await ein(S("verwaltung"), "dispo:verwaltung", "dokument_ablauf", ID.frei, null);
  await ein(S("lohn"), "dispo", "ma_notfall", ID.notfall, { anrufen_ma: "anna-a", ort: "B03" });
  await db.exec("set session_replication_role = origin");
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe("140300 · (i) l'ordre réel : 140200 → 120500 → 140300", () => {
  it("le décor lit : la MA voit l'avis Notfall (sinon m6 ne serait pas mesurable)", async () => {
    expect((await masken()).maSieht).toBe(true);
  });

  it("après 120500 SEUL : ⑩ est là, m6 a disparu (la MA lit le Melder) — le constat", async () => {
    const m = await masken();
    expect(m.medVerdeckt).toBe(true);
    expect(m.buero).toBe(true);
    expect(m.maOhneMelder).toBe(false);
  });

  it("après 140300 : les DEUX masques ; rejeu ×2 : rien ne bouge", async () => {
    await spielen(db, Z140300);
    const m1 = await md5();
    expect(await masken()).toEqual({ medVerdeckt: true, buero: true, maOhneMelder: true, maSieht: true });
    await spielen(db, Z140300);
    await spielen(db, Z140300);
    expect(await md5()).toBe(m1);
    expect(await masken()).toEqual({ medVerdeckt: true, buero: true, maOhneMelder: true, maSieht: true });
    const r = (await q("select has_function_privilege('anon', 'public.glocke_meldungen(text[])', 'execute') a, has_function_privilege('authenticated', 'public.glocke_meldungen(text[])', 'execute') b, (select proconfig::text from pg_proc where proname = 'glocke_meldungen' and pronamespace = 'public'::regnamespace) c"))[0];
    expect(r).toEqual({ a: false, b: true, c: '{"search_path=\\"\\""}' });
  });
});

describe("140300 · la garde", () => {
  it("sans 120500 (glocke_med_verdeckt absente), la POSE échoue en le disant, et la fonction en place ne bouge pas", async () => {
    const vor = await md5();
    await db.exec("begin");
    try {
      await db.exec("drop function public.glocke_med_verdeckt(text, text)");
      let fehler = "";
      try { await spielen(db, Z140300); } catch (e) { fehler = String(e.message || e); }
      expect(fehler).toContain("exige 20261106120500");
    } finally { await db.exec("rollback"); }
    expect(await md5()).toBe(vor);
  });
});

describe("140300 · (ii) les retours arrière (droits-fuites 082aefc7d)", () => {
  it("rollback-140300.sql joué TROP TÔT (120500 posé) efface ⑩ : il n'est pas le retour de 140300 seul", async () => {
    await db.exec("begin");
    try {
      await db.exec(ROLLBACK_140300.replace(/^begin;$/m, "").replace(/^commit;$/m, ""));
      expect((await masken()).medVerdeckt).toBe(false);
    } finally { await db.exec("rollback"); }
    expect((await masken()).medVerdeckt).toBe(true);
  });

  it("défaire 140300 SEUL (⑩ de 120500 rejoué) : ⑩ reste, m6 se perd (mineur, déclaré)", async () => {
    await db.exec("begin");
    try {
      await db.exec(DF_ZEHN);
      const m = await masken();
      expect(m.medVerdeckt).toBe(true);
      expect(m.maOhneMelder).toBe(false);
    } finally { await db.exec("rollback"); }
  });

  it("le retour de droits-fuites (082aefc7d : défaire 140300, puis glocke_meldungen de 140200) : ⑩ part, m6 RESTE ; c'est le texte de rollback-140300.sql", async () => {
    expect(DF_ZURUECK_140200.trim(), "le retour de droits-fuites rejoue exactement la fonction de rollback-140300.sql")
      .toBe(ROLLBACK_140300.split("\n").filter((l) => !/^--|^begin;$|^commit;$/.test(l)).join("\n").trim());
    await db.exec(DF_ZEHN);                 // défaire 140300 d'abord
    await db.exec(DF_ZURUECK_140200);       // puis le retour de 120500 pour cette fonction
    const nach = await masken();
    expect(nach.medVerdeckt, "⑩ retiré (voulu par le retour de droits-fuites)").toBe(false);
    expect(nach.maOhneMelder, "m6 reste").toBe(true);
    expect(nach.buero).toBe(true);
  });
});
