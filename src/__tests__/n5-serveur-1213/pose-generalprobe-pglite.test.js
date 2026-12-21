// ============================================================================
//  N5 (Z1, 13.12.2026) · RÉPÉTITION GÉNÉRALE DE LA POSE SERVEUR (demande de Z1, 09:31Z).
//
//  Monde « prod » : toutes les migrations du dépôt SAUF celles que la prod n'a pas (registre de l'audit
//  docs/z1-audits/serveur-1213.md §4 : 1411 fichiers − 030100 E4 − 116100000 Projektierung − les migrations
//  du 13.12 arrivées après l'audit ; 433820/433830 ont leur corps en prod, elles sont donc jouées).
//  Sur ce monde, on pose dans l'ordre de docs/z1-rapports/pose-serveur-1213.md :
//    0. registre : 433820, 433830 rejouées (preuve qu'un rejeu ne change aucun corps), E4 030100 ;
//    1. les migrations neuves du 13.12, une par une ;
//  puis :
//    (a) aucune erreur, et l'état final (corps, SECURITY DEFINER, search_path, droits d'exécution, tables, RLS,
//        policies, déclencheurs, classes, jobs) = celui d'un rejeu complet du dépôt (les fonctions redéfinies
//        deux fois — ereignis_profile 110000 → 110500, szenario_rechnen 090000 → 153000 … — finissent avec le
//        corps de la dernière) ;
//    (b) chaque inverse, dans l'ordre inverse : aucune ligne effacée, chaque fonction d'avant retrouve son corps ;
//    (c) chaque fonction neuve SECURITY DEFINER exécutable par un client contrôle l'appelant ; chaque table
//        neuve a la RLS ;
//    (d) aucune clé interdite (REGLES-SESSIONS.md) n'apparaît dans une migration posée ;
//    paie : aucun corps de fonction de paie, aucune ligne d'une table de paie ne change.
//  Variante B : la prod n'aurait AUCUNE migration du 13.12 (030000 … 100000 comprises) → même état final.
//  ERFUNDENE DATEN.
// ============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, ohneSupabaseExtension, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const RB = path.join(process.cwd(), "supabase", "rollback");

// --- la prod (registre de l'audit + ce qui est arrivé depuis) -------------------------------------------------
const NIE_IN_PROD = ["20261105030100_audit_e4_verlauf_am_begrenzt.sql"];   // C5 (17.12) : 20261116100000 inscrite au registre de staging et de prod par la coordination (version + nom, sans rejeu)
const SCHON_IN_PROD_1213 = ["20261213030000", "20261213050000", "20261213060000", "20261213080000", "20261213090000", "20261213100000"];
const alle = migrationsListe().filter((f) => f < "20261215");   // C12 (17.12) : la répétition est celle de la pose du 13.–14.12 ; les migrations postérieures (20261215121500 exige 20261214120600, que ce monde rejoue APRÈS) n'appartiennent pas à son monde
/** Les migrations du 13.12 que la prod n'a pas, dans l'ordre du dépôt. */
// 14.12 (t6, Q7ao) : + les fichiers du 14.12 (20261214110000 dépend de 775000) — le monde A les rejouait sans 775000.
export const NEU = alle.filter((f) => (f.startsWith("20261213") || f.startsWith("20261214")) && !SCHON_IN_PROD_1213.some((v) => f.startsWith(v)));
const NEU_B = alle.filter((f) => f.startsWith("20261213") || f.startsWith("20261214"));
const REGISTER = ["20261113433820_sicherung_tabellen_in_teilen.sql", "20261113433830_sicherung_aufbewahrung_7_12.sql"];
const E4 = "20261105030100_audit_e4_verlauf_am_begrenzt.sql";

const VERBOTEN = ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen",
  "netz:testmodus_1201", "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor",
  "ui:responsive_gesamt", "netz:qe_saisie_1202", "gf:profil_v2", "auth:ma_sitzung_id", "zeit:zf_mineurs",
  "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"];

const lies = (dir, f) => fs.readFileSync(path.join(dir, f), "utf8");
/** 620200 : la clé netz:testmodus_1201 n'est que LUE (déjà lue par le corps du 01.12), la fonction reste au service_role seul,
 *  rien n'écrit app_config. */
