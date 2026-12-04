// ============================================================
//  M10 (04.12) — LOT S-2 « LE JUMEAU CONNAÎT LA SCHWELLE » (clé zwilling:signal_schwelle_1204 ; migration 20261204100000 ⑦).
//  Le MÊME scénario joué par le moteur réel (PGlite : netz_motor_ticken, un passage par heure, trois jours) et par les DEUX
//  jumeaux (reglerSimulation.rejoue, le modèle ; reglerSimulationSchnell.rejoueSchnell, le rapide) depuis netz_zwilling_verlauf :
//   ① clé AN : netz_zwilling_verlauf rend `schwellen` { signal: heures } (lignes > 0, signal pseudonymisé comme vorschlaege.quelle,
//      même sel) ; le moteur retient un départ de niveau ≥ 2 tant que la proposition est plus jeune que la Schwelle de son signal
//      (porte ⑥) ; les jumeaux font de même : MÊMES DÉPARTS AUX MÊMES HEURES (à la microseconde près : bord strict) ; un signal
//      parti pendant l'attente : fermé (signal_weg), jamais démarré ; sans Schwelle / Schwelle 0 : départ immédiat ;
//      ancien = rapide à l'octet (AN, takt 60 et 15) ;
//   ② clé ABSENTE : `schwellen` absent, la réponse = celle d'hier (20261202000310) À L'OCTET — md5 sur le même jeu (le sel tiré
//      au hasard neutralisé des deux côtés : netz_zwilling_pseudo à sel fixe, dans une transaction annulée), clé absente,
//      « aus », « AN » ; AN : la réponse moins `schwellen` = hier ; prosrc = 000310 + les seules lignes « lot S-2 » ; droits ;
//   ③ clé absente, le même scénario : départs immédiats, des deux côtés (Schwellen posées dans la table, sans effet).
//  L'horloge du passage (netz_perf_jetzt, que lit la porte) est celle du passage JOUÉ (minuit de Berlin + k·takt), comme le
//  jumeau ; les autres écritures sont recalées à cette heure (comme le banc gleichlauf-1201). DONNÉES INVENTÉES, aucune personne.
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
const CLE = "zwilling:signal_schwelle_1204";
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const EL = KONTEN.einsatzleiter.sub;
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04"];
const TAKT = 60;
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204100000_netz_signal_schwelle.sql");
const M310 = lies("supabase/migrations/20261202000310_netz_perf_lesen.sql");
const INV = lies("supabase/rollback/20261204100000_netz_signal_schwelle_inverse.sql");
const G2 = lies("supabase/migrations/20261204100050_netz_eskalation.sql");   // M10 (04.12) lot G2 : le verlauf reposé = corps S-2 + lignes « -- lot G2 » (hier : —)
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };

const UU = "0000aaaa000040008000000000000077";   // 32 hexadécimaux sans tiret : pseudonymisé (signal ET clé de schwellen, même sel)
const SIG = { meldung: "glocke:meldung", uu: `glocke:obj_${UU}`, frei: "glocke:frei", null: "glocke:nullwert" };
const SCHWELLEN = [[SIG.meldung, 3], [SIG.uu, 2], [SIG.null, 0]];   // frei : aucune ligne ; nullwert : une ligne à 0 (« aucune »)
/** les propositions : [nom, signal, objet, jour, heure de naissance (Berlin, "HH:MM:SS.ffffff"), passage où elle est écrite] */
const VORSCHLAEGE = [
  ["v1", SIG.meldung, "o1", 0, "02:00:00", 2],
  ["v2", SIG.meldung, "o2", 0, "02:00:00.0005", 2],   // une demi-milliseconde après le passage : le bord strict à la microseconde
  ["v3", SIG.meldung, "o3", 0, "10:30:00", 11],       // née entre deux passages
  ["v4", SIG.meldung, "o4", 0, "20:00:00", 20],       // sa Glocke est retirée à 21:30 (pendant l'attente)
  ["v5", SIG.uu, "o5", 1, "08:00:00", 8],
  ["v6", SIG.frei, "o6", 1, "08:00:00", 8],
  ["v7", SIG.null, "o7", 1, "09:00:00", 9],
  ["v8", SIG.meldung, "o8", 2, "22:45:00", 23],       // trop jeune jusqu'à la fin de la fenêtre
];
const typVon = (sig) => sig.slice("glocke:".length);
const anlassVon = (v) => `${typVon(v[1])}:${v[2]}`;
const WEG = { o4: [0, "21:30:00", 22] };   // objet → [jour, heure du retrait, passage où il est écrit]

