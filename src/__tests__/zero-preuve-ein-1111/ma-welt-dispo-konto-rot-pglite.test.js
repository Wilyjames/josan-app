// ============================================================
//  ZÉRO PREUVE · EIN `stunden_ohne_plan_write` (11.11.2026) — BANC ROUGE.
//
//  LE CHEMIN FAUTIF : un compte DISPOSITION (profiles.role = 'disposition')
//  dont le profil est materialwirtschaft / kraftstoff / fuhrpark, et qui porte
//  AUSSI une fiche Mitarbeiter (mitarbeiter_id ou e-mail), entre par l'onglet
//  « Mitarbeiter » de la porte : il atterrit dans SA vue salarié, EN ÉCRITURE
//  (lib/profil-laden.js:328 sitzungsWelt + :345 maWeltEinstieg ;
//  App.jsx:1235 eigeneFiche, :1238 chooseEigeneAkte, :1246/:1263 routage,
//  :3292 <MA>). Là :
//   · la garde de porte se TAIT : l'acteur porte drole "mitarbeiter"
//     (App.jsx:1349 ; lib/torwache.js:77 `!istProfil(drole)`) ;
//   · la lecture n'est pas « en part » (eigenVorabAn : profil chargé ≠
//     mitarbeiter, lib/eigenVorab.js:30) — la clé est lue ENTIÈRE, donc
//     écrite ENTIÈRE par REST (src/supabase.js:355) ;
//   · le SERVEUR, lui, juge le profil : app_state_drole() = 'material'
//     (20261029180800:35-36, role ≠ 'mitarbeiter'), donc
//     app_state_dispo_schreib_urteil — que 1950/1960 ferment à EIN.
//  Les gestes de la vue salarié qui écrivent les six clés :
//   · « Schicht bestätigen » / « Woche bestätigen » (App.jsx:20711/:20732 →
//     hooks.js:97/:122 → bestaetigungRepository.antwort/wocheBestaetigen →
//     sSet(state:conf2), modules/bestaetigung/repository.js:212/:268), puis la
//     projection v1 onLegacy → setConf (App.jsx:20672-20673 → :1963
//     spiegelSchreiben("state:conf")) ;
//   · « Ist-Zeit melden » (App.jsx:20612 setIst → :2035 zeitbefundRepository
//     .istSetzen → modules/zeitbefund/repository.js:490 spiegelEintrag
//     ("state:ist") ; repli App.jsx:2060) ;
//   · Anwesenheit du Sakra (App.jsx:20959 mutiereAnwesen → :2166/:2169
//     sSet("state:anwesen")) et sakraMeldung (App.jsx:21015 →
//     durchfuehrung/repository.js:206 → sSet(DURCH_KEY):315).
//  AUS : ces écritures passent (plan.write). EIN : 42501 — une erreur que
//  la bascule FABRIQUE. Ce banc est ROUGE tant que ce chemin existe.
//  Le monde est celui de l14 (toutes les migrations, droits de production).
//  NOMS INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { sitzungsWelt, weltZugang, maWeltEinstieg, WELT_MA } from "../../lib/profil-laden.js";
import { eigenVorabAn } from "../../lib/eigenVorab.js";
import { torWache } from "../../lib/torwache.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { maAnsichtSchreibrecht } from "../../lib/roles.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const uid = (i) => `00000000-0000-4000-8000-0000111195${String(i).padStart(2, "0")}`;
const FICHE = (i) => `00000000-0000-4000-8000-0000111196${String(i).padStart(2, "0")}`;
// Trois Disponenten inventés qui sont aussi Mitarbeiter (leur propre fiche).
const KONTEN = {
  material: { sub: uid(1), drole: "material", name: "Mara Fiktiv", fiche: FICHE(1) },
  kraftstoff: { sub: uid(2), drole: "kraftstoff", name: "Kai Erfunden", fiche: FICHE(2) },
  fuhrpark: { sub: uid(3), drole: "fuhrpark", name: "Fenja Ausgedacht", fiche: FICHE(3) },
};
const W = "09.11-15.11.26";
const TS = "2026-11-11T18:00:00Z";
// Ce que la vue salarié envoie : la clé ENTIÈRE, plus SA PROPRE entrée.
const BESTAND = {
  "state:ist": { [`${W}_0_0_0`]: { von: "07:05", bis: "19:02", st: "ok", plan: 690, name: "Otto Beispiel" } },
  "state:conf": { [`${W}_Otto Beispiel`]: TS },
  "state:conf2": { [`${W}|Otto Beispiel`]: { ts: TS, schichten: {} } },
  "state:anwesen": { [`${W}_0_0_0`]: { st: "vorort", name: "Otto Beispiel" } },
  "state:durchfuehrung": { [`${W}_0_0`]: { st: "ok" } },
};
const eigeneGeste = (k, key) => ({
  "state:ist": { ...BESTAND[key], [`${W}_1_0_0`]: { von: "07:00", bis: "15:30", st: "gemeldet", ts: TS, plan: 480, maId: k.fiche, name: k.name } },
  "state:conf": { ...BESTAND[key], [`${W}_${k.name}`]: TS },
  "state:conf2": { ...BESTAND[key], [`${W}|${k.name}`]: { ts: TS, schichten: { "1|0|0": { status: "bestaetigt", ts: TS } } } },
  "state:anwesen": { ...BESTAND[key], [`${W}_1_0_0`]: { st: "vorort", ts: TS, name: k.name } },
  "state:durchfuehrung": { ...BESTAND[key], [`${W}_1_0`]: { st: "ok", sakra: k.name } },
})[key];
const GESTEN = Object.keys(BESTAND);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"stunden_ohne_plan_write": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'stunden_ohne_plan_write' where key = 'read_from'");

