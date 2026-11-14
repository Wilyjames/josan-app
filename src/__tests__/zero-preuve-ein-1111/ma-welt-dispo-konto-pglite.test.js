// ============================================================
//  ZÉRO PREUVE · EIN `stunden_ohne_plan_write` (11.11.2026) — LE DISPONENT
//  QUI EST AUSSI MITARBEITER. Migration 20261111428600.
//
//  LE CHEMIN : un compte DISPOSITION (profiles.role = 'disposition') dont le
//  profil est materialwirtschaft / kraftstoff / fuhrpark, et qui porte AUSSI
//  une fiche Mitarbeiter (profiles.mitarbeiter_id), entre par l'onglet
//  « Mitarbeiter » de la porte : il atterrit dans SA vue salarié, EN ÉCRITURE
//  (lib/profil-laden.js:328 sitzungsWelt + :345 maWeltEinstieg ;
//  App.jsx:1235 eigeneFiche, :1238 chooseEigeneAkte, :1246/:1263 routage,
//  :3292 <MA>). Là :
//   · la garde de porte se TAIT : l'acteur porte drole "mitarbeiter"
//     (App.jsx:1349 ; lib/torwache.js:77 `!istProfil(drole)`) ;
//   · la lecture n'est pas « en part » (eigenVorabAn : profil chargé ≠
//     mitarbeiter, lib/eigenVorab.js:30) — la clé est lue ENTIÈRE, donc
//     écrite ENTIÈRE par REST (src/supabase.js:355) ;
//   · le SERVEUR juge le profil : app_state_drole() = 'material'
//     (20261029180800:35-36, role ≠ 'mitarbeiter'), donc
//     app_state_dispo_schreib_urteil — que 1950/1960 ferment à EIN.
//  Les gestes de la vue salarié qui écrivent ces clés :
//   · « Schicht bestätigen » / « Woche bestätigen » (App.jsx:20711/:20732 →
//     hooks.js:97/:122 → bestaetigungRepository.antwort/wocheBestaetigen →
//     sSet(state:conf2), modules/bestaetigung/repository.js:212/:268), puis la
//     projection v1 onLegacy → setConf (App.jsx:20672-20673 → :1963
//     spiegelSchreiben("state:conf")) ;
//   · « Ist-Zeit melden » (App.jsx:20612 setIst → :2035 zeitbefundRepository
//     .istSetzen → modules/zeitbefund/repository.js:490 spiegelEintrag
//     ("state:ist") ; repli App.jsx:2060) ;
//   · Anwesenheit (App.jsx:20959 mutiereAnwesen → :2166/:2169
//     sSet("state:anwesen")).
//   (state:wa et state:durchfuehrung : la vue salarié ne les écrit pas — la
//   sakraMeldung, App.jsx:21015, n'écrit que le journal,
//   durchfuehrung/repository.js:206-230.)
//  Sans 428600 : AUS passe (plan.write), EIN refuse (42501) — erreur fabriquée.
//  Avec 428600 : à EIN il est jugé COMME UN MITARBEITER, entrée par entrée
//  (trg_15_app_state_ma_eigene) : ses entrées passent, celles d'autrui non ;
//  sans fiche, rien ; wa/durchfuehrung restent fermées comme au Mitarbeiter ;
//  le LN-Manager garde state:wa (111960). AUS : comme avant, mot pour mot.
//  Monde : toutes les migrations, droits de production (comme l14).
//  `LOTL_OHNE=1` : sans 428600, ③ est rouge (le constat).  NOMS INVENTÉS.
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

// 14.11.2026 (M2.a2-droits, P1 P07) : A.mig RENUMÉROTE la migration (428600 → 433300, numéros de A.mig) ; on la trouve
// par son NOM, exactement UNE, quel que soit son numéro (le marqueur « 428600 » des greffes reste, dit A.mig).
const MIGRATION = (() => { const l = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /^\d{14}_lot_l_stunden_eigene_fiche_wie_mitarbeiter\.sql$/.test(f));
  if (l.length !== 1) throw new Error(`P07 : migration lot_l_stunden_eigene_fiche_wie_mitarbeiter attendue UNE fois, trouvée ${l.length}`); return l[0]; })();
