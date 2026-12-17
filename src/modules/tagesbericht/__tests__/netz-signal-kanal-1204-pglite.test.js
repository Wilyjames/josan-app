// ============================================================
//  M10-A14 (04.12) — 20261204200800 : KANAL UND RUHEZEITEN EINES SIGNALS (lot t6b ; clé netz:signal_kanal_1204, AUS).
//  Monde : toutes les migrations + _netz-volumen.js (500 dossiers suivis, 13 Abläufe, 3 mois, 20 000 cloches, mode réel).
//  DONNÉES INVENTÉES, aucune personne. La BASE (hier) = l'inverse joué dans une transaction annulée.
//   ① AUS : les 3 RPC 55000 avant toute lecture (Leitung et Mitarbeiter), ticken {lauf:'aus'}, RIEN n'écrit ; le moteur
//      = le corps de 20261202000400 + les seules lignes « -- lot t6b » (md5 sans elles = hier) ; un PASSAGE du moteur au
//      volume, réglages POSÉS dans la table (still, digest, heures calmes), clé absente = le passage de la base
//   ② AN : still / digest (battement frais) — les mêmes gestes, les mêmes étapes, les mêmes destinataires et jours (les
//      plafonds ne bougent pas), aucune Glocke de ces gestes, une ligne par destinataire ; digest sans battement = glocke ;
//      heures calmes : un geste qui sonnerait attend la fin de la fenêtre (wartet, faellig_ab), rien d'autre ; « keine »
//      d'un type passe outre ; le Ja de la Leitung sonne toujours ; la délivrance : UNE Übersicht par personne et par jour,
//      « entfallen » quand l'étape est fermée, nachliefern délivre tout
//   ③ droits : Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil : 42501 — rien n'écrit ; anon : rien
//   ④ Übernehmen : sans simulation 55000 ; forme fermée 22023 ; PT409 ; digest sans battement 55000 ; versions ;
//      Zurücksetzen (PT409 deux fois) ; « gilt »
//   ⑤ objets (definer, search_path '', droits, RLS, classe) ; inverse : refus sous la clé / Hinweise en attente,
//      aller → retour (moteur d'hier à l'octet) → re-aller ; 0 DELETE
//   ⑥ temps : le passage du moteur au volume, base / AUS / AN (mesuré, < 1 s de plus) ; chaque RPC < 1 s
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "../../../lib/zwilling/__tests__/_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:signal_kanal_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200800_netz_signal_kanal.sql");
const INV = lies("supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneLos = (s) => s.split("\n").filter((l) => !l.includes("-- lot t6b")).join("\n");
const FUNKTIONEN = ["netz_signal_kanal_an()", "netz_signal_kanal_leitung()", "netz_signal_kanal_zeile(text)", "netz_signal_kanal_digest_bereit()",
  "netz_signal_kanal_ruhe_ende(integer,integer,timestamp with time zone)", "netz_signal_kanal_ruhe_bis(jsonb,timestamp with time zone)", "netz_signal_kanal_von(text)", "netz_signal_kanal_ablegen(uuid[],uuid,text)",
  "netz_signal_kanal_zustellen(boolean)", "netz_signal_kanal_ticken()", "netz_signal_kanal_nachliefern()", "netz_signal_kanal_form(text,jsonb)",
  "netz_signal_kanal_anwenden(jsonb,text,integer,jsonb)", "netz_signal_kanal_zurueck(integer,text)", "netz_signal_kanal_lesen()"];
const TABELLEN = ["netz_signal_kanaele", "netz_signal_kanal_versionen", "netz_signal_kanal_zustellung", "netz_signal_kanal_uhr"];
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };

