// ============================================================
//  AUDIT-R01-R60 · M11 (R30, réserve AUDIT-18-20 E-5) — 19.12.2026, V2-SELBST, suite de A56.
//  « Les droits serveur (RLS) d'une Vertretung ne sont pas rejoués » : ce banc les rejoue sur l'arbre COMPLET des migrations
//  (620000 zwilling_vertretung_bis_lesen comprise), comptes appelés comme PostgREST (rôle authenticated + jwt, ou anon).
//  ① pendant la suppléance : le remplaçant lit le profil couvert (Vertretung + fin réelle `bis`, faits du profil couvert,
//    jamais un fait geschützt, jamais marqué « für mich ») ; un autre compte du bureau : rien ;
//  ② la borne : le dernier jour d'absence compte, le jour du retour non ; le jour est celui de Berlin (22:59:59Z → la veille,
//    23:00:00Z → le jour du retour, en hiver ; 21:59:59Z / 22:00:00Z en été) ;
//  ③ après (00:00 Berlin du retour passé) : plus de Vertretung, plus aucun fait du profil couvert ;
//  ④ refus : compte Mitarbeiter, compte sans profil → 42501 ; anonyme → 42501 ; tables jamais lisibles en direct (42501).
//  Comptes et profils inventés (KONTEN de _welt.js) ; aucune donnée de paie, aucun motif d'absence.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";
import { KONTEN } from "../m2-s-droits/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const ABWESEND = "fuhrpark";      // le profil couvert (tous ses comptes absents)
const VERTRETER = "einsatzleiter"; // le profil qui le couvre
const ANDERER = "verwaltung";      // un autre compte du bureau
let S, HEUTE;
const tag = (n) => (n === 0 ? HEUTE : new Date(Date.parse(`${HEUTE}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10));
const fenster = (von, bis) => S.q("update public.tagesbericht_fenster set von = $1::date, bis = $2::date where id = $3", [von, bis, FID]);
const FID = "0b0b0b0b-0000-4000-8000-000000000011";
const ids = (r) => (r.fakten || []).map((f) => f.id).sort();
const anon = async (sql) => {
  await S.db.exec("begin");
  try { await S.db.exec("set local role anon"); await S.q(sql); await S.db.exec("commit"); return "ok"; } catch (e) { await S.db.exec("rollback"); return String(e.code || ""); }
};
const direkt = async (wer, sql) => {
  await S.db.exec("begin");
  try {
    await S.q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await S.db.exec("set local role authenticated"); await S.q(sql); await S.db.exec("commit"); return "ok";
  } catch (e) { await S.db.exec("rollback"); return String(e.code || ""); }
};

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:ein_zustand_1213": "an" });   // la file commune des faits (sans elle : 55000, rien n'est servi)
  HEUTE = (await S.q("select ((now() at time zone 'Europe/Berlin')::date)::text d"))[0].d;
  await S.q("insert into public.zwilling_vertretung (profil, vertretung) values ($1, $2) on conflict (profil) do update set vertretung = excluded.vertretung", [ABWESEND, VERTRETER]);
  await S.q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, $3::date, $4::date, 'leitung')", [FID, KONTEN[ABWESEND].sub, tag(-1), tag(0)]);
  await S.q(`insert into public.zwilling_fakten (id, quelle, herkunft, titel, inhaber, geschuetzt) values
    ('m11:offen', 'kompass', 'banc_m11', 'Fakt des vertretenen Profils', $1, false),
    ('m11:geschuetzt', 'kompass', 'banc_m11', 'Geschützter Fakt', $1, true),
    ('m11:vertreter', 'kompass', 'banc_m11', 'Fakt des Vertreters', $2, false)`, [[ABWESEND], [VERTRETER]]);
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("⓪ l'arbre complet", () => {
  it("toutes les migrations, 620000 comprise ; la fonction de lecture est posée, ouverte à authenticated seulement", async () => {
    expect(migrationsListe()).toContain("20261219620000_zwilling_vertretung_bis.sql");
    expect(await S.q(`select has_function_privilege('authenticated', 'public.zwilling_vertretung_bis_lesen()', 'execute') a,
      has_function_privilege('anon', 'public.zwilling_vertretung_bis_lesen()', 'execute') n,
      has_function_privilege('authenticated', 'public.zwilling_vertreten_von(uuid, date)', 'execute') v`)).toEqual([{ a: true, n: false, v: false }]);
  });
});

describe("① pendant la suppléance", () => {
  it("le remplaçant lit le profil couvert : Vertretung, fin réelle = demain, faits ouverts du profil (jamais geschützt, jamais « für mich »)", async () => {
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, VERTRETER)).toEqual([{ profil: ABWESEND, durch: VERTRETER, datum: HEUTE, bis: tag(1) }]);
    const f = await S.rpc("zwilling_fakten_lesen", {}, VERTRETER);
    expect(f.vertreten).toEqual([ABWESEND]);
    expect(ids(f)).toEqual(["m11:offen", "m11:vertreter"]);
    expect(f.fakten.find((x) => x.id === "m11:offen").fuer_mich).toBe(false);
    expect(f.fakten.find((x) => x.id === "m11:vertreter").fuer_mich).toBe(true);
    expect(JSON.stringify(f)).not.toMatch(/krank|urlaub|grund/i);
  }, 600_000);
  it("un autre compte du bureau : aucune Vertretung, aucun fait du profil couvert", async () => {
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, ANDERER)).toEqual([]);
    const f = await S.rpc("zwilling_fakten_lesen", {}, ANDERER);
    expect(f.vertreten).toEqual([]);
    expect(ids(f)).not.toContain("m11:offen");
  }, 600_000);
});

describe("② la borne : 00:00 Berlin du jour du retour", () => {
  it("dernier jour d'absence : couvert ; jour du retour : plus rien ; le jour est celui de Berlin (hiver, été)", async () => {
    const von = (d) => S.q("select public.zwilling_vertreten_von($1::uuid, $2::date) v", [KONTEN[VERTRETER].sub, d]).then((r) => r[0].v);
    expect(await von(tag(0))).toEqual([{ profil: ABWESEND, durch: VERTRETER }]);
    expect(await von(tag(1))).toEqual([]);
    expect(await von(tag(-2))).toEqual([]);
    expect(await S.q(`select (('2026-12-21T22:59:59Z'::timestamptz at time zone 'Europe/Berlin')::date)::text a,
      (('2026-12-21T23:00:00Z'::timestamptz at time zone 'Europe/Berlin')::date)::text b,
      (('2026-07-01T21:59:59Z'::timestamptz at time zone 'Europe/Berlin')::date)::text c,
      (('2026-07-01T22:00:00Z'::timestamptz at time zone 'Europe/Berlin')::date)::text d`)).toEqual([{ a: "2026-12-21", b: "2026-12-22", c: "2026-07-01", d: "2026-07-02" }]);
    // la lecture du serveur prend CE jour-là : même expression dans le corps posé
    const k = (await S.q("select pg_get_functiondef('public.zwilling_vertretung_bis_lesen()'::regprocedure) d"))[0].d;
    expect(k).toContain("(now() at time zone 'Europe/Berlin')::date");
  }, 600_000);
});

describe("③ après : le retour est passé", () => {
  it("absence finie hier : le remplaçant ne lit plus rien du profil couvert", async () => {
    await fenster(tag(-3), tag(-1));
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, VERTRETER)).toEqual([]);
    const f = await S.rpc("zwilling_fakten_lesen", {}, VERTRETER);
    expect(f.vertreten).toEqual([]);
    expect(ids(f)).toEqual(["m11:vertreter"]);
  }, 600_000);
  it("absence ouverte (bis null) : couvert, fin « offen » (null) ; refermée : plus rien", async () => {
    await fenster(tag(-1), null);
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, VERTRETER)).toEqual([{ profil: ABWESEND, durch: VERTRETER, datum: HEUTE, bis: null }]);
    await fenster(tag(-3), tag(-1));
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, VERTRETER)).toEqual([]);
  }, 600_000);
});

describe("④ refus", () => {
  it("Mitarbeiter, compte sans profil → 42501 ; anonyme → 42501 ; tables jamais lisibles en direct", async () => {
    await fenster(tag(-1), tag(0));
    for (const wer of ["ma", "ohne"]) {
      expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, wer), wer).toEqual({ __fehler: "42501" });
      expect(await S.rpc("zwilling_fakten_lesen", {}, wer), wer).toEqual({ __fehler: "42501" });
    }
    expect(await anon("select public.zwilling_vertretung_bis_lesen()")).toBe("42501");
    expect(await anon("select public.zwilling_fakten_lesen()")).toBe("42501");
    for (const t of ["zwilling_vertretung", "zwilling_fakten", "tagesbericht_fenster"]) {
      expect(await direkt(VERTRETER, `select count(*) from public.${t}`), t).toBe("42501");
      expect(await anon(`select count(*) from public.${t}`), t).toBe("42501");
    }
    expect(await direkt(VERTRETER, `select public.zwilling_vertreten_von('${KONTEN[VERTRETER].sub}'::uuid, current_date)`)).toBe("42501");
    // pendant, le remplaçant lit toujours (le refus ne vient pas d'un état cassé)
    expect((await S.rpc("zwilling_vertretung_bis_lesen", {}, VERTRETER)).map((z) => z.profil)).toEqual([ABWESEND]);
  }, 600_000);
});
