// =============================================================================
// Z1 / AUTO-LN (14.12.2026) — banc du registre du LN-Autopilot (migration 20261214150000).
// Clés : autopilot:ln_1214 (domaine) + zwilling:autopilot_1214 (maîtresse). DONNÉES FICTIVES seulement.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../../../../__tests__/droits-fuites/_basis.js";

const MIG = "supabase/migrations/20261214150000_ln_autopilot_1214.sql";
const INV = "supabase/rollback/20261214150000_ln_autopilot_1214_inverse.sql";
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** Le code SQLSTATE d'un appel, dans un savepoint (la transaction du probe survit au refus). */
async function code(p) {
  await db.exec("savepoint k");
  try { await p(); await db.exec("release savepoint k"); return "ok"; } catch (e) { await db.exec("rollback to savepoint k"); return e.code || String(e.message || e); }
}
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
const karte = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(werte)]);
const AN = { "autopilot:ln_1214": "an", "zwilling:autopilot_1214": "an" };
const vormerken = (art, schl, titel = "LN anfordern · Ort Gamma", grund = "Baustelle ohne LN seit 3 Tagen") =>
  q("select public.ln_autopilot_vormerken($1, $2, $3, $4, '{}'::jsonb) r", [art, schl, titel, grund]).then((r) => r[0].r);
const glocken = () => q("select n.an, n.titel, n.zurueckgezogen_am is not null weg from public.notifications n where n.typ = 'ln_autopilot' order by n.id");
const verlauf = () => q("select aktion, akteur_name, nachher, grund from public.event_log where domaene = 'ln' and aktion like 'ln_autopilot%' order by id");

beforeAll(async () => { db = await basisAufbauen(); }, 900000);
afterAll(async () => { await db?.close(); });

