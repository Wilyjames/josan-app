// ============================================================
//  M2.s-chantier (11.11.2026) — S-KOMM-30 (trouvée par M2.s-komm) : lectures
//  sans borne. Migration 20261111423410 : cinq RPC NEUVES « …_seite », les
//  anciennes inchangées. PARITÉ pour 16 rôles + MA :
//   ① même portier (null / code d'erreur) que l'ancienne ;
//   ② une page assez grande = l'ancienne lecture, entrée pour entrée (+ 'seite') ;
//   ③ toutes les pages mises bout à bout = l'ancienne liste, sans doublon ni trou
//     (curseur ; égalités de temps départagées par id) ;
//   ④ les anciennes RPC rendent la même chose avec et sans la migration.
//  Mesure : ancienne lecture contre une page de 200 (rapport, sans borne en ms).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111423410_s_chantier_komm_lesen_seite.sql";
const ARCHIV = "20261130230300_team_tausch_archiviert.sql";   // VAGUE 3 · F3 (C22) : la voie Tausch archivée (RPC client révoquées) — ce banc mesure la parité d'AVANT
const ALLE = [...DROLES, "ma"];
const GRUPPE = "00000000-0000-4000-8000-00001111a301";
let alt, neu;

async function decor(db, n) {
  const T0 = Date.parse("2026-10-01T08:00:00Z");
  const ts = (i) => new Date(T0 + Math.floor(i / 2) * 60000).toISOString();   // deux par minute : égalités voulues
  const subs = ALLE.map((w) => KONTEN[w].sub);
  await db.exec("set session_replication_role = replica");
  try {
    await db.query("insert into public.team_gruppen (id, name, typ) values ($1, 'Erfunden', 'unterweisung')", [GRUPPE]);
    await db.query("insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) select $1, unnest($2::uuid[]), false", [GRUPPE, [KONTEN.ma.sub, KONTEN.teamleiter.sub, KONTEN.chefin.sub]]);
    await db.query("update public.team_gruppen_mitglieder set verwalter = true where profil = $1", [KONTEN.teamleiter.sub]);
    await db.query(`insert into public.team_gruppen_nachrichten (id, gruppe, von, text, bestaetigung, am, dringend)
      select 'tg' || lpad(g::text, 6, '0'), $1, ($2::uuid[])[1 + g % 3], 'Text ' || g, g % 4 = 0, $3::timestamptz + (g / 2) * interval '1 minute', g % 7 = 0 from generate_series(0, $4 - 1) g`,
      [GRUPPE, [KONTEN.ma.sub, KONTEN.teamleiter.sub, KONTEN.chefin.sub], ts(0), n]);
    await db.query(`insert into public.team_gruppen_bestaetigungen (nachricht, profil, am) select 'tg' || lpad(g::text, 6, '0'), $1, timestamptz '2026-11-01 08:00:00+00' from generate_series(0, $2 - 1, 4) g`, [KONTEN.ma.sub, n]);
    await db.query(`insert into public.team_alle_nachrichten (id, von, ts, text, art, dringend, frist)
      select 'ta' || lpad(g::text, 6, '0'), ($1::uuid[])[1 + g % array_length($1::uuid[], 1)], $2::timestamptz + (g / 2) * interval '1 minute', 'Text ' || g,
             case when g % 5 = 0 then 'erinnerung' else 'nachricht' end, g % 6 = 0, case when g % 5 = 0 then date '2026-12-01' end from generate_series(0, $3 - 1) g`, [subs, ts(0), n]);
    await db.query(`insert into public.team_alle_gelesen (nachricht_id, profil, gelesen_am) select 'ta' || lpad(g::text, 6, '0'), $1, timestamptz '2026-11-01 08:00:00+00' from generate_series(0, $2 - 1, 3) g`, [KONTEN.ma.sub, n]);
    await db.query(`insert into public.dispo_gruppe_nachrichten (id, von, ts, inhalt)
      select 'dg' || lpad(g::text, 6, '0'), ($1::uuid[])[1 + g % 16], $2::timestamptz + (g / 2) * interval '1 minute',
             jsonb_build_object('text', 'Text ' || g, 'art', case when g % 5 = 0 then 'erinnerung' else 'text' end) from generate_series(0, $3 - 1) g`, [subs, ts(0), n]);
    await db.query(`insert into public.dispo_gruppe_vermerke (nachricht_id, profil, zugestellt_am, gelesen_am)
      select 'dg' || lpad(g::text, 6, '0'), p, timestamptz '2026-11-01 08:00:00+00', case when g % 2 = 0 then timestamptz '2026-11-01 08:00:00+00' end from generate_series(0, $1 - 1) g, unnest($2::uuid[]) p`, [n, subs.slice(0, 3)]);
    await db.query(`insert into public.dispo_gruppe_reaktionen (nachricht_id, profil, emoji, am) select 'dg' || lpad(g::text, 6, '0'), $1, '👍', timestamptz '2026-11-01 08:00:00+00' from generate_series(0, $2 - 1, 3) g`, [KONTEN.master.sub, n]);
    await db.query(`insert into public.team_tausch (id, typ, von, von_ma, an, an_ma, woche, bi, d, pi, status, erstellt_am)
      select 'tt' || lpad(g::text, 6, '0'), 'tausch', case when g % 2 = 0 then $1::uuid else $2::uuid end, 'anna-a', case when g % 2 = 0 then $2::uuid else $1::uuid end, 'x',
             'KW' || g, 0, 0, 0, case when g % 3 = 0 then 'vorgeschlagen' else 'abgelehnt' end, $3::timestamptz + (g / 2) * interval '1 minute' from generate_series(0, $4 - 1) g`,
      [KONTEN.ma.sub, KONTEN.lohn.sub, ts(0), n]);
    await db.query(`insert into public.team_anforderung (id, typ, von, erstellt_am, frist, details, zurueckgezogen_am)
      select 'an' || lpad(g::text, 6, '0'), 'erinnerung', $1, timestamptz '2026-11-01 08:00:00+00', $2::timestamptz + (g / 3) * interval '1 hour', '{}'::jsonb, case when g % 9 = 0 then timestamptz '2026-11-01 08:00:00+00' end
        from generate_series(0, $3 - 1) g`, [KONTEN.master.sub, ts(0), n]);
    await db.query(`insert into public.team_anforderung_empfaenger (anforderung_id, profil, status, erinnert_zahl)
      select 'an' || lpad(g::text, 6, '0'), $1, case when g % 2 = 0 then 'offen' else 'erledigt' end, 0 from generate_series(0, $2 - 1) g`, [KONTEN.ma.sub, n]);
  } finally { await db.exec("set session_replication_role = origin"); }
}