let db; let vol;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
async function alsIn(k, sql, p) {
  await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
  await q("set local role authenticated");
  try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } finally { await q("reset role"); }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(fn, { basis = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) await db.exec(INV);
    return await fn();
  } finally { await db.exec("rollback"); }
}
async function zeit(fn, n = 2) {
  let best = Infinity;
  for (let i = 0; i < n; i++) { const t = performance.now(); await fn(); best = Math.min(best, performance.now() - t); }
  return Math.round(best * 10) / 10;
}
/** l'état du moteur sans uuid tiré pendant le passage ni horodatage absolu (comme netz-perf-1202 / lot S) */
async function zustand() {
  const r = async (sql) => (await q(sql)).map((x) => x.j);
  const passe = [(await eins("select to_jsonb(letzter_lauf) t from public.netz_motor_uhr")).t, (await eins("select to_jsonb(now()) t")).t];
  const vg = await r("select to_jsonb(x) j from public.netz_motor_vorgaenge x");
  const ak = await r("select to_jsonb(x) j from public.netz_motor_aktionen x");
  const gl = await r("select jsonb_build_object('an', empfaenger_id, 'q', quelle_id, 'zu', zurueckgezogen_am is not null) j from public.notifications where typ = 'netz_motor'");
  const vs = await r("select to_jsonb(x) - 'folgen_geprueft_am' j from public.tagesbericht_netz_vorschlaege x");
  const vk = new Map(vg.map((v) => [v.id, `${v.ablauf_id}|${v.anlass}|${v.nr}`]));
  const uu = (s) => (s == null ? s : String(s).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, (m) => vk.get(m) || m));
  const ak2 = new Map(ak.map((a) => [a.id, uu(a.schluessel)]));
  const t = (s) => { if (s == null) return s; const i = passe.indexOf(s); return i >= 0 ? `P${i}` : s; };
  const ms = (s) => Date.parse(s);
  return {
    vg: vg.map((v) => J({ ...v, id: vk.get(v.id), eroeffnet_am: t(v.eroeffnet_am), geschlossen_am: t(v.geschlossen_am) })).sort(),
    ak: ak.map((a) => J({ ...a, id: ak2.get(a.id), schluessel: uu(a.schluessel), vorgang_id: vk.get(a.vorgang_id) ?? a.vorgang_id,
      erstellt_am: t(a.erstellt_am), erledigt_am: t(a.erledigt_am), fakt_weg_am: t(a.fakt_weg_am),
      faellig_ab: a.faellig_ab == null ? null : `${t(a.erstellt_am)}+${ms(a.faellig_ab) - ms(a.erstellt_am)}` })).sort(),
    gl: gl.map((g) => J({ ...g, q: uu(String(g.q).replace(/^netz:motor:/, "")).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/, (m) => ak2.get(m) || m) })).sort(),
    vs: vs.map((v) => J({ ...v, automatisch_aktion: v.automatisch_aktion ? ak2.get(v.automatisch_aktion) || v.automatisch_aktion : null, automatisch_am: v.automatisch_am ? "T" : null })).sort(),
    // les gestes qui ont SONNÉ (ou auraient sonné) dans ce passage : id, nombre de destinataires
    sonnt: (await q(`select a.id, cardinality(a.empfaenger) n from public.netz_motor_aktionen a where a.erledigt_am = now() and a.erledigt_von = 'motor'
      and a.zustand = 'ausgefuehrt' and a.aktion in ('starten', 'weitergeben', 'erinnern') order by a.id`)),
    zst: (await q("select z.kanal, count(*)::int n, count(distinct z.aktion_id)::int g from public.netz_signal_kanal_zustellung z group by 1 order by 1")),
  };
}
const passage = async () => { const r = (await eins("select public.netz_motor_ticken() r")).r; return { ende: r, z: await zustand() }; };
const ERG = { von: "2026-11-06", stichtag: "2026-12-04", art: "signal_kanal", gesten: 12 };
const anwenden = (k, entwurf, { grund = "Nachts keine Glocken", stand = 0, ergebnis } = {}) =>
  als(k, "select public.netz_signal_kanal_anwenden($1::jsonb, $2, $3, $4::jsonb) r", [J(entwurf), grund, stand, ergebnis === undefined ? J(ERG) : ergebnis === null ? null : J(ergebnis)]);
const stand = async () => eins(`select (select count(*) from public.netz_signal_kanal_versionen)::int v,
  (select md5(coalesce(string_agg(signal || kanal || ruhe || coalesce(ruhe_von, -1) || coalesce(ruhe_bis, -1) || version, '|' order by signal), '')) from public.netz_signal_kanaele) s,
  (select count(*) from public.netz_signal_kanal_zustellung)::int z, (select to_jsonb(u) from public.netz_signal_kanal_uhr u) u,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) st,
  (select count(*) from public.netz_motor_aktionen)::int a, (select count(*) from public.notifications)::int n`);
const setze = (zeilen) => q(`insert into public.netz_signal_kanaele (signal, kanal, ruhe, ruhe_von, ruhe_bis, digest_stunde, wochenende, version)
  select x.signal, x.kanal, x.ruhe, x.ruhe_von, x.ruhe_bis, case when x.signal = '*' then coalesce(x.digest_stunde, 7) end,
         case when x.signal = '*' then coalesce(x.wochenende, false) end, 1
    from jsonb_to_recordset($1::jsonb) x(signal text, kanal text, ruhe text, ruhe_von int, ruhe_bis int, digest_stunde int, wochenende boolean)
  on conflict (signal) do update set kanal = excluded.kanal, ruhe = excluded.ruhe, ruhe_von = excluded.ruhe_von, ruhe_bis = excluded.ruhe_bis,
    digest_stunde = excluded.digest_stunde, wochenende = excluded.wochenende`, [J(zeilen)]);
