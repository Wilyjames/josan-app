// ============================================================
//  Z1 · Q6 16.6 + annexe 6 (13.12.2026) — 20261213640400_q6_vorausblick_fakten, sur l'arbre ENTIER des migrations.
//   ① additif : deux fonctions neuves, aucune table ; la seule écriture vise les lignes « vorwarnung:% » ; inverse sans effacement
//   ② clés et droits : Leitstand AUS → 55000 ; Q6 AUS → 55000 ; hors bureau → 42501 ; fenêtre hors borne → 22023
//   ③ 16.6 : les faits nourrissent la prévision — semaines closes comptées (0 compris), moyenne des 4 dernières, nommée ;
//      historique court : « zu_wenig_verlauf », aucun chiffre ; semaine hors de l'habitude : « ungewoehnlich »
//   ④ annexe 6 : un préavis AVANT l'écart (frist aujourd'hui ou demain), aux mêmes inhaber ; répété : rien de doublé ;
//      source fermée : le préavis se ferme, jamais effacé ; un préavis n'en engendre pas un autre ; ne nourrit pas la prévision
//   ⑤ inverse : portes fermées, faits intacts
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640400_q6_vorausblick_fakten.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const M36 = lies("supabase/migrations/20261224003600_vorausblick_ab_erster_woche_1224.sql");
const M36_INV = lies("supabase/rollback/20261224003600_vorausblick_ab_erster_woche_1224_inverse.sql");
const LS = "zwilling:leitstand_voll_1213";
const Q6 = "zwilling:q6_konzept_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  // un fait né il y a `wochen` semaines closes (mercredi midi, Berlin) ; wochen = 0 : cette semaine (maintenant)
  const fakt = (id, regel, wochen, extra = {}) => q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, erste_am, frist, inhaber, offen)
    values ($1, 'kompass', 'banc', $2, $3,
            case when $4::int = 0 then now() - interval '1 minute'
                 else ((public.zwilling_montag_heute() - 7 * $4::int + 2)::timestamp + interval '12 hours') at time zone 'Europe/Berlin' end,
            $5::date, $6::text[], $7)`,
  [id, regel, extra.titel || "Fall (erfunden)", wochen, extra.frist || null, extra.inhaber || ["einsatzleiter"], extra.offen ?? false]);
  return { q, als, schalter, ohne, fakt };
};
const blick = (H, w = 8, k = "chefin") => H.als(k, "select public.zwilling_vorausblick_fakten($1::int) r", [w]);
const melden = (H, k = "chefin") => H.als(k, "select public.zwilling_vorwarnung_melden() r");

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  // « ln_fehlt » : 2 faits par semaine close sur 6 semaines, puis 10 cette semaine
  for (let w = 1; w <= 6; w += 1) for (let n = 0; n < 2; n += 1) await H.fakt(`banc:ln:${w}:${n}`, "ln_fehlt", w);
  for (let n = 0; n < 10; n += 1) await H.fakt(`banc:ln:0:${n}`, "ln_fehlt", 0);
  // « abwesenheit_offen » : historique de 2 semaines seulement
  await H.fakt("banc:abw:2", "abwesenheit_offen", 2);
  await H.fakt("banc:abw:1", "abwesenheit_offen", 1);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("deux fonctions neuves, aucune table ; écriture limitée aux préavis ; aucune paie ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop|truncate|alter\s+table|create\s+table)\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_vorausblick_fakten", "zwilling_vorwarnung_melden"]);
    expect(code).toMatch(/zwilling_vorausblick_fakten\(p_wochen int default 8\)\s+returns jsonb language plpgsql stable/);
    for (const m of code.matchAll(/update public\.zwilling_fakten v[\s\S]*?where ([^\n]*)/g)) expect(m[1]).toContain("v.id like 'vorwarnung:%'");
    expect(code).toMatch(/insert into public\.zwilling_fakten as z[\s\S]*?select 'vorwarnung:' \|\|/);
    expect(code).not.toMatch(/public\.lohn|lohn_\w+\s*\(/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② clés et droits", () => {
  it("Leitstand AUS → 55000 ; Q6 AUS → 55000 ; hors bureau → 42501 ; fenêtre hors borne → 22023", async () => {
    const H = helfer(W);
    await H.ohne(LS, Q6);
    await H.schalter({ [Q6]: "an" });
    expect(await blick(H)).toBe("55000");
    expect(await melden(H)).toBe("55000");
    await H.schalter({ [LS]: "an" });
    for (const v of [null, "aus", "AN"]) {
      if (v == null) await H.ohne(Q6); else await H.schalter({ [Q6]: v });
      expect(await blick(H), String(v)).toBe("55000");
      expect(await melden(H), String(v)).toBe("55000");
    }
    await H.schalter({ [Q6]: "an" });
    for (const k of ["ma", "ohne", "anon"]) { expect(await blick(H, 8, k), k).toBe("42501"); expect(await melden(H, k), k).toBe("42501"); }
    for (const w of [4, 27]) expect(await blick(H, w), String(w)).toBe("22023");
  });
});

describe("③ 16.6 : les faits nourrissent la prévision", () => {
  it("semaines closes comptées, moyenne des 4 dernières, hors de l'habitude ; historique court : ses seules semaines, dites (ordre du Chef, 24.12.2026)", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an", [Q6]: "an" });
    const r = await blick(H, 8);
    expect(r.mindest_wochen).toBe(1);
    const ln = r.regeln.find((x) => x.regel === "ln_fehlt");
    expect(ln.wochen.map((w) => w.neu)).toEqual([0, 0, 2, 2, 2, 2, 2, 2]);
    expect(ln.diese_woche).toBe(10);
    expect(ln).toMatchObject({ stand: "gemessen", prognose_naechste: 2, prognose_art: "schnitt_4_wochen", ungewoehnlich: true, verlauf_wochen: 6 });
    const abw = r.regeln.find((x) => x.regel === "abwesenheit_offen");
    expect(abw).toMatchObject({ stand: "gemessen", prognose_naechste: 1, verlauf_wochen: 2, ungewoehnlich: false });   // 1 + 1 sur 2 semaines, pas 0,5 sur 4
  });
  it("20261224003600 : l'inverse rend le texte d'hier à l'octet, rejouer ne change rien ; 8 semaines : même réponse ; première semaine en cours : aucun chiffre ; droits inchangés", async () => {
    const H = helfer(W); await H.schalter({ [LS]: "an", [Q6]: "an" });
    const text = async () => (await H.q("select pg_get_functiondef('public.zwilling_vorausblick_fakten(int)'::regprocedure) t, proacl::text a from pg_proc where oid = 'public.zwilling_vorausblick_fakten(int)'::regprocedure"))[0];
    for (let w = 1; w <= 9; w += 1) for (let n = 0; n < (w % 3) + 1; n += 1) await H.fakt(`banc:lv:${w}:${n}`, "lv_alarm", w);
    await H.fakt("banc:unt:0", "unterkunft_fehlt", 0);
    await H.fakt("banc:mat:1", "material_nicht_bereit", 1); await H.fakt("banc:mat:1b", "material_nicht_bereit", 1); await H.fakt("banc:mat:1c", "material_nicht_bereit", 1);
    const neu = await text(), rn = await blick(H, 8), von = (r, k) => r.regeln.find((x) => x.regel === k);
    await W.exec(M36_INV); const alt = await text(), ra = await blick(H, 8);
    const rumpf = (t) => t.slice(t.indexOf("declare")).replace(/\s+$/, ""), datei = MIG.slice(MIG.indexOf("declare"), MIG.indexOf("$$;")).replace(/\s+$/, "");
    expect(rumpf(alt.t.slice(0, alt.t.lastIndexOf("$function$")))).toBe(datei); expect(ra.mindest_wochen).toBe(5);
    expect(von(ra, "material_nicht_bereit")).toMatchObject({ stand: "zu_wenig_verlauf", prognose_naechste: null });
    expect(von(rn, "lv_alarm")).toEqual(von(ra, "lv_alarm"));
    expect(von(rn, "material_nicht_bereit")).toMatchObject({ stand: "gemessen", prognose_naechste: 3, verlauf_wochen: 1 });
    expect(von(rn, "unterkunft_fehlt")).toMatchObject({ stand: "zu_wenig_verlauf", prognose_naechste: null, verlauf_wochen: 0, ungewoehnlich: false });
    await W.exec(M36); expect(await text()).toEqual(neu); await W.exec(M36); expect(await text()).toEqual(neu); expect(neu.a).toBe(alt.a);
  });
});

describe("④ annexe 6 : un fait émis avant l'écart", () => {
  it("préavis aux mêmes inhaber ; répété : rien de doublé ; source fermée : préavis fermé, jamais effacé", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an", [Q6]: "an" });
    const heute = (await H.q("select to_char((now() at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') d"))[0].d;
    const morgen = (await H.q("select to_char((now() at time zone 'Europe/Berlin')::date + 1, 'YYYY-MM-DD') d"))[0].d;
    const spaeter = (await H.q("select to_char((now() at time zone 'Europe/Berlin')::date + 3, 'YYYY-MM-DD') d"))[0].d;
    await H.fakt("banc:frist:heute", "ln_fehlt", 0, { offen: true, frist: heute, inhaber: ["lnb", "qm"], titel: "LN fehlt (erfunden)" });
    await H.fakt("banc:frist:morgen", "aufgabe_blockiert", 0, { offen: true, frist: morgen });
    await H.fakt("banc:frist:spaeter", "aufgabe_blockiert", 0, { offen: true, frist: spaeter });
    await H.fakt("banc:frist:zu", "aufgabe_blockiert", 0, { offen: false, frist: heute });

    const r1 = await melden(H);
    expect(r1).toMatchObject({ neu: 2, geschlossen: 0, offen: 2 });
    const v = (await H.q("select * from public.zwilling_fakten where id = $1", [`vorwarnung:${kurzHash("banc:frist:heute")}`]))[0];
    expect(v).toMatchObject({ quelle: "ereignis", herkunft: "vorausblick", regel: "frist_droht", schwere: "orange", offen: true,
      titel: "Frist heute: LN fehlt (erfunden)", inhaber: ["lnb", "qm"] });
    expect(v.daten).toEqual({ quelle_fakt: "banc:frist:heute", quelle_regel: "ln_fehlt", vor_der_abweichung: true });
    expect((await H.q("select titel from public.zwilling_fakten where id = $1", [`vorwarnung:${kurzHash("banc:frist:morgen")}`]))[0].titel)
      .toBe("Frist morgen: Fall (erfunden)");
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where id = $1", [`vorwarnung:${kurzHash("banc:frist:spaeter")}`]))[0].n).toBe(0);

    expect(await melden(H)).toMatchObject({ neu: 0, geschlossen: 0, offen: 2 });   // répété : rien de doublé
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where id like 'vorwarnung:vorwarnung%' or (id like 'vorwarnung:%' and daten->>'quelle_fakt' like 'vorwarnung:%')"))[0].n).toBe(0);

    await H.q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = 'banc:frist:heute'");
    expect(await melden(H)).toMatchObject({ neu: 0, geschlossen: 1, offen: 1 });
    const zu = (await H.q("select offen, geschlossen_am from public.zwilling_fakten where id = $1", [`vorwarnung:${kurzHash("banc:frist:heute")}`]))[0];
    expect(zu.offen).toBe(false);
    expect(zu.geschlossen_am).not.toBeNull();

    // les préavis ne nourrissent pas la prévision
    const r = await blick(H, 8);
    expect(r.regeln.some((x) => x.regel === "frist_droht")).toBe(false);
    expect(r.regeln.find((x) => x.regel === "aufgabe_blockiert").droht).toBe(1);
  });
});

describe("⑤ l'inverse", () => {
  it("les portes se ferment (42501), les faits restent", async () => {
    const H = helfer(W);
    const vorher = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    await W.exec(INV);
    expect(await blick(H)).toBe("42501");
    expect(await melden(H)).toBe("42501");
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
  });
});
