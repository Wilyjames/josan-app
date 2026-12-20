// =============================================================================
// Z1 LOT N3 (13.12.2026) — Kraftstoff : les deux cloches d'action comptent au badge (fix:ks_glocken_badge_1213).
// CONSTAT (banc e, ③) : le 1er rappel « Tankbeleg fehlt noch » (J+3) part en « normal » (rangé « info » au serveur) et
// « Tankbeleg eingereicht — bitte prüfen » au Kraftstoff-Manager en « info » : ni l'une ni l'autre n'entrent au badge
// (istOffen : seules wichtig/kritisch comptent). Les deux demandent pourtant un geste (déposer / prüfen).
// CE QUE LE BANC FIGE : clé AUS = le comportement d'hier (reproduit le défaut) ; clé AN = wichtig partout (navigateur,
// règle serveur _ks_beleg_mahnungen_soll, RPC tankbeleg_einreichen du mode tables) ; l'inverse rend le corps d'hier.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { tankbelegMahnungen, KS_BADGE_SCHALTER } from "../../modules/kraftstoff/logic.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { basisAufbauen, code, KONTEN } from "../droits-fuites/_basis.js";

afterEach(() => F._readFromFuerBank({}));
const KEY = "fix:ks_glocken_badge_1213";
const TAG_MS = 86400000;
const AB = Date.parse("2026-12-01T08:00:00.000Z");
// un état de magasin minimal : une transaction versée, Tankbeleg « fehlt »
const X = { id: "a1", maId: "anna-a", name: "Test Anna", status: "angenommen", createdAt: "2026-11-30T08:00:00.000Z",
  transaktion: { id: "t1", betrag: 40, gesendetAm: new Date(AB).toISOString() }, beleg: { id: "b1", status: "fehlt" } };
const S = { anfragen: [{ id: "a1", maId: "anna-a", name: "Test Anna", status: "angenommen", createdAt: "2026-11-30T08:00:00.000Z" }],
  transaktionen: [{ id: "t1", anfrageId: "a1", maId: "anna-a", betrag: 40, gesendetAm: new Date(AB).toISOString() }],
  belege: [{ id: "b1", transaktionId: "t1", status: "fehlt" }] };
const am = (d) => new Date(AB + d * TAG_MS + 3600000);

describe("e-n3 ① navigateur : le rappel J+3", () => {
  it("le nom de la clé est celui de la fiche", () => {
    expect(KS_BADGE_SCHALTER).toBe(KEY);
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/fix-ks-glocken-badge-1213.md"))).toBe(true);
  });
  it("AUS : J+3 « normal », hors badge (le défaut) ; J+7 wichtig inchangé", () => {
    const m3 = tankbelegMahnungen([X], am(3)).meldungen;
    expect(m3.map((m) => [m.id, m.prioritaet])).toEqual([["ks-beleg-mahnung:b1:3", "normal"]]);
    expect(istOffen(m3[0])).toBe(false);
    expect(tankbelegMahnungen([X], am(7)).meldungen.map((m) => m.prioritaet)).toEqual(["wichtig"]);
  });
  it("AN : J+3 wichtig (compte) ; J+7 wichtig, J+14 kritisch au MA : inchangés ; id, texte et destinataire identiques", () => {
    const aus = tankbelegMahnungen([X], am(3)).meldungen;
    F._readFromFuerBank({ [KEY]: "an" });
    const an = tankbelegMahnungen([X], am(3)).meldungen;
    expect(an.map((m) => m.prioritaet)).toEqual(["wichtig"]);
    expect(istOffen(an[0])).toBe(true);
    const ohnePrio = (l) => l.map((m) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== "prioritaet")));
    expect(ohnePrio(an)).toEqual(ohnePrio(aus));
    expect(tankbelegMahnungen([X], am(7)).meldungen.map((m) => m.prioritaet)).toEqual(["wichtig"]);
    expect(tankbelegMahnungen([X], am(14)).meldungen.filter((m) => m.an === "ma:anna-a").map((m) => m.prioritaet)).toEqual(["kritisch"]);
  });
});

