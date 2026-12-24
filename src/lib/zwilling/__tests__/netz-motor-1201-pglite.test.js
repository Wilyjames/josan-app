// ============================================================
//  NETZ — LE MOTEUR CÔTÉ SERVEUR (M9, 01.12.2026) : 20261201001000 (socle), 001100 (passage), 001200 (liste).
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Jour de Berlin fixé par tb.heute.
//   ① objets neufs : RLS sans policy, rien pour public/anon/authenticated, jamais delete ; definer + search_path ;
//   ② clés AUS : le passage ne lit que la clé, n'écrit rien ; la liste des propositions = celle d'hier ; corps de
//      tagesbericht_netz_vorschlaege_lesen = celui de 20261128900300 à UNE ligne près (diff des corps) ;
//   ③ garde-fous §7 côté serveur : réglage au-dessus de 1 refusé (22023) ; écrit en direct, ramené à 1 et tracé ;
//      niveau effectif ≤ 1 quoi qu'il arrive, simulation comprise ;
//   ④ mode test (réglage par défaut, puis clé netz:testmodus_1201) : calculé, journalisé « simuliert », RIEN exécuté ;
//   ⑤ point de départ : allumage avec un arriéré → 0 cloche, 0 fermeture au premier passage ; ensuite ≤ plafond ;
//      (M9 (01.12) netz-motor-3 B : le départ = le premier passage RÉEL, plus une pause de 2 h (hier : pause > 2 h = départ))
//   ⑥ fermeture observée (dossier, signal disparu) tracée « motor », jamais un DELETE ; relais au porteur du jour
//      (tagesbericht_traeger_am) ; niveau 2 : Einspruch = rien n'est exécuté, sinon exécuté après le délai ;
//   ⑦ escalade rappel → remplaçant → Leitung → GF, un palier par jour, une cloche par palier (idempotent) ;
//   ⑧ démarrage d'un Ablauf (niveau 2), niveau 0, niveau 1 (vorgeschlagen, un humain confirme) ;
//   ⑨ RPC : Leitung seule ; réglages versionnés ; schutz_extra ne se retire pas ;
//   ⑩ inverses : refusent (55000) tant que la clé est an / qu'il reste des données ; 001200 inverse = corps d'hier.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const M1 = lies("migrations", "20261201001000_netz_motor_grund.sql");
const M2 = lies("migrations", "20261201001100_netz_motor_lauf.sql");
const M3 = lies("migrations", "20261201001200_netz_motor_vorschlaege_lesen.sql");
const I1 = lies("rollback", "20261201001000_netz_motor_grund_inverse.sql");
const I2 = lies("rollback", "20261201001100_netz_motor_lauf_inverse.sql");
const I3 = lies("rollback", "20261201001200_netz_motor_vorschlaege_lesen_inverse.sql");
const N1C = lies("migrations", "20261128900300_netz_vorschlaege.sql");
/** le corps (prosrc) de tagesbericht_netz_vorschlaege_lesen tel qu'une migration le pose */
const lesenKoerper = (sql) => {
  const i = sql.indexOf("create or replace function public.tagesbericht_netz_vorschlaege_lesen()");
  const a = sql.indexOf("as $$", i) + "as $$".length;
  return sql.slice(a, sql.indexOf("$$;", a));
};
const LESEN_ALT = lesenKoerper(N1C);
// M9 (03.12) netz-qv : 20261203000050 redéfinit ensuite la lecture (filtre Q-V, clé AUS = la requête de 001200 à l'identique) ;
// le corps de 001200 se lit donc dans SON fichier, et le corps en vigueur doit être celui de la DERNIÈRE migration qui le pose
// M9 (03.12) QV-2 : la DERNIÈRE migration qui pose la lecture (000050, puis 000200…), trouvée dans le dossier, plus un nom figé
const QV = (() => {
  const dir = path.join(process.cwd(), "supabase", "migrations");
  const f = fs.readdirSync(dir).filter((n) => n > "20261201001200" && n.endsWith(".sql")).sort()
    .filter((n) => fs.readFileSync(path.join(dir, n), "utf8").includes("create or replace function public.tagesbericht_netz_vorschlaege_lesen()")).pop();
  return f ? lies("migrations", f) : null;
})();

