// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv · 20261108250900 — le numéro lisible
//  KA-<n> d'une Kraftstoff-Anfrage, attribué par le SERVEUR à côté de la valeur
//  (table kraftstoff_anfrage_nummern, trigger AFTER, RPC de lecture dédiée).
//  Monde complet ; la clé state:fuelreq EXISTE avant la migration (comme en
//  Production) : ses demandes d'avant ne sont jamais numérotées. DONNÉES INVENTÉES.
//   ① la demande neuve reçoit un numéro ; la valeur reste ZEICHENGLEICH
//   ② deux neuves dans une écriture : deux numéros distincts qui se suivent
//   ③ concurrence : deux appareils sur la même version → un seul passe, l'autre
//     relit et prend le suivant ; un numéro tiré dans une transaction annulée
//     n'est jamais rendu ; la même demande ne reçoit jamais deux numéros
//   ④ une réécriture ne renumérote pas ; une demande retirée garde son numéro ;
//     une demande d'avant reste sans numéro (aucun rattrapage)
//   ⑤ la lecture : MA A ne lit que les siennes (pas celles de MA B) ; Dispo et
//     Kraftstoff lisent tout ; Testkonto, inactif, sans session : rien
//   ⑥ les droits : table fermée (RLS sans policy, aucun privilège), séquences et
//     fonction de trigger fermées ; la RPC à authenticated seulement
//  Contre-preuves (KAN_MUTANT) : W trigger qui réécrit la valeur → ① ;
//  M max()+1 au lieu de la séquence → ③ ; R rattrapage (demande d'avant
//  numérotée) → ④ ; E filtre maId ôté → ⑤ ; T Testkonto admis → ⑤ ; D la démo tire la séquence prod → ⑦ ;
//  B garde lesbar ôtée → ⑧ ; A garde aktiv ôtée → ⑨ ; O ordre inversé → ⑩ ;
//  G ancienne valeur illisible traitée comme vide → ⑪ ;
//  0 trigger ôté → ①②③⑤.
//   ⑧ un profil actif sans droit sur state:fuelreq ne lit rien ; ⑨ un MA inactif ne lit rien ;
//   ⑩ plusieurs neuves : l'ordre du tableau ; ⑪ ancienne valeur illisible : aucun rattrapage
//   ⑦ (écart validé par B) demo: a sa séquence : un numéro démo n'avance pas la
//     séquence prod ; nummer unique PAR quelle (23505 dans la même quelle)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261108250900";
const MA1 = "00000000-0000-4000-8000-0000000e9001";
const MA2 = "00000000-0000-4000-8000-0000000e9002";
const DISPO = "00000000-0000-4000-8000-0000000e9d01";
const KF = "00000000-0000-4000-8000-0000000e9d02";
const TEST = "00000000-0000-4000-8000-0000000e9d03";
const AUS = "00000000-0000-4000-8000-0000000e9d04";
const UKP = "00000000-0000-4000-8000-0000000e9d05";   // Dispo active, sans droit de lire state:fuelreq (drole unterkunft)
const MA3 = "00000000-0000-4000-8000-0000000e9003";   // MA INACTIF
const FN = "public.kraftstoff_anfrage_nummer_vergeben()";
const LESEN = "public.kraftstoff_anfrage_nummern_lesen(text[])";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const FUELREQ = { anfragen: [
  { id: "ka-alt", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },
  { id: "ka-bert", maId: "m-2", name: "Bert Beispiel", status: "eingereicht" }],
  transaktionen: [], belege: [], chats: [], bewegungen: [], lohnabzuege: [], rueckzahlungen: [], konten: {}, verbrauchRegeln: {} };