describe("e-n3 ② serveur (PGlite) : _ks_beleg_mahnungen_soll et la RPC tankbeleg_einreichen", () => {
  let db;
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const schalter = (an) => q(an
    ? `insert into public.app_config (key, value) values ('read_from', '{"${KEY}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`
    : `update public.app_config set value = value - '${KEY}' where key = 'read_from'`);
  const soll = async (d) => (await q("select o_quelle, o_an, o_prio from public._ks_beleg_mahnungen_soll($1::jsonb, $2::timestamptz) order by o_quelle, o_an", [JSON.stringify(S), am(d).toISOString()]))
    .map((r) => [r.o_quelle, r.o_an, r.o_prio]);
  let MA;
  const u = (n) => `00000000-0000-4000-8000-0000121320${String(n).padStart(2, "0")}`;
  const tx = async (n) => {
    await q("insert into public.kraftstoff_anfragen (id, mitarbeiter_id, besonderheit, besonderheit_grund) values ($1, $2, true, 'Test')", [u(n), MA]);
    await q("insert into public.kraftstoff_transaktionen (id, anfrage_id, betrag) values ($1, $2, 50)", [u(n + 1), u(n)]);
    await q("insert into public.tankbelege (transaktion_id, betrag_gesendet, status) values ($1, 50, 'fehlt') on conflict do nothing", [u(n + 1)]);
    return u(n + 1);
  };
  const eingereichtPrio = async (t) => {
    const b = (await q("select id from public.tankbelege where transaktion_id = $1", [t]))[0].id;
    return [...new Set((await q("select prioritaet::text p from public.notifications where typ = 'tankbeleg_eingereicht' and ref_id = $1", [b])).map((r) => r.p))];
  };
  beforeAll(async () => {
    db = await basisAufbauen();
    MA = (await q("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'T-KS-1', 'Test Kraft') returning id"))[0].id;
    // un destinataire réel du rôle kraftstoff (benachrichtige_rolle lit profiles.rolle)
    await q("update public.profiles set rolle = 'kraftstoff' where id = $1", [KONTEN.kraftstoff.sub]);
    await q("insert into public.dateien (id, bucket, pfad) values ($1, 'bank', 'bank/test-ks-1'), ($2, 'bank', 'bank/test-ks-2')", [u(98), u(99)]);
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("règle serveur — AUS : J+3 « info » (le défaut) ; AN : « wichtig » ; J+7 / J+14 inchangés ; rebascule AUS = info", async () => {
    await schalter(false);
    expect(await soll(3)).toEqual([["ks-beleg-mahnung:b1:3", "ma:anna-a", "info"]]);
    const aus7 = await soll(7), aus14 = await soll(14);
    await schalter(true);
    expect(await soll(3)).toEqual([["ks-beleg-mahnung:b1:3", "ma:anna-a", "wichtig"]]);
    expect(await soll(7)).toEqual(aus7);
    expect(await soll(14)).toEqual(aus14);
    await schalter(false);
    expect(await soll(3)).toEqual([["ks-beleg-mahnung:b1:3", "ma:anna-a", "info"]]);
  }, 120000);

  it("le serveur et le navigateur disent la même priorité sous AN (normal ↔ info, wichtig ↔ wichtig)", async () => {
    await schalter(true); F._readFromFuerBank({ [KEY]: "an" });
    const PRIO = { normal: "info", wichtig: "wichtig", kritisch: "kritisch" };
    for (const d of [3, 7, 14]) {
      const js = tankbelegMahnungen([X], am(d)).meldungen.map((m) => [m.id, m.an, PRIO[m.prioritaet]]).sort();
      expect((await soll(d)).sort()).toEqual(js);
    }
    await schalter(false);
  }, 120000);

  it("RPC tankbeleg_einreichen (mode tables) — AUS : la cloche au rôle kraftstoff reste « info » ; AN : « wichtig »", async () => {
    await schalter(false);
    const t1 = await tx(10);
    expect(await code(db.query("select public.tankbeleg_einreichen($1, $2, 50)", [t1, u(98)]))).toBe("ok");
    const p1 = await eingereichtPrio(t1);
    await schalter(true);
    const t2 = await tx(20);
    expect(await code(db.query("select public.tankbeleg_einreichen($1, $2, 50)", [t2, u(99)]))).toBe("ok");
    const p2 = await eingereichtPrio(t2);
    await schalter(false);
    expect(p1).toEqual(["info"]);
    expect(p2).toEqual(["wichtig"]);
    // le reste du geste est inchangé : statut, Anfrage
    expect((await q("select status::text s from public.tankbelege where transaktion_id = $1", [t2]))[0].s).toBe("eingereicht");
  }, 120000);

  it("droits : la règle serveur n'est exécutable par personne ; tankbeleg_einreichen garde ses droits (MA étranger refusé)", async () => {
    const r = await q("select has_function_privilege('authenticated', 'public._ks_beleg_mahnungen_soll(jsonb, timestamptz)', 'execute') a, has_function_privilege('anon', 'public._ks_beleg_mahnungen_soll(jsonb, timestamptz)', 'execute') b");
    expect([r[0].a, r[0].b]).toEqual([false, false]);
    const vor = (await q("select has_function_privilege('anon', 'public.tankbeleg_einreichen(uuid, uuid, numeric, numeric, text)', 'execute') a"))[0].a;
    expect(vor).toBe(false);
  });

  it("l'inverse : refusé clé AN ; clé AUS : rend les deux corps d'hier — J+3 « info » même sous AN ; la RPC ne lit plus la clé", async () => {
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213200500_n3_ks_badge_inverse.sql"), "utf8");
    await schalter(true);
    expect(await code(db.exec(inv))).toBe("55000");          // garde : la clé AN refuse l'inverse
    expect(await soll(3)).toEqual([["ks-beleg-mahnung:b1:3", "ma:anna-a", "wichtig"]]);
    await schalter(false);
    await db.exec(inv);
    await schalter(true);
    expect(await soll(3)).toEqual([["ks-beleg-mahnung:b1:3", "ma:anna-a", "info"]]);
    const def = (await q("select pg_get_functiondef('public.tankbeleg_einreichen(uuid, uuid, numeric, numeric, text)'::regprocedure) d"))[0].d;
    expect(def).not.toMatch(/ks_glocken_badge/);
    expect(def).toMatch(/'tankbeleg_eingereicht', 'info'/);
    await schalter(false);
  }, 120000);
});