const EL = KONTEN.einsatzleiter.sub;   // titulaire einsatzleitung (= Leitung du palier 3)
const VW = KONTEN.teamleiter.sub;      // titulaire verwaltung
const VT = KONTEN.unterkunft.sub;      // remplaçant verwaltung (rang 1)
const GF = KONTEN.chefin.sub;          // Geschäftsführung

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const ticken = async () => (await eins("select public.netz_motor_ticken() r")).r;
const glocken = async (an) => (await eins("select count(*)::int n from public.notifications where typ = 'netz_motor'" + (an ? " and empfaenger_id = $1" : ""), an ? [an] : [])).n;
const zaehle = async (t, w = "true", p) => (await eins(`select count(*)::int n from public.${t} where ${w}`, p)).n;
const vorschlag = async (o) => (await eins(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, erstellt_am)
  values ($1, $2, $3, $4, $5, 1, coalesce($6::timestamptz, now())) returning id`, [o.tun || "starten", o.ablauf || "arbeitsunfall", o.nr ?? null, o.anlass, o.quelle, o.am || null])).id;
const ketten = (liste) => q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
  [JSON.stringify(liste.map(([modell, anlass, staende, ab]) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge", abgebrochen: ab || null,
    kontext: { anlass: "GEHEIM", folge: { modell: { id: modell, name: "x", version: 1 } } },
    schritte: staende.map((s, i) => ({ code: `folge_${i + 1}`, stand: s })) })))]);
// le passage garde le départ s'il a tourné il y a moins de 2 h : on pose un départ fixe (jour J du banc)
const start = (ts, echt) => q(`update public.netz_motor_uhr set an_seit = $1, echt_seit = $2, letzter_lauf = now(),
  letzter_modus = $3 where id = 1`, [ts, echt ? ts : null, echt ? "echt" : "test"]);
const wt = async (tag, n) => (await eins("select public.netz_motor_werktage_plus($1::date, $2)::text d", [tag, n])).d;
const berlinHeute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await heute("2026-12-01");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG melden","frist_werktage":1}]'),
    ('lohn_monat', 'Monatsabschluss', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Abschluss","frist_werktage":2}]')
    on conflict do nothing`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · le moteur côté serveur (20261201001000 … 001200)", () => {
  it("① objets neufs : RLS sans policy, aucun droit public/anon/authenticated, jamais delete ; definer + search_path ''", async () => {
    for (const t of ["netz_motor_einstellungen", "netz_motor_einstellungen_verlauf", "netz_motor_stufen", "netz_motor_vorgaenge", "netz_motor_aktionen", "netz_motor_uhr"]) {
      const r = await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = $1) pol,
        has_table_privilege('service_role', 'public.' || $1, 'delete') del, has_table_privilege('authenticated', 'public.' || $1, 'select') auth,
        has_table_privilege('anon', 'public.' || $1, 'select') anon from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, pol: 0, del: false, auth: false, anon: false });
    }
    const fns = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'netz\\_motor\\_%'`);
    expect(fns.length).toBe(29);   // 24.12 (A5) : + netz_motor_empfaenger_basis (20261223141000 : le corps d'hier, renommé, fermé comme les autres)
    expect(fns.map((f) => f.s)).toContain("netz_motor_empfaenger_basis(integer,text,date)");
    const rpc = ["netz_motor_lesen()", "netz_motor_entscheiden(uuid,text)", "netz_motor_stufe_setzen(text,text,text,integer,text)",
      "netz_motor_einstellungen_setzen(jsonb,text,integer)"];
    for (const f of fns) {
      expect(f, f.s).toMatchObject({ d: true, c: ['search_path=""'], anon: false });
      expect(f.auth, f.s).toBe(rpc.includes(f.s));
    }
  });

  it("② clés AUS : le passage ne lit que la clé et n'écrit rien ; la liste d'hier ; corps = 900300 à une ligne près", async () => {
    const id = await vorschlag({ anlass: "arbeitsunfall:a0", quelle: "glocke:arbeitsunfall" });   // aucune Glocke : le fait est absent
    const vorher = await eins("select row_to_json(u)::text u from public.netz_motor_uhr u");
    expect(await ticken()).toEqual({ lauf: "aus" });
    expect(await eins("select row_to_json(u)::text u from public.netz_motor_uhr u")).toEqual(vorher);
    for (const t of ["netz_motor_aktionen", "netz_motor_vorgaenge", "netz_motor_stufen"]) expect(await zaehle(t), t).toBe(0);
    expect((await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r")).map((v) => v.id)).toEqual([id]);
    expect(await als("chefin", "select public.netz_motor_lesen() r")).toMatch(/^42501 .*ausgeschaltet/);
    expect(await eins("select public.netz_motor_vorschlag_zu($1) r", [id])).toEqual({ r: false });
    // le corps redéfini : celui de 20261128900300 à UNE ligne près (remplacée par deux)
    const live = (await eins("select prosrc s from pg_proc where oid = 'public.tagesbericht_netz_vorschlaege_lesen()'::regprocedure")).s;
    expect(live).toBe(QV ? lesenKoerper(QV) : lesenKoerper(M3));   // M9 (03.12) netz-qv : le corps en vigueur = la dernière migration
    const neu = lesenKoerper(M3);
    const alt = LESEN_ALT.split("\n"); const jetzt = neu.split("\n");
    const weg = alt.filter((l) => !jetzt.includes(l)); const dazu = jetzt.filter((l) => !alt.includes(l));
    expect(weg.map((l) => l.trim())).toEqual(["from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'), '[]'::jsonb);"]);
    expect(dazu.map((l) => l.trim())).toEqual(["from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'",
      expect.stringMatching(/^and not public\.netz_motor_vorschlag_zu\(v\.id\)\), '\[\]'::jsonb\);\s+-- M9 \(01\.12\)/)]);
    const ohne = (zs) => zs.filter((l) => !weg.includes(l) && !dazu.includes(l));
    expect(ohne(jetzt)).toEqual(ohne(alt));
    const acl = (await eins("select proacl::text a from pg_proc where oid = 'public.tagesbericht_netz_vorschlaege_lesen()'::regprocedure")).a;
    expect(acl).toMatch(/authenticated=X/); expect(acl).not.toMatch(/anon=X/);
    await q("update public.tagesbericht_netz_vorschlaege set stand = 'verworfen' where id = $1", [id]);
  });

  it("③ garde-fous §7 : refus 22023 au-dessus de 1 ; écrit en direct, ramené à 1 et tracé ; effectif ≤ 1 même simulé", async () => {
    await schalter({ "netz:motor_1201": "an", "netz:stufen_1201": "an" });
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'lohn_monat', 'alle', 3, 'essai') r")).toMatch(/^22023 Schutz \(paie\)/);
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('signal', 'ereignis:rechnung:ueberfaellig', 'erinnern', 2, null) r")).toMatch(/^22023 Schutz \(kunde\)/);
    // M9 (01.12) netz-motor-2 R4 : la paie = niveau 0 (hier : 1 accepté) — au-dessus de 0, refus ; 0 accepté
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'lohn_monat', 'alle', 1, null) r")).toMatch(/^22023 Schutz \(paie\)/);
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'lohn_monat', 'alle', 0, null) r")).toMatchObject({ stufe: 0, schutz: "paie" });
    // M9 (01.12) netz-motor-2 R5 : la répartition Q-A n'est plus un défaut global ; le banc l'ouvre élément par élément pour arbeitsunfall
    for (const [ak, st] of [["schliessen", 3], ["erinnern", 3], ["starten", 2], ["weitergeben", 2]]) {
      expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'arbeitsunfall', $1, $2, 'Q-A, banc') r", [ak, st])).toMatchObject({ stufe: st, schutz: null });
    }
    expect(await als("lnb", "select public.netz_motor_stufe_setzen('ablauf', 'arbeitsunfall', 'alle', 1, null) r")).toMatch(/^42501 /);
    // service_role écrit en direct un 3 : le déclencheur le ramène à 1 et garde la trace
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('schritt', 'lohn_monat#1', 'schliessen', 3)");
    expect(await eins("select stufe, gewollt, schutz from public.netz_motor_stufen where element = 'lohn_monat#1'")).toEqual({ stufe: 0, gewollt: 3, schutz: "paie" });   // M9 (01.12) netz-motor-2 R4 (hier : stufe 1)
    for (const sim of [false, true]) {
      expect((await eins("select public.netz_motor_stufe('schliessen', 'lohn_monat', 1, 'glocke:x', $1) r", [sim])).r).toMatchObject({ stufe: 0, schutz: "paie" });   // M9 (01.12) netz-motor-2 R4 (hier : stufe 1)
      expect((await eins("select public.netz_motor_stufe('schliessen', 'arbeitsunfall', 1, 'glocke:arbeitsunfall', $1) r", [sim])).r).toMatchObject({ stufe: 3, schutz: null });
    }
    const kat = async (a, s) => (await eins("select public.netz_motor_schutz($1, null, $2) k", [a, s])).k;
    expect(await kat("urlaub_antrag", null)).toBe("paie");
    expect(await kat("nichtkonformitaet_abmahnung", null)).toBe("person");
    expect(await kat(null, "ereignis:verwaltung:unterschrift_fehlt")).toBe("signatur");
    expect(await kat("rueckzahlung", null)).toBe("geld");
    expect(await kat("fahrzeug_verschrottung", null)).toBe("irreversibel");
    expect(await kat("arbeitsunfall", "glocke:arbeitsunfall")).toBeNull();
    // stufen AUS : tout est ramené à 1 (la répartition Q-A reste proposée, inerte)
    await schalter({ "netz:stufen_1201": "aus" });
    expect((await eins("select public.netz_motor_stufe('schliessen', 'arbeitsunfall', 1, 'glocke:arbeitsunfall', false) r")).r).toMatchObject({ stufe: 1, gewollt: 3 });
    expect((await eins("select public.netz_motor_werte() -> 'stufen_standard' r")).r).toEqual({ schliessen: 1, erinnern: 1, starten: 1, weitergeben: 1 });   // M9 (01.12) netz-motor-2 R5 (hier : la répartition Q-A 3/3/2/2 en défaut)
  });

  it("④ mode test (réglage par défaut, puis clé) : calculé et journalisé « simuliert », RIEN n'est exécuté", async () => {
    await start(new Date(Date.now() - 60_000).toISOString(), false);
    expect((await eins("select public.netz_motor_testmodus() t")).t).toBe(true);   // le défaut
    await q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id, zurueckgezogen_am) values ($1, 'arbeitsunfall', 'x', 't1', now())", [GF]);
    const id = await vorschlag({ anlass: "arbeitsunfall:t1", quelle: "glocke:arbeitsunfall" });
    await ketten([["arbeitsunfall", "t2", ["erledigt", "offen"]]]);
    const r = await ticken();
    expect(r).toMatchObject({ lauf: "test", ausgefuehrt: 0, glocken: 0 });
    expect(await zaehle("netz_motor_aktionen", "simuliert")).toBeGreaterThan(0);
    expect(await zaehle("netz_motor_aktionen", "not simuliert")).toBe(0);
    expect(await eins("select zustand, schluessel, stufe from public.netz_motor_aktionen where vorschlag_id = $1", [id]))
      .toEqual({ zustand: "simuliert", schluessel: `sim:schliessen:vorschlag:${id}`, stufe: 3 });   // le niveau PROPOSÉ (Q-A), simulé
    expect(await glocken()).toBe(0);
    expect((await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r")).map((v) => v.id)).toContain(id);
    expect(await ticken()).toMatchObject({ lauf: "test", neu: 0 });   // rejeu : rien de neuf
    // la clé force le mode test même si le réglage l'éteint
    await schalter({ "netz:echtbetrieb_freigabe": "an" });   // M9 (01.12) netz-steuerung-6 (2) : testmodus=false exige la décision écrite (hier : sans)
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"testmodus\": false}'::jsonb, 'essai', 1) r")).toMatchObject({ version: 2 });
    await schalter({ "netz:testmodus_1201": "an" });
    expect((await eins("select public.netz_motor_testmodus() t")).t).toBe(true);
    expect(await ticken()).toMatchObject({ lauf: "test", ausgefuehrt: 0 });
    expect(await glocken()).toBe(0);
    await schalter({ "netz:testmodus_1201": "aus" });
  });

  it("⑤ point de départ : allumage réel avec un arriéré de 12 → 0 cloche, 0 fermeture ; puis au plus le plafond par passage", async () => {
    await schalter({ "netz:stufen_1201": "an" });   // le pire cas : niveaux 2/3 honorés dès l'allumage
    await q("update public.netz_motor_uhr set letzter_lauf = now() - interval '3 hours' where id = 1");   // M9 (01.12) netz-motor-3 B : une pause ne remet plus rien à zéro ; le départ réel vient du premier passage avec testmodus éteint (④) (hier : pause > 2 h = nouveau départ)
    const avant = await zaehle("netz_motor_aktionen", "not simuliert");
    for (let i = 0; i < 12; i += 1) {
      await vorschlag({ anlass: `arbeitsunfall:alt${i}`, quelle: "glocke:arbeitsunfall", am: "2026-11-20T08:00:00Z" });   // né avant le départ
      await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('arbeitsunfall', 2, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01T08:00:00Z')`, [`alt${i}`, VW]);   // très en retard
    }
    await heute(berlinHeute());
    const r = await ticken();
    expect(r).toMatchObject({ lauf: "echt", glocken: 0 });
    expect(await glocken()).toBe(0);
    expect(await zaehle("netz_motor_aktionen", "not simuliert") - avant).toBe(0);
    const u = await eins("select an_seit, echt_seit from public.netz_motor_uhr");
    expect(u.echt_seit).not.toBeNull();
    // une semaine plus tard (jours ouvrés) : l'escalade commence, PLAFONNÉE (max_glocken_pro_lauf = 10)
    await heute(await wt(berlinHeute(), 5));
    const r2 = await ticken();
    expect(r2.glocken).toBeLessThanOrEqual(10);
    expect(r2.glocken).toBeGreaterThan(0);
    expect(r2.gekappt).toBeGreaterThan(0);
    expect(await zaehle("netz_motor_aktionen", "aktion = 'erinnern' and palier > 1 and not simuliert")).toBe(0);   // un palier par jour
    expect(await zaehle("netz_motor_aktionen", "aktion = 'schliessen' and vorschlag_id is not null and not simuliert")).toBe(0);   // l'arriéré n'est jamais fermé
    // ces étapes ne gênent plus la suite : fermées à la main (trace d'un humain)
    await q(`update public.netz_motor_vorgaenge set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = $1, grund = 'banc'
      where stand = 'offen'`, [GF]);
    await q("update public.netz_motor_aktionen set zustand = 'hinfaellig', erledigt_am = now() where zustand = 'wartet'");
  });

  it("⑥ fermeture observée + relais au porteur du jour ; niveau 2 : Einspruch = rien, sinon exécuté après le délai", async () => {
    const J = await wt(await wt(berlinHeute(), 10), 0);   // un jour ouvré, deux semaines après aujourd'hui (horloge réelle)
    await heute(J);
    await start(new Date(Date.now() - 86_400_000).toISOString(), true);
    await schalter({ "netz:stufen_1201": "an" });
    await ketten([["arbeitsunfall", "u2", ["offen", "offen"]], ["arbeitsunfall", "u3", ["offen", "offen"]]]);
    expect(await ticken()).toMatchObject({ lauf: "echt", beobachtet: 2, glocken: 0 });
    const v2 = await eins("select *, frist::text f from public.netz_motor_vorgaenge where anlass = 'u2' and nr = 1");
    expect(v2).toMatchObject({ herkunft: "dossier", traeger: EL, traeger_art: "haupt", stand: "offen", f: J });
    // le fait : l'étape 1 est faite au dossier
    await ketten([["arbeitsunfall", "u2", ["erledigt", "offen"]], ["arbeitsunfall", "u3", ["erledigt", "offen"]]]);
    const n0 = await zaehle("netz_motor_vorgaenge");
    await ticken();
    expect(await zaehle("netz_motor_vorgaenge")).toBe(n0);   // aucune ligne effacée, aucune étape 2 ouverte en douce
    expect(await eins("select stand, geschlossen_von, grund from public.netz_motor_vorgaenge where id = $1", [v2.id]))
      .toEqual({ stand: "geschlossen", geschlossen_von: "motor", grund: "erledigt" });
    const rel = await q("select id, anlass, zustand, stufe, faellig_ab from public.netz_motor_aktionen where aktion = 'weitergeben' and not simuliert order by anlass");
    expect(rel.map((a) => [a.anlass, a.zustand, a.stufe])).toEqual([["u2", "wartet", 2], ["u3", "wartet", 2]]);
    expect(new Date(rel[0].faellig_ab).getTime()).toBeGreaterThan(Date.now() + 23 * 3600_000);   // 24 h d'Einspruch
    // Einspruch sur u2 (la Leitung) ; u3 laissé courir ; le délai passe
    expect(await als("lnb", "select public.netz_motor_entscheiden($1, 'nein') r", [rel[0].id])).toMatch(/^42501 /);
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [rel[0].id])).toEqual({ id: rel[0].id, zustand: "eingespruch" });
    await q("update public.netz_motor_aktionen set faellig_ab = now() - interval '1 minute' where aktion = 'weitergeben'");
    const g0 = await glocken(VW);
    await ticken();
    expect(await eins("select zustand from public.netz_motor_aktionen where id = $1", [rel[0].id])).toEqual({ zustand: "eingespruch" });
    expect(await eins("select zustand, empfaenger from public.netz_motor_aktionen where id = $1", [rel[1].id])).toEqual({ zustand: "ausgefuehrt", empfaenger: [VW] });
    const t = (await eins("select public.tagesbericht_traeger_am('verwaltung', $1::date) t", [J])).t;
    expect(t.traeger).toBe(VW);
    expect(await eins("select traeger, herkunft, frist::text from public.netz_motor_vorgaenge where anlass = 'u3' and nr = 2"))
      .toEqual({ traeger: t.traeger, herkunft: "dossier", frist: await wt(J, 1) });
    expect(await glocken(VW)).toBe(g0 + 1);
    expect(await zaehle("notifications", "typ = 'netz_motor' and empfaenger_id = $1 and quelle_id = $2", [VW, `netz:motor:${rel[1].id}`])).toBe(1);
    // u2 : l'Einspruch tient — l'étape 2 est suivie (observée), mais personne n'a été sonné par un relais
    expect(await zaehle("netz_motor_aktionen", "aktion = 'weitergeben' and anlass = 'u2' and zustand = 'ausgefuehrt'")).toBe(0);
    // une proposition dont la Glocke est retirée (née après le départ) : fermée par le moteur (niveau 3), jamais effacée
    await q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'arbeitsunfall', 'x', 'w1')", [GF]);
    const pid = await vorschlag({ tun: "melden", nr: 1, anlass: "arbeitsunfall:w1", quelle: "glocke:arbeitsunfall" });
    await ticken();
    expect(await zaehle("netz_motor_aktionen", "vorschlag_id = $1 and aktion = 'schliessen'", [pid])).toBe(0);   // le fait est là
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'w1'");
    await ticken();
    expect(await eins("select zustand, erledigt_von, grund from public.netz_motor_aktionen where vorschlag_id = $1", [pid]))
      .toEqual({ zustand: "ausgefuehrt", erledigt_von: "motor", grund: "signal_weg" });
    expect((await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r")).map((v) => v.id)).not.toContain(pid);
    expect(await eins("select stand from public.tagesbericht_netz_vorschlaege where id = $1", [pid])).toEqual({ stand: "offen" });
  });

  it("⑦ escalade : rappel → remplaçant → Leitung → GF, un palier par jour ouvré, une cloche par palier (idempotent)", async () => {
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"paliers\": {\"erinnerung\": 1, \"vertretung\": 2, \"leitung\": 3, \"gf\": 4}}'::jsonb, 'banc', 2) r"))
      .toMatchObject({ version: 3 });
    const v = await eins("select id, frist::text from public.netz_motor_vorgaenge where anlass = 'u3' and nr = 2");
    const erwartet = [[1, [VW]], [2, [VT]], [3, [EL]], [4, null]];
    for (const [p, an] of erwartet) {
      await heute(await wt(v.frist, p));
      await ticken(); await ticken();   // deux passages le même jour : un seul palier
      const a = await q("select palier, zustand, empfaenger from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern' and not simuliert order by palier", [v.id]);
      expect(a.map((x) => x.palier)).toEqual(Array.from({ length: p }, (_, i) => i + 1));
      expect(a[p - 1].zustand).toBe("ausgefuehrt");
      if (an) expect(a[p - 1].empfaenger).toEqual(an);
      else expect(a[p - 1].empfaenger).toContain(GF);
    }
    const n = await glocken();
    await heute(await wt(v.frist, 9));
    await ticken();
    expect(await glocken()).toBe(n);   // plus de palier après le 4e
    const p2 = await eins("select id from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'erinnern' and palier = 2", [v.id]);
    expect(await zaehle("notifications", "typ = 'netz_motor' and quelle_id = $1 and empfaenger_id = $2", [`netz:motor:${p2.id}`, VT])).toBe(1);
  });

  it("⑧ démarrage d'un Ablauf (niveau 2) ; niveau 0 = rien ; niveau 1 = proposé, un humain confirme ; garde-fou = proposé", async () => {
    await heute(await wt(berlinHeute(), 40));
    await q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'arbeitsunfall', 'x', 's1')", [GF]);
    const id = await vorschlag({ anlass: "arbeitsunfall:s1", quelle: "glocke:arbeitsunfall" });
    await ticken();
    const a = await eins("select id, zustand, stufe from public.netz_motor_aktionen where vorschlag_id = $1 and aktion = 'starten'", [id]);
    expect(a).toMatchObject({ zustand: "wartet", stufe: 2 });
    expect(await zaehle("netz_motor_vorgaenge", "anlass = 'arbeitsunfall:s1'")).toBe(0);
    await q("update public.netz_motor_aktionen set faellig_ab = now() - interval '1 minute' where id = $1", [a.id]);
    const g = await glocken(EL);
    await ticken();
    expect(await eins("select herkunft, traeger, signal, vorschlag_id from public.netz_motor_vorgaenge where anlass = 'arbeitsunfall:s1' and nr = 1"))
      .toEqual({ herkunft: "motor", traeger: EL, signal: "glocke:arbeitsunfall", vorschlag_id: id });
    expect(await glocken(EL)).toBe(g + 1);
    expect((await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r")).map((v) => v.id)).not.toContain(id);
    // la raison disparaît : l'étape se ferme seule (signal_weg), sans relais
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = 's1'");
    await ticken();
    expect(await eins("select stand, geschlossen_von, grund from public.netz_motor_vorgaenge where anlass = 'arbeitsunfall:s1'"))
      .toEqual({ stand: "geschlossen", geschlossen_von: "motor", grund: "signal_weg" });
    expect(await zaehle("netz_motor_aktionen", "aktion = 'weitergeben' and anlass = 'arbeitsunfall:s1'")).toBe(0);
    // niveau 0 sur le signal : rien
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('signal', 'glocke:arbeitsunfall', 'starten', 0, 'banc') r")).toMatchObject({ stufe: 0 });
    await q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'arbeitsunfall', 'x', 's2')", [GF]);
    const id0 = await vorschlag({ anlass: "arbeitsunfall:s2", quelle: "glocke:arbeitsunfall" });
    await ticken();
    expect(await zaehle("netz_motor_aktionen", "vorschlag_id = $1", [id0])).toBe(0);
    // niveau 1 (clé stufen AUS) : la fermeture est PROPOSÉE ; la Leitung confirme → exécutée, tracée à son nom
    await schalter({ "netz:stufen_1201": "aus" });
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = 's2'");
    await ticken();
    const p1 = await eins("select id, zustand, stufe, gewollt from public.netz_motor_aktionen where vorschlag_id = $1", [id0]);
    expect(p1).toMatchObject({ zustand: "vorgeschlagen", stufe: 1, gewollt: 3 });
    await q("update public.netz_motor_aktionen set erstellt_am = erstellt_am - interval '1 day' where id = $1", [p1.id]);
    await ticken();
    expect(await eins("select zustand from public.netz_motor_aktionen where id = $1", [p1.id])).toEqual({ zustand: "vorgeschlagen" });
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'ja') r", [p1.id])).toEqual({ id: p1.id, zustand: "ausgefuehrt" });
    expect(await eins("select erledigt_von from public.netz_motor_aktionen where id = $1", [p1.id])).toEqual({ erledigt_von: GF });
    // un garde-fou, même avec la clé stufen AN : proposé seulement
    await schalter({ "netz:stufen_1201": "an" });
    // M9 (01.12) netz-motor-2 R4 : la paie = niveau 0 — l'étape n'est pas même suivie, aucun geste (hier : fermeture proposée, stufe 1)
    await ketten([["lohn_monat", "m1", ["offen"]]]);
    await ticken();
    await ketten([["lohn_monat", "m1", ["erledigt"]]]);
    await ticken();
    expect(await zaehle("netz_motor_vorgaenge", "ablauf_id = 'lohn_monat'")).toBe(0);
    expect(await zaehle("netz_motor_aktionen", "ablauf_id = 'lohn_monat'")).toBe(0);
    // un autre garde-fou (kunde), ouvert à 3 à l'Ablauf : ramené à 1, proposé seulement (le cas que B montrait avec la paie)
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('rechnung_pruefen', 'Rechnung prüfen', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Prüfen","frist_werktage":2}]') on conflict do nothing`);
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'rechnung_pruefen', 'alle', 3)");
    await ketten([["rechnung_pruefen", "r1", ["offen"]]]);
    await ticken();
    await ketten([["rechnung_pruefen", "r1", ["erledigt"]]]);
    await ticken();
    expect(await eins("select a.zustand, a.stufe, a.schutz from public.netz_motor_aktionen a join public.netz_motor_vorgaenge v on v.id = a.vorgang_id where v.ablauf_id = 'rechnung_pruefen' and a.aktion = 'schliessen'"))
      .toEqual({ zustand: "vorgeschlagen", stufe: 1, schutz: "kunde" });
  });

  it("⑨ mode test rallumé : les gestes en attente ne partent pas ; confirmer = 55000 ; réglages : version, schutz_extra", async () => {
    await schalter({ "netz:testmodus_1201": "an" });
    const p = await eins("select id from public.netz_motor_aktionen where zustand = 'vorgeschlagen' limit 1");
    expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'ja') r", [p.id])).toMatch(/^55000 /);
    const g = await glocken();
    await ticken();
    expect(await glocken()).toBe(g);
    await schalter({ "netz:testmodus_1201": "aus" });
    await ticken();   // M9 (01.12) netz-motor-2 R3a : le départ réel repris d'abord — un geste en attente né AVANT tombe hinfaellig (hier : pas de passage ici)
    // une action de niveau 2 en attente, puis la clé stufen éteinte : le moteur rejuge le niveau et la rend à la Leitung
    const w = (await eins(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, faellig_ab)
      values ('banc:wartet', 'weitergeben', 'arbeitsunfall', 2, 'b1', 2, 'wartet', now() - interval '1 minute') returning id`)).id;
    await schalter({ "netz:stufen_1201": "aus" });
    await ticken();
    expect(await eins("select zustand, stufe, faellig_ab from public.netz_motor_aktionen where id = $1", [w])).toEqual({ zustand: "vorgeschlagen", stufe: 1, faellig_ab: null });
    await schalter({ "netz:stufen_1201": "an" });
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"schutz_extra\": [\"arbeitsunfall\"]}'::jsonb, 'banc', 3) r")).toMatchObject({ version: 4 });
    expect((await eins("select public.netz_motor_schutz('arbeitsunfall', 1, null) k")).k).toBe("extra");
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"schutz_extra\": []}'::jsonb, 'banc', 4) r")).toMatch(/^22023 Schutz/);
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"testmodus\": true}'::jsonb, 'banc', 1) r")).toMatch(/^PT409 /);
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"boese\": 1}'::jsonb, 'banc', 4) r")).toMatch(/^22023 /);
    expect(await zaehle("netz_motor_einstellungen_verlauf")).toBe(3);
    const l = await als("chefin", "select public.netz_motor_lesen() r");
    expect(l).toMatchObject({ testmodus: false, stufen_an: true });
    expect(JSON.stringify(l)).not.toContain(VW);   // jamais un destinataire
    expect(await als("lnb", "select public.netz_motor_lesen() r")).toMatch(/^42501 /);
  }, 300_000);   // rouges-1202 : défaut 20 s trop court sous charge ; assertions identiques

  it("⑩ texte, rejeu, inverses : rien d'effacé ; aucune table de paie ; inverses refusent (55000) ; 001200 inverse = corps d'hier", async () => {
    for (const m of [M1, M2, M3]) {
      const code = m.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+(table|column)|cron\.schedule/i);
      expect(code).not.toMatch(/(from|join|into|update)\s+public\.(lohn|urlaub|abwesen|zeitbefund|stundenzettel)/i);
      expect(code).not.toMatch(/create or replace function public\.(notification_upsert|tagesbericht_traeger_am)\b/);
    }
    const n = await zaehle("netz_motor_aktionen");
    await db.exec(M1); await db.exec(M2); await db.exec(M3);   // rejouables
    expect(await zaehle("netz_motor_aktionen")).toBe(n);
    for (const inv of [I3, I2, I1]) {
      let e = null;
      try { await db.exec(inv); } catch (x) { e = x; }
      expect(e?.code).toBe("55000");
    }
    await schalter({ "netz:motor_1201": "aus", "netz:stufen_1201": "aus" });
    for (const inv of [I2, I1]) {   // les données restent : refus
      let e = null;
      try { await db.exec(inv); } catch (x) { e = x; }
      expect(e?.code).toBe("55000");
    }
    await db.exec(I3);
    expect((await eins("select prosrc s from pg_proc where oid = 'public.tagesbericht_netz_vorschlaege_lesen()'::regprocedure")).s).toBe(LESEN_ALT);
    expect((await eins("select to_regprocedure('public.netz_motor_vorschlag_zu(uuid)') f")).f).toBeNull();
    await db.exec(M3);
    expect(await ticken()).toEqual({ lauf: "aus" });
  });
});
