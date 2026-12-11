// ============================================================
//  M10 (04.12) — 20261204100000 : DIE SCHWELLE EINES SIGNALS (lot S ; clé zwilling:signal_schwelle_1204, AUS).
//  Monde : toutes les migrations + _netz-volumen.js (le volume des bancs netz-perf : 500 dossiers suivis, 13 Abläufe, 3 mois,
//  20 000 cloches, mode réel). DONNÉES INVENTÉES, aucune personne. La BASE (hier) = l'inverse joué dans une transaction annulée.
//   ① AUS : les 3 RPC 55000 avant toute lecture (Leitung et Mitarbeiter), RIEN n'écrit ; la porte du moteur = le corps de
//      20261202000400 + le seul bloc du lot S (md5 du prosrc sans le bloc = hier) ; un PASSAGE du moteur au volume, une
//      Schwelle posée dans la table, clé absente = le passage de la base (gestes, étapes, cloches, compteurs) ;
//      netz_vorschlaege_folgen (niveau 3) : idem
//   ② AN : la Schwelle retient le départ automatique (moteur ⓔ, niveau 2 ; folgen ⓓ, niveau 3) d'une proposition trop jeune —
//      rien d'autre ne change ; l'âge atteint : le départ a lieu ; le signal parti avant : le moteur ferme (signal_weg) ;
//      niveau 1, fermetures, Ja de la Leitung : intacts ; paie : aucun niveau touché
//   ③ droits : Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil : 42501 — et rien n'écrit
//   ④ Übernehmen : sans simulation 55000 ; version changée PT409 ; forme fermée (type, heures, inchangé) 22023 ; versions ;
//      Zurücksetzen en un clic, deux fois : PT409 ; « gilt »
//   ⑤ objets (definer, search_path '', droits, RLS) ; inverse : refus sous la clé, aller → retour → re-aller ; 0 DELETE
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
const CLE = "zwilling:signal_schwelle_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204100000_netz_signal_schwelle.sql");
const INV = lies("supabase/rollback/20261204100000_netz_signal_schwelle_inverse.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const FUNKTIONEN = ["netz_signal_schwelle_an()", "netz_signal_schwelle_leitung()", "netz_signal_schwelle_von(text)",
  "netz_signal_schwelle_anwenden(jsonb,text,integer,jsonb)", "netz_signal_schwelle_zurueck(integer,text)", "netz_signal_schwellen_lesen()"];
const ALT_SIG = "glocke:typ_vor";   // 20 propositions ouvertes, nées il y a 1 h (_netz-volumen.js, kanten)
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
/** un appel au nom d'un compte DANS la transaction en cours (rôle rendu après) */
async function alsIn(k, sql, p) {
  await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
  await q("set local role authenticated");
  try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } finally { await q("reset role"); }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
/** fn() dans une transaction annulée ; basis = sous le corps d'hier (l'inverse joué) */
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
/** l'état du moteur sans uuid tiré pendant le passage ni horodatage absolu (comme netz-perf-1202) */
async function zustand() {
  const r = async (sql) => (await q(sql)).map((x) => x.j);
  const passe = [(await eins("select to_jsonb(letzter_lauf) t from public.netz_motor_uhr")).t, (await eins("select to_jsonb(now()) t")).t];   // l'heure du passage, l'heure de la transaction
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
  };
}
const passage = async () => { const r = (await eins("select public.netz_motor_ticken() r")).r; return { ende: r, z: await zustand() }; };
const folgen = async () => { const r = (await eins("select public.netz_vorschlaege_folgen() r")).r; return { ende: { ...r, dauer_ms: undefined }, z: await zustand() }; };
const starts = (z) => z.ak.map((x) => JSON.parse(x)).filter((a) => a.aktion === "starten" && /^(sim:)?starten:vorschlag:/.test(a.schluessel));
const ERG = { von: "2026-11-06", stichtag: "2026-12-04", art: "signal_schwelle", starts_alt: 5, starts_neu: 2, vermieden: 3 };
const anwenden = (k, entwurf, { grund = "Fehlstarts vermeiden", stand = 0, ergebnis } = {}) =>
  als(k, "select public.netz_signal_schwelle_anwenden($1::jsonb, $2, $3, $4::jsonb) r", [J(entwurf), grund, stand, ergebnis === undefined ? J(ERG) : ergebnis === null ? null : J(ergebnis)]);
