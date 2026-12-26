// « WER IST DA? » (26.12.2026, Z4) — 20261226011500 in der PGlite-Welt (alle Migrationen, Rechte der Produktion, erfundene Personen) : jede Rolle, « weg » und seine Aufgabe, Rückgängig, Konflikt, Verlauf, Echtzeit.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../../__tests__/m2-s-droits/_welt.js";
const N = "20261226011500_verfuegbarkeit_woche_1226", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const W1 = "2026-12-28", W2 = "2027-01-04", W3 = "2027-01-11", EL = KONTEN.einsatzleiter.sub, VW = KONTEN.verwaltung.sub, SCHREIBT = ["einsatzleiter", "chefin", "master", "verwaltung"];
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (claims, s, p, rolle = "authenticated") => { await q("select set_config('request.jwt.claims', $1, false)", [claims ? JSON.stringify({ role: rolle, ...claims }) : ""]); await db.exec(`set role ${rolle}`);
  try { return (await q(s, p))[0].r; } catch (e) { return e.code; } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); } };
const wer = (k) => ({ sub: KONTEN[k].sub });
const lesen = (k, von = W1, bis = W1) => als(wer(k), "select public.verfuegbarkeit_woche_lesen($1, $2) r", [von, bis]);
const setzen = (k, ...z) => als(wer(k), "select public.verfuegbarkeit_woche_setzen($1) r", [JSON.stringify(z)]);
const pruefen = (k, w, an = true) => als(wer(k), "select public.verfuegbarkeit_woche_pruefen($1, $2) r", [w, an]);
const zeile = (ma_id, woche, stand, o = {}) => ({ ma_id, woche, stand, ...o });
const kv = async (k) => { const r = (await q("select value from public.app_state where key = $1", [k]))[0]; return r ? JSON.parse(r.value) : null; };
const kvSetzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = coalesce(public.app_state.version, 0) + 1", [k, JSON.stringify(v)]);
const austritte = async () => ((await kv("state:koordination")) || { todos: [] }).todos.filter((t) => t.refTabelle === "verfuegbarkeit_woche");
const glocken = () => q("select empfaenger_id e, titel, text, zurueckgezogen_am is not null weg from public.notifications where typ = 'aufgabe_zugewiesen' and quelle_id like 'aufgabe-zugewiesen:austritt-%' order by created_at");
const alles = () => q("select ma_id, woche::text, stand, tage, grund from public.verfuegbarkeit_woche order by 1, 2");
const leeren = () => db.exec("delete from public.verfuegbarkeit_woche; delete from public.verfuegbarkeit_woche_geprueft; delete from public.notifications where typ = 'aufgabe_zugewiesen';");
const MAS = [["anna-a", "Anna Arndt"], ["bernd-b", "Bernd Baum"], ["cleo-c", "Cleo Christ"], ...Array.from({ length: 20 }, (_, i) => [`x-${i}`, `Person ${i}`])];
beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("create schema if not exists realtime; create table if not exists realtime.probe (nr serial, payload jsonb, topic text); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql as $$ insert into realtime.probe (payload, topic) values (payload, topic) $$;");
  await q("insert into public.app_config (key, value) values ('read_from', '{\"echtzeit:tabellen_1226\": \"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await kvSetzen("app:stammdaten", { ...((await kv("app:stammdaten")) || {}), mitarbeiter: [...MAS.map(([id, name]) => ({ id, name })), { id: "dora-d", name: "Dora Dorn", austritt: "2026-11-30" }] });
  await kvSetzen("state:koordination", { todos: [{ id: "alt-1", titel: "Bleibt", status: "offen", besitzerRolle: "lohn" }], ziele: [{ id: "z1" }] });
}, 900000);
afterAll(async () => { await db?.close(); });

