// ============================================================
//  M10-A14 (04.12) lot t6b — GLEICHLAUF : le jumeau (signalKanal.js, la règle rejouée dans le navigateur) = le moteur réel
//  (20261204200800, clé netz:signal_kanal_1204 AN). PGlite, toutes les migrations, le volume des bancs netz-perf. INVENTÉ.
//   ① netz_signal_kanal_ruhe_ende = ruheEnde : 90 fenêtres × une demi-heure sur 4 jours autour de CHAQUE changement d'heure
//      (29.03 et 25.10.2026) et 2 jours d'hiver — à la milliseconde
//   ② netz_signal_kanal_von = kanalVon : chaque combinaison de « * » et d'un type (canal, heures calmes), battement frais ou non
//   ③ un passage du moteur au volume, clé AN (« * » : heures calmes autour de maintenant ; un type en digest, un en still, un
//      sans heures calmes) : pour CHAQUE geste qui sonne tenté par le moteur, le jumeau prédit le sort exact — Glocke tout de
//      suite, attente jusqu'à la fin de la fenêtre (faellig_ab à la milliseconde), Sammelmeldung, still
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";
import { ruheEnde, ruheBis, kanalVon, kanalGeste } from "../../../modules/tagesbericht/signalKanal.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:signal_kanal_1204";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const setze = (zeilen) => q(`insert into public.netz_signal_kanaele (signal, kanal, ruhe, ruhe_von, ruhe_bis, digest_stunde, wochenende, version)
  select x.signal, x.kanal, x.ruhe, x.ruhe_von, x.ruhe_bis, case when x.signal = '*' then coalesce(x.digest_stunde, 7) end,
         case when x.signal = '*' then coalesce(x.wochenende, false) end, 1
    from jsonb_to_recordset($1::jsonb) x(signal text, kanal text, ruhe text, ruhe_von int, ruhe_bis int, digest_stunde int, wochenende boolean)
  on conflict (signal) do update set kanal = excluded.kanal, ruhe = excluded.ruhe, ruhe_von = excluded.ruhe_von, ruhe_bis = excluded.ruhe_bis,
    digest_stunde = excluded.digest_stunde, wochenende = excluded.wochenende`, [J(zeilen)]);
const kanaele = async () => q("select signal, kanal, ruhe, ruhe_von, ruhe_bis, digest_stunde, wochenende, version from public.netz_signal_kanaele order by signal");
async function imTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }

beforeAll(async () => {
  db = await weltAufbauen();
  await netzVolumen(db);
  await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
    select 'signal', 'glocke:glocke_typ_' || g, 'starten', 3 from generate_series(0, 6) g union all select 'signal', 'glocke:typ_vor', 'starten', 3 on conflict do nothing`);   // niveau 3 : le départ est exécuté dans le même passage
  await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "stufe_max": 3, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);   // banc : des plafonds larges dans le MONDE du banc (le lot ne les touche pas ; ③ compare AUS / AN à plafonds égaux)
  // un premier passage, VALIDÉ : il crée les départs (niveau 3) et les rappels ; ils sont rendus échus — le passage du banc les exécute
  await q("select public.netz_motor_ticken()");
  await q("update public.netz_motor_aktionen set faellig_ab = now() - interval '1 minute' where zustand = 'wartet' and aktion in ('starten', 'weitergeben', 'erinnern')");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("gleichlauf Kanal und Ruhezeiten : jumeau = moteur", () => {
  it("① heures calmes : netz_signal_kanal_ruhe_ende = ruheEnde, à la milliseconde (changements d'heure compris)", async () => {
    const H = [0, 1, 2, 3, 5, 6, 7, 20, 22, 23];
    const paare = H.flatMap((v) => H.filter((b) => b !== v).map((b) => [v, b]));
    const tage = [["2026-03-27T00:00:00Z", 4], ["2026-10-23T00:00:00Z", 4], ["2026-12-03T00:00:00Z", 2]];
    let n = 0; let gleich = 0; let drin = 0;
    for (const [ab, d] of tage) {
      const rows = await q(`select v, b, (extract(epoch from t) * 1000)::bigint::text t, (extract(epoch from public.netz_signal_kanal_ruhe_ende(v, b, t)) * 1000)::bigint::text e
        from generate_series($1::timestamptz, $1::timestamptz + make_interval(days => $2) - interval '1 minute', interval '30 minutes') t,
             jsonb_to_recordset($3::jsonb) x(v int, b int)`, [ab, d, J(paare.map(([v, b]) => ({ v, b })))]);
      for (const r of rows) {
        n += 1;
        const js = ruheEnde(r.v, r.b, Number(r.t));
        const sql = r.e === null ? null : Number(r.e);
        if (js === sql) gleich += 1; else expect({ v: r.v, b: r.b, t: new Date(Number(r.t)).toISOString(), js, sql }).toEqual(null);
        if (sql !== null) drin += 1;
      }
    }
    console.log(`[kanal-gleich] ruhe_ende : ${gleich}/${n} gleich, ${drin} dans une fenêtre`);
    expect(gleich).toBe(n);
    expect(n).toBe(paare.length * 48 * 10);
    expect(drin).toBeGreaterThan(n / 10);
  }, 600_000);

  it("①b jours calmes : netz_signal_kanal_ruhe_bis = ruheBis (semaine / week-end, deux changements d'heure), à la milliseconde", async () => {
    const sk = [{ wochenende: true, ruhe_von: 22, ruhe_bis: 6 }, { wochenende: true, ruhe_von: null, ruhe_bis: null }, { wochenende: false, ruhe_von: 8, ruhe_bis: 12 }];
    let n = 0;
    for (const ab of ["2026-03-26T00:00:00Z", "2026-10-22T00:00:00Z", "2026-12-03T00:00:00Z"]) {
      const rows = await q(`select x.i, (extract(epoch from t) * 1000)::bigint::text t, (extract(epoch from public.netz_signal_kanal_ruhe_bis(x.sk, t)) * 1000)::bigint::text e
        from generate_series($1::timestamptz, $1::timestamptz + interval '5 days' - interval '1 minute', interval '30 minutes') t,
             jsonb_array_elements($2::jsonb) with ordinality x(sk, i)`, [ab, J(sk)]);
      for (const r of rows) {
        const js = ruheBis(sk[Number(r.i) - 1], Number(r.t));
        expect({ i: r.i, t: new Date(Number(r.t)).toISOString(), v: js }).toEqual({ i: r.i, t: new Date(Number(r.t)).toISOString(), v: r.e === null ? null : Number(r.e) });
        n += 1;
      }
    }
    expect(n).toBe(3 * 3 * 240);
  }, 600_000);

  it("② ce qui vaut : netz_signal_kanal_von = kanalVon (« * » × un type × battement)", async () => {
    const stern = [{ kanal: "glocke", ruhe: "keine" }, { kanal: "digest", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6, wochenende: true }, { kanal: "still", ruhe: "fenster", ruhe_von: 8, ruhe_bis: 12 }, null];
    const typ = [{ kanal: "standard", ruhe: "standard" }, { kanal: "glocke", ruhe: "keine" }, { kanal: "digest", ruhe: "standard" }, { kanal: "still", ruhe: "fenster", ruhe_von: 1, ruhe_bis: 4 },
      { kanal: "standard", ruhe: "fenster", ruhe_von: 23, ruhe_bis: 5 }, null];
    let n = 0;
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      for (const takt of [false, true]) {
        await q("update public.netz_signal_kanal_uhr set letzter_lauf = $1 where id = 1", [takt ? new Date().toISOString() : null]);
        for (const s of stern) for (const t of typ) {
          await q("delete from public.netz_signal_kanaele");   // banc : la table de ce lot, dans une transaction annulée
          await setze([...(s ? [{ signal: "*", ruhe_von: null, ruhe_bis: null, ...s }] : []), ...(t ? [{ signal: "glocke:x", ruhe_von: null, ruhe_bis: null, ...t }] : [])]);
          const k = await kanaele();
          for (const sig of ["glocke:x", "glocke:anders", null]) {
            const sql = (await eins("select public.netz_signal_kanal_von($1) r", [sig])).r;
            expect(kanalVon(k, sig, { digestBereit: takt }), J({ takt, s, t, sig })).toEqual(sql);
            n += 1;
          }
        }
      }
    });
    expect(n).toBe(2 * 4 * 6 * 3);
  }, 600_000);

  it("③ des passages du moteur au volume, clé AN : pour chaque geste qui sonne tenté, le sort prédit par le jumeau = le sort réel", async () => {
    const h = (await eins("select extract(hour from (now() at time zone 'Europe/Berlin'))::int h")).h;
    const typen = (await q(`select distinct signal s from public.netz_motor_aktionen where zustand = 'wartet' and faellig_ab <= now()
      and aktion in ('starten', 'weitergeben', 'erinnern') and signal is not null and signal !~ '[0-9a-f]{8}-' order by 1`)).map((x) => x.s);
    const typ = (k, extra = {}) => typen.map((s) => ({ signal: s, kanal: k, ruhe: "standard", ruhe_von: null, ruhe_bis: null, ...extra }));
    const STERN = (o) => ({ signal: "*", ruhe_von: null, ruhe_bis: null, ...o });
    const lagen = {
      ruhe: [STERN({ kanal: "glocke", ruhe: "fenster", ruhe_von: h, ruhe_bis: (h + 2) % 24 })],
      draussen: [STERN({ kanal: "glocke", ruhe: "fenster", ruhe_von: (h + 2) % 24, ruhe_bis: (h + 4) % 24 })],
      still: [STERN({ kanal: "still", ruhe: "keine" })],
      digest: [STERN({ kanal: "digest", ruhe: "fenster", ruhe_von: h, ruhe_bis: (h + 2) % 24 })],   // digest : jamais retenu par la fenêtre
      typ_keine: [STERN({ kanal: "glocke", ruhe: "fenster", ruhe_von: h, ruhe_bis: (h + 2) % 24 }), ...typ("standard", { ruhe: "keine" })],
      typ_still: [STERN({ kanal: "digest", ruhe: "keine" }), ...typ("still")],
    };
    const sorte = { glocke: 0, warten: 0, digest: 0, still: 0 };
    for (const [name, zeilen] of Object.entries(lagen)) {
      await imTx(async () => {
        await schalter({ [CLE]: "an" });
        await setze(zeilen);
        await q("update public.netz_signal_kanal_uhr set letzter_lauf = now() where id = 1");
        const k = await kanaele();
        const vor = new Map((await q("select id, zustand, faellig_ab from public.netz_motor_aktionen")).map((a) => [a.id, a]));
        await q("select public.netz_motor_ticken()");
        const T = Date.parse((await eins("select to_jsonb(now()) t")).t);
        const nach = await q(`select a.id, a.aktion, a.palier, a.signal, a.zustand, a.faellig_ab, a.erledigt_am = now() jetzt, a.erledigt_von,
          (select z.kanal from public.netz_signal_kanal_zustellung z where z.aktion_id = a.id limit 1) zk,
          (select count(*)::int from public.notifications n where n.quelle_id = 'netz:motor:' || a.id::text) gl
          from public.netz_motor_aktionen a where a.aktion in ('starten', 'weitergeben', 'erinnern')`);
        for (const a of nach) {
          const v = vor.get(a.id);
          const gewartet = a.zustand === "wartet" && a.faellig_ab && Date.parse(a.faellig_ab) > T && Date.parse(a.faellig_ab) - T <= 3 * 3_600_000
            && (!v || !v.faellig_ab || Date.parse(v.faellig_ab) <= T);   // reporté par ce passage (fenêtre ≤ 2 h ; jamais l'Einspruch de 24 h)
          const geklingelt = a.jetzt && a.erledigt_von === "motor" && a.zustand === "ausgefuehrt";
          if (!gewartet && !geklingelt) continue;
          const p = kanalGeste(k, a.signal, T, { digestBereit: true, geste: { aktion: a.aktion, palier: a.palier } });
          if (gewartet) {
            expect({ lage: name, id: a.id, kanal: p.kanal, bis: p.bis }).toEqual({ lage: name, id: a.id, kanal: "glocke", bis: Date.parse(a.faellig_ab) });
            sorte.warten += 1;
          } else {
            const real = a.zk ? a.zk : a.gl > 0 ? "glocke" : "?";
            expect({ lage: name, id: a.id, kanal: p.kanal, bis: p.bis }).toEqual({ lage: name, id: a.id, kanal: real, bis: null });
            sorte[real] += 1;
          }
        }
      });
    }
    console.log(`[kanal-gleich] passages : ${J(sorte)} (types ${J(typen)})`);
    for (const x of ["glocke", "warten", "digest", "still"]) expect(sorte[x], x).toBeGreaterThan(0);
  }, 1_800_000);
});