const takt = () => q("update public.netz_signal_kanal_uhr set letzter_lauf = now() where id = 1");   // le battement du passage de délivrance
/** une fenêtre d'heures calmes qui contient MAINTENANT (heure de Berlin) / qui ne le contient pas */
const fenster = async () => { const h = (await eins("select extract(hour from (now() at time zone 'Europe/Berlin'))::int h")).h; return { drin: [h, (h + 2) % 24], draussen: [(h + 2) % 24, (h + 4) % 24] }; };

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201950_netz_verantwortung_motor.sql", "20261204201990_netz_schritt_ende_greffe.sql"] });   // M10-A16c (04.12) intégration 6 : le monde du lot t6b — 201950 (décision 96) repose ausfuehren = 200800 + la ligne T17, jugée par a16c-ausfuehren-marken-1204-pglite (chaîne entière) ; son inverse refuse 55000 tant que 201950 est là ; 201990 (T1-greffe) exige 201950, elle sort avec elle (hier : toutes les migrations)   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  vol = await netzVolumen(db);
  // des départs depuis les Glocken : niveau 2 (automatique) — le moteur exécute SEUL des gestes qui sonnent ; plafond de gestes large
  await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
    select 'signal', 'glocke:glocke_typ_' || g, 'starten', 3 from generate_series(0, 6) g union all select 'signal', 'glocke:typ_vor', 'starten', 3 on conflict do nothing`);   // niveau 3 : le départ est exécuté dans le même passage
  await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "stufe_max": 3, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);   // banc : des plafonds larges dans le MONDE du banc (le lot ne les touche pas ; ③ compare AUS / AN à plafonds égaux)
  // un premier passage, VALIDÉ : il crée les départs (niveau 3) et les rappels ; ils sont rendus échus — le passage du banc les exécute
  await q("select public.netz_motor_ticken()");
  await q("update public.netz_motor_aktionen set faellig_ab = now() - interval '1 minute' where zustand = 'wartet' and aktion in ('starten', 'weitergeben', 'erinnern')");
  notiere(`[kanal] volume ${J(vol)}`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : hier à l'octet", () => {
  it("clé absente / « aus » / « AN » / « true » : 55000 avant toute lecture pour les 3 RPC (Leitung ET Mitarbeiter) ; ticken {lauf:'aus'} ; RIEN n'écrit", async () => {
    const vor = await stand();
    for (const w of [undefined, "aus", "AN", "true"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect(await anwenden("chefin", { art: "signal_kanal", signal: "*", kanal: "still", ruhe: "keine" }), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_signal_kanal_zurueck(1, 'zurück bitte') r"), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_signal_kanal_lesen() r"), String(w)).toMatch(/^55000 /);
      expect(await als("ma", "select public.netz_signal_kanal_lesen() r"), String(w)).toMatch(/^55000 /);   // la clé AVANT le droit
      expect((await eins("select public.netz_signal_kanal_ticken() r")).r, String(w)).toEqual({ lauf: "aus" });
    }
    await ohne(CLE);
    expect(await stand()).toEqual(vor);
  });
  it("le moteur : prosrc = le corps de la migration ; sans les lignes « -- lot t6b » = le corps de 20261202000400 (md5) ; la clé est la 1re lecture neuve", async () => {
    const hier = korpus(lies("supabase/migrations/20261202000400_netz_perf_lauf.sql"), "netz_motor_ausfuehren");
    const jetzt = (await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ausfuehren(uuid,text)'::regprocedure")).s;
    expect(jetzt).toBe(korpus(MIG, "netz_motor_ausfuehren"));
    expect(md5(ohneLos(jetzt))).toBe(md5(hier));
    const neu = jetzt.split("\n").filter((l) => l.includes("-- lot t6b"));
    expect(neu.length).toBe(18);
    // la première ligne exécutable neuve teste p_wer, l'action, PUIS la clé — rien d'autre n'est lu sous AUS
    const erste = neu.find((l) => /^\s*if /.test(l));
    expect(erste).toMatch(/^ {2}if p_wer = 'motor' and a\.aktion in \('starten', 'weitergeben', 'erinnern'\) and public\.netz_signal_kanal_an\(\) then/);
    // une seule fonction existante redéfinie ; netz_motor_ticken (les plafonds) n'est pas touchée
    expect(MIG.match(/create or replace function public\.netz_motor_/g)).toHaveLength(1);
    expect(MIG).not.toMatch(/function public\.netz_motor_ticken/);
  });
  it("un passage du moteur au volume, réglages POSÉS dans la table (still « * », digest, heures calmes), clé absente = le passage de la base", async () => {
    const f = await fenster();
    const lauf = async () => {
      await setze([{ signal: "*", kanal: "still", ruhe: "fenster", ruhe_von: f.drin[0], ruhe_bis: f.drin[1] },
        { signal: "glocke:typ_vor", kanal: "digest", ruhe: "keine" }]);
      await takt();
      return passage();
    };
    const neu = await imTx(lauf);
    const alt = await imTx(lauf, { basis: true });
    notiere(`[kanal] passage AUS : ${J(neu.ende)} ; gestes qui sonnent : ${neu.z.sonnt.length}`);
    expect(neu.ende).toEqual(alt.ende);
    expect({ ...neu.z, sonnt: undefined }).toEqual({ ...alt.z, sonnt: undefined });
    expect(neu.z.sonnt.length).toEqual(alt.z.sonnt.length);
    expect(neu.z.sonnt.length).toBeGreaterThanOrEqual(3);   // la paire porte : des gestes ont bien sonné
    expect(neu.z.zst).toEqual([]);
  }, 1_800_000);
});

describe("② AN : le canal et les heures calmes — rien d'autre", () => {
  it("still « * » : mêmes gestes, mêmes étapes, mêmes destinataires et jours (plafonds) ; aucune Glocke de ces gestes ; une trace par destinataire", async () => {
    const aus = await imTx(passage);
    const an = await imTx(async () => { await schalter({ [CLE]: "an" }); await setze([{ signal: "*", kanal: "still", ruhe: "keine" }]); return passage(); });
    const n = aus.z.sonnt.reduce((s, x) => s + x.n, 0);
    notiere(`[kanal] still : gestes ${aus.z.sonnt.length}, Glocken ${aus.z.gl.length} → ${an.z.gl.length}, traces ${J(an.z.zst)}`);
    expect(aus.z.sonnt.length).toBeGreaterThanOrEqual(3);
    expect(an.z.ak).toEqual(aus.z.ak);   // zustand, grund, empfaenger, glocken_tag : les plafonds comptent pareil
    expect(an.z.vg).toEqual(aus.z.vg);
    expect(an.z.vs).toEqual(aus.z.vs);
    expect(an.ende).toEqual(aus.ende);
    expect(an.z.zst).toEqual([{ kanal: "still", n, g: aus.z.sonnt.length }]);
    const neuAus = aus.z.gl.filter((g) => !an.z.gl.includes(g));
    expect(neuAus.length).toBe(n);   // exactement les Glocken de ces gestes manquent
    expect(an.z.gl.every((g) => aus.z.gl.includes(g))).toBe(true);
  }, 1_800_000);
  it("digest « * » sans battement = glocke (dans le doute, sonner) ; avec battement = comme still, en digest", async () => {
    const aus = await imTx(passage);
    const ohneTakt = await imTx(async () => { await schalter({ [CLE]: "an" }); await setze([{ signal: "*", kanal: "digest", ruhe: "keine" }]); return passage(); });
    expect(ohneTakt.z).toEqual(aus.z);
    const mitTakt = await imTx(async () => { await schalter({ [CLE]: "an" }); await setze([{ signal: "*", kanal: "digest", ruhe: "keine" }]); await takt(); return passage(); });
    expect(mitTakt.z.ak).toEqual(aus.z.ak);
    expect(mitTakt.z.zst).toEqual([{ kanal: "digest", n: aus.z.sonnt.reduce((s, x) => s + x.n, 0), g: aus.z.sonnt.length }]);
  }, 1_800_000);
  it("digest : la délivrance — UNE Übersicht par personne et par jour ; « entfallen » quand l'étape est fermée ; nachliefern délivre tout", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" }); await setze([{ signal: "*", kanal: "digest", ruhe: "keine" }]); await takt();
      await passage();
      const pers = (await eins("select count(distinct empfaenger)::int n from public.netz_signal_kanal_zustellung where kanal = 'digest' and zugestellt_am is null")).n;
      expect(pers).toBeGreaterThan(0);
      // une étape fermée entre-temps : sa ligne tombe (entfallen), jamais annoncée
      const zu = (await eins(`update public.netz_motor_vorgaenge v set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = 'motor', grund = 'erledigt'
        where v.id = (select a.vorgang_id from public.netz_signal_kanal_zustellung z join public.netz_motor_aktionen a on a.id = z.aktion_id
                       where a.vorgang_id is not null order by z.id limit 1) returning v.id`)).id;
      const vorN = (await eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
      const r1 = (await eins("select public.netz_signal_kanal_zustellen(false) r")).r;
      expect(r1.lauf).toBe("echt");
      expect(r1.entfallen).toBeGreaterThan(0);
      expect(r1.digests).toBeGreaterThan(0);
      expect((await eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n).toBe(vorN + r1.digests);
      expect((await eins("select count(*)::int n from public.notifications where typ = 'netz_motor' and quelle_id like 'netz:digest:%' and titel like 'Übersicht des Netzes%'")).n).toBe(r1.digests);
      expect((await eins(`select count(*)::int n from public.netz_signal_kanal_zustellung z join public.netz_motor_aktionen a on a.id = z.aktion_id
        where a.vorgang_id = $1 and not z.entfallen`, [zu])).n).toBe(0);
      // le même jour : rien de plus pour quelqu'un déjà servi ; un geste neuf attend demain (ou nachliefern)
      const e = (await eins("select empfaenger e from public.netz_signal_kanal_zustellung where zugestellt_am is not null and not entfallen limit 1")).e;
      const a = (await eins("select aktion_id a from public.netz_signal_kanal_zustellung where empfaenger = $1 limit 1", [e])).a;
      await q("insert into public.netz_signal_kanal_zustellung (aktion_id, empfaenger, kanal) select id, $1, 'digest' from public.netz_motor_aktionen where id <> $2 and vorgang_id is not null limit 1", [e, a]);
      const r2 = (await eins("select public.netz_signal_kanal_zustellen(false) r")).r;
      expect(r2.digests).toBe(0);
      const r3 = (await eins("select public.netz_signal_kanal_nachliefern() r")).r;
      expect(r3.digests + r3.entfallen).toBeGreaterThan(0);
      expect((await eins("select count(*)::int n from public.netz_signal_kanal_zustellung where kanal = 'digest' and zugestellt_am is null")).n).toBe(0);
    });
  }, 1_800_000);
  it("ticken : AN met le battement, heures calmes de « * » → personne n'est sonné ; AUS ne lit rien", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      const f = await fenster();
      await setze([{ signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: f.drin[0], ruhe_bis: f.drin[1] }]);
      expect((await eins("select public.netz_signal_kanal_ticken() r")).r).toEqual({ lauf: "ruhe" });
      expect((await eins("select public.netz_signal_kanal_digest_bereit() r")).r).toBe(true);
    });
  });
  it("heures calmes « * » (fenêtre qui contient maintenant) : chaque geste qui sonnerait attend la fin (wartet, faellig_ab), rien d'autre ; « keine » d'un type passe outre", async () => {
    const f = await fenster();
    const aus = await imTx(passage);
    const an = await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await setze([{ signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: f.drin[0], ruhe_bis: f.drin[1] }]);
      const r = await passage();
      const ende = (await eins("select public.netz_signal_kanal_ruhe_ende($1, $2, now()) e", f.drin)).e;
      const warten = await q("select id from public.netz_motor_aktionen where zustand = 'wartet' and faellig_ab = $1 and aktion in ('starten', 'weitergeben', 'erinnern')", [ende]);
      return { ...r, warten: warten.length, ende };
    });
    notiere(`[kanal] heures calmes : ${aus.z.sonnt.length} gestes sonnent hors fenêtre → ${an.z.sonnt.length} dedans ; ${an.warten} attendent jusqu'à ${an.ende}`);
    expect(an.z.sonnt).toEqual([]);
    expect(an.warten).toBeGreaterThanOrEqual(aus.z.sonnt.length);
    expect(an.z.zst).toEqual([]);
    // les gestes qui ne sonnent pas (fermetures) : les mêmes
    const nicht = (z) => z.ak.map((x) => JSON.parse(x)).filter((a) => !["starten", "weitergeben", "erinnern"].includes(a.aktion)).map((a) => J(a)).sort();
    expect(nicht(an.z)).toEqual(nicht(aus.z));
    // hors fenêtre : le passage d'hier
    const draussen = await imTx(async () => { await schalter({ [CLE]: "an" }); await setze([{ signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: f.draussen[0], ruhe_bis: f.draussen[1] }]); return passage(); });
    expect(draussen.z).toEqual(aus.z);
    // « keine » pour tous les types qui sonnent : la fenêtre de « * » ne les retient pas
    const typen = await q("select distinct signal s from public.netz_motor_aktionen where signal is not null and signal ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' and signal !~ '[0-9a-f]{8}-'");
    const keine = await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await setze([{ signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: f.drin[0], ruhe_bis: f.drin[1] }, ...typen.map((t) => ({ signal: t.s, kanal: "standard", ruhe: "keine" }))]);
      return passage();
    });
    const mitSignal = (z) => z.sonnt.length;
    expect(mitSignal(keine.z)).toBeGreaterThan(0);
  }, 1_800_000);
  it("le Ja de la Leitung (p_wer = son uuid, ≠ motor) sonne toujours, même sous still « * » et en heures calmes", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      const f = await fenster();
      await setze([{ signal: "*", kanal: "still", ruhe: "fenster", ruhe_von: f.drin[0], ruhe_bis: f.drin[1] }]);
      const kand = await q(`select a.id from public.netz_motor_aktionen a join public.netz_motor_vorgaenge v on v.id = a.vorgang_id
        where a.aktion = 'erinnern' and a.zustand in ('wartet', 'vorgeschlagen') and v.stand = 'offen' order by a.id limit 5`);
      expect(kand.length).toBeGreaterThan(0);
      let geklingelt = 0;
      for (const k of kand) {
        const r = (await eins("select public.netz_motor_ausfuehren($1, $2) r", [k.id, KONTEN.chefin.sub])).r;   // le Ja : p_wer = l'uuid de la Leitung
        if (r === "ausgefuehrt") geklingelt += (await eins("select count(*)::int n from public.notifications where quelle_id = 'netz:motor:' || $1::text", [k.id])).n;
        expect((await eins("select count(*)::int n from public.netz_signal_kanal_zustellung where aktion_id = $1", [k.id])).n).toBe(0);
      }
      expect(geklingelt).toBeGreaterThan(0);
    });
  }, 600_000);
  it("décision M10 pt 20 : une escalade vers la Leitung / la GF (erinnern, palier ≥ 3) sonne toujours, même sous still / digest « * »", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await setze([{ signal: "*", kanal: "still", ruhe: "keine" }]);
      const kand = await q(`select a.id, a.palier from public.netz_motor_aktionen a join public.netz_motor_vorgaenge v on v.id = a.vorgang_id
        where a.aktion = 'erinnern' and a.zustand in ('wartet', 'vorgeschlagen') and v.stand = 'offen' order by a.id limit 6`);
      expect(kand.length).toBeGreaterThan(1);
      // palier forcé dans la transaction annulée : 3 (Leitung) pour la moitié, 1 pour l'autre
      let n3 = 0; let n1 = 0;
      for (const [i, k] of kand.entries()) {
        const p = i % 2 === 0 ? 3 : 1;
        await q("update public.netz_motor_aktionen set palier = $2, stufe = 3 where id = $1", [k.id, p]);
        await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) select 'ablauf', ablauf_id, 'erinnern', 3 from public.netz_motor_aktionen where id = $1 on conflict do nothing", [k.id]);
        const r = (await eins("select public.netz_motor_ausfuehren($1, 'motor') r", [k.id])).r;
        if (r !== "ausgefuehrt") continue;
        const gl = (await eins("select count(*)::int n from public.notifications where quelle_id = 'netz:motor:' || $1::text", [k.id])).n;
        const zs = (await eins("select count(*)::int n from public.netz_signal_kanal_zustellung where aktion_id = $1", [k.id])).n;
        if (p === 3) { expect([gl > 0, zs], k.id).toEqual([true, 0]); n3 += 1; } else { expect([gl, zs > 0], k.id).toEqual([0, true]); n1 += 1; }
      }
      expect(n3).toBeGreaterThan(0);
      expect(n1).toBeGreaterThan(0);
    });
  }, 600_000);
  it("paie : aucun niveau lu ni écrit par les fonctions du lot ; aucune table de paie ; 0 DELETE", async () => {
    const src = (await q(`select p.prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'netz_signal_kanal%'`)).map((x) => x.s).join("\n");
    expect(src).not.toMatch(/netz_motor_stufen|lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(MIG.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b/i);
  });
});

