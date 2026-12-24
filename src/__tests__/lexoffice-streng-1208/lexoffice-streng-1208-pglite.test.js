// ============================================================
//  M3 (08.12.2026) — migration 20261208033000 (clé SERVEUR kraftstoff:lexoffice_streng_1208, effective avec
//  kraftstoff:lexoffice_schon_da_1208), monde de la matrice RLS (toutes les migrations, droits de PRODUCTION) :
//   ① posée sur 20261208032000 : seules doch_senden et schon_da_melden redéfinies, deux fonctions neuves ; rejouable ;
//   ② AUS (streng absente, schon-da AN) : doch_senden et melden rendent EXACTEMENT ce qu'ils rendaient avant la pose
//      (mêmes réponses, mêmes lignes), streng_auftrag → 55000 ;
//   ③ AN : streng_auftrag (Kraftstoff-Manager → l'unité ; Mitarbeiter → 42501 ; anon / service_role → refus) ;
//      « Doch senden » → 55000 ; melden marque une ligne « doch senden » réclamée et fait retomber le drapeau ;
//   ③b (2e ordre) : Freigabe d'une unité bereits / gesendet → 55000 (AUS : l'état rendu, comme hier) ; erneut → 55000 ;
//      vorab_holen = les unités en attente jamais vérifiées (ou changées depuis) ; melden null les sort de la liste ;
//   ④ inverse : 55000 sous la clé ; puis les corps de 20261208032000 / 005130 à l'octet, fonctions neuves retirées ; rejouable.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { KONTEN } from "../m2-s-droits/_welt.js";

const MIG_F = "20261208033000_kraftstoff_lexoffice_streng.sql";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const VID = "0b7c1e2a-1111-4222-8333-444455556666";
const TREFFER = { voucher_id: VID, nummer: "RE-2026-77", datum: "2026-12-04", betrag: "48.30", name_gleich: false, eigen: false, anzahl: 1 };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else if (k === "service") await db.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohneSchalter = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const fnMd5 = async () => Object.fromEntries((await q(`select p.oid::regprocedure::text f, md5(p.prosrc) m from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'kraftstoff\\_lexoffice\\_%' order by 1`)).map((r) => [r.f, r.m]));

