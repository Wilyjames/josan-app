// ============================================================
//  TAGESBERICHT · F2 — VORSCHLAG_AUS ET HERKUNFT DANS L'AUSKUNFT Art. 15 (20261125350000) sous un vrai Postgres
//  (PGlite). Décision de l'intégrateur TB.2 (verdict k97p F2 r3) : avant d'allumer tagesbericht:vorschlag,
//  l'Auskunft rend aussi ce que F2 stocke pour la personne.
//  Le monde : toutes les migrations ; le module joué après les droits de table de Supabase (comme en prod) ; puis la
//  CHAÎNE RÉELLE en FIXTURES (__tests__/fixtures/, md5 épinglés, jamais dans supabase/migrations) : D1 200000,
//  B 220000, G3 230000 (dépôt), E 240000, A+3 310000, D4 320000 ; G1 260000 (dépôt) ; F2 280000
//  (ersatz/tb-f2-vorschlag-r1, 68c7fdc1b6) ; G1 340000 (dépôt) ; puis la nôtre. Données INVENTÉES, rôles seulement.
//   ⓪ la garde : sans F2 → P0001 ; sans l'Auskunft de G1 → P0001 ; l'Auskunft d'avant reste ; md5 des fixtures
//   ① sans opposition ni marque : le JSON de G1 au bit près (sommaire ET année)
//   ② avec : le sommaire de G1 + `vorschlag` { vorschlag_aus, herkunft [datum, thema_id, herkunft, archiviert] } ;
//     la marque d'un champ vide jamais rendue ; soi seul ; l'année inchangée (jamais la marque)
//   ③ le texte : le bloc de G1 MOT POUR MOT avec la seule insertion F2 ; rien d'autre redéfini ; droits ;
//     ni event_log ni app_state ; aucun DELETE
//   ④ aller → retour (le corps de G1 À L'OCTET : md5 du prosrc égal, ACL égale) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125350000_tagesbericht_auskunft_vorschlag.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125350000_tagesbericht_auskunft_vorschlag_inverse.sql");
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const G1A = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const G1A_PFAD = path.join(process.cwd(), "supabase", "migrations", G1A);
const FIX = path.join(process.cwd(), "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
/** La vraie chaîne, en fixtures, md5 épinglés : D1, B, E, A+3, D4 r1b, F2 r1 (68c7fdc1b6). */
const KETTE = [["20261125200000_tagesbericht_vertretung.sql", "9cb200f70358"], ["20261125220000_tagesbericht_dialog.sql", "13c71ade897f"],
  ["20261125240000_tagesbericht_ziele.sql", "b37181f38df9"], ["20261125310000_tagesbericht_dsgvo_etapes.sql", "b9758599b121"],
  ["20261125320000_tagesbericht_uebergabe.sql", "54c673115e4d"], ["20261125280000_tagesbericht_vorschlag.sql", "9e0b099abc50"]];

const uid = (i) => `00000000-0000-4000-8000-0000112535${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbf2a.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbf2a.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
  carl: { sub: uid(3), email: "person-c@tbf2a.test",  role: "disposition", drole: "verwaltung", name: "Person C",  aktiv: true },
  dora: { sub: uid(4), email: "person-d@tbf2a.test",  role: "disposition", drole: "kraftstoff", name: "Person D",  aktiv: true },
});
const T = { tank: uid(11), akte: uid(12) };
const AN = { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:vorschlag": "an",
  "tagesbericht:dialog": "an", "tagesbericht:ziele": "an", "tagesbericht:vertretung": "an" };

let db, ohneF2Fehler, ohneG1aFehler, vorProsrc, nachOhneF2, nachOhneG1a, g1Prosrc, g1Acl, vorher, vorherJahr, vorMig, J, TAG;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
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
const schreiben = (wer, datum, t) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r", [datum, JSON.stringify(t)]);
const herkunftSetzen = (wer, datum, thema, feld, wert) =>
  rpc(wer, "select public.tagesbericht_herkunft_setzen($1, $2, $3, $4) r", [datum, thema, feld, wert]);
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
const funktionen = () => q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config' and tabelle is distinct from 'app_state_c15_schalter'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  expect(migrationsListe()).toContain(G1A);
  // intégration TB.2 : la chaîne (D1, B, E, A+3, D4, F2, E4) est aussi dans supabase/migrations ; hors du monde, rejouée
  // depuis les fixtures (même md5, ⓪) ; les autres étapes du module ne sont pas l'objet de ce banc (comme auftrag-auskunft)
  const OHNE = [...DAVOR, LERNEN, G1, G1A, MIG, "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql"];
  const DEPOT = migrationsListe().filter((f) => /_tagesbericht_/.test(f) && !OHNE.includes(f));
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...OHNE, ...DEPOT] });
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
  await fixSpielen(KETTE[4][0]);   // D4 320000
  await spielen(db, G1);           // G1 260000 (dépôt)
  // ⓪ SANS F2 : la garde lève, l'Auskunft d'avant reste
  vorProsrc = await prosrc();
  ohneF2Fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  nachOhneF2 = await prosrc();
  await fixSpielen(KETTE[5][0]);   // F2 280000
  // ⓪ SANS l'Auskunft de G1 (340000) : la garde lève, l'Auskunft de D4 reste
  ohneG1aFehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  nachOhneG1a = await prosrc();
  await spielen(db, G1A);          // G1 340000 (dépôt)
  ({ m: g1Prosrc, acl: g1Acl } = await prosrc());

  // les données : Bea porte des marques (dont une sur un champ vidé) ; Dora a fait opposition ; Carl rien
  await schalter(AN);
  J = (await eins("select extract(year from public.tagesbericht_heute())::int j")).j;
  TAG = (await eins("select (public.tagesbericht_heute() - 1)::text h, (public.tagesbericht_heute() - 2)::text v"));
  await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.akte, funktion_id: "tank", titel: "Akten ablegen", position: 2, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.dora.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ])]);
  await schreiben("bea", TAG.v, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft", geplant: "Rest morgen" },
    { thema_id: T.akte, erledigt: "abgelegt" }] });
  await schreiben("bea", TAG.h, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Rest erledigt" }] });
  await herkunftSetzen("bea", TAG.v, T.tank, "erledigt", "vorschlag");
  await herkunftSetzen("bea", TAG.v, T.tank, "geplant", "vorschlag_bearbeitet");
  await herkunftSetzen("bea", TAG.h, T.tank, "erledigt", "geplant_uebernommen");
  // une marque restée sur un champ VIDE (geplant null) : jamais rendue
  await q(`update public.tagesbericht_eintraege e set herkunft = e.herkunft || '{"geplant":"vorschlag"}'::jsonb
    from public.tagesbericht_tage g where g.id = e.tag_id and g.profil_id = $1 and g.datum = $2 and e.thema_id = $3`,
  [K.bea.sub, TAG.h, T.tank]);
  await rpc("dora", "select public.tagesbericht_vorschlag_abwahl(true) r");
  // l'Auskunft de G1 (avant la nôtre), pour chacun, sur les mêmes données : sommaire et année
  vorher = {}; vorherJahr = {};
  for (const w of Object.keys(K)) { vorher[w] = await auskunft(w); vorherJahr[w] = await auskunft(w, J); }
  vorMig = await funktionen();
  await spielen(db, MIG);
  await schalter({});
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · F2 · vorschlag_aus et herkunft dans l'Auskunft (20261125350000)", () => {
  it("⓪ refuse sans F2 (P0001) ; refuse sans l'Auskunft de G1 (P0001) ; l'Auskunft d'avant reste", () => {
    expect(ohneF2Fehler).toMatch(/^P0001 F2 \(20261125280000_tagesbericht_vorschlag\) doit être posée avant 20261125350000/);
    expect(nachOhneF2).toEqual(vorProsrc);
    expect(ohneG1aFehler).toMatch(/^P0001 G1 \(20261125340000_tagesbericht_auftrag_auskunft\) doit être posée avant 20261125350000/);
    expect(nachOhneG1a).toEqual(vorProsrc);
    expect(g1Prosrc).not.toBe(vorProsrc.m);
  });
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés) ; une fois intégrée dans supabase/migrations, le même fichier", () => {
    for (const [f, m] of KETTE) {
      expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
      if (migrationsListe().includes(f)) expect(md5(lies(path.join(process.cwd(), "supabase", "migrations", f))).slice(0, 12), f + " (dépôt)").toBe(m);   // intégration TB.2
    }
  });

  it("① sans opposition ni marque : le JSON de G1 au bit près (sommaire et année)", async () => {
    await schalter(AN);
    for (const w of ["gf", "carl"]) {
      const jetzt = await auskunft(w);
      expect(JSON.stringify(jetzt), w + " au bit près").toBe(JSON.stringify(vorher[w]));
      expect(jetzt).not.toHaveProperty("vorschlag");
    }
    for (const w of Object.keys(K)) expect(JSON.stringify(await auskunft(w, J)), "année " + w).toBe(JSON.stringify(vorherJahr[w]));
    await schalter({});
  });

  it("② avec : le sommaire de G1 + vorschlag { vorschlag_aus, herkunft } ; champ vide jamais rendu ; soi seul", async () => {
    await schalter(AN);
    const b = await auskunft("bea");
    const { vorschlag: bv, ...bRest } = b;
    expect(JSON.stringify(bRest), "le reste = G1 au bit près").toBe(JSON.stringify(vorher.bea));
    expect(Object.keys(bv).sort()).toEqual(["herkunft", "vorschlag_aus"]);
    expect(bv.vorschlag_aus).toBe(false);
    expect(bv.herkunft).toEqual([
      { datum: TAG.v, thema_id: T.tank, herkunft: { erledigt: "vorschlag", geplant: "vorschlag_bearbeitet" }, archiviert: false },
      { datum: TAG.h, thema_id: T.tank, herkunft: { erledigt: "geplant_uebernommen" }, archiviert: false },
    ]);
    // Dora : l'opposition seule
    const d = await auskunft("dora");
    const { vorschlag: dv, ...dRest } = d;
    expect(JSON.stringify(dRest)).toBe(JSON.stringify(vorher.dora));
    expect(dv).toEqual({ vorschlag_aus: true, herkunft: [] });
    // jamais la marque d'un autre ; l'année de Bea sans la marque
    expect(JSON.stringify([await auskunft("carl"), await auskunft("gf"), dv])).not.toMatch(/vorschlag_bearbeitet|geplant_uebernommen/);
    expect(JSON.stringify(await auskunft("bea", J))).not.toMatch(/herkunft|vorschlag_bearbeitet|geplant_uebernommen/);
    // Bea fait opposition : les marques restent rendues, vorschlag_aus vrai
    await rpc("bea", "select public.tagesbericht_vorschlag_abwahl(true) r");
    const b2 = (await auskunft("bea")).vorschlag;
    expect(b2.vorschlag_aus).toBe(true);
    expect(b2.herkunft).toEqual(bv.herkunft);
    await rpc("bea", "select public.tagesbericht_vorschlag_abwahl(false) r");
    // la clé vorschlag éteinte : l'Auskunft rend toujours ce qui est stocké (Art. 15)
    await schalter({ ...AN, "tagesbericht:vorschlag": "aus" });
    expect((await auskunft("bea")).vorschlag).toEqual(bv);
    // anon et clé datenschutz absente : refus comme G1
    expect(await code(auskunft(null))).toBe("42501");
    await schalter({ ...AN, "tagesbericht:datenschutz": "aus" });
    expect(await code(auskunft("bea"))).toBe("42501");
    await schalter({});
  });

  it("③ le texte : le bloc de G1 mot pour mot + la seule insertion F2 ; rien d'autre redéfini ; droits ; garde en tête", async () => {
    const mig = lies(MIG_PFAD);
    const ist = block(mig, "tagesbericht_auskunft");
    const soll = block(lies(G1A_PFAD), "tagesbericht_auskunft");
    const a = ist.indexOf("    -- F2 (20261125280000 ; Auskunft 20261125350000)");
    const e = ist.indexOf("    return v_aus;\n  end if;", a);
    expect(a).toBeGreaterThan(0);
    expect(ist.slice(0, a) + ist.slice(e), "sans l'insertion : le bloc de G1 à l'octet").toBe(soll);
    expect(ist.slice(a, e)).toMatch(/^ {4}-- F2 \(20261125280000/);
    const nu = mig.replace(/--[^\n]*/g, "");
    expect(nu.match(/create or replace function/g), "une seule fonction redéfinie").toHaveLength(1);
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\balter\s+table\b|\bcreate\s+table\b|\bgrant\s+all\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state|smart_konto_ablage|40001/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*vorschlag_aus[\s\S]*herkunft[\s\S]*errcode = 'P0001'[\s\S]*auftrag_quittungen[\s\S]*errcode = 'P0001'/);
    const grants = (t) => t.replace(/--[^\n]*/g, "").match(/^(revoke|grant)[^\n]*/gim);
    expect(grants(mig), "les droits de G1, mot pour mot").toEqual(grants(lies(G1A_PFAD)));
    const jetzt = Object.fromEntries((await funktionen()).map((r) => [r.sig, r.m]));
    expect(vorMig.filter((r) => jetzt[r.sig] !== r.m).map((r) => r.sig), "seule l'Auskunft a changé").toEqual(["tagesbericht_auskunft(integer)"]);
    expect(await eins(`select has_function_privilege('anon', 'public.tagesbericht_auskunft(integer)', 'execute') anon,
      has_function_privilege('authenticated', 'public.tagesbericht_auskunft(integer)', 'execute') auth,
      (select proconfig from pg_proc where oid = 'public.tagesbericht_auskunft(integer)'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = 'public.tagesbericht_auskunft(integer)'::regprocedure) def`))
      .toEqual({ anon: false, auth: true, cfg: ['search_path=""'], def: true });
    expect((await prosrc()).acl, "ACL de G1 gardée").toBe(g1Acl);
  });

  it("③ lire l'Auskunft n'écrit rien (ni event_log ni app_state)", async () => {
    await schalter(AN);
    const z = await zaehler();
    for (const w of Object.keys(K)) await auskunft(w);
    expect(await zaehler()).toEqual(z);
    await schalter({});
  });

  it("④ aller → retour (le corps de G1 à l'octet : md5 du prosrc, ACL) → re-aller", async () => {
    await schalter(AN);
    const mit = await auskunft("bea");
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));
    expect(await prosrc(), "retour : G1 à l'octet").toEqual({ m: g1Prosrc, acl: g1Acl });
    const { vorschlag, ...ohneVorschlag } = mit;   // (② a créé sa ligne personen : on compare aux mêmes données)
    expect(vorschlag.herkunft).toHaveLength(2);
    expect(JSON.stringify(await auskunft("bea")), "retour : le JSON de G1").toBe(JSON.stringify(ohneVorschlag));
    expect((await eins(`select count(*)::int n from public.tagesbericht_eintraege where herkunft <> '{}'::jsonb`)).n, "les marques restent").toBe(2);
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));   // l'inverse se rejoue
    expect((await prosrc()).m).toBe(g1Prosrc);
    expect(block(lies(INVERSE), "tagesbericht_auskunft"), "l'inverse porte le bloc de G1 mot pour mot").toBe(block(lies(G1A_PFAD), "tagesbericht_auskunft"));
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await auskunft("bea")).toEqual(mit);
    await schalter({});
  });
});
