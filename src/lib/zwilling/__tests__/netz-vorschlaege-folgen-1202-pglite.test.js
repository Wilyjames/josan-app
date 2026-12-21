// ============================================================
//  M9 (02.12) — 20261202000900 : LES PROPOSITIONS SUIVENT LE NIVEAU EFFECTIF (clé netz:vorschlaege_folgen_1202, AUS).
//  Monde : le modèle prod (fixture), les deux décisions appliquées (000500/000510, 000520), le moteur en réel ; des
//  propositions ANCIENNES (nées avant le départ réel : l'arriéré que le moteur ne regarde pas).
//   ① AUS : { lauf: 'aus' }, rien d'écrit (table à l'octet) ; moteur en test : { lauf: 'test' }, rien d'écrit
//   ② le sort de chaque catégorie : melden frei ⇒ automatisch (stufe3, comme le Ja) ; starten d'une période en cours ⇒ un
//      geste moteur « starten:vorschlag » (exécuté au passage du moteur) ; période passée ⇒ automatisch (periode_vorbei) ;
//      paie (monatsabschluss_lohn, urlaub_antrag) et neu ⇒ restent ; doublon d'un geste exécuté ⇒ automatisch (motor_erledigt)
//   ③ plafond : 25 écritures par passage ; une proposition qui reste ne bouche pas la file
//   ④ paie : aucune table de paie ne bouge ; un Ja sur une proposition paie ne touche ni dossier ni étape suivie
//   ⑤ netz_automatik_heute : Leitung seule, clé ; des nombres ; ⑥ objets : definer, search_path '', droits ; inverse 55000
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:vorschlaege_folgen_1202";
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261202000900_netz_vorschlaege_folgen_inverse.sql"), "utf8");
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const ALT = "2026-11-29T08:00:00Z";   // né AVANT le départ réel du moteur : l'arriéré

let db;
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
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const folgen = async () => (await eins("select public.netz_vorschlaege_folgen() r")).r;
const vorschlag = async (tun, ablauf, nr, anlass, quelle, erstellt = ALT) => (await eins(
  `insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, erstellt_am) values ($1, $2, $3, $4, $5, 1, $6) returning id`,
  [tun, ablauf, nr, anlass, quelle, erstellt])).id;
const zeile = async (id) => eins("select stand, automatisch_grund, automatisch_aktion from public.tagesbericht_netz_vorschlaege where id = $1", [id]);
const geste = async (id) => eins("select aktion, zustand, stufe, simuliert from public.netz_motor_aktionen where schluessel = $1", ["starten:vorschlag:" + id]);
const tabelle = async () => J(await q("select * from public.tagesbericht_netz_vorschlaege order by id"));
const ohneUhr = async () => J((await q("select * from public.tagesbericht_netz_vorschlaege order by id")).map(({ folgen_geprueft_am, ...z }) => (void folgen_geprueft_am, z)));

