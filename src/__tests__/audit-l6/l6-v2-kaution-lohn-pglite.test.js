// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) — Kaution → Lohn : la PROPOSITION que le Lohn accepte ou refuse
//  (20261130161300 + notifications/logic.js#registerAktionen). PGlite, toutes les migrations,
//  droits de production. Un seul monde : SANS 161300 (le rouge), puis AVEC. DONNÉES INVENTÉES.
//   ① SANS : la cloche du Lohn n'offre que « Öffnen » ; sa décision ne revient jamais à l'Unterkunft
//   ② AVEC, clé AN : « Vorschlag annehmen » / « Ablehnen » ; la décision (sur SA ligne, RLS du
//      destinataire) sonne une fois chez dispo:unterkunft (angenommen / abgelehnt + motif)
//   ②b le déclencheur porte sa clause WHEN : un autre typ, une autre quelle, une cloche déjà décidée, une
//      réécriture sans décision → la fonction ne tourne pas (pg_stat_xact_user_functions) ; le cas utile
//      tourne une fois et répond ; josan.intern est rendu à sa valeur d'avant
//   ③ clé AUS : registre et serveur d'hier ; aucune cloche de retour
//   ④ AUCUNE donnée de paie : app_state inchangé (aucune clé state:lohn%, aucun Abzug), aucune ligne effacée
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { aktionenFuer, KAUTION_LOHN_ENTSCHEID_SCHALTER } from "../../modules/notifications/logic.js";

