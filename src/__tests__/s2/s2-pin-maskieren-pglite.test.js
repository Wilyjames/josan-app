// ============================================================
//  LOT S2 (03.11.2026) — 20261103180300_s2_pin_maskieren.sql
//   ① vorher : audit_zeile schreibt den PIN einer Fiche ins Journal (der Befund) ;
//   ② nachher : kein PIN mehr in event_log (payload, vorher, nachher, roh und
//      escapt), noch in den Sicherungs-Schemata ; alles andere Byte für Byte ;
//   ③ ein neuer Eintrag (die PIN-Leerung des Skripts !) kommt maskiert an ;
//   ④ rejouiert : nichts ändert sich mehr ;
//   ⑤ leere / null PINs bleiben, wie sie sind ; die Rechte der Funktionen.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBisVor, als, uuid, konto } from "./_s2-welt.js";

const MIG = "20261103180300";
const DATEI = "20261103180300_s2_pin_maskieren.sql";
const OFFEN = /\\?"(pin|dispoPin)\\?"\s*:\s*(\\?"[^"\\*]|[0-9])/;
const MA = uuid(1);
let w, q, VORHER;

const alleTexte = async () => (await q(`select id, payload::text p, vorher, nachher from public.event_log order by id`));

beforeAll(async () => {
  w = await weltBisVor(MIG);
  q = w.q;
  // ① die Welt von gestern : eine Fiche mit PIN, eine Änderung, zwei Journalzeilen von Hand
  await q(`insert into public.mitarbeiter (id, name, pin, source_key, aktiv) values ($1, 'Pia Pin', '4711', 'ma:pia', true)`, [MA]);
  await q(`update public.mitarbeiter set pin = '4712', tel = '0170' where id = $1`, [MA]);
  await q(`insert into public.event_log (am, typ, domaene, aktion, vorher, nachher, payload, demo)
           values (now(), 'test.roh', 'test', 'x', '{"pin":"1111","name":"A"}',
                   '{"blob":"{\\"pin\\":\\"2222\\",\\"dispoPin\\":\\"3333\\"}"}',
                   '{"rollen":{"master":""},"pin":"","dispoPin":null,"liste":[{"pin":9999,"k":1}]}', false)`);
  await q(`create schema if not exists s0x_sicherung`);
  await q(`create table s0x_sicherung._backup_s2probe_20261027 (id int, value text, daten jsonb, pin text)`);
  await q(`insert into s0x_sicherung._backup_s2probe_20261027 values
             (1, '{"mitarbeiter":[{"id":"a","pin":"5555"}],"dispoPin":"6666"}', '{"x":{"pin":"7777"}}', '8888'),
             (2, '{"nichts":"hier"}', '{"pin":""}', null)`);
  VORHER = await alleTexte();
  await w.eine(DATEI);
}, 300000);
afterAll(async () => { if (w) await w.db.close(); });