const OHNE = process.env.LOTL_OHNE === "1";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const uid = (i) => `00000000-0000-4000-8000-0000111195${String(i).padStart(2, "0")}`;
// Trois Disponenten inventés qui sont aussi Mitarbeiter (leur propre fiche) ; bloc i du plan.
const KONTEN = {
  material: { sub: uid(1), drole: "material", name: "Mara Fiktiv", fiche: "zp-mara", bi: 0 },
  kraftstoff: { sub: uid(2), drole: "kraftstoff", name: "Kai Erfunden", fiche: "zp-kai", bi: 1 },
  fuhrpark: { sub: uid(3), drole: "fuhrpark", name: "Fenja Ausgedacht", fiche: "zp-fenja", bi: 2 },
};
const OHNE_FICHE = { sub: uid(4), drole: "material", name: "Nils Ohnefiche" };   // material, sans mitarbeiter_id
const LNB = { sub: uid(5), drole: "lnb", name: "Lena Probe", fiche: "zp-lena" };   // LN-Manager avec fiche
const OTTO = { name: "Otto Beispiel", fiche: "zp-otto" };   // le collègue (pas de compte)
const nk = (n) => n.toLowerCase();   // app_state_ma_namensschluessel des noms simples ci-dessus

// Une semaine À VENIR (la garde lit la fin de la Schicht au plan, comme le banc W4).
const T = "KW47";
const zelle = (name, id) => ["Monteur", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const ZUKUNFT = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 8 - (new Date().getUTCDay() || 7))).toISOString();
const WOCHE = {
  tag: T, monday: ZUKUNFT,
  blocks: Object.values(KONTEN).map((k) => ({
    a: `Baustelle ${k.bi}`, rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [],
    p: [[leer(), zelle(k.name, k.fiche), leer(), leer(), leer(), leer(), leer()],
        [leer(), zelle(OTTO.name, OTTO.fiche), leer(), leer(), leer(), leer(), leer()]],
  })).concat([{ a: "Baustelle 3", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [],   // le bloc d'Otto seul : étranger aux trois
    p: [[leer(), zelle(OTTO.name, OTTO.fiche), leer(), leer(), leer(), leer(), leer()]] }]),
};
const STAMMDATEN = {
  firma: "Fiktiv", schreibrechte: {},
  mitarbeiter: [...Object.values(KONTEN), LNB, OTTO].map((k) => ({ id: k.fiche, name: k.name, email: `${k.fiche}@zero-preuve.test` })),
};
const OTTO_CONF2 = { schichten: { "b0:t1:p1": { st: "bestaetigt" } } };
const BESTAND = {
  "state:ist": { [`${T}_0_1_1`]: { von: "07:05", bis: "19:02", st: "ok", name: OTTO.name } },
  "state:conf": { [`${T}_${nk(OTTO.name)}`]: "2026-11-09" },
  "state:conf2": {
    [`${T}_${nk(OTTO.name)}`]: OTTO_CONF2,
    ...Object.fromEntries(Object.values(KONTEN).map((k) => [`${T}_${nk(k.name)}`, { schichten: { [`b${k.bi}:t1:p0`]: { st: "bestaetigt" } } }])),
  },
  "state:anwesen": { [`${T}_3_1_0`]: { st: "vorort", name: OTTO.name } },
  "state:wa": { [`${T}_${nk(OTTO.name)}`]: "2026-11-09T18:00:00Z" },
  "state:durchfuehrung": { [`${T}_3_1`]: { st: "ok" } },
};
// SES gestes (ce que la vue salarié envoie : la clé entière, plus SA propre entrée).
const EIGEN = {
  "state:ist": (k, v) => ({ ...v, [`${T}_${k.bi}_1_0`]: { von: "07:00", bis: "15:30", st: "gemeldet", maId: k.fiche, name: k.name } }),
  "state:conf2": (k, v) => ({ ...v, [`${T}_${nk(k.name)}`]: { schichten: { [`b${k.bi}:t1:p0`]: { st: "ok" } } } }),
  "state:conf": (k, v) => ({ ...v, [`${T}_${nk(k.name)}`]: "2026-11-11" }),
  "state:anwesen": (k, v) => ({ ...v, [`${T}_${k.bi}_1_0`]: { st: "vorort", name: k.name } }),
};
// Les mêmes gestes sur l'entrée d'AUTRUI (Otto, ou un autre bloc).
const FREMD = {
  "state:ist": (k, v) => ({ ...v, [`${T}_${k.bi}_1_1`]: { von: "07:00", bis: "23:59", st: "gemeldet", name: OTTO.name } }),
  "state:conf2": (k, v) => ({ ...v, [`${T}_${nk(OTTO.name)}`]: { schichten: {} } }),
  "state:conf": (k, v) => ({ ...v, [`${T}_${nk(OTTO.name)}`]: "2026-01-01" }),
  "state:anwesen": (k, v) => ({ ...v, [`${T}_3_1_0`]: { st: "abwesend", name: OTTO.name } }),
  "state:wa": (k, v) => ({ ...v, [`${T}_${nk(OTTO.name)}`]: null }),
  "state:durchfuehrung": (k, v) => ({ ...v, [`${T}_3_1`]: { st: "nicht_durchgefuehrt" } }),
};
// Ganz-Ersetzen : la carte entière vidée.
const LEER = (k, v) => ({});

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"stunden_ohne_plan_write": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'stunden_ohne_plan_write' where key = 'read_from'");

