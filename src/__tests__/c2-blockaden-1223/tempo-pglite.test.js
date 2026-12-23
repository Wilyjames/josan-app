// C2-BLOCKADEN (23.12.2026) — la vitesse du passage de l'heure et de la lecture, aux tailles données par COORD2 (1 941 ordres, 5 000 cloches, 3 500 faits), données inventées.
// But : moins de 500 ms par passage. PGlite n'est pas la production : ce banc trouve ce qui croît trop vite, il ne prédit pas le temps du serveur.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../m2-s-droits/_welt.js";
const KEYS = ["zwilling:selbst_aufraeumen_1223", "zwilling:vorschlag_ja_1223", "zwilling:ersatz_person_1223", "zwilling:warum_stau_1223", "zwilling:meldungen_ablegen_1223", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217",
  "zwilling:regler_1213", "zwilling:ein_zustand_1213", "zwilling:katalog_verteilung_1213", "fix:nur_hauptprofil_1213"];
const ZIEL_MS = 500;
let W;
const messen = async (name, f) => { const zeiten = []; for (let i = 0; i < 3; i++) { const t = performance.now(); await f(); zeiten.push(Math.round(performance.now() - t)); } console.log(`TEMPO ${name}: ${zeiten.join(" / ")} ms`); return Math.max(...zeiten); };
beforeAll(async () => {
  W = await weltAufbauen();
  await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, "an"])))]);
  const da = (await W.query("select to_regprocedure('public.zwilling_stau_ticken(timestamptz)') is not null r")).rows[0].r; expect(da).toBe(true);
  await W.exec(`alter table auth.users add column if not exists last_sign_in_at timestamptz; update auth.users set last_sign_in_at = now();
    set session_replication_role = replica;
    insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, erstellt_am)
      select g || ':m' || i || ':' || (i % 7), g, 'D9.probe', 2, case when i % 6 = 0 then 'vorschlag' when i % 6 = 1 then 'fehler' else 'ausgefuehrt' end, now() - make_interval(days => i % 13)
        from generate_series(1, 1941) i cross join lateral (select (array['st.wochenkontingent', 'st.feldAendern', 'vw.nachweisAblauf.dokumentAnfordern'])[i % 3 + 1] g) x;
    insert into public.zwilling_auftrag_sicht (auftrag_id, erste_am, zuletzt_am) select id, now() - interval '20 days', now() - interval '2 hours' from public.zwilling_auftraege where status = 'vorschlag';
    insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, inhaber, daten, erste_am, letzte_am, offen)
      select 'kompass:tempo:' || i, 'kompass', 'probe', 'probe', 'Probe', array[(array['qm', 'verwaltung', 'kraftstoff'])[i % 3 + 1]], '{}', now() - interval '9 days', now() - make_interval(hours => i % 40), i % 5 < 2 from generate_series(1, 3500) i;`);
  await W.query(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id, created_at)
    select ($1::uuid[])[i % 4 + 1], 'dispo:qm', case when i % 2 = 0 then 'zuweisung_status' else 'probe_blockade' end, (array['info', 'wichtig', 'kritisch'])[i % 3 + 1]::public.notification_prioritaet, 'Probe', 'tempo:' || i, now() - make_interval(days => i % 40)
      from generate_series(1, 5000) i`, [["chefin", "verwaltung", "qm", "inaktiv"].map((k) => KONTEN[k].sub)]);
  await W.exec("set session_replication_role = origin; analyze;");
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });
describe("vitesse", () => {
  it("chaque partie, puis le passage entier et la lecture de l'écran", async () => {
    const z = {};   // chaque mesure part du même état : la transaction est annulée
    const inTx = (sql) => async () => { await W.exec("begin"); try { await W.query(sql); } finally { await W.exec("rollback"); } };
    for (const f of ["zwilling_auftrag_doppelt()", "zwilling_auftrag_aufraeumen(now())", "zwilling_auftrag_frist(now())", "zwilling_meldungen_ablegen(now())", "zwilling_stau_glocken_inaktiv()", "zwilling_stau_rechnen(now())", "zwilling_stau_aufraeumen(now())", "zwilling_stau_ticken(now())"]) z[f] = await messen(f, inTx(`select * from public.${f}`));
    z.lesen = await messen("zwilling_stau_lesen()", () => als(W, "chefin", () => W.query("select public.zwilling_stau_lesen()")));
    z.fakten = await messen("zwilling_fakten_lesen()", () => als(W, "chefin", () => W.query("select public.zwilling_fakten_lesen()")));
    await W.exec("update public.app_config set value = value || '{\"zwilling:ersatz_person_1223\":\"aus\"}' where key = 'read_from'");
    z.faktenOhne = await messen("zwilling_fakten_lesen(), Ersatz aus", () => als(W, "chefin", () => W.query("select public.zwilling_fakten_lesen()")));
    for (const k of ["zwilling_stau_ticken(now())", "zwilling_stau_rechnen(now())", "lesen"]) expect(z[k], k).toBeLessThan(ZIEL_MS);
  });
});