function ausnahme620200(src, src0112) {
  const code = src.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
  return src0112.includes("netz:testmodus_1201")
    && /revoke all on function public\.netz_motor_schalter\(text\) from public, anon, authenticated;/.test(code)
    && /grant execute on function public\.netz_motor_schalter\(text\) to service_role;/.test(code)
    && !/grant[^;]*netz_motor_schalter[^;]*(anon|authenticated|public)/i.test(code.replace(/revoke[^;]*;/gi, ""))
    && !/(insert\s+into|update)\s+public\.app_config/i.test(code) && !/jsonb_set/i.test(code);
} /** C12b (17.12, décision de la coordination) : SEULE exception de paie, `netz_echt_alles_lohnwort(text)` — le détecteur des mots « Lohn » du Netz (un garde-fou), PAS un calcul de paie. 20261214121100 (lot C1 l-1215, déjà en prod) en réécrit le corps : motifs à regard séparés des motifs simples, même sortie. PREUVE : banc src/lib/zwilling/__tests__/netz-woerter-schnell-1214-pglite.test.js (lohnwort = corps 000530 sur > 25 000 textes, vrai et faux, 0 écart). Acceptée seulement si : la signature est exactement celle-là, 121100 est posée, le corps d'avant est celui que 121100 garde (md5 66b19ce5…), le corps final = le rejeu complet du dépôt, SECURITY DEFINER / search_path / droits inchangés, et 121100 ne l'ouvre à aucun client. Tout autre corps de paie reste strict. */ function ausnahmeLohnwort(sig, vor, nach, voll, src) { const code = src.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n"); return /(^|\.)netz_echt_alles_lohnwort\(text\)$/.test(sig) && NEU.includes("20261214121100_netz_woerter_schnell.sql") && fs.existsSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/netz-woerter-schnell-1214-pglite.test.js")) && !!vor && !!nach && !!voll && vor.h === "66b19ce5e5ad03d8734c7ccfab069133" && nach.h === voll.h && vor.sd === nach.sd && vor.cfg === nach.cfg && vor.acl === nach.acl && /create or replace function public\.netz_echt_alles_lohnwort\(p_text text\)/.test(code) && /grant execute on function public\.netz_echt_alles_lohnwort\(text\) to service_role\$w\$;/.test(code) && !/grant[^;]*netz_echt_alles_lohnwort[^;]*(anon|authenticated|public)/i.test(code.replace(/revoke[^;]*;/gi, "")); }
const inverseVon = (f) => {
  const b = f.replace(/\.sql$/, "");
  return fs.readdirSync(RB).find((r) => r.startsWith(b + "_inverse") || r === b + ".sql") || null;
};

async function spiele(db, sql, name) {
  const hinweise = [];
  try { await db.exec(ohneSupabaseExtension(sql), { onNotice: (n) => hinweise.push(`${n.severity}: ${n.message}`) }); }
  catch (e) { return { name, fehler: String(e.message || e).split("\n")[0], hinweise }; }
  return { name, fehler: null, hinweise };
}

async function baue(ohne) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of alle) if (!ohne.includes(f)) {
    const r = await spiele(db, lies(MIG, f), f);
    if (r.fehler) throw new Error(`${f} : ${r.fehler}`);
  }
  await db.exec(lies(path.dirname(SEED), path.basename(SEED)));
  await supabaseTischrechte(db);
  // un peu de vie : du KV, des profils, des lignes de saisie
  await db.exec(`
    insert into auth.users (id, email) values ('00000000-0000-4000-8000-00000000a501', 'b@n5.test') on conflict do nothing;
    insert into public.profiles (id, email, role, drole) values ('00000000-0000-4000-8000-00000000a501', 'b@n5.test', 'dispo', 'master') on conflict do nothing;
    insert into public.app_state (key, value, version) values ('n5:probe', '{"a":1}', 1), ('state:fuelreq', '[]', 1) on conflict do nothing;
  `);
  return db;
}

const q = async (db, sql) => (await db.query(sql)).rows;

