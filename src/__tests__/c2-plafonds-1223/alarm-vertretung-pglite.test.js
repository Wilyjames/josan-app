// ============================================================
//  C2-PLAFONDS lot 2 (23.12.2026) — 20261223158100 (Arbeitsunfall → Geschäftsführung, tout de suite) et 158200 (titulaire absent : ses cloches
//  passent au remplaçant, puis reviennent) dans le monde PGlite. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../m2-s-droits/_welt.js";

const U = "zwilling:unfall_alarm_1223", V = "zwilling:vertretung_lauf_1223";
const lies = (p) => fs.readFileSync(p, "utf8"), M1 = "20261223158100_unfall_alarm_direkt_1223", M2 = "20261223158200_vertretung_hin_und_zurueck_1223";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const id = (wer) => KONTEN[wer].sub;
const weg = (wer, tage = 3) => q("insert into public.tagesbericht_fenster (id, quelle, profil_id, von, bis) values (gen_random_uuid(), 'selbst', $1, (now() at time zone 'Europe/Berlin')::date, (now() at time zone 'Europe/Berlin')::date + $2::int)", [id(wer), tage]);
const alleDa = () => q("update public.tagesbericht_fenster set archiviert_am = now() where archiviert_am is null");
const post = (wer, wie = "%") => q("select titel, text, prioritaet::text p, typ, an, ziel, quelle_id, zurueckgezogen_am is not null weg, daten ->> 'zurueck_grund' grund, push_ergebnis from public.notifications where empfaenger_id = $1 and quelle_id like $2 order by created_at, quelle_id", [id(wer), wie]);
const leer = async () => { await alleDa(); await q("delete from public.notifications"); await q("delete from public.zwilling_vertretung_lauf"); };
const melden = (n, baustelle = "Bahnhof Probe") => als(W, "ma", () => W.query("select public.arbeitsunfall_melden($1, $2, $3, 'Ausgerutscht am Hang', 'linkes Knie', 'Ben Zeuge', true, true, null) r", [`00000000-0000-4000-8000-0000000000${n}`, new Date(Date.now() - 3600e3).toISOString(), baustelle]));
const glocke = (profil, quelle, m = {}) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, created_at) values ($1, $2, $3, $4::public.notification_prioritaet, $5, $6, $7, now() - make_interval(days => $8)) returning id",
  [id(profil), m.an || `dispo:${profil}`, m.typ || "aufgabe_probe", m.prio || "wichtig", m.titel || "Probe", m.text || "Bitte prüfen", quelle, m.tage || 0]).then((r) => r[0].id);
const tick = async (h = 0) => (await q("select public.zwilling_vertretung_ticken(now() + make_interval(hours => $1)) r", [h]))[0].r;