const stand = async () => eins(`select (select count(*) from public.netz_signal_schwelle_versionen)::int v,
  (select md5(coalesce(string_agg(signal || stunden || version, '|' order by signal), '')) from public.netz_signal_schwellen) s,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) st,
  (select count(*) from public.netz_motor_aktionen)::int a`);

// rot-m (11.12, PIN) : 20261208034000/034100 exigent 201990 et 20261207210500, absentes de ce monde — laissées dehors elles aussi (comme 162200f00f).
beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201990_netz_schritt_ende_greffe.sql"] });   // M10-A16c (04.12, décision M10 108) : le monde du lot — 201990 (T1-greffe) repose netz_motor_aktion_anlegen après 100000 ; l'inverse de ce lot refuse désormais 55000 tant que ces lignes de l'intégration 6 sont là (prouvé par a16c-inverse-gardes-1204-pglite) (hier : toutes les migrations)   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
  vol = await netzVolumen(db);
  // les départs depuis une Glocke : niveau 2 (automatique avec Einspruch) sur les signaux des propositions ouvertes ; plafond de
  // gestes large (un départ retenu ne libère pas de place pour un autre geste : la différence reste lisible) ; stufe_max 3
  await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
    select 'signal', 'glocke:glocke_typ_' || g, 'starten', 2 from generate_series(0, 6) g
    union all select 'signal', $1, 'starten', 2 on conflict do nothing`, [ALT_SIG]);
  await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "stufe_max": 3}'::jsonb where id = 1`);
  notiere(`[schwelle] volume ${J(vol)}`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : hier à l'octet", () => {
  it("clé absente / « aus » / « AN » : 55000 avant toute lecture pour les 3 RPC (Leitung ET Mitarbeiter), RIEN n'écrit", async () => {
    const vor = await stand();
    for (const w of [undefined, "aus", "AN", "true"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect(await anwenden("chefin", { art: "signal_schwelle", signal: ALT_SIG, wert: 4 }), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_signal_schwelle_zurueck(1, 'zurück bitte') r"), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_signal_schwellen_lesen() r"), String(w)).toMatch(/^55000 /);
      expect(await als("ma", "select public.netz_signal_schwellen_lesen() r"), String(w)).toMatch(/^55000 /);   // la clé AVANT le droit
    }
    await ohne(CLE);
    expect(await stand()).toEqual(vor);
  });
  it("la porte du moteur : prosrc = le corps de 20261202000400 + le SEUL bloc du lot S (md5 sans le bloc = hier)", async () => {
    const hier = korpus(lies("supabase/migrations/20261202000400_netz_perf_lauf.sql"), "netz_motor_aktion_anlegen");
    const jetzt = (await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_aktion_anlegen(text,text,uuid,uuid,text,integer,text,text,integer,text,boolean)'::regprocedure")).s;
    expect(jetzt).toBe(korpus(MIG, "netz_motor_aktion_anlegen"));
    const bloc = jetzt.match(/\n {2}v_sw int;[^\n]*|\n {2}if p_aktion = 'starten' and p_vorschlag is not null[\s\S]*?end if; {3}-- M10 \(04\.12\) lot S \(fin\)/g);
    expect(bloc).toHaveLength(2);
    expect(md5(bloc.reduce((s, b) => s.replace(b, ""), jetzt))).toBe(md5(hier));
    // le bloc ne s'ouvre que sous la clé : sa première lecture est netz_signal_schwelle_an(), derrière des tests sans lecture
    expect(bloc[1]).toMatch(/^\n {2}if p_aktion = 'starten' and p_vorschlag is not null and p_signal is not null and v_stufe >= 2 then[^\n]*\n {4}if public\.netz_signal_schwelle_an\(\) then/);
    // les 3 autres fonctions du moteur qui appellent la porte ne sont pas redéfinies
    expect(MIG.match(/create or replace function public\.netz_motor_/g)).toHaveLength(1);
  });
  it("un passage du moteur au volume, Schwellen POSÉES dans la table, clé absente = le passage de la base (gestes, étapes, cloches, propositions)", async () => {
    await q(`insert into public.netz_signal_schwellen (signal, stunden, version) select 'glocke:glocke_typ_' || g, 168, 1 from generate_series(0, 6) g
      union all select $1, 168, 1`, [ALT_SIG]);
    try {
      const neu = await imTx(passage);
      const alt = await imTx(passage, { basis: true });
      notiere(`[schwelle] passage AUS : ${J(neu.ende)} ; départs depuis une proposition : ${starts(neu.z).length}`);
      expect(neu.ende).toEqual(alt.ende);
      expect(neu.z).toEqual(alt.z);
      expect(starts(neu.z).length).toBeGreaterThan(5);   // la paire porte : des départs automatiques ont bien eu lieu
    } finally { await q("delete from public.netz_signal_schwellen"); }   // banc : la table de ce lot remise à vide (hors migration)
  }, 1_800_000);
  it("netz_vorschlaege_folgen (niveau 3) : clé absente = la base", async () => {
    await q(`insert into public.netz_signal_schwellen (signal, stunden, version) values ($1, 168, 1)`, [ALT_SIG]);
    try {
      const lauf = async () => { await schalter({ "netz:vorschlaege_folgen_1202": "an" }); await q("update public.netz_motor_stufen set stufe = 3 where art = 'signal' and element = $1", [ALT_SIG]); return folgen(); };
      const neu = await imTx(lauf);
      const alt = await imTx(lauf, { basis: true });
      expect(neu.ende).toEqual(alt.ende);
      expect(neu.z).toEqual(alt.z);
      expect(neu.ende.gestartet).toBeGreaterThan(0);
    } finally { await q("delete from public.netz_signal_schwellen"); }
  }, 600_000);
});

