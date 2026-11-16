// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-04 (pd-01, uk-05) : migration
//  20261111421500, interrupteur read_from["chantier:spiegel_lesen_wie_kv"] (AUS).
//  Deux mondes : SANS la migration (avant) et AVEC. Miroir dokumentationen
//  ALLUMÉ. AUS = aujourd'hui ; AN = le miroir rend, profil par profil, EXACTEMENT
//  les entrées de la part KV (app_state_eigen_lesen) ; le Mitarbeiter ne lit plus
//  la copie unterkuenfte. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111421500_s_chantier_spiegel_lesen_wie_kv_schalter.sql";
const KEY = "state:dokumentationen";
const ALLE = [...DROLES, "ma"];
const E = (o) => ({ art: "monat", schluessel: "2026-10", fokus: "Bert Probe", variante: "", stand: "vorlaeufig", erstelltAm: "2026-11-01T10:00:00.000Z",
  von: "Erfunden", rolle: "Geschäftsführung", abteilungId: "mitarbeiter", unterschied: ["Version 1"], gliederung: {}, ...o });
const ARCHIV = { zaehler: { "2026|MI": 2, "2026|FP": 1, "2026|LO": 2 }, eintraege: [
  E({ id: "DOK-2026-MI-0001-v1", nummer: "DOK-2026-MI-0001", version: 1, fingerprint: "a1", betraege: true, dateiId: "doku-1", titel: "Chronik MIT Betraegen", schluesselLinie: "mitarbeiter|monat|2026-10|bert probe|" }),
  E({ id: "DOK-2026-MI-0002-v1", nummer: "DOK-2026-MI-0002", version: 1, fingerprint: "a2", betraege: false, variante: "ohneBetraege", dateiId: "doku-2", titel: "Chronik ohne", schluesselLinie: "mitarbeiter|monat|2026-10|bert probe|ohneBetraege" }),
  E({ id: "DOK-2026-FP-0001-v1", nummer: "DOK-2026-FP-0001", version: 1, fingerprint: "b1", betraege: false, dateiId: "doku-3", titel: "Fuhrparkbuch", abteilungId: "fuhrpark", fokus: "", schluesselLinie: "fuhrpark|monat|2026-10||" }),
  E({ id: "DOK-2026-LO-0001-v1", nummer: "DOK-2026-LO-0001", version: 1, fingerprint: "c1", dateiId: "doku-4", titel: "Lohnbuch", abteilungId: "lohn", fokus: "", schluesselLinie: "lohn|monat|2026-10||" }),
  E({ id: "DOK-2026-LO-0002-v1", nummer: "DOK-2026-LO-0002", version: 1, fingerprint: "c2", dateiId: "doku-5", titel: "Lohnbuch ohne", abteilungId: "lohn", variante: "ohneBetraege", fokus: "", schluesselLinie: "lohn|monat|2026-10||ohneBetraege" }),
] };
const H1 = "00000000-0000-4000-8000-0000000c0001";
let alt, neu;

