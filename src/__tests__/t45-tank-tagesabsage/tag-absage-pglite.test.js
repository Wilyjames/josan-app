// ============================================================
//  T45.2 (HF3.c) — la garde SERVEUR du refus d'un jour avec son motif.
//  state:fuelreq.anfragen s'écrit en blob entier (CAS de la clé, umzug U5
//  20261031190300) : un appel qui contourne le client écrit la ligne
//  app_state directement. Ici une session Disposition (le droit d'écrire
//  state:fuelreq, comme les bancs rueckzahlung-garde) accorde une Anfrage
//  multi-jours en partie — par l'update CAS et par l'upsert du client.
//  Toutes les migrations ; DONNÉES INVENTÉES.
//  Sous read_from["kraftstoff:tag_absage_grund_1119"] = "an" : refus 23514,
//  le message que dit le client (kraftstoff/tagAbsage.js). AUS : tout passe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const D = "00000000-0000-4000-8000-00000000ab45";   // Disposition (master)
const FK = "state:fuelreq";
const SCHALTER = "kraftstoff:tag_absage_grund_1119";
const T = "2026-11-09T08:00:00.000Z";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;

async function als(sub, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
}
const W0 = (anfragen) => ({
  anfragen, transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], lohnabzuege: [],
  rueckzahlungen: [], belegverluste: [], verbrauchRegeln: { standard: 7 },
});
const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const FAHRTEN = [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 1 }, { schichtId: sid(1), datumIso: "2026-11-10", wege: 2 }, { schichtId: sid(2), datumIso: "2026-11-11", wege: 1 }];
const offen = (id = "an-1") => ({ id, maId: "ta-ma", status: "eingereicht", betragVorschlag: 18, schichtId: sid(0), fahrten: FAHRTEN, createdAt: T });
const frei = (abgesagt, { id = "an-1", status = "angenommen", freigegeben = [{ schichtId: sid(0), wege: 1 }] } = {}) => ({
  ...offen(id), status, betragFreigegeben: 4.5, bearbeitungNotiz: "geprüft", fahrtenFreigegeben: freigegeben,
  ...(abgesagt === undefined ? {} : { fahrtenAbgesagt: abgesagt }) });
const GUT = [{ schichtId: sid(1), grund: "Baustelle ruht" }, { schichtId: sid(2), grund: "Fahrgemeinschaft" }];