describe("② AN : la Schwelle retient le départ d'une proposition trop jeune — rien d'autre", () => {
  it("moteur ⓔ (niveau 2) : Schwelle 2 h sur glocke:typ_vor (nées il y a 1 h) et 48 h sur glocke_typ_* : seuls les départs trop jeunes manquent", async () => {
    const aus = await imTx(passage);
    const an = await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await q(`insert into public.netz_signal_schwellen (signal, stunden, version) select 'glocke:glocke_typ_' || g, 48, 1 from generate_series(0, 6) g
        union all select $1, 2, 1`, [ALT_SIG]);
      const jung = new Set((await q(`select id from public.tagesbericht_netz_vorschlaege where stand = 'offen'
        and ((quelle = $1 and erstellt_am > now() - interval '2 hours') or (quelle like 'glocke:glocke_typ_%' and erstellt_am > now() - interval '48 hours'))`, [ALT_SIG])).map((x) => x.id));
      return { ...(await passage()), jung };
    });
    const sa = starts(aus.z); const sn = starts(an.z);
    const fehlt = sa.filter((a) => !sn.some((b) => b.schluessel === a.schluessel));
    notiere(`[schwelle] AN : départs ${sa.length} → ${sn.length} ; retenus ${fehlt.length} (trop jeunes ${an.jung.size})`);
    expect(an.jung.size).toBeGreaterThanOrEqual(20);
    expect(fehlt.length).toBeGreaterThan(0);
    for (const a of fehlt) expect(an.jung.has(a.vorschlag_id), a.schluessel).toBe(true);   // retenu ⇒ trop jeune
    for (const b of sn) expect(an.jung.has(b.vorschlag_id), b.schluessel).toBe(false);      // trop jeune ⇒ jamais démarré
    // le reste du passage est le même, au geste près (les départs retenus ôtés)
    const ohneFehlt = (z) => z.ak.filter((x) => !fehlt.some((a) => JSON.parse(x).schluessel === a.schluessel));
    expect(ohneFehlt(an.z)).toEqual(ohneFehlt(aus.z));
    expect(an.z.vg).toEqual(aus.z.vg);
    expect(an.z.gl).toEqual(aus.z.gl);
    expect(an.ende.neu).toBe(aus.ende.neu - fehlt.length);
  }, 1_800_000);
  it("l'âge atteint : le départ a lieu ; le signal parti avant : fermé (signal_weg), jamais démarré ; niveau 1 et fermetures intacts", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await q(`insert into public.netz_signal_schwellen (signal, stunden, version) values ($1, 2, 1)`, [ALT_SIG]);
      const vs = (await q("select id, anlass from public.tagesbericht_netz_vorschlaege where quelle = $1 and stand = 'offen' order by id", [ALT_SIG]));
      const gesten = async () => q("select aktion, vorschlag_id, grund, stufe from public.netz_motor_aktionen where vorschlag_id = any($1::uuid[])", [vs.map((v) => v.id)]);
      expect(await gesten()).toEqual([]);
      // la porte elle-même : trop jeune → null ; un geste de niveau 1 (simulation de proposition) et une fermeture : créés
      const porte = (aktion, id, sim = false) => eins(`select public.netz_motor_aktion_anlegen('banc:' || $1 || ':' || $2::text, $1, null, $2::uuid, $3, 1, 'x', $4, null, null, $5) r`,
        [aktion, id, "ablauf_02", ALT_SIG, sim]);
      expect((await porte("starten", vs[0].id)).r).toBe(null);
      expect((await porte("schliessen", vs[0].id)).r).not.toBe(null);
      await q("update public.netz_motor_stufen set stufe = 1 where art = 'signal' and element = $1", [ALT_SIG]);
      expect((await porte("starten", vs[1].id)).r).not.toBe(null);   // niveau 1 : la Schwelle ne touche pas une proposition
      await q("update public.netz_motor_stufen set stufe = 2 where art = 'signal' and element = $1", [ALT_SIG]);
      await q("delete from public.netz_motor_aktionen where schluessel like 'banc:%'");   // banc : les gestes de la porte ôtés
      // un passage à 1 h : aucune n'est démarrée ; celles dont le signal est parti sont fermées (signal_weg), comme hier
      await passage();
      const g1 = await gesten();
      expect(g1.filter((x) => x.aktion === "starten")).toEqual([]);
      expect(g1.every((x) => x.aktion === "schliessen" && x.grund === "signal_weg")).toBe(true);
      // 3 h plus tard (la naissance reculée) : le passage démarre toutes les autres — une seule fois chacune
      await q("update public.tagesbericht_netz_vorschlaege set erstellt_am = erstellt_am - interval '2 hours' where quelle = $1", [ALT_SIG]);
      await passage();
      const g = await gesten();
      const zu = new Set(g1.map((x) => x.vorschlag_id));
      for (const v of vs) expect(g.filter((x) => x.vorschlag_id === v.id).map((x) => x.aktion), v.anlass).toEqual([zu.has(v.id) ? "schliessen" : "starten"]);
      expect(g.filter((x) => x.aktion === "starten").length).toBeGreaterThan(0);
      notiere(`[schwelle] typ_vor : ${zu.size} fermées (signal parti) sans départ, ${vs.length - zu.size} démarrées après la Wartezeit`);
      expect(g.filter((x) => x.aktion === "starten").every((x) => x.stufe === 2)).toBe(true);   // jamais un niveau de plus
    });
  }, 600_000);
  it("netz_vorschlaege_folgen (niveau 3) : trop jeune → « bleibt », rien de démarré ; l'âge atteint → démarré", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an", "netz:vorschlaege_folgen_1202": "an" });
      await q("update public.netz_motor_stufen set stufe = 3 where art = 'signal' and element = $1", [ALT_SIG]);
      await q(`insert into public.netz_signal_schwellen (signal, stunden, version) values ($1, 2, 1)`, [ALT_SIG]);
      const ids = (await q("select id from public.tagesbericht_netz_vorschlaege where quelle = $1 and stand = 'offen'", [ALT_SIG])).map((x) => x.id);
      const r1 = (await eins("select public.netz_vorschlaege_folgen() r")).r;
      expect(r1.bleibt).toBeGreaterThanOrEqual(ids.length);
      expect((await eins("select count(*)::int n from public.netz_motor_aktionen where vorschlag_id = any($1::uuid[])", [ids])).n).toBe(0);
      await q("update public.tagesbericht_netz_vorschlaege set erstellt_am = erstellt_am - interval '2 hours' where quelle = $1", [ALT_SIG]);
      await q("update public.tagesbericht_netz_vorschlaege set folgen_geprueft_am = null where quelle = $1", [ALT_SIG]);
      const r2 = (await eins("select public.netz_vorschlaege_folgen() r")).r;
      expect(r2.gestartet).toBeGreaterThan(0);
      const st = await q("select stufe from public.netz_motor_aktionen where aktion = 'starten' and vorschlag_id = any($1::uuid[])", [ids]);
      expect(st.length).toBe(r2.gestartet);
      expect(st.every((x) => x.stufe === 3)).toBe(true);
    });
  }, 600_000);
  it("paie : une ligne de niveau paie reste ≤ 1 ; la Schwelle n'écrit ni ne lit aucun niveau", async () => {
    const src = (await q(`select p.prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'netz_signal_schwelle%'`)).map((x) => x.s).join("\n");
    expect(src).not.toMatch(/netz_motor_stufen|lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(MIG.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b/i);
  });
});