describe(N, () => {
  it("lesen : jedes Büroprofil alles ; ohne Konto, ausgeschaltet, ohne Profil : nein", async () => {
    await leeren(); expect((await setzen("einsatzleiter", zeile("anna-a", W1, "nicht", { tage: [3, 1], grund: " Schule " }), zeile("bernd-b", W1, "da"))).zeilen).toHaveLength(2);
    for (const k of DROLES) { const r = await lesen(k); expect([k, r.zeilen?.length, r.darf_schreiben]).toEqual([k, 2, SCHREIBT.includes(k)]); }
    for (const k of ["inaktiv", "ohne"]) expect([k, await lesen(k)]).toEqual([k, "42501"]);
    expect(await als(null, "select public.verfuegbarkeit_woche_lesen($1, $2) r", [W1, W1], "anon")).toBe("42501");
  });
  it("ein Mitarbeiter liest nur seine Zeile, und schreibt nichts", async () => {
    const r = await lesen("ma"); expect(r.zeilen.map((z) => [z.ma_id, z.tage, z.grund])).toEqual([["anna-a", [1, 3], "Schule"]]); expect([r.darf_schreiben, r.geprueft]).toEqual([false, []]);
    expect((await lesen("ma2")).zeilen.map((z) => z.ma_id)).toEqual(["bernd-b"]); expect(await setzen("ma", zeile("anna-a", W1, "da"))).toBe("42501");
  });
  it("der Server (service_role) liest alles und schreibt nicht über diese Tür", async () => {
    const r = await als({}, "select public.verfuegbarkeit_woche_lesen($1, $2) r", [W1, W1], "service_role"); expect([r.zeilen.length, r.darf_schreiben]).toEqual([2, false]);
    expect(await als({}, "select public.verfuegbarkeit_woche_setzen('[]') r", [], "service_role")).toBe("42501");
  });
  it("schreiben und prüfen : vier Profile, auch als weiteres Profil ; alle anderen nein, und nichts steht da", async () => {
    await leeren();
    for (const k of [...DROLES, "ma", "inaktiv", "ohne"]) { const a = await setzen(k, zeile("cleo-c", W1, "da")), b = await pruefen(k, W1); if (SCHREIBT.includes(k)) { expect([k, a.zeilen[0].stand, a.zeilen[0].von_id, b.woche]).toEqual([k, "da", KONTEN[k].sub, W1]); await leeren(); } else expect([k, a, b]).toEqual([k, "42501", "42501"]); }
    expect(await alles()).toEqual([]);
    await q("update public.profiles set droles = array['einsatzleiter'] where id = $1", [KONTEN.material.sub]); expect((await setzen("material", zeile("cleo-c", W1, "da"))).zeilen).toHaveLength(1); await q("update public.profiles set droles = '{}' where id = $1", [KONTEN.material.sub]);
  });
  it("an den Tabellen selbst kommt niemand vorbei", async () => {
    for (const t of ["verfuegbarkeit_woche", "verfuegbarkeit_woche_geprueft"]) for (const r of ["anon", "authenticated"]) for (const p of ["select", "insert", "update", "delete"]) expect([t, r, p, (await q("select has_table_privilege($1, $2, $3) a", [r, "public." + t, p]))[0].a]).toEqual([t, r, p, false]);
    for (const f of ["verfuegbarkeit_woche_aufgabe(text[],text[],jsonb,text)", "verfuegbarkeit_woche_verlauf(text,text,text,text,text,text,jsonb)", "verfuegbarkeit_woche_darf_schreiben()"]) expect((await q("select has_function_privilege('authenticated', $1, 'execute') a", ["public." + f]))[0].a).toBe(false);
  });
  it("falsche Angaben : abgelehnt, und die guten daneben auch nicht geschrieben", async () => {
    await leeren(); const gut = zeile("bernd-b", W1, "da");
    for (const x of [zeile("anna-a", "2026-12-29", "da"), zeile("anna-a", W1, "vielleicht"), zeile("anna-a", W1, "da", { tage: [1] }), zeile("anna-a", W1, "nicht", { tage: [] }), zeile("anna-a", W1, "nicht", { tage: [8] }), zeile("anna-a", W1, "nicht", { tage: ["x"] }),
      zeile("anna-a", W1, "nicht", { grund: "x".repeat(81) }), zeile("niemand", W1, "da"), zeile("anna-a", null, "da"), gut]) expect([x, await setzen("einsatzleiter", gut, x)]).toEqual([x, "22023"]);
    expect(await setzen("einsatzleiter")).toBe("22023"); expect(await pruefen("einsatzleiter", "2026-12-29")).toBe("22023"); expect(await lesen("einsatzleiter", W2, W1)).toBe("22023"); expect(await alles()).toEqual([]);
  });
  it("« vorher » so zurückgegeben macht rückgängig ; sieben Tage sind die ganze Woche", async () => {
    await leeren(); await setzen("einsatzleiter", zeile("anna-a", W1, "nicht", { tage: [2], grund: "Privat" })); const vor = await alles();
    const r = await setzen("chefin", zeile("anna-a", W1, "nicht", { tage: [1, 2, 3, 4, 5, 6, 7] }), zeile("bernd-b", W1, "da")); expect(r.zeilen[0].tage).toBe(null); expect(r.vorher[1]).toEqual({ ma_id: "bernd-b", woche: W1, stand: null });
    await setzen("chefin", ...r.vorher); expect(await alles()).toEqual(vor);
  });
  it("« erwartet » : hat jemand anders inzwischen geschrieben, wird nichts geschrieben", async () => {
    await leeren(); const a = (await setzen("einsatzleiter", zeile("anna-a", W1, "da", { erwartet: null }))).zeilen[0];
    const k = await setzen("chefin", zeile("anna-a", W1, "nicht", { erwartet: null }), zeile("bernd-b", W1, "da")); expect([k.zeilen, k.konflikt]).toEqual([[], [a]]); expect(await alles()).toHaveLength(1);
    expect((await setzen("chefin", zeile("anna-a", W1, "nicht", { erwartet: a.am }))).zeilen[0].stand).toBe("nicht");
  });
  it("« weg » : eine Aufgabe für die Verwaltung und ihre Glocke ; noch einmal « weg » : keine zweite ; die Liste der anderen bleibt", async () => {
    await leeren(); const w = await setzen("einsatzleiter", zeile("cleo-c", W1, "weg")); const l = await austritte();
    expect(l.map((t) => [t.titel, t.besitzerRolle, t.status, t.refId, t.quelle, t.zugewiesenVon])).toEqual([["Austritt eintragen: Cleo Christ", "verwaltung", "offen", "cleo-c", "zugewiesen", "einsatzleiter"]]);
    expect(await glocken()).toEqual([expect.objectContaining({ e: VW, titel: "Neue Aufgabe zugewiesen", weg: false })]);
    await setzen("chefin", zeile("cleo-c", W1, "weg"), zeile("cleo-c", W2, "weg")); expect(await austritte()).toHaveLength(1); expect(await glocken()).toHaveLength(1);
    const k = await kv("state:koordination"); expect([k.ziele, k.todos[0]]).toEqual([[{ id: "z1" }], { id: "alt-1", titel: "Bleibt", status: "offen", besitzerRolle: "lohn" }]);
    await setzen("einsatzleiter", zeile("cleo-c", W2, null)); expect(await austritte()).toHaveLength(1);   // die Woche davor sagt noch « weg »
    await setzen("einsatzleiter", ...w.vorher); expect(await austritte()).toEqual([]); expect((await glocken())[0].weg).toBe(true);
  });
  it("« weg » gilt weiter, bis eine neuere Zeile etwas anderes sagt ; eine begonnene Aufgabe wird storniert, nicht gelöscht ; danach eine neue", async () => {
    await leeren(); await setzen("einsatzleiter", zeile("cleo-c", W1, "weg"), zeile("bernd-b", W1, "nicht")); expect((await lesen("lohn", W3, W3)).zeilen.map((z) => [z.ma_id, z.woche])).toEqual([["cleo-c", W1]]); expect((await lesen("ma2", W3, W3)).zeilen).toEqual([]);
    const k = await kv("state:koordination"); await kvSetzen("state:koordination", { ...k, todos: k.todos.map((t) => (t.refId === "cleo-c" ? { ...t, status: "in_arbeit", updatedAt: "2099-01-01T00:00:00.000Z" } : t)) });
    await setzen("einsatzleiter", zeile("cleo-c", W2, "da")); expect((await austritte()).map((t) => [t.status, t.statusVerlauf.at(-1).nach])).toEqual([["storniert", "storniert"]]);
    expect((await lesen("lohn", W3, W3)).zeilen).toEqual([]); await setzen("einsatzleiter", zeile("cleo-c", W3, "weg")); expect((await austritte()).map((t) => t.status)).toEqual(["storniert", "offen"]);
  });
  it("wer schon einen Austritt hat : keine Aufgabe ; eine unlesbare Aufgabenliste wird nie überschrieben, « weg » gilt trotzdem und die Verwaltung bekommt die Glocke", async () => {
    await leeren(); await kvSetzen("state:koordination", { todos: [] }); await setzen("einsatzleiter", zeile("dora-d", W1, "weg")); expect(await austritte()).toEqual([]);
    await kvSetzen("state:koordination", { todos: "kaputt" }); const w = await setzen("einsatzleiter", zeile("cleo-c", W1, "weg")); expect([w.zeilen[0].stand, w.aufgabe_fehlt]).toEqual(["weg", true]);
    const hinweis = () => q("select empfaenger_id e, titel, zurueckgezogen_am is not null weg from public.notifications where quelle_id = 'austritt-hinweis:cleo-c'"); expect(await hinweis()).toEqual([{ e: VW, titel: "Austritt eintragen: Cleo Christ", weg: false }]);
    const z = await setzen("einsatzleiter", ...w.vorher); expect(z.aufgabe_fehlt).toBe(true); expect((await hinweis())[0].weg).toBe(true); expect((await alles()).map((x) => x.ma_id)).toEqual(["dora-d"]); expect(await kv("state:koordination")).toEqual({ todos: "kaputt" }); await kvSetzen("state:koordination", { todos: [] });
  });
  it("Woche geprüft und zurück ; Stammdaten und das Wort des Mitarbeiters bleiben unberührt", async () => {
    await leeren(); const sd = await kv("app:stammdaten"), ma = await q("select count(*)::int n from public.ma_verfuegbarkeit");
    expect(await pruefen("verwaltung", W1)).toMatchObject({ woche: W1, von_id: VW }); expect((await lesen("teamleiter")).geprueft.map((g) => g.woche)).toEqual([W1]); expect(await pruefen("einsatzleiter", W1, false)).toBe(null); expect((await lesen("teamleiter")).geprueft).toEqual([]);
    expect([await kv("app:stammdaten"), await q("select count(*)::int n from public.ma_verfuegbarkeit")]).toEqual([sd, ma]);
  });
  it("Verlauf : wer, was, für wen ; eine ganze Liste ist ein Eintrag ; ohne Änderung keiner", async () => {
    await leeren(); await q("select set_config('josan.intern', 'on', false)"); const ab = (await q("select coalesce(max(id), 0) n from public.event_log"))[0].n; await q("select set_config('josan.intern', '', false)"); const neu = () => q("select aktion, akteur, ref_text, vorher, nachher, grund, domaene from public.event_log where quelle_key = 'verlauf' and id > $1 order by id", [ab]);
    await setzen("einsatzleiter", zeile("anna-a", W1, "nicht", { tage: [1, 5], grund: "Schule" })); await setzen("einsatzleiter", zeile("anna-a", W1, "nicht", { tage: [1, 5], grund: "Schule" }));
    expect(await neu()).toEqual([{ aktion: "verfuegbarkeit_woche_gesetzt", akteur: EL, ref_text: "anna-a", vorher: "nicht geprüft", nachher: "Nicht verfügbar (Mo, Fr)", grund: "Schule", domaene: "plan" }]);
    const alle = await setzen("einsatzleiter", ...MAS.map(([id]) => zeile(id, W2, "da"))); expect(alle.zeilen).toHaveLength(MAS.length); expect((await neu()).slice(1).map((x) => x.nachher)).toEqual([`${MAS.length} Zeilen`]);
  });
  it("Echtzeit : ein Signal je Schreibung, nur der Name der Tabelle", async () => {
    await leeren(); await db.exec("delete from realtime.probe"); await setzen("einsatzleiter", zeile("anna-a", W1, "da"), zeile("bernd-b", W1, "da")); await pruefen("einsatzleiter", W1);
    expect(await q("select payload, topic from realtime.probe where payload ->> 't' like 'verfuegbarkeit%' order by nr")).toEqual([{ payload: { t: "verfuegbarkeit_woche" }, topic: "tabellen" }, { payload: { t: "verfuegbarkeit_woche_geprueft" }, topic: "tabellen" }]);
  });
  it("Aufgaben je Zeile gespeichert, wie in der Produktion : die neue Aufgabe steht auch dort, und geht dort wieder", async () => {
    await leeren(); await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "schreib_zeile.koordination": "ein", "lies_zeile.koordination": "ein" })]);
    await kvSetzen("state:koordination", { todos: [{ id: "alt-2", titel: "Bleibt auch", status: "offen", besitzerRolle: "lohn" }] });
    const da = async () => (await q("select count(*)::int n from public.kv_zeilen where daten::text like '%Austritt eintragen: Cleo Christ%'"))[0].n;
    const w = await setzen("einsatzleiter", zeile("cleo-c", W1, "weg")); expect(await da()).toBe(1); await setzen("einsatzleiter", ...w.vorher); expect(await da()).toBe(0);
  });
  it("liegen die Aufgaben eines Tages nur noch in Zeilen (« Blob aus ») : die Aufgabe kommt und geht über die Zeilen, der eingefrorene Block bleibt", async () => {
    await leeren(); await q("select public.kv_zeilen_form_rueckfuellen('koordination')"); await q("insert into public.kv_blob_aus (domaene) values ('koordination')"); const eis = await kv("state:koordination");
    const da = async () => (JSON.parse((await q("select public.kv_zeilen_wert_intern('state:koordination') w"))[0].w).todos).map((t) => [t.titel, t.status]), alt = ["Bleibt auch", "offen"];
    const w = await setzen("einsatzleiter", zeile("cleo-c", W1, "weg")); expect(w.aufgabe_fehlt).toBe(undefined); expect(await da()).toEqual([alt, ["Austritt eintragen: Cleo Christ", "offen"]]);
    await setzen("einsatzleiter", ...w.vorher); expect(await da()).toEqual([alt]); expect(await kv("state:koordination")).toEqual(eis); await q("update public.kv_blob_aus set aufgehoben_am = now()");
  });
  it("noch einmal hin : die Zeilen bleiben ; Inverse zweimal : weg ; wieder hin : leer und in Betrieb", async () => {
    const vor = await alles(); await db.exec(MIG); expect(await alles()).toEqual(vor); for (let i = 0; i < 2; i++) await db.exec(INV); expect((await q("select to_regclass('public.verfuegbarkeit_woche') r"))[0].r).toBe(null);
    await db.exec(MIG); expect((await setzen("einsatzleiter", zeile("anna-a", W1, "da"))).zeilen).toHaveLength(1);
  });
});