async function stand(w, { vorher = false } = {}) {
  if (vorher) await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
  finally { if (vorher) await db.exec("set session_replication_role = origin"); }
  return Number((await q("select version from public.app_state where key = $1", [FK]))[0].version);
}
const cas = (w, v) => als(D, async () => {
  try { return { n: (await q("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [FK, JSON.stringify(w), v])).length }; }
  catch (e) { return { fehler: e.code, text: e.message }; }
});
const upsert = (w) => als(D, async () => {
  try { return { n: (await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1 returning version", [FK, JSON.stringify(w)])).length }; }
  catch (e) { return { fehler: e.code, text: e.message }; }
});
const status = async () => JSON.parse((await q("select value from public.app_state where key = $1", [FK]))[0].value).anfragen.map((a) => a.status);
async function schalter(wert) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [SCHALTER, wert]);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'd@ta.test')", [D]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'd@ta.test', 'disposition', 'master')", [D]);
}, 240_000);
afterAll(async () => { if (db) await db.close(); });

describe("T45.2 · serveur, clé AN : un jour refusé porte son motif", () => {
  beforeEach(() => schalter("an"));
  it("P1 CAS : accord partiel SANS motif → 23514, la ligne ne change pas", async () => {
    const v = await stand(W0([offen()]));
    const r = await cas(W0([frei(undefined)]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(r.text).toBe("Abgesagter Tag ohne Grund.");
    expect(await status()).toEqual(["eingereicht"]);
  });
  it("P2 upsert du client : un seul des deux jours refusés a son motif → 23514", async () => {
    await stand(W0([offen()]));
    const r = await upsert(W0([frei([GUT[0]])]));
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(r.text).toBe("Abgesagter Tag ohne Grund.");
  });
  const FAELLE = [
    ["motif sur un jour accordé", [...GUT, { schichtId: sid(0), grund: "x" }], "Ein freigegebener Tag kann nicht abgesagt sein."],
    ["motif sur un jour étranger", [...GUT, { schichtId: sid(5), grund: "x" }], "Abgesagter Tag gehört nicht zu dieser Anfrage."],
    ["jour en double", [...GUT, GUT[0]], "Abgesagte Tage: jeder Tag nur einmal."],
    ["motif blanc", [GUT[0], { schichtId: sid(2), grund: "  " }], "Abgesagter Tag ohne Grund."],
    ["motif qui n'est pas un texte", [GUT[0], { schichtId: sid(2), grund: 5 }], "Abgesagter Tag ohne Grund."],
    ["motif de 301 signes", [GUT[0], { schichtId: sid(2), grund: "x".repeat(301) }], "Grund zu lang (höchstens 300 Zeichen)."],
    ["liste qui n'est pas une liste", { a: 1 }, "Abgesagte Tage: ungültige Angabe."],
  ];
  for (const [was, abgesagt, msg] of FAELLE) {
    it(`P3 ${was} → 23514`, async () => {
      const v = await stand(W0([offen()]));
      const r = await cas(W0([frei(abgesagt)]), v);
      expect(r.fehler, JSON.stringify(r)).toBe("23514");
      expect(r.text).toBe(msg);
    });
  }
  it("P4 jours refusés sans Freigabe (Anfrage encore eingereicht) → 23514", async () => {
    const v = await stand(W0([offen()]));
    const r = await cas(W0([{ ...offen(), fahrtenAbgesagt: GUT }]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(r.text).toBe("Abgesagte Tage nur mit einer Freigabe.");
  });
  it("P5 un motif retiré APRÈS coup d'une Anfrage accordée → 23514", async () => {
    const v = await stand(W0([frei(GUT)]));
    const r = await cas(W0([frei([GUT[0]])]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
  });
  // ---- chemins légitimes ----
  it("L1 chaque jour refusé a son motif (motif de 300 signes) → accepté, par CAS et par upsert", async () => {
    let v = await stand(W0([offen()]));
    expect(await cas(W0([frei(GUT)]), v)).toEqual({ n: 1 });
    expect(await status()).toEqual(["angenommen"]);
    await stand(W0([offen()]));
    expect(await upsert(W0([frei([GUT[0], { schichtId: sid(2), grund: "y".repeat(300) }])]))).toEqual({ n: 1 });
    v = await stand(W0([offen()]));
    expect(await cas(W0([frei([{ schichtId: ` ${sid(1)} `, grund: " a " }, GUT[1]])]), v), "blancs autour de l'id, comme clean() du client").toEqual({ n: 1 });
  });
  it("L2 tout accordé : aucun motif exigé", async () => {
    const v = await stand(W0([offen()]));
    expect(await cas(W0([frei(undefined, { freigegeben: FAHRTEN.map((f) => ({ schichtId: f.schichtId, wege: f.wege })) })]), v)).toEqual({ n: 1 });
  });
  it("L3 Anfrage d'un seul jour, ou sans liste d'accord : non jugée", async () => {
    const einzeln = { id: "an-9", maId: "ta-ma", status: "eingereicht", schichtId: sid(0), createdAt: T };
    const v = await stand(W0([einzeln]));
    expect(await cas(W0([{ ...einzeln, status: "angenommen", betragFreigegeben: 5 }]), v)).toEqual({ n: 1 });
    const v2 = await stand(W0([offen()]));
    expect(await cas(W0([{ ...offen(), status: "angenommen", betragFreigegeben: 18 }]), v2)).toEqual({ n: 1 });
  });
  it("L4 donnée d'AVANT (accord partiel muet du 09.11) : non rejugée ; passer à ausgezahlt, écrire une autre Anfrage passent", async () => {
    const v = await stand(W0([frei(undefined), offen("an-2")]), { vorher: true });
    expect(await cas(W0([frei(undefined, { status: "ausgezahlt" }), frei(GUT, { id: "an-2" })]), v)).toEqual({ n: 1 });
    expect(await status()).toEqual(["ausgezahlt", "angenommen"]);
  });
  it("L5 le refus total reste « abgelehnt » : non jugé", async () => {
    const v = await stand(W0([offen()]));
    expect(await cas(W0([{ ...offen(), status: "abgelehnt", ablehnungsgrund: "kein Bedarf" }]), v)).toEqual({ n: 1 });
  });
  it("L6 une autre clé n'est pas jugée ; le déclencheur, son WHEN, ses droits", async () => {
    const r = await als(D, async () => (await q("insert into public.app_state (key, value, version) values ('state:fuelwk', $1, 1) on conflict (key) do update set value = excluded.value returning key",
      [JSON.stringify({ anfragen: [frei(undefined)] })])).length);
    expect(r).toBe(1);
    const t = await q(`select pg_get_triggerdef(t.oid) d from pg_trigger t where t.tgrelid = 'public.app_state'::regclass and t.tgname = 'trg_12_fuelreq_tag_absage'`);
    expect(t).toHaveLength(1);
    expect(t[0].d).toMatch(/BEFORE INSERT OR UPDATE/);
    expect(t[0].d).toMatch(/WHEN \(\(new\.key = ANY \(ARRAY\['state:fuelreq'::text, 'demo:state:fuelreq'::text\]\)\)\)/);
    const f = await q(`select has_function_privilege('authenticated', 'public.kraftstoff_tag_absage_pruefen()', 'execute') au,
                              has_function_privilege('anon', 'public.kraftstoff_tag_absage_pruefen()', 'execute') an`);
    expect(f[0]).toEqual({ au: false, an: false });
  });
});

describe("T45.2 · serveur, clé AUS : tout passe comme aujourd'hui", () => {
  for (const wert of [null, "aus", "AN"]) {
    it(`clé ${wert === null ? "absente" : `« ${wert} »`} : accord partiel sans motif, motif sur un jour accordé → acceptés`, async () => {
      await schalter(wert);
      let v = await stand(W0([offen()]));
      expect(await cas(W0([frei(undefined)]), v)).toEqual({ n: 1 });
      v = await stand(W0([offen()]));
      expect(await cas(W0([frei([{ schichtId: sid(0), grund: "" }])]), v)).toEqual({ n: 1 });
    });
  }
});
