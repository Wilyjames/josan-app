// ============================================================
//  K7 · 24.12.2026 — LE PLAN EN MODE « TABLES » (la production), LU PAR LE SERVEUR COMME PAR L'ÉCRAN. SUR PGlite.
//  Un seul monde (toutes les migrations, DONNÉES INVENTÉES). Deux lecteurs :
//   · l'APP : schaetzQuellen → planungRepository.listWeeks + wochenLesen, en mode équipe (plan_wochen + la porte
//     plan_wochen_lesen sous un compte qui lit le plan, copies KV groupées) ;
//   · le SERVEUR : serverQuellen, avec la clé service (rôle service_role : plan_wochen + netz_plan_wochen_lesen).
//  Trois semaines : une dans les tables dont la copie KV DIVERGE (la table fait foi), une au seul KV, une dans les
//  tables mais absente de plan:index (union, semaine ancienne encore dans la fenêtre de lecture). Aucune lecture n'écrit : versions du plan et app_state inchangés.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";

const h = vi.hoisted(() => ({ db: null, karte: {}, rufe: [], konto: "" }));
const lies = async (key) => { const r = (await h.db.query("select value from public.app_state where key = $1", [key])).rows; return r.length && r[0].value != null ? JSON.parse(r[0].value) : null; };
const alsKonto = async (fn) => {
  await h.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: h.konto, role: "authenticated" })]);
  try { return await fn(); } finally { await h.db.query("select set_config('request.jwt.claims', '', false)"); }
};
vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  const kopie = (v) => JSON.parse(JSON.stringify(v ?? null));
  return { ...m, DEMO: false, istTeamModus: () => true,
    sGet: async (key, fb) => { const v = await lies(key); return v == null ? kopie(fb) : v; },
    sGetStand: async (key, fb) => { const v = await lies(key); return { wert: v == null ? kopie(fb) : v, gefallen: null }; },
    sGetViele: async (keys, fb) => { const o = {}; for (const k of keys) { const v = await lies(k); o[k] = v == null ? kopie(fb) : v; } return o; },
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: () => "kv", appConfigZeilen: async () => [{ key: "read_from", value: h.karte }] }));
vi.mock("../../data/sitzungsPoll.js", async (orig) => ({ ...(await orig()), sitzungDa: async () => true }));
vi.mock("../../supabase.js", () => {
  const from = (tabelle) => {
    const k = {}; for (const m of ["select", "neq", "order", "eq", "in", "not", "is"]) k[m] = () => k;
    k.then = (ok, nein) => (async () => {
      if (tabelle !== "plan_wochen") return { data: [], error: null };
      return { data: (await h.db.query("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday")).rows, error: null };
    })().then(ok, nein);
    return k;
  };
  const rpc = (name, args) => {
    h.rufe.push(name);
    const p = (async () => {
      if (name !== "plan_wochen_lesen" && name !== "plan_woche_lesen") return { data: null, error: { code: "PGRST202", message: "absent" } };
      const sql = name === "plan_wochen_lesen" ? "select public.plan_wochen_lesen($1::text[]) r" : "select public.plan_woche_lesen($1) r";
      const r = await alsKonto(() => h.db.query(sql, [name === "plan_wochen_lesen" ? args.p_tags : args.p_tag]));
      return { data: r.rows[0].r, error: null, status: 200 };
    })();
    p.abortSignal = () => p;
    return p;
  };
  return { supabase: { from, rpc, auth: {} } };
});

import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { schaetzQuellen } from "../../modules/kraftstoff/schaetzQuellen.js";
import { schaetzLauf } from "../../modules/kraftstoff/schaetzLauf.js";
import { planungBackendBereit } from "../../data/repositories/planung.js";
import { abgleichBeimLesen } from "../../data/quellenRegister.js";
import { packWeek } from "../../lib/woche.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../modules/einsatzsteuerung/logic.js";
import { serverQuellen } from "../../../supabase/functions/ks-schaetz-waechter/serverQuellen.js";
import { waechterLauf, SCHALTER } from "../../../supabase/functions/ks-schaetz-waechter/kern.js";

