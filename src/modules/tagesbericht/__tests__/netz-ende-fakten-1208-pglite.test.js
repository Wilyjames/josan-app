// ============================================================
//  M3-NE (08.12) — « FAITS DE FIN » ET « RELANCES SANS LES PARTIES FAITES » : 20261208010500 (clé netz:ende_fakten_1208).
//  PGlite. Audit des 53 circuits, socle S4 (le geste métier ne ferme pas l'étape) et S5 (relance aux parties déjà faites).
//   ① le fichier : sans les lignes « -- lot EF », ticken et ausfuehren = les corps de 20261207070500 ; l'inverse les rend ;
//      0 DELETE, aucune table de paie, minute %15 ∈ [2..9], après 20261208000700
//   ② clé AUS (absente, « aus », « AN », « true ») : prosrc (sans les lignes) = la base ; la même batterie rend À L'OCTET ce
//      que rend l'arbre SANS la migration (md5 imprimés)
//   ③ clé AN : schicht_tausch#1 ← tausch_umgesetzt, tank_beleg_fehlt#1 ← tankbeleg_mahnung, unterkunft_problem#1 ←
//      unterkunft_problem_status, unterkunft_problem#4 ← unterkunft_problem_erledigt : fermées sur le fait (fakt_da) et
//      relayées ; un autre objet, un autre départ : ouvertes ; le relais vers une étape « paie » reste retenu
//   ④ clé AN : la relance d'une étape à parties ne sonne plus les membres d'une partie déjà faite
//   ⑤ inverse : 55000 sous la clé AN ; puis les corps d'avant, les aides retirées ; rejouable
//  EF_BASIS=1 : les assertions AN (③ ④) jouées sur l'arbre SANS la migration → ROUGES (le défaut prouvé).
//  DONNÉES INVENTÉES (comptes de banc _welt.js, ids fictifs), aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spaeter1224 } from "./_spaeter1224.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261208010500_netz_ende_fakten.sql";
const CLE = "netz:ende_fakten_1208";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const P2 = lies("supabase/migrations/20261207070500_netz_profil_teile.sql");
const sub = (k) => KONTEN[k].sub;
const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : J(x)).digest("hex");
const neutral = (x) => J(x).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>")
  .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}(:\d{2})?)?/g, "<zeit>").replace(/:\d{13}\b/g, ":<ms>");
/** Les md5 imprimés ; EF_MD5=<fichier> : aussi écrits dans ce fichier (le rapport de pose les recopie). */
const zeigen = (z) => { console.log(z); if (process.env.EF_MD5) fs.appendFileSync(process.env.EF_MD5, `${z}\n`); };
const ohneEF = (s) => s.split("\n").filter((l) => !l.includes("-- lot EF")).join("\n");
const FUNKTIONEN = ["netz_motor_ticken()", "netz_motor_ausfuehren(uuid,text)"];
const KOERPER = `select coalesce(jsonb_object_agg(p.oid::regprocedure::text, p.prosrc), '{}'::jsonb) r from pg_proc p
  where p.oid in (${FUNKTIONEN.map((f) => `'public.${f}'::regprocedure`).join(", ")})`;
const HELFER = ["netz_ende_fakten_an()", "netz_ende_fakten_katalog()", "netz_ende_fakten_da(jsonb,text,text,jsonb)",
  "netz_ende_teile_offen(uuid,integer,date,uuid[])"];
/** Le corps d'une fonction tel que 20261207070500 le pose (create … $$;). */
const p2Koerper = (name) => { const a = P2.indexOf(`create or replace function public.${name}(`); return P2.slice(a, P2.indexOf("\n$$;\n", a) + 4); };
const migKoerper = (name) => { const a = MIG.indexOf(`create or replace function public.${name}(`); return MIG.slice(a, MIG.indexOf("\n$$;\n", a) + 4); };

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const eins = async (sql, p) => (await q(sql, p))[0];
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, eins, als, schalter, ohne };
};