describe("③ droits (clé AN)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil, inactif : 42501 — rien n'écrit ; anon : pas d'accès", async () => {
    expect(await als("chefin", "select public.netz_signal_kanal_lesen() r")).toMatchObject({ kanaele: [], liste: [], digest: { stunde: 7, bereit: false, offen: 0 },
      grenzen: { max_glocken_pro_empfaenger_tag: 50, max_glocken_pro_lauf: 200 } });   // lus du réglage du monde du banc, jamais écrits
    const vor = await stand();
    for (const k of ["verwaltung", "einsatzleiter", "lohn", "teamleiter", "ma", "ohne", "inaktiv"]) {
      expect(await anwenden(k, { art: "signal_kanal", signal: "*", kanal: "still", ruhe: "keine" }), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_signal_kanal_zurueck(1, 'zurück bitte') r"), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_signal_kanal_lesen() r"), k).toMatch(/^42501 /);
    }
    expect(await stand()).toEqual(vor);
    await db.exec("begin");
    try {
      await db.exec("set local role anon");
      await expect(db.query("select public.netz_signal_kanal_lesen()")).rejects.toMatchObject({ code: "42501" });
    } finally { await db.exec("rollback"); }
    for (const t of TABELLEN) for (const k of ["chefin", "ma"]) expect(await als(k, `select count(*) r from public.${t}`), `${t} ${k}`).toMatch(/^42501 /);
    for (const f of ["netz_signal_kanal_ticken()", "netz_signal_kanal_nachliefern()", "netz_signal_kanal_zustellen(true)"]) {
      expect(await als("chefin", `select public.${f} r`), f).toMatch(/^42501 /);
    }
  });
});

