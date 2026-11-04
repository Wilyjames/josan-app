// ============================================================
//  LOT S2 (03.11.2026) — die Rechte-Migrationen 20261103180330 … 180395 :
//   ⓪ VORHER / NACHHER : Tischrechte, Policies und EXECUTE-Rechte aller
//      Rollen sind gleich — bis auf GENAU die gewollten Unterschiede ;
//   ① 180330 : zwei nie benutzte Indizes weg, der benutzte bleibt ; zwei
//      Prüfungen gültig ;
//   ② 180340 (M3) : eine Antwort trägt ihren Autor und plan.write ;
//   ③ 180350 (M4) : Rechte, Konten, Geräte schreiben eine Spur — der
//      Herzschlag nicht, die Abo-Schlüssel maskiert ;
//   ④ 180360 (M7) : tankbeleg_doppel_sha / c12_doppelte_konten nur noch
//      Eigentümer + service_role ; net zu ; der Auslöser rechnet weiter ;
//   ⑤ 180370 : jede Funktion von public kennt ihren search_path (ausser
//      den Funktionen der Lose A, B, C) ;
//   ⑥ 180390 : eine Signatur der Push-Uhr gilt einmal ;
//   ⑦ 180395 : idle_in_transaction_session_timeout = 60s — ein VORSCHLAG,
//      der auf die Zustimmung des Inhabers wartet : er liegt seit dem Audit
//      04.11.2026 (AUD-BACK-G6-030) in supabase/vorschlaege/, NICHT in
//      supabase/migrations/ (db push spielte ihn sonst ungefragt ein) ;
//   ⑧ alles rejouiert : nichts ändert sich.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import { weltBisVor, als, uuid, konto } from "./_s2-welt.js";

const AB = "20261103180330";
let w, q, VOR, NACH;

const ROLLEN = ["anon", "authenticated", "service_role"];
async function rechteBild() {
  const tische = await q(`select c.relname t, r.r,
      has_table_privilege(r.r, c.oid, 'SELECT') s, has_table_privilege(r.r, c.oid, 'INSERT') i,
      has_table_privilege(r.r, c.oid, 'UPDATE') u, has_table_privilege(r.r, c.oid, 'DELETE') d
    from pg_class c, unnest($1::text[]) r(r)
   where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','v','m','p') order by 1, 2`, [ROLLEN]);
  const pol = await q(`select c.relname t, p.polname, p.polcmd::text cmd, array_to_string(p.polroles::regrole[], ',') rollen,
      pg_get_expr(p.polqual, p.polrelid) q, pg_get_expr(p.polwithcheck, p.polrelid) c
    from pg_policy p join pg_class c on c.oid = p.polrelid where c.relnamespace = 'public'::regnamespace order by 1, 2`);
  const fn = await q(`select p.oid::regprocedure::text f, r.r, has_function_privilege(r.r, p.oid, 'EXECUTE') x
    from pg_proc p, unnest($1::text[]) r(r) where p.pronamespace = 'public'::regnamespace order by 1, 2`, [ROLLEN]);
  return { tische, pol, fn };
}
const schluessel = (z) => JSON.stringify(z);
function unterschiede(a, b, key) {
  const A = new Map(a.map((z) => [key(z), schluessel(z)]));
  const B = new Map(b.map((z) => [key(z), schluessel(z)]));
  const aus = [];
  for (const [k, v] of A) if (!B.has(k)) aus.push("weg " + k); else if (B.get(k) !== v) aus.push("anders " + k);
  for (const k of B.keys()) if (!A.has(k)) aus.push("neu " + k);
  return aus.sort();
}

const MASTER = uuid(1), MA = uuid(2), LOHN = uuid(3);

beforeAll(async () => {
  w = await weltBisVor(AB);
  q = w.q;
  // die S2-Dateien VOR 180330 (Maskieren, Austritt, Aufbewahrung) gehören zur Welt
  VOR = await rechteBild();
  await w.rest();
  NACH = await rechteBild();
  await konto(q, MASTER, { email: "master@s2r.test", drole: "master" });
  await konto(q, MA, { email: "ma@s2r.test", role: "mitarbeiter", mitarbeiter_id: "s2r-ma" });
  await konto(q, LOHN, { email: "lohn@s2r.test", drole: "lohn" });
}, 300000);
afterAll(async () => { if (w) await w.db.close(); });

