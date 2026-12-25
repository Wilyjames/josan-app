// ============================================================
//  MOTEUR « ERFAHRUNG » (ordre du Chef, 25.12.2026) : ce que la ville dit avoir appris, compté dans la base entière (toutes les migrations), puis par la page. Cas inventés ;
//  l'attendu est compté ICI, ligne par ligne, sans rien importer du moteur. ZWILLING-SMART-3. Tableau : MOTEURS-PREUVE-1225.md (bus).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { teil } from "../../modules/planspielFassung/direkt/teile/motoren2.js";
import { geber, spiele } from "../../modules/planspielFassung/direkt/__tests__/_motorenwelt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"), N = "20261224021300_gelernt_mitte_1225";
let W; const q = async (s, p) => (await W.query(s, p)).rows;
// ---------- le calcul à part ----------
const runde1 = (x) => Math.round(x * 10) / 10;
function soll({ faelle = [], auftraege = [], wochen = 0, entscheidungen = 0 }) {
  const zu = faelle.filter((f) => !f.offen), t = zu.map((f) => f.tage).filter((x) => x >= 0).sort((a, b) => a - b), n = t.length;
  const mitte = !n ? null : n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2, aus = auftraege.filter((a) => a.getan).length;
  return { vorschlaege: auftraege.length, entschieden: auftraege.filter((a) => a.ja || a.nein).length, ausgefuehrt: aus, zahl: zu.length, mitte: mitte == null ? null : runde1(mitte), wochen, entscheidungen,
    satz: aus ? `${aus} ${aus === 1 ? "Vorschlag ist" : "Vorschläge sind"} ausgeführt.` : "Der Zwilling hat noch keine eigene Ausführung gemessen" };
}
const F = (tage, offen = false, regel = "frist_droht") => ({ tage, offen, regel }), ja = { ja: true }, nein = { nein: true }, getan = { ja: true, getan: true };
export const FAELLE = [
  ["leer", {}], ["ein Fall, 3 Tage", { faelle: [F(3)] }], ["zwei Fälle, 1 und 9 Tage: 5", { faelle: [F(1), F(9)] }], ["drei Fälle", { faelle: [F(1), F(2), F(30)] }], ["vier Fälle", { faelle: [F(1), F(2), F(4), F(30)] }],
  ["ein offener zählt nicht", { faelle: [F(2), F(100, true)] }], ["nur offene", { faelle: [F(5, true), F(6, true)] }], ["am selben Tag gelöst", { faelle: [F(0), F(0)] }], ["halbe Tage", { faelle: [F(0.5), F(1.25)] }],
  ["über Mitternacht: zwei Stunden", { faelle: [F(2 / 24)] }], ["über Silvester", { faelle: [F(14), F(15)], start: "2026-12-24T12:00:00Z" }], ["über die Zeitumstellung", { faelle: [F(1), F(2)], start: "2027-03-27T12:00:00Z" }],
  ["Uhr falsch: Ende vor Anfang zählt als gelöst, nicht in der Mitte", { faelle: [F(4), F(-1)] }], ["nur ein Fall mit falscher Uhr", { faelle: [F(-1)] }],
  ["ein Vorschlag, offen", { auftraege: [{}] }], ["ein Ja ohne Ausführung", { auftraege: [ja] }], ["ein Nein ist entschieden", { auftraege: [nein, {}] }], ["einer ausgeführt", { auftraege: [getan, ja, nein, {}] }],
  ["drei ausgeführt, ein Fehler", { auftraege: [getan, getan, getan, ja] }], ["250 Vorschläge: keine Grenze bei 200", { auftraege: Array.from({ length: 250 }, (_, i) => (i % 5 ? {} : getan)) }],
  ["vier Wochen gemessen", { wochen: 4 }], ["KW 53 auf KW 1 gemessen", { wochen: 2, montag: "2026-12-28" }], ["Entscheidungen gespeichert", { entscheidungen: 3 }], ["alles zusammen", { faelle: [F(1), F(2), F(3), F(8), F(9, true)], auftraege: [getan, nein, {}], wochen: 3, entscheidungen: 1 }],
];
const lesen = async () => { await W.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await W.exec("set local role authenticated"); const r = (await q("select public.planspiel_motoren_lesen_1223() r"))[0].r; await W.exec("commit"); return r; } catch (e) { await W.exec("rollback"); throw e; } };
async function setzen(c) {
  await W.exec("truncate public.zwilling_fakten, public.zwilling_auftraege, public.zwilling_kette_woche cascade; delete from public.zwilling_entscheidungen;");
  const start = c.start || "2026-12-01T00:00:00Z";
  for (const [i, f] of (c.faelle || []).entries()) await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, letzte_am) values ($1, 'netz', 'bank', $2, 'Probe', $3, $4::timestamptz, $4::timestamptz + make_interval(secs => $5))", [`p:${i}`, f.regel, f.offen, start, f.tage * 86400]);
  for (const [i, a] of (c.auftraege || []).entries()) await q("insert into public.zwilling_auftraege (schluessel, geste, stufe, status, erstellt_am, entschieden_am, ausgefuehrt_am) values ($1, 'g', 3, $2, now(), $3, $4)", [`a:${i}`, a.getan ? "ausgefuehrt" : a.nein ? "abgelehnt" : a.ja ? "faellig" : "wartet_ja", a.ja || a.nein ? "2026-12-02T10:00:00Z" : null, a.getan ? "2026-12-02T10:01:00Z" : null]);
  for (let i = 0; i < (c.wochen || 0); i += 1) await q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date + $2::int * 7, 1, 100)", [c.montag || "2026-11-02", i]);
  if (c.entscheidungen) await W.exec(`select 1`);
}
beforeAll(async () => { W = await weltAufbauen(); await W.exec(lies("migrations/20261223020000_planspiel_motoren_lesen_1223.sql")); await W.exec(lies(`migrations/${N}.sql`)); await q(`insert into public.app_config (key, value) values ('read_from', '{"zwilling:regler_1213":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`); }, 600000);
afterAll(async () => { if (W) await W.close(); });
const zeile = (m, name, soll, da) => { if (process.env.TABELLE) console.log(`[tab] ${m} | ${name} | ${soll} | ${da}`); };   // TABELLE=1 : die Zeilen für MOTEURS-PREUVE-1225.md
describe("Erfahrung : la base comptée à part et la page", () => {
  for (const [name, c] of FAELLE) it(name, async () => {
    await setzen(c); const r = await lesen(), e = soll({ ...c, entscheidungen: 0 }); if (c.entscheidungen) r.entscheidungen = c.entscheidungen;
    const { K } = await spiele([teil], { MOTLES: { ...geber().MOTLES, ...r } }), g = K.MOTTEIL2.gelernt.ergebnis;
    expect({ vorschlaege: g.vorschlaege, entschieden: g.entschieden, ausgefuehrt: g.ausgefuehrt, zahl: g.geloest.zahl, mitte: g.geloest.mitteTage, wochen: r.kette.length, entscheidungen: g.entscheidungenGespeichert }).toEqual({ vorschlaege: e.vorschlaege, entschieden: e.entschieden, ausgefuehrt: e.ausgefuehrt, zahl: e.zahl, mitte: e.mitte, wochen: e.wochen, entscheidungen: c.entscheidungen || 0 });
    zeile("Erfahrung", name, `${e.zahl} gelöst, Mitte ${e.mitte}, ${e.vorschlaege} Vorschläge, ${e.ausgefuehrt} ausgeführt`, `${g.geloest.zahl} gelöst, Mitte ${g.geloest.mitteTage}, ${g.vorschlaege} Vorschläge, ${g.ausgefuehrt} ausgeführt`);
    expect(g.satz).toContain(e.satz);
  });
  it("rejouable, et l'inverse rend l'ancienne expression", async () => {
    const def = async () => (await q("select pg_get_functiondef('public.planspiel_motoren_lesen_1223()'::regprocedure) d"))[0].d, neu = await def(); await W.exec(lies(`migrations/${N}.sql`)); expect(await def()).toBe(neu);
    for (let i = 0; i < 2; i += 1) await W.exec(lies(`rollback/${N}_inverse.sql`)); expect(await def()).toContain("array_length(d.t, 1) / 2 + 1"); await W.exec(lies(`migrations/${N}.sql`)); expect(await def()).toBe(neu);
  });
  it("schnell : 20 000 cas résolus", async () => {
    await W.exec("truncate public.zwilling_fakten cascade; insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, letzte_am) select 'v:' || i, 'netz', 'bank', 'r' || i % 9, 'Probe', false, '2026-12-01', '2026-12-01'::timestamptz + (i % 40) * interval '1 day' from generate_series(1, 20000) i;");
    const t0 = performance.now(), r = await lesen(), t = performance.now() - t0; console.log(`[zeit] Erfahrung 20000 Fälle: ${Math.round(t)} ms`); expect(r.geloest).toMatchObject({ zahl: 20000, mitte_tage: 19.5 });
  });
});