describe("④ Übernehmen, versions, Zurücksetzen (clé AN, Leitung)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("sans simulation : 55000 ; simulation d'une autre sorte / sans dates / trop longue : 55000 ; rien n'écrit", async () => {
    const vor = await stand();
    const e = { art: "signal_kanal", signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6 };
    expect(await anwenden("chefin", e, { ergebnis: null })).toMatch(/^55000 .*Simulation/);
    expect(await anwenden("chefin", e, { ergebnis: { ...ERG, art: "signal_schwelle" } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", e, { ergebnis: { ...ERG, von: "gestern" } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", e, { ergebnis: { ...ERG, lang: "x".repeat(4100) } })).toMatch(/^55000 /);
    expect(await stand()).toEqual(vor);
  });
  it("forme fermée : signal (pseudonyme, uuid, vide), canal, heures calmes, champ inconnu, « standard » pour « * », motif court, inchangé : 22023 ; rien n'écrit", async () => {
    const vor = await stand();
    const g = { art: "signal_kanal", kanal: "glocke", ruhe: "keine" };
    for (const s of ["glocke:pt_0123456789ab", "glocke:00000000-0000-4000-8000-000000000001", "", "Glocke:x", "x"]) expect(await anwenden("chefin", { ...g, signal: s }), s).toMatch(/^22023 /);
    for (const k of ["laut", "", null, 1]) expect(await anwenden("chefin", { ...g, signal: "*", kanal: k }), String(k)).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, signal: "*", kanal: "standard" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, signal: "*", ruhe: "standard" })).toMatch(/^22023 /);
    for (const [v, b] of [[22, 22], [-1, 6], [22, 24], [22.5, 6], ["22", 6], [null, 6]]) {
      expect(await anwenden("chefin", { ...g, signal: "*", ruhe: "fenster", ruhe_von: v, ruhe_bis: b }), `${v}-${b}`).toMatch(/^22023 /);
    }
    expect(await anwenden("chefin", { ...g, signal: "*", ruhe: "keine", ruhe_von: 22 })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, signal: "*", ablauf_id: "x" })).toMatch(/^22023 /);
    for (const x of [{ digest_stunde: 24 }, { digest_stunde: 6.5 }, { digest_stunde: "6" }, { wochenende: "ja" }]) expect(await anwenden("chefin", { ...g, signal: "*", ...x }), J(x)).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, signal: "glocke:typ_vor", wochenende: true })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, signal: "glocke:typ_vor", digest_stunde: 6 })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, art: "signal_schwelle", signal: "*" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, signal: "*", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6 }, { grund: "x" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...g, signal: "*" })).toMatch(/^22023 Keine Änderung/);   // « * » : glocke, keine = déjà en vigueur
    expect(await anwenden("chefin", { ...g, signal: "glocke:typ_vor", kanal: "standard", ruhe: "standard" })).toMatch(/^22023 Keine Änderung/);
    expect(await stand()).toEqual(vor);
  });
  it("digest sans battement : 55000 (« Sammelmeldung nicht bereit ») ; avec battement : accepté", async () => {
    const e = { art: "signal_kanal", signal: "glocke:typ_vor", kanal: "digest", ruhe: "standard" };
    expect(await anwenden("chefin", e)).toMatch(/^55000 Sammelmeldung/);
    await imTx(async () => {
      await takt();
      expect(await alsIn("chefin", "select public.netz_signal_kanal_anwenden($1::jsonb, 'Morgens gesammelt', 0, $2::jsonb) r", [J(e), J(ERG)])).toMatchObject({ version: 1, kanal: "digest" });
    });
  });
  it("Übernehmen : version 1, l'état en vigueur ; version lue périmée : PT409 ; Zurücksetzen : version neuve, l'avant revient ; deux fois : PT409 ; « gilt »", async () => {
    const st0 = await stand();
    const e = { art: "signal_kanal", signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6 };
    expect(await anwenden("chefin", e, { stand: 0 })).toEqual({ version: 1, signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6, digest_stunde: 7, wochenende: false });
    expect(await anwenden("chefin", { ...e, kanal: "still" }, { stand: 0 })).toMatch(/^PT409 /);
    expect(await anwenden("chefin", { ...e, kanal: "still" }, { stand: 1 })).toMatchObject({ version: 2, kanal: "still" });
    const typ = { art: "signal_kanal", signal: "glocke:typ_vor", kanal: "glocke", ruhe: "keine" };
    expect(await anwenden("chefin", typ, { stand: 0 })).toMatchObject({ version: 3, signal: "glocke:typ_vor", digest_stunde: null, wochenende: null });
    let l = await als("chefin", "select public.netz_signal_kanal_lesen() r");
    expect(l.kanaele.map((k) => [k.signal, k.kanal, k.ruhe, k.ruhe_von, k.ruhe_bis, k.version])).toEqual([["*", "still", "fenster", 22, 6, 2], ["glocke:typ_vor", "glocke", "keine", null, null, 3]]);
    expect(l.liste.map((v) => [v.version, v.art, v.signal, v.alt.kanal, v.neu.kanal, v.von_ich, v.gilt])).toEqual([
      [3, "anwenden", "glocke:typ_vor", "standard", "glocke", true, true], [2, "anwenden", "*", "glocke", "still", true, true], [1, "anwenden", "*", "glocke", "glocke", true, false]]);
    expect(l.liste[2].ergebnis).toEqual(ERG);
    expect(await als("chefin", "select public.netz_signal_kanal_zurueck(1, 'zurück') r")).toMatch(/^PT409 /);
    expect(await als("chefin", "select public.netz_signal_kanal_zurueck(2, 'doch läuten') r")).toEqual({ version: 4, signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6, digest_stunde: 7, wochenende: false });
    expect(await als("chefin", "select public.netz_signal_kanal_zurueck(2, 'doch läuten') r")).toMatch(/^PT409 /);
    expect(await als("chefin", "select public.netz_signal_kanal_zurueck(4, 'x') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_signal_kanal_zurueck(99, 'nicht da') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_signal_kanal_zurueck(3, 'wie alle') r")).toMatchObject({ version: 5, signal: "glocke:typ_vor", kanal: "standard", ruhe: "standard" });
    l = await als("chefin", "select public.netz_signal_kanal_lesen() r");
    expect(l.liste.map((v) => [v.version, v.art, v.zurueck_auf, v.gilt])).toEqual([[5, "zurueck", 3, true], [4, "zurueck", 2, true], [3, "anwenden", null, false], [2, "anwenden", null, false], [1, "anwenden", null, false]]);
    // aucun niveau, aucun geste, aucune Glocke touchés
    const st1 = await stand();
    expect([st1.st, st1.a, st1.n, st1.z]).toEqual([st0.st, st0.a, st0.n, st0.z]);
    expect((await als("master", "select public.netz_signal_kanal_lesen() r")).liste?.[0]?.von_ich ?? "kein Leitungsprofil").not.toBe(true);
  });
});

