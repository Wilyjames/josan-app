// ============================================================
//  M10 (04.12) — LOT G2 « DES PALIERS D'ESCALADE RÉELS » : GLEICHLAUF (clé zwilling:eskalation_1204 ; migration 20261204100050).
//  Le MÊME scénario joué par le moteur réel (PGlite : netz_motor_ticken, un passage toutes les 6 h, douze jours) et par les DEUX
//  jumeaux (reglerSimulation.rejoue, le modèle ; reglerSimulationSchnell.rejoueSchnell, le rapide) depuis netz_zwilling_verlauf :
//   ① clé AN : netz_zwilling_verlauf rend `eskalation` { "ablauf#nr": chaîne } (= netz_eskalation_ketten : chaîne de l'étape,
//      sinon de l'Ablauf, garde-fous appliqués) ; le moteur sonne les paliers de la chaîne aux jours de la chaîne (un palier
//      absent sauté, la chaîne épuisée : plus rien) ; sans chaîne : l'échelle d'hier ; un pas NON classé « frei » ne garde que
//      erinnerung / leitung ; les jumeaux font de même : MÊMES GESTES (palier, état, jour, destinataires) ; ancien = rapide à
//      l'octet (takt 360 et 60, testmodus einstellung / aus) ;
//   ② serveur, clé ABSENTE / « aus » / « AN » : `eskalation` absent, la réponse = celle d'hier (lot S-2, 20261204100000) À L'OCTET
//      (md5, même jeu, le sel neutralisé des deux côtés) ; AN : la réponse moins `eskalation` = hier ; prosrc = lot S-2 + les
//      seules lignes « -- lot G2 » ; droits ; rien n'est écrit ;
//   ③ clé absente, le même scénario (chaînes posées dans la table, sans effet) : l'échelle d'hier, moteur = ancien = rapide.
//  DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, berlinTag } from "../reglerSimulation.js";
import { rejoueSchnell } from "../reglerSimulationSchnell.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:eskalation_1204";
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const EL = KONTEN.einsatzleiter.sub;
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08", "2026-11-09", "2026-11-10",
  "2026-11-11", "2026-11-12", "2026-11-13"];
const TAKT = 360;
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204100050_netz_eskalation.sql");
const MS = lies("supabase/migrations/20261204100000_netz_signal_schwelle.sql");
const INV = lies("supabase/rollback/20261204100050_netz_eskalation_inverse.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };

/** les Abläufe : [id, nom, étapes, classé « frei » ?] */
const ABLAEUFE = [
  ["bau_kette", "Baustelle Kette", [{ nr: 1, funktion_id: "verwaltung", titel: "Material sichten", frist_werktage: 1 }], true],
  ["pruef_ablauf", "Pruefablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Ablage sichten", frist_werktage: 1 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Lage sichten", frist_werktage: 1 }], true],
  ["std_ablauf", "Standardablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Unterlagen sichten", frist_werktage: 1 }], true],
  ["ungeprueft", "Ungeprueft", [{ nr: 1, funktion_id: "verwaltung", titel: "Ordner sichten", frist_werktage: 1 }], false],
];
/** les chaînes : [ablauf, nr (0 = l'Ablauf), chaîne, par l'Übernehmen (true) ou posée dans la table (false : un pas non classé)] */
const K = (...x) => x.map(([palier, nach_werktagen]) => ({ palier, nach_werktagen }));
const KETTEN = [
  ["bau_kette", 1, K(["erinnerung", 1], ["leitung", 3]), true],
  ["pruef_ablauf", 0, K(["vertretung", 2], ["gf", 4]), true],
  ["pruef_ablauf", 2, K(["erinnerung", 2]), true],
  ["ungeprueft", 0, K(["erinnerung", 1], ["vertretung", 2], ["leitung", 3], ["gf", 4]), false],
];
const ERG = { art: "eskalation", von: "2026-10-01", stichtag: "2026-11-01", gesten_alt: 4, gesten_neu: 2 };