async function foto(db) {
  const fn = await q(db, `select p.oid::regprocedure::text sig, md5(replace(p.prosrc, E'\\r', '')) h, p.prosecdef sd,
      coalesce(array_to_string(p.proconfig, ','), '') cfg, coalesce(p.proacl::text, '') acl
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg\\_%'`);
  const tab = await q(db, `select c.oid::regclass::text t, c.relrowsecurity rls from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r', 'p') and n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg\\_%'`);
  const pol = await q(db, `select schemaname || '.' || tablename || '.' || policyname k,
    md5(coalesce(qual, '') || '|' || coalesce(with_check, '') || '|' || roles::text || '|' || cmd || '|' || permissive) h from pg_policies`);
  const trg = await q(db, `select tgrelid::regclass::text || '.' || tgname k, md5(pg_get_triggerdef(oid)) h from pg_trigger where not tgisinternal`);
  const kl = await q(db, `select tabelle || '=' || klasse k from public.tabellen_klassen`);
  const job = await q(db, `select to_jsonb(j) - 'jobid' k from cron.job j`);
  const anzahl = {};
  for (const { t } of tab) {
    try { anzahl[t] = Number((await q(db, `select count(*)::int n from ${t}`))[0].n); } catch { anzahl[t] = null; }
  }
  const lohnZeilen = {};
  for (const { t } of tab.filter((x) => /lohn/i.test(x.t))) {
    try { lohnZeilen[t] = (await q(db, `select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) h from ${t} x`))[0].h; } catch { lohnZeilen[t] = null; }
  }
  const m = (rows, k, v) => Object.fromEntries(rows.map((r) => [r[k], v(r)]));
  return {
    fn: m(fn, "sig", (r) => r), tab: m(tab, "t", (r) => r.rls), pol: m(pol, "k", (r) => r.h), trg: m(trg, "k", (r) => r.h),
    kl: kl.map((r) => r.k).sort(), job: job.map((r) => JSON.stringify(r.k)).sort(), anzahl, lohnZeilen,
  };
}

const unterschiede = (a, b) => {
  const aus = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) aus.push(k);
  return aus.sort();
};

let VOR, NACH, VOLL, NACH_INV, B_NACH;
const ANON_F2B = {};   // Z1 (13.12, décision 20:53) : appel par anon après la pose → code d'erreur
const PROTOKOLL = [], PROTOKOLL_INV = [], PROTOKOLL_B = [];
const SCHRITTE = {};   // migration → fonctions dont le corps change à cette étape

beforeAll(async () => {
  // le rejeu complet du dépôt : la référence de l'état final
  const voll = await baue([]);
  VOLL = await foto(voll);
  await voll.close();

  // A : la prod
  const db = await baue([...NEU, ...NIE_IN_PROD]);
  VOR = await foto(db);
  let davor = VOR.fn;
  for (const f of [...REGISTER, E4, ...NEU]) {
    const r = await spiele(db, lies(MIG, f), f);
    PROTOKOLL.push(r);
    const jetzt = (await foto(db)).fn;
    SCHRITTE[f] = unterschiede(Object.fromEntries(Object.entries(davor).map(([k, v]) => [k, v.h])),
      Object.fromEntries(Object.entries(jetzt).map(([k, v]) => [k, v.h])));
    davor = jetzt;
  }
  NACH = await foto(db);
  for (const fn of ["zwilling_f2b_anwenden", "zwilling_f2b_zurueck"]) {
    await db.exec("begin");
    try { await db.exec("set local role anon"); await db.query(`select public.${fn}()`); ANON_F2B[fn] = "passé"; }
    catch (e) { ANON_F2B[fn] = e.code || String(e.message); }
    finally { await db.exec("rollback"); }
  }
  for (const f of [...NEU].reverse()) {
    const inv = inverseVon(f);
    PROTOKOLL_INV.push(inv ? await spiele(db, lies(RB, inv), inv) : { name: f, fehler: "AUCUN INVERSE", hinweise: [] });
  }
  NACH_INV = await foto(db);
  await db.close();

  // B : la prod sans aucune migration du 13.12
  const dbB = await baue([...NEU_B, ...NIE_IN_PROD]);
  for (const f of [...REGISTER, E4, ...NEU_B]) PROTOKOLL_B.push(await spiele(dbB, lies(MIG, f), f));
  B_NACH = await foto(dbB);
  await dbB.close();
}, 3 * 60 * 60 * 1000);