async function ruf(db, wer, sql, p = []) {
  return als(db, wer, async () => {
    await db.exec("begin");   // lecture seule ; une erreur n'emporte que cette transaction
    try { return (await db.query(sql, p)).rows[0].v; }
    catch (e) { return { fehler: e.code || e.message }; }
    finally { await db.exec("rollback"); }
  });
}
const nachId = (l) => [...(l || [])].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

// [nom, ancien appel, appel _seite(curseur, anzahl), clé de liste, curseur suivant]
const FAELLE = [
  ["team_gruppe", "select public.team_gruppe_lesen($1::uuid) v", (c, a) => ["select public.team_gruppe_lesen_seite($1::uuid, $2, $3, $4) v", [GRUPPE, c?.vor_ts ?? null, c?.vor_id ?? null, a]], "nachrichten", [GRUPPE]],
  ["team_alle", "select public.team_alle_lesen(null) v", (c, a) => ["select public.team_alle_lesen_seite($1, $2, $3) v", [c?.vor_ts ?? null, c?.vor_id ?? null, a]], "nachrichten", []],
  ["dispo_gruppe", "select public.dispo_gruppe_lesen(null) v", (c, a) => ["select public.dispo_gruppe_lesen_seite($1, $2, $3) v", [c?.vor_ts ?? null, c?.vor_id ?? null, a]], "nachrichten", []],
  ["team_tausch", "select public.team_tausch_lesen() v", (c, a) => ["select public.team_tausch_lesen_seite($1, $2, $3) v", [c?.vor_ts ?? null, c?.vor_id ?? null, a]], "eintraege", []],
  ["team_anforderungen", "select public.team_anforderungen_lesen(true) v", (c, a) => ["select public.team_anforderungen_lesen_seite(true, $1, $2, $3) v", [c?.nach_frist ?? null, c?.nach_id ?? null, a]], "anforderungen", []],
];
const N = 60;
const ohneZeit = (o) => (o && typeof o === "object" && "jetzt" in o ? { ...o, jetzt: 0 } : o);

// 22.11.2026 · M3 (constat n°976) — horloge FIGÉE pour tout le banc. team_faelligkeit (rest_minuten, etikett, gruppe)
// lit now() de PGlite, qui suit Date.now() du processus : sans gel, ③ dépendait de l'heure d'exécution (minute qui
// tourne pendant une ronde). Date seule est simulée (les minuteurs de vitest restent réels). Heure choisie le jour du
// décor : les fristen (08:00 + g/3 h) couvrent alors « Überfällig », « in n Std. », « heute », « morgen ».
const JETZT = new Date("2026-10-01T09:30:00Z");

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(JETZT);
  alt = await basisAufbauen({ ohne: [MIG, ARCHIV] }); await decor(alt, N);
  neu = await basisAufbauen({ ohne: [ARCHIV] }); await decor(neu, N);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); vi.useRealTimers(); });