describe("⑤ objets et inverse", () => {
  it("definer, search_path vide ; RPC : authenticated + service_role, jamais anon ; internes : service_role seul ; RLS, tables fermées, classe system", async () => {
    for (const f of [...FUNKTIONEN, "netz_motor_ausfuehren(uuid,text)"]) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr
        from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r.d, f).toBe(true);
      expect(r.c, f).toEqual(["search_path=\"\""]);
      expect(r.an, f).toBe(false);
      expect(r.sr, f).toBe(true);
      expect(r.au, f).toBe(/anwenden\(jsonb|zurueck|lesen/.test(f));
    }
    for (const t of TABELLEN) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', c.oid, 'select') an, has_table_privilege('authenticated', c.oid, 'select') au,
        has_table_privilege('service_role', c.oid, 'delete') del, (select klasse from public.tabellen_klassen where tabelle = $1) k
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, an: false, au: false, del: false, k: "system" });
    }
  });
  it("inverse : refus 55000 sous la clé et tant qu'un Hinweis attend ; aller → retour (moteur d'hier à l'octet, fonctions parties, tables restées) → re-aller", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    await db.exec("begin");
    try {
      await q("insert into public.netz_signal_kanal_zustellung (aktion_id, empfaenger, kanal) select id, $1, 'digest' from public.netz_motor_aktionen limit 1", [KONTEN.verwaltung.sub]);
      await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    } finally { await db.exec("rollback"); }
    const body = async () => (await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ausfuehren(uuid,text)'::regprocedure")).s;
    await imTx(async () => {
      expect(await body()).toBe(korpus(lies("supabase/migrations/20261202000400_netz_perf_lauf.sql"), "netz_motor_ausfuehren"));
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).toBe(null);
      for (const t of TABELLEN) expect((await eins("select to_regclass($1) r", [`public.${t}`])).r, t).toBe(t);
      await db.exec(MIG);   // re-aller (rejouable)
      expect(await body()).toBe(korpus(MIG, "netz_motor_ausfuehren"));
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).not.toBe(null);
    }, { basis: true });
    expect(INV.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|drop table/i);
  }, 300_000);
});

