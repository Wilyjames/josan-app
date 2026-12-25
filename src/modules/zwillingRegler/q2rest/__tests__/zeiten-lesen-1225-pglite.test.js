// Z1 · 25.12.2026 — 20261224018200_zwilling_zeiten_lesen_1225 auf dem GANZEN Baum (alle Migrationen) : ① die Datei (eine Lesefunktion, nichts sonst ; Inverse) ② wer lesen darf
//  ③ die Zahlen : jede Dauer aus ihrer Quelle, die Werktage wie zwilling_werktage, kein Name, keine Kennung, kein Betrag. ERFUNDENE DATEN.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x), DATEI = "20261224018200_zwilling_zeiten_lesen_1225", lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${DATEI}.sql`), INV = lies(`supabase/rollback/${DATEI}_inverse.sql`), REGLER = "zwilling:regler_1213";
let W; const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k) => { await W.exec("begin"); try {
  await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
  const r = (await q("select public.zwilling_zeiten_lesen_1225() r"))[0].r; await W.exec("commit"); return r; } catch (e) { await W.exec("rollback"); return `${e.code}`; } };
const regler = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [REGLER]: wert })]);
const vor = (std) => new Date(Date.now() - std * 3600000).toISOString();
const kv = (key, wert) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(wert)]);
const fakt = (id, regel, erste, zu = null, geschuetzt = false) => q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, erste_am, letzte_am, geschlossen_am, offen, geschuetzt) values ($1, 'kompass', 'banc', $2, 'Banc', $3, $3, $4, $4::timestamptz is null, $5)`, [id, regel, vor(erste), zu == null ? null : vor(zu), geschuetzt]);
const zeile = (r, element, quelle, einheit) => r.zeiten.find((z) => z.element === element && z.quelle === quelle && z.einheit === einheit);

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

it("① eine Funktion, nur Lesen ; die Inverse nimmt sie weg und sonst nichts", () => {
  const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_zeiten_lesen_1225"]);
  expect(code).not.toMatch(/\b(create|alter|drop)\s+table\b|\bpolicy\b|\bdelete\s+from\b|\btruncate\b|\binsert\s+into\b|\bupdate\s+public/i);
  expect(code).not.toMatch(/namens_schluessel|vorname|email|betrag|empfaenger/i);
  expect(INV.split("\n").filter((l) => !l.startsWith("--")).join("").trim()).toBe("drop function if exists public.zwilling_zeiten_lesen_1225();");
});
it("② nur das Büro, nur mit dem Regler", async () => {
  await regler("aus"); expect(await als("chefin")).toBe("55000");
  await regler("an"); for (const k of ["ma", "anon"]) expect(await als(k), k).toBe("42501");
  expect((await als("chefin")).tage).toBe(90);
});
describe("③ die Zahlen", () => {
  let r; beforeAll(async () => {
    await regler("an");
    await fakt("banc:k1", "nk_bewertung_offen", 24 * 20, 24 * 13); await fakt("banc:k2", "nk_bewertung_offen", 24 * 30); await fakt("banc:k3", "nk_bewertung_offen", 24 * 20, 24 * 19, true); await fakt("banc:k4", "nk_bewertung_offen", 24 * 100, 24 * 99);
    const heute = new Date(), montag = new Date(heute); montag.setUTCDate(montag.getUTCDate() - ((montag.getUTCDay() + 6) % 7) - 7); const mo = montag.toISOString().slice(0, 10), tag = "KW-Probe";
    await q("insert into public.plan_wochen (tag, monday) values ($1, $2) on conflict (tag) do update set monday = excluded.monday", [tag, mo]);
    const am = (tage, std = 12) => new Date(Date.parse(`${mo}T00:00:00Z`) + (tage * 24 + std) * 3600000).toISOString();
    await kv("state:wa", { [`${tag}_Muster Max`]: am(-4), [`${tag}_Beispiel Ben`]: am(-4), [`${tag}_Probe Pia`]: "kein Datum" });
    await kv("state:conf2", { [`${tag}_Muster Max`]: { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: am(-6) }, "b0:t1:p0": { st: "bestaetigt", ts: am(-3) }, "b0:t2:p0": { st: "bestaetigt", ts: am(-1) } } } });
    await kv("state:ln", { [`${tag}|0|0`]: { st: "geprueft", ts: am(2), pruefTs: am(3) }, [`${tag}|0|box`]: { ts: am(2) }, [`${tag}|0|1`]: { st: "hochgeladen", ts: am(2) } });
    await kv("state:fuelreq", { anfragen: [], transaktionen: [{ id: "t1", createdAt: vor(100) }, { id: "t2", createdAt: vor(50) }], belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", createdAt: vor(90), geprueftAm: vor(80), belegBetrag: 77 }, { id: "b2", transaktionId: "t2", status: "fehlt", createdAt: vor(50) }, { id: "b3", status: "eingereicht", createdAt: vor(60) }, { id: "b4", status: "geprueft", createdAt: vor(60), geprueftAm: vor(59), geloescht: true }] });
    await kv("state:sonstige_antraege", { antraege: [{ typ: "vorschuss", status: "genehmigt", createdAt: vor(200), entschiedenAm: vor(190), betrag: 333 }, { typ: "tausch", status: "beantragt", createdAt: vor(20) }] });
    r = await als("chefin");
  });
  it("die Liste : fertig, offen, « unter » ; ein geschützter und ein alter Fall zählen nicht", () => {
    const z = zeile(r, "objektiv:nk_5t", "liste", "werktage"); expect([z.fertig, z.offen]).toEqual([1, 1]);
    expect([z.unter[5], z.unter[6]]).toEqual([0, 1]);   // sieben Tage = fünf Werktage : bei einer Frist von 5 ist er zu spät
    expect([z.offen_ab[15], z.offen_ab[30]]).toEqual([1, 0]);
  });
  it("die Zusage : die erste Antwort nach dem Senden, nicht eine ältere ; ohne Antwort bleibt sie offen", () => {
    const z = zeile(r, "relance:bestaetigung", "zusagen", "tage"); expect([z.fertig, z.offen, z.unter[1], z.unter[2]]).toEqual([1, 1, 0, 1]);
    const v = Object.fromEntries(r.vorlauf.map(([t, g, b, a]) => [t, [g, b, a]])); expect([v[2], v[3]]).toEqual([[2, 1, 2], [2, 0, 2]]);
  });
  it("Leistungsnachweis, Tankbeleg, Vorschuss", () => {
    expect(zeile(r, "relance:ln_nachweis", "ln", "tage")).toMatchObject({ fertig: 2 });
    expect(zeile(r, "objektiv:ruecklauf_2t", "ln_geprueft", "werktage")).toMatchObject({ fertig: 1, offen: 1 });
    const t = zeile(r, "objektiv:beleg_48h", "tankbelege_geprueft", "stunden"); expect([t.fertig, t.offen, t.unter[8], t.unter[12], t.offen_ab[48]]).toEqual([1, 1, 0, 1, 1]);
    expect(zeile(r, "info:beleg_kommt", "tankbelege_eingang", "stunden")).toMatchObject({ fertig: 1, offen: 1 });
    expect(zeile(r, "objektiv:vorschuss_2t", "vorschuss", "werktage")).toMatchObject({ fertig: 1, offen: 0 });
  });
  it("die Ziele : 28 Tage je Regel, und je Ziel nur, was schon zu spät war", () => {
    expect(r.ziele.nk_bewertung_offen).toHaveLength(28); const s = r.ziele_spaet["objektiv:nk_5t"]; expect(s).toHaveLength(28); expect(s[27]).toBe(1);
    expect(r.ziele.nk_bewertung_offen.some((n, i) => n > s[i])).toBe(true); expect(r.profilziele.length).toBeGreaterThanOrEqual(15);
  });
  it("die Werktage sind dieselben wie zwilling_werktage", async () => {
    const [{ n }] = await q(`select count(*)::int n from (select date '2026-11-02' + i a, date '2026-11-02' + i + j b from generate_series(0, 9) i, generate_series(0, 25) j) x
      where public.zwilling_werktage(a::timestamp at time zone 'Europe/Berlin', b::timestamp at time zone 'Europe/Berlin') is distinct from
        ((b - date '2001-01-01') / 7 - (a - date '2001-01-01') / 7) * 5 + least((b - date '2001-01-01') % 7 + 1, 5) - least((a - date '2001-01-01') % 7 + 1, 5)`); expect(n).toBe(0);
  });
  it("kein Name, keine Kennung, kein Betrag ; Vorschüsse nur für Geschäftsführung und Administrator", async () => {
    expect(J(r)).not.toMatch(/Muster|Beispiel|Probe|banc:|333|\b77\b/);
    const b = await als(["teamleiter", "qm", "lnb", "einsatzleiter"].find((k) => KONTEN[k])); expect(b.zeiten.some((z) => z.quelle === "vorschuss")).toBe(false);
  });
  it("die Inverse, dann noch einmal die Migration", async () => { await W.exec(INV); expect(await als("chefin")).toBe("42883"); await W.exec(MIG); await W.exec(MIG); expect((await als("chefin")).tage).toBe(90); });
});

describe("④ die vier Werte (20261224018300)", () => {
  const W3 = "20261224018300_zwilling_zeiten_werte_1225", hin = () => W.exec(lies(`supabase/migrations/${W3}.sql`)), her = () => W.exec(lies(`supabase/rollback/${W3}_inverse.sql`));
  const stand = async () => [(await q("select element, wert::float w, einheit from public.zwilling_frist where aktiv and portee = 'firma' and element in ('beleg_48h','ln_3t','ln_nachweis') order by 1")).map((x) => [x.element, x.w, x.einheit]),
    (await q("select wert from public.zwilling_profilziel_soll where profil = 'lnb' and ziel = 'ln_3t'"))[0].wert, (await q("select count(*)::int n from public.zwilling_regler_verlauf where grund like 'Anordnung des Chefs%'"))[0].n];
  const GESETZT = [[["beleg_48h", 96, "stunden"], ["ln_3t", 4, "werktage"], ["ln_nachweis", 10, "tage"]], 21, 4];
  it("gesetzt mit Spur, zweimal gespielt ändert nichts ; der Server liest sie ; zurück ist der alte Stand", async () => {
    expect(await stand()).toEqual(GESETZT); await hin(); expect(await stand()).toEqual(GESETZT);
    expect((await q("select public.zwilling_frist_wert('objektiv','beleg_48h',null,null) r"))[0].r).toMatchObject({ wert: 96, einheit: "stunden" });
    await her(); expect((await stand()).slice(0, 2)).toEqual([[], 0]);
    await hin(); expect((await stand()).slice(0, 2), "nach einem Rückweg setzt niemand von selbst neu").toEqual([[], 0]);
  });
  it("was eine Person gewählt hat, bleibt : hin und zurück", async () => {
    await q("delete from public.zwilling_regler_verlauf where grund like 'Anordnung%' or grund like 'Rückgängig%'"); await q("delete from public.zwilling_frist where element in ('beleg_48h','ln_3t','ln_nachweis')");
    await q("insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, geaendert_von) values ('objektiv','beleg_48h','firma','',30,'stunden',$1)", [KONTEN.chefin.sub]);
    await q("update public.zwilling_profilziel_soll set wert = 5, geaendert_von = $1 where profil = 'lnb' and ziel = 'ln_3t'", [KONTEN.chefin.sub]);
    await hin(); const s = await stand(); expect([s[0][0], s[1]]).toEqual([["beleg_48h", 30, "stunden"], 5]); await her(); const z = await stand(); expect([z[0], z[1]]).toEqual([[["beleg_48h", 30, "stunden"]], 5]);
  });
});
