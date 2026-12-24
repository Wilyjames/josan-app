// ============================================================
//  20261223677000 · « DER TAG IST VORBEI » (PGlite, ganzer Baum der Migrationen). ERFUNDENE DATEN.
//   ① nur Fälle mit einem Tag, der vorbei ist ; ohne lesbaren Tag, heute, morgen, geschützt oder eine andere Regel : unverändert ; ② die Zählung aus dem Kopf
//   der Migration sagt vorher dieselben Zahlen ; ③ Schlüssel aus : nichts ; ④ die Zeile bleibt, mit « Der Tag ist vorbei », keine Glocke, zweimal gleich ;
//   eine Pflicht bleibt offen, solange dieselbe Person heute oder später noch im Plan steht ;
//   ⑤ Mitternacht gilt in Berlin ; ⑥ ein Gerät, das den Bedarf für einen neuen Tag misst, öffnet ihn wieder ; ⑦ Rechte ; ⑧ die Umkehr nimmt nur die Funktionen.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { entscheidungId } from "../../lib/entscheidungen.js";
import { pflichtId, PFLICHT_ART } from "../../lib/pflichten/registre.js";
import { bedarfSchluessel } from "../../modules/fuhrpark/planBedarf.js";
import { materialNichtBereitQuelle } from "../../modules/material/nichterhalten.js";

const N = "20261223677000_zwilling_tag_vorbei_1224", J = JSON.stringify, KEY = "zwilling:selbst_aufraeumen_1223";
const NEU = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), ZURUECK = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const ZAEHLEN = NEU.split("-- ZAEHLEN-ANFANG\n")[1].split("-- ZAEHLEN-ENDE")[0].replace(/^-- /gm, "");
const konto = (d) => KONTEN.find((k) => k.drole === d).id;
const tag = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
// die Kennungen, die die App selbst baut
const kompass = (regel, schluessel) => `kompass:${entscheidungId(regel, schluessel)}`.toLowerCase();
const pflicht = (ma) => kompass("pflicht_vor_einsatz", pflichtId(PFLICHT_ART.DOKUMENT, { art: "person", id: ma }, "t-arzt"));
const auto = (ma, von, bis) => kompass("fahrzeug_bedarf", bedarfSchluessel({ montag: montag(von), maId: ma, von, bis }));
const mo = montag(tag(0));

//   id, Regel, Tag in den Daten, Frist, schließt ?, { mehr }
const FAELLE = [
  [pflicht("p-gestern"), "pflicht_vor_einsatz", tag(-1), null, true],
  [pflicht("p-alt"), "pflicht_vor_einsatz", tag(-9), tag(30), true],                  // die Frist ist das Ende des Dokuments : sie zählt nicht
  // noch im Plan (PLAN unten) : derselbe Mensch arbeitet heute oder später noch ohne das Papier
  [pflicht("P-Plan-Heute"), "pflicht_vor_einsatz", tag(-1), null, false], [pflicht("p-plan-spaeter"), "pflicht_vor_einsatz", tag(-3), null, false], [pflicht("p-plan-ersatz"), "pflicht_vor_einsatz", tag(-1), null, false],
  [pflicht("p-plan-gestern"), "pflicht_vor_einsatz", tag(-2), null, true], [pflicht("p-plan-storno"), "pflicht_vor_einsatz", tag(-1), null, true], [pflicht("p-plan-woche-weg"), "pflicht_vor_einsatz", tag(-1), null, true],
  [pflicht("p-heute"), "pflicht_vor_einsatz", tag(0), tag(-3), false],
  [pflicht("p-morgen"), "pflicht_vor_einsatz", tag(1), tag(-40), false],              // Dokument längst abgelaufen, der Einsatz kommt noch
  [pflicht("p-ohne"), "pflicht_vor_einsatz", null, tag(-5), false],                   // kein Tag : bleibt
  [pflicht("p-wort"), "pflicht_vor_einsatz", "Montag", tag(-5), false],
  [pflicht("p-schutz"), "pflicht_vor_einsatz", tag(-1), null, false, { geschuetzt: true }],
  [pflicht("p-zu"), "pflicht_vor_einsatz", tag(-1), null, false, { offen: false }],   // schon zu : nicht noch einmal
  [kompass("material_nicht_bereit", "engpass|schiene|nord"), "material_nicht_bereit", tag(-1), null, true],
  [kompass("material_nicht_bereit", "engpass|schiene|sued"), "material_nicht_bereit", tag(0), null, false],
  [kompass("material_nicht_bereit", "kw52|1|2|a-helm"), "material_nicht_bereit", tag(-4), null, false],   // nicht erhalten : fehlt der Person noch
  [auto("ma-1", plus(mo, -7), plus(mo, -5)), "fahrzeug_bedarf", plus(mo, -7), null, true],
  [auto("ma-2", tag(-1), tag(0)), "fahrzeug_bedarf", tag(-1), null, false],           // angefangen, der letzte Tag ist heute
  [auto("ma-3", tag(-2), tag(-1)), "fahrzeug_bedarf", tag(-2), null, true],
  [auto("ma-4", tag(-2), tag(2)), "fahrzeug_bedarf", tag(-2), null, false],
  ["ereignis:planaenderung:projekt:alt", "planaenderung", null, plus(mo, -7), true],
  ["ereignis:planaenderung:projekt:diese", "planaenderung", null, mo, false],
  ["ereignis:planaenderung:projekt:ohne", "planaenderung", null, null, false],
  ["ereignis:schicht_offen:schicht:kw51:1:2", "schicht_offen", null, tag(-6), false], // Feierabend fehlt : bleibt, bis er da ist
  [kompass("ln_fehlt", "kw50|1"), "ln_fehlt", tag(-20), tag(-20), false], [kompass("rechnung_fehlt", "kw50|1"), "rechnung_fehlt", tag(-20), tag(-20), false],
  [kompass("lohn_ist_abweichung", "x1"), "lohn_ist_abweichung", tag(-20), tag(-20), false], [kompass("nachweis_laeuft_ab", "x2"), "nachweis_laeuft_ab", tag(-20), tag(-20), false],
];
// Person, Tag, Stand der Schicht, Woche gelöscht ?, als Ersatz (abgerechnet) ?
const PLAN = [["P-Plan-Heute", 0, "geplant"], ["p-plan-spaeter", -3, "geplant"], ["p-plan-spaeter", 6, "geplant"], ["p-plan-ersatz", 1, "geplant", false, true], ["p-plan-gestern", -1, "geplant"], ["p-plan-storno", 2, "storniert"], ["p-plan-woche-weg", 2, "geplant", true], ["p-fremd", 3, "geplant"]];
const ZU = FAELLE.filter((f) => f[4]).map((f) => f[0]).sort();
let db, vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const alle = () => q("select * from public.zwilling_fakten order by id");
const lauf = async (am = null) => (await q("select public.zwilling_tag_vorbei_schliessen(coalesce($1::timestamptz, now())) r", [am]))[0].r;
const schalter = (w) => q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [KEY, w]);