describe("⑥ temps", () => {
  it("le passage du moteur au volume : base / AUS / AN (still « * » + heures calmes d'un type) — mesuré ; AN < base + 1 s ; chaque RPC < 1 s", async () => {
    const f = await fenster();
    const tick = (an) => zeit(async () => {
      await q("begin");
      try {
        if (an) { await schalter({ [CLE]: "an" }); await setze([{ signal: "*", kanal: "still", ruhe: "keine" }, { signal: "glocke:typ_vor", kanal: "glocke", ruhe: "fenster", ruhe_von: f.drin[0], ruhe_bis: f.drin[1] }]); }
        await q("select public.netz_motor_ticken()");
      } finally { await q("rollback"); }
    });
    const basis = await zeit(async () => { await q("begin"); try { await db.exec(INV); await q("select public.netz_motor_ticken()"); } finally { await q("rollback"); } });
    const aus = await tick(false);
    const an = await tick(true);
    await schalter({ [CLE]: "an" });
    const rpc = {
      lesen: await zeit(() => als("chefin", "select public.netz_signal_kanal_lesen() r"), 3),
      anwenden: await zeit(async () => { await db.exec("begin"); try { await alsIn("chefin", "select public.netz_signal_kanal_anwenden($1::jsonb, 'Messung', 0, $2::jsonb) r", [J({ art: "signal_kanal", signal: "glocke:t6b_messung", kanal: "still", ruhe: "standard" }), J(ERG)]); } finally { await db.exec("rollback"); } }, 3),
      ticken: await zeit(async () => { await db.exec("begin"); try { await q("select public.netz_signal_kanal_ticken()"); } finally { await db.exec("rollback"); } }, 3),
    };
    await ohne(CLE);
    notiere(`[kanal] passage au volume (ms, meilleur de 2) : base ${basis} · AUS ${aus} · AN ${an} ; RPC ${J(rpc)}`);
    expect(an).toBeLessThan(basis + 1000);
    expect(aus).toBeLessThan(basis + 1000);
    for (const [k, ms] of Object.entries(rpc)) expect(ms, k).toBeLessThan(1000);
  }, 1_800_000);
});
