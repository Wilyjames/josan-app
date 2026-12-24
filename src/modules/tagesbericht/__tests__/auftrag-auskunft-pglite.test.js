// ============================================================
//  TAGESBERICHT · G1 — LES QUITTANCES D'AUFTRÄGE DANS L'AUSKUNFT (20261125340000, NUMÉRO PROPOSÉ) sous un vrai
//  Postgres (PGlite). Décision du propriétaire : les quittances G1 sont FUSIONNÉES dans tagesbericht_auskunft.
//  Le monde : toutes les migrations ; le module joué après les droits de table de Supabase (comme en prod) ; puis la
//  CHAÎNE RÉELLE en FIXTURES (__tests__/fixtures/, md5 épinglés, jamais dans supabase/migrations) : D1 200000,
//  B 220000, G3 230000 (dépôt), E 240000, A+3 310000, D4 320000 (m3/tb-d4-uebergabe-r1b) ; G1 260000 (dépôt) ;
//  puis la nôtre. Données INVENTÉES, rôles seulement.
//   ⓪ la garde : sans D4 → P0001, l'Auskunft d'A+3 reste ; sans G1 → P0001, l'Auskunft de D4 reste ; md5 des fixtures
//   ① sans quittance : le JSON de D4 au bit près (sommaire ET année), sections dialog / ziele / vertretung comprises
//   ② avec : le sommaire de D4 + `auftrag_quittungen` (Auftrag, fonction, Abteilung, art, jour, heure, Frist) ;
//     JAMAIS le grund (l'absence d'un tiers), jamais qui a envoyé, jamais le profil d'un autre ; soi seul
//   ③ le texte : le bloc de D4 MOT POUR MOT avec la seule insertion G1 ; rien d'autre n'est redéfini ; droits ;
//     ni event_log ni app_state ; aucune table de paie, aucun DELETE
//   ④ aller → retour (le corps de D4 À L'OCTET : md5 du prosrc égal, ACL égale) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125340000_tagesbericht_auftrag_auskunft_inverse.sql");
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const FIX = path.join(process.cwd(), "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
/** La vraie chaîne, en fixtures, md5 épinglés : D1 (9cb200f70358), B, E (b37181f38df9, garde K14 : intégration TB.2), A+3 (b9758599b121), D4 r1b (54c673115e4d). */
const KETTE = [["20261125200000_tagesbericht_vertretung.sql", "9cb200f70358"], ["20261125220000_tagesbericht_dialog.sql", "13c71ade897f"],
  ["20261125240000_tagesbericht_ziele.sql", "b37181f38df9"], ["20261125310000_tagesbericht_dsgvo_etapes.sql", "b9758599b121"],
  ["20261125320000_tagesbericht_uebergabe.sql", "54c673115e4d"]];
const D4 = path.join(FIX, KETTE[4][0]);

const uid = (i) => `00000000-0000-4000-8000-0000112534${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:    { sub: uid(1), email: "leitung-a@tbg1a.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  haupt: { sub: uid(2), email: "person-b@tbg1a.test",  role: "disposition", drole: "kraftstoff", name: "Person B",  aktiv: true },
  vert:  { sub: uid(3), email: "person-c@tbg1a.test",  role: "disposition", drole: "verwaltung", name: "Person C",  aktiv: true },
  fremd: { sub: uid(4), email: "person-d@tbg1a.test",  role: "disposition", drole: "lnb",        name: "Person D",  aktiv: true },
});
const AN = { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:auftrag": "an",
  "tagesbericht:dialog": "an", "tagesbericht:ziele": "an", "tagesbericht:vertretung": "an" };
const A = { eins: "tba-g1a-eins-00000001", zwei: "tba-g1a-zwei-00000002" };

let db, ohneD4Fehler, ohneG1Fehler, a3Prosrc, nachOhneD4, d4Prosrc, nachOhneG1, d4Acl, vorher, vorherJahr, vorG1;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer === "dienst" ? { role: "service_role" } : wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer === "dienst" ? "set role service_role" : wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - ${Object.keys(AN).map((k) => `'${k}'`).join(" - ")})
    || excluded.value`, [JSON.stringify(werte)]);
