// ============================================================
//  Z1 · t7 (13.12.2026), lignes 144 + 188 — 20261213731000_q2_mein_zwilling_profil, sur l'arbre ENTIER (PGlite).
//  « Mein digitaler Zwilling » lit la file servie PAR PROFIL (clé zwilling:q2_konzept_1213 + zwilling:ein_zustand_1213).
//   ① le fichier : additif (aucune table, aucune fonction existante re-posée), definer + search_path vide, jamais 40001 ;
//      l'inverse n'efface rien
//   ② clé AUS : la RPC neuve répond 55000, le miroir ne fait rien ; la RPC d'hier rend À L'OCTET ce qu'elle rendait
//      avant la migration, pour chaque compte
//   ③ clé AN : Schritte et Aufträge viennent des faits servis à MES profils (la ligne du catalogue décide, pas la
//      Funktion) ; une étape paie/geld jamais ; ce que ma Funktion me donne et que la file ne me sert pas reste, marqué
//      ueber_funktion ; un Auftrag servi sans la Funktion : nur_traeger (le droit d'Übernehmen ne change pas)
//   ④ le miroir des Aufträge : ni texte libre ni nom, référence hachée, fermé après Übernehmen (jamais effacé)
//   ⑤ la Vertretung de la file : des profils, jamais un uuid ni un nom
//   ⑥ droits : Mitarbeiter 42501, anon sans EXECUTE ; l'inverse retire les portes, ferme les faits, n'efface rien
//   ⑦ INV (13.12) : le miroir n'est pas idempotent → sorti de la lecture (zwilling_mein_zwilling_spiegeln) ; lecture pure
//  DONNÉES INVENTÉES ; aucune personne réelle ; aucune table de paie lue.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIGRATION = "20261213731000_q2_mein_zwilling_profil.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const Q2 = "zwilling:q2_konzept_1213";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const J = (x) => JSON.stringify(x);

let db; const H = "2026-12-09";   // = tagesbericht_heute() figée (un mercredi : la règle D1 joue)
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]);
      await db.exec("set local role anon");
    } else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const alt = (k) => als(k, "select public.tagesbericht_mein_zwilling_lesen() r");