describe("① clés AUS (une seule, ou les deux) : toutes les portes 55000, rien écrit", () => {
  for (const werte of [{}, { "autopilot:ln_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
    it(`read_from ${J(werte)}`, async () => {
      const r = await probe(async () => {
        await karte(werte);
        const c = await als(db, "lnb", async () => [
          await code(() => q("select public.ln_autopilot_vormerken('anfrage_erinnerung', 'x', 'T', 'Grund lang', '{}'::jsonb)")),
          await code(() => q("select public.ln_autopilot_heute()")),
          await code(() => q("select public.ln_autopilot_einspruch(1, 'weil')")),
          await code(() => q("select public.ln_autopilot_ausgefuehrt(1, '{}'::jsonb)")),
        ]);
        const n = (await q("select count(*)::int n from public.ln_autopilot_vorgaenge"))[0].n;
        return { c, n };
      });
      expect(r).toEqual({ c: ["55000", "55000", "55000", "55000"], n: 0 });
    });
  }
});

describe("② clés AN : réversible tout de suite, irréversible après le délai d'Einspruch", () => {
  it("anfrage_erstanforderung (sofort) : échue tout de suite, exécutée, trace « Automatisch » au Verlauf, aucune cloche, compteur du jour", async () => {
    const r = await probe(async () => {
      await karte(AN);
      return als(db, "lnb", async () => {
        const v = await vormerken("anfrage_erstanforderung", "box:2026-12-14|0");
        const nochmal = await vormerken("anfrage_erstanforderung", "box:2026-12-14|0");
        const a = (await q("select public.ln_autopilot_ausgefuehrt($1, '{\"mahnungen\":0}'::jsonb) r", [v.id]))[0].r;
        const zwei = (await q("select public.ln_autopilot_ausgefuehrt($1, '{}'::jsonb) r", [v.id]))[0].r;
        const h = (await q("select public.ln_autopilot_heute() r"))[0].r;
        return { v, nochmal, a, zwei, h, g: await glocken() };
      });
    });
    expect(r.v).toMatchObject({ neu: true, sofort: true, faellig: true, katalog_id: "ba5bb34441", stand: "vorgemerkt" });
    expect(r.nochmal).toMatchObject({ neu: false, id: r.v.id });
    expect(r.a).toMatchObject({ ok: true, stand: "ausgefuehrt" });
    expect(r.zwei).toMatchObject({ ok: false, grund: "ausgefuehrt" });
    expect(r.h).toMatchObject({ erledigt_heute: 1, je_art: { anfrage_erstanforderung: 1 }, einspruch_offen: [] });
    expect(r.g).toEqual([]);
    const vl = await probe(async () => { await karte(AN); await als(db, "lnb", async () => { const v = await vormerken("anfrage_erstanforderung", "b2"); await q("select public.ln_autopilot_ausgefuehrt($1, '{}'::jsonb)", [v.id]); }); return verlauf(); });
    expect(vl).toEqual([{ aktion: "ln_autopilot_automatisch", akteur_name: "Automatisch", nachher: "automatisch erledigt: LN anfordern · Ort Gamma", grund: "Baustelle ohne LN seit 3 Tagen" }]);
  });

  it("anfrage_erinnerung (irréversible) : 24 h de délai, refus avant, une cloche au profil dispo:lnb, exécutée après le délai, cloche retirée", async () => {
    const r = await probe(async () => {
      await karte(AN);
      return als(db, "lnb", async () => {
        const v = await vormerken("anfrage_erinnerung", "anf:abc:1");
        const vor = (await q("select public.ln_autopilot_ausgefuehrt($1, '{}'::jsonb) r", [v.id]))[0].r;
        const h = (await q("select public.ln_autopilot_heute() r"))[0].r;
        const g1 = await glocken();
        const stunden = (await q("select extract(epoch from (($1::timestamptz) - now()))/3600 h", [v.faellig_ab]))[0].h;
        return { v, vor, h, g1, stunden };
      });
    });
    expect(r.v).toMatchObject({ sofort: false, faellig: false, katalog_id: "790a060994" });
    expect(Math.round(Number(r.stunden))).toBe(24);
    expect(r.vor).toMatchObject({ ok: false, grund: "frist_laeuft" });
    expect(r.h.einspruch_offen.map((x) => x.id)).toEqual([r.v.id]);
    expect(r.g1.length).toBeGreaterThan(0);
    for (const x of r.g1) expect(x).toMatchObject({ an: "dispo:lnb", weg: false });
    expect(r.g1[0].titel).toMatch(/^Automatisch am \d\d\.\d\d\. \d\d:\d\d Uhr: LN anfordern · Ort Gamma$/);
    const nach = await probe(async () => {
      await karte(AN);
      return als(db, "lnb", async () => {
        const v = await vormerken("anfrage_erinnerung", "anf:abc:2");
        await db.exec("reset role");
        await q("update public.ln_autopilot_vorgaenge set faellig_ab = now() - interval '1 minute' where id = $1", [v.id]);
        await db.exec("set role authenticated");
        const a = (await q("select public.ln_autopilot_ausgefuehrt($1, '{}'::jsonb) r", [v.id]))[0].r;
        return { a, g: await glocken() };
      });
    });
    expect(nach.a).toMatchObject({ ok: true, stand: "ausgefuehrt" });
    expect(nach.g.every((x) => x.weg)).toBe(true);
  });

  it("Einspruch pendant le délai : arrêtée, motif obligatoire, trace avec l'humain ; après : plus d'exécution", async () => {
    const r = await probe(async () => {
      await karte(AN);
      return als(db, "lnb", async () => {
        const v = await vormerken("anfrage_erinnerung", "anf:einspruch:1");
        const ohne = await code(() => q("select public.ln_autopilot_einspruch($1, '')", [v.id]));
        const e = (await q("select public.ln_autopilot_einspruch($1, 'Kunde hat schon erhalten') r", [v.id]))[0].r;
        const nochmal = (await q("select public.ln_autopilot_einspruch($1, 'Kunde hat schon erhalten') r", [v.id]))[0].r;
        await db.exec("reset role");
        await q("update public.ln_autopilot_vorgaenge set faellig_ab = now() - interval '1 minute' where id = $1", [v.id]);
        await db.exec("set role authenticated");
        const a = (await q("select public.ln_autopilot_ausgefuehrt($1, '{}'::jsonb) r", [v.id]))[0].r;
        return { v, ohne, e, nochmal, a };
      }).then(async (x) => ({ ...x, vl: await verlauf() }));
    });
    expect(r.v).toMatchObject({ katalog_id: "790a060994", sofort: false });
    expect(r.ohne).toBe("22023");
    expect(r.e).toMatchObject({ ok: true, stand: "widersprochen", einspruch_grund: "Kunde hat schon erhalten" });
    expect(r.nochmal).toMatchObject({ ok: false, grund: "widersprochen" });
    expect(r.a).toMatchObject({ ok: false, grund: "widersprochen" });
    expect(r.vl).toEqual([{ aktion: "ln_autopilot_gestoppt", akteur_name: null, nachher: "gestoppt (Einspruch): LN anfordern · Ort Gamma", grund: "Kunde hat schon erhalten" }]);
  });

  it("entfallen : le cas réglé seul (LN arrivé) ; cloche retirée", async () => {
    const r = await probe(async () => {
      await karte(AN);
      return als(db, "lnb", async () => {
        const v = await vormerken("anfrage_erinnerung", "anf:def:1");
        const e = (await q("select public.ln_autopilot_entfallen($1, 'LN eingereicht') r", [v.id]))[0].r;
        return { e, g: await glocken() };
      });
    });
    expect(r.e).toMatchObject({ ok: true, stand: "entfallen" });
    expect(r.g.every((x) => x.weg)).toBe(true);
  });
});

describe("③ droits", () => {
  it("profils sans droit LN (fuhrpark, lohn, Mitarbeiter) → 42501 ; anon sans EXECUTE ; table fermée en direct (aucune ligne)", async () => {
    const r = await probe(async () => {
      await karte(AN);
      const out = {};
      for (const k of ["fuhrpark", "lohn", "ma"]) {
        out[k] = await als(db, k, () => code(() => q("select public.ln_autopilot_vormerken('anfrage_erinnerung', 'x', 'T', 'Grund lang', '{}'::jsonb)")));
      }
      await vormerken("anfrage_erinnerung", "anf:rls:1");
      out.tabelle = await als(db, "lnb", async () => { try { return (await q("select * from public.ln_autopilot_vorgaenge")).length; } catch (e) { return e.code; } });
      await db.exec("set role anon");
      out.anon = await code(() => q("select public.ln_autopilot_heute()"));
      await db.exec("reset role");
      return out;
    });
    // la table : aucune ligne visible en direct (RLS sans policy ; en prod, plus aucun droit de table non plus)
    expect([0, "42501"]).toContain(r.tabelle);
    expect({ ...r, tabelle: null }).toEqual({ fuhrpark: "42501", lohn: "42501", ma: "42501", tabelle: null, anon: "42501" });
  });
  it("Einspruch : jamais sans session (le service ne s'oppose pas à lui-même)", async () => {
    const r = await probe(async () => {
      await karte(AN);
      const v = await vormerken("anfrage_erinnerung", "anf:svc:1");
      return code(() => q("select public.ln_autopilot_einspruch($1, 'grund lang')", [v.id]));
    });
    expect(r).toBe("42501");
  });
  it("texte : SECURITY DEFINER partout avec search_path '' ; aucun DELETE ; aucune clé interdite ; tabellen_klassen ; inverse sans effacement", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), MIG), "utf8");
    const inv = fs.readFileSync(path.join(process.cwd(), INV), "utf8");
    const defs = sql.match(/security definer[^\n]*/g) || [];
    expect(defs.length).toBeGreaterThan(8);
    for (const d of defs) expect(d).toMatch(/set search_path = ''/);
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(inv).not.toMatch(/\bdelete\s+from\b|\bdrop\s+table\b|\btruncate\b/i);
    for (const k of ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "kvs:lohnsaetze", "planung:arbzg_streng", "gf:profil_v2"]) expect(sql).not.toContain(k);
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'ln_autopilot_vorgaenge'"))[0]).toEqual({ klasse: "system" });
    expect((await q("select relrowsecurity r from pg_class where relname = 'ln_autopilot_vorgaenge'"))[0].r).toBe(true);
  });
});