const KF = "00000000-0000-4000-8000-0000000a4e25", GF = "00000000-0000-4000-8000-0000000a4e26";
const BAU = "Probestr. 5, 76131 Karlsruhe";
const MA = [{ id: "ma-1", name: "Testa Fahrerin", start: "Musterweg 1, 67346 Speyer" }, { id: "ma-2", name: "Probe Zwei", start: "Teststr. 9, 68159 Mannheim" }];
const T44 = "26.10-01.11.26", T45 = "02.11-08.11.26", T43 = "19.10-25.10.26";
const HEUTE = "2026-11-04";
const tagX = (n, id) => ({ gemeldet: n, maId: id, auto: "X", funktion: "SAKRA" });
const woche = (tag, monday, wer = MA[0]) => ({ tag, monday, blocks: [{ titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
  days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}],
  pers: [{ perDay: [tagX(wer.name, wer.id), tagX(wer.name, wer.id), {}, {}, {}, {}, {}] }] }] });
const matrix = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU }, { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const q = async (sql, p) => (await h.db.query(sql, p)).rows;
const kvSetzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const alsDienst = async (fn) => { await h.db.exec("set role service_role"); try { return await fn(); } finally { await h.db.exec("reset role"); } };
const db = {
  appState: async (key) => { const r = await q("select value from public.app_state where key = $1", [key]); return r.length ? r[0].value : null; },
  tuer: async () => null,
  fahrzeugeZeilen: async () => [],
  planWochen: () => alsDienst(() => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday")),
  planWochenLesen: (montage) => alsDienst(async () => (await q("select public.netz_plan_wochen_lesen($1::date[]) r", [montage]))[0].r),
};
const NAMEN = ["weeks", "mitarbeiter", "preisEurL", "anfragen", "regeln", "fahrzeuge", "matrix", "unterkuenfte"];
const alle = async (quellen) => { const o = {}; for (const n of NAMEN) o[n] = await quellen[n](); return o; };
const stand = async () => ({
  wochen: await q("select tag, version, struktur_hash from public.plan_wochen order by tag"),
  kv: await q("select key, md5(value) m from public.app_state order by key"),
});

beforeAll(async () => {
  h.db = new PGlite({ extensions: { pgcrypto } });
  await h.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(h.db, f);
  await h.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(h.db);
  for (const [id, mail, drole, name] of [[KF, "kf@k7t.test", "kraftstoff", "Kara Kraft"], [GF, "gf@k7t.test", "master", "Gerd Plan"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [id, mail, drole, name]);
  }
  h.konto = GF;
  // la décision d'équipe lue AVANT les lectures : sinon deux import() parallèles du client, et vitest rend le vrai à l'un d'eux
  h.karte = { planung: "tables" };
  expect(await planungBackendBereit()).toBe("tables");
  // les semaines des tables, écrites par la porte du plan (comme l'app)
  for (const w of [woche(T45, "2026-11-02"), woche(T43, "2026-10-19", MA[1])]) {
    const r = await alsKonto(async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [w.tag, JSON.stringify(packWeek(w))]))[0].r);
    expect(r.ok, JSON.stringify(r)).toBe(true);
  }
  for (const [k, v] of Object.entries({
    "plan:index": [T44, T45],                                              // T43 manque : elle vient des tables
    [`plan:week:${T44}`]: packWeek(woche(T44, "2026-10-26")),              // au seul KV
    [`plan:week:${T45}`]: packWeek(woche(T45, "2026-11-02", MA[1])),       // copie KV divergente : la table fait foi
    "app:stammdaten": { mitarbeiter: MA, preis: "2" },
    "state:fuelreq": { anfragen: [{ id: "a1", maId: "ma-1", name: MA[0].name, status: "angenommen", schichtId: `${T45}_0_0_0`, betragFreigegeben: 40 }],
      transaktionen: [{ id: "t1", anfrageId: "a1" }], verbrauchRegeln: { schwelleProzent: 20, wegToleranzProzent: 0 } },
    "state:fuhrpark": { fahrzeuge: [{ id: "fz-1", kennzeichen: "SP-XX 1", mitarbeiterId: "ma-1", verbrauch: 6 }] },
    "state:distanzmatrix": { eintraege: matrix },
    "state:unterkunft": { unterkuenfte: [] },
  })) await kvSetzen(k, v);
}, 600000);
afterAll(async () => { if (h.db) await h.db.close(); });

describe("K7 · planung=tables : le serveur lit comme l'écran", () => {
  it("l'app ne rapproche pas le plan à la lecture : le serveur s'appuie sur ce réglage", () => {
    expect(abgleichBeimLesen("planung")).toBe(false);
  });

  for (const karte of [{ planung: "tables" }, {}]) {
    it(`① 8 sources égales — ${JSON.stringify(karte)}, aucune écriture`, async () => {
      h.karte = karte; h.rufe = [];
      const vorher = await stand();
      const app = await alle(schaetzQuellen(HEUTE));
      const srv = await alle(serverQuellen({ db, karte, heuteIsoTag: HEUTE }));
      for (const n of NAMEN) expect(srv[n], n).toEqual(app[n]);
      expect(app.weeks.map((w) => w.tag).sort()).toEqual([T44, T45, T43].sort());
      expect(h.rufe, "l'app a bien lu les tables").toContain("plan_wochen_lesen");
      const t45 = app.weeks.find((w) => w.tag === T45);
      expect(JSON.stringify(t45), "la table fait foi, pas la copie KV").toContain(MA[0].name);
      expect(JSON.stringify(t45)).not.toContain(MA[1].name);
      expect(h.rufe).not.toContain("plan_woche_schreiben");
      expect(await stand()).toEqual(vorher);
    });
  }

  it("② bout à bout : même lot que l'écran ; le gardien pose 1 cloche, dit « gelaufen », deux passages → 1", async () => {
    const karte = { planung: "tables" }; h.karte = karte;
    const lApp = await schaetzLauf({ quellen: schaetzQuellen(HEUTE), heuteIsoTag: HEUTE });
    const lSrv = await schaetzLauf({ quellen: serverQuellen({ db, karte, heuteIsoTag: HEUTE }), heuteIsoTag: HEUTE });
    expect(lSrv).toEqual(lApp);
    expect(lApp.lot.length).toBeGreaterThan(0);
    await q("update public.app_config set value = coalesce(value,'{}'::jsonb) || $1::jsonb where key = 'read_from'", [JSON.stringify({ ...karte, [SCHALTER]: "an" })]);
    const gemeldet = [];
    const lauf = () => waechterLauf({ karteLesen: async () => (await q("select value from public.app_config where key = 'read_from'"))[0].value,
      quellenBauen: ({ karte: k, heuteIsoTag }) => serverQuellen({ db, karte: k, heuteIsoTag }), lauf: schaetzLauf, heuteIsoTag: HEUTE,
      fuehren: async (p) => (await q("select public.ks_schaetz_glocken_fuehren($1::jsonb) r", [JSON.stringify(p)]))[0].r,
      melden: async (ok, grund) => { gemeldet.push([ok, grund]); } });
    const erster = await lauf();
    expect(erster.bereit).toBe(true);
    expect(erster.ergebnis.gesetzt).toBeGreaterThan(0);
    expect(await lauf()).toMatchObject({ bereit: true, ergebnis: { gesetzt: 0 } });
    expect(gemeldet).toEqual([[true, "gelaufen"], [true, "gelaufen"]]);
    const doppelt = await q("select empfaenger_id, quelle_id from public.notifications where typ = 'kraftstoff_ueber_schaetzung' group by 1, 2 having count(*) > 1");
    expect(doppelt).toEqual([]);
  });

  it("③ une semaine des tables non rendue : la source lève (rien d'écrit)", async () => {
    const stumm = { ...db, planWochenLesen: async () => [] };
    await expect(serverQuellen({ db: stumm, karte: { planung: "tables" }, heuteIsoTag: HEUTE }).weeks()).rejects.toThrow("nicht gelesen");
  });
});
