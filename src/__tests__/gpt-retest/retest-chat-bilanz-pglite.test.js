// ============================================================
//  30.10.2026 · K3-FIX-GPT-RETEST — Audit GPT P10/P11 : der Staging-Retest
//  scripts/gpt-retest/retest-chat-bilanz.mjs TROCKEN gegen PGlite (alle
//  Migrationen, 16 echte Konten), damit der Deploy ein geprüftes Kommando fährt.
//   ① Schalter AN (server) : 16/16 grün, KV-Gruppen == Client, tables == zwei
//     Abfragen ; nichts geschrieben ; die Ausgabe trägt keinen Text ;
//   ② Rückweg AUS : grün mit `--erwartet aus`, ROT mit `--erwartet server` ;
//   ③ Mutationsprobe : chat_faden_bilanz als SECURITY DEFINER (mehr Recht) →
//     ROT genau für die Rollen, die nicht alles lesen ; Rücknahme → grün.
//  ERFUNDENE DATEN.
//
//  31.10.2026 · FEHLER 84 (K4-FEHLER84-BAU, #43) — WO DER SCHUTZ VON ③ LIEGT.
//  Bis 20261031127000_c1b_ma_chat_konv_wie_27_10 war die Rolle mit weniger
//  Leserecht die MA-SITZUNG : app_state_ma_verborgen hielt chat:konv:<id>
//  zurück, solange der MA nicht am Faden beteiligt war (180600 E3, 180700).
//  C1.b (Inhaber « retire », QCM 30.10. ; Koordinator #43 6527959803) nimmt
//  diesen Zweig heraus — ENTSCHIEDEN, und darum wird hier NICHTS daran
//  gedreht. Gemessen (PGlite, alle Migrationen, vorher/nachher) : MA-Sitzung,
//  MA ohne Konv-Zugehörigkeit und Konto ohne profiles-Zeile lesen chat:konv:*
//  jetzt GANZ (0 → 4 von 4) ; die 15 Dispo-Profile unverändert 4 ; `anon`
//  weiter verweigert (Tischrecht).
//  ⇒ Die Probe von ③ mutierte danach eine Stelle, an der kein Unterschied mehr
//  war, und ihre eigene Zusage fiel (`expected 0 to be greater than 0`).
//  DER SCHUTZ, DEN ③ ZU MESSEN HAT, IST NICHT WEG — er hängt seit C1.b an der
//  Stelle, die die Migration selbst nennt : app_state_lesbar →
//  app_state_lese_urteil → app_state_lesematrix. chat_faden_bilanz ist
//  SECURITY INVOKER und liegt damit unter der RLS von app_state ; genau das
//  ist die Zusage. Das Dekor sperrt darum EINEN Faden über die Lesematrix mit
//  einer BENANNTEN Erlaubnis (keine Rolle, kein Rollenname) : ein Teil der
//  Rollen liest 4 Fäden, ein Teil 3 — und die Mutation muss genau die
//  zweiten rot machen. Nimmt man den Schutz weg (Funktion dauerhaft DEFINER,
//  oder app_state_lese_urteil ohne die Lesematrix), wird ③ wieder ROT.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { retest, ROLLEN } from "../../../scripts/gpt-retest/retest-chat-bilanz.mjs";

