// ============================================================
//  TAGESBERICHT · E4 — LES ZIELGESPRÄCHE DANS L'AUSKUNFT Art. 15 (20261125380000) sous un vrai Postgres (PGlite).
//  Réserve R3 du verdict k97p E4 r1 (M8.tb2) : avant d'allumer tagesbericht:zielgespraech, l'Auskunft rend aussi
//  ce qu'E4 stocke sur la personne.
//  Le monde : toutes les migrations ; le module joué après les droits de table de Supabase (comme en prod) ; puis la
//  CHAÎNE RÉELLE en FIXTURES (__tests__/fixtures/, md5 épinglés, jamais dans supabase/migrations) : D1 200000,
//  B 220000, G3 230000 (dépôt), E 240000, A+3 310000, D4 320000 ; G1 260000 (dépôt) ; F2 280000 ; G1 340000
//  (dépôt) ; E4 300000 (fixture c84245982f93) ; F2 350000 (dépôt) ; puis la nôtre. Données INVENTÉES, rôles seulement.
//   ⓪ la garde : sans E4 → P0001 ; sans l'Auskunft de F2 (350000) → P0001 ; l'Auskunft d'avant reste ; md5 des fixtures
//   ⓪bis le rouge d'abord : sans 380000, la section est absente (MUTANT=ohne380 : ②, ⑤ et ⑥ tombent)
//   ① sans entretien : le JSON de F2 au bit près (sommaire ET année)
//   ② la personne concernée : le sommaire de F2 + `zielgespraeche` (préparation, protocole clos, Stellungnahme,
//     dates, statut, liens vers ses objectifs)
//   ③ aucune donnée d'un tiers (ni l'entretien d'un autre, ni l'uuid de la GF ; la GF n'a pas de section)
//   ④ aucun champ privé exclu (le brouillon du protocole de la GF tant que l'entretien n'est pas clos ; gf_id)
//   ⑤ le texte : le bloc de F2 MOT POUR MOT avec la seule insertion E4 ; rien d'autre redéfini ; droits ;
//     ni event_log ni app_state ; aucun DELETE
//   ⑥ aller → retour (le corps de F2 À L'OCTET : md5 du prosrc égal, ACL égale) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MUTANT = process.env.MUTANT || "";
const MIG = "20261125380000_tagesbericht_auskunft_zielgespraech.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125380000_tagesbericht_auskunft_zielgespraech_inverse.sql");
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const G1A = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const F2A = "20261125350000_tagesbericht_auskunft_vorschlag.sql";
const F2A_PFAD = path.join(process.cwd(), "supabase", "migrations", F2A);
const PURGEN = ["20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql"];
const FIX = path.join(process.cwd(), "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
/** La vraie chaîne, en fixtures, md5 épinglés : D1, B, E, A+3, D4 r1b, F2 r1, E4 r1. */
const KETTE = {
  d1: ["20261125200000_tagesbericht_vertretung.sql", "9cb200f70358"],
  b: ["20261125220000_tagesbericht_dialog.sql", "13c71ade897f"],
  e: ["20261125240000_tagesbericht_ziele.sql", "b37181f38df9"],
  a3: ["20261125310000_tagesbericht_dsgvo_etapes.sql", "b9758599b121"],
  d4: ["20261125320000_tagesbericht_uebergabe.sql", "54c673115e4d"],
  f2: ["20261125280000_tagesbericht_vorschlag.sql", "9e0b099abc50"],
  e4: ["20261125300000_tagesbericht_zielgespraech.sql", "c84245982f93"],
};

const uid = (i) => `00000000-0000-4000-8000-0000112538${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbe4a.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbe4a.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
  carl: { sub: uid(3), email: "person-c@tbe4a.test",  role: "disposition", drole: "verwaltung", name: "Person C",  aktiv: true },
  dora: { sub: uid(4), email: "person-d@tbe4a.test",  role: "disposition", drole: "kraftstoff", name: "Person D",  aktiv: true },
});
const Z = { bea: uid(31), carl: uid(32) };
const G = { beaZu: uid(41), beaPlan: uid(42), beaAb: uid(43), carl: uid(44) };
/** Les textes PRIVÉS de la GF (brouillon du protocole d'un entretien non clos) : jamais rendus. */
const GEHEIM = ["GF-ENTWURF-GEHEIM-1", "GF-ENTWURF-ABGESAGT-2"];
/** Ce qui appartient à Carl : jamais chez Bea, ni chez la GF, ni chez Dora. */
const CARL = ["Carl-Vorbereitung", "Carl-Protokoll", "Carl-Stellungnahme", "Carl-Ziel", G.carl, Z.carl];
const BEA = ["Bea-Vorbereitung", "Bea-Protokoll", "Bea-Entwurf-eigen", "Bea-Ziel", G.beaZu, G.beaPlan, G.beaAb, Z.bea];
const AN = { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:vorschlag": "an",
  "tagesbericht:dialog": "an", "tagesbericht:ziele": "an", "tagesbericht:vertretung": "an", "tagesbericht:zielgespraech": "an" };
const FELDER = ["archiviert", "bestaetigt_am", "datum", "erstellt_am", "freigegeben_am", "geaendert_am", "gefuehrt_am",
  "id", "korrekturen", "protokoll", "status", "stellungnahme", "stellungnahme_am", "termin_ref", "version", "vorbereitung", "ziele"];

let db, ohneE4Fehler, ohneF2aFehler, vorProsrc, nachOhneE4, nachOhneF2a, f2Prosrc, f2Acl, vorher, vorherJahr, vorMig, J;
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
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const prosrc = async () => eins(`select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure('public.tagesbericht_auskunft(integer)')`);
const lies = (p) => fs.readFileSync(p, "utf8");
const fixSpielen = (k) => db.exec(ohneSupabaseExtension(lies(path.join(FIX, KETTE[k][0]))));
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

async function daten() {
  await q("insert into public.tagesbericht_funktionen (id, name) values ('tank', 'Tank') on conflict do nothing");
  const ziel = (id, wer, titel) => q(`insert into public.tagesbericht_ziele (id, art, profil_id, titel, von, bis, messart, stand)
    values ($1, 'person', $2, $3, '2026-01-01', '2026-12-31', 'meilensteine', 'offen')`, [id, K[wer].sub, titel]);
  await ziel(Z.bea, "bea", "Bea-Ziel");
  await ziel(Z.carl, "carl", "Carl-Ziel");
  const gespraech = (id, wer, f) => q(`insert into public.tagesbericht_zielgespraeche
    (id, profil_id, gf_id, datum, termin_ref, status, vorbereitung, freigegeben_am, protokoll, gefuehrt_am, bestaetigt_am,
     stellungnahme, stellungnahme_am, archiviert_am, korrekturen, erstellt_am)
    values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9::jsonb, $10, $11, $12, $13, $14, $15::jsonb, $16)`,
  [id, K[wer].sub, K.gf.sub, f.datum, f.termin_ref ?? null, f.status, JSON.stringify(f.vorbereitung ?? {}), f.freigegeben_am ?? null,
    JSON.stringify(f.protokoll ?? {}), f.gefuehrt_am ?? null, f.bestaetigt_am ?? null, f.stellungnahme ?? null,
    f.stellungnahme_am ?? null, f.archiviert_am ?? null, JSON.stringify(f.korrekturen ?? []), f.erstellt_am]);
  // Bea : un entretien clos et confirmé (lié à SON objectif), un autre planifié (brouillon de la GF), un annulé
  await gespraech(G.beaZu, "bea", { datum: "2026-03-02", termin_ref: "dispo:termin:bea-1", status: "bestaetigt",
    vorbereitung: { text: "Bea-Vorbereitung" }, freigegeben_am: "2026-02-27", protokoll: { vereinbarungen: "Bea-Protokoll" },
    gefuehrt_am: "2026-03-02", bestaetigt_am: "2026-03-05",
    korrekturen: [{ art: "freigegeben", am: "2026-02-27T08:00:00+00:00" }, { art: "gefuehrt", am: "2026-03-02T10:00:00+00:00" }],
    erstellt_am: "2026-02-20T08:00:00Z" });
  await gespraech(G.beaPlan, "bea", { datum: "2026-09-01", status: "geplant", vorbereitung: { text: "Bea-Entwurf-eigen" },
    protokoll: { vereinbarungen: GEHEIM[0] }, erstellt_am: "2026-08-20T08:00:00Z" });
  await gespraech(G.beaAb, "bea", { datum: "2026-06-01", status: "abgesagt", protokoll: { vereinbarungen: GEHEIM[1] },
    archiviert_am: "2026-05-20T08:00:00Z", korrekturen: [{ art: "abgesagt", am: "2026-05-20T08:00:00+00:00" }],
    erstellt_am: "2026-05-01T08:00:00Z" });
  // Carl : une Stellungnahme (lié à SON objectif)
  await gespraech(G.carl, "carl", { datum: "2026-04-01", status: "stellungnahme", vorbereitung: { text: "Carl-Vorbereitung" },
    freigegeben_am: "2026-03-30", protokoll: { vereinbarungen: "Carl-Protokoll" }, gefuehrt_am: "2026-04-01",
    stellungnahme: "Carl-Stellungnahme", stellungnahme_am: "2026-04-03", erstellt_am: "2026-03-20T08:00:00Z" });
  await q(`insert into public.tagesbericht_zielgespraech_ziele (gespraech_id, ziel_id, erstellt_am) values
    ($1, $2, '2026-03-05T09:00:00Z'), ($3, $4, '2026-04-03T09:00:00Z')`, [G.beaZu, Z.bea, G.carl, Z.carl]);
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  expect(migrationsListe()).toContain(F2A);
  // intégration TB.2 : la chaîne (D1, B, E, A+3, D4, F2, E4) est aussi dans supabase/migrations ; hors du monde, rejouée
  // depuis les fixtures (même md5, ⓪) ; les autres étapes du module ne sont pas l'objet de ce banc (comme auftrag-auskunft)
  const OHNE = [...DAVOR, LERNEN, G1, G1A, F2A, ...PURGEN, MIG, "20261125390000_tagesbericht_purge_fenster_offen.sql"];   // R4 (390000 exige 370000) : hors de ce monde
  const DEPOT = migrationsListe().filter((f) => /_tagesbericht_/.test(f) && !OHNE.includes(f));
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...OHNE, ...DEPOT] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await fixSpielen("d1");
  await fixSpielen("b");
  await spielen(db, LERNEN);
  await fixSpielen("e");
  await fixSpielen("a3");
  await fixSpielen("d4");
  await spielen(db, G1);
  await fixSpielen("f2");
  await spielen(db, G1A);
  // ⓪ SANS E4 : la garde lève, l'Auskunft d'avant reste
  vorProsrc = await prosrc();
  ohneE4Fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  nachOhneE4 = await prosrc();
  await fixSpielen("e4");
  // ⓪ SANS l'Auskunft de F2 (350000) : la garde lève, l'Auskunft de G1 reste
  ohneF2aFehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  nachOhneF2a = await prosrc();
  await spielen(db, F2A);
  ({ m: f2Prosrc, acl: f2Acl } = await prosrc());

  await daten();
  await schalter(AN);
  J = (await eins("select extract(year from public.tagesbericht_heute())::int j")).j;
  // l'Auskunft de F2 (avant la nôtre), pour chacun, sur les mêmes données : sommaire et année
  vorher = {}; vorherJahr = {};
  for (const w of Object.keys(K)) { vorher[w] = await auskunft(w); vorherJahr[w] = await auskunft(w, J); }
  vorMig = await funktionen();
  if (MUTANT !== "ohne380") await spielen(db, MIG);
  await schalter({});
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · E4 · les Zielgespräche dans l'Auskunft (20261125380000)", () => {
  it("⓪ refuse sans E4 (P0001) ; refuse sans l'Auskunft de F2 (P0001) ; l'Auskunft d'avant reste", () => {
    expect(ohneE4Fehler).toMatch(/^P0001 E4 \(20261125300000_tagesbericht_zielgespraech\) doit être posée avant 20261125380000/);
    expect(nachOhneE4).toEqual(vorProsrc);
    expect(ohneF2aFehler).toMatch(/^P0001 F2 \(20261125350000_tagesbericht_auskunft_vorschlag\) doit être posée avant 20261125380000/);
    expect(nachOhneF2a).toEqual(vorProsrc);
    expect(f2Prosrc).not.toBe(vorProsrc.m);
  });
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés) ; une fois intégrée dans supabase/migrations, le même fichier", () => {
    for (const [f, m] of Object.values(KETTE)) {
      expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
      if (migrationsListe().includes(f)) expect(md5(lies(path.join(process.cwd(), "supabase", "migrations", f))).slice(0, 12), f + " (dépôt)").toBe(m);   // intégration TB.2
    }
  });
  it("⓪bis le rouge d'abord : sans 380000 (l'Auskunft de F2), la section est absente, même pour la personne concernée", () => {
    for (const w of Object.keys(K)) expect(vorher[w], w).not.toHaveProperty("zielgespraeche");
    expect(JSON.stringify(vorher.bea)).not.toMatch(/Bea-Vorbereitung|Bea-Protokoll/);
  });

  it("① sans entretien : le JSON de F2 au bit près (sommaire et année)", async () => {
    await schalter(AN);
    for (const w of ["gf", "dora"]) {
      const jetzt = await auskunft(w);
      expect(JSON.stringify(jetzt), w + " au bit près").toBe(JSON.stringify(vorher[w]));
      expect(jetzt).not.toHaveProperty("zielgespraeche");
    }
    for (const w of Object.keys(K)) expect(JSON.stringify(await auskunft(w, J)), "année " + w).toBe(JSON.stringify(vorherJahr[w]));
    await schalter({});
  });

  it("② la personne concernée : le sommaire de F2 + zielgespraeche (préparation, protocole clos, Stellungnahme, liens)", async () => {
    await schalter(AN);
    const b = await auskunft("bea");
    const { zielgespraeche: bz, ...bRest } = b;
    expect(JSON.stringify(bRest), "le reste = F2 au bit près").toBe(JSON.stringify(vorher.bea));
    expect(bz.map((g) => g.id), "les siens, triés par jour, annulé compris").toEqual([G.beaZu, G.beaAb, G.beaPlan]);
    for (const g of bz) expect(Object.keys(g).sort(), "liste fermée des champs").toEqual(FELDER);
    expect(bz[0]).toMatchObject({ datum: "2026-03-02", termin_ref: "dispo:termin:bea-1", status: "bestaetigt", version: 1,
      vorbereitung: { text: "Bea-Vorbereitung" }, freigegeben_am: "2026-02-27", protokoll: { vereinbarungen: "Bea-Protokoll" },
      gefuehrt_am: "2026-03-02", bestaetigt_am: "2026-03-05", stellungnahme: null, archiviert: false });
    expect(bz[0].korrekturen.map((k) => k.art)).toEqual(["freigegeben", "gefuehrt"]);
    expect(bz[0].ziele.map(({ erstellt_am, ...z }) => ({ ...z, am: new Date(erstellt_am).toISOString() })))
      .toEqual([{ ziel_id: Z.bea, titel: "Bea-Ziel", am: "2026-03-05T09:00:00.000Z" }]);
    expect(bz[1]).toMatchObject({ status: "abgesagt", archiviert: true, protokoll: null, ziele: [] });
    // planifié : SA préparation (non freigegeben) lui est rendue ; le protocole (brouillon de la GF) non
    expect(bz[2]).toMatchObject({ status: "geplant", vorbereitung: { text: "Bea-Entwurf-eigen" }, freigegeben_am: null, protokoll: null });
    // Carl : sa Stellungnahme et son lien
    const c = (await auskunft("carl")).zielgespraeche;
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ id: G.carl, status: "stellungnahme", stellungnahme: "Carl-Stellungnahme",
      stellungnahme_am: "2026-04-03", protokoll: { vereinbarungen: "Carl-Protokoll" } });
    expect(c[0].ziele.map((z) => z.ziel_id)).toEqual([Z.carl]);
    // la clé zielgespraech éteinte : l'Auskunft rend toujours ce qui est stocké (Art. 15)
    await schalter({ ...AN, "tagesbericht:zielgespraech": "aus" });
    expect((await auskunft("bea")).zielgespraeche).toEqual(bz);
    // anon et clé datenschutz absente : refus comme F2
    expect(await code(auskunft(null))).toBe("42501");
    await schalter({ ...AN, "tagesbericht:datenschutz": "aus" });
    expect(await code(auskunft("bea"))).toBe("42501");
    await schalter({});
  });

  it("③ aucune donnée d'un tiers : ni l'entretien d'un autre, ni l'uuid de la GF ; la GF n'a pas de section", async () => {
    await schalter(AN);
    const b = JSON.stringify(await auskunft("bea"));
    const c = JSON.stringify(await auskunft("carl"));
    const gf = JSON.stringify(await auskunft("gf"));
    const d = JSON.stringify(await auskunft("dora"));
    for (const s of CARL) { expect(b, "Bea : " + s).not.toContain(s); expect(gf, "GF : " + s).not.toContain(s); expect(d, "Dora : " + s).not.toContain(s); }
    for (const s of BEA) { expect(c, "Carl : " + s).not.toContain(s); expect(gf, "GF : " + s).not.toContain(s); expect(d, "Dora : " + s).not.toContain(s); }
    for (const s of [b, c]) expect(s, "jamais l'uuid de la GF").not.toContain(K.gf.sub);
    expect(JSON.parse(gf)).not.toHaveProperty("zielgespraeche");
    await schalter({});
  });

  it("④ aucun champ privé exclu : ni le brouillon du protocole de la GF (non clos), ni gf_id", async () => {
    await schalter(AN);
    const alle = [];
    for (const w of Object.keys(K)) alle.push(JSON.stringify(await auskunft(w)), JSON.stringify(await auskunft(w, J)));
    for (const s of GEHEIM) expect(alle.join("\n"), s).not.toContain(s);
    expect(alle.join("\n")).not.toMatch(/"gf_id"/);
    // le brouillon est bien en base (la GF le lit par E4) : il est exclu, pas absent
    expect((await eins("select count(*)::int n from public.tagesbericht_zielgespraeche where protokoll::text like '%GF-ENTWURF%'")).n).toBe(2);
    await schalter({});
  });

  it("⑤ le texte : le bloc de F2 mot pour mot + la seule insertion E4 ; rien d'autre redéfini ; droits ; garde en tête", async () => {
    const mig = lies(MIG_PFAD);
    const ist = block(mig, "tagesbericht_auskunft");
    const soll = block(lies(F2A_PFAD), "tagesbericht_auskunft");
    const a = ist.indexOf("    -- E4 (20261125300000 ; Auskunft 20261125380000)");
    const e = ist.indexOf("    return v_aus;\n  end if;", a);
    expect(a).toBeGreaterThan(0);
    expect(ist.slice(0, a) + ist.slice(e), "sans l'insertion : le bloc de F2 à l'octet").toBe(soll);
    expect(ist.slice(a, e)).toMatch(/^ {4}-- E4 \(20261125300000/);
    const nu = mig.replace(/--[^\n]*/g, "");
    expect(nu.match(/create or replace function/g), "une seule fonction redéfinie").toHaveLength(1);
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\balter\s+table\b|\bcreate\s+table\b|\bgrant\s+all\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state|smart_konto_ablage|40001/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu).not.toMatch(/zg\.gf_id/);
    expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*tagesbericht_zielgespraeche[\s\S]*tagesbericht_zielgespraech_ziele[\s\S]*errcode = 'P0001'[\s\S]*'''vorschlag'''[\s\S]*errcode = 'P0001'/);
    const grants = (t) => t.replace(/--[^\n]*/g, "").match(/^(revoke|grant)[^\n]*/gim);
    expect(grants(mig), "les droits de F2, mot pour mot").toEqual(grants(lies(F2A_PFAD)));
    const jetzt = Object.fromEntries((await funktionen()).map((r) => [r.sig, r.m]));
    expect(vorMig.filter((r) => jetzt[r.sig] !== r.m).map((r) => r.sig), "seule l'Auskunft a changé").toEqual(["tagesbericht_auskunft(integer)"]);
    expect(await eins(`select has_function_privilege('anon', 'public.tagesbericht_auskunft(integer)', 'execute') anon,
      has_function_privilege('authenticated', 'public.tagesbericht_auskunft(integer)', 'execute') auth,
      (select proconfig from pg_proc where oid = 'public.tagesbericht_auskunft(integer)'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = 'public.tagesbericht_auskunft(integer)'::regprocedure) def,
      (select proacl::text from pg_proc where oid = 'public.tagesbericht_auskunft(integer)'::regprocedure) ~ '(^|[{,])=X' pub`))
      .toEqual({ anon: false, auth: true, cfg: ['search_path=""'], def: true, pub: false });
    expect((await prosrc()).acl, "ACL de F2 gardée").toBe(f2Acl);
  });

  it("⑤ lire l'Auskunft n'écrit rien (ni event_log ni app_state)", async () => {
    await schalter(AN);
    const z = await zaehler();
    for (const w of Object.keys(K)) await auskunft(w);
    expect(await zaehler()).toEqual(z);
    await schalter({});
  });

  it("⑥ aller → retour (le corps de F2 à l'octet : md5 du prosrc, ACL) → re-aller", async () => {
    await schalter(AN);
    const mit = await auskunft("bea");
    expect(mit.zielgespraeche).toHaveLength(3);
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));
    expect(await prosrc(), "retour : F2 à l'octet").toEqual({ m: f2Prosrc, acl: f2Acl });
    const { zielgespraeche, ...ohne } = mit;
    expect(JSON.stringify(await auskunft("bea")), "retour : le JSON de F2").toBe(JSON.stringify(ohne));
    expect(JSON.stringify(ohne)).toBe(JSON.stringify(vorher.bea));
    expect((await eins("select count(*)::int n from public.tagesbericht_zielgespraeche")).n, "les entretiens restent").toBe(4);
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));   // l'inverse se rejoue
    expect((await prosrc()).m).toBe(f2Prosrc);
    expect(block(lies(INVERSE), "tagesbericht_auskunft"), "l'inverse porte le bloc de F2 mot pour mot").toBe(block(lies(F2A_PFAD), "tagesbericht_auskunft"));
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await auskunft("bea")).toEqual(mit);
    await schalter({});
  });
});
