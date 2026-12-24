// C2-STUFE4 (23.12.2026) — 20261223147400 (PGlite, arbre entier). « Réglé » côté serveur = signalErledigt.js, cas par cas ; ce qui est réglé
// se ferme seul avec sa raison ; la Sammelmeldung sous clé ; l'inverse. DONNÉES INVENTÉES, aucune base vraie.
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { erledigt, einsatzTag, SCHICHT_VORBEI, OHNE_SCHLUSS } from "../signalErledigt.js";

const M = "supabase/migrations/20261223147400_signale_erledigt_1223.sql", R = "supabase/rollback/20261223147400_signale_erledigt_1223_inverse.sql", A3 = "supabase/migrations/20261223147300_sammelmeldung_namen_1223.sql";
let W; const q = async (s, p) => (await W.query(s, p)).rows, sub = KONTEN.einsatzleiter.sub, J = JSON.stringify, L = "2026-12-22T08:00:00Z", JETZT = "2026-12-23T13:27:00Z";
const karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(o)]);
const kv = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : J(v)]);
const glocke = (id, typ, o = {}) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, ziel, daten, created_at, gelesen_am) values ($1, $2, $3, $4, 'Banc', 'Banc', $5, $6::jsonb, $7::jsonb, $8, $9)",
  [sub, o.an || "dispo:einsatzleiter", typ, o.prio || "wichtig", id, J(o.ziel || {}), J(o.daten || {}), o.am || "2026-12-20T08:00:00Z", o.gelesen || null]);
const weil = async () => Object.fromEntries((await q("select quelle_id q, daten ->> 'zurueck_weil' w from public.notifications where quelle_id like 'b:%' or quelle_id like 'antrag:b%' or quelle_id like 'aufgabe%:b%'")).map((x) => [x.q, x.w]));
const lauf = async (t = JETZT) => (await q("select public.signale_faelle_zu_1223($1::timestamptz) n", [t]))[0].n;
const KEY = "zwilling:meldungen_ablegen_1223", woche = (tag) => ({ weekTag: "21.12-27.12.26", block: 0, tag });
beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });
beforeEach(async () => { await q("delete from public.notifications"); });