/** Un monde, le scénario joué passage par passage (takt minutes) ; rend le moteur, le verlauf et les deux jumeaux. */
async function szenario({ an, weg = WEG }) {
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
  // l'horloge du passage JOUÉ (la porte du lot S la lit) : tb.jetzt pendant le passage, sinon celle d'hier
  await Q(`create or replace function public.netz_perf_jetzt() returns timestamptz language sql stable security definer set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.jetzt', true), '')::timestamptz, (select l.lauf_jetzt from public.netz_perf_lauf l
                    where l.id = 1 and l.xid is not null and l.xid = txid_current_if_assigned()::text), now()) $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(TAGE[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an",
      "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", ...(an ? { [CLE]: "an" } : {}) })]);
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('meldung_start', 'Meldung', 1, $1) on conflict do nothing",
    [J([{ nr: 1, funktion_id: "verwaltung", titel: "Meldung prüfen", frist_werktage: 10 }])]);
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 20, max_glocken_pro_lauf: 20 })])).toMatchObject({ version: 2 });
  expect(await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'meldung_start', 'starten', 3, 'banc') r")).toMatchObject({ stufe: 3 });
  // les Schwellen en vigueur (posées dans la table sous les DEUX états de la clé : AUS, elles ne doivent rien changer)
  for (const [i, [s, h]] of SCHWELLEN.entries()) await Q("insert into public.netz_signal_schwellen (signal, stunden, version) values ($1, $2, $3)", [s, h, i + 1]);
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(TAGE[0]));
  await Q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [s0]);
  const berlin = (tag, hms) => E1("select (($1::date + $2::time)::timestamp at time zone 'Europe/Berlin')::text t", [tag, hms]).then((x) => x.t);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  const umstellen = async (t0, P) => {
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const ids = {};
  for (const [d, tag] of TAGE.entries()) {
    await heute(tag);
    const m = await mitternacht(tag);
    for (let k = 0; k * TAKT < 1440; k += 1) {
      const P = iso(m + k * TAKT * 60_000);
      for (const v of VORSCHLAEGE.filter((x) => x[3] === d && x[5] === k)) {
        await Q("insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id) values ($1, $2, 'info', 'Hinweis', $3)", [VW, typVon(v[1]), v[2]]);
        ids[v[0]] = (await E1(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, erstellt_am)
          values ('starten', 'meldung_start', null, $1, $2, 1, 'offen', $3::timestamptz) returning id::text`, [anlassVon(v), v[1], await berlin(tag, v[4])])).id;
      }
      for (const [o, [wd, hms, wk]] of Object.entries(weg)) {
        if (wd === d && wk === k) await Q("update public.notifications set zurueckgezogen_am = $2::timestamptz where quelle_id = $1 and typ = 'meldung'", [o, await berlin(tag, hms)]);
      }
      await Q("select set_config('tb.jetzt', $1, false)", [P]);
      const t0 = await jetzt();
      await Q("select public.netz_motor_ticken()");
      await Q("select set_config('tb.jetzt', '', false)");
      await umstellen(t0, P);
    }
  }
  const echt = await Q(`select a.schluessel, a.aktion, a.zustand, a.grund, a.anlass, to_char(a.erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD HH24:MI') t
    from public.netz_motor_aktionen a where not a.simuliert order by a.erstellt_am, a.schluessel`);
  const verlauf = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  const ein = { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen };
  const opts = { stichtag: TAGE.at(-1), takt: TAKT, stufenSchalter: verlauf.schalter.stufen_an };
  return { db, Q, E1, ALS, echt, verlauf, ids, ein, opts, alt: rejoue(verlauf, ein, opts), schnell: rejoueSchnell(verlauf, ein, opts) };
}