// INV (13.12, décision Z1) : comme le client — le miroir (zwilling_mein_zwilling_spiegeln, même garde) puis la lecture PURE
const lesenNur = (k) => als(k, "select public.zwilling_mein_zwilling_profil_lesen() r");
const spiegeln = (k) => als(k, "select public.zwilling_mein_zwilling_spiegeln() r");
const neu = async (k) => { await spiegeln(k); return lesenNur(k); };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const tag = (n) => { const d = new Date(`${H}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const s = (nr, funktion_id, titel) => ({ nr, funktion_id, titel, frist_werktage: 2 });
const dossier = (modell, anlass, schritte) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
  kontext: { folge: { modell: { id: modell, version: 1, name: `Ablauf ${modell}` }, schritte }, anlass: "Anlass" },
  schritte: [], abgebrochen: null, eroeffnetAm: `${tag(-3)}T09:00:00.000Z` });
const aufgabe = (dossierId, nr, status) => ({ id: `kette:${dossierId}:folge_${nr}`, besitzerId: "profil-x", besitzerName: "Otto Beispiel",
  status, titel: "Aufgabe", refTabelle: "ketten", refId: dossierId, deadline: tag(2) });
const FP_CHECK = [s(1, "fp", "Fahrzeug prüfen"), s(2, "fp", "Kosten freigeben"), s(3, "vw", "Akte schließen")];
const AKTE = [s(1, "vw", "Akte anlegen"), s(2, "fp", "Fahrzeug zuordnen")];
const LOHN = [s(1, "lp", "Lohn prüfen")];
const D1 = dossier("fuhrpark_check", "a1", FP_CHECK);
const D2 = dossier("fuhrpark_check", "a2", FP_CHECK);
const D3 = dossier("akte", "b1", AKTE);
const D4 = dossier("lohnlauf", "c1", LOHN);
const KONTEN_LESEN = ["fuhrpark", "verwaltung", "material", "qm", "chefin"];
const nachId = (liste, id) => (Array.isArray(liste) ? liste.find((x) => x.aufgabe_id === id || x.id === id) : undefined);

let VORHER;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIGRATION] });
  await db.exec("create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = '' as $$ select date '2026-12-09' $$");
  expect((await eins("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h")).h).toBe(H);
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values
    ('fp', 'Fuhrpark', 1), ('vw', 'Verwaltung', 2), ('lp', 'Lohnprüfung', 3), ('qq', 'Qualitätsprüfung', 4)`);
  await q(`insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values
    ('fp', 'fuhrpark'), ('vw', 'verwaltung'), ('qq', 'qm') on conflict (funktion_id) do update set rolle = excluded.rolle`);
  const zu = (k, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
    values (gen_random_uuid(), $1, $2, $3, '2026-01-01', $4)`, [KONTEN[k].sub, f, art, rang]);
  await zu("fuhrpark", "fp", "haupt"); await zu("fuhrpark", "lp", "haupt");
  await zu("verwaltung", "vw", "haupt");
  await zu("material", "vw", "vertretung", 1);
  await q("update public.profiles set name = $2 where id = $1", [KONTEN.verwaltung.sub, "Vera Verwaltung"]);
  await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2, $2, 'leitung')", [KONTEN.verwaltung.sub, H]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('fuhrpark_check', 'Fuhrpark-Check', 1, $1::jsonb), ('akte', 'Akte', 1, $2::jsonb), ('lohnlauf', 'Lohnlauf', 1, $3::jsonb)`,
  [J(FP_CHECK), J(AKTE), J(LOHN)]);
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values
    ('ablauf', 'lohnlauf', 'paie', 'Lohn bleibt Stufe 1', md5('lohnlauf')),
    ('schritt', 'fuhrpark_check#2', 'geld', 'Kostenfreigabe', md5('fuhrpark_check#2'))
    on conflict (art, element) do update set kategorie = excluded.kategorie`);
  // deux lignes de catalogue inventées : Fuhrpark-Check → fuhrpark ; Akte → qm (la ligne décide, pas la Funktion vw)
  await q(`insert into public.zwilling_katalog (id, domaene, modul, eintrag, art, profile, profile_vorschlag, herkunft) values
    ('abcdef0001', 'ablaeufe', 'banc', 'Fuhrpark-Check (Banc)', 'aktion', '{fuhrpark}', '{fuhrpark}', 'vorschlag'),
    ('abcdef0002', 'ablaeufe', 'banc', 'Akte (Banc)', 'aktion', '{qm}', '{qm}', 'vorschlag'),
    ('abcdef0003', 'ablaeufe', 'banc', 'Lohnlauf (Banc)', 'aktion', '{fuhrpark}', '{fuhrpark}', 'vorschlag')`);
  await q(`insert into public.zwilling_anker (art, element, katalog_id) values
    ('modell', 'fuhrpark_check', 'abcdef0001'), ('modell', 'akte', 'abcdef0002'), ('modell', 'lohnlauf', 'abcdef0003')
    on conflict (art, element) do update set katalog_id = excluded.katalog_id`);
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('verwaltung', 'material') on conflict (profil) do update set vertretung = excluded.vertretung");
  const todos = [
    aufgabe(D1.id, 1, "offen"),
    aufgabe(D2.id, 1, "erledigt"), aufgabe(D2.id, 2, "in_arbeit"),
    aufgabe(D3.id, 1, "offen"),
    aufgabe(D4.id, 1, "offen"),
    { id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen", status: "offen" },
    { id: "tba-bbbbbbbb-0001", titel: "Akte nachreichen", status: "offen" },
    { id: "tba-cccccccc-0001", titel: "Prüfbericht ansehen", status: "offen" },
  ];
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [J([D1, D2, D3, D4]), J({ todos })]);
  await q(`insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist, erstellt_am) values
    ('tba-aaaaaaaa-0001', 'fp', 'fuhrpark', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin'),
    ('tba-bbbbbbbb-0001', 'vw', 'verwaltung', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin'),
    ('tba-cccccccc-0001', 'qq', 'qm', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin')`, [H]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:vertretung": "an",
    "zwilling:mein_zwilling_1205": "an", "zwilling:ein_zustand_1213": "an" });
  VORHER = {};
  for (const k of KONTEN_LESEN) VORHER[k] = await alt(k);
  await db.exec(MIG);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("l144/188 · Mein Zwilling servi par la file (20261213731000)", () => {
  it("① le fichier : additif, definer + search_path vide, jamais 40001 ; l'inverse n'efface rien", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\bcreate\s+table\b|\balter\s+table\b|\bdrop\b|\bdelete\b|\btruncate\b|40001/i);
    expect(code).not.toMatch(/tagesbericht_mein_zwilling_lesen\s*\(\s*\)\s*returns/i);   // la RPC d'hier n'est pas re-posée
    expect(code).not.toMatch(/\blohn|lohnsaetze|zeitbefund/i);
    for (const fn of ["zwilling_q2_mz_an", "zwilling_mz_auftraege_spiegeln", "zwilling_mein_zwilling_profil_lesen", "zwilling_mein_zwilling_spiegeln"]) {
      const re = new RegExp(`function public\\.${fn}\\(\\)[\\s\\S]*?security definer set search_path = ''`);
      expect(code, fn).toMatch(re);
    }
    const inv = INV.replace(/--[^\n]*/g, "");
    expect(inv).not.toMatch(/\bdelete\b|\btruncate\b|drop\s+table/i);
    expect(inv).toMatch(/offen = false/);
  });

  it("② clé AUS : 55000, miroir inerte, la RPC d'hier à l'octet pour chaque compte", async () => {
    for (const k of KONTEN_LESEN) {
      expect(await neu(k), k).toMatch(/^55000 /);
      expect(await spiegeln(k), `${k} (miroir)`).toMatch(/^55000 /);
      expect(J(await alt(k)), k).toBe(J(VORHER[k]));
    }
    expect((await eins("select public.zwilling_mz_auftraege_spiegeln() n")).n).toBe(-1);
    expect((await eins("select count(*)::int n from public.zwilling_fakten where herkunft = 'tagesbericht_auftrag'")).n).toBe(0);
  });

  it("③ clé AN : la ligne du catalogue décide ; paie/geld jamais ; la Funktion garde ses gestes (ueber_funktion)", async () => {
    await schalter({ [Q2]: "an" });
    const fp = await neu("fuhrpark");
    expect(fp.heute).toBe(H);
    const fp1 = nachId(fp.schritte, `kette:${D1.id}:folge_1`);
    expect(fp1).toMatchObject({ aus_schlange: true, profil: "fuhrpark", nr: 1, funktion_id: "fp", titel: "Fahrzeug prüfen" });
    expect(fp1.naechster).toMatchObject({ nr: 2, funktion_id: "fp" });
    expect(nachId(fp.schritte, `kette:${D2.id}:folge_2`)).toBeUndefined();   // geld
    expect(J(fp.schritte)).not.toMatch(/lohnlauf/);                          // paie, même si une ligne la nomme
    expect(nachId(fp.auftraege, "tba-aaaaaaaa-0001")).toMatchObject({ aus_schlange: true, nur_traeger: false, als: "haupt", titel: "Reifen bestellen" });
    expect(fp.signale).toEqual(VORHER.fuhrpark.signale);

    const qm = await neu("qm");   // aucune Funktion : la file lui sert l'étape d'Akte (ligne qm) et l'Auftrag de qq
    expect(nachId(qm.schritte, `kette:${D3.id}:folge_1`)).toMatchObject({ aus_schlange: true, profil: "qm", funktion_id: "vw" });
    expect(nachId(qm.auftraege, "tba-cccccccc-0001")).toMatchObject({ aus_schlange: true, nur_traeger: true });
    expect(VORHER.qm.schritte).toEqual([]);

    const vw = await neu("verwaltung");   // la ligne d'Akte est à qm, mais l'étape est à la Funktion vw : la file la sert aussi à son profil
    expect(nachId(vw.schritte, `kette:${D3.id}:folge_1`)).toMatchObject({ aus_schlange: true, profil: "verwaltung", funktion_id: "vw" });
    expect(nachId(vw.auftraege, "tba-bbbbbbbb-0001")).toMatchObject({ aus_schlange: true, nur_traeger: false });

    // material couvre le PROFIL verwaltung (zwilling_vertretung, verwaltung absente) : la file lui sert l'Auftrag de vw
    // en Vertretung, et l'étape d'Akte aussi (servie au profil de sa Funktion vw)
    const ma = await neu("material");
    expect(nachId(ma.schritte, `kette:${D3.id}:folge_1`)).toMatchObject({ aus_schlange: true, profil: "verwaltung", vertretung: true });
    expect(nachId(ma.auftraege, "tba-bbbbbbbb-0001")).toMatchObject({ aus_schlange: true, profil: "verwaltung", als: "vertretung", nur_traeger: false });

    // aucun geste perdu : chaque étape et chaque Auftrag d'hier est encore là, pour chaque compte
    for (const k of KONTEN_LESEN) {
      const r = await neu(k);
      for (const z of VORHER[k].schritte || []) expect(nachId(r.schritte, z.aufgabe_id), `${k} ${z.aufgabe_id}`).toBeTruthy();
      for (const a of VORHER[k].auftraege || []) expect(nachId(r.auftraege, a.id), `${k} ${a.id}`).toBeTruthy();
      expect(J(r), k).not.toMatch(UUID);
    }
  });

  it("④ le miroir : ni texte libre ni nom, référence hachée ; fermé après Übernehmen, jamais effacé ; le droit reste par Funktion", async () => {
    const f = await q("select id, titel, objekt_ref, daten, inhaber, katalog_id from public.zwilling_fakten where herkunft = 'tagesbericht_auftrag' order by id");
    expect(f.length).toBe(3);
    const roh = J(f);
    for (const verboten of ["Reifen", "Akte nachreichen", "Prüfbericht", "tba-", "Vera", "Otto"]) expect(roh).not.toContain(verboten);
    expect(f.every((x) => /^auftrag:[0-9a-f]{16}$/.test(x.id) && x.katalog_id === null && x.inhaber.length === 1)).toBe(true);
    expect(f.map((x) => x.titel).sort()).toEqual(["Auftrag an Fuhrpark", "Auftrag an Qualitätsprüfung", "Auftrag an Verwaltung"]);
    expect(await als("qm", "select public.tagesbericht_auftrag_uebernehmen('tba-cccccccc-0001') r")).toMatch(/^42501 /);
    const ok = await als("fuhrpark", "select public.tagesbericht_auftrag_uebernehmen('tba-aaaaaaaa-0001') r");
    expect(ok.id).toBe("tba-aaaaaaaa-0001");
    const nach = await neu("fuhrpark");
    expect(nachId(nach.auftraege, "tba-aaaaaaaa-0001")).toMatchObject({ ueber_funktion: true });   // quittance d'hier, visible
    const zu = await q("select offen from public.zwilling_fakten where herkunft = 'tagesbericht_auftrag' order by offen");
    expect(zu.map((x) => x.offen)).toEqual([false, true, true]);
  });

  it("⑤ la Vertretung de la file : des profils, jamais un uuid ni un nom", async () => {
    const vw = await neu("verwaltung");
    expect(vw.vertretung.art).toBe("profil");
    expect(vw.vertretung.mich_vertreten).toEqual([expect.objectContaining({ profil: "verwaltung", durch: "material" })]);
    const ma = await neu("material");
    const direkt = (await eins("select public.zwilling_vertreten_von($1, public.tagesbericht_heute()) r", [KONTEN.material.sub])).r;
    expect(ma.vertretung.ich_vertrete.map((x) => x.profil)).toEqual(direkt.map((x) => x.profil));
    expect(J(ma.vertretung) + J(vw.vertretung)).not.toMatch(/Vera|[0-9a-f]{8}-[0-9a-f]{4}-/);
  });

  // INV (13.12, décision Z1) : les trois conditions d'un « miroir dérivé idempotent » ont été éprouvées ; la (1) ne tient pas
  // (chaque passage réécrit letzte_am) : le miroir est SORTI de la lecture. ⑦ en garde la preuve et la lecture pure.
  it("⑦ le miroir n'est PAS idempotent (2e passage : letzte_am réécrit) ; la lecture, elle, est pure (stable, zwilling_fakten intact)", async () => {
    const zustand = async () => J(await q("select id, offen, geschlossen_am, letzte_am, titel, daten, frist, schwere, inhaber from public.zwilling_fakten order by id"));
    expect(await spiegeln("fuhrpark")).toMatchObject({ auftraege: expect.any(Number), netz: expect.any(Number) });
    const nach1 = await q("select id, letzte_am from public.zwilling_fakten where quelle in ('netz', 'ereignis') and offen order by id");
    expect(nach1.length).toBeGreaterThan(0);
    await new Promise((r) => setTimeout(r, 20));
    await spiegeln("fuhrpark");
    const nach2 = await q("select id, letzte_am from public.zwilling_fakten where quelle in ('netz', 'ereignis') and offen order by id");
    expect(nach2.map((x) => x.id)).toEqual(nach1.map((x) => x.id));   // mêmes faits…
    expect(J(nach2)).not.toBe(J(nach1));                               // …mais un nouvel horodatage : la condition (1) tombe
    // la lecture seule : déclarée stable, et zwilling_fakten reste à l'octet après deux lectures
    expect((await eins("select provolatile v from pg_proc where proname = 'zwilling_mein_zwilling_profil_lesen'")).v).toBe("s");
    const vor = await zustand();
    expect((await lesenNur("fuhrpark")).schritte).toBeTruthy();
    await lesenNur("qm");
    expect(await zustand()).toBe(vor);
    // le miroir garde la porte : Mitarbeiter 42501, anon sans EXECUTE
    expect(await spiegeln("ma")).toMatch(/^42501 /);
    expect(await spiegeln("anon")).toMatch(/^42501 permission denied/);
  });

  it("⑥ droits ; l'inverse retire les portes, ferme les faits, n'efface rien", async () => {
    expect(await neu("ma")).toMatch(/^42501 /);
    expect(await neu("anon")).toMatch(/^42501 permission denied/);
    expect(await als("fuhrpark", "select public.zwilling_mz_auftraege_spiegeln() r")).toMatch(/^42501 permission denied/);
    const vorher = (await eins("select count(*)::int n from public.zwilling_fakten")).n;
    await db.exec(INV);
    expect((await eins("select count(*)::int n from public.zwilling_fakten")).n).toBe(vorher);
    expect((await eins("select count(*)::int n from public.zwilling_fakten where herkunft = 'tagesbericht_auftrag' and offen")).n).toBe(0);
    expect((await eins("select count(*)::int n from pg_proc where proname in ('zwilling_q2_mz_an', 'zwilling_mz_auftraege_spiegeln', 'zwilling_mein_zwilling_profil_lesen', 'zwilling_mein_zwilling_spiegeln')")).n).toBe(0);
    expect(J(await alt("qm"))).toBe(J(VORHER.qm));
  });
});