describe("S-KOMM-30 · lectures paginées « …_seite », additives", () => {
  it("④ les anciennes RPC rendent la même chose avec et sans 423410 (16 rôles + MA)", async () => {
    for (const [nom, sql, , , p] of FAELLE) for (const w of ALLE)
      expect(ohneZeit(await ruf(neu, w, sql, p)), `${nom} ${w}`).toEqual(ohneZeit(await ruf(alt, w, sql, p)));
  });
  it("①② même portier ; une page de 500 = l'ancienne lecture entrée pour entrée, plus « seite »", async () => {
    const tab = {};
    for (const [nom, sql, seite, liste, p] of FAELLE) {
      tab[nom] = {};
      for (const w of ALLE) {
        const a = ohneZeit(await ruf(neu, w, sql, p));
        const [s2, p2] = seite(null, 500);
        let b = ohneZeit(await ruf(neu, w, s2, p2));
        if (a === null || a?.fehler) { expect(b, `${nom} ${w}`).toEqual(a); tab[nom][w] = a === null ? "null" : a.fehler; continue; }
        expect(b.seite.mehr, `${nom} ${w}`).toBe(false);
        const { seite: _s, ...rest } = b;
        expect({ ...rest, [liste]: nachId(rest[liste]), ...(rest.vermerke ? { vermerke: nachId(rest.vermerke), reaktionen: nachId(rest.reaktionen) } : {}) }, `${nom} ${w}`)
          .toEqual({ ...a, [liste]: nachId(a[liste]), ...(a.vermerke ? { vermerke: nachId(a.vermerke), reaktionen: nachId(a.reaktionen) } : {}) });
        tab[nom][w] = a[liste].length;
      }
    }
    console.log("[S-KOMM-30] portier / longueur (ancienne = page 500) :", JSON.stringify(tab));
  });
  it("③ pages de 7 mises bout à bout = l'ancienne liste (sans doublon ni trou), pour chaque rôle qui lit", async () => {
    // 22.11.2026 · M8 (n°443, M6 49xr) — team_anforderungen porte faelligkeit.rest_minuten / etikett / gruppe, calculés
    // par now() du serveur : si la minute tourne entre la lecture entière et les pages, les deux listes diffèrent d'1 sur
    // rest_minuten (rouge vu en T2 de v8h). L'égalité reste ENTIÈRE : la lecture entière est refaite APRÈS les pages ;
    // si elle a changé (l'horloge a tourné pendant la ronde), la ronde est rejouée (3 fois au plus), sinon on compare.
    // 22.11.2026 · M3 (n°976) : l'horloge est désormais figée (JETZT, plus haut) ; la relecture reste comme garde.
    for (const [nom, sql, seite, liste, p] of FAELLE) for (const w of ALLE) {
      let a, alle, verm, reak, versuch = 0;
      for (;;) {
        a = await ruf(neu, w, sql, p);
        if (a === null || a?.fehler) break;
        let c = null, runden = 0; alle = []; verm = []; reak = [];
        for (;;) {
          const [s2, p2] = seite(c, 7);
          const b = await ruf(neu, w, s2, p2);
          expect(b[liste].length, `${nom} ${w}`).toBeLessThanOrEqual(7);
          alle = [...b[liste], ...alle]; verm.push(...(b.vermerke || [])); reak.push(...(b.reaktionen || []));
          if (!b.seite.mehr) break;
          c = b.seite; if (++runden > 50) throw new Error("boucle");
        }
        if (JSON.stringify(ohneZeit(await ruf(neu, w, sql, p))) === JSON.stringify(ohneZeit(a))) break;   // horloge stable sur la ronde
        if (++versuch >= 3) throw new Error(`${nom} ${w} : l'horloge a tourné pendant 3 rondes de suite`);
      }
      if (a === null || a?.fehler) continue;
      expect(new Set(alle.map((x) => x.id)).size, `${nom} ${w} doublons`).toBe(alle.length);
      expect(nachId(alle), `${nom} ${w}`).toEqual(nachId(a[liste]));
      if (a.vermerke) { expect(nachId(verm)).toEqual(nachId(a.vermerke)); expect(nachId(reak)).toEqual(nachId(a.reaktionen)); }
    }
  });
  it("mesure (3 000 entrées, master/ma) : ancienne lecture contre une page de 200 — rapport, sans borne en ms", async () => {
    const db = await basisAufbauen({ ohne: [ARCHIV] }); await decor(db, 3000);
    const zeit = async (w, sql, p) => als(db, w, async () => { await db.query(sql, p); const t = performance.now(); await db.query(sql, p); return performance.now() - t; });
    const mes = {};
    try {
      for (const [nom, sql, seite, , p] of FAELLE) {
        const w = nom === "team_gruppe" ? "ma" : nom === "team_tausch" ? "ma" : "master";
        const [s2, p2] = seite(null, 200);
        const vor = await zeit(w, sql, p), nach = await zeit(w, s2, p2);
        mes[nom] = `${vor.toFixed(0)} → ${nach.toFixed(0)} ms`;
        expect(vor / nach, nom).toBeGreaterThan(1.5);
      }
    } finally { console.log("[S-KOMM-30] 3 000 entrées, ancienne → page 200 :", JSON.stringify(mes)); await db.close(); }
  }, 300000);
});
