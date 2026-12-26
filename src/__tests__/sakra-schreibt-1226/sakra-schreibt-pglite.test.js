// ZWILLING-SMART-4 · 26.12.2026 — 20261226010100 : ein Sakra schreibt in seinem Kanal und markiert ihn für sich als gelesen, unter einem echten Postgres (PGlite). Alles ERFUNDEN.
//  Zwei WIRKLICH gleichzeitige Sendungen kann PGlite nicht (eine Verbindung) : scripts/sakra-schreibt-1226/gleichzeitig.sh spielt sie auf einem Postgres 16.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { KONTEN, weltAufbauen, als } from "../team-t2k/_welt.js";
const NR = "20261226010100_sakra_schreibt_im_kanal_1226", J = JSON.stringify;
let db; const su = async (s, p = []) => (await db.query(s, p)).rows;
const r1 = (wer, s, p = []) => als(db, wer, () => db.query(s, p)).then((x) => x.rows[0].r, (e) => e.code);
const schreiben = (wer, ruf, text = "Bin da", d = []) => r1(wer, "select public.sakra_kanal_schreiben($1, $2, $3::jsonb) r", [ruf, text, J(d)]), gelesen = (wer) => r1(wer, "select public.sakra_kanal_gelesen() r");
const setze = (key, wert) => su("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, J(wert)]);
const kanal = async () => JSON.parse((await su("select value from public.app_state where key = 'state:sakrakanal'"))[0].value).messages;
const woche = (...z) => ({ tag: "28.12-03.01.27", blocks: [{ a: "Musterstadt", t: ["Musterstadt Gbf"], d: [], p: z.map(([fn, name, id, zweit]) => [[fn, name, "", "", id, "", zweit || ""]]), m: [] }] });
const BUERO = { id: "b1", text: "Bitte bis Freitag hochladen", vonId: "drole:lnb", vonName: "LN-Management", ts: "2026-12-25T08:00:00.000Z", gelesenVon: [] };
beforeAll(async () => { db = await weltAufbauen(); await setze("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "ben-b", name: "Ben Bauer" }, { id: "cem-c", name: "Cem Cakir" }] }); }, 600000);
beforeEach(async () => { await setze("state:sakrakanal", { messages: [BUERO] }); await setze("plan:week:28.12-03.01.27", woche(["150 SA", "Anna Arndt", "anna-a"], ["200 HELFER", "Ben Bauer", "ben-b"], ["150 SA", "Cem Cakir", "cem-c"])); });
afterAll(async () => { await db?.close(); });

describe("wer darf", () => {
  it("der Sakra ja ; einfacher Mitarbeiter, gesperrtes Konto, Büro, Unangemeldete nein, und nichts steht da", async () => {
    expect(await schreiben("anna", "ruf-anna-1")).toMatchObject({ doppelt: false, msg: { text: "Bin da", vonName: "Anna Arndt", vonId: "anna-a", vonRolle: "sakra", gepinnt: false, an: null, typ: "nachricht" } });
    for (const wer of ["ben", "cem", "alt", "probe", "tom", "eva", null]) { expect(await schreiben(wer, "ruf-nein-1"), String(wer)).toBe("42501"); expect(await gelesen(wer), String(wer)).toBe("42501"); }
    expect((await kanal()).map((m) => m.id === "b1" || m.vonId)).toEqual([true, "anna-a"]);
  });
  it("dieselbe Regel wie der Schirm : 150, 175, 325, 350 und die zweite Funktion ; die abgerechnete Person zählt ; sonst nein", async () => {
    for (const [z, ja] of [[["175 HSA", "Ben Bauer", "ben-b"], 1], [["325 BÜP", "Ben Bauer", "ben-b"], 1], [["350 HBÜP", "Ben Bauer", "ben-b"], 1], [["200 HELFER", "Ben Bauer", "ben-b", "150 SA"], 1], [["150 SA", "ben bauer", ""], 1], [["150 SA", "Ben Bauer", "ben-anders"], 0], [["100 SI", "Ben Bauer", "ben-b"], 0]]) {
      await setze("plan:week:28.12-03.01.27", woche(z)); expect(typeof (await gelesen("ben")) === "object", J(z)).toBe(!!ja); }
    const ersetzt = woche(["150 SA", "Ben Bauer", "ben-b"]); ersetzt.blocks[0].p[0][0][2] = "Anna Arndt"; ersetzt.blocks[0].p[0][0][5] = "anna-a"; await setze("plan:week:28.12-03.01.27", ersetzt); expect(await gelesen("ben")).toBe("42501"); expect(await gelesen("anna")).toEqual({ gelesen: 1 });
  });
  it("der Speicher selbst bleibt zu : weder die Tür der eigenen Teile noch ein direktes Schreiben", async () => {
    const v = J({ messages: [] }); expect(await r1("anna", "select public.app_state_eigen_schreiben('state:sakrakanal', $1, null) r", [v])).toBe("42501");
    await als(db, "anna", () => db.query("update public.app_state set value = $1 where key = 'state:sakrakanal'", [v])).catch(() => {}); expect((await kanal()).length).toBe(1);
    for (const f of ["sakra_kanal_ich()", "sakra_kanal_zeile()"]) expect(await r1("anna", `select to_jsonb(x) r from public.${f} x`), f).toBe("42501");
  });
});
describe("was geschrieben wird", () => {
  it("eine Zeile mehr, alles andere bleibt Zeichen für Zeichen ; Name, Rolle und Uhr sagt der Server", async () => {
    const fremd = [BUERO, { ...BUERO, id: "b2", gepinnt: true, sonst: { a: [1, "ä"] } }]; await setze("state:sakrakanal", { messages: fremd, extra: 7 });
    const v0 = (await su("select version::int v from public.app_state where key = 'state:sakrakanal'"))[0].v; const r = await schreiben("anna", "ruf-anna-2", "  Lade ich heute hoch  "), l = await kanal();
    expect(l.slice(0, 2)).toEqual(fremd); expect(l[2]).toEqual(r.msg); expect(l[2].text).toBe("Lade ich heute hoch"); expect(Math.abs(Date.parse(l[2].ts) - Date.now())).toBeLessThan(60000);
    const z = (await su("select version::int v, value::jsonb ->> 'extra' e from public.app_state where key = 'state:sakrakanal'"))[0]; expect(z).toEqual({ v: v0 + 1, e: "7" });
  });
  it("derselbe Ruf noch einmal : eine Nachricht ; ein fremder Ruf gehört dem anderen", async () => {
    await setze("plan:week:28.12-03.01.27", woche(["150 SA", "Anna Arndt", "anna-a"], ["150 SA", "Ben Bauer", "ben-b"]));
    const a = await schreiben("anna", "ruf-anna-3"); expect(await schreiben("anna", "ruf-anna-3", "anders")).toEqual({ msg: a.msg, doppelt: true }); expect(await schreiben("ben", "ruf-anna-3")).toBe("42501"); expect((await kanal()).length).toBe(2);
  });
  it("viele auf einmal : keine geht verloren", async () => {
    await setze("plan:week:28.12-03.01.27", woche(["150 SA", "Anna Arndt", "anna-a"], ["150 SA", "Ben Bauer", "ben-b"]));
    for (let i = 0; i < 6; i += 1) { await schreiben("anna", `ruf-a-000${i}`, `A${i}`); await schreiben("ben", `ruf-b-000${i}`, `B${i}`); await gelesen("ben"); }
    expect((await kanal()).slice(1).map((m) => m.text)).toEqual([0, 1, 2, 3, 4, 5].flatMap((i) => [`A${i}`, `B${i}`]));
  });
  it("leer, zu lang, falsche Kennung, fremde oder unbekannte Datei : nein ; die eigene Datei ja, mit dem, was der Server weiß", async () => {
    expect([await schreiben("anna", "ruf-anna-4", "  "), await schreiben("anna", "ruf-anna-4", "x".repeat(2001)), await schreiben("anna", "kurz"), await r1("anna", "select public.sakra_kanal_schreiben('ruf-anna-4', 'x', '{}'::jsonb) r")]).toEqual(Array(4).fill("22023"));
    const ID = "aaaaaaaa-0000-4000-8000-0000000000f1", F = "aaaaaaaa-0000-4000-8000-0000000000f2", bild = { name: "Foto.jpg", mime: "image/jpeg", daten: Buffer.concat([Buffer.from("ffd8ffe000104a464946", "hex"), Buffer.alloc(100, 32)]).toString("base64") };
    const ab = (wer, id) => r1(wer, "select public.team_faden_anhang_ablegen('sakra', $1, $2::jsonb) r", [id, J(bild)]); await ab("anna", ID); await ab("tom", F);
    expect([await schreiben("anna", "ruf-anna-5", "x", [F]), await schreiben("anna", "ruf-anna-5", "x", ["gibt-es-nicht-00000"])]).toEqual(["42501", "42501"]);
    expect((await schreiben("anna", "ruf-anna-5", "📷 Foto", [{ id: ID, name: "gefälscht.pdf" }])).msg.dateien).toEqual([{ id: ID, name: "Foto.jpg", mime: "image/jpeg", groesse: 110 }]);
    expect((await r1("tom", "select public.team_faden_anhang_lesen('sakra', $1) r", [ID])).name).toBe("Foto.jpg");
  });
  it("eine unlesbare Form wird nie durch einen leeren Kanal ersetzt ; ein leerer Speicher wird einer", async () => {
    await setze("state:sakrakanal", { messages: "kaputt" }); expect(await schreiben("anna", "ruf-anna-6")).toBe("22023"); expect(await kanal()).toBe("kaputt");
    await su("update public.app_state set value = 'null' where key = 'state:sakrakanal'"); expect(await schreiben("anna", "ruf-anna-7")).toMatchObject({ doppelt: false }); expect((await kanal()).length).toBe(1);
  });
});
describe("gelesen", () => {
  it("nur für sich, nur was sie bekommt, nicht die eigenen ; zweimal ändert nichts", async () => {
    const eng = { ...BUERO, id: "b3", an: { id: "ben-b", name: "Ben Bauer" }, gelesenVon: ["drole:chefin"] }, meine = { ...BUERO, id: "b4", vonId: "anna-a", gelesenVon: [] }; await setze("state:sakrakanal", { messages: [{ ...BUERO, gelesenVon: ["cem-c"] }, eng, meine] });
    expect(await gelesen("anna")).toEqual({ gelesen: 1 }); expect((await kanal()).map((m) => m.gelesenVon)).toEqual([["cem-c", "anna-a"], ["drole:chefin"], []]);
    const v = async () => (await su("select version::int v from public.app_state where key = 'state:sakrakanal'"))[0].v, v1 = await v(); expect(await gelesen("anna")).toEqual({ gelesen: 0 }); expect(await v()).toBe(v1);
  });
});
describe("nachher ist die Person noch dieselbe, und der Weg zurück", () => {
  it("das Konto bleibt im selben Vorgang das Konto : nach dem Schreiben ist nichts offener", async () => {
    const wer = await als(db, "anna", async () => { await db.exec("begin"); try { await db.query("select public.sakra_kanal_schreiben('ruf-anna-8', 'x')"); return JSON.parse((await db.query("select current_setting('request.jwt.claims', true) u")).rows[0].u).sub; } finally { await db.exec("rollback"); } }); expect(wer).toBe(KONTEN.anna.sub);
  });
  it("zweimal gespielt, zurück, wieder hin : die Nachrichten bleiben ; ohne die Migration gibt es die Tür nicht", async () => {
    await schreiben("anna", "ruf-anna-9"); const hin = readFileSync(`supabase/migrations/${NR}.sql`, "utf8"), her = readFileSync(`supabase/rollback/${NR}_inverse.sql`, "utf8"), vor = await kanal();
    await db.exec(hin); await db.exec(her); await db.exec(her); expect(await schreiben("anna", "ruf-anna-10")).toBe("42883"); await db.exec(hin); expect(await kanal()).toEqual(vor); expect(await gelesen("anna")).toEqual({ gelesen: 1 });
  });
});