const auskunft = (wer, jahr = null) => rpc(wer, "select public.tagesbericht_auskunft($1::int) r", [jahr]);
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const prosrc = async () => eins(`select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure('public.tagesbericht_auskunft(integer)')`);
const lies = (p) => fs.readFileSync(p, "utf8");
const fixSpielen = (f) => db.exec(ohneSupabaseExtension(lies(path.join(FIX, f))));
/** Le bloc « create or replace function public.<name>( … » jusqu'à la ligne « grant execute on function public.<name>( » comprise. */
const block = (sql, name) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(`, a);
  return sql.slice(a, sql.indexOf("\n", g));
};
const JAHR = () => eins("select extract(year from public.tagesbericht_heute())::int j").then((r) => r.j);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config' and tabelle is distinct from 'app_state_c15_schalter'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  expect(migrationsListe()).toContain(G1);
  // intégration TB.2 : la chaîne est aussi dans supabase/migrations (D1, B, E, A+3, D4) ; hors du monde, rejouée ci-dessous
  // depuis les fixtures (même md5, ⓪) ; les autres étapes du module (C, G2, F2, E4, A+2b …) ne sont pas l'objet de ce banc
  const DEPOT = migrationsListe().filter((f) => /_tagesbericht_/.test(f) && ![...DAVOR, LERNEN, G1, MIG].includes(f));
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, LERNEN, G1, MIG, ...DEPOT] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await fixSpielen(KETTE[0][0]);   // D1 200000
  await fixSpielen(KETTE[1][0]);   // B 220000
  await spielen(db, LERNEN);       // G3 230000 (dépôt)
  await fixSpielen(KETTE[2][0]);   // E 240000
  await fixSpielen(KETTE[3][0]);   // A+3 310000
  // ⓪ SANS D4 : la garde lève, l'Auskunft d'A+3 reste
  a3Prosrc = await prosrc();
  ohneD4Fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  nachOhneD4 = await prosrc();
  await fixSpielen(KETTE[4][0]);   // D4 320000
  // ⓪ SANS G1 : la garde lève, l'Auskunft de D4 reste
  d4Prosrc = await prosrc();
  ohneG1Fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  nachOhneG1 = await prosrc();
  vorG1 = await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`);
  await spielen(db, G1);           // G1 260000 (dépôt) : ses tables et ses RPC
  // le référentiel, deux Aufträge, deux quittances (haupt ; vertretung après 4 h sans quittance)
  await schalter(AN);
  await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "zuordnung", id: uid(21), profil_id: K.haupt.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.vert.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ])]);
  await rpc("gf", "select public.tagesbericht_auftrag_abteilung_setzen('tank', 'kraftstoff') r");
  await q("update public.app_state_c15_schalter set scharf = true where tuer = 'e18_01'");
  const frist = new Date(Date.now() + 48 * 3600_000).toISOString();
  await rpc("gf", "select public.tagesbericht_auftrag_anlegen($1, 'tank', $2::timestamptz) r", [A.eins, frist]);
  await rpc("gf", "select public.tagesbericht_auftrag_anlegen($1, 'tank', $2::timestamptz) r", [A.zwei, frist]);
  await q("update public.app_state_c15_schalter set scharf = false where tuer = 'e18_01'");
  await rpc("haupt", "select public.tagesbericht_auftrag_uebernehmen($1) r", [A.eins]);
  await q("update public.tagesbericht_auftraege set erstellt_am = now() - interval '5 hours' where id = $1", [A.zwei]);
  await rpc("vert", "select public.tagesbericht_auftrag_uebernehmen($1) r", [A.zwei]);
  // l'Auskunft de D4 (avant la nôtre), pour chacun : sommaire et année
  const j = await JAHR();
  vorher = {}; vorherJahr = {};
  for (const w of Object.keys(K)) { vorher[w] = await auskunft(w); vorherJahr[w] = await auskunft(w, j); }
  d4Acl = (await prosrc()).acl;
  await spielen(db, MIG);
  await schalter({});
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · G1 · quittances dans l'Auskunft (20261125340000, numéro proposé)", () => {
  it("⓪ refuse sans D4 (P0001, l'Auskunft d'A+3 reste) ; refuse sans G1 (P0001, l'Auskunft de D4 reste)", () => {
    expect(ohneD4Fehler).toMatch(/^P0001 D4 \(20261125320000_tagesbericht_uebergabe\) doit être posée avant 20261125340000/);
    expect(nachOhneD4).toEqual(a3Prosrc);
    expect(ohneG1Fehler).toMatch(/^P0001 G1 \(20261125260000_tagesbericht_auftrag\) doit être posée avant 20261125340000/);
    expect(nachOhneG1).toEqual(d4Prosrc);
    expect(d4Prosrc.m).not.toBe(a3Prosrc.m);
  });
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés) ; une fois intégrée dans supabase/migrations, le même fichier", () => {
    for (const [f, m] of KETTE) {
      expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
      if (migrationsListe().includes(f)) expect(md5(lies(path.join(process.cwd(), "supabase", "migrations", f))).slice(0, 12), f + " (dépôt)").toBe(m);
    }
  });

  it("① sans quittance : le JSON de D4 au bit près (sommaire et année ; dialog, ziele, vertretung compris)", async () => {
    await schalter(AN);
    const j = await JAHR();
    for (const w of ["gf", "fremd"]) {
      const jetzt = await auskunft(w);
      expect(jetzt, w).toEqual(vorher[w]);
      expect(JSON.stringify(jetzt), w + " au bit près").toBe(JSON.stringify(vorher[w]));
      expect(jetzt).not.toHaveProperty("auftrag_quittungen");
      for (const s of ["dialog", "ziele", "vertretung"]) expect(jetzt, s).toHaveProperty(s);
    }
    for (const w of Object.keys(K)) expect(JSON.stringify(await auskunft(w, j)), "année " + w).toBe(JSON.stringify(vorherJahr[w]));
  });

  it("② avec : le sommaire de D4 + auftrag_quittungen ; jamais le grund, ni qui a envoyé, ni le profil d'un autre ; soi seul", async () => {
    await schalter(AN);
    const h = await auskunft("haupt");
    const { auftrag_quittungen: hq, ...hRest } = h;
    expect(JSON.stringify(hRest), "le reste = D4 au bit près").toBe(JSON.stringify(vorher.haupt));
    expect(hq).toHaveLength(1);
    expect(Object.keys(hq[0]).sort()).toEqual(["am", "art", "auftrag_id", "datum", "frist", "funktion", "funktion_id", "rolle"]);
    expect(hq[0]).toMatchObject({ auftrag_id: A.eins, funktion_id: "tank", funktion: "Tank", rolle: "kraftstoff", art: "haupt" });
    const v = await auskunft("vert");
    const { auftrag_quittungen: vq, ...vRest } = v;
    expect(JSON.stringify(vRest)).toBe(JSON.stringify(vorher.vert));
    expect(vq.map((x) => [x.auftrag_id, x.art])).toEqual([[A.zwei, "vertretung"]]);
    const roh = JSON.stringify([hq, vq]);
    expect(roh, "jamais le motif (ohne_quittung / vertretung_aktiv / grund)").not.toMatch(/grund|ohne_quittung|vertretung_aktiv/);
    expect(roh, "jamais un profil (ni la leitung qui a envoyé, ni l'autre)").not.toMatch(new RegExp(Object.values(K).map((k) => k.sub).join("|")));
    expect(JSON.stringify(vq)).not.toContain(A.eins);
    // le même sommaire, à la même donnée, que G1 rend par sa propre porte (sans le grund)
    const g1 = await rpc("haupt", "select public.tagesbericht_auftrag_auskunft() r");
    expect(g1.quittungen.map((x) => [x.auftrag_id, x.art, x.datum, x.am])).toEqual(hq.map((x) => [x.auftrag_id, x.art, x.datum, x.am]));
    // aucun paramètre de profil ; anon et clé datenschutz absente : refus comme D4
    expect(await code(auskunft(null))).toBe("42501");
    await schalter({ ...AN, "tagesbericht:datenschutz": "aus" });
    expect(await code(auskunft("haupt"))).toBe("42501");
  });

  it("③ le texte : le bloc de D4 mot pour mot + la seule insertion G1 ; rien d'autre redéfini ; droits ; garde en tête", async () => {
    const mig = lies(MIG_PFAD);
    const ist = block(mig, "tagesbericht_auskunft");
    const soll = block(lies(D4), "tagesbericht_auskunft");
    const a = ist.indexOf("    -- G1 (20261125260000 ; fusion 20261125340000)");
    const e = ist.indexOf("    return v_aus;\n  end if;", a);
    expect(a).toBeGreaterThan(0);
    expect(ist.slice(0, a) + ist.slice(e), "sans l'insertion : le bloc de D4 à l'octet").toBe(soll);
    const zusatz = ist.slice(a, e);
    expect(zusatz).toMatch(/^ {4}-- G1 \(20261125260000/);
    expect(zusatz.replace(/--[^\n]*/g, ""), "aucun grund, aucun erstellt_von").not.toMatch(/grund|erstellt_von/);
    const nu = mig.replace(/--[^\n]*/g, "");
    expect(nu.match(/create or replace function/g), "une seule fonction redéfinie").toHaveLength(1);
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\balter\s+table\b|\bcreate\s+table\b|\bgrant\s+all\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state|koordination/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*tagesbericht_uebergaben[\s\S]*errcode = 'P0001'[\s\S]*tagesbericht_auftrag_empfang[\s\S]*errcode = 'P0001'/);
    expect(mig, "le numéro reste une proposition").toMatch(/NUMÉRO PROPOSÉ/);
    const jetzt = Object.fromEntries((await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`)).map((r) => [r.sig, r.m]));
    const geaendert = vorG1.filter((r) => jetzt[r.sig] !== r.m).map((r) => r.sig);
    expect(geaendert, "seule l'Auskunft a changé depuis D4 (G1 ajoute, ne remplace rien)").toEqual(["tagesbericht_auskunft(integer)"]);
    expect(await eins(`select has_function_privilege('anon', 'public.tagesbericht_auskunft(integer)', 'execute') anon,
      has_function_privilege('authenticated', 'public.tagesbericht_auskunft(integer)', 'execute') auth,
      (select proconfig from pg_proc where oid = 'public.tagesbericht_auskunft(integer)'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = 'public.tagesbericht_auskunft(integer)'::regprocedure) def`))
      .toEqual({ anon: false, auth: true, cfg: ['search_path=""'], def: true });
    expect((await prosrc()).acl, "ACL de D4 gardée").toBe(d4Acl);
  });

  it("③ lire l'Auskunft n'écrit rien (ni event_log ni app_state)", async () => {
    await schalter(AN);
    const z = await zaehler();
    for (const w of Object.keys(K)) await auskunft(w);
    expect(await zaehler()).toEqual(z);
  });

  it("④ aller → retour (le corps de D4 à l'octet : md5 du prosrc, ACL) → re-aller", async () => {
    await schalter(AN);
    const mit = await auskunft("haupt");
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));
    expect(await prosrc(), "retour : D4 à l'octet").toEqual({ m: d4Prosrc.m, acl: d4Acl });
    expect(JSON.stringify(await auskunft("haupt")), "retour : le JSON de D4").toBe(JSON.stringify(vorher.haupt));
    expect((await eins("select count(*)::int n from public.tagesbericht_auftrag_empfang")).n, "les quittances restent").toBe(2);
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));   // l'inverse se rejoue
    expect((await prosrc()).m).toBe(d4Prosrc.m);
    expect(block(lies(INVERSE), "tagesbericht_auskunft"), "l'inverse porte le bloc de D4 mot pour mot").toBe(block(lies(D4), "tagesbericht_auskunft"));
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await auskunft("haupt")).toEqual(mit);
    await schalter({});
  });
});