const neu = (id, extra = {}) => ({ id, maId: "m-1", name: "Anna Muster", status: "eingereicht", ...extra });

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fang = async (f) => { try { await f(); return null; } catch (e) { return String(e.message); } };
const maLiest = (wer = MA1) => als(wer, async () => { const [{ r }] = await q("select public.app_state_eigen_lesen('state:fuelreq') r"); return { w: JSON.parse(r.value), version: r.version }; });
const maSchreibt = (f, gelesen = null, wer = MA1) => fang(async () => {
  const g = gelesen || await maLiest(wer);
  await als(wer, () => q("select public.app_state_eigen_schreiben('state:fuelreq', $1, $2)", [JSON.stringify(f(g.w)), g.version]));
});
const maDepose = (a, wer = MA1) => maSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, a] }), null, wer);
/** La Disposition écrit la clé entière ; rend le texte envoyé. */
const dispoSchreibt = async (f) => {
  const [{ value }] = await q("select value from public.app_state where key = 'state:fuelreq'");
  const text = JSON.stringify(f(JSON.parse(value)));
  await als(DISPO, () => q("update public.app_state set value = $1 where key = 'state:fuelreq'", [text]));
  return text;
};
const nr = async (id) => { const r = await q("select nummer from public.kraftstoff_anfrage_nummern where quelle = 'state:fuelreq' and anfrage_id = $1", [id]); return r.length ? Number(r[0].nummer) : null; };
const lesen = (wer, ids) => als(wer, async () => (await q(`select anfrage_id, nummer from ${LESEN.replace("(text[])", "")}($1::text[])`, [ids])));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  for (const f of alle.filter((f) => f.split("_")[0] < MIG)) await spielen(db, f);
  // la clé existe AVANT la migration, comme en Production
  await q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FUELREQ)]);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // les droits de table par défaut de Supabase existent AVANT la migration (comme en Production) : elle les retire
  await supabaseTischrechte(db);
  for (const f of alle.filter((f) => f.split("_")[0] >= MIG)) await spielen(db, f);
  await q("insert into public.mitarbeiter (source_key, name) values ('m-1', 'Anna Muster'), ('m-2', 'Bert Beispiel')");
  await q(`insert into auth.users (id, email) values ($1, 'anna@kan.test'), ($2, 'bert@kan.test'), ($3, 'dispo@kan.test'),
    ($4, 'kf@kan.test'), ($5, 'probe@josan-test.invalid'), ($6, 'aus@kan.test')`, [MA1, MA2, DISPO, KF, TEST, AUS]);
  await q(`insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values
    ($1, 'anna@kan.test', 'mitarbeiter', 'm-1', 'Anna Muster', true), ($2, 'bert@kan.test', 'mitarbeiter', 'm-2', 'Bert Beispiel', true)`, [MA1, MA2]);
  await q(`insert into public.profiles (id, email, role, drole, name, aktiv) values
    ($1, 'dispo@kan.test', 'disposition', 'master', 'Dora Dispo', true), ($2, 'kf@kan.test', 'disposition', 'kraftstoff', 'Karl Kraft', true),
    ($3, 'probe@josan-test.invalid', 'disposition', 'master', 'Test Konto', true), ($4, 'aus@kan.test', 'disposition', 'master', 'Alt Konto', false)`, [DISPO, KF, TEST, AUS]);
  await q("insert into auth.users (id, email) values ($1, 'uk@kan.test'), ($2, 'cem@kan.test')", [UKP, MA3]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'uk@kan.test', 'disposition', 'unterkunft', 'Uta Unterkunft', true)", [UKP]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'cem@kan.test', 'mitarbeiter', 'm-3', 'Cem Alt', false)", [MA3]);
  const mutant = async (fn, alt, neuText) => {
    const src = (await q(`select pg_get_functiondef('${fn}'::regprocedure) d`))[0].d;
    const m = src.split(alt).join(neuText); if (m === src) throw new Error("Mutant : motif introuvable " + alt); await db.exec(m);
  };
  const M = process.env.KAN_MUTANT;
  if (M === "0") await q("drop trigger if exists trg_95k_kraftstoff_anfrage_nummer on public.app_state");
  if (M === "W") await db.exec(`create function public._kan_mutant_w() returns trigger language plpgsql as $$
    begin new.value := (new.value::jsonb || '{"nummernStand": 1}'::jsonb)::text; return new; end $$;
    create trigger trg_18w_kan_mutant before insert or update on public.app_state for each row when (new.key = 'state:fuelreq') execute function public._kan_mutant_w();`);
  if (M === "M") await mutant(FN, "nextval('public.kraftstoff_anfrage_nummer')",
    "(select coalesce(max(k.nummer), 0) + 1 from public.kraftstoff_anfrage_nummern k where k.quelle = new.key)");
  if (M === "R") await mutant(FN, "and not exists (select 1 from jsonb_array_elements(case", "and true or not exists (select 1 from jsonb_array_elements(case");
  if (M === "D") await mutant(FN, "nextval('public.kraftstoff_anfrage_nummer_demo')", "nextval('public.kraftstoff_anfrage_nummer')");
  // C.rel-trig (lf06) / C.aud-droits (lyj7) : B lesbar, A MA inactif, G ancienne valeur illisible ; B (f8i8) : l'ordre
  if (M === "B") await mutant(LESEN, "  if not public.app_state_lesbar('state:fuelreq') then return; end if;\n", "");
  if (M === "A") await mutant(LESEN, "v_p.aktiv is not true or ", "");
  if (M === "G") await mutant(FN, "begin v_alt := old.value::jsonb; exception when others then return null; end;", "begin v_alt := old.value::jsonb; exception when others then v_alt := null; end;");
  if (M === "O") await mutant(FN, "order by x.i\n", "order by x.i desc\n");
  if (M === "E") await mutant(LESEN, "\n                        and a.e ->> 'maId' = v_p.mitarbeiter_id", "");
  if (M === "T") await mutant(LESEN, " or public.ist_testkonto(v_p.email)", "");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("250900 · KA-<n> — attribué par le serveur, à côté de la valeur", () => {
  it("① la demande neuve reçoit un numéro, et la valeur reste zeichengleich", async () => {
    expect(await maDepose(neu("ka-1"))).toBeNull();
    expect(Number.isInteger(await nr("ka-1")), "numéro posé").toBe(true);
    const text = await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-z", { maId: "m-2" })] }));
    const [{ value }] = await q("select value from public.app_state where key = 'state:fuelreq'");
    expect(value, "la valeur est celle du client, au caractère près").toBe(text);
    expect(value).not.toMatch(/nummer/);
    expect(Number.isInteger(await nr("ka-z"))).toBe(true);
  });

  it("② deux neuves dans une écriture : deux numéros distincts qui se suivent", async () => {
    await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-2", { maId: "m-2" }), neu("ka-3", { maId: "m-2" })] }));
    const [a, b] = [await nr("ka-2"), await nr("ka-3")];
    expect([Number.isInteger(a), b]).toEqual([true, a + 1]);
  });

  it("③ concurrence : même version → un seul passe ; numéro d'une transaction annulée jamais rendu ; jamais deux numéros", async () => {
    const g1 = await maLiest(); const g2 = await maLiest();
    expect(await maSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-c1")] }), g1)).toBeNull();
    expect(await maSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-c2")] }), g2), "version périmée").not.toBeNull();
    expect(await nr("ka-c2")).toBeNull();
    expect(await maDepose(neu("ka-c2")), "relu, il passe").toBeNull();
    const [c1, c2] = [await nr("ka-c1"), await nr("ka-c2")];
    expect([Number.isInteger(c1), c2]).toEqual([true, c1 + 1]);
    // une transaction tire un numéro puis s'annule : il n'est pas rendu
    await db.exec("begin");
    await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-r", { maId: "m-2" })] }));
    expect(await nr("ka-r")).toBe(c2 + 1);
    await db.exec("rollback");
    expect(await nr("ka-r")).toBeNull();
    expect(await maDepose(neu("ka-c3"))).toBeNull();
    expect(await nr("ka-c3"), "le numéro annulé n'est pas rendu").toBe(c2 + 2);
    const [{ n, d }] = await q("select count(*)::int n, count(distinct nummer)::int d from public.kraftstoff_anfrage_nummern where quelle = 'state:fuelreq'");
    expect(d).toBe(n);
  });

  it("④ une réécriture ne renumérote pas ; une demande retirée garde son numéro ; une demande d'avant reste sans numéro", async () => {
    const vorher = await q("select anfrage_id, nummer from public.kraftstoff_anfrage_nummern order by 1");
    await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen].reverse().map((a) => ({ ...a, status: a.status === "eingereicht" ? "angenommen" : a.status })) }));
    expect(await q("select anfrage_id, nummer from public.kraftstoff_anfrage_nummern order by 1")).toEqual(vorher);
    const c1 = await nr("ka-c1");
    await dispoSchreibt((w) => ({ ...w, anfragen: w.anfragen.filter((a) => a.id !== "ka-c1") }));
    expect(await nr("ka-c1"), "retirée : le numéro reste").toBe(c1);
    await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-c1")] }));
    expect(await nr("ka-c1"), "remise : le même numéro").toBe(c1);
    expect(await nr("ka-alt"), "demande d'avant : aucun rattrapage").toBeNull();
    expect(await nr("ka-bert")).toBeNull();
  });

  it("⑤ la lecture : le MA les siennes, Dispo et Kraftstoff tout ; Testkonto, inactif, sans session : rien", async () => {
    const ids = ["ka-1", "ka-z", "ka-2", "ka-alt", "ka-inconnu"];
    const anna = await lesen(MA1, ids);
    expect(anna.map((x) => x.anfrage_id), "MA A : seulement ka-1").toEqual(["ka-1"]);
    expect(anna[0].nummer).toBe("KA-" + (await nr("ka-1")));
    expect((await lesen(MA2, ["ka-1"])).length, "MA B ne lit pas le numéro de MA A").toBe(0);
    expect((await lesen(MA2, ids)).map((x) => x.anfrage_id).sort(), "MA B : les siennes").toEqual(["ka-2", "ka-z"]);
    for (const wer of [DISPO, KF])
      expect((await lesen(wer, ids)).map((x) => x.anfrage_id).sort(), wer).toEqual(["ka-1", "ka-2", "ka-z"]);
    expect((await lesen(TEST, ids)).length, "Testkonto : rien").toBe(0);
    expect((await lesen(AUS, ids)).length, "inactif : rien").toBe(0);
    await db.exec("set role anon");
    let c = null; try { await q(`select * from public.kraftstoff_anfrage_nummern_lesen($1::text[])`, [ids]); } catch (e) { c = e.code; }
    await db.exec("reset role");
    expect(c, "anon").toBe("42501");
  });

  it("⑥ les droits : table, séquences et trigger fermés ; la RPC à authenticated seulement", async () => {
    for (const r of ["anon", "authenticated", "service_role"]) {
      for (const p of ["select", "insert", "update", "delete"])
        expect((await q("select has_table_privilege($1, 'public.kraftstoff_anfrage_nummern', $2) v", [r, p]))[0].v, `${r} ${p}`).toBe(false);
      for (const s of ["public.kraftstoff_anfrage_nummer", "public.kraftstoff_anfrage_nummer_demo"])
        expect((await q("select has_sequence_privilege($1, $2, 'usage') or has_sequence_privilege($1, $2, 'update') v", [r, s]))[0].v, `${r} ${s}`).toBe(false);
      expect((await q("select has_function_privilege($1, $2, 'execute') v", [r, FN]))[0].v, `${r} trigger`).toBe(false);
      expect((await q("select has_function_privilege($1, $2, 'execute') v", [r, LESEN]))[0].v, `${r} lesen`).toBe(r === "authenticated");
    }
    const [{ rls, pol }] = await q("select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = 'kraftstoff_anfrage_nummern') pol from pg_class c where c.oid = 'public.kraftstoff_anfrage_nummern'::regclass");
    expect({ rls, pol }).toEqual({ rls: true, pol: 0 });
    expect((await als(MA1, () => fang(() => q("select * from public.kraftstoff_anfrage_nummern")))) ?? "").toMatch(/permission denied/);
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'kraftstoff_anfrage_nummern'"))[0].klasse).toBe("betrieb");
  });

  it("⑦ (écart validé par B) le monde démo a sa séquence : il n'avance pas celle de la prod ; nummer unique PAR quelle", async () => {
    const [{ last_value: prodVorher, is_called: aufgerufen }] = await q("select last_value, is_called from public.kraftstoff_anfrage_nummer");
    await q("insert into public.app_state (key, value, version) values ('demo:state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FUELREQ)]);
    const [{ value }] = await q("select value from public.app_state where key = 'demo:state:fuelreq'");
    const w = JSON.parse(value);
    await als(DISPO, () => q("update public.app_state set value = $1 where key = 'demo:state:fuelreq'",
      [JSON.stringify({ ...w, anfragen: [...w.anfragen, neu("ka-d1"), neu("ka-d2")] })]));
    const demo = await q("select anfrage_id, nummer::int n from public.kraftstoff_anfrage_nummern where quelle = 'demo:state:fuelreq' and anfrage_id like 'ka-d%' order by 1");
    expect(demo.map((x) => x.anfrage_id)).toEqual(["ka-d1", "ka-d2"]);
    expect(demo[1].n).toBe(demo[0].n + 1);
    const [{ last_value: prodNachher, is_called: aufgerufen2 }] = await q("select last_value, is_called from public.kraftstoff_anfrage_nummer");
    expect([prodNachher, aufgerufen2], "la séquence prod n'a pas bougé").toEqual([prodVorher, aufgerufen]);
    // le même nummer peut exister dans les deux quelle ; jamais deux fois dans la même
    const [{ x }] = await q("select max(nummer)::int + 100 x from public.kraftstoff_anfrage_nummern");
    await q("insert into public.kraftstoff_anfrage_nummern (quelle, anfrage_id, nummer) values ('demo:state:fuelreq', 'ka-dx', $1), ('state:fuelreq', 'ka-px', $1)", [x]);
    let c = null; try { await q("insert into public.kraftstoff_anfrage_nummern (quelle, anfrage_id, nummer) values ('state:fuelreq', 'ka-py', $1)", [x]); } catch (e) { c = e.code; }
    expect(c, "unique (quelle, nummer)").toBe("23505");
    // la RPC ne sert que la prod
    expect((await lesen(DISPO, ["ka-d1", "ka-d2"])).length).toBe(0);
  });

  it("⑧ (B) un profil actif, non MA, SANS droit de lire state:fuelreq ne reçoit rien", async () => {
    expect((await als(UKP, () => q("select public.app_state_lesbar('state:fuelreq') v")))[0].v, "le témoin : pas de droit").toBe(false);
    expect((await lesen(UKP, ["ka-1", "ka-z", "ka-2"])).length).toBe(0);
  });

  it("⑨ (A) un MA INACTIF ne reçoit rien, même ses propres numéros", async () => {
    await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-m3", { maId: "m-3", name: "Cem Alt" })] }));
    expect(Number.isInteger(await nr("ka-m3")), "sa demande est numérotée").toBe(true);
    expect((await lesen(MA3, ["ka-m3"])).length).toBe(0);
  });

  it("⑩ (décision B) plusieurs neuves dans une écriture : numérotées dans l'ORDRE DU TABLEAU", async () => {
    await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-o9", { maId: "m-2" }), neu("ka-o1", { maId: "m-2" }), neu("ka-o5", { maId: "m-2" })] }));
    const [a, b, c] = [await nr("ka-o9"), await nr("ka-o1"), await nr("ka-o5")];
    expect([b - a, c - a], "ka-o9 (1er) → n, ka-o1 (2e) → n+1, ka-o5 (3e) → n+2").toEqual([1, 2]);
  });

  it("⑪ (G) ancienne valeur illisible : l'écriture suivante ne numérote rien (aucun rattrapage)", async () => {
    const [{ value: vorher }] = await q("select value from public.app_state where key = 'state:fuelreq'");
    await q("update public.app_state set value = '{kaputt' where key = 'state:fuelreq'");
    await q("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify({ ...FUELREQ, anfragen: [...FUELREQ.anfragen, neu("ka-x")] })]);
    expect(await nr("ka-x"), "ka-x sans numéro").toBeNull();
    expect(await nr("ka-alt"), "ka-alt sans numéro").toBeNull();
    await q("update public.app_state set value = $1 where key = 'state:fuelreq'", [vorher]);
  });
});
