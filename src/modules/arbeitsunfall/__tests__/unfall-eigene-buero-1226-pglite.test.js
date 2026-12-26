// 26.12.2026 — jemand vom Büro meldet und liest SEINE Unfälle, und nur diese (20261226010000), unter einem echten Postgres. Daten erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import fs from "node:fs";
import { weltAufbauen, als, KONTEN, code } from "../../../__tests__/team-t2k/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js"; import { unfallGlocken } from "../logic.js";
const MIG = "20261226010000_unfall_eigene_buero_1226.sql", INVERSE = "supabase/rollback/20261226010000_unfall_eigene_buero_1226_inverse.sql";
let db; const q = async (s, p) => (await db.query(s, p)).rows, ID = (n) => `00000000-0000-4000-8000-0000000012${n}`;
const melden = (wer, id) => als(db, wer, () => q("select public.arbeitsunfall_melden($1, $2, 'Bahnhof Probe', 'Beim Aussteigen umgeknickt', 'Fuß', null, true, false, null) r", [id, new Date(Date.now() - 3600e3).toISOString()])).then((r) => r[0].r);
const eigene = (wer) => als(db, wer, () => q("select public.arbeitsunfaelle_eigene() r")).then((r) => r[0].r.map((x) => x.id));
const darf = (wer) => als(db, wer, () => q("select public.arbeitsunfall_darf() r")).then((r) => r[0].r);
const schalter = (an) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "ma:arbeitsunfall": an ? "an" : "aus" })]);
const konto = (k, set) => q(`update public.profiles set ${set} where id = $1`, [KONTEN[k].sub]);
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] }); await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing"); await schalter(true);
  await q("insert into public.mitarbeiter (name, source_key) values ('Tom Leiter Erfunden', 'tom-t'), ('Weg Erfunden', 'weg-w')"); await q("update public.mitarbeiter set deleted_at = now() where source_key = 'weg-w'");
  await konto("tom", "mitarbeiter_id = 'tom-t'");
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("eigener Unfall eines Büro-Kontos", () => {
  it("vor der Migration : verwehrt (das Rot von gestern)", async () => { expect(await code(melden("tom", ID(10)))).toBe("42501"); expect(await code(darf("tom"))).toBe("42883"); });
  it("danach : seine eigene Akte, ja ; Id und Name kommen vom Server", async () => {
    await spielen(db, MIG); await spielen(db, MIG);
    expect(await darf("tom")).toBe(true);
    expect(await melden("tom", ID(11))).toMatchObject({ id: ID(11), profil: KONTEN.tom.sub, ma_id: "tom-t", ma_name: "Tom Leiter Erfunden" });
    expect(await eigene("tom")).toEqual([ID(11)]);
  });
  it("ein Mitarbeiter : wie vorher", async () => { expect(await darf("anna")).toBe(true); expect(await melden("anna", ID(12))).toMatchObject({ ma_id: "anna-a", ma_name: "Anna Arndt" }); expect(await eigene("anna")).toEqual([ID(12)]); });
  it("der Unfall eines anderen : nie lesen, nie überschreiben, nie verknüpfen ; das Verbandbuch bleibt zu, die Tabelle auch", async () => {
    expect(await eigene("tom")).toEqual([ID(11)]); expect(await code(melden("tom", ID(12)))).toBe("42501");
    expect(await code(als(db, "tom", () => q("select public.arbeitsunfall_krank_verknuepfen($1, 'K1')", [ID(12)])))).toBe("42501");
    expect(await code(als(db, "tom", () => q("select public.verbandbuch_lesen()")))).toBe("42501"); expect(await code(als(db, "tom", () => q("select public.arbeitsunfall_ich()")))).toBe("42501");
    const direkt = await als(db, "tom", () => q("select id from public.arbeitsunfaelle")).catch(() => []); expect(direkt).toEqual([]);
    expect(await code(als(db, "tom", () => q("update public.profiles set mitarbeiter_id = 'anna-a' where id = $1 returning id", [KONTEN.tom.sub])).then((r) => { if (r.length) throw new Error("fremde Akte genommen"); }))).toMatch(/^(ok|42501)$/);
    expect((await q("select mitarbeiter_id m from public.profiles where id = $1", [KONTEN.tom.sub]))[0].m).toBe("tom-t");
  });
  it("ohne Akte, gelöschte Akte, Konto aus, Testkonto, niemand : nein", async () => {
    const nein = async (wer) => { expect(await darf(wer), wer).toBe(false); expect(await code(eigene(wer)), wer).toBe("42501"); expect(await code(melden(wer, ID(13))), wer).toBe("42501"); };
    await nein("eva"); await konto("eva", "mitarbeiter_id = '  '"); await nein("eva"); await konto("eva", "mitarbeiter_id = 'weg-w'"); await nein("eva");
    await konto("alt", "mitarbeiter_id = 'alt-a'"); await nein("alt"); await konto("probe", "mitarbeiter_id = 'probe-p'"); await nein("probe"); await nein("cem");
    expect(await code(als(db, null, () => q("select public.arbeitsunfall_darf()")))).toBe("42501");
  });
  it("die Verwaltung bekommt dieselbe Nachricht wie bei einem Mitarbeiter", async () => {
    await konto("alt", "aktiv = true, mitarbeiter_id = null");
    for (const [wer, id] of [["anna", ID(12)], ["tom", ID(11)]]) { const [r] = await q("select * from public.arbeitsunfaelle where id = $1", [id]); await als(db, wer, () => q("select public.glocke_senden($1::jsonb)", [JSON.stringify(unfallGlocken(r, { q5: false }))])); }
    const da = await q("select typ, prioritaet, titel, count(*)::int n from public.notifications where empfaenger_id = $1 and typ = 'arbeitsunfall' group by 1, 2, 3", [KONTEN.alt.sub]);
    expect(da).toEqual([{ typ: "arbeitsunfall", prioritaet: "wichtig", titel: "Arbeitsunfall gemeldet", n: 2 }]);
    expect((await als(db, "alt", () => q("select public.verbandbuch_lesen() r")))[0].r.map((x) => x.id).sort()).toEqual([ID(11), ID(12)]);
  });
  it("Schalter aus : zu für alle ; der Rückweg stellt gestern wieder her und löscht keine Meldung", async () => {
    await schalter(false); expect(await darf("tom")).toBe(false); await schalter(true);
    await db.exec(fs.readFileSync(INVERSE, "utf8")); expect(await code(eigene("tom"))).toBe("42501"); expect(await eigene("anna")).toEqual([ID(12)]); expect(await code(darf("tom"))).toBe("42883");
    expect((await q("select count(*)::int n from public.arbeitsunfaelle"))[0].n).toBe(2);
  });
});