const nameVon = (S, vid) => Object.entries(S.ids).find(([, id]) => id === vid)?.[0] || `?${vid}`;
/** les départs : « vN @ jour heure » — moteur (la clé porte l'id de la proposition) */
const startsEcht = (S) => S.echt.filter((a) => a.aktion === "starten").map((a) => `${nameVon(S, a.schluessel.replace(/^starten:vorschlag:/, ""))} @ ${a.t} ${a.zustand}`).sort();
const hm = (iso) => { const t = Date.parse(iso); const d = new Date(t); const b = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d); return `${berlinTag(t)} ${b}`; };
const startsZw = (S, r) => r.aktionen.filter((a) => a.aktion === "starten").map((a) => `${nameVon(S, a.schluessel.replace(/^starten:vorschlag:/, ""))} @ ${hm(a.erstellt_am)} ${a.zustand}`).sort();
const zuEcht = (S) => S.echt.filter((a) => a.aktion === "schliessen" && a.schluessel.startsWith("schliessen:vorschlag:")).map((a) => `${nameVon(S, a.schluessel.replace(/^schliessen:vorschlag:/, ""))} @ ${a.t} ${a.zustand}`).sort();
const zuZw = (S, r) => r.aktionen.filter((a) => a.aktion === "schliessen" && a.schluessel.startsWith("schliessen:vorschlag:")).map((a) => `${nameVon(S, a.schluessel.replace(/^schliessen:vorschlag:/, ""))} @ ${hm(a.erstellt_am)} ${a.zustand}`).sort();
const ohneId = (S, k) => k.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/, (id) => nameVon(S, id));
const alleEcht = (S) => S.echt.map((a) => `${ohneId(S, a.schluessel)}|${a.zustand}|${a.t}`).sort();
const alleZw = (S, r) => r.aktionen.map((a) => `${ohneId(S, a.schluessel)}|${a.zustand}|${hm(a.erstellt_am)}`).sort();