let n = 0;
async function zeile(x = {}) {
  n += 1;
  const id = "st-" + n;
  await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_gesendet, betrag_aktuell, beleg_datum,
    datei_ids, versuche, naechster_versuch, post_versucht, lexoffice_voucher_id, lease_bis, doch_senden)
    values ($1, 'TB-' || substr(md5($1), 1, 10), $2, 48.30, 48.30, '2026-12-04', array['f-' || $1], 0, now() - interval '1 minute', false, $3, $4, $5)`,
  [id, x.status || "wartet_freigabe", x.voucher || null, x.lease_bis || null, !!x.doch]);
  return { id: Number((await eins("select id from public.kraftstoff_lexoffice_belege where beleg_id = $1", [id])).id), beleg: id };
}
const STAND = "status, doch_senden, schon_da_nummer, schon_da_vorher, lease_bis is null ohne_lease, erledigt_am is null offen, jsonb_array_length(aenderungen) aend";
const lesen = (id) => eins(`select ${STAND} from public.kraftstoff_lexoffice_belege where id = $1`, [id]);
const BAIL = () => new Date(Date.now() + 600_000).toISOString();
const melden = (id, t, quelle) => als("service", "select public.kraftstoff_lexoffice_schon_da_melden($1, $2::jsonb, $3) r", [id, t == null ? null : JSON.stringify(t), quelle]);
const ohneZeit = (o) => (o && typeof o === "object" ? Object.fromEntries(Object.entries(o).filter(([k]) => !/_am$/.test(k))) : o);

/** Le même scénario avant et après la pose (clé streng ABSENTE) : réponses et lignes. */
async function szenario() {
  const out = [];
  const a = await zeile({ status: "wartet", lease_bis: BAIL() });
  out.push(["melden versand", await melden(a.id, TREFFER, "versand"), await lesen(a.id)]);
  const d = await zeile({ status: "wartet", lease_bis: BAIL(), doch: true });
  out.push(["melden versand doch", await melden(d.id, TREFFER, "versand"), await lesen(d.id)]);
  const f = await zeile({ status: "wartet_freigabe" });
  out.push(["melden abgleich", await melden(f.id, TREFFER, "abgleich"), await lesen(f.id)]);
  out.push(["doch_senden", ohneZeit(await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [f.beleg])), await lesen(f.id)]);
  out.push(["doch_senden 2", await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [f.beleg])]);
  const g = await zeile({ status: "wartet_freigabe" });
  await melden(g.id, TREFFER, "abgleich");
  out.push(["doch_senden ma", await als("ma", "select public.kraftstoff_lexoffice_doch_senden($1) r", [g.beleg]), await lesen(g.id)]);
  out.push(["erledigt", ohneZeit(await als("kraftstoff", "select public.kraftstoff_lexoffice_erledigt($1) r", [g.beleg])), await lesen(g.id)]);
  out.push(["melden null", await melden((await zeile({ status: "wartet_freigabe" })).id, null, "abgleich")]);
  // la Freigabe : wartet_freigabe part ; bereits / gesendet rendent l'état (« schon »), rien ne part
  const h = await zeile({ status: "wartet_freigabe" });
  out.push(["freigeben", await als("kraftstoff", "select public.kraftstoff_lexoffice_freigeben($1) r", [h.beleg]), await lesen(h.id)]);
  out.push(["freigeben bereits", await als("kraftstoff", "select public.kraftstoff_lexoffice_freigeben($1) r", [g.beleg]), await lesen(g.id)]);
  const s = await zeile({ status: "gesendet", voucher: VID });
  out.push(["freigeben gesendet", await als("kraftstoff", "select public.kraftstoff_lexoffice_freigeben($1) r", [s.beleg]), await lesen(s.id)]);
  out.push(["erneut gesendet", await als("kraftstoff", "select public.kraftstoff_lexoffice_erneut_freigeben($1) r", [s.beleg])]);
  return JSON.parse(JSON.stringify(out).replace(/st-\d+/g, "st-x"));
}

let VORHER, MD5_VORHER, AUS_VORHER;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F, "20261224009000_lexoffice_nie_automatisch_1224.sql"] });   // 24.12 : die Sperre « nur ein Mensch » hat ihre eigene Bank (scripts/lexoffice-nie-automatisch-1224) ; hier werden Zustände direkt gesetzt
  await schalter({ "kraftstoff:lexoffice_1201": "an", "kraftstoff:lexoffice_schon_da_1208": "an" });
  MD5_VORHER = await fnMd5();
  AUS_VORHER = await szenario();
  VORHER = await ex(MIG);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("streng · 20261208033000", () => {
  it("① posée : seules doch_senden et schon_da_melden redéfinies, deux neuves ; rejouable ; definer + search_path ''", async () => {
    expect(VORHER).toBe("ok");
    const jetzt = await fnMd5();
    const geaendert = Object.keys(MD5_VORHER).filter((f) => jetzt[f] !== MD5_VORHER[f]).sort();
    expect(geaendert).toEqual(["kraftstoff_lexoffice_doch_senden(text,text)", "kraftstoff_lexoffice_freigeben(text,text,text,numeric)", "kraftstoff_lexoffice_schon_da_melden(bigint,jsonb,text)"]);
    expect(Object.keys(jetzt).filter((f) => !MD5_VORHER[f]).sort()).toEqual(["kraftstoff_lexoffice_streng_an()", "kraftstoff_lexoffice_streng_auftrag(text,text)", "kraftstoff_lexoffice_vorab_holen(integer)"]);
    expect(await ex(MIG)).toBe("ok");
    expect(await fnMd5()).toEqual(jetzt);
    const p = await q(`select p.proname, p.prosecdef d, p.proconfig c from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('kraftstoff_lexoffice_streng_an','kraftstoff_lexoffice_streng_auftrag','kraftstoff_lexoffice_doch_senden','kraftstoff_lexoffice_schon_da_melden','kraftstoff_lexoffice_freigeben','kraftstoff_lexoffice_vorab_holen')`);
    expect(p).toHaveLength(6);
    for (const r of p) expect([r.proname, r.d, r.c]).toEqual([r.proname, true, ["search_path=\"\""]]);
    expect(MIG.split("$$").filter((_, i) => i % 2 === 0).join("\n")).not.toMatch(/\b(update|delete\s+from|insert\s+into)\s+public\./i);
  });

  it("② AUS : doch_senden et melden rendent ce qu'ils rendaient avant la pose ; streng_auftrag → 55000", async () => {
    expect(await szenario()).toEqual(AUS_VORHER);
    expect(AUS_VORHER.find((x) => x[0] === "doch_senden")[1]).toMatchObject({ status: "wartet", doch_senden: true });   // AUS : « Doch senden » d'hier
    expect(AUS_VORHER.find((x) => x[0] === "freigeben bereits")[1]).toMatchObject({ status: "bereits_in_lexoffice", schon: true });   // AUS : l'état rendu
    expect(await als("service", "select public.kraftstoff_lexoffice_vorab_holen(20) r")).toEqual([]);
    const z = await zeile();
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_streng_auftrag($1) r", [z.beleg])).toBe("55000");
    await schalter({ "kraftstoff:lexoffice_streng_1208": "an", "kraftstoff:lexoffice_schon_da_1208": "aus" });   // streng SANS schon-da : AUS
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_streng_auftrag($1) r", [z.beleg])).toBe("55000");
    await schalter({ "kraftstoff:lexoffice_schon_da_1208": "an" });
    await ohneSchalter("kraftstoff:lexoffice_streng_1208");
  });

  describe("③ clé AN", () => {
    beforeAll(async () => { await schalter({ "kraftstoff:lexoffice_streng_1208": "an" }); });
    afterAll(async () => { await ohneSchalter("kraftstoff:lexoffice_streng_1208"); });

    it("streng_auftrag : le Kraftstoff-Manager reçoit l'unité ; Mitarbeiter 42501 ; anon / service_role refusés ; inconnu 22023", async () => {
      const z = await zeile();
      await q("update public.kraftstoff_lexoffice_belege set betrag_manuell = 50.10, bezeichnung = 'Probe Person' where id = $1", [z.id]);
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_streng_auftrag($1) r", [z.beleg])).toEqual({ id: z.id, status: "wartet_freigabe",
        voucher_nummer: (await eins("select voucher_nummer v from public.kraftstoff_lexoffice_belege where id = $1", [z.id])).v,
        hat_voucher: false, betrag: 50.1, beleg_datum: "2026-12-04", kontakt_name: "Probe Person", geprueft_aktuell: false, abgleichbar: true,
        schon_da_nummer: null, schon_da_datum: null, schon_da_betrag: null });
      expect(await melden(z.id, null, "abgleich")).toBe("wartet_freigabe");
      expect(await als("kraftstoff", "select (public.kraftstoff_lexoffice_streng_auftrag($1))->'geprueft_aktuell' r", [z.beleg])).toBe(true);
      expect(await als("ma", "select public.kraftstoff_lexoffice_streng_auftrag($1) r", [z.beleg])).toBe("42501");
      expect(await als("anon", "select public.kraftstoff_lexoffice_streng_auftrag($1) r", [z.beleg])).toBe("42501");
      expect(await als("service", "select public.kraftstoff_lexoffice_streng_auftrag($1) r", [z.beleg])).toBe("42501");
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_streng_auftrag('st-gibt-es-nicht') r")).toBe("22023");
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_streng_an() r")).toBe("42501");
    });

    it("« Doch senden » → 55000, la ligne reste « bereits » ; « Als erledigt markieren » reste", async () => {
      const z = await zeile();
      expect(await melden(z.id, TREFFER, "abgleich")).toBe("bereits_in_lexoffice");
      expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_doch_senden($1) r", [z.beleg])).toBe("55000");
      expect((await lesen(z.id)).status).toBe("bereits_in_lexoffice");
      expect(await als("kraftstoff", "select (public.kraftstoff_lexoffice_erledigt($1))->>'status' r", [z.beleg])).toBe("bereits_in_lexoffice");
      expect((await lesen(z.id)).offen).toBe(false);
    });

    it("2e ordre : bereits / gesendet ne partent JAMAIS — freigeben et erneut_freigeben → 55000 ; wartet_freigabe part", async () => {
      const b = await zeile();
      await melden(b.id, TREFFER, "abgleich");
      const g = await zeile({ status: "gesendet", voucher: VID });
      for (const z of [b, g]) {
        expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_freigeben($1) r", [z.beleg])).toBe("55000");
        expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_erneut_freigeben($1) r", [z.beleg])).toBe("55000");
      }
      expect((await lesen(b.id)).status).toBe("bereits_in_lexoffice");
      expect((await lesen(g.id)).status).toBe("gesendet");
      const f = await zeile();
      expect(await als("kraftstoff", "select (public.kraftstoff_lexoffice_freigeben($1))->>'status' r", [f.beleg])).toBe("wartet");
      expect(await als("ma", "select public.kraftstoff_lexoffice_freigeben($1) r", [f.beleg])).toBe("42501");
    });

    it("vorab_holen : les unités en attente jamais vérifiées ou changées depuis ; service_role seul", async () => {
      await q("delete from public.kraftstoff_lexoffice_belege where beleg_id like 'st-%'");
      const a = await zeile(); const c = await zeile(); const d = await zeile();
      await zeile({ status: "wartet", lease_bis: BAIL() });                 // tenue par le passage : non
      await zeile({ status: "gesendet", voucher: VID });                    // envoyée : non
      const ids = async () => (await als("service", "select public.kraftstoff_lexoffice_vorab_holen(20) r")).map((x) => Number(x.id)).sort((x, y) => x - y);
      expect(await ids()).toEqual([a.id, c.id, d.id]);
      expect(await melden(a.id, null, "abgleich")).toBe("wartet_freigabe");        // vérifiée, absente
      expect(await melden(c.id, TREFFER, "abgleich")).toBe("bereits_in_lexoffice"); // trouvée
      expect(await ids()).toEqual([d.id]);
      await q("update public.kraftstoff_lexoffice_belege set betrag_manuell = 12.34, aktualisiert_am = now() + interval '1 second' where id = $1", [a.id]);   // changée
      expect(await ids()).toEqual([a.id, d.id]);
      expect((await als("service", "select public.kraftstoff_lexoffice_vorab_holen(20) r")).find((x) => Number(x.id) === a.id).betrag).toBe(12.34);
      for (const k of ["kraftstoff", "anon"]) expect(await als(k, "select public.kraftstoff_lexoffice_vorab_holen(20) r")).toBe("42501");
    });

    it("melden : une ligne « doch senden » réclamée est marquée, le drapeau retombe ; flags (service_role) inchangés", async () => {
      const d = await zeile({ status: "wartet", lease_bis: BAIL(), doch: true });
      expect(await melden(d.id, TREFFER, "versand")).toBe("bereits_in_lexoffice");
      expect(await lesen(d.id)).toMatchObject({ status: "bereits_in_lexoffice", doch_senden: false, schon_da_vorher: "wartet", ohne_lease: true });
    });
  });

  it("④ inverse : 55000 sous la clé ; puis les corps de 20261208032000 / 005130 à l'octet ; rejouable", async () => {
    await schalter({ "kraftstoff:lexoffice_streng_1208": "an" });
    expect(await ex(INV)).toBe("55000");
    await ohneSchalter("kraftstoff:lexoffice_streng_1208");
    expect(await ex(INV)).toBe("ok");
    expect(await fnMd5()).toEqual(MD5_VORHER);
    expect(await ex(INV)).toBe("ok");
    expect(await fnMd5()).toEqual(MD5_VORHER);
    expect(await ex(MIG)).toBe("ok");   // reposable
  });
});