const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000000a7${String(i + 1).padStart(3, "0")}`]));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setze = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(wert)]);
const weltFuer = async (rolle) => ({
  ich: SUB[rolle],
  kvChat: () => als(rolle, () => q("select key, value, version from public.app_state where key like 'chat:konv:%' order by key")),
  bilanz: (g, mich, dedup) => als(rolle, () => q("select * from public.chat_faden_bilanz($1::jsonb, $2, $3)", [JSON.stringify(g), mich, dedup])),
  konvTabellen: async () => (await als(rolle, () => q("select id from public.konversationen order by id limit 200"))).map((z) => z.id),
  ungelesenTabellen: (ids) => als(rolle, () => q("select * from public.chat_ungelesen_tabellen($1::uuid[])", [ids])),
  ungelesenEinzeln: (id) => als(rolle, async () => {
    const t = (await q("select letzte_lesung_am from public.konversation_teilnehmer where konversation_id = $1 and profil_id = $2", [id, SUB[rolle]]))[0];
    const seit = t && t.letzte_lesung_am;
    return Number((await q(`select count(*)::int n from public.nachrichten where konversation_id = $1 and autor_id <> $2 ${seit ? "and created_at > $3" : ""}`,
      seit ? [id, SUB[rolle], seit] : [id, SUB[rolle]]))[0].n);
  }),
});
const schalterLesen = async () => ((await q("select value from public.app_config where key = 'read_from'"))[0]?.value || {})["chat:bilanz"] || null;
const abdruck = async () => ({
  kv: await q("select key, md5(coalesce(value, '')) h, version from public.app_state order by key"),
  n: await q("select md5(coalesce(string_agg(n::text, '|' order by n.id), '')) h from public.nachrichten n"),
  t: await q("select md5(coalesce(string_agg(t::text, '|' order by t.id), '')) h from public.konversation_teilnehmer t"),
});
const msg = (id, ts, extra = {}) => ({ id, ts, text: "geheimtext-" + id, vonName: "M1 Muster", vonId: "ma1", gelesenVon: [], ...extra });
// FEHLER 84 : der Faden, dessen LESEN eine benannte Erlaubnis verlangt — der
// Träger des Schutzes, den ③ mutiert (app_state_lesematrix, scharf). Keine
// Rolle steht hier, nur die Erlaubnis ; wer sie nicht hat, liest 3 statt 4.
const GESPERRT = "chat:konv:b_verwaltung_m2_frag";
const GESPERRT_RECHT = "verwaltung.daten_lesen";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec("grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;");   // wie Supabase (ext38-Bank)
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'gpt-rt')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@gptrt.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'gpt-rt', 'Rolle Probe')", [SUB[r], r + "@gptrt.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@gptrt.test", r]);
  }
  const faeden = {
    "a_lohn_m1": { messages: [msg("1", "2026-10-28T08:00Z"), msg("2", "2026-10-28T09:00Z", { vonRolle: "lohn", vonId: SUB.lohn, gelesenVon: [SUB.chefin] }), msg("2", "2026-10-28T09:00Z"), null] },
    "b_verwaltung_m2": { messages: [msg("x", "2026-10-27T08:00Z", { gelesenVon: [SUB.verwaltung] })] },
    "b_verwaltung_m2_frag": { messages: [msg("x", "2026-10-27T08:00Z"), msg("y", "2026-10-27T09:00Z")] },
    "s_baustelle_k1": { messages: [msg("s1", "2026-10-26T08:00Z", { vonId: SUB.teamleiter })] },
  };
  for (const [id, s] of Object.entries(faeden))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 2) on conflict (key) do update set value = excluded.value", ["chat:konv:" + id, JSON.stringify(s)]);
  await q(`insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz)
           values ($1, $2, true, 'GPT-RETEST (FEHLER 84, 31.10.2026) : erfundener Faden ; so hat die Mutationsprobe ③ wieder Rollen mit weniger Leserecht, nachdem C1.b den MA-Zweig von app_state_ma_verborgen herausgenommen hat.')
           on conflict (grundschluessel) do update set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz`,
    [GESPERRT, GESPERRT_RECHT]);
  // tables : zwei Fäden, Teilnehmer quer über die Rollen
  const k = ["00000000-0000-4000-8000-00000000c001", "00000000-0000-4000-8000-00000000c002"];
  for (const id of k) await q("insert into public.konversationen (id, typ, titel) values ($1, 'sakra_kanal', 'probe')", [id]);
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into public.konversation_teilnehmer (konversation_id, profil_id, letzte_lesung_am) values ($1, $2, $3)", [k[i % 2], SUB[r], i % 3 ? "2026-10-27T00:00Z" : null]);
  }
  const autoren = [SUB.chefin, SUB.lohn, SUB.mitarbeiter, null];
  for (let n = 0; n < 12; n++)
    await q("insert into public.nachrichten (konversation_id, autor_id, text, created_at) values ($1, $2, 'geheimtext', $3)", [k[n % 2], autoren[n % 4], `2026-10-2${6 + (n % 3)}T1${n % 10}:00Z`]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("GPT-RETEST · retest-chat-bilanz.mjs trocken (PGlite, 16 Rollen)", () => {
  it("① AN : 16/16 grün, nichts geschrieben, kein Text in der Ausgabe", async () => {
    await setze({ "chat:bilanz": "server" });
    const vorher = await abdruck();
    const logs = [];
    const aus = await retest({ weltFuer, schalterLesen, erwartet: "server", log: (t) => logs.push(t) });
    expect(aus.rollen.flatMap((r) => r.befunde)).toEqual([]);
    expect(aus.zusammenfassung).toMatchObject({ rollen: 16, gruen: 16, schluessel: 4 });
    expect(aus.gruen).toBe(true);
    // mindestens eine Rolle liest KV-Fäden und eine Rolle tables-Fäden : der Retest prüft wirklich etwas
    expect(aus.rollen.some((r) => r.kv.gruppen > 0)).toBe(true);
    expect(aus.rollen.reduce((n, r) => n + r.tables.faeden, 0)).toBeGreaterThan(0);
    expect(await abdruck()).toEqual(vorher);
    const text = logs.join("\n");
    for (const v of ["geheimtext", "M1 Muster", "@gptrt.test"]) expect(text).not.toContain(v);
  });

  it("② Rückweg AUS : grün mit --erwartet aus, ROT mit --erwartet server", async () => {
    await setze({});
    expect((await retest({ weltFuer, schalterLesen, erwartet: "aus" })).gruen).toBe(true);
    const rot = await retest({ weltFuer, schalterLesen, erwartet: "server" });
    expect(rot.gruen).toBe(false);
    expect(rot.befunde[0]).toMatch(/Schalter ist aus/);
  });

  it("③ Mutationsprobe : SECURITY DEFINER → ROT für Rollen mit weniger Leserecht ; Rücknahme → grün", async () => {
    await setze({ "chat:bilanz": "server" });
    const vorher = await retest({ weltFuer, schalterLesen, erwartet: "server" });
    const alle = vorher.zusammenfassung.schluessel;        // die Fäden, die IRGENDEINE Rolle liest
    const sichtbar = vorher.rollen.map((r) => [r.rolle, r.kv.sichtbar]);
    // Die Probe misst nur etwas, wenn es BEIDE Seiten gibt : Rollen, die alles
    // lesen, und Rollen, die weniger lesen. Beides ist eine eigene Zusage,
    // damit die Probe nicht still leerläuft wie bei FEHLER 84.
    expect(sichtbar.filter(([, n]) => n === alle).length).toBeGreaterThan(0);
    const erwartetRot = sichtbar.filter(([, n]) => n < alle).map(([r]) => r).sort();
    expect(erwartetRot.length).toBeGreaterThan(0);
    // und der Unterschied kommt aus dem gesperrten Faden, nicht aus etwas anderem
    for (const [rolle, n] of sichtbar) {
      const liest = (await als(rolle, () => q("select key from public.app_state where key = $1", [GESPERRT]))).length;
      expect([rolle, n === alle]).toEqual([rolle, liest === 1]);
    }
    await db.exec("alter function public.chat_faden_bilanz(jsonb, text, boolean) security definer");
    try {
      const rot = await retest({ weltFuer, schalterLesen, erwartet: "server" });
      expect(erwartetRot.length).toBeGreaterThan(0);
      expect(rot.rollen.filter((r) => !r.gruen).map((r) => r.rolle).sort()).toEqual(erwartetRot);
    } finally { await db.exec("alter function public.chat_faden_bilanz(jsonb, text, boolean) security invoker"); }
    expect((await retest({ weltFuer, schalterLesen, erwartet: "server" })).gruen).toBe(true);
  });
});