async function szenario({ an }) {
  const db = await weltAufbauen();
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  await Q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(TAGE[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an",
      "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", [CLE]: "an" })]);
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  const klasse = (art, element, fp) => Q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, 'frei', 'Banc G2', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
  for (const [id, name, schritte, frei] of ABLAEUFE) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, J(schritte)]);
    if (frei) {
      await klasse("ablauf", id, name);
      for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
    }
  }
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 20, max_glocken_pro_lauf: 20 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) expect(await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, 'erinnern', 3, 'banc') r", [id])).toMatchObject({ stufe: 3 });
  // les chaînes : par l'Übernehmen de la Leitung (la clé allumée le temps de l'écrire) ; le pas non classé : posée dans la table
  const refus = {};
  for (const [ablauf, nr, kette, rpc] of KETTEN) {
    if (rpc) {
      const r = await ALS("chefin", "select public.netz_eskalation_anwenden($1::jsonb, 'Banc Gleichlauf', 0, $2::jsonb) r",
        [J({ art: "eskalation", ablauf_id: ablauf, nr: nr || null, wert: kette, quelle: "hand" }), J(ERG)]);
      expect(r, `${ablauf}#${nr}`).toMatchObject({ ablauf_id: ablauf, nr });
    } else {
      refus[`${ablauf}#${nr}`] = await ALS("chefin", "select public.netz_eskalation_anwenden($1::jsonb, 'Banc Gleichlauf', 0, $2::jsonb) r",
        [J({ art: "eskalation", ablauf_id: ablauf, nr, wert: kette }), J(ERG)]);
      await Q("insert into public.netz_eskalation_ketten (ablauf_id, nr, kette, version) values ($1, $2, $3, 99)", [ablauf, nr, J(kette)]);
    }
  }
  if (!an) await Q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
  // les étapes suivies : ouvertes avant la fenêtre, échéance le premier jour (pas de lissage de l'arriéré)
  for (const [id, , schritte] of ABLAEUFE) {
    for (const s of schritte) {
      await Q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ($1, $2, 'a1', 'motor', $3, $4, $5, '2026-10-30 08:00+00')`, [id, s.nr, s.funktion_id, s.funktion_id === "verwaltung" ? VW : EL, TAGE[0]]);
    }
  }
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(TAGE[0]));
  await Q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [s0]);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  const umstellen = async (t0, P) => {
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const dauer = [];
  for (const tag of TAGE) {
    await heute(tag);
    const m = await mitternacht(tag);
    for (let k = 0; k * TAKT < 1440; k += 1) {
      const P = iso(m + k * TAKT * 60_000);
      const t0 = await jetzt();
      const t = performance.now();
      await Q("select public.netz_motor_ticken()");
      dauer.push(performance.now() - t);
      await umstellen(t0, P);
    }
  }
  const echt = await Q(`select schluessel, aktion, ablauf_id, nr, palier, zustand, stufe, to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag,
      coalesce(cardinality(empfaenger), 0) n
    from public.netz_motor_aktionen where not simuliert order by erstellt_am, schluessel`);
  if (!an) await Q("update public.app_config set value = value || jsonb_build_object($1::text, 'aus') where key = 'read_from'", [CLE]);
  const verlauf = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  const ein = { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen };
  const opts = { stichtag: TAGE.at(-1), takt: TAKT, stufenSchalter: verlauf.schalter.stufen_an };
  return { db, Q, E1, ALS, echt, verlauf, ein, opts, refus, dauer, alt: rejoue(verlauf, ein, opts), schnell: rejoueSchnell(verlauf, ein, opts) };
}

/** un geste comparable : Ablauf#nr, palier, état, jour, nombre de destinataires */
const linieEcht = (S) => S.echt.filter((a) => a.aktion === "erinnern").map((a) => `${a.ablauf_id}#${a.nr}|${a.palier}|${a.zustand}|${a.tag}|${a.n}`).sort();
const linieZw = (r) => r.aktionen.filter((a) => a.aktion === "erinnern").map((a) => `${a.ablauf_id}#${a.nr}|${a.palier}|${a.zustand}|${berlinTag(Date.parse(a.erstellt_am))}|${a.empfaenger}`).sort();
const paliers = (zeilen, schritt) => zeilen.filter((z) => z.startsWith(`${schritt}|`)).map((z) => { const [, p, , tag] = z.split("|"); return `${p}@${tag.slice(5)}`; });

describe("① clé AN : le moteur sonne la chaîne ; les jumeaux (ancien ET rapide) font de même", () => {
  let S;
  beforeAll(async () => { S = await szenario({ an: true }); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("le pas non classé « frei » : l'Übernehmen d'une chaîne avec vertretung / gf est refusé (22023, dans le doute)", () => {
    expect(S.refus["ungeprueft#0"]).toMatch(/^22023 Nicht freigegeben \(ohne_freigabe\)/);
  });
  it("le verlauf porte `eskalation` = les chaînes en vigueur, par étape (Ablauf étendu, étape d'abord, garde-fous appliqués)", () => {
    expect(S.verlauf.eskalation).toEqual({
      "bau_kette#1": K(["erinnerung", 1], ["leitung", 3]),
      "pruef_ablauf#1": K(["vertretung", 2], ["gf", 4]),
      "pruef_ablauf#2": K(["erinnerung", 2]),
      "ungeprueft#1": K(["erinnerung", 1], ["leitung", 3]),
    });
  });
  it("moteur : chaque étape sonne SA chaîne, aux jours de SA chaîne ; sans chaîne : l'échelle d'hier (1 / 2 / 3 / 5)", () => {
    const z = linieEcht(S);
    console.log(`[eskalation] moteur AN : ${J(z)}`);
    expect(paliers(z, "bau_kette#1")).toEqual(["1@11-03", "3@11-05"]);   // vertretung sautée, puis plus rien
    expect(paliers(z, "pruef_ablauf#1")).toEqual(["2@11-04", "4@11-06"]);   // la chaîne de l'Ablauf
    expect(paliers(z, "pruef_ablauf#2")).toEqual(["1@11-04"]);   // la chaîne de l'étape l'emporte, épuisée ensuite
    expect(paliers(z, "std_ablauf#1")).toEqual(["1@11-03", "2@11-04", "3@11-05", "4@11-09"]);   // hier
    expect(paliers(z, "ungeprueft#1")).toEqual(["1@11-03", "3@11-05"]);   // garde-fou : rappeler, prévenir la Leitung — rien d'autre
    expect(S.echt.filter((a) => a.aktion !== "erinnern")).toEqual([]);   // la chaîne ne fait que SONNER : jamais déplacer, jamais exécuter
    expect(S.echt.every((a) => a.zustand === "ausgefuehrt" || a.zustand === "kein_empfaenger")).toBe(true);
  });
  it("jumeau ancien = moteur ; jumeau rapide = moteur ; rapide = ancien À L'OCTET (takt 360 et 60 ; testmodus einstellung / aus)", () => {
    expect(linieZw(S.alt)).toEqual(linieEcht(S));
    expect(linieZw(S.schnell)).toEqual(linieEcht(S));
    expect(J(S.schnell)).toBe(J(S.alt));
    for (const takt of [60]) for (const testmodus of ["einstellung", "aus"]) {
      const o = { ...S.opts, takt, testmodus };
      expect(J(rejoueSchnell(S.verlauf, S.ein, o)), `${takt} ${testmodus}`).toBe(J(rejoue(S.verlauf, S.ein, o)));
    }
  });
  it("sans `eskalation` (la réponse d'hier), le jumeau sonne l'échelle d'hier partout — la chaîne ne dépend QUE de verlauf.eskalation", () => {
    const ohne = { ...S.verlauf }; delete ohne.eskalation;
    const r = rejoue(ohne, S.ein, S.opts);
    for (const s of ["bau_kette#1", "pruef_ablauf#1", "pruef_ablauf#2", "ungeprueft#1"]) expect(paliers(linieZw(r), s), s).toEqual(["1@11-03", "2@11-04", "3@11-05", "4@11-09"]);
    expect(J(rejoueSchnell(ohne, S.ein, S.opts))).toBe(J(r));
    expect(J(rejoue({ ...ohne, eskalation: {} }, S.ein, S.opts))).toBe(J(r));   // vide = aucune chaîne
  });
  it("temps : un passage du moteur (petit monde, clé AN) — mesuré", () => {
    const max = Math.max(...S.dauer);
    console.log(`[eskalation] passage AN (petit monde) : max ${Math.round(max)} ms sur ${S.dauer.length}`);
    expect(max).toBeLessThan(1000);
  });

  describe("② serveur : AUS = hier à l'octet (md5, même jeu)", () => {
    async function vergleich(fn) {
      await S.db.exec("begin");
      try {
        const p = korpus(lies("supabase/migrations/20261201003300_netz_zwilling_verlauf_2.sql"), "netz_zwilling_pseudo").replace("md5(p_salz ||", "md5('fest' ||");
        expect(p).toContain("md5('fest' ||");
        await S.db.exec(`create or replace function public.netz_zwilling_pseudo(p_text text, p_salz text) returns text language plpgsql immutable security definer set search_path = '' as $$${p}$$;`);
        await S.db.exec(`create function public.netz_zwilling_verlauf_hier(p_tage int default 28) returns jsonb language plpgsql volatile security definer set search_path = '' as $$${korpus(MS, "netz_zwilling_verlauf")}$$;
          grant execute on function public.netz_zwilling_verlauf_hier(int) to authenticated;`);
        const lesen = async (f) => {
          await S.Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
          await S.Q("set local role authenticated");
          try { return (await S.E1(`select public.${f}(11)::text r`)).r; } finally { await S.Q("reset role"); }
        };
        return await fn(lesen);
      } finally { await S.db.exec("rollback"); }
    }
    const schalter = (w) => (w === undefined ? S.Q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE])
      : S.Q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [CLE, w]));

    it("clé absente / « aus » / « AN » / « true » : md5(réponse) = md5(réponse d'hier) ; aucune clé `eskalation` ; chaînes pourtant posées", async () => {
      await vergleich(async (lesen) => {
        expect((await S.E1("select count(*)::int n from public.netz_eskalation_ketten")).n).toBe(4);
        for (const w of [undefined, "aus", "AN", "true"]) {
          await schalter(w);
          const hier = await lesen("netz_zwilling_verlauf_hier");
          const neu = await lesen("netz_zwilling_verlauf");
          expect(md5(neu), String(w)).toBe(md5(hier));
          expect(JSON.parse(neu).eskalation, String(w)).toBeUndefined();
        }
      });
    });
    it("clé AN : la réponse moins `eskalation` = hier à l'octet (avec et sans la clé des Schwellen)", async () => {
      await vergleich(async (lesen) => {
        for (const s of [undefined, "an"]) {
          await S.Q(s ? "update public.app_config set value = value || '{\"zwilling:signal_schwelle_1204\": \"an\"}'::jsonb where key = 'read_from'"
            : "update public.app_config set value = value - 'zwilling:signal_schwelle_1204' where key = 'read_from'");
          await schalter("an");
          const hier = JSON.parse(await lesen("netz_zwilling_verlauf_hier"));
          const neu = JSON.parse(await lesen("netz_zwilling_verlauf"));
          const { eskalation, ...rest } = neu;
          expect(md5(J(rest)), String(s)).toBe(md5(J(hier)));
          expect(Object.keys(eskalation).sort(), String(s)).toEqual(["bau_kette#1", "pruef_ablauf#1", "pruef_ablauf#2", "ungeprueft#1"]);
        }
      });
    });
    it("le corps : lot S-2 + les SEULES lignes « -- lot G2 » ; definer, search_path vide, droits d'hier ; rien n'est écrit", async () => {
      const gesetzt = (await S.E1("select prosrc s from pg_proc where oid = 'public.netz_zwilling_verlauf(integer)'::regprocedure")).s;
      // M10-A1 (04.12) intégration 4 : 20261204200010 repose ce corps en dernier (corps G2 + lignes « -- lot T0 ») ; sans ces lignes, le corps de 20261204100050 À L'OCTET — les assertions d'hier jugent ce corps-là (hier : jetzt = prosrc tel quel)
      const jetzt = gesetzt.split("\n").filter((z) => !z.includes("-- lot T0")).join("\n");
      expect(jetzt).toBe(korpus(MIG, "netz_zwilling_verlauf"));
      const ohneG2 = jetzt.split("\n").filter((z) => !/-- lot G2/.test(z)).join("\n");
      expect(md5(ohneG2)).toBe(md5(korpus(MS, "netz_zwilling_verlauf")));
      const plus = jetzt.split("\n").filter((z) => /-- lot G2/.test(z)).join("\n");
      expect(plus).not.toMatch(/\b(insert|update|delete|perform)\b/i);
      expect(INV.includes(`as $$${korpus(MS, "netz_zwilling_verlauf")}$$;`)).toBe(true);   // l'inverse remet hier à l'octet
      const f = await S.E1(`select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') sr
        from pg_proc p where p.oid = 'public.netz_zwilling_verlauf(integer)'::regprocedure`);
      expect(f).toEqual({ d: true, c: ["search_path=\"\""], anon: false, auth: true, sr: true });
      const zahl = () => S.E1("select (select count(*) from public.netz_eskalation_ketten)::int k, (select count(*) from public.netz_eskalation_versionen)::int v, (select count(*) from public.netz_motor_aktionen)::int a");
      const vor = await zahl();
      await schalter("an");
      expect(typeof (await S.ALS("chefin", "select public.netz_zwilling_verlauf(2) r")).eskalation).toBe("object");
      expect(await zahl()).toEqual(vor);
      expect(await S.ALS("ma", "select public.netz_zwilling_verlauf(2) r")).toMatch(/^42501 /);
    });
  });
});

describe("③ clé absente : le même scénario, l'échelle d'hier des deux côtés (chaînes posées, sans effet)", () => {
  let S;
  beforeAll(async () => { S = await szenario({ an: false }); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("pas d'`eskalation` ; chaque étape sonne l'échelle d'hier ; moteur = ancien = rapide ; ancien = rapide à l'octet", () => {
    expect(S.verlauf.eskalation).toBeUndefined();
    const z = linieEcht(S);
    for (const s of ["bau_kette#1", "pruef_ablauf#1", "pruef_ablauf#2", "std_ablauf#1", "ungeprueft#1"]) expect(paliers(z, s), s).toEqual(["1@11-03", "2@11-04", "3@11-05", "4@11-09"]);
    expect(linieZw(S.alt)).toEqual(z);
    expect(linieZw(S.schnell)).toEqual(z);
    expect(J(S.schnell)).toBe(J(S.alt));
  });
});
