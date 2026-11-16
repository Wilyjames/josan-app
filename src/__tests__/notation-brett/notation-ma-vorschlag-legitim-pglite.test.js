// LOT notation-brett (07.11.2026) — le chemin LEGITIME du check-in reste ouvert, le barème est celui du serveur.
// Le MA dépose UNE proposition pour SON check-in ; le serveur pose delta et minutes.
// Toutes migrations jouées. Données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U = (n) => `00000000-0000-4000-8000-0000000a9${String(n).padStart(3, "0")}`;
const MA1 = U(1), MA2 = U(2), EL = U(3);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);

const REGELN = { startwert: 100, puenktlichkeit: { starkDelta: -7 } };
const SONST = { antraege: [], checkins: [
  { id: "ci-1", mitarbeiterId: "ma-1", am: "2026-11-07T07:40:00Z", minuten: 40, stufe: "verspaetet" },
  { id: "ci-2", mitarbeiterId: "ma-1", am: "2026-11-08T06:58:00Z", minuten: 0, stufe: "puenktlich" },
  { id: "ci-3", mitarbeiterId: "ma-2", am: "2026-11-07T07:00:00Z", minuten: 0, stufe: "puenktlich" },
  { id: "ci-4", mitarbeiterId: "ma-1", am: "2026-11-09T05:00:00Z", minuten: 0, stufe: "zu_frueh" },
] };
const START = { bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [
  { id: "v-0", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "vorgeschlagen", delta: -2, minutenVerspaetung: 10, refId: "ci-0", notiz: "Check-in: 10 Min. später" }], regeln: REGELN };
const reset = async () => {
  await q("update public.app_state set value = $1, version = 1 where key = 'state:notation'", [JSON.stringify(START)]);
  await q("update public.app_state set value = $1, version = 1 where key = 'state:sonstige_antraege'", [JSON.stringify(SONST)]);
};
const vorschlag = (id, refId, extra = {}) => ({ id, mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "vorgeschlagen",
  delta: 40, minutenVerspaetung: 0, refTabelle: "checkins", refId, notiz: "Check-in: pünktlich", createdAt: "2026-11-07T07:40:00Z", ...extra });
// ce que puenktlichkeitBuchen écrit depuis le téléphone : sa projection normalisée + la neuve
const telefon = async (sub, neu) => {
  const p = await eigen(sub, "state:notation");
  const S = { bewertungEreignisse: [], stellungnahmen: [], regeln: null, notenVorschlaege: [], ...p.value };
  return fehler(schreibt(sub, "state:notation", { ...S, notenVorschlaege: [...S.notenVorschlaege, neu] }, p.version));
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@lot.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)", [sub, ref + "@lot.test", ref, name]);
  }
  await q("insert into auth.users (id, email) values ($1, 'el@lot.test')", [EL]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'el@lot.test', 'dispo', 'einsatzleiter')", [EL]);
  for (const k of ["state:notation", "state:sonstige_antraege"]) {
    await q("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do nothing", [k]);
  }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT notation-brett · la proposition du check-in", () => {
  it("L1 la projection MA ne porte ni regeln, ni delta, ni status, ni minutes", async () => {
    await reset();
    const p = await eigen(MA1, "state:notation");
    expect(p.value.regeln).toBeUndefined();
    expect(p.value.notenVorschlaege).toEqual([{ id: "v-0", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", refId: "ci-0" }]);
  });

  it("L2 le check-in du MA dépose sa proposition ; delta et minutes viennent du serveur (barème maison −7)", async () => {
    await reset();
    const e = await telefon(MA1, vorschlag("v-1", "ci-1"));
    expect(e && e.message).toBeNull();
    const v = (await voll("state:notation")).notenVorschlaege.find((x) => x.id === "v-1");
    expect(v).toMatchObject({ delta: -7, minutenVerspaetung: 40, notiz: "Check-in: 40 Min. später", status: "vorgeschlagen",
      mitarbeiterId: "ma-1", refId: "ci-1", begruendung: null, ereignisId: null });
    expect((await voll("state:notation")).regeln).toEqual(REGELN);
  });

  it("L3 à l'heure : +1 (bonus du barème), quoi que l'écran envoie", async () => {
    await reset();
    expect(await telefon(MA1, vorschlag("v-2", "ci-2", { delta: -100 }))).toBeNull();
    expect((await voll("state:notation")).notenVorschlaege.find((x) => x.id === "v-2").delta).toBe(1);
  });

  it("L4 refus : check-in d'un collègue, check-in trop tôt, check-in inconnu, second dépôt du même check-in", async () => {
    await reset();
    for (const [id, ref] of [["v-3", "ci-3"], ["v-4", "ci-4"], ["v-5", "ci-x"]]) {
      const e = await telefon(MA1, vorschlag(id, ref));
      expect(e && e.code, id).toBe("42501");
    }
    expect(await telefon(MA1, vorschlag("v-6", "ci-1"))).toBeNull();
    const e = await telefon(MA1, vorschlag("v-7", "ci-1"));
    expect(e && e.code).toBe("42501");
    expect((await voll("state:notation")).notenVorschlaege.map((x) => x.id)).toEqual(["v-0", "v-6"]);
  });

  it("L6 N-4 : la Stellungnahme projetée garde le rôle qui l'a demandée (erstelltVon), le MA ne le change pas", async () => {
    await reset();
    const st = { id: "st-1", betreff: "Absperrung", baustelle: "B-T", text: "Bericht", status: "offen", verursacher: ["ma-1"],
      erstelltVon: "chefin", createdAt: "2026-11-02", antworten: {} };
    await q("update public.app_state set value = $1, version = 1 where key = 'state:notation'", [JSON.stringify({ ...START, stellungnahmen: [st] })]);
    const p = await eigen(MA1, "state:notation");
    expect(p.value.stellungnahmen).toEqual([{ id: "st-1", betreff: "Absperrung", baustelle: "B-T", createdAt: "2026-11-02",
      status: "offen", verursacher: ["ma-1"], antworten: {}, erstelltVon: "chefin" }]);
    await fehler(schreibt(MA1, "state:notation", { ...p.value,
      stellungnahmen: [{ ...p.value.stellungnahmen[0], erstelltVon: "gf", antworten: { "ma-1": { text: "Ich war nicht dort." } } }] }, p.version));
    const s = (await voll("state:notation")).stellungnahmen[0];
    expect(s.erstelltVon).toBe("chefin");
    expect(s.antworten["ma-1"].text).toBe("Ich war nicht dort.");
  });

  it("L5 la Dispo (écriture entière, hors session MA) n'est pas touchée par la garde", async () => {
    await reset();
    await q("update public.app_state set value = $1, version = 2 where key = 'state:notation'",
      [JSON.stringify({ ...START, notenVorschlaege: [...START.notenVorschlaege, vorschlag("v-8", "ci-x")] })]);
    expect((await voll("state:notation")).notenVorschlaege.find((x) => x.id === "v-8").delta).toBe(40);
  });
});