let V = {};
beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-02', false)");
  await schalter(KEYS);
  // chaque fonction du modèle a un titulaire (sinon le moteur note « kein_empfaenger » et la proposition reste)
  const funktionen = [...new Set(PROD.flatMap((a) => a.schritte.map((x) => x.funktion_id ?? x[0])))];
  for (const [i, f] of funktionen.entries()) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $1, $2) on conflict do nothing", [f, i + 1]);
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
      (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01', null)`, [KONTEN.teamleiter.sub, f]);
  }
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })))]);
  }
  await eins("select public.netz_echt_anwenden() r");
  await schalter({ "netz:echt_alles_1202": "an" });
  await eins("select public.netz_echt_alles_anwenden() r");
  // un Ablauf NEUF, jamais classé (« neu » sous la décision)
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('banc_neu', 'Banc neu', 1,
    '[{"nr":1,"funktion_id":"verwaltung","titel":"Vorgang bearbeiten","frist_werktage":1},{"nr":2,"funktion_id":"verwaltung","titel":"Abschluss","frist_werktage":1}]')`);
  // un passage RÉEL du moteur : le départ (echt_seit) est maintenant — tout ce qui précède est l'arriéré
  await eins("select public.netz_motor_ticken() r");
  V = {
    melden: await vorschlag("melden", "tankbeleg", 2, "tankbeleg:b-101", "glocke:tankbeleg_eingereicht"),
    mlaufend: await vorschlag("starten", "ust_bwa", 1, "monatlich:2026-12", "kalender:monatlich"),
    wvorbei: await vorschlag("starten", "ust_bwa", 1, "woechentlich:2026-W45", "kalender:woechentlich"),
    jlaufend: await vorschlag("starten", "jahresabschluss", 1, "jaehrlich:2026", "kalender:jaehrlich"),
    lohnStart: await vorschlag("starten", "monatsabschluss_lohn", 1, "monatlich:2026-12", "kalender:monatlich"),
    urlaub: await vorschlag("melden", "urlaub_antrag", 1, "urlaub:u-7", "glocke:abwesenheit_antrag"),
    neu: await vorschlag("melden", "banc_neu", 1, "banc:n-1", "glocke:banc_signal"),
    doppelt: await vorschlag("melden", "tankbeleg", 2, "tankbeleg:b-202", "glocke:tankbeleg_eingereicht"),
  };
  // le moteur a DÉJÀ fait ce geste (une autre proposition, même Ablauf, même étape, même Anlass), exécuté, non simulé
  await q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, signal, stufe, schutz, simuliert, zustand, erstellt_am, erledigt_am, erledigt_von)
    values ('schliessen:banc:doppelt', 'schliessen', 'tankbeleg', 2, 'tankbeleg:b-202', 'glocke:tankbeleg_eingereicht', 3, 'kunde', false, 'ausgefuehrt', now(), now(), 'motor')`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS et mode test : rien", () => {
  it("clé absente : { lauf: 'aus' }, la table à l'octet ; netz_automatik_heute 55000", async () => {
    const vorher = await tabelle();
    expect(await folgen()).toEqual({ lauf: "aus" });
    expect(await tabelle()).toBe(vorher);
    expect(await als("chefin", "select public.netz_automatik_heute() r")).toMatch(/^55000 /);
  });
  it("clé AN, moteur en test (netz:testmodus_1201 an) : { lauf: 'test' }, rien d'écrit", async () => {
    await schalter({ [CLE]: "an", "netz:testmodus_1201": "an" });
    const vorher = await tabelle();
    try {
      expect(await folgen()).toEqual({ lauf: "test" });
      expect(await tabelle()).toBe(vorher);
    } finally { await ohne("netz:testmodus_1201"); await ohne(CLE); }
  });
});

describe("② le sort de chaque catégorie (arriéré né avant le départ réel)", () => {
  let r;
  beforeAll(async () => { await schalter({ [CLE]: "an" }); r = await folgen(); });
  it("le passage rend des nombres et sa durée", () => {
    expect(r).toMatchObject({ lauf: "gelaufen" });
    expect(Number.isInteger(r.dauer_ms) && r.dauer_ms >= 0).toBe(true);
  });
  it("melden d'un Ablauf classé (niveau 3) ⇒ automatisch, stufe3 — comme le Ja de la Leitung, aucun geste moteur", async () => {
    expect(await zeile(V.melden)).toEqual({ stand: "automatisch", automatisch_grund: "stufe3", automatisch_aktion: null });
  });
  it("starten d'une période EN COURS (mois, année) ⇒ un geste moteur starten:vorschlag, niveau 3, réel", async () => {
    for (const id of [V.mlaufend, V.jlaufend]) {
      expect((await zeile(id)).stand, id).toBe("offen");   // la proposition quitte la liste quand le moteur l'a exécutée (vorschlag_zu)
      expect(await geste(id), id).toMatchObject({ aktion: "starten", stufe: 3, simuliert: false });
    }
  });
  it("starten d'une période PASSÉE (semaine 45) ⇒ automatisch, periode_vorbei ; aucun geste", async () => {
    expect(await zeile(V.wvorbei)).toMatchObject({ stand: "automatisch", automatisch_grund: "periode_vorbei" });
    expect(await geste(V.wvorbei)).toBeUndefined();
  });
  it("paie (monatsabschluss_lohn, urlaub_antrag) et neu ⇒ restent des propositions, aucun geste", async () => {
    for (const id of [V.lohnStart, V.urlaub, V.neu]) {
      expect(await zeile(id), id).toEqual({ stand: "offen", automatisch_grund: null, automatisch_aktion: null });
      expect(await geste(id), id).toBeUndefined();
    }
  });
  it("doublon d'un geste moteur exécuté ⇒ automatisch, motor_erledigt, le geste qui couvre est noté", async () => {
    const z = await zeile(V.doppelt);
    expect(z).toMatchObject({ stand: "automatisch", automatisch_grund: "motor_erledigt" });
    expect(z.automatisch_aktion).toBe((await eins("select id from public.netz_motor_aktionen where schluessel = 'schliessen:banc:doppelt'")).id);
  });
  it("un second passage ne refait rien (rejeu ; seule l'heure de contrôle d'une proposition qui reste avance) ; la paie reste ouverte", async () => {
    const vorher = await ohneUhr();
    const n = (await eins("select count(*)::int n from public.netz_motor_aktionen")).n;
    const r2 = await folgen();
    expect(r2).toMatchObject({ stufe3: 0, motor_erledigt: 0, periode_vorbei: 0, gestartet: 0 });
    expect(await ohneUhr()).toBe(vorher);
    expect((await eins("select count(*)::int n from public.netz_motor_aktionen")).n).toBe(n);
  });
  it("le moteur exécute les départs à son passage ; la liste de la Leitung ne les rend plus", async () => {
    await eins("select public.netz_motor_ticken() r");
    const liste = await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r");
    const ids = liste.map((x) => x.id);
    for (const id of [V.mlaufend, V.jlaufend, V.melden, V.wvorbei, V.doppelt]) expect(ids, id).not.toContain(id);
    for (const id of [V.lohnStart, V.urlaub, V.neu]) expect(ids, id).toContain(id);
  });
  it("au passage suivant, les départs exécutés par le moteur sont rangés : motor_erledigt, automatisch_aktion = leur geste", async () => {
    const r3 = await folgen();
    expect(r3).toMatchObject({ motor_erledigt: 2, stufe3: 0, gestartet: 0 });
    for (const id of [V.mlaufend, V.jlaufend]) {
      const z = await zeile(id);
      expect(z, id).toMatchObject({ stand: "automatisch", automatisch_grund: "motor_erledigt" });
      expect(z.automatisch_aktion, id).toBe((await eins("select id from public.netz_motor_aktionen where schluessel = $1", ["starten:vorschlag:" + id])).id);
    }
  });
});