/** L'UPDATE REST que pose src/supabase.js:355 (clé entière), sous la session ; rien ne reste. */
async function schreibt(konto, key, wert) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: konto.sub, role: "authenticated", user_role: konto.drole })]);
    await db.exec("set local role authenticated");
    const r = await db.query("update public.app_state set value = $2 where key = $1 returning key", [key, JSON.stringify(wert)]);
    return r.rows.length === 1 ? "ok" : "0 Zeilen (42501 am Client)";
  } catch (e) {
    return e.code || String(e.message || e);
  } finally {
    await db.exec("rollback");
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(lies("supabase/baseline/rollenrechte-produktion.json"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  for (const [n, k] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${n}@zero-preuve.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [k.sub, `${n}@zero-preuve.test`, k.drole]);
  }
  for (const [key, v] of Object.entries(BESTAND))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① le client : un compte Disposition entre dans SA vue salarié, en écriture, sans garde", () => {
  it("l'onglet « Mitarbeiter » est permis à un compte Disposition, et sa fiche l'y fait entrer", () => {
    expect(sitzungsWelt({ welt: WELT_MA, role: "disposition" })).toBe(WELT_MA);
    expect(weltZugang({ welt: WELT_MA, role: "disposition" })).toEqual({ ok: true });
    const k = KONTEN.material;
    expect(maWeltEinstieg({ mitarbeiterId: k.fiche, email: "material@zero-preuve.test",
      mitarbeiter: [{ id: k.fiche, name: k.name, email: "material@zero-preuve.test" }] })).toEqual({ ziel: "ma", name: k.name });
    expect(maAnsichtSchreibrecht(undefined).darfSchreiben).toBe(true);   // sa propre vue : écriture
  });
  it("App.jsx : la session salarié porte drole \"mitarbeiter\" — la garde de porte se tait", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toContain("const eigeneFiche=kontoWelt===WELT_MA?akteDesKontos:null;");
    expect(app).toContain('if(session.role==="ma")setVerlaufAkteur({name:session.name||"",rolle:"mitarbeiter",drole:"mitarbeiter"');
    setVerlaufAkteur({ name: KONTEN.material.name, rolle: "mitarbeiter", drole: "mitarbeiter" });
    try { expect(torWache("bestaetigung")("antwort")).toBeNull(); } finally { setVerlaufAkteur(null); }
  });
  it("la lecture n'est pas « en part » pour un profil Disposition : l'écriture part ENTIÈRE par REST", () => {
    expect(eigenVorabAn("disposition")).toBe(false);
    expect(eigenVorabAn("mitarbeiter")).toBe(true);
  });
  it("App.jsx : la vue salarié écrit state:ist, state:conf (et conf2, anwesen par ses portes)", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/rueckmeldung\(setIst\(p=>\(\{\.\.\.\(p\|\|\{\}\),\[e\.id\]:\{von,bis,st,ts/);
    expect(app).toContain("if(alleGruen&&!conf[k])setConf({...conf,[k]:new Date().toISOString()});");
    expect(app).toContain("mutiereAnwesen(e.id,{st:s,ts:new Date().toISOString(),name})");
  });
});

describe("② le serveur : AUS, le geste du salarié sur sa propre fiche passe (témoin)", () => {
  for (const [n, k] of Object.entries(KONTEN)) {
    for (const key of GESTEN) {
      it(`AUS · ${n} (sa fiche) écrit ${key}`, async () => {
        expect(await schreibt(k, key, eigeneGeste(k, key))).toBe("ok");
      });
    }
  }
});

describe("③ ROUGE · EIN ne doit fabriquer aucune erreur sur ce geste — il en fabrique", () => {
  beforeAll(() => schalter(true));
  afterAll(() => schalter(false));
  for (const [n, k] of Object.entries(KONTEN)) {
    for (const key of GESTEN) {
      it(`EIN · ${n} (sa fiche, vue salarié) écrit toujours ${key}`, async () => {
        expect(await schreibt(k, key, eigeneGeste(k, key))).toBe("ok");
      });
    }
  }
});