const M = "20261130161300_unterkunft_kaution_lohn_entscheid.sql";
let db; const rot = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${KAUTION_LOHN_ENTSCHEID_SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${KAUTION_LOHN_ENTSCHEID_SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${KAUTION_LOHN_ENTSCHEID_SCHALTER}' where key = 'read_from'`);
async function vorschlag(buchung) {   // la cloche que kautionSchluessel.js fait partir chez dispo:lohn
  await q("select set_config('josan.intern', 'on', false)");
  await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id)
           values ($1, 'dispo:lohn', 'unterkunft_kaution', 'wichtig', 'Lohnabzug vorgeschlagen (Kaution einbehalten)', 'X: 50,00 € — Schaden. Entscheidung beim Lohn.', '{"view":"lohn"}', $2)`,
  [KONTEN.lohn.sub, "uk-kaution-lohnabzug:" + buchung]);
  await q("select set_config('josan.intern', '', false)");
}
// les gestes de la cloche (notifications/repository.js tables#bestaetigen / #ablehnen), en Lohn
const annehmen = (b) => als(db, "lohn", () => q("update public.notifications set bestaetigt_am = now() where quelle_id = $1 and bestaetigt_am is null", ["uk-kaution-lohnabzug:" + b]));
const ablehnen = (b, grund) => als(db, "lohn", () => q("update public.notifications set bestaetigt_am = now(), abgelehnt_am = now(), ablehnung_grund = $2 where quelle_id = $1 and bestaetigt_am is null", ["uk-kaution-lohnabzug:" + b, grund]));
const antworten = () => q("select empfaenger_id, an, quelle_id, titel, text, ziel, prioritaet::text p from public.notifications where quelle_id like 'uk-kaution-entscheid:%' order by quelle_id, empfaenger_id");
const stand = async () => (await q("select count(*)::int n, md5(coalesce(string_agg(key || ':' || md5(value::text), ',' order by key), '')) h, count(*) filter (where key like 'state:lohn%')::int lohn from public.app_state"))[0];
const glocke = (o = {}) => ({ id: "uk-kaution-lohnabzug:B1", an: "dispo:lohn", typ: "unterkunft_kaution", prioritaet: "wichtig", titel: "Lohnabzug vorgeschlagen (Kaution einbehalten)", text: "X", ziel: { view: "lohn" }, ...o });

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M] });
  rot.app = await stand();
  for (const b of ["B1", "B2", "B3", "B4"]) await vorschlag(b);
  await schalter(true);
  await annehmen("B1");
  rot.antworten = await antworten();
  await spielen(db, M); await spielen(db, M);   // rejouable
  await schalter(false);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("L6 v2 · ① SANS : la proposition reste sans réponse (rouge)", () => {
  it("la cloche du Lohn n'offre que « Öffnen » ; sa décision ne revient pas", () => {
    expect(aktionenFuer(glocke(), { kautionLohn: false }).some((a) => a.label === "Öffnen")).toBe(true);
    expect(aktionenFuer(glocke(), { kautionLohn: false }).some((a) => a.kind === "bestaetigen" || a.kind === "ablehnen")).toBe(false);
    expect(rot.antworten).toEqual([]);
  });
});

describe("L6 v2 · ② AVEC, clé AN", () => {
  it("le registre offre « Vorschlag annehmen » et « Ablehnen » — sur la seule proposition de Kaution", () => {
    const a = aktionenFuer(glocke(), { kautionLohn: true });
    expect(a.filter((x) => x.kind === "bestaetigen" || x.kind === "ablehnen").map((x) => [x.key, x.label, x.kind])).toEqual([
      ["annehmen", "Vorschlag annehmen", "bestaetigen"], ["ab", "Ablehnen", "ablehnen"]]);
    expect(aktionenFuer(glocke({ id: "uk-kaution-rueckgabe:B1" }), { kautionLohn: true }).some((x) => x.key === "annehmen")).toBe(false);
    expect(aktionenFuer(glocke({ typ: "unterkunft_bedarf" }), { kautionLohn: true }).some((x) => x.key === "annehmen")).toBe(false);
  });
  it("annehmen → une cloche chez dispo:unterkunft ; ablehnen → le motif ; une seule réponse", async () => {
    await schalter(true);
    await annehmen("B2");
    await ablehnen("B3", "Schaden war schon vorher da");
    await annehmen("B2");   // rejouer : rien (bestaetigt_am déjà posé)
    const z = await antworten();
    const uk = z.filter((x) => x.empfaenger_id === KONTEN.unterkunft.sub);
    expect(uk.map((x) => [x.quelle_id, x.titel, x.text, x.p, x.ziel])).toEqual([
      ["uk-kaution-entscheid:B2", "Lohnabzug angenommen (Kaution)", "Der Lohn übernimmt den vorgeschlagenen Abzug aus der Kaution.", "info", { view: "unterkunft" }],
      ["uk-kaution-entscheid:B3", "Lohnabzug abgelehnt (Kaution)", "Der Lohn hat den vorgeschlagenen Abzug aus der Kaution abgelehnt: Schaden war schon vorher da.", "info", { view: "unterkunft" }]]);
    expect(z.every((x) => x.an === "dispo:unterkunft")).toBe(true);
    expect(z.some((x) => x.empfaenger_id === KONTEN.lohn.sub || x.empfaenger_id === KONTEN.ma.sub)).toBe(false);
    expect(z.some((x) => x.quelle_id === "uk-kaution-entscheid:B1")).toBe(false);   // décidée avant la pose : rien après coup
    await schalter(false);
  });
});

describe("L6 v2 · ②b le déclencheur ne s'exécute que dans le cas utile (WHEN), et rend josan.intern", () => {
  // combien de fois la fonction a tourné DANS la transaction (pg_stat_xact_user_functions, track_functions = all)
  const appels = async () => (await q("select coalesce(sum(calls), 0)::int n from pg_stat_xact_user_functions where funcname = 'unterkunft_kaution_entscheid_melden'"))[0].n;
  async function inTx(fn) { await db.exec("begin"); try { await db.exec("set local track_functions = 'all'"); return await fn(); } finally { await db.exec("rollback"); } }
  it("le déclencheur porte sa clause WHEN (typ, quelle, bestaetigt_am NULL → date)", async () => {
    const d = (await q("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_85_kaution_lohn_entscheid'"))[0].d;
    expect(d).toMatch(/AFTER UPDATE OF bestaetigt_am ON public\.notifications/);
    expect(d).toMatch(/WHEN \(\(\(new\.typ = 'unterkunft_kaution'::text\) AND \(new\.quelle_id ~~ 'uk-kaution-lohnabzug:%'::text\) AND \(old\.bestaetigt_am IS NULL\) AND \(new\.bestaetigt_am IS NOT NULL\)\)\)/);
  });
  it("AN : une cloche d'un autre typ, une autre quelle, une cloche déjà décidée → la fonction ne tourne pas", async () => {
    await schalter(true);
    try {
      await q("select set_config('josan.intern', 'on', false)");
      await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values
               ($1, 'dispo:lohn', 'unterkunft_bedarf', 'info', 'Anderer Typ', 'X', 'uk-kaution-lohnabzug:B8'),
               ($1, 'dispo:lohn', 'unterkunft_kaution', 'info', 'Andere Quelle', 'X', 'uk-kaution-rueckgabe:B8')`, [KONTEN.lohn.sub]);
      await q("select set_config('josan.intern', '', false)");
      const n = await inTx(async () => {
        await q("update public.notifications set bestaetigt_am = now() where empfaenger_id = $1 and quelle_id in ('uk-kaution-lohnabzug:B8', 'uk-kaution-rueckgabe:B8')", [KONTEN.lohn.sub]);
        await q("update public.notifications set bestaetigt_am = now() where quelle_id = 'uk-kaution-lohnabzug:B2'");   // déjà décidée : old.bestaetigt_am non nul
        await q("update public.notifications set titel = 'neu' where quelle_id = 'uk-kaution-lohnabzug:B3'");          // réécriture sans bestaetigt_am
        return appels();
      });
      expect(n).toBe(0);
      expect((await antworten()).some((x) => x.quelle_id === "uk-kaution-entscheid:B8")).toBe(false);
    } finally { await schalter(false); }
  });
  it("AN : le cas utile tourne et répond toujours ; josan.intern est rendu tel qu'il était", async () => {
    await schalter(true);
    try {
      await vorschlag("B5");
      const r = await inTx(async () => {
        await q("select set_config('josan.intern', 'vorher', true)");
        await q("update public.notifications set bestaetigt_am = now() where quelle_id = 'uk-kaution-lohnabzug:B5'");
        return { n: await appels(), intern: (await q("select current_setting('josan.intern', true) v"))[0].v,
          antwort: (await q("select count(*)::int n from public.notifications where quelle_id = 'uk-kaution-entscheid:B5'"))[0].n };
      });
      expect({ n: r.n, intern: r.intern }).toEqual({ n: 1, intern: "vorher" });
      expect(r.antwort).toBeGreaterThan(0);
      await annehmen("B5");   // hors transaction : la réponse reste
      expect((await antworten()).some((x) => x.quelle_id === "uk-kaution-entscheid:B5" && x.empfaenger_id === KONTEN.unterkunft.sub)).toBe(true);
    } finally { await schalter(false); }
  });
});

describe("L6 v2 · ③ clé AUS", () => {
  it("le serveur se tait", async () => {
    const n = (await antworten()).length;
    await annehmen("B4");
    expect((await antworten()).length).toBe(n);
  });
});

describe("L6 v2 · ④ aucune donnée de paie", () => {
  it("app_state inchangé (aucune clé state:lohn%, aucun Abzug) ; les cloches du Lohn restent", async () => {
    expect(await stand()).toEqual(rot.app);
    expect((await q("select count(*)::int n from public.notifications where quelle_id like 'uk-kaution-lohnabzug:%'"))[0].n).toBe(6);   // B1–B5 et la cloche d'un autre typ (B8)
  });
});