describe("③ plafond : 25 écritures par passage ; ce qui reste ne bouche pas la file", () => {
  it("30 melden classés derrière 3 propositions de paie plus anciennes : 25 puis 5", async () => {
    for (let i = 0; i < 3; i += 1) await vorschlag("melden", "urlaub_antrag", 1, `urlaub:alt-${i}`, "glocke:abwesenheit_antrag", "2026-11-28T08:00:00Z");
    const ids = [];
    for (let i = 0; i < 30; i += 1) ids.push(await vorschlag("melden", "tankbeleg", 2, `tankbeleg:p-${i}`, "glocke:tankbeleg_eingereicht", "2026-11-30T08:00:00Z"));
    const a = await folgen();
    expect(a.stufe3).toBe(25);
    const b = await folgen();
    expect(b.stufe3).toBe(5);
    for (const id of ids) expect((await zeile(id)).stand).toBe("automatisch");
    expect((await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where ablauf_id = 'urlaub_antrag' and stand = 'offen'")).n).toBe(4);
  });
  it("R1 : au plus 100 lectures par passage ; ce qui reste passe en bout de file — 120 de paie devant ne bouchent pas un melden", async () => {
    for (let i = 0; i < 120; i += 1) await vorschlag("melden", "urlaub_antrag", 1, `urlaub:rot-${i}`, "glocke:abwesenheit_antrag", "2026-11-27T08:00:00Z");
    const spaet = await vorschlag("melden", "tankbeleg", 2, "tankbeleg:rot", "glocke:tankbeleg_eingereicht", "2026-11-30T09:00:00Z");
    const a = await folgen();
    expect(a.gelesen).toBe(100);
    expect(a.stufe3).toBe(0);
    const b = await folgen();
    expect(b.stufe3).toBe(1);
    expect((await zeile(spaet)).stand).toBe("automatisch");
    expect((await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where stand = 'offen' and folgen_geprueft_am is null and ablauf_id = 'urlaub_antrag'")).n).toBe(0);
  });
});

describe("ⓐ geste validé par la Leitung ; R4", () => {
  it("doublon d'un geste exécuté par la Leitung (erledigt_von = un uuid) ⇒ leitung_erledigt, pas motor_erledigt", async () => {
    await q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, signal, stufe, schutz, simuliert, zustand, erstellt_am, erledigt_am, erledigt_von)
      values ('schliessen:banc:leitung', 'schliessen', 'tankbeleg', 2, 'tankbeleg:b-303', 'glocke:tankbeleg_eingereicht', 3, 'kunde', false, 'ausgefuehrt', now(), now(), $1)`, [KONTEN.chefin.sub]);
    const id = await vorschlag("melden", "tankbeleg", 2, "tankbeleg:b-303", "glocke:tankbeleg_eingereicht", "2026-11-26T08:00:00Z");
    await folgen();
    expect(await zeile(id)).toMatchObject({ stand: "automatisch", automatisch_grund: "leitung_erledigt" });
  });
  it("R4 : stand automatisch sans grund est refusé (23514)", async () => {
    const id = await vorschlag("melden", "urlaub_antrag", 1, "urlaub:r4", "glocke:abwesenheit_antrag");
    await expect(q("update public.tagesbericht_netz_vorschlaege set stand = 'automatisch' where id = $1", [id])).rejects.toMatchObject({ code: "23514" });
  });
});

describe("④ paie : rien ne bouge ; un Ja sur une proposition paie ne touche ni dossier ni étape suivie", () => {
  it("les tables de paie, de temps et d'absence à l'octet après un passage ; le Ja ne change que la proposition", async () => {
    const lohn = (await q(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and c.relname ~ '(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)' order by 1`)).map((x) => x.relname);
    expect(lohn.length).toBeGreaterThan(0);
    const abdruck = async () => { const o = {}; for (const t of lohn) o[t] = J(await q(`select * from public."${t}" order by 1`)); return o; };
    const vorher = await abdruck();
    await vorschlag("melden", "urlaub_antrag", 1, "urlaub:u-99", "glocke:abwesenheit_antrag", "2026-12-01T08:00:00Z");
    await folgen();
    expect(await abdruck()).toEqual(vorher);
    const ketten = J(await q("select value from public.app_state where key = 'state:ketten'"));
    const vg = J(await q("select * from public.netz_motor_vorgaenge order by id"));
    expect(await als("chefin", "select public.tagesbericht_netz_vorschlag_entscheiden($1, 'angenommen') r", [V.urlaub])).toMatchObject({ stand: "angenommen" });
    expect(J(await q("select value from public.app_state where key = 'state:ketten'"))).toBe(ketten);
    expect(J(await q("select * from public.netz_motor_vorgaenge order by id"))).toBe(vg);
    expect(await abdruck()).toEqual(vorher);
  });
});

describe("⑤ netz_automatik_heute", () => {
  // les gestes et propositions de ces cas sont horodatés à l'heure RÉELLE (now()) : « aujourd'hui » = le jour réel de Berlin
  // (sinon le banc rougit dès que le jour réel n'est plus le 02.12) ; le cas R2 repose tb.heute sur le 02.12 lui-même
  beforeAll(async () => { await q("select set_config('tb.heute', ((now() at time zone 'Europe/Berlin')::date)::text, false)"); });
  afterAll(async () => { await q("select set_config('tb.heute', '2026-12-02', false)"); });
  it("Leitung seule, clé AN : des nombres (gestes du moteur, propositions faites, étapes suivies)", async () => {
    const r = await als("chefin", "select public.netz_automatik_heute() r");
    expect(Object.keys(r).sort()).toEqual(["laeuft", "motor_heute", "vorschlaege_heute"]);
    for (const v of Object.values(r)) expect(Number.isInteger(v) && v >= 0).toBe(true);
    expect(r.vorschlaege_heute).toBeGreaterThanOrEqual(31);   // 1 + 30 melden faits aujourd'hui (stufe3)
    for (const k of ["ma", "teamleiter", "lohn"]) expect(await als(k, "select public.netz_automatik_heute() r"), k).toMatch(/^42501 /);
  });
  it("D1 : motor_heute = les DÉPARTS du moteur seuls ; un rappel, un relais, une fermeture de suivi n'ajoutent rien", async () => {
    const vorher = await als("chefin", "select public.netz_automatik_heute() r");
    const starts = (await eins(`select count(*)::int n from public.netz_motor_aktionen where aktion = 'starten' and zustand = 'ausgefuehrt'
      and not simuliert and erledigt_von = 'motor'`)).n;
    expect(starts).toBeGreaterThanOrEqual(2);
    expect(vorher.motor_heute).toBe(starts);
    for (const [k, akt] of [["erinnern", "erinnern"], ["weitergeben", "weitergeben"], ["schliessen", "schliessen"]]) {
      await q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, signal, stufe, schutz, simuliert, zustand, erstellt_am, erledigt_am, erledigt_von)
        values ($1, $2, 'tankbeleg', 2, $3, 'glocke:tankbeleg_eingereicht', 3, 'kunde', false, 'ausgefuehrt', now(), now(), 'motor')`, [`banc:d1:${k}`, akt, `tankbeleg:d1-${k}`]);
    }
    expect((await als("chefin", "select public.netz_automatik_heute() r")).motor_heute).toBe(vorher.motor_heute);
  });
  it("D1 : laeuft = les étapes ouvertes nées du moteur ; une étape d'un dossier (déjà dans « Läuft gerade ») ne compte pas", async () => {
    const motor = (await eins("select count(*)::int n from public.netz_motor_vorgaenge where stand = 'offen' and herkunft = 'motor'")).n;
    await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft) values ('tankbeleg', 2, 'tankbeleg:d1-dossier', 'dossier')`);
    expect((await als("chefin", "select public.netz_automatik_heute() r")).laeuft).toBe(motor);
  });
  it("R2 : le jour de Berlin en intervalle — 00:30 à Berlin compte, 23:30 la veille non", async () => {
    await q("select set_config('tb.heute', '2026-12-02', false)");
    const n0 = (await als("chefin", "select public.netz_automatik_heute() r")).vorschlaege_heute;
    for (const [an, t] of [["urlaub:r2a", "2026-12-01T23:30:00Z"], ["urlaub:r2b", "2026-12-01T22:30:00Z"], ["urlaub:r2c", "2026-12-02T23:30:00Z"]]) {
      const id = await vorschlag("melden", "urlaub_antrag", 1, an, "glocke:abwesenheit_antrag");
      await q("update public.tagesbericht_netz_vorschlaege set stand = 'automatisch', automatisch_grund = 'stufe3', automatisch_am = $2 where id = $1", [id, t]);
    }
    expect((await als("chefin", "select public.netz_automatik_heute() r")).vorschlaege_heute).toBe(n0 + 1);
  });
});