describe("S2 · ⓪ die Rechte der legitimen Rollen bleiben", () => {
  it("Tischrechte : neu nur die Tabelle push_dispatch_verbraucht (keiner Rolle offen)", () => {
    const d = unterschiede(VOR.tische, NACH.tische, (z) => `${z.t}/${z.r}`);
    expect(d).toEqual(["neu push_dispatch_verbraucht/anon", "neu push_dispatch_verbraucht/authenticated",
      "neu push_dispatch_verbraucht/service_role"]);
    expect(NACH.tische.filter((z) => z.t === "push_dispatch_verbraucht").every((z) => !z.s && !z.i && !z.u && !z.d)).toBe(true);
  });
  it("Policies : nur steuerfall_antworten_insert ändert sich", () => {
    expect(unterschiede(VOR.pol, NACH.pol, (z) => `${z.t}/${z.polname}`)).toEqual(["anders steuerfall_antworten/steuerfall_antworten_insert"]);
  });
  it("EXECUTE : nur die zwei entzogenen Funktionen (authenticated)", () => {
    const d = unterschiede(VOR.fn, NACH.fn, (z) => `${z.f}/${z.r}`);
    expect(d).toEqual(["anders c12_doppelte_konten()/authenticated", "anders tankbeleg_doppel_sha(text)/authenticated"]);
    for (const f of ["c12_doppelte_konten()", "tankbeleg_doppel_sha(text)"]) {
      expect(NACH.fn.find((z) => z.f === f && z.r === "authenticated").x).toBe(false);
      expect(NACH.fn.find((z) => z.f === f && z.r === "service_role").x).toBe(true);
    }
  });
});

describe("S2 · ① Indizes und Prüfungen", () => {
  it("lebendig / verlauf_domaene weg, verlauf_idem bleibt", async () => {
    const r = (await q(`select indexname from pg_indexes where tablename = 'event_log' order by 1`)).map((x) => x.indexname);
    expect(r).not.toContain("event_log_lebendig_idx");
    expect(r).not.toContain("event_log_verlauf_domaene_idx");
    expect(r).toContain("event_log_verlauf_idem_idx");
    expect(r).toContain("event_log_domaene_idx");
  });
  it("die zwei Prüfungen sind gültig und beissen", async () => {
    const r = await q(`select conname, convalidated from pg_constraint
      where conname in ('schicht_bestaetigung_ablehnung_grund', 'rueckmeldung_verwerfen_grund') order by 1`);
    expect(r).toEqual([{ conname: "rueckmeldung_verwerfen_grund", convalidated: true },
      { conname: "schicht_bestaetigung_ablehnung_grund", convalidated: true }]);
  });
});

describe("S2 · ② M3 steuerfall_antworten", () => {
  const antwort = (sub, wer_id) => als(w.db, sub, () => q(`insert into public.steuerfall_antworten
      (fall_schluessel, art, baustelle_norm, datum, wer, wer_id, text) values ('fall:x:b:2026-11-03', 'x', 'b', '2026-11-03', 'Ich', $1, 'Antwort')`, [wer_id]));
  it("plan.write unter eigenem Namen : ja", async () => {
    await expect(antwort(MASTER, MASTER)).resolves.toBeDefined();
  });
  it("unter fremdem Namen, ohne Namen, als MA, als Lohn : nein", async () => {
    await expect(antwort(MASTER, MA)).rejects.toThrow(/row-level security/);
    await expect(antwort(MASTER, null)).rejects.toThrow(/row-level security/);
    await expect(antwort(MA, MA)).rejects.toThrow(/row-level security/);
    await expect(antwort(LOHN, LOHN)).rejects.toThrow(/row-level security/);
  });
});

describe("S2 · ③ M4 Spur", () => {
  const spur = async (typ) => (await q(`select payload from public.event_log where typ = $1 order by id`, [typ])).map((r) => r.payload);
  it("die zehn Tabellen tragen trg_99_audit", async () => {
    const r = await q(`select c.relname, array_agg(t.tgname order by t.tgname) g from pg_trigger t join pg_class c on c.oid = t.tgrelid
      where t.tgname in ('trg_99_audit', 'trg_99_audit_aenderung') and c.relname = any($1) group by 1 order by 1`,
    [["profiles", "rechte_katalog", "app_state_lesematrix", "app_state_schreibmatrix", "app_state_ma_schreibregel",
      "app_state_c15_schalter", "app_state_ma_schalter", "app_state_matrix_schalter", "ma_konten", "push_subscriptions"]]);
    expect(r.length).toBe(10);
    expect(r.find((x) => x.relname === "profiles").g).toEqual(["trg_99_audit", "trg_99_audit_aenderung"]);
    expect(r.find((x) => x.relname === "rechte_katalog").g).toEqual(["trg_99_audit"]);
  });
  it("eine Rollenänderung schreibt eine Zeile, der Herzschlag nicht", async () => {
    const vor = (await spur("profiles.update")).length;
    await q("update public.profiles set zuletzt_gesehen_am = now() where id = $1", [LOHN]);
    expect((await spur("profiles.update")).length).toBe(vor);
    await q("update public.profiles set drole = 'statistiker' where id = $1", [LOHN]);
    const s = await spur("profiles.update");
    expect(s.length).toBe(vor + 1);
    expect(s.at(-1).alt.drole).toBe("lohn");
    expect(s.at(-1).neu.drole).toBe("statistiker");
  });
  it("ein Gerät : Spur ja, endpoint und Schlüssel nein", async () => {
    await q(`insert into public.push_subscriptions (profile_id, endpoint, keys)
             values ($1, 'https://fcm.googleapis.com/fcm/send/abcdefghijklmnopqrstuvwxyz0123456789', '{"p256dh":"BBBB","auth":"AAAA"}')`, [MA]);
    const s = await spur("push_subscriptions.insert");
    expect(s.length).toBe(1);
    expect(s[0].endpoint).toBe("***");
    expect(s[0].keys).toEqual({ p256dh: "***", auth: "***" });
    await q("update public.push_subscriptions set zuletzt_bestaetigt_am = now() where profile_id = $1", [MA]);
    expect((await spur("push_subscriptions.update")).length).toBe(0);
  });
});