async function decor(db) {
  await db.exec(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumentationen":"an"}')
                 on conflict (key) do update set value = public.app_config.value || '{"dokumentationen":"an"}'`);
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify(ARCHIV)]);
  const anna = (await db.query("insert into public.mitarbeiter (name) values ('Anna Arndt') returning id")).rows[0].id;
  await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [anna, KONTEN.ma.sub]);
  await db.query("insert into public.unterkuenfte (id, name, adresse, kosten_monat, eigentuemer) values ($1, 'Haus Alpha', 'Erfundene Str. 1', 1234, 'Erfunden GmbH')", [H1]);
  await db.query("insert into public.unterkunft_belegungen (unterkunft_id, mitarbeiter_id, name, von) values ($1, $2, 'Anna Arndt', '2026-11-01')", [H1, anna]);
}
const spiegel = (db, w) => als(db, w, async () => (await db.query("select kv_id from public.dokumentationen order by 1")).rows.map((r) => r.kv_id).join(","));
const teil = async (db, w) => {
  const v = await als(db, w, async () => (await db.query("select public.app_state_eigen_lesen($1) v", [KEY])).rows[0].v);
  const ganz = await als(db, w, async () => (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0]?.value);
  const wert = ganz ? JSON.parse(ganz) : v && v.value ? JSON.parse(v.value) : { eintraege: [] };
  return (wert.eintraege || []).map((e) => e.id).sort().join(",");
};
const haus = (db, w) => als(db, w, async () => (await db.query("select count(*)::int n from public.unterkuenfte")).rows[0].n);
async function matrix(db) { const m = {}; for (const w of ALLE) m[w] = { spiegel: await spiegel(db, w), haus: await haus(db, w) }; return m; }
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"chantier:spiegel_lesen_wie_kv": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"chantier:spiegel_lesen_wie_kv": "an"}'::jsonb`
  : "update public.app_config set value = value - 'chantier:spiegel_lesen_wie_kv' where key = 'read_from'");

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 240000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-04 · le miroir ne montre pas plus que la part KV", () => {
  it("le décor est vivant : le miroir porte les 5 entrées", async () => {
    expect((await neu.query("select count(*)::int n from public.dokumentationen")).rows[0].n).toBe(5);
  });
  it("AVANT (monde SANS 421500) : constat — un profil sans lohn.betraege_lesen lit au miroir ce que sa part KV lui cache ; le MA lit la copie de son logement", async () => {
    const m = await matrix(alt);
    console.log("[S-CHANTIER-04] avant :", JSON.stringify({ teamleiter: m.teamleiter, ma: m.ma }), "part KV teamleiter :", await teil(alt, "teamleiter"));
    expect(m.teamleiter.spiegel.split(",")).toContain("DOK-2026-MI-0001-v1");
    expect(await teil(alt, "teamleiter")).not.toContain("DOK-2026-MI-0001-v1");
    expect(m.ma.haus).toBe(1);
  });
  it("AUS (défaut) : identique à aujourd'hui, 16 rôles", async () => {
    expect((await neu.query("select public.chantier_spiegel_lesen_wie_kv_an() x")).rows[0].x).toBe(false);
    expect(await matrix(neu)).toEqual(await matrix(alt));
  });
  it("AN : pour chaque profil Dispo, le miroir rend EXACTEMENT les entrées de sa part KV ; le MA ne lit plus la copie ; unterkunft.select inchangé", async () => {
    const aus = await matrix(neu);
    await schalter(neu, true);
    try {
      const an = await matrix(neu);
      for (const w of DROLES) {
        if (aus[w].spiegel === "") { expect(an[w].spiegel, w).toBe(""); continue; }   // sans dokumentation.select : rien, avant comme après
        expect(an[w].spiegel, w).toBe(await teil(neu, w));
        expect(an[w].haus, w).toBe(aus[w].haus);
      }
      expect(an.master.spiegel.split(",").length).toBe(5);
      expect(an.teamleiter.spiegel).toBe("DOK-2026-FP-0001-v1,DOK-2026-LO-0002-v1,DOK-2026-MI-0002-v1");
      expect(an.ma).toEqual({ spiegel: "", haus: 0 });
      console.log("[S-CHANTIER-04] AN :", JSON.stringify(an));
    } finally { await schalter(neu, false); }
  });
  it("la migration se rejoue sans erreur et ne touche pas une policy étrangère", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    await neu.exec("begin");
    try {
      await neu.exec(SQL); await neu.exec(SQL);
      expect((await neu.query("select count(*)::int n from pg_policies where policyname in ('dokumentationen_select', 'unterkuenfte_select') and qual like '%chantier_spiegel_lesen_wie_kv_an%'")).rows[0].n).toBe(2);
      await neu.exec("drop policy unterkuenfte_select on public.unterkuenfte; create policy unterkuenfte_select on public.unterkuenfte for select to authenticated using (false)");
      await neu.exec(SQL);
      expect((await neu.query("select qual from pg_policies where policyname = 'unterkuenfte_select'")).rows[0].qual).toBe("false");
    } finally { await neu.exec("rollback"); }
  });
});