describe("répétition générale de la pose serveur du 13.12 (PGlite)", () => {
  it("liste et ordre : migrations neuves du 13.12, chacune avec son inverse", () => {
    console.log("[pose] NEU =", NEU.join(" "));
    expect(NEU.length).toBeGreaterThan(10);
    expect(NEU.every((f) => inverseVon(f))).toBe(true);
  });

  it("(a) aucune erreur à la pose ; aucun AVERTISSEMENT (corps gardé par md5 resté en place)", () => {
    const fehler = PROTOKOLL.filter((r) => r.fehler).map((r) => `${r.name} : ${r.fehler}`);
    expect(fehler).toEqual([]);
    const warn = PROTOKOLL.flatMap((r) => r.hinweise.filter((h) => /^WARNING/.test(h)).map((h) => `${r.name} → ${h}`));
    console.log("[pose] avertissements :", JSON.stringify(warn, null, 1));
    expect(warn).toEqual([]);
    for (const f of [...REGISTER, E4, ...NEU]) console.log(`[pose] ${f} : ${SCHRITTE[f].length} corps changés`, SCHRITTE[f].slice(0, 12).join(", "));
  });

  it("registre : rejouer 433820 et 433830 sur la prod ne change aucun corps", () => {
    expect(SCHRITTE[REGISTER[0]]).toEqual([]);
    expect(SCHRITTE[REGISTER[1]]).toEqual([]);
  });

  it("(a) état final = rejeu complet du dépôt (corps, droits, tables, RLS, policies, déclencheurs, classes, jobs)", () => {
    const sansAclTable = (x) => x;
    const d = {
      fn: unterschiede(NACH.fn, VOLL.fn), tab: unterschiede(sansAclTable(NACH.tab), VOLL.tab), pol: unterschiede(NACH.pol, VOLL.pol),
      trg: unterschiede(NACH.trg, VOLL.trg), kl: NACH.kl.join() === VOLL.kl.join() ? [] : ["classes"], job: NACH.job.join() === VOLL.job.join() ? [] : ["jobs"],
    };
    console.log("[pose] écarts avec le rejeu complet :", JSON.stringify(d, null, 1));
    for (const k of d.fn.slice(0, 10)) console.log("[pose]  ", k, JSON.stringify(NACH.fn[k]), JSON.stringify(VOLL.fn[k]));
    expect(d).toEqual({ fn: [], tab: [], pol: [], trg: [], kl: [], job: [] });
  });

  it("(a) fonctions redéfinies deux fois : le corps final est celui de la dernière migration", () => {
    const zweimal = Object.entries(SCHRITTE).filter(([f]) => NEU.includes(f)).flatMap(([, l]) => l)
      .filter((s, i, a) => a.indexOf(s) !== i).filter((s, i, a) => a.indexOf(s) === i);
    console.log("[pose] redéfinies plusieurs fois :", zweimal.join(", "));
    expect(zweimal.some((s) => /(^|\.)zwilling_ereignis_profile\(/.test(s))).toBe(true);   // 110000 puis 110500 ; szenario_rechnen : 090000 est déjà en prod, 153000 la redéfinit une fois
    for (const s of zweimal) expect(NACH.fn[s]?.h).toBe(VOLL.fn[s]?.h);
  });

  it("paie : aucun corps de fonction de paie, aucune ligne de table de paie ne change", () => {
    const lohnFn = Object.keys(VOR.fn).filter((s) => /lohn/i.test(s));
    expect(lohnFn.length).toBeGreaterThan(0);
    const src121100 = lies(MIG, "20261214121100_netz_woerter_schnell.sql"); const geaendert = lohnFn.filter((s) => NACH.fn[s]?.h !== VOR.fn[s].h || NACH.fn[s]?.sd !== VOR.fn[s].sd).filter((s) => !ausnahmeLohnwort(s, VOR.fn[s], NACH.fn[s], VOLL.fn[s], src121100));   // C12b : l'exception nommée (l.59), et elle seule
    console.log("[pose] fonctions de paie dont le corps change :", geaendert.join(", "));
    expect(geaendert).toEqual([]); const lw = lohnFn.find((s) => /(^|\.)netz_echt_alles_lohnwort\(text\)$/.test(s)); expect(lw && ausnahmeLohnwort(lw, VOR.fn[lw], NACH.fn[lw], VOLL.fn[lw], src121100)).toBe(NACH.fn[lw]?.h !== VOR.fn[lw]?.h); expect(lohnFn.filter((s) => s !== lw).some((s) => ausnahmeLohnwort(s, VOR.fn[s], { ...VOR.fn[s], h: "x" }, { ...VOR.fn[s], h: "x" }, src121100))).toBe(false); expect(ausnahmeLohnwort(lw, VOR.fn[lw], NACH.fn[lw], VOLL.fn[lw], src121100.replace("netz_echt_alles_lohnwort(text) to service_role$w$;", "netz_echt_alles_lohnwort(text) to service_role, authenticated$w$;"))).toBe(false);   // C12b : l'exception ne couvre que lohnwort et se refuse dès qu'un client est ouvert
    expect(NACH.lohnZeilen).toEqual(VOR.lohnZeilen);
  });

  it("(b) inverses dans l'ordre inverse : aucune erreur, rien d'effacé, chaque fonction d'avant retrouve son corps", () => {
    const fehler = PROTOKOLL_INV.filter((r) => r.fehler).map((r) => `${r.name} : ${r.fehler}`);
    expect(fehler).toEqual([]);
    const weg = Object.keys(VOR.tab).filter((t) => !(t in NACH_INV.tab));
    expect(weg).toEqual([]);
    const weniger = Object.keys(VOR.anzahl).filter((t) => VOR.anzahl[t] != null && (NACH_INV.anzahl[t] ?? -1) < VOR.anzahl[t]);
    expect(weniger).toEqual([]);
    const fnWeg = Object.keys(VOR.fn).filter((s) => !(s in NACH_INV.fn));
    expect(fnWeg).toEqual([]);
    // les corps rendus : E4 et le registre restent posés (ils ne font pas partie des inverses)
    const ohneRegister = Object.keys(VOR.fn).filter((s) => !SCHRITTE[E4].includes(s));
    const nichtZurueck = ohneRegister.filter((s) => NACH_INV.fn[s].h !== VOR.fn[s].h || NACH_INV.fn[s].sd !== VOR.fn[s].sd || NACH_INV.fn[s].cfg !== VOR.fn[s].cfg);
    console.log("[pose] corps non rendus par les inverses :", JSON.stringify(nichtZurueck.map((s) => s)));
    expect(nichtZurueck).toEqual([]);
    expect(NACH_INV.lohnZeilen).toEqual(VOR.lohnZeilen);
    const neuBleibt = Object.keys(NACH_INV.fn).filter((s) => !(s in VOR.fn));
    console.log(`[pose] après les inverses : ${neuBleibt.length} fonctions neuves restent (jamais effacées)`);
  });

  it("(c) chaque fonction neuve SECURITY DEFINER exécutable par un client contrôle l'appelant ; chaque table neuve a la RLS", () => {
    const neu = Object.keys(NACH.fn).filter((s) => !(s in VOR.fn) && NACH.fn[s].sd);
    const offen = (acl) => acl === "" || /(^|[{,])=[^,}]*X/.test(acl) || /(anon|authenticated)=[^,}]*X/.test(acl);
    const kontrolle = /auth\.uid\(\)|auth\.role\(\)|auth\.jwt\(\)|current_user|session_user|_darf\b|_darf\(|recht|rolle|role|ist_buero|buero_ist|profil|josan_stufe|leitung|netz_frist_mindest_gf\(/i;   // Z1 (13.12, prescription t6) : netz_frist_mindest_gf() est une garde réelle (exécutée par t6 : 17 comptes sur 18 → 42501)
    // le corps de la DERNIÈRE définition d'une fonction dans le dépôt (ordre des migrations)
    const alleQuellen = alle.map((f) => lies(MIG, f)).join("\n");
    const koerper = (name) => {
      const re = new RegExp(`create\\s+(or\\s+replace\\s+)?function\\s+(public\\.)?${name}\\s*\\([\\s\\S]*?\\$(\\w*)\\$[\\s\\S]*?\\$\\3\\$`, "gi");
      const alleTreffer = alleQuellen.match(re);
      return alleTreffer ? alleTreffer[alleTreffer.length - 1] : null;
    };
    // contrôlée = le corps vérifie l'appelant, ou appelle une garde (…_garde) qui le vérifie elle-même
    const geprueft = (body) => {
      if (!body) return false;
      if (kontrolle.test(body)) return true;
      const garden = [...body.matchAll(/public\.(\w+_garde)\s*\(/g)].map((m) => m[1]);
      return garden.length > 0 && garden.every((g) => { const b = koerper(g); return b && /auth\.uid\(\)/.test(b) && /42501/.test(b); });
    };
    const ohne = [];
    for (const s of neu) {
      if (!offen(NACH.fn[s].acl)) continue;
      const name = s.replace(/\(.*$/, "").replace(/^public\./, "");
      if (!geprueft(koerper(name))) ohne.push(s);
    }
    console.log(`[pose] fonctions neuves SECURITY DEFINER : ${neu.length} ; exécutables par un client sans contrôle visible :`, JSON.stringify(ohne));
    expect(ohne).toEqual([]);
    const tabNeu = Object.keys(NACH.tab).filter((t) => !(t in VOR.tab));
    console.log("[pose] tables neuves :", tabNeu.join(", "));
    expect(tabNeu.filter((t) => t.startsWith("public.") || !t.includes(".")).filter((t) => !NACH.tab[t])).toEqual([]);
  });

  it("(c bis) zwilling_f2b_anwenden / zwilling_f2b_zurueck : anon reçoit un refus de droit (REVOKE … FROM PUBLIC, anon ; authenticated garde EXECUTE derrière netz_frist_mindest_gf)", () => {
    // Z1 (13.12, décision 20:53, témoin t6) : EXECUTE pour authenticated, protégé par la garde serveur ; ni PUBLIC ni anon.
    expect(ANON_F2B).toEqual({ zwilling_f2b_anwenden: "42501", zwilling_f2b_zurueck: "42501" });
    for (const fn of ["zwilling_f2b_anwenden()", "zwilling_f2b_zurueck()"]) {
      const acl = NACH.fn[fn]?.acl || NACH.fn["public." + fn]?.acl;
      expect(acl, fn).toMatch(/authenticated=X/);
      expect(acl, fn).not.toMatch(/(^|[{,])=X|anon=X/);
    }
  });

  it("(d) aucune clé interdite dans les migrations posées", () => {
    const treffer = [];
    for (const f of [...REGISTER, E4, ...NEU]) {
      const s = lies(MIG, f);
      for (const k of VERBOTEN) if (s.includes(k)) treffer.push(`${f} : ${k}`);
    }
    // seule exception : 110700 NOMME planung:arbzg_streng pour en INTERDIRE l'allumage (décision de la propriétaire) —
    // p_an = true → 55000 « von der Inhaberin gesperrt », rien n'est lu ni écrit sous la clé : ce n'est pas une dépendance.
    const AUSNAHME = "20261213110700_audit_fix_arbzg_gesperrt.sql : planung:arbzg_streng";
    expect(lies(MIG, "20261213110700_audit_fix_arbzg_gesperrt.sql")).toMatch(/errcode = '55000', hint = 'von_der_inhaberin_gesperrt'/);
    // Z1 (13.12, prescription t6) : seconde exception, étroite, sur le modèle de 110700 — 620200 LIT netz:testmodus_1201 comme le
    // corps du 01.12 (20261201001000) la lisait, la fonction reste au service_role seul, et aucune écriture sous la clé.
    const AUSNAHME_620200 = "20261213620200_n1_motor_schalter_einmal.sql : netz:testmodus_1201";
    expect(ausnahme620200(lies(MIG, "20261213620200_n1_motor_schalter_einmal.sql"), lies(MIG, "20261201001000_netz_motor_grund.sql"))).toBe(true);
    // témoin : la même migration ouverte à authenticated, ou écrivant la clé, ne passe plus
    const src620200 = lies(MIG, "20261213620200_n1_motor_schalter_einmal.sql");
    expect(ausnahme620200(src620200.replace("to service_role;", "to service_role, authenticated;"), lies(MIG, "20261201001000_netz_motor_grund.sql"))).toBe(false);
    expect(ausnahme620200(src620200 + "\nupdate public.app_config set value = jsonb_set(value, '{netz:testmodus_1201}', '\"an\"') where key = 'read_from';\n", lies(MIG, "20261201001000_netz_motor_grund.sql"))).toBe(false);
    expect(treffer.filter((t) => t !== AUSNAHME && t !== AUSNAHME_620200)).toEqual([]);
  });

  it("variante B (aucune migration du 13.12 en prod) : aucune erreur, même état final", () => {
    expect(PROTOKOLL_B.filter((r) => r.fehler).map((r) => `${r.name} : ${r.fehler}`)).toEqual([]);
    expect(unterschiede(B_NACH.fn, VOLL.fn)).toEqual([]);
    expect(unterschiede(B_NACH.tab, VOLL.tab)).toEqual([]);
    expect(unterschiede(B_NACH.pol, VOLL.pol)).toEqual([]);
    expect(B_NACH.kl).toEqual(VOLL.kl);
  });
});