describe("③ droits (clé AN)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil : 42501 — rien n'écrit ; anon : pas d'accès", async () => {
    expect(await als("chefin", "select public.netz_signal_schwellen_lesen() r")).toMatchObject({ max_stunden: 168, schwellen: [], liste: [] });
    const vor = await stand();
    for (const k of ["verwaltung", "einsatzleiter", "lohn", "teamleiter", "ma", "ohne", "inaktiv"]) {
      expect(await anwenden(k, { art: "signal_schwelle", signal: ALT_SIG, wert: 4 }), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_signal_schwelle_zurueck(1, 'zurück bitte') r"), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_signal_schwellen_lesen() r"), k).toMatch(/^42501 /);
    }
    expect(await stand()).toEqual(vor);
    await db.exec("begin");
    try {
      await db.exec("set local role anon");
      await expect(db.query("select public.netz_signal_schwellen_lesen()")).rejects.toMatchObject({ code: "42501" });
    } finally { await db.exec("rollback"); }
    for (const t of ["netz_signal_schwellen", "netz_signal_schwelle_versionen"]) {
      for (const k of ["chefin", "ma"]) expect(await als(k, `select count(*) r from public.${t}`), `${t} ${k}`).toMatch(/^42501 /);
    }
  });
});

describe("④ Übernehmen, versions, Zurücksetzen (clé AN, Leitung)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("sans simulation : 55000 ; simulation d'une autre sorte / sans dates / trop longue : 55000 ; rien n'écrit", async () => {
    const vor = await stand();
    const e = { art: "signal_schwelle", signal: ALT_SIG, wert: 4 };
    expect(await anwenden("chefin", e, { ergebnis: null })).toMatch(/^55000 .*Simulation/);
    expect(await anwenden("chefin", e, { ergebnis: { ...ERG, art: "frist" } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", e, { ergebnis: { ...ERG, von: "gestern" } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", e, { ergebnis: { ...ERG, lang: "x".repeat(4100) } })).toMatch(/^55000 /);
    expect(await stand()).toEqual(vor);
  });
  it("forme fermée : types refusés, heures hors 0–168 / non entières, champ inconnu, motif court : 22023 ; rien n'écrit", async () => {
    const vor = await stand();
    for (const s of ["kalender:monatlich", "schritt:a#1", "kette:x", "ende:x", "frist:x", "regel:x", "glocke:pt_0123456789ab", "glocke:00000000-0000-4000-8000-000000000001", ""]) {
      expect(await anwenden("chefin", { art: "signal_schwelle", signal: s, wert: 4 }), s).toMatch(/^22023 /);
    }
    for (const w of [-1, 169, 1.5, "4", null]) expect(await anwenden("chefin", { art: "signal_schwelle", signal: ALT_SIG, wert: w }), String(w)).toMatch(/^22023 /);
    expect(await anwenden("chefin", { art: "signal_schwelle", signal: ALT_SIG, wert: 4, ablauf_id: "x" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { art: "frist", signal: ALT_SIG, wert: 4 })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { art: "signal_schwelle", signal: ALT_SIG, wert: 4 }, { grund: "x" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { art: "signal_schwelle", signal: ALT_SIG, wert: 0 })).toMatch(/^22023 Keine Änderung/);   // 0 = déjà en vigueur
    expect(await stand()).toEqual(vor);
  });
  it("Übernehmen : version 1, l'état en vigueur ; version lue périmée : PT409 ; Zurücksetzen : version neuve, l'avant revient ; deux fois : PT409 ; « gilt »", async () => {
    const e = { art: "signal_schwelle", signal: ALT_SIG, wert: 4, quelle: "lernen" };
    const st0 = await stand();
    expect(await anwenden("chefin", e, { stand: 0 })).toEqual({ version: 1, signal: ALT_SIG, stunden: 4 });
    expect(await eins("select stunden, version from public.netz_signal_schwellen where signal = $1", [ALT_SIG])).toEqual({ stunden: 4, version: 1 });
    expect(await anwenden("chefin", { ...e, wert: 6 }, { stand: 0 })).toMatch(/^PT409 /);   // lue avant la version 1
    expect(await anwenden("chefin", { ...e, wert: 6 }, { stand: 1 })).toEqual({ version: 2, signal: ALT_SIG, stunden: 6 });
    let l = await als("chefin", "select public.netz_signal_schwellen_lesen() r");
    expect(l.schwellen).toEqual([{ signal: ALT_SIG, stunden: 6, version: 2 }]);
    expect(l.liste.map((v) => [v.version, v.art, v.alt, v.neu, v.quelle, v.von_ich, v.gilt])).toEqual([[2, "anwenden", 4, 6, "lernen", true, true], [1, "anwenden", 0, 4, "lernen", true, false]]);
    expect(l.liste[0].ergebnis).toEqual(ERG);
    expect(await als("chefin", "select public.netz_signal_schwelle_zurueck(1, 'zurück') r")).toMatch(/^PT409 /);   // n'est plus celle qui vaut
    expect(await als("chefin", "select public.netz_signal_schwelle_zurueck(2, 'zu lang gewartet') r")).toEqual({ version: 3, signal: ALT_SIG, stunden: 4 });
    expect(await als("chefin", "select public.netz_signal_schwelle_zurueck(2, 'zu lang gewartet') r")).toMatch(/^PT409 /);
    expect(await als("chefin", "select public.netz_signal_schwelle_zurueck(3, 'x') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_signal_schwelle_zurueck(99, 'nicht da') r")).toMatch(/^22023 /);
    l = await als("chefin", "select public.netz_signal_schwellen_lesen() r");
    expect(l.liste.map((v) => [v.version, v.art, v.alt, v.neu, v.zurueck_auf, v.gilt])).toEqual([[3, "zurueck", 6, 4, 2, true], [2, "anwenden", 4, 6, null, false], [1, "anwenden", 0, 4, null, false]]);
    expect(await als("chefin", "select public.netz_signal_schwelle_zurueck(3, 'ganz zurück') r")).toEqual({ version: 4, signal: ALT_SIG, stunden: 6 });
    // aucune ligne de niveau, aucun geste touché
    const st1 = await stand();
    expect([st1.st, st1.a]).toEqual([st0.st, st0.a]);
    // un autre compte Leitung voit « von_ich » faux
    expect((await als("master", "select public.netz_signal_schwellen_lesen() r")).liste?.[0]?.von_ich ?? "kein Leitungsprofil").not.toBe(true);
  });
});