describe("S2 · ④ M7", () => {
  it("net : anon / authenticated ohne USAGE, http_post nicht ausführbar", async () => {
    const r = await q(`select has_schema_privilege('anon', 'net', 'USAGE') a, has_schema_privilege('authenticated', 'net', 'USAGE') b,
      has_function_privilege('authenticated', 'net.http_post(text, jsonb, jsonb, jsonb, integer)', 'EXECUTE') c`);
    expect(r).toEqual([{ a: false, b: false, c: false }]);
  });
  it("der Eigentümer rechnet weiter (Auslöser tankbeleg_doppel_pruefen ist definer)", async () => {
    expect((await q("select prosecdef from pg_proc where proname = 'tankbeleg_doppel_pruefen'"))[0].prosecdef).toBe(true);
    await expect(als(w.db, MASTER, () => q("select public.tankbeleg_doppel_sha('x')"))).rejects.toThrow(/permission denied/);
    await expect(als(w.db, MASTER, () => q("select * from public.c12_doppelte_konten()"))).rejects.toThrow(/permission denied/);
  });
});

describe("S2 · ⑤ search_path", () => {
  it("keine Funktion von public ohne search_path — ausser denen der Lose A, B, C", async () => {
    const r = (await q(`select p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and not p.prosecdef
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%') order by 1`)).map((x) => x.proname);
    expect(r.length).toBeGreaterThan(0);
    for (const n of r) expect(n, n).toMatch(/^(dokument|app_state_eigen_|plan)|_plan_/);
    const sp = await q(`select array_to_string(proconfig, ',') c from pg_proc where proname = 'sd_text'`);
    expect(sp[0].c).toBe("search_path=public, pg_temp");
  });
  it("die Funktionen rechnen wie vorher", async () => {
    expect((await q(`select public.sd_text('{"a":"x"}'::jsonb, 'a') v`))[0].v).toBe("x");
    expect((await q(`select public.app_state_grundschluessel('demo:state:x') v`))[0].v).toBe("state:x");
  });
});

describe("S2 · ⑥ push_dispatch_tor : einmal", () => {
  it("dieselbe gültige Signatur öffnet einmal, nicht zweimal ; eine neue Zeit wieder", async () => {
    const jetzt = Math.floor(Date.now() / 1000);
    const sig = async (t) => (await q(`select encode(extensions.hmac($1::text, (select secret from vault.secrets where name = 'push_dispatch_secret'), 'sha256'), 'hex') s`, [String(t)]))[0].s;
    const tor = async (t, s) => (await q("select public.push_dispatch_tor($1, $2) ok", [String(t), s]))[0].ok;
    const s1 = await sig(jetzt - 5);
    expect(await tor(jetzt - 5, s1)).toBe(true);
    expect(await tor(jetzt - 5, s1)).toBe(false);
    expect(await tor(jetzt - 4, await sig(jetzt - 4))).toBe(true);
    expect(await tor(jetzt - 300, await sig(jetzt - 300))).toBe(false);
    const n = (await q("select count(*)::int n, bool_and(sig_sha !~ $1) b from public.push_dispatch_verbraucht", [s1]))[0];
    expect(n).toEqual({ n: 2, b: true });
  });
});

describe("S2 · ⑦ ⑧", () => {
  it("⑦ der Vorschlag idle_in_transaction liegt in supabase/vorschlaege/, nicht in den Migrationen ; nichts setzt ihn", async () => {
    expect(w.dateien.filter((f) => f.startsWith("20261103180395"))).toEqual([]);
    expect(existsSync(new URL("../../../supabase/vorschlaege/20261103180395_s2_idle_in_transaction_timeout.sql", import.meta.url))).toBe(true);
    const r = await q(`select array_to_string(s.setconfig, ',') c from pg_db_role_setting s join pg_roles r on r.oid = s.setrole where r.rolname = 'authenticated'`);
    expect(r.map((x) => x.c).join(",")).not.toContain("idle_in_transaction_session_timeout");
  });
  it("rejouiert : die Rechte bleiben, kein Auslöser doppelt", async () => {
    for (const f of w.restListe) await w.eine(f);
    const wieder = await rechteBild();
    expect(unterschiede(NACH.tische, wieder.tische, (z) => `${z.t}/${z.r}`)).toEqual([]);
    expect(unterschiede(NACH.pol, wieder.pol, (z) => `${z.t}/${z.polname}`)).toEqual([]);
    expect(unterschiede(NACH.fn, wieder.fn, (z) => `${z.f}/${z.r}`)).toEqual([]);
    const t = await q(`select count(*)::int n from pg_trigger where tgname in ('trg_99_audit', 'trg_99_audit_aenderung') and tgrelid = 'public.profiles'::regclass`);
    expect(t[0].n).toBe(2);
  });
});