describe("S2 · PIN im Journal maskiert", () => {
  it("① der Befund war echt : vor der Migration stand der PIN im Journal", () => {
    expect(VORHER.filter((r) => OFFEN.test(`${r.p} ${r.vorher} ${r.nachher}`)).length).toBeGreaterThanOrEqual(3);
  });

  it("② kein offener PIN mehr in event_log ; der Rest bleibt", async () => {
    const nach = await alleTexte();
    expect(nach.filter((r) => OFFEN.test(`${r.p} ${r.vorher} ${r.nachher}`))).toEqual([]);
    const upd = (await q(`select payload from public.event_log where typ = 'mitarbeiter.update' and ref_id = $1`, [MA]))[0].payload;
    expect(upd.alt.pin).toBe("***");
    expect(upd.neu.pin).toBe("***");
    expect(upd.neu.tel).toBe("0170");
    expect(upd.neu.name).toBe("Pia Pin");
    const roh = (await q(`select payload, vorher, nachher from public.event_log where typ = 'test.roh'`))[0];
    expect(JSON.parse(roh.vorher)).toEqual({ pin: "***", name: "A" });
    expect(JSON.parse(JSON.parse(roh.nachher).blob)).toEqual({ pin: "***", dispoPin: "***" });
    // ⑤ leer / null bleibt ; eine Zahl wird maskiert ; Nachbarn bleiben
    expect(roh.payload).toEqual({ rollen: { master: "" }, pin: "", dispoPin: null, liste: [{ pin: "***", k: 1 }] });
    // gleich viele Zeilen, gleiche ids
    expect(nach.map((r) => r.id)).toEqual(VORHER.map((r) => r.id));
  });

  it("② die Sicherungen sind maskiert, die Spalte pin ist leer", async () => {
    const r = await q(`select * from s0x_sicherung._backup_s2probe_20261027 order by id`);
    expect(JSON.parse(r[0].value)).toEqual({ mitarbeiter: [{ id: "a", pin: "***" }], dispoPin: "***" });
    expect(r[0].daten).toEqual({ x: { pin: "***" } });
    expect(r[0].pin).toBe(null);
    expect(r[1]).toEqual({ id: 2, value: '{"nichts":"hier"}', daten: { pin: "" }, pin: null });
  });

  it("③ ein neuer Eintrag kommt maskiert an — auch das Leeren des PIN (Skript)", async () => {
    await q(`update public.mitarbeiter set pin = null where id = $1`, [MA]);
    const p = (await q(`select payload from public.event_log where typ = 'mitarbeiter.update' and ref_id = $1 order by id desc limit 1`, [MA]))[0].payload;
    expect(p.alt.pin).toBe("***");
    expect(p.neu.pin).toBe(null);
    await q(`insert into public.event_log (am, typ, domaene, aktion, vorher, demo) values (now(), 'test.neu', 'test', 'x', '{"dispoPin": "1234"}', false)`);
    expect((await q(`select vorher from public.event_log where typ = 'test.neu'`))[0].vorher).toBe('{"dispoPin": "***"}');
  });

  it("③ push_subscriptions : endpoint und Schlüssel erreichen das Journal nicht", async () => {
    await q(`insert into public.event_log (am, typ, tabelle, domaene, aktion, payload, demo)
             values (now(), 'push_subscriptions.insert', 'push_subscriptions', 'test', 'x',
                     '{"endpoint":"https://fcm.googleapis.com/x","keys":{"p256dh":"BB","auth":"AA"},"user_agent":"UA"}', false)`);
    const p = (await q(`select payload from public.event_log where typ = 'push_subscriptions.insert'`))[0].payload;
    expect(p).toEqual({ endpoint: "***", keys: { p256dh: "***", auth: "***" }, user_agent: "UA" });
  });

  it("④ rejouiert : nichts ändert sich", async () => {
    const a = await alleTexte();
    const s = await q(`select * from s0x_sicherung._backup_s2probe_20261027 order by id`);
    await w.eine(DATEI);
    expect(await alleTexte()).toEqual(a);
    expect(await q(`select * from s0x_sicherung._backup_s2probe_20261027 order by id`)).toEqual(s);
  });

  it("⑤ Rechte : anon führt nichts aus ; ein Konto, das ins Journal schreibt, kann maskieren", async () => {
    const r = await q(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon,
                              has_function_privilege('authenticated', p.oid, 'execute') auth
                         from pg_proc p where p.proname in ('s2_geheim_maskieren', 's2_pin_text_maskieren', 's2_event_log_geheim_trg') order by 1`);
    expect(r.map((x) => [x.proname, x.anon])).toEqual([
      ["s2_event_log_geheim_trg", false], ["s2_geheim_maskieren", false], ["s2_pin_text_maskieren", false]]);
    expect(r.filter((x) => x.proname !== "s2_event_log_geheim_trg").every((x) => x.auth)).toBe(true);
    // die Lese-Policy von event_log ist unverändert
    const pol = await q(`select polname, pg_get_expr(polqual, polrelid) e from pg_policy where polrelid = 'public.event_log'::regclass order by 1`);
    expect(pol.map((x) => x.polname)).toContain("event_log_select");
    const u = uuid(2);
    await konto(q, u, { email: "ma@s2pin.test", role: "mitarbeiter", mitarbeiter_id: "ma-x" });
    const n = await als(w.db, u, async () => (await q(`select count(*)::int n from public.event_log`))[0].n);
    expect(n).toBe(0);
  });
});