beforeAll(async () => {
  db = (await weltBauen({ lesetuer: LESETUER_STAGING })).db;
  await db.exec("set session_replication_role = replica"); await q("delete from public.zwilling_fakten");
  for (const [id, regel, t, frist, , x = {}] of FAELLE) await q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, frist, schwere, inhaber, melder, geschuetzt, offen)
    values ($1, split_part($1, ':', 1), $2, $2, 'Bank', $3, $4, 'rot', '{verwaltung}', $5, $6, $7)`, [id, regel, J(t ? { tag: t, baustelle: "Nord" } : { baustelle: "Nord" }), frist, [konto("teamleiter")], !!x.geschuetzt, x.offen !== false]);
  await q("delete from public.schicht_zeilen"); await q("delete from public.schichten");
  for (const [ma, t, status, weg, ersatz] of PLAN) {
    const w = (await q("insert into public.plan_wochen (tag, monday, deleted_at) values ($1, $2, $3) returning id", [`bank-${ma}-${t}`, montag(tag(t)), weg ? new Date().toISOString() : null]))[0].id;
    const s = (await q("insert into public.schichten (woche_id, datum, status, block_index, wochentag, baustelle_id) values ($1, $2, $3, 0, 0, gen_random_uuid()) returning id", [w, tag(t), status]))[0].id;
    await q(`insert into public.schicht_zeilen (schicht_id, zeilen_index, ${ersatz ? "abgerechnet_kv_id" : "gemeldet_kv_id"}) values ($1, 0, $2)`, [s, ma]);
  }
  await db.exec("set session_replication_role = origin"); vorher = await alle();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("« Der Tag ist vorbei » : ein Fall mit einem vergangenen Tag schließt sich nachts selbst", () => {
  it("die Kennungen kommen aus der App : ein Engpass des Plans beginnt mit « engpass| », eine Meldung « nicht erhalten » nie", () => {
    const l = materialNichtBereitQuelle({ inventar: [], bewegungen: [], weeks: [], now: new Date(), nichtErhalten: [{ id: "m1", sid: "s-1", artikelId: "a-helm", artikel: "Helm", baustelle: "Nord", datum: tag(-1), gemeldetAm: `${tag(-1)}T08:00:00Z`, gemeldetVon: "x", menge: 1 }] });
    expect(l.length).toBe(1); expect(l[0].id).not.toMatch(/^engpass\|/); expect(fs.readFileSync("src/modules/material/nichterhalten.js", "utf8")).toContain("id: `engpass|${normName(e.name)}|${normName(e.baustelle)}`");
  });
  it("③ Schlüssel aus : nichts bewegt sich", async () => {
    await schalter("aus"); expect(await lauf()).toEqual({ aus: true }); expect(await alle()).toEqual(vorher);
  });
  it("①②④ genau die vergangenen ; die Zählung stimmt vorher ; die Zeile bleibt lesbar ; zweimal gleich", async () => {
    await schalter("an"); const soll = {}; for (const f of FAELLE) if (f[4]) soll[f[1]] = (soll[f[1]] || 0) + 1;
    const z = await q(ZAEHLEN); expect(Object.fromEntries(z.map((r) => [r.regel, Number(r.wird_geschlossen)]))).toEqual(soll); expect(await alle()).toEqual(vorher);
    const glocken = async () => (await q("select count(*)::int n from public.notifications"))[0].n, g = await glocken();
    expect(await lauf()).toEqual({ geschlossen: soll, heute: tag(0) }); const nach = await alle(); expect(await lauf()).toEqual({ geschlossen: {}, heute: tag(0) }); expect(await alle()).toEqual(nach);
    expect(await q(ZAEHLEN)).toEqual([]); expect(await glocken()).toBe(g);
    expect(nach.filter((x) => !x.offen && vorher.find((v) => v.id === x.id).offen).map((x) => x.id)).toEqual(ZU);
    for (const x of nach) { const v = vorher.find((y) => y.id === x.id);
      if (!ZU.includes(x.id)) expect(x).toEqual(v);
      else { expect(x).toEqual({ ...v, offen: false, geschlossen_am: x.geschlossen_am, ende: "nicht_mehr_gemeldet", daten: { ...v.daten, abschluss: "Der Tag ist vorbei" } }); expect(x.geschlossen_am).not.toBeNull(); } }
  });
  it("⑤ Mitternacht in Berlin, nicht in Greenwich", async () => {
    await db.exec("begin");
    try {
      await q("update public.zwilling_fakten set offen = false"); await q("update public.zwilling_fakten set offen = true, daten = '{\"tag\":\"2026-12-20\"}' where id = $1", [pflicht("p-heute")]);
      expect((await lauf("2026-12-20T22:59:00Z")).geschlossen).toEqual({}); expect(await lauf("2026-12-20T23:01:00Z")).toEqual({ geschlossen: { pflicht_vor_einsatz: 1 }, heute: "2026-12-21" });
    } finally { await db.exec("rollback"); }
  });
  it("⑥ ein Gerät misst den Bedarf für einen neuen Tag : der Fall ist wieder offen, ohne den alten Satz, und bleibt es", async () => {
    await schalter("an"); await q("update public.app_config set value = value || '{\"zwilling:ein_zustand_1213\":\"an\"}' where key = 'read_from'"); const id = pflicht("p-gestern");
    await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: konto("verwaltung"), role: "authenticated" })]); await db.exec("set local role authenticated");
    await q("select public.zwilling_fakten_melden('kompass', array['pflicht_vor_einsatz'], $1)", [J([{ id: id.replace("kompass:", ""), herkunft: "pflicht_vor_einsatz", regel: "pflicht_vor_einsatz", titel: "Bank", daten: { tag: tag(3) }, frist: tag(3), schwere: "rot", inhaber: ["verwaltung"] }])]); await db.exec("commit");
    const da = async () => (await q("select offen, geschlossen_am, daten from public.zwilling_fakten where id = $1", [id]))[0];
    expect(await da()).toEqual({ offen: true, geschlossen_am: null, daten: { tag: tag(3) } }); await lauf(); expect((await da()).offen).toBe(true);
  });
  it("⑦⑧ niemand aus der App ruft sie auf ; die Umkehr nimmt nur die Funktionen ; wieder spielbar", async () => {
    for (const r of ["anon", "authenticated"]) for (const f of ["zwilling_tag_vorbei_schliessen(timestamptz)", "zwilling_pflicht_noch_im_plan(text,date)", "zwilling_fakt_letzter_tag(text,text,jsonb,date)"]) expect((await q("select has_function_privilege($1, 'public.' || $2, 'execute') r", [r, f]))[0].r, r + f).toBe(false);
    const da = await alle(); await db.exec(ZURUECK); await db.exec(ZURUECK); expect(await alle()).toEqual(da);
    expect((await q("select count(*)::int n from pg_proc where proname in ('zwilling_tag_vorbei_schliessen', 'zwilling_fakt_letzter_tag', 'zwilling_pflicht_noch_im_plan')"))[0].n).toBe(0);
    await db.exec(NEU); await db.exec(NEU); expect(await alle()).toEqual(da);
  });
});