describe("⑤ objets et inverse", () => {
  it("definer, search_path vide ; RPC : authenticated + service_role, jamais anon ; internes : service_role seul ; RLS, tables fermées", async () => {
    for (const f of [...FUNKTIONEN, "netz_motor_aktion_anlegen(text,text,uuid,uuid,text,integer,text,text,integer,text,boolean)"]) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr
        from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r.d, f).toBe(true);
      expect(r.c, f).toEqual(["search_path=\"\""]);
      expect(r.an, f).toBe(false);
      expect(r.sr, f).toBe(true);
      expect(r.au, f).toBe(/anwenden\(jsonb|zurueck|lesen/.test(f));
    }
    for (const t of ["netz_signal_schwellen", "netz_signal_schwelle_versionen"]) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', c.oid, 'select') an, has_table_privilege('authenticated', c.oid, 'select') au,
        has_table_privilege('service_role', c.oid, 'delete') del, (select klasse from public.tabellen_klassen where tabelle = $1) k
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, an: false, au: false, del: false, k: "system" });
    }
  });
  it("inverse : refus 55000 sous la clé ; aller → retour (porte d'hier à l'octet, fonctions parties, tables restées) → re-aller", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    const body = async () => (await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_aktion_anlegen(text,text,uuid,uuid,text,integer,text,text,integer,text,boolean)'::regprocedure")).s;
    const verlaufBody = async () => (await eins("select prosrc s from pg_proc where oid = 'public.netz_zwilling_verlauf(integer)'::regprocedure")).s;   // M10 (04.12) lot S-2 (hier : —)
    await imTx(async () => {
      expect(await body()).toBe(korpus(lies("supabase/migrations/20261202000400_netz_perf_lauf.sql"), "netz_motor_aktion_anlegen"));
      expect(await verlaufBody()).toBe(korpus(lies("supabase/migrations/20261202000310_netz_perf_lesen.sql"), "netz_zwilling_verlauf"));   // M10 (04.12) lot S-2 : le verlauf d'hier (hier : —)
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).toBe(null);
      expect((await eins("select to_regclass('public.netz_signal_schwellen') a, to_regclass('public.netz_signal_schwelle_versionen') b"))).toEqual({ a: "netz_signal_schwellen", b: "netz_signal_schwelle_versionen" });
      await db.exec(MIG);   // re-aller (rejouable)
      expect(await body()).toBe(korpus(MIG, "netz_motor_aktion_anlegen"));
      expect(await verlaufBody()).toBe(korpus(MIG, "netz_zwilling_verlauf"));   // M10 (04.12) lot S-2 (hier : —)
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).not.toBe(null);
    }, { basis: true });
    expect(INV.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|drop table/i);
  }, 300_000);
});

