// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv · 20261108250900 — le numéro lisible
//  KA-<n> d'une Kraftstoff-Anfrage, posé par le serveur à la création.
//  Monde complet, chemin du client (MA : app_state_eigen_lesen puis
//  app_state_eigen_schreiben ; Disposition : l'écriture de la clé). DONNÉES INVENTÉES.
//   ① la demande neuve reçoit KA-<n> (MA et Disposition), le MA la relit avec ;
//     deux neuves dans une écriture : deux numéros qui se suivent
//   ② le client ne choisit, ne modifie ni n'efface nummer (22023) — MA et
//     Disposition ; une demande d'avant (sans numéro) reste sans numéro
//   ③ une copie de la Disposition qui OMET nummer le retrouve ; celle du MA est
//     refusée par sa schreibregel (le reste égal) : il relit, le numéro reste
//   ④ concurrence : deux clients sur la même version → un seul passe, l'autre
//     relit et prend le numéro suivant ; un numéro tiré dans une transaction
//     annulée, ou celui d'une demande retirée, n'est JAMAIS rendu
//   ⑤ hors session client (semis) : rien n'est posé ; demo: a son compteur
//   ⑥ personne n'exécute la fonction ni ne tire la séquence
//  Contre-preuves : KAN_MUTANT=1 trigger ôté → ①②③④⑤ ; 2 max()+1 au lieu de la
//  séquence → ④ ; 3 nummer modifiable → ② ; 4 nummer choisi accepté → ② ;
//  5 nummer omis non reposé → ③.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000e9001";
const DISPO = "00000000-0000-4000-8000-0000000e9d01";
const FN = "public.kraftstoff_anfrage_nummer_setzen()";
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
const zuruecksetzen = (key = "state:fuelreq") => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [key, JSON.stringify(FUELREQ)]);
let letzterCode = null;
const fang = async (f) => { letzterCode = null; try { await f(); return null; } catch (e) { letzterCode = e.code; return String(e.message); } };
/** Ce que le MA lit (sa part) : { w, version }. */
const maLiest = () => als(MA1, async () => { const [{ r }] = await q("select public.app_state_eigen_lesen('state:fuelreq') r"); return { w: JSON.parse(r.value), version: r.version }; });
/** Le MA écrit sa part, transformée par f, à la version donnée (par défaut : celle qu'il vient de lire). */
const maSchreibt = (f, gelesen = null) => fang(async () => {
  const g = gelesen || await maLiest();
  await als(MA1, () => q("select public.app_state_eigen_schreiben('state:fuelreq', $1, $2)", [JSON.stringify(f(g.w)), g.version]));
});
const maDepose = (a) => maSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, a] }));
/** La Disposition écrit la clé entière. */
const dispoSchreibt = (f, key = "state:fuelreq") => fang(async () => {
  const [{ value }] = await q("select value from public.app_state where key = $1", [key]);
  await als(DISPO, () => q("update public.app_state set value = $1 where key = $2", [JSON.stringify(f(JSON.parse(value))), key]));
});
const alle = async (key = "state:fuelreq") => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value).anfragen;
const anfrage = async (id, key) => (await alle(key)).find((a) => a.id === id);
const n = (nr) => Number(String(nr).replace(/^KA-/, ""));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (source_key, name) values ('m-1', 'Anna Muster'), ('m-2', 'Bert Beispiel')");
  await q("insert into auth.users (id, email) values ($1, 'anna@kan.test'), ($2, 'dispo@kan.test')", [MA1, DISPO]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@kan.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@kan.test', 'disposition', 'master')", [DISPO]);
  await zuruecksetzen();
  const mutant = async (alt, neuText) => {
    const src = (await q(`select pg_get_functiondef('${FN}'::regprocedure) d`))[0].d;
    const m = src.split(alt).join(neuText); if (m === src) throw new Error("Mutant : motif introuvable " + alt); await db.exec(m);
  };
  const M = process.env.KAN_MUTANT;
  if (M === "1") await q("drop trigger if exists trg_18k_kraftstoff_anfrage_nummer on public.app_state");
  if (M === "2") await mutant("nextval('public.kraftstoff_anfrage_nummer')",
    "(select coalesce(max(substr(x.e ->> 'nummer', 4)::bigint), 0) + 1 from jsonb_array_elements(v_aus || coalesce(v_alt -> 'anfragen', '[]'::jsonb)) x(e) where x.e ->> 'nummer' like 'KA-%')");
  if (M === "3") await mutant("elsif (v_e -> 'nummer') is distinct from v_nr then", "elsif false then");
  if (M === "4") await mutant("-- ① neuve : le serveur pose le numéro\n      if v_e ? 'nummer'", "-- ① neuve : le serveur pose le numéro\n      if false and v_e ? 'nummer'");
  if (M === "5") await mutant("v_e := v_e || jsonb_build_object('nummer', v_nr);", "null;");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("250900 · nummer KA-<n> — posé par le serveur, figé ensuite", () => {
  it("① la demande neuve reçoit KA-<n> ; le MA la relit avec ; deux neuves → deux numéros qui se suivent", async () => {
    await zuruecksetzen();
    expect(await maDepose(neu("ka-1"))).toBeNull();
    const nr1 = (await anfrage("ka-1")).nummer;
    expect(nr1).toMatch(/^KA-\d+$/);
    expect((await maLiest()).w.anfragen.find((a) => a.id === "ka-1").nummer).toBe(nr1);
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-2", { maId: "m-2" }), neu("ka-3", { maId: "m-2" })] }))).toBeNull();
    const [a2, a3] = [(await anfrage("ka-2")).nummer, (await anfrage("ka-3")).nummer];
    expect([n(a2), n(a3)]).toEqual([n(nr1) + 1, n(nr1) + 2]);
    // la demande d'avant reste sans numéro ; le reste de la clé est intact
    expect((await anfrage("ka-alt")).nummer).toBeUndefined();
    const [{ value }] = await q("select value from public.app_state where key = 'state:fuelreq'");
    expect(JSON.parse(value).konten).toEqual({});
  });

  it("② le client ne choisit, ne modifie ni n'efface nummer (22023 ; le MA sur une demande posée : 42501 de sa schreibregel)", async () => {
    await zuruecksetzen();
    expect(await maDepose(neu("ka-m"))).toBeNull();
    const nr = (await anfrage("ka-m")).nummer;
    const setz = (id, wert) => (w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === id ? { ...a, nummer: wert } : a)) });
    const faelle = [
      ["MA choisit", () => maDepose(neu("ka-x", { nummer: "KA-1" })), "ka-x", "22023"],
      ["MA modifie", () => maSchreibt(setz("ka-m", "KA-999999")), null, "42501"],   // déjà sa schreibregel (trg_15 : le reste égal)
      ["MA efface (null)", () => maSchreibt(setz("ka-m", null)), null, "42501"],
      ["Dispo choisit", () => dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-y", { nummer: "KA-7" })] })), "ka-y", "22023"],
      ["Dispo modifie", () => dispoSchreibt(setz("ka-m", "KA-2")), null, "22023"],
      ["Dispo efface (null)", () => dispoSchreibt(setz("ka-m", null)), null, "22023"],
      ["Dispo numérote une demande d'avant", () => dispoSchreibt(setz("ka-alt", "KA-5")), null, "22023"],
    ];
    for (const [titel, f, weg, code] of faelle) {
      expect(await f(), titel).toMatch(code === "22023" ? /nummer/ : /Berechtigung/);
      expect(letzterCode, titel).toBe(code);
      expect((await anfrage("ka-m")).nummer, titel).toBe(nr);
      expect((await anfrage("ka-alt")).nummer, titel).toBeUndefined();
      if (weg) expect(await anfrage(weg), titel).toBeUndefined();
    }
  });

  it("③ une copie de la Disposition qui omet nummer le retrouve ; le MA, lui, est refusé", async () => {
    await zuruecksetzen();
    expect(await maDepose(neu("ka-o"))).toBeNull();
    const nr = (await anfrage("ka-o")).nummer;
    const ohne = (w) => ({ ...w, anfragen: w.anfragen.map((a) => { if (a.id !== "ka-o") return a; const rest = { ...a }; delete rest.nummer; return rest; }) });
    // la Disposition accepte en écrivant depuis une copie sans le numéro
    expect(await dispoSchreibt((w) => { const o = ohne(w); return { ...o, anfragen: o.anfragen.map((a) => (a.id === "ka-o" ? { ...a, status: "angenommen", betragFreigegeben: 30 } : a)) }; })).toBeNull();
    expect(await anfrage("ka-o")).toMatchObject({ status: "angenommen", nummer: nr });
    // le MA : sa schreibregel (eigen_regel « le reste égal », trg_15) refuse déjà une copie
    // qui perd un champ — il relit avant son geste ; le numéro reste
    const geste = (w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === "ka-o" ? { ...a, status: "beleg_erhalten" } : a)) });
    expect(await maSchreibt((w) => geste(ohne(w))), "MA sans le numéro").not.toBeNull();
    expect(letzterCode).toBe("42501");
    expect(await anfrage("ka-o")).toMatchObject({ status: "angenommen", nummer: nr });
    expect(await maSchreibt(geste), "MA relu, avec le numéro").toBeNull();
    expect(await anfrage("ka-o")).toMatchObject({ status: "beleg_erhalten", nummer: nr });
  });

  it("④ concurrence : même version → un seul passe ; transaction annulée et demande retirée : numéro jamais rendu", async () => {
    await zuruecksetzen();
    // deux appareils du MA lisent la même version, puis déposent chacun une demande
    const g1 = await maLiest(); const g2 = await maLiest();
    expect(await maSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-c1")] }), g1)).toBeNull();
    expect(await maSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-c2")] }), g2), "version périmée").not.toBeNull();
    expect(await anfrage("ka-c2")).toBeUndefined();
    expect(await maDepose(neu("ka-c2")), "relu, il passe").toBeNull();
    const [c1, c2] = [n((await anfrage("ka-c1")).nummer), n((await anfrage("ka-c2")).nummer)];
    expect([Number.isInteger(c1), Number.isInteger(c2)], "deux numéros posés").toEqual([true, true]);
    expect(c2).toBe(c1 + 1);
    // une transaction tire un numéro puis s'annule : il n'est pas rendu
    await db.exec("begin");
    await als(DISPO, async () => {
      const [{ value }] = await q("select value from public.app_state where key = 'state:fuelreq'");
      const w = JSON.parse(value);
      await q("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify({ ...w, anfragen: [...w.anfragen, neu("ka-r", { maId: "m-2" })] })]);
    });
    await db.exec("rollback");
    expect(await anfrage("ka-r")).toBeUndefined();
    expect(await maDepose(neu("ka-c3"))).toBeNull();
    const c3 = n((await anfrage("ka-c3")).nummer);
    expect(c3).toBe(c2 + 2);
    // la Disposition retire la plus haute ; la suivante ne reprend pas son numéro
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: w.anfragen.filter((a) => a.id !== "ka-c3") }))).toBeNull();
    expect(await maDepose(neu("ka-c4"))).toBeNull();
    expect(n((await anfrage("ka-c4")).nummer)).toBe(c3 + 1);
    const nummern = (await alle()).map((a) => a.nummer).filter(Boolean);
    expect(new Set(nummern).size).toBe(nummern.length);
  });

  it("⑤ hors session client (semis) : rien n'est posé ; demo: a son propre compteur", async () => {
    await q("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify({ ...FUELREQ, anfragen: [...FUELREQ.anfragen, neu("ka-semis")] })]);
    expect((await anfrage("ka-semis")).nummer).toBeUndefined();
    const [{ last_value: vorher }] = await q("select last_value from public.kraftstoff_anfrage_nummer");
    await zuruecksetzen("demo:state:fuelreq");
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu("ka-demo")] }), "demo:state:fuelreq")).toBeNull();
    expect((await anfrage("ka-demo", "demo:state:fuelreq")).nummer).toBe("KA-1");
    const [{ last_value: nachher }] = await q("select last_value from public.kraftstoff_anfrage_nummer");
    expect(nachher).toEqual(vorher);
    await zuruecksetzen();
  });

  it("⑥ personne n'exécute la fonction ni ne tire la séquence", async () => {
    for (const rolle of ["anon", "authenticated", "service_role"]) {
      expect((await q("select has_function_privilege($1, $2, 'execute') d", [rolle, FN]))[0].d, rolle).toBe(false);
      for (const s of ["public.kraftstoff_anfrage_nummer", "public.kraftstoff_anfrage_nummer_demo"])
        expect((await q("select has_sequence_privilege($1, $2, 'usage') or has_sequence_privilege($1, $2, 'update') d", [rolle, s]))[0].d, rolle + " " + s).toBe(false);
    }
    const fehler = await als(MA1, () => fang(() => q("select nextval('public.kraftstoff_anfrage_nummer')")));
    expect(fehler).toMatch(/permission denied/);
  });
});