/** Les modèles du banc (ids des Abläufe de prod, étapes ABRÉGÉES et inventées ; la catégorie de chaque étape). */
const st = (nr, titel, extra = {}) => ({ nr, funktion_id: "verwaltung", titel, frist_werktage: 2, ...extra });
const ABLAEUFE = [
  ["schicht_tausch", [st(1, "Tausch umsetzen"), st(2, "Fahrzeug anpassen")], ["frei", "frei"]],
  ["tank_beleg_fehlt", [st(1, "Beleg anmahnen"), st(2, "Fahrten bestätigen")], ["frei", "frei"]],
  ["unterkunft_problem", [st(1, "Meldung übernehmen"), st(2, "Einsatz prüfen"), st(3, "Dokumentieren"), st(4, "Problem erledigen"),
    st(5, "Kostenbeteiligung prüfen")], ["frei", "frei", "frei", "frei", "paie"]],
  ["ef_teile", [st(1, "Aufteilen", { teile: [{ profil: "teamleiter", titel: "Teil TL", frist_werktage: 1 },
    { profil: "kraftstoff", titel: "Teil KS", frist_werktage: 1 }] }), st(2, "Danach")], ["frei", "frei"]],
];

async function seed(db) {
  const H = helfer(db);
  await H.schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", "netz:schritt_ende_1204": "an",
    "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an", "netz:schritt_profil_1207": "an" });
  await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null)`, [sub("verwaltung")]);
  const klasse = (art, element, kat, fp) => H.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, $3, 'Banc EF', md5($4)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, kat, fp]);
  for (const [id, schritte, kat] of ABLAEUFE) {
    await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3)
      on conflict (id) do update set schritte = excluded.schritte, archiviert_am = null`, [id, id, J(schritte)]);
    await klasse("ablauf", id, kat.includes("paie") ? "frei" : kat[0], id);
    for (const [i, s] of schritte.entries()) await klasse("schritt", `${id}#${s.nr}`, kat[i], `${s.funktion_id}|${s.titel}`);
  }
  expect(await H.als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 50, max_glocken_pro_lauf: 50 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) for (const a of ["starten", "schliessen", "weitergeben", "erinnern"]) {
    await H.als("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, 3, 'banc') r", [id, a]);
  }
  await H.q("update public.netz_motor_uhr set an_seit = now() - interval '1 day', echt_seit = now() - interval '1 day', stufen_seit = now() - interval '1 day', letzter_lauf = now(), letzter_modus = 'echt' where id = 1");
}

let ZAEHLER = 0;   // eroeffnet_am distincts et dans le même ordre dans les deux mondes
const neuVorgang = async (db, ablauf, nr, anlass, signal) => (await helfer(db).eins(`insert into public.netz_motor_vorgaenge
  (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, frist, eroeffnet_am)
  values ($1, $2, $3, $4, 'motor', 'verwaltung', $5, current_date + 5, now() - interval '1 hour' + make_interval(secs => $6)) returning id`,
[ablauf, nr, anlass, signal, sub("verwaltung"), (ZAEHLER += 1)])).id;
const glocke = (db, typ, quelle, weg = false, an = "verwaltung", vorher = false) => helfer(db).q(`insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id, zurueckgezogen_am, created_at)
  values ($1, $2, 't', 't', $3, case when $4 then now() end, case when $5 then now() - interval '1 day' else now() end)`, [sub(an), typ, quelle, weg, vorher]);
const standVon = async (H, id) => (await H.eins("select stand || '|' || coalesce(grund, '-') r from public.netz_motor_vorgaenge where id = $1", [id])).r;
const folge = async (H, ablauf, anlass, nr) => Number((await H.eins("select count(*)::int r from public.netz_motor_vorgaenge where ablauf_id = $1 and anlass = $2 and nr = $3", [ablauf, anlass, nr])).r);

