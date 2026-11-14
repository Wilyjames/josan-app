// ============================================================
//  14.11.2026 · train 42 · KS-02 (C5) — reste S6 de D4 rueckzahlung-garde.
//  SQL de M2.chef-serveur-2 (travail/M2.chef-serveur-2/KS-02-S6.sql), relu et
//  mis au banc par M1.a3-sql (compte M5). SANS NUMÉRO : A.mig numérote.
//  DÉFAUT (432930) : une Rückforderung « storniert » que l'écriture fait
//  revivre (status ≠ storniert) est sautée comme « en place » : ni la règle
//  « Anfrage genehmigt », ni « une seule vivante par Anfrage » ne la jugent.
//  KS-02 : elle est jugée comme un AJOUT. Le reste ne bouge pas.
//  Chaque cas est mesuré DEUX fois : sous 432930 seule (le défaut, mesuré),
//  puis avec KS-02 posé. Interrupteur read_from["kraftstoff:rueckzahlung_nur_genehmigt"].
//  Toutes les migrations ; DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

// Une fois numéroté par A.mig (supabase/migrations/<n°>_t42_ks02_rueckzahlung_storniert_wieder.sql), le banc lit CE
// fichier et le retire du monde de départ : l'« avant » reste 432930 seule.
const SLUG = "_t42_ks02_rueckzahlung_storniert_wieder.sql";
const POSE = fs.readdirSync(path.join(process.cwd(), "supabase", "migrations")).filter((f) => f.endsWith(SLUG));
const KS02 = fs.readFileSync(POSE.length === 1
  ? path.join(process.cwd(), "supabase", "migrations", POSE[0])
  : path.join(process.cwd(), "supabase", "vorschlaege", SLUG.slice(1)), "utf8");

const D = "00000000-0000-4000-8000-00000000ab02";   // Disposition (master)
const FK = "state:fuelreq";
const T = "2026-11-02T08:00:00.000Z";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
async function als(sub, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
}
const W0 = (anfragen, rueckzahlungen = []) => ({
  anfragen, transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], lohnabzuege: [],
  rueckzahlungen, belegverluste: [], verbrauchRegeln: { standard: 7 },
});
const an = (id, status) => ({ id, maId: "ks-ma", status, betragFreigegeben: 40, createdAt: T });
const rz = (id, anfrageId, status = "offen") => ({ id, anfrageId, maId: "ks-ma", maName: "Probe Person", betrag: 25,
  grund: "Probe", status, createdAt: T, wer: "Probe Leitung" });
/** l'état en place, posé sans déclencheurs (une donnée d'avant) */
async function stand(w) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
  finally { await db.exec("set session_replication_role = origin"); }
  return Number((await q("select version from public.app_state where key = $1", [FK]))[0].version);
}
/** le chemin CAS du client (update … where version = v) */
const cas = (w, v) => als(D, async () => {
  try { return (await q("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [FK, JSON.stringify(w), v])).length === 1 ? "ok" : "0"; }
  catch (e) { return e.code; }
});
async function schalter(wert) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", ["kraftstoff:rueckzahlung_nur_genehmigt"]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", ["kraftstoff:rueckzahlung_nur_genehmigt", wert]);
}

// Les cas : [nom, état en place, valeur écrite]
const FAELLE = [
  ["wiederZweiteLebende", W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "storniert"), rz("rz-2", "an-1")]),
    W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "offen"), rz("rz-2", "an-1")])],
  ["wiederAbgelehnt", W0([an("an-1", "abgelehnt")], [rz("rz-1", "an-1", "storniert")]),
    W0([an("an-1", "abgelehnt")], [rz("rz-1", "an-1", "offen")])],
  ["wiederSauber", W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "storniert")]),
    W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "offen")])],
  ["bleibtStorniert", W0([an("an-1", "abgelehnt")], [rz("rz-1", "an-1", "storniert")]),
    W0([an("an-1", "abgelehnt")], [{ ...rz("rz-1", "an-1", "storniert"), betrag: 30 }])],
  ["offenZuErledigt", W0([an("an-1", "abgelehnt")], [rz("rz-1", "an-1", "offen")]),
    W0([an("an-1", "abgelehnt")], [rz("rz-1", "an-1", "erledigt")])],
  ["neuOhneGenehmigung", W0([an("an-1", "eingereicht")]),
    W0([an("an-1", "eingereicht")], [rz("rz-9", "an-1")])],
];
async function messen() {
  const r = {};
  for (const [name, vorher, nachher] of FAELLE) r[name] = await cas(nachher, await stand(vorher));
  return r;
}