describe("① clé AN : le jumeau (ancien ET rapide) retient les départs comme le moteur", () => {
  let S;
  beforeAll(async () => { S = await szenario({ an: true }); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("le verlauf porte `schwellen` : lignes > 0 seulement, la clé du signal pseudonymisée comme vorschlaege.quelle (même sel)", () => {
    const s = S.verlauf.schwellen;
    expect(Object.values(s).sort()).toEqual([2, 3]);
    expect(s[SIG.meldung]).toBe(3);
    expect(Object.keys(s).some((k) => k.includes(UU))).toBe(false);   // jamais l'identifiant en clair
    const q5 = S.verlauf.vorschlaege.find((p) => p.id === S.ids.v5).quelle;
    expect(q5).not.toContain(UU);
    expect(s[q5]).toBe(2);   // la clé = le signal tel que le jumeau le lit
    expect(SIG.null in s || SIG.frei in s).toBe(false);
  });
  it("moteur : départs aux heures de la Schwelle (bord strict à la microseconde) ; v4 fermée signal_weg, jamais démarrée ; v8 encore retenue", () => {
    expect(startsEcht(S)).toEqual([
      "v1 @ 2026-11-02 05:00 ausgefuehrt", "v2 @ 2026-11-02 06:00 ausgefuehrt", "v3 @ 2026-11-02 14:00 ausgefuehrt",
      "v5 @ 2026-11-03 10:00 ausgefuehrt", "v6 @ 2026-11-03 08:00 ausgefuehrt", "v7 @ 2026-11-03 09:00 ausgefuehrt",
    ]);
    expect(zuEcht(S)).toEqual(["v4 @ 2026-11-02 22:00 vorgeschlagen"]);
    expect(S.echt.find((a) => a.schluessel === `schliessen:vorschlag:${S.ids.v4}`).grund).toBe("signal_weg");
  });
  it("jumeau ancien = moteur : mêmes départs aux mêmes heures, même fermeture", () => {
    expect(startsZw(S, S.alt)).toEqual(startsEcht(S));
    expect(zuZw(S, S.alt)).toEqual(zuEcht(S));
  });
  it("jumeau rapide = moteur, et rapide = ancien À L'OCTET (takt 60 et 15)", () => {
    expect(startsZw(S, S.schnell)).toEqual(startsEcht(S));
    expect(zuZw(S, S.schnell)).toEqual(zuEcht(S));
    expect(J(S.schnell)).toBe(J(S.alt));
    const o15 = { ...S.opts, takt: 15 };
    expect(J(rejoueSchnell(S.verlauf, S.ein, o15))).toBe(J(rejoue(S.verlauf, S.ein, o15)));
    for (const testmodus of ["einstellung", "aus"]) {
      const o = { ...S.opts, testmodus };
      expect(J(rejoueSchnell(S.verlauf, S.ein, o)), testmodus).toBe(J(rejoue(S.verlauf, S.ein, o)));
    }
  });
  it("tous les gestes du moteur = ceux du jumeau (clé, état, heure) — ancien et rapide", () => {
    expect(alleZw(S, S.alt)).toEqual(alleEcht(S));
    expect(alleZw(S, S.schnell)).toEqual(alleEcht(S));
    expect(alleEcht(S).length).toBe(7);
  });
  it("sans `schwellen` (la réponse d'hier), le jumeau démarre tout de suite — la porte ne dépend QUE de verlauf.schwellen", () => {
    const ohne = { ...S.verlauf }; delete ohne.schwellen;
    const r = rejoue(ohne, S.ein, S.opts);
    expect(startsZw(S, r).filter((x) => /^v[1-3] /.test(x))).toEqual(["v1 @ 2026-11-02 02:00 ausgefuehrt", "v2 @ 2026-11-02 02:00 ausgefuehrt", "v3 @ 2026-11-02 11:00 ausgefuehrt"]);
    expect(J(rejoueSchnell(ohne, S.ein, S.opts))).toBe(J(r));
    expect(J(rejoue({ ...ohne, schwellen: {} }, S.ein, S.opts))).toBe(J(r));   // vide = aucune
  });

  describe("② serveur : AUS = hier à l'octet (md5, même jeu)", () => {
    /** dans une transaction annulée : le sel au hasard neutralisé (des deux côtés), le corps d'hier posé à côté */
    async function vergleich(fn) {
      await S.db.exec("begin");
      try {
        const p = korpus(lies("supabase/migrations/20261201003300_netz_zwilling_verlauf_2.sql"), "netz_zwilling_pseudo").replace("md5(p_salz ||", "md5('fest' ||");
        expect(p).toContain("md5('fest' ||");
        await S.db.exec(`create or replace function public.netz_zwilling_pseudo(p_text text, p_salz text) returns text language plpgsql immutable security definer set search_path = '' as $$${p}$$;`);
        await S.db.exec(`create function public.netz_zwilling_verlauf_hier(p_tage int default 28) returns jsonb language plpgsql volatile security definer set search_path = '' as $$${korpus(M310, "netz_zwilling_verlauf")}$$;
          grant execute on function public.netz_zwilling_verlauf_hier(int) to authenticated;`);
        const lesen = async (f) => {
          await S.Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
          await S.Q("set local role authenticated");
          try { return (await S.E1(`select public.${f}(2)::text r`)).r; } finally { await S.Q("reset role"); }
        };
        return await fn(lesen);
      } finally { await S.db.exec("rollback"); }
    }
    const schalter = (w) => (w === undefined ? S.Q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE])
      : S.Q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [CLE, w]));

    it("clé absente / « aus » / « AN » : md5(réponse) = md5(réponse d'hier) ; aucune clé `schwellen` ; Schwellen pourtant posées", async () => {
      await vergleich(async (lesen) => {
        expect((await S.E1("select count(*)::int n from public.netz_signal_schwellen where stunden > 0")).n).toBe(2);
        for (const w of [undefined, "aus", "AN"]) {
          await schalter(w);
          const hier = await lesen("netz_zwilling_verlauf_hier");
          const neu = await lesen("netz_zwilling_verlauf");
          expect(md5(neu), String(w)).toBe(md5(hier));
          expect(JSON.parse(neu).schwellen, String(w)).toBeUndefined();
          expect(JSON.parse(neu).vorschlaege.length).toBe(VORSCHLAEGE.length);
        }
      });
    });
    it("clé AN : la réponse moins `schwellen` = hier à l'octet ; `schwellen` = { pseudo(signal): heures }", async () => {
      await vergleich(async (lesen) => {
        await schalter("an");
        const hier = JSON.parse(await lesen("netz_zwilling_verlauf_hier"));
        const neu = JSON.parse(await lesen("netz_zwilling_verlauf"));
        const { schwellen, ...rest } = neu;
        expect(md5(J(rest))).toBe(md5(J(hier)));
        const fest = (await S.E1("select public.netz_zwilling_pseudo($1, 'x') p", [SIG.uu])).p;
        expect(schwellen).toEqual({ [SIG.meldung]: 3, [fest]: 2 });
      });
    });
    it("le corps : 20261202000310 + les SEULES lignes « lot S-2 » ; definer, search_path vide, droits d'hier ; rien n'est écrit", async () => {
      const gesetzt = (await S.E1("select prosrc s from pg_proc where oid = 'public.netz_zwilling_verlauf(integer)'::regprocedure")).s;   // M10 (04.12) lot G2 (hier : jetzt)
      expect(gesetzt.split("\n").filter((z) => !z.includes("-- lot T0")).join("\n")).toBe((G2 && korpus(G2, "netz_zwilling_verlauf")) || korpus(MIG, "netz_zwilling_verlauf"));   // M10 (04.12) lot G2 : 20261204100050 le repose (hier : korpus(MIG)) ; M10-A1 (04.12) intégration 4 : 20261204200010 le repose en dernier = corps G2 + lignes « -- lot T0 » — sans elles, le corps G2 à l'octet (hier : gesetzt tel quel)
      expect(gesetzt).toBe(korpus(lies("supabase/migrations/20261204200010_netz_zwilling_verlauf_g2_t0.sql"), "netz_zwilling_verlauf"));   // M10-A1 (04.12) : le corps posé = celui de la dernière migration qui le repose (assertion ajoutée)
      const jetzt = gesetzt.split("\n").filter((z) => !/-- lot G2/.test(z) && !z.includes("-- lot T0")).join("\n");   // M10 (04.12) lot G2 : sans ses lignes, le corps S-2 (prouvé à l'octet par netz-eskalation-1204-pglite) ; lot T0 : 20261204200000 repose ce corps + une ligne « -- lot T0 » (jugée par netz-geld-stufe1-1204-pglite) (hier : le corps posé tel quel)
      expect(jetzt).toBe(korpus(MIG, "netz_zwilling_verlauf"));
      const hier = korpus(M310, "netz_zwilling_verlauf").split("\n");
      const neu = jetzt.split("\n");
      const plus = neu.filter((z) => !hier.includes(z));
      const minus = hier.filter((z) => !neu.includes(z));
      expect(minus).toEqual(["  return public.netz_perf_salzen(v_roh, gen_random_uuid()::text) || jsonb_build_object('stand', md5(v_roh::text));"]);
      expect(plus.length).toBe(6);
      expect(plus).toContain("  return public.netz_perf_salzen(v_roh, v_salz) || jsonb_build_object('stand', md5(v_roh::text))");   // le même retour, le sel nommé
      for (const z of plus.filter((x) => !/^ {9}(case when s\.signal|from public\.netz_signal_schwellen)|^ {2}return /.test(x))) expect(z).toMatch(/lot S-2/);
      expect(plus.join("\n")).not.toMatch(/\b(insert|update|delete|perform)\b/i);
      expect(INV.includes(`as $$${korpus(M310, "netz_zwilling_verlauf")}$$;`)).toBe(true);   // l'inverse remet hier à l'octet
      const f = await S.E1(`select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') sr
        from pg_proc p where p.oid = 'public.netz_zwilling_verlauf(integer)'::regprocedure`);
      expect(f).toEqual({ d: true, c: ["search_path=\"\""], anon: false, auth: true, sr: true });
      const vor = await S.E1("select (select count(*) from public.netz_signal_schwellen)::int s, (select count(*) from public.netz_motor_aktionen)::int a, (select count(*) from public.netz_signal_schwelle_versionen)::int v");
      expect(typeof (await S.ALS("chefin", "select public.netz_zwilling_verlauf(2) r")).schwellen).toBe("object");
      expect(await S.E1("select (select count(*) from public.netz_signal_schwellen)::int s, (select count(*) from public.netz_motor_aktionen)::int a, (select count(*) from public.netz_signal_schwelle_versionen)::int v")).toEqual(vor);
      expect(await S.ALS("ma", "select public.netz_zwilling_verlauf(2) r")).toMatch(/^42501 /);   // un Mitarbeiter : refusé comme hier
    });
  });
});