beforeAll(async () => {
  W = await weltAufbauen();
  await q("alter table auth.users add column if not exists last_sign_in_at timestamptz"); await q("update auth.users set last_sign_in_at = now()");
  await schalter({ "ma:arbeitsunfall": "an", "fix:nur_hauptprofil_1213": "an", "zwilling:nur_hauptprofil_1213": "an", "zwilling:katalog_verteilung_1213": "an" });
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('verwaltung', 'qm'), ('chefin', 'teamleiter'), ('lohn', 'verwaltung') on conflict (profil) do update set vertretung = excluded.vertretung");
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

describe("158100 · l'alarme", () => {
  it("clé AUS : la déclaration passe, aucune alarme ; AN : une cloche kritisch à la Geschäftsführung dans la même transaction, sans rien de médical, une seule fois", async () => {
    await leer(); await melden(10); expect(await post("chefin")).toEqual([]);
    await schalter({ [U]: "an" }); await melden(11); await melden(11);
    const p = await post("chefin"); expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ p: "kritisch", titel: "Alarm: Arbeitsunfall gemeldet", ziel: { view: "gfcockpit" }, an: `konto:${id("chefin")}` });
    expect(p[0].text).toMatch(/^Bahnhof Probe · \d{2}\.\d{2}\.\d{4} \d{2}:\d{2}\. Einzelheiten nur im Verbandbuch\.$/);
    expect(JSON.stringify(p[0])).not.toMatch(/Anna|Arndt|Knie|Hang|Zeuge|arbeitsunf[aä]hig/i);
    for (const w of ["teamleiter", "verwaltung", "inaktiv", "ma"]) expect(await post(w)).toEqual([]);
  });
  it("la Geschäftsführung absente : aussi chez sa Vertretung ; archivée : retirée ; une cloche qui casse ne bloque pas la déclaration", async () => {
    await leer(); await weg("chefin"); await melden(12);
    expect(await post("chefin")).toHaveLength(1); expect(await post("teamleiter")).toHaveLength(1);
    await weg("teamleiter"); await melden(13); expect(await post("einsatzleiter")).toHaveLength(1);
    await q("update public.arbeitsunfaelle set archiviert_am = now() where id::text like '%12'"); expect((await post("teamleiter"))[0]).toMatchObject({ weg: true });
    await q("alter function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) rename to nu_weg");
    try { await melden(14); } finally { await q("alter function public.nu_weg(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) rename to notification_upsert"); }
    expect((await q("select count(*)::int n from public.arbeitsunfaelle where id::text like '%14'"))[0].n).toBe(1);
  });
});