const M = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!POSE.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'd@ks02.test')", [D]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'd@ks02.test', 'disposition', 'master')", [D]);
  await schalter("an");
  M.vorher = await messen();                 // 432930 seule
  await db.exec(KS02); await db.exec(KS02);  // rejouable
  M.nachher = await messen();
  await schalter(null);
  M.aus = await messen();
  M.acl = (await q("select has_function_privilege('anon', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') anon, has_function_privilege('authenticated', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') auth"))[0];
  M.trigger = (await q("select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname like 'trg_12_fuelreq%'")).map((x) => x.tgname);
  // mutant : sans la clause S6, on retombe sur le défaut
  await schalter("an");
  const mut = KS02.replace(/\n {7}-- KS-02 \(S6\)[^\n]*\n {7}and not \([^\n]*\n[^\n]*then continue; end if;/, " then continue; end if;");
  M.mutPose = mut !== KS02;
  await db.exec(mut);
  M.mutant = await messen();
}, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("KS-02 · le défaut, mesuré sous 432930 seule (AN)", () => {
  it("une Rückforderung storniert qui revit échappe aux deux règles", () => {
    expect(M.vorher.wiederZweiteLebende).toBe("ok");
    expect(M.vorher.wiederAbgelehnt).toBe("ok");
  });
});

describe("KS-02 · avec le correctif (AN) : la Rückforderung qui revit est jugée comme un ajout", () => {
  it("deux vivantes sur une Anfrage : refus 23514", () => expect(M.nachher.wiederZweiteLebende).toBe("23514"));
  it("Anfrage abgelehnt : refus 23514", () => expect(M.nachher.wiederAbgelehnt).toBe("23514"));
  it("Anfrage genehmigt, seule vivante : passe", () => expect(M.nachher.wiederSauber).toBe("ok"));
  it("rien d'autre ne change : storniert qui le reste, offen → erledigt, et la règle d'ajout d'avant", () => {
    expect(M.nachher.bleibtStorniert).toBe(M.vorher.bleibtStorniert);
    expect(M.nachher.offenZuErledigt).toBe(M.vorher.offenZuErledigt);
    expect(M.nachher.bleibtStorniert).toBe("ok");
    expect(M.nachher.offenZuErledigt).toBe("ok");
    expect(M.nachher.neuOhneGenehmigung).toBe("23514");
    expect(M.vorher.neuOhneGenehmigung).toBe("23514");
  });
});

describe("KS-02 · AUS, droits, déclencheur", () => {
  it("clé absente : tout passe, comme aujourd'hui", () => {
    expect(Object.values(M.aus).every((x) => x === "ok")).toBe(true);
  });
  it("la fonction ne s'exécute ni par anon ni par authenticated ; trg_12 reste celui de 432930", () => {
    expect(M.acl).toEqual({ anon: false, auth: false });
    expect(M.trigger).toEqual(["trg_12_fuelreq_rueckzahlung_genehmigt"]);
  });
});

describe("KS-02 · mutant (le banc mord)", () => {
  it("sans la clause S6 : le défaut revient", () => {
    expect(M.mutPose).toBe(true);
    expect(M.mutant.wiederZweiteLebende).toBe("ok");
    expect(M.mutant.wiederAbgelehnt).toBe("ok");
  });
});