/** L'écriture REST du client (src/supabase.js `set`) : CAS sur la version lue, +1 ;
 *  sous la session du compte ; rien ne reste. "ok" | "0ROWS" (RLS : 42501 au client) | SQLSTATE. */
async function schreibt(konto, key, fn) {
  const vor = (await q("select value, version from public.app_state where key = $1", [key]))[0];
  const wert = fn(konto, JSON.parse(vor.value));
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: konto.sub, role: "authenticated", user_role: konto.drole })]);
    await db.exec("set local role authenticated");
    const r = await db.query("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning key",
      [key, JSON.stringify(wert), vor.version]);
    return r.rows.length === 1 ? "ok" : "0ROWS";
  } catch (e) {
    return e.code || String(e.message || e);
  } finally {
    await db.exec("rollback");
  }
}
const REFUS = ["0ROWS", "42501"];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === MIGRATION)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(lies("supabase/baseline/rollenrechte-produktion.json"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  for (const k of [...Object.values(KONTEN), OHNE_FICHE, LNB]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${k.sub}@zero-preuve.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv, mitarbeiter_id) values ($1, $2, 'disposition', $3, true, $4)",
      [k.sub, `${k.sub}@zero-preuve.test`, k.drole, k.fiche || null]);
  }
  const setzen = (key, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  await setzen("app:stammdaten", STAMMDATEN);
  await setzen(`plan:week:${T}`, WOCHE);
  for (const [key, v] of Object.entries(BESTAND)) await setzen(key, v);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① le client : un compte Disposition entre dans SA vue salarié, en écriture, sans garde", () => {
  it("l'onglet « Mitarbeiter » est permis à un compte Disposition, et sa fiche l'y fait entrer", () => {
    expect(sitzungsWelt({ welt: WELT_MA, role: "disposition" })).toBe(WELT_MA);
    expect(weltZugang({ welt: WELT_MA, role: "disposition" })).toEqual({ ok: true });
    const k = KONTEN.material;
    expect(maWeltEinstieg({ mitarbeiterId: k.fiche, email: "x@zero-preuve.test", mitarbeiter: STAMMDATEN.mitarbeiter }))
      .toEqual({ ziel: "ma", name: k.name });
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
  it("MaPlan.jsx : la vue salarié écrit state:ist, state:conf (et conf2, anwesen par ses portes)", () => {
    // 14.11.2026 · ANCRE RÉÉCRITE ET DÉCLARÉE (M2.a2-droits, P1 P04-P07) : la vue salarié est sortie d'App.jsx
    // vers src/modules/ma/MaPlan.jsx (l.183 setIst, l.243 setConf, mutiereAnwesen) ; les trois attentes sont inchangées.
    const app = lies("src/modules/ma/MaPlan.jsx");
    expect(app).toMatch(/rueckmeldung\(setIst\(p=>\(\{\.\.\.\(p\|\|\{\}\),\[e\.id\]:\{von,bis,st,ts/);
    expect(app).toContain("if(alleGruen&&!conf[k])setConf({...conf,[k]:new Date().toISOString()});");
    expect(app).toContain("mutiereAnwesen(e.id,{st:s,ts:new Date().toISOString(),name})");
  });
});

describe("② AUS : mot pour mot comme avant (témoin)", () => {
  for (const [n, k] of Object.entries(KONTEN)) {
    for (const key of Object.keys(EIGEN)) {
      it(`AUS · ${n} écrit sa propre entrée de ${key}`, async () => {
        expect(await schreibt(k, key, EIGEN[key])).toBe("ok");
      });
    }
    for (const key of Object.keys(FREMD)) {
      it(`AUS · ${n} écrit encore l'entrée d'autrui de ${key} (plan.write, comme avant)`, async () => {
        expect(await schreibt(k, key, FREMD[key])).toBe("ok");
      });
    }
  }
  it("AUS · le compte sans fiche écrit comme avant", async () => {
    expect(await schreibt(OHNE_FICHE, "state:ist", FREMD["state:ist"].bind(null, KONTEN.material))).toBe("ok");
  });
});

describe("③ EIN : le geste de la vue salarié passe — sur SES propres entrées", () => {
  beforeAll(() => schalter(true));
  afterAll(() => schalter(false));
  for (const [n, k] of Object.entries(KONTEN)) {
    for (const key of Object.keys(EIGEN)) {
      it(`EIN · ${n} (sa fiche, vue salarié) écrit sa propre entrée de ${key}`, async () => {
        expect(await schreibt(k, key, EIGEN[key])).toBe("ok");
      });
    }
  }
});

describe("④ EIN : les entrées d'AUTRUI restent refusées, la carte entière aussi", () => {
  beforeAll(() => schalter(true));
  afterAll(() => schalter(false));
  for (const [n, k] of Object.entries(KONTEN)) {
    for (const key of Object.keys(FREMD)) {
      it(`EIN · ${n} n'écrit pas l'entrée d'autrui de ${key}`, async () => {
        expect(REFUS).toContain(await schreibt(k, key, FREMD[key]));
      });
    }
    for (const key of Object.keys(BESTAND)) {
      it(`EIN · ${n} ne vide pas ${key} (Ganz-Ersetzen)`, async () => {
        expect(REFUS).toContain(await schreibt(k, key, LEER));
      });
    }
  }
  it("EIN · comme un Mitarbeiter, ni plus ni moins : la case d'un coéquipier de SON Block-Tag (state:anwesen, règle schicht_team, banc W4) passe ; celle d'un autre bloc non", async () => {
    const team = (k, v) => ({ ...v, [`${T}_${k.bi}_1_1`]: { st: "anwesend", name: OTTO.name, von: "sakra" } });
    expect(await schreibt(KONTEN.material, "state:anwesen", team)).toBe("ok");
    expect(REFUS).toContain(await schreibt(KONTEN.material, "state:anwesen", FREMD["state:anwesen"]));
  });
  it("EIN · sans fiche : rien, même sa « propre » entrée", async () => {
    for (const key of Object.keys(EIGEN))
      expect(REFUS, key).toContain(await schreibt({ ...OHNE_FICHE, bi: 0 }, key, EIGEN[key]));
  });
  it("EIN · le LN-Manager garde state:wa (111960) — en entier, comme avant", async () => {
    expect(await schreibt(LNB, "state:wa", FREMD["state:wa"].bind(null, KONTEN.material))).toBe("ok");
    expect(await schreibt(LNB, "state:wa", LEER)).toBe("ok");
  });
  it("EIN · le juge de 428600 ne s'ouvre qu'au cas nommé", async () => {
    if (OHNE) return;
    const urteil = async (k, key) => {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
        return (await db.query("select public.app_state_stunden_fiche_eigen($1) u", [key])).rows[0].u;
      } finally { await db.exec("rollback"); }
    };
    expect(await urteil(KONTEN.material, "state:ist")).toBe(true);
    expect(await urteil(KONTEN.material, "state:material")).toBe(false);
    expect(await urteil(OHNE_FICHE, "state:ist")).toBe(false);
    expect(await urteil(LNB, "state:wa")).toBe(false);
  });
});

describe("④ bis · le juge de 428600 n'est pas une porte REST (A.mig §11.22)", () => {
  it("authenticated reçoit 42501 en l'appelant directement ; ses appelants DEFINER le jugent", async () => {
    if (OHNE) return;
    await db.exec("begin");
    let code = "ok";
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.material.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      await db.query("select public.app_state_stunden_fiche_eigen('state:ist')");
    } catch (e) { code = e.code; } finally { await db.exec("rollback"); }
    expect(code).toBe("42501");
    for (const f of ["app_state_schreibbar", "app_state_ma_eigene_garde", "app_state_stunden_fiche_eigen"])
      expect((await q("select p.prosecdef d from pg_proc p where p.proname = $1", [f]))[0].d, f).toBe(true);
  });
});

describe("⑤ la greffe est idempotente et AUS rend l'écriture d'avant", () => {
  it("rejouée : aucune erreur, une seule marque par fonction", async () => {
    if (OHNE) return;
    await spielen(db, MIGRATION);
    for (const f of ["app_state_schreibbar", "app_state_ma_eigene_garde"]) {
      const d = (await q("select pg_get_functiondef(p.oid) d from pg_proc p where p.proname = $1", [f]))[0].d;
      expect(d.split("428600").length - 1, f).toBe(1);
    }
  });
  it("AUS : material écrit de nouveau l'entrée d'autrui (bascule arrière)", async () => {
    await schalter(false);
    expect(await schreibt(KONTEN.material, "state:ist", FREMD["state:ist"])).toBe("ok");
  });
});

describe("⑥ le ROLLBACK de l'en-tête se joue tel qu'écrit, et rend le refus d'avant", () => {
  it("les deux greffes partent, la fonction aussi ; à EIN le geste est de nouveau refusé", async () => {
    if (OHNE) return;
    const kopf = lies(path.join("supabase/migrations", MIGRATION)).split("\n");
    const ab = kopf.findIndex((l) => l.startsWith("--   do $r$"));
    const bis = kopf.findIndex((l) => l.startsWith("--   drop function if exists public.app_state_stunden_fiche_eigen"));
    expect(ab).toBeGreaterThan(0);
    expect(bis).toBeGreaterThan(ab);
    await db.exec(kopf.slice(ab, bis + 1).map((l) => l.replace(/^--   /, "")).join("\n"));
    for (const f of ["app_state_schreibbar", "app_state_ma_eigene_garde"]) {
      const d = (await q("select pg_get_functiondef(p.oid) d from pg_proc p where p.proname = $1", [f]))[0].d;
      expect(d, f).not.toContain("428600");
      expect(d, f).not.toContain("app_state_stunden_fiche_eigen");
    }
    expect((await q("select to_regprocedure('public.app_state_stunden_fiche_eigen(text)') r"))[0].r).toBeNull();
    await schalter(true);
    expect(REFUS).toContain(await schreibt(KONTEN.material, "state:ist", EIGEN["state:ist"]));
    await schalter(false);
    expect(await schreibt(KONTEN.material, "state:ist", EIGEN["state:ist"])).toBe("ok");
  });
});