describe("⑥ temps", () => {
  it("le passage du moteur au volume : base / AUS / AN (Schwellen sur 8 signaux) — mesuré ; AN < base + 1 s ; chaque RPC < 1 s", async () => {
    const tick = (an) => zeit(async () => {
      await q("begin");
      try {
        if (an) { await schalter({ [CLE]: "an" }); await q(`insert into public.netz_signal_schwellen (signal, stunden, version) select 'glocke:glocke_typ_' || g, 48, 1 from generate_series(0, 6) g union all select $1, 2, 1 on conflict (signal) do update set stunden = excluded.stunden`, [ALT_SIG]); }
        await q("select public.netz_motor_ticken()");
      } finally { await q("rollback"); }
    });
    const basis = await zeit(async () => { await q("begin"); try { await db.exec(INV); await q("select public.netz_motor_ticken()"); } finally { await q("rollback"); } });
    const aus = await tick(false);
    const an = await tick(true);
    await schalter({ [CLE]: "an" });
    const rpc = {
      lesen: await zeit(() => als("chefin", "select public.netz_signal_schwellen_lesen() r"), 3),
      anwenden: await zeit(async () => { await db.exec("begin"); try { await alsIn("chefin", "select public.netz_signal_schwelle_anwenden($1::jsonb, 'Messung', 0, $2::jsonb) r", [J({ art: "signal_schwelle", signal: "glocke:glocke_typ_3", wert: 5 }), J(ERG)]); } finally { await db.exec("rollback"); } }, 3),
      von: await zeit(() => q("select public.netz_signal_schwelle_von($1)", [ALT_SIG]), 3),
    };
    await ohne(CLE);
    notiere(`[schwelle] passage au volume (ms, meilleur de 2) : base ${basis} · AUS ${aus} · AN ${an} ; RPC ${J(rpc)}`);
    expect(an).toBeLessThan(basis + 1000);
    expect(aus).toBeLessThan(basis + 1000);
    for (const [k, ms] of Object.entries(rpc)) expect(ms, k).toBeLessThan(1000);
  }, 1_800_000);
});