describe("⑥ objets, inverse", () => {
  it("SECURITY DEFINER, search_path '' ; folgen : service_role seul ; automatik_heute : authenticated", async () => {
    const m = await q(`select p.proname n, p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_vorschlaege_folgen', 'netz_vorschlaege_folgen_an',
        'netz_vorschlaege_periode_laeuft', 'netz_automatik_heute') order by 1`);
    expect(m.map((x) => x.n)).toEqual(["netz_automatik_heute", "netz_vorschlaege_folgen", "netz_vorschlaege_folgen_an", "netz_vorschlaege_periode_laeuft"]);
    for (const x of m) { expect(x.d, x.n).toBe(true); expect(x.c, x.n).toEqual(['search_path=""']); expect(x.anon, x.n).toBe(false); }
    expect(m.find((x) => x.n === "netz_vorschlaege_folgen")).toMatchObject({ auth: false, srv: true });
    expect(m.find((x) => x.n === "netz_automatik_heute")).toMatchObject({ auth: true });
  });
  it("période : semaine, mois, trimestre, semestre, année de Berlin ; autre chose : null", async () => {
    const p = async (qu, an, t) => (await eins("select public.netz_vorschlaege_periode_laeuft($1, $2, $3::date) r", [qu, an, t])).r;
    expect(await p("kalender:woechentlich", "woechentlich:2026-W49", "2026-12-02")).toBe(true);
    expect(await p("kalender:woechentlich", "woechentlich:2026-W48", "2026-12-02")).toBe(false);
    expect(await p("kalender:monatlich", "monatlich:2026-11", "2026-12-02")).toBe(false);
    expect(await p("kalender:quartal", "quartal:2026-Q4", "2026-12-02")).toBe(true);
    expect(await p("kalender:halbjaehrlich", "halbjaehrlich:2026-H1", "2026-12-02")).toBe(false);
    expect(await p("kalender:jaehrlich", "jaehrlich:2026", "2026-12-02")).toBe(true);
    expect(await p("glocke:x", "x:1", "2026-12-02")).toBeNull();
  });
  it("inverse : 55000 sous la clé ; clé AUS : les fonctions tombent, les lignes et colonnes restent", async () => {
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await ohne(CLE);
    const n = (await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where stand = 'automatisch'")).n;
    await db.exec(INV);
    expect((await eins("select to_regprocedure('public.netz_vorschlaege_folgen()') r")).r).toBeNull();
    expect((await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where stand = 'automatisch'")).n).toBe(n);
  });
});