/** La batterie : les mêmes faits et gestes dans un monde ; rend tout ce qui est observable (ids neutralisés). */
async function batterie(db, tag) {
  const H = helfer(db);
  const A = {
    st: [`tausch_offen:${tag}a1`, "regel:tausch_offen"],
    st_fremd: [`tausch_offen:${tag}a2`, "regel:tausch_offen"],
    tb: [`tankbeleg_verloren_gemeldet:ks-verlust:${tag}k1`, "glocke:tankbeleg_verloren_gemeldet"],
    tb_alt: [`tankbeleg_verloren_gemeldet:ks-verlust:${tag}k2`, "glocke:tankbeleg_verloren_gemeldet"],
    up1: [`unterkunft_problem:uk-problem:${tag}p1:unterkunft`, "glocke:unterkunft_problem"],
    up4: [`unterkunft_problem:uk-problem:${tag}p4:unterkunft`, "glocke:unterkunft_problem"],
    up1_fremd: [`unterkunft_problem:uk-problem:${tag}p5:unterkunft`, "glocke:unterkunft_problem"],
    up1_anders: [`nachricht_x:uk-problem:${tag}p6:unterkunft`, "glocke:nachricht_x"],
  };
  const v = {};
  v.st = await neuVorgang(db, "schicht_tausch", 1, ...A.st);
  v.st_fremd = await neuVorgang(db, "schicht_tausch", 1, ...A.st_fremd);
  v.tb = await neuVorgang(db, "tank_beleg_fehlt", 1, ...A.tb);
  v.tb_alt = await neuVorgang(db, "tank_beleg_fehlt", 1, ...A.tb_alt);
  v.up1 = await neuVorgang(db, "unterkunft_problem", 1, ...A.up1);
  v.up4 = await neuVorgang(db, "unterkunft_problem", 4, ...A.up4);
  v.up1_fremd = await neuVorgang(db, "unterkunft_problem", 1, ...A.up1_fremd);
  v.up1_anders = await neuVorgang(db, "unterkunft_problem", 1, ...A.up1_anders);
  // les Glocken, telles que les émetteurs les nomment (ids relevés dans le code ; valeurs inventées)
  await glocke(db, "tausch_umgesetzt", `tausch-fertig:${tag}a1:ma-x1`);
  await glocke(db, "tausch_umgesetzt", `tausch-fertig:${tag}a1:ma-x2`);
  await glocke(db, "tankbeleg_verloren_gemeldet", `ks-verlust:${tag}k1`);
  await glocke(db, "tankbeleg_mahnung", `ks-beleg-mahnung:${tag}k1:3`);
  await glocke(db, "tankbeleg_verloren_gemeldet", `ks-verlust:${tag}k2`);
  await glocke(db, "tankbeleg_mahnung", `ks-beleg-mahnung:${tag}k2:3`, false, "verwaltung", true);   // relance émise AVANT l'ouverture de l'étape
  for (const p of ["p1", "p5", "p6"]) await glocke(db, "unterkunft_problem", `uk-problem:${tag}${p}:unterkunft`);
  await glocke(db, "nachricht_x", `uk-problem:${tag}p6:unterkunft`, false, "chefin");   // même objet, autre type : un autre départ (destinataire distinct : quelle_id unique par destinataire)
  await glocke(db, "unterkunft_problem_status", `uk-problem-status:${tag}p1:in_bearbeitung`);
  await glocke(db, "unterkunft_problem_status", `uk-problem-status:${tag}p6:in_bearbeitung`);
  await glocke(db, "unterkunft_problem_status", `uk-problem-status:${tag}p9:in_bearbeitung`);
  await glocke(db, "unterkunft_problem", `uk-problem:${tag}p4:unterkunft`, true);   // erledigt : les cloches du signalement retirées
  await glocke(db, "unterkunft_problem_erledigt", `uk-problem-antwort:${tag}p4`);
  // S5 : une étape à deux parties ; la partie TL faite (Erledigt du membre) ; puis une relance palier 1
  v.teile = await neuVorgang(db, "ef_teile", 1, `${tag}_ef_teile`, null);
  const r = { erl: {} };
  r.erl.tl = await H.als("teamleiter", "select public.netz_schritt_erledigt($1) r", [v.teile]);
  r.lauf1 = neutral(await H.eins("select public.netz_motor_ticken() r"));
  r.lauf2 = neutral(await H.eins("select public.netz_motor_ticken() r"));
  const ak = (await H.eins(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, signal, grund, stufe, palier,
      simuliert, zustand, erstellt_am) values ($1, 'erinnern', $2, 'ef_teile', 1, $3, null, null, 2, 1, false, 'wartet', now()) returning id`,
  [`banc:erinnern:${tag}`, v.teile, `${tag}_ef_teile`])).id;
  r.erinnern = await H.eins("select public.netz_motor_ausfuehren($1, $2) r", [ak, sub("chefin")]);   // la Leitung (p_wer ≠ motor : le niveau n'est pas rejugé)
  r.erinnern_an = (await H.eins("select coalesce(empfaenger, '{}'::uuid[]) r from public.netz_motor_aktionen where id = $1", [ak])).r.map(String).sort();
  r.stand = {};
  for (const k of Object.keys(v)) r.stand[k] = await standVon(H, v[k]);
  r.schluss = {};   // les fermetures calculées par étape : « raison|état|niveau » (le niveau vient de netz_motor_stufe, inchangé)
  for (const k of Object.keys(v)) {
    r.schluss[k] = (await H.q(`select coalesce(grund, '-') || '|' || zustand || '|' || stufe z from public.netz_motor_aktionen
      where vorgang_id = $1 and aktion = 'schliessen' and not simuliert order by erstellt_am, schluessel`, [v[k]])).map((x) => x.z);
  }
  r.folge = {
    st2: await folge(H, "schicht_tausch", A.st[0], 2), tb2: await folge(H, "tank_beleg_fehlt", A.tb[0], 2),
    up2: await folge(H, "unterkunft_problem", A.up1[0], 2), up5: await folge(H, "unterkunft_problem", A.up4[0], 5),
  };
  r.gesten = (await H.q(`select regexp_replace(schluessel, '[0-9a-f]{8}-[0-9a-f-]{27}', 'ID', 'g') || '|' || aktion || '|' || ablauf_id || '#' || coalesce(nr, 0)
      || '|' || coalesce(grund, '-') || '|' || zustand || '|' || stufe z
    from public.netz_motor_aktionen where not simuliert and (anlass like $1 or anlass like $2) order by ablauf_id, nr, aktion, schluessel`,
  [`%${tag}%`, `${tag}_%`])).map((x) => x.z.replace(/:\d{13}\|/, ":<ms>|").replace(/:\d{10}\|/, ":<s>|"));
  return { v, r };
}

let W; let B; let H; let HB;
const AN_WELT = () => (process.env.EF_BASIS ? B : W);
beforeAll(async () => {
  [W, B] = await Promise.all([weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql"] }), weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", MIGRATION, "20261208022000_netz_dossier_frist_vorgaenger.sql"] })]);   // M3-DF (08.12) : 022000 repose ticken sur ce lot (il l'exige)   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await seed(W); await seed(B);
  H = helfer(W); HB = helfer(B);
}, 900_000);
afterAll(async () => { await W?.close(); await B?.close(); });

describe("① le fichier", () => {
  it("sans les lignes « -- lot EF », ticken et ausfuehren = 20261207070500 ; l'inverse les rend ; aucun DELETE, aucune paie", () => {
    for (const f of ["netz_motor_ticken", "netz_motor_ausfuehren"]) {
      const base = p2Koerper(f);
      expect(base.length, f).toBeGreaterThan(5000);
      expect(ohneEF(migKoerper(f)), f).toBe(base);
      expect(INV, f).toContain(base);
    }
    expect(migKoerper("netz_motor_ticken").split("\n").filter((l) => l.includes("-- lot EF")).length).toBe(5);
    expect(migKoerper("netz_motor_ausfuehren").split("\n").filter((l) => l.includes("-- lot EF")).length).toBe(1);
    expect(INV).not.toContain("-- lot EF :");
    for (const t of [MIG, INV]) {
      const code = t.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\b|\btruncate\b/i);
      expect(code).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto|zeitbefund|urlaub_|abwesenheit/i);
    }
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/\bdrop\b|\balter\s+table\b|\bcreate\s+table\b/i);
    expect(Number(MIGRATION.slice(10, 12)) % 15).toBeGreaterThanOrEqual(2);
    expect(Number(MIGRATION.slice(10, 12)) % 15).toBeLessThanOrEqual(9);
    expect(MIGRATION > "20261208000700_netz_profil_verteilung_v3.sql").toBe(true);
  });
  it("le catalogue neuf : quatre étapes, chacune une Glocke et sa correspondance ; aucune ne recouvre le catalogue d'hier", async () => {
    const k = (await H.eins("select public.netz_ende_fakten_katalog() r")).r;
    expect(Object.keys(k).sort()).toEqual(["schicht_tausch#1", "tank_beleg_fehlt#1", "unterkunft_problem#1", "unterkunft_problem#4"]);
    const alt = (await H.eins("select public.netz_schritt_ende_katalog() r")).r;
    for (const [s, e] of Object.entries(k)) {
      expect(alt[s], s).toBeUndefined();
      expect(e.quelle, s).toMatch(/^glocke:[a-z_]+$/);
      expect(e.wenn).toBe("da");
      expect(Object.keys(e.bezug).filter((x) => x !== "seit_eroeffnung").sort()).toEqual(["art", "nach", "signal", "von"]);
    }
  });
});

describe("② clé AUS = l'arbre d'avant à l'octet", () => {
  it("prosrc sans les lignes « -- lot EF » = la base ; droits identiques ; les aides fermées au client", async () => {
    const k = (await H.eins(KOERPER)).r; const kb = (await HB.eins(KOERPER)).r;
    for (const f of FUNKTIONEN) expect(ohneEF(k[f]), f).toBe(kb[f]);
    const RECHTE = `select jsonb_agg(jsonb_build_object('f', f, 'r', r, 'e', has_function_privilege(r, ('public.' || f)::regprocedure, 'execute')) order by f, r) r
      from unnest($1::text[]) f, unnest(array['anon', 'authenticated', 'service_role']) r`;
    expect((await H.eins(RECHTE, [FUNKTIONEN])).r).toEqual((await HB.eins(RECHTE, [FUNKTIONEN])).r);
    for (const f of HELFER) {
      expect((await H.eins(`select has_function_privilege('authenticated', 'public.${f}'::regprocedure, 'execute') r`)).r, f).toBe(false);
      expect((await H.eins(`select has_function_privilege('anon', 'public.${f}'::regprocedure, 'execute') r`)).r, f).toBe(false);
    }
    zeigen(`[EF] md5 corps (sans lignes EF) ${md5(FUNKTIONEN.map((f) => ohneEF(k[f])).join("\n"))} = base ${md5(FUNKTIONEN.map((f) => kb[f]).join("\n"))}`);
  });
  it("la batterie (faits de fin, autres objets, partie faite + relance, deux passages du moteur) : avec = sans la migration", async () => {
    for (const val of [null, "aus", "AN", "true"]) {
      const tag = `aus${val || "x"}`.toLowerCase();
      if (val) await H.schalter({ [CLE]: val }); else await H.ohne(CLE);
      const a = await batterie(W, tag); const b = await batterie(B, tag);
      expect(neutral(a.r)).toBe(neutral(b.r));
      // le défaut, tel qu'hier : rien ne ferme sur le fait ; la relance sonne aussi la partie faite
      expect(a.r.stand.st).toBe("offen|-");
      expect(a.r.schluss.st).toEqual([]);
      expect(a.r.schluss.tb).toEqual([]);
      expect(a.r.schluss.tb_alt).toEqual([]);
      expect(a.r.schluss.up1).toEqual([]);
      expect(a.r.schluss.up4.map((z) => z.split("|")[0])).toEqual(["signal_weg"]);
      expect(a.r.erinnern_an).toEqual([sub("teamleiter"), sub("kraftstoff")].sort());
      if (!val) zeigen(`[EF] md5 batterie AUS avec ${md5(neutral(a.r))} = sans ${md5(neutral(b.r))}`);
    }
    await H.ohne(CLE);
  });
});

describe("③ ④ clé AN", () => {
  let X; let a;
  beforeAll(async () => {
    X = helfer(AN_WELT());
    await X.schalter({ [CLE]: "an" });
    a = await batterie(AN_WELT(), "an1");
  }, 300_000);

  it("③ schicht_tausch#1 ← tausch_umgesetzt (préfixe tausch-fertig:<Antrag>:) : fermée sur le fait, relayée ; un autre Antrag : ouverte", () => {
    expect(a.r.schluss.st).toEqual(["fakt_da|ausgefuehrt|3"]);
    expect(a.r.stand.st).toBe("geschlossen|fakt_da");
    expect(a.r.folge.st2).toBe(1);
    expect(a.r.stand.st_fremd).toBe("offen|-");
    expect(a.r.schluss.st_fremd).toEqual([]);
  });
  it("③ tank_beleg_fehlt#1 ← tankbeleg_mahnung (ks-verlust:<A> → ks-beleg-mahnung:<A>:) : fermeture sur le fait PROPOSÉE (signal classé geld : plafond ≤ 1 inchangé)", () => {
    expect(a.r.schluss.tb).toEqual(["fakt_da|vorgeschlagen|1"]);
    expect(a.r.stand.tb).toBe("offen|-");
    expect(a.r.folge.tb2).toBe(0);
  });
  it("③ tank_beleg_fehlt#1 : une relance émise AVANT l'ouverture de l'étape ne la ferme pas (seulement depuis eroeffnet_am)", () => {
    expect(a.r.schluss.tb_alt).toEqual([]);
    expect(a.r.stand.tb_alt).toBe("offen|-");
  });
  it("③ unterkunft_problem#1 ← unterkunft_problem_status : fermeture sur le fait ; statut d'un autre cas, autre départ : rien", () => {
    expect(a.r.schluss.up1.map((z) => z.split("|")[0])).toEqual(["fakt_da"]);
    expect(a.r.schluss.up1[0]).toMatch(/^fakt_da\|(vorgeschlagen|ausgefuehrt)\|[0-3]$/);
    expect(a.r.schluss.up1_fremd).toEqual([]);
    expect(a.r.schluss.up1_anders).toEqual([]);
  });
  it("③ unterkunft_problem#4 ← unterkunft_problem_erledigt : le fait l'emporte sur « signal retiré » (fermeture avec relais au lieu d'un arrêt)", () => {
    expect(a.r.schluss.up4.map((z) => z.split("|")[0])).toEqual(["fakt_da"]);
  });
  it("niveaux inchangés : aucune fermeture au-dessus du niveau que rend netz_motor_stufe ; aucune étape paie relayée", () => {
    expect(a.r.gesten.filter((g) => g.includes("unterkunft_problem#5") && g.includes("|ausgefuehrt|"))).toEqual([]);
    expect(a.r.gesten.filter((g) => g.includes("tank_beleg_fehlt") && /\|[23]$/.test(g))).toEqual([]);
  });
  it("④ la relance d'une étape à parties : seulement les membres des parties OUVERTES", () => {
    expect(a.r.erl.tl).toEqual({ vorgang: a.v.teile, stand: "offen", teile: { fertig: 1, anzahl: 2 } });
    expect(a.r.erinnern_an).toEqual([sub("kraftstoff")]);
    expect(a.r.stand.teile).toBe("offen|-");
  });
});

describe("⑤ inverse", () => {
  it("55000 sous la clé AN ; puis les corps d'avant, les aides retirées ; rejouable", async () => {
    if (process.env.EF_BASIS) return;
    await H.schalter({ [CLE]: "an" });
    await expect(W.exec(INV)).rejects.toThrow(/refusé/);
    await H.ohne(CLE);
    await W.exec(INV); await spaeter1224(W);
    const k = (await H.eins(KOERPER)).r; const kb = (await HB.eins(KOERPER)).r;
    for (const f of FUNKTIONEN) expect(k[f], f).toBe(kb[f]);
    for (const f of HELFER) expect((await H.eins(`select to_regprocedure('public.${f}') is null r`)).r, f).toBe(true);
    await W.exec(MIG);   // rejouable
    for (const f of HELFER) expect((await H.eins(`select to_regprocedure('public.${f}') is not null r`)).r, f).toBe(true);
  });
});