describe("20261223147400", () => {
  it("les deux listes et la règle du serveur = signalErledigt.js", async () => {
    expect((await q("select public.signal_schicht_vorbei_typen() a, public.signal_ohne_schluss_typen() b"))[0]).toEqual({ a: [...SCHICHT_VORBEI], b: [...OHNE_SCHLUSS] });
    const ziele = [null, {}, woche(0), woche(1), woche(2), woche(6), { weekTag: "28.12-03.01.27", tag: 5 }, { tag: "21.12-27.12.26", d: 0 }, { datum: "2026-12-22" }, { weekTag: "quatsch-x" }, { weekTag: "21.12-27.12.26" }];
    for (const z of ziele) expect((await q("select public.signal_einsatz_tag($1::jsonb)::text t", [z && J(z)]))[0].t, J(z)).toBe(einsatzTag(z));
    let n = 0;
    for (const typ of ["antrag_neu", "kraftstoff_freigabe", "schicht_zuweisung", "schicht_problem", "ma_notfall", "ganz_neu"]) for (const prio of ["kritisch", "wichtig", "info", null]) for (const g of [null, L]) for (const b of [null, L]) for (const z of [null, woche(1), woche(2)]) {
      const js = !erledigt({ typ, prioritaet: prio, gelesen_am: g, bestaetigt_am: b, ziel: z }, { tag: "2026-12-23" });
      expect((await q("select public.signal_offen_1223($1, $2, $3::jsonb, $4::timestamptz, $5::timestamptz, null, '2026-12-23') o", [typ, prio, z && J(z), g, b]))[0].o, J([typ, prio, g, b, z])).toBe(js); n += 1;
    }
    expect(n).toBe(288);
  });
  it("clé AUS : rien ; AN : la Schicht passée, l'Antrag tranché, la tâche finie se ferment avec la raison ; le reste demeure", async () => {
    await kv("state:antraege", [{ id: "b1", typ: "urlaub", status: "genehmigt" }, { id: "b2", typ: "urlaub", status: "beantragt" }, { id: "b3", typ: "krank", status: "genehmigt", bis: "2026-12-24" }, { id: "b4", typ: "krank", status: "zurueckgezogen" }, { id: "b8", typ: "krank", status: "genehmigt", bis: "2026-12-22" }]);
    await kv("state:sonstige_antraege", { antraege: [{ id: "b5", typ: "tausch", status: "abgelehnt" }, { id: "b6", typ: "vorschuss", status: "rueckfrage" }] });
    await kv("state:koordination", { todos: [{ id: "b1", status: "erledigt" }, { id: "b2", status: "offen" }] });
    await glocke("b:vor", "schicht_zuweisung", { ziel: woche(1) }); await glocke("b:heute", "schicht_zuweisung", { ziel: woche(2) }); await glocke("b:ohne", "schicht_zuweisung"); await glocke("b:not", "ma_notfall", { ziel: woche(0), prio: "kritisch" });
    for (const i of [1, 2, 3, 5, 6, 7, 8]) await glocke(`antrag:b${i}`, "antrag_neu");
    await glocke("antrag:b4", "antrag_neu", { am: "2026-12-23T12:00:00Z" });
    await glocke("aufgabe:b1:erinnerung", "aufgabe_erinnerung"); await glocke("aufgabe:b2:erinnerung", "aufgabe_erinnerung"); await glocke("aufgabe-zugewiesen:b1:qm", "aufgabe_zugewiesen");
    await karte({}); expect(await lauf()).toBe(0);
    await karte({ [KEY]: "an" }); expect(await lauf()).toBe(6);
    const w = await weil(), zu = Object.fromEntries(Object.entries(w).filter(([, x]) => x));
    expect(zu).toEqual({ "b:vor": "die Schicht vorbei ist", "antrag:b1": "der Antrag entschieden ist", "antrag:b8": "der Antrag entschieden ist", "antrag:b5": "der Antrag entschieden ist", "aufgabe:b1:erinnerung": "die Aufgabe fertig ist", "aufgabe-zugewiesen:b1:qm": "die Aufgabe fertig ist" });
    expect(await lauf()).toBe(0); expect(await lauf("2026-12-24T13:27:00Z")).toBe(2);   // le lendemain : la Schicht du 23, et « wieder verfügbar » d'hier
    expect((await weil())["antrag:b4"]).toBe("der Antrag zurückgenommen ist"); expect((await weil())["antrag:b3"]).toBe(null);
  });
  it("une Nachtschicht n'est pas fermée à minuit ; un livre illisible ne ferme rien", async () => {
    await karte({ [KEY]: "an" }); await kv("state:antraege", "{kaputt"); await kv("state:sonstige_antraege", "[]");   // d'abord les livres : depuis 20261224007100, les écrire range aussitôt, à l'heure VRAIE, ce qui est passé
    await glocke("b:n", "schicht_zuweisung", { ziel: woche(1) }); await glocke("antrag:b1", "antrag_neu");
    expect(await lauf("2026-12-22T23:30:00Z")).toBe(0); expect(await lauf("2026-12-23T12:30:00Z")).toBe(1); expect((await weil())["antrag:b1"]).toBe(null);
  });
  const text = async () => { await q("delete from public.notifications where typ = 'signal_sammlung'"); await q("select public.signale_v2_digest_zustellen()"); return (await q("select titel, text from public.notifications where typ = 'signal_sammlung' and empfaenger_id = $1", [sub]))[0]; };
  it("Sammelmeldung, clé signale:ein_name_1223 : à faire d'abord, l'Auskunft à part, rien de réglé ; AUS comme 147300", async () => {
    await karte({}); const d = (typ, o = {}) => ({ am: new Date().toISOString(), daten: { signal_kanal: "digest", signal_typ: typ }, ...o });
    await glocke("d1", "zuweisung_status", d("zuweisung_status")); await glocke("d2", "zuweisung_status", d("zuweisung_status")); await glocke("d3", "notenvorschlag_offen", d("notenvorschlag_offen")); await glocke("d4", "bestaetigung_offen", d("bestaetigung_offen", { ziel: { weekTag: "07.12-13.12.20", tag: 1 } }));
    const S = "concept:signale_v2_1216"; await karte({ [S]: "an" });
    expect(await text()).toEqual({ titel: "Deine Sammelmeldung: 4 offen", text: expect.stringMatching(/^2 × Antworten auf den Wochenplan, 1 × /) });
    await karte({ [S]: "an", "signale:ein_name_1223": "an" });
    const t = await text(); expect(t.titel).toBe("Deine Sammelmeldung: 1 zu tun, 2 zur Kenntnis"); expect(t.text).toMatch(/^Zu tun: 1 × [^.]+\. Nur zur Kenntnis: 2 × Antworten auf den Wochenplan$/);
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'd3'"); expect((await text()).titel).toBe("Deine Sammelmeldung: 2 zur Kenntnis");
  });
  it("147500 : un TÜV expiré s'appelle « TÜV abgelaufen » dans la Sammelmeldung, pas « wird fällig »", async () => {
    await karte({});
    await glocke("fz-tuev:f1:2026-01-01:abgelaufen", "fz_tuev", { am: new Date().toISOString(), daten: { signal_kanal: "digest", signal_typ: "fahrzeug_tuev" } });
    await karte({ "concept:signale_v2_1216": "an", "signale:ein_name_1223": "an" });
    const t = await text(); expect(t.text).toContain("1 × TÜV abgelaufen"); expect(t.text).not.toContain("wird fällig");
  });
  it("personne n'appelle ces fonctions depuis l'app ; l'inverse, puis la reprise", async () => {
    for (const f of ["signale_faelle_zu_1223(timestamptz)", "signal_einsatz_tag(jsonb)", "signal_schicht_vorbei_typen()"]) for (const r of ["anon", "authenticated"]) expect((await q(`select has_function_privilege('${r}', 'public.${f}', 'execute') x`))[0].x, f).toBe(false);
    const def = async () => (await q("select prosrc s from pg_proc where proname = 'signale_v2_digest_zustellen'"))[0].s.replace('{"view":"todos"}', '{"view":"notifications"}');   // 150100 change ce lien après coup ; à rejouer après toute reprise de 147500
    const lade = (p) => W.exec(__anwenden(() => fs.readFileSync(p, "utf8")));
    await W.exec("create or replace function cron.unschedule(job_name text) returns boolean language sql as $f$ with d as (delete from cron.job where jobname = job_name returning 1) select exists (select 1 from d) $f$");
    const V = "20261223147500_signal_abgelaufen_1223", mit = await def(); await lade("supabase/rollback/20261223147600_signale_faelle_zu_2_1223_inverse.sql"); await lade(`supabase/rollback/${V}_inverse.sql`); const neu = await def(); expect(neu).not.toBe(mit);   // 147500, posée après, part d'abord
    await lade(R); const alt = await def(); await lade(A3); expect(await def()).toBe(alt); expect((await q("select 1 from pg_proc where proname like 'signal_offen_1223' or proname = 'signale_faelle_zu_1223'")).length).toBe(0); expect((await q("select 1 from cron.job where jobname = 'signale-faelle-zu'")).length).toBe(0);
    await lade(M); expect(await def()).toBe(neu); await lade(M); expect((await q("select 1 from cron.job where jobname = 'signale-faelle-zu'")).length).toBe(1);
    await lade(`supabase/migrations/${V}.sql`); expect(await def()).toBe(mit); expect((await q("select has_function_privilege('authenticated', 'public.signal_vorbei_name_1223(text,text,text,text,date)', 'execute') x"))[0].x).toBe(false);
  });
});