describe("158200 · hin und zurück", () => {
  it("clé AUS : rien ; personne d'absent : rien", async () => {
    await leer(); await weg("verwaltung"); await glocke("verwaltung", "a1"); expect(await tick()).toMatchObject({ aus: true, zurueck: 0 }); expect(await post("qm")).toEqual([]);
    await schalter({ [V]: "an" }); await alleDa(); expect(await tick()).toEqual({ hin: 0, zurueck: 0, kopien: 0 });
  });
  it("absent : les lignes passent, une annonce avec le jour du retour ; paie, santé, info et vieilles cloches restent ; un second passage ne double rien", async () => {
    await leer(); await glocke("verwaltung", "a1"); await glocke("verwaltung", "a2", { prio: "kritisch", titel: "Frist heute" });
    await glocke("verwaltung", "l1", { typ: "lohn_probe" }); await glocke("verwaltung", "k1", { text: "Krankmeldung prüfen" }); await glocke("verwaltung", "i1", { prio: "info" }); await glocke("verwaltung", "alt", { tage: 20 }); await glocke("verwaltung", "p1", { an: `konto:${id("verwaltung")}` });
    await weg("verwaltung", 3); expect(await tick()).toEqual({ hin: 1, zurueck: 0, kopien: 2 }); expect(await tick()).toEqual({ hin: 0, zurueck: 0, kopien: 0 });
    const k = await post("qm", "vertretung:%"); expect(k.map((x) => x.titel).sort()).toEqual(["Frist heute", "Probe"]);
    for (const x of k) expect(x).toMatchObject({ text: "In Vertretung für Verwaltung · Bitte prüfen", push_ergebnis: "vor_start", an: `konto:${id("qm")}` });
    const [h] = await post("qm", "vertretung-hin:%"); expect(h).toMatchObject({ titel: "Du vertrittst jetzt: Verwaltung", ziel: { view: "mein_zwilling" } });
    expect(h.text).toMatch(/^2 offene Hinweise liegen jetzt auch bei dir\. Zurück am \d{2}\.\d{2}\.\d{4}, dann gehen sie wieder zurück\. 2 geschützte bleiben beim Profil\.$/);
    await glocke("verwaltung", "n1", { titel: "Neu" }); await q("update public.notifications set created_at = now() + interval '1 minute' where quelle_id = 'n1'");
    expect(await tick(1)).toMatchObject({ kopien: 1 }); expect((await post("qm", "vertretung:%")).find((x) => x.titel === "Neu").push_ergebnis).toBe(null);   // ce qui arrive ensuite sonne
  });
  it("réglé chez le titulaire : la copie part ; le remplaçant s'absente : le suivant reçoit", async () => {
    await q("update public.notifications set gelesen_am = now() where quelle_id = 'a1'"); await tick(1);
    expect((await post("qm", "vertretung:%")).find((x) => x.titel === "Probe")).toMatchObject({ weg: true, grund: "erledigt" });
    await weg("qm"); await tick(1);
    expect((await post("qm", "vertretung%")).every((x) => x.weg)).toBe(true);
    expect((await post("einsatzleiter", "vertretung:%")).map((x) => x.titel).sort()).toEqual(["Frist heute", "Neu"]); expect(await post("einsatzleiter", "vertretung-hin:%")).toHaveLength(1);
  });
  it("de retour : les copies non lues partent, le titulaire a encore tout et le lit ; un deuxième passage ne redit rien", async () => {
    await q("update public.notifications set gelesen_am = now() where empfaenger_id = $1 and titel = 'Neu'", [id("einsatzleiter")]);
    await alleDa(); expect(await tick(2)).toMatchObject({ zurueck: 1 }); expect(await tick(2)).toMatchObject({ zurueck: 0 });
    expect((await post("einsatzleiter", "vertretung%")).filter((x) => !x.weg).map((x) => x.titel)).toEqual(["Neu"]);
    const [r] = await post("verwaltung", "vertretung-her:%"); expect(r.titel).toBe("Du bist wieder da: deine Aufgaben liegen wieder bei dir");
    expect(r.text).toMatch(/^4 Hinweise sind noch offen\. Deine Vertretung hat seit \d{2}\.\d{2}\.\d{4} 1 gesehen\.$/);   // a2, n1 et les deux protégées
    expect((await post("verwaltung", "a2"))[0].weg).toBe(false);
  });
  it("clé éteinte en route : les copies partent ; Lohn : jamais ; la table et les fonctions sont fermées aux comptes", async () => {
    await leer(); await glocke("lohn", "x1"); await weg("lohn"); expect(await tick()).toEqual({ hin: 0, zurueck: 0, kopien: 0 });
    await glocke("fuhrpark", "f1"); await weg("fuhrpark"); expect(await tick()).toMatchObject({ hin: 1 }); expect(await post("lohn", "vertretung%")).toEqual([]);
    await schalter({ [V]: "aus" }); expect(await tick()).toMatchObject({ aus: true, zurueck: 1 }); expect((await post("einsatzleiter", "vertretung%")).every((x) => x.weg)).toBe(true); expect(await post("fuhrpark", "vertretung%")).toEqual([]);
    expect(await code(als(W, "chefin", () => W.query("select public.zwilling_vertretung_ticken(now())")))).toBe("42501"); expect(await code(als(W, "chefin", () => W.query("select * from public.zwilling_vertretung_lauf")))).toBe("42501");
  });
  it("inverses, puis re-aller ; aucune cloche effacée ; la déclaration passe sans le trigger", async () => {
    await leer(); await schalter({ [V]: "an" }); await glocke("fuhrpark", "f2"); await weg("fuhrpark"); await tick(); const n = async () => (await q("select count(*)::int n from public.notifications"))[0].n, vor = await n();
    for (let i = 0; i < 2; i++) for (const m of [M2, M1]) await W.exec(lies(`supabase/rollback/${m}_inverse.sql`));
    expect(await n()).toBe(vor); expect((await post("einsatzleiter", "vertretung%")).every((x) => x.weg)).toBe(true); await melden(15);
    for (let i = 0; i < 2; i++) for (const m of [M1, M2]) await W.exec(lies(`supabase/migrations/${m}.sql`));
    expect(await tick()).toMatchObject({ hin: 1 }); await melden(16); expect(await post("chefin", "unfall-alarm:%")).toHaveLength(1);
  });
});