describe("③ clé absente : le même scénario, départs immédiats des deux côtés (Schwellen posées, sans effet)", () => {
  let S;
  // sans le retrait de la Glocke de v4 : sous AUS, v4 démarre à 20:00 puis sa Glocke part — le moteur propose alors de fermer la
  // proposition (signal_weg), le jumeau d'hier non (écart ANTÉRIEUR au lot, hors de son périmètre : fiche, « Questions »)
  beforeAll(async () => { S = await szenario({ an: false, weg: {} }); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("pas de `schwellen` ; moteur = jumeau ancien = jumeau rapide (départs, fermetures, tous les gestes) ; ancien = rapide à l'octet", () => {
    expect(S.verlauf.schwellen).toBeUndefined();
    const s = startsEcht(S);
    expect(s.filter((x) => /^v[1-3] /.test(x))).toEqual(["v1 @ 2026-11-02 02:00 ausgefuehrt", "v2 @ 2026-11-02 02:00 ausgefuehrt", "v3 @ 2026-11-02 11:00 ausgefuehrt"]);
    expect(s.some((x) => x.startsWith("v8 @ 2026-11-04 23:00"))).toBe(true);
    expect(startsZw(S, S.alt)).toEqual(s);
    expect(startsZw(S, S.schnell)).toEqual(s);
    expect(zuZw(S, S.alt)).toEqual(zuEcht(S));
    expect(J(S.schnell)).toBe(J(S.alt));
    expect(alleZw(S, S.alt)).toEqual(alleEcht(S));
    expect(alleZw(S, S.schnell)).toEqual(alleEcht(S));
  });
});
