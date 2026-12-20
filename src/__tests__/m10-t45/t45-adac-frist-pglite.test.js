// ============================================================
//  M10 · LOT T5a (04.12.2026) — la fin du Schutz ADAC : Glocke au porteur du jour + fait du Netz (20261204200120).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (plaques « XX-T … », ids « a* »).
//   ① AUS : tick {lauf: aus}, rien écrit ; le fait D2 fuhrpark:adac_faellig n'existe pas ; le corps de
//      tagesbericht_netz_ereignisse_fuhrpark moins les lignes « -- lot T5 » = celui de 20261129901500, à l'octet
//   ② horloge arrêtée / source illisible : rien écrit, « nicht_gelesen »
//   ③ AN sans porteur : paliers 30 / 7 / 0 / abgelaufen à dispo:fuhrpark ; rejouer = 0 ligne
//   ④ AN avec porteur du jour (lager_fuhrpark) : la cloche va au porteur SEUL ; un fait déjà sonné ne sonne pas
//      une seconde fois (porteur du lendemain compris)
//   ⑤ le Netz : fait D2 sous la clé → passage netzLauf → « Ablauf starten: fahrzeug » (S100, niveau 1, après « Ja »)
//   ⑥ volume (plafond 500, < 1 s) · ⑦ droits · ⑧ inverse (corps de 901500 rendu à l'octet)
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { netzLauf } from "../../lib/zwilling/netzLauf.js";
import { drahtKatalog } from "../../lib/zwilling/drahtVorschlaege.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";

const J = "2026-12-04T05:00:00.000Z";   // vendredi, 06:00 Berlin
const SCHLUESSEL = "fuhrpark:adac_frist_1204";
const FZ = (id, adacBis, o = {}) => ({ id, kennzeichen: "XX-T " + id, status: "verfuegbar", adac: true, adacNummer: "T-000", adacBis, ...o });
const FP = {
  fahrzeuge: [
    FZ("a30", "2026-12-20", { name: "Kombi" }),   // 16 j → palier 30
    FZ("a7", "2026-12-09"),                       // 5 j → 7
    FZ("a0", "2026-12-04"),                       // aujourd'hui → 0
    FZ("aab", "2026-11-20"),                      // dépassé → abgelaufen
    FZ("a31", "2027-01-04"),                      // 31 j → rien
    FZ("aohne", "2026-12-09", { adac: false }),   // sans ADAC → rien
    FZ("anull", "2026-12-09", { adac: 0 }),       // faux au sens JS → rien
    FZ("ast", "2026-12-09", { status: "stillgelegt" }),
    FZ("astr", "2026-12-10", { adac: "ja" }),     // vrai au sens JS → 7
    FZ("akap", "kaputt"),                         // illisible → rien
  ],
  protokolle: [], zuordnungen: [], fahrzeugAnfragen: [], fuehrerscheine: {}, ereignisse: [], versicherungen: [],
};
const MIG = path.join(process.cwd(), "supabase/migrations");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const ticken = async (jetzt = J, morgens = false) => (await q("select public.fuhrpark_adac_ticken($1::timestamptz, $2) r", [jetzt, morgens]))[0].r;
const zeilen = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel from public.notifications where typ = 'fz_adac' order by quelle_id, empfaenger_id");
const alle = async () => (await q("select count(*)::int n from public.notifications"))[0].n;
const d2 = async () => (await q("select public.tagesbericht_netz_ereignisse_fuhrpark() r"))[0].r;
const prosrc = async () => (await q("select prosrc from pg_proc where oid = 'public.tagesbericht_netz_ereignisse_fuhrpark()'::regprocedure"))[0].prosrc;
const koerper = (datei) => { const t = fs.readFileSync(path.join(MIG, datei), "utf8"); const a = t.indexOf("create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()");
  const von = t.indexOf("as $$\n", a) + "as $$".length; return t.slice(von, t.indexOf("\n$$;", von) + 1); };   // prosrc = ce qui suit « as $$ », saut de ligne compris

beforeAll(async () => {
  db = await basisAufbauen();
  await setzen("state:fuhrpark", FP);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await q("select set_config('tb.heute', '2026-12-04', false)");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T5a ADAC · ① AUS : hier, à l'octet", () => {
  it("clé absente / « aus » : aus, aucune ligne ; hors 06:xx : nicht_jetzt", async () => {
    const n0 = await alle();
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "aus");
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "an");
    expect(await ticken("2026-12-04T07:39:00.000Z", true)).toEqual({ lauf: "nicht_jetzt" });
    await schalter(SCHLUESSEL, null);
    expect(await alle()).toBe(n0);
  });
  it("le corps D2 en vigueur moins les lignes « -- lot T5 » = 20261129901500, à l'octet (fichier ET base)", async () => {
    const hier = koerper("20261129901500_netz_g11_mangel.sql");
    const neu = koerper("20261204200120_fuhrpark_adac_frist.sql");
    expect(neu).not.toBe(hier);
    expect(neu.split("\n").filter((l) => !l.includes("-- lot T5")).join("\n")).toBe(hier);
    const p = await prosrc();
    expect(p).toBe(neu);
    expect(p.split("\n").filter((l) => !l.includes("-- lot T5")).join("\n")).toBe(hier);
    expect(neu.split("\n").filter((l) => l.includes("-- lot T5")).length).toBe(13);
  });
  it("Netz AN, clé ADAC AUS : aucun fait adac_faellig ; les autres faits comme hier", async () => {
    await schalter("tagesbericht:netz", "an");
    expect(await d2()).toEqual([]);   // aucune clé de fait : rien lu
    await setzen("state:fuhrpark", { ...FP, fahrzeuge: [...FP.fahrzeuge, { id: "tue", status: "verfuegbar", tuevBis: "2026-12-10" }] });
    await schalter("tagesbericht:netz_tuev", "an");
    expect(await d2()).toEqual([{ typ: "fuhrpark:tuev_faellig", objekt: "tue.20261210" }]);
    await schalter("tagesbericht:netz_tuev", null); await schalter("tagesbericht:netz", null);
    await setzen("state:fuhrpark", FP);
  });
});

describe("T5a ADAC · ② ce qui ne tourne pas, ce qui ne se lit pas", () => {
  it("horloge arrêtée : uhr_aus ; illisible : nicht_gelesen ; absent : ohne_fuhrpark ; rien écrit", async () => {
    await schalter(SCHLUESSEL, "an");
    const n0 = await alle();
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    try { expect(await ticken()).toEqual({ lauf: "uhr_aus" }); } finally { await q("update public.waechter_uhr set aktiv = true where id = 1"); }
    await setzen("state:fuhrpark", "{kaputt");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    await q("delete from public.app_state where key = 'state:fuhrpark'");
    expect(await ticken()).toEqual({ lauf: "ohne_fuhrpark" });
    expect(await alle()).toBe(n0);
    await setzen("state:fuhrpark", FP);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T5a ADAC · ③ AN, aucun porteur du jour : dispo:fuhrpark", () => {
  it("30 / 7 / 0 / abgelaufen, une fois par fait ; rejouer = 0", async () => {
    await schalter(SCHLUESSEL, "an");
    const r = await ticken(J, true);
    expect([r.lauf, r.an, r.soll, r.schon, r.gekappt]).toEqual(["gelaufen", "dispo:fuhrpark", 5, 0, 0]);
    const z = await zeilen();
    expect([...new Set(z.map((x) => x.quelle_id))]).toEqual([
      "fz-adac:a0:2026-12-04:0:traeger", "fz-adac:a30:2026-12-20:30:traeger", "fz-adac:a7:2026-12-09:7:traeger",
      "fz-adac:aab:2026-11-20:abgelaufen:traeger", "fz-adac:astr:2026-12-10:7:traeger"]);
    expect(z.every((x) => x.an === "dispo:fuhrpark")).toBe(true);
    expect([...new Set(z.map((x) => x.empfaenger_id))].sort()).toEqual([KONTEN.master.sub, KONTEN.fuhrpark.sub].sort());
    const a30 = z.find((x) => x.quelle_id.startsWith("fz-adac:a30:"));
    expect([a30.titel, a30.text, a30.p, a30.ziel]).toEqual(["ADAC-Schutz läuft ab", "XX-T a30 · Kombi — ADAC-Schutz läuft in weniger als 1 Monat ab (20.12.2026).", "info", { view: "fzadac" }]);
    const ab = z.find((x) => x.quelle_id.startsWith("fz-adac:aab:"));
    expect([ab.titel, ab.p]).toEqual(["ADAC-Schutz ist ABGELAUFEN", "wichtig"]);
    expect(z.find((x) => x.quelle_id.startsWith("fz-adac:a0:")).titel).toBe("ADAC-Schutz läuft HEUTE ab");
    expect(z.some((x) => /T-000/.test(x.text))).toBe(false);   // jamais le numéro ADAC
    const r2 = await ticken(J, true);
    expect([r2.gesetzt, r2.schon]).toEqual([0, 5]);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T5a ADAC · ④ AN, porteur du jour de lager_fuhrpark", () => {
  it("la cloche va au porteur SEUL (konto:) ; un fait déjà sonné ne sonne pas une seconde fois", async () => {
    await db.exec(`insert into public.tagesbericht_funktionen (id, name, position) values ('lager_fuhrpark', 'Lager & Fuhrpark', 7) on conflict (id) do nothing;
      insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab)
        values ('00000000-0000-4000-8000-0000000c4501', '${KONTEN.lnb.sub}', 'lager_fuhrpark', 'haupt', '2026-01-01');`);
    expect((await q("select public.netz_motor_traeger('lager_fuhrpark', '2026-12-04') ->> 'traeger' t"))[0].t).toBe(KONTEN.lnb.sub);
    await schalter(SCHLUESSEL, "an");
    await setzen("state:fuhrpark", { ...FP, fahrzeuge: [...FP.fahrzeuge, FZ("aneu", "2026-12-08")] });
    const r = await ticken(J, true);
    expect([r.an, r.soll, r.schon, r.gesetzt]).toEqual(["traeger", 6, 5, 1]);
    const neu = (await zeilen()).filter((x) => x.quelle_id.startsWith("fz-adac:aneu:"));
    expect(neu.map((x) => [x.an, x.empfaenger_id])).toEqual([[`konto:${KONTEN.lnb.sub}`, KONTEN.lnb.sub]]);
    expect((await zeilen()).some((x) => x.empfaenger_id === KONTEN.lnb.sub && !x.quelle_id.startsWith("fz-adac:aneu:"))).toBe(false);
    await setzen("state:fuhrpark", FP);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T5a ADAC · ⑤ le Netz : un fait, une proposition, niveau 1, après le « Ja » de la Leitung", () => {
  it("D2 sous la clé → netzLauf → Ablauf starten: fahrzeug (S100)", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    const fakten = await d2();
    expect(fakten).toEqual([
      { typ: "fuhrpark:adac_faellig", objekt: "a0.20261204" }, { typ: "fuhrpark:adac_faellig", objekt: "a30.20261220" },
      { typ: "fuhrpark:adac_faellig", objekt: "a7.20261209" }, { typ: "fuhrpark:adac_faellig", objekt: "aab.20261120" },
      { typ: "fuhrpark:adac_faellig", objekt: "astr.20261210" }]);
    const lage = { heute: "2026-12-04", feiertage: [], funktionen: [{ id: "lager_fuhrpark", name: "lager_fuhrpark", position: 1 }], aufgaben: [], ablaeufe: MODELLE.modelle, glocken: [], dossiers: [],
      entscheidungen: [{ draht_id: "S100", entscheidung: "ja", stufe: 1 }], ereignisse: fakten };
    expect(netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false) }).zeilen).toEqual([]);   // clé AUS côté edge : aucun lien
    const an = netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false, { [SCHLUESSEL]: true }) });
    expect(an.zeilen.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.stufe])).toEqual(Array.from({ length: 5 }, () => ["S100", "starten", "fahrzeug", 1]));
    expect(netzLauf({ lage: { ...lage, entscheidungen: [] }, register: KERN.register, vorschlaege: drahtKatalog(false, { [SCHLUESSEL]: true }) }).zeilen).toEqual([]);
    // la ligne passe le contrôle d'écriture du serveur (même motifs)
    const w = await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(an.zeilen), J, JSON.stringify({ zeilen: 5 })]);
    if (process.env.T45_ZEIGEN) process.stdout.write(`ADAC NETZ ${JSON.stringify(w[0].r)}\n`);
    expect(w[0].r).toEqual({ neu: 5, schon_da: 0, ungueltig: 0 });
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T5a ADAC · ⑥ volume", () => {
  it("1 500 véhicules au palier 7 : plafond 500, < 1 s ; le reste ensuite, sans doublon", async () => {
    await setzen("state:fuhrpark", { ...FP, fahrzeuge: Array.from({ length: 1500 }, (_, i) => FZ(`v${i}`, "2026-12-08")) });
    await schalter(SCHLUESSEL, "an");
    const r = await ticken();
    if (process.env.T45_ZEIGEN) process.stdout.write(`ADAC VOLUMEN ${JSON.stringify(r)}\n`);
    expect(r.soll).toBe(1500);
    expect(r.gesetzt).toBe(500);
    expect(r.dauer_ms).toBeLessThan(1000);
    const r2 = await ticken();
    expect(r2.schon).toBe(500);
    expect(r2.dauer_ms).toBeLessThan(1000);
    await setzen("state:fuhrpark", FP);
    await schalter(SCHLUESSEL, null);
  }, 120000);
});

describe("T5a ADAC · ⑦ droits", () => {
  it("personne n'exécute la règle ni le tick ; le groupe D2 reste au service_role seul", async () => {
    for (const k of ["fuhrpark", "chefin", "master", "ma"]) {
      expect(await als(db, k, () => code(q("select * from public._fz_adac_soll('{}'::jsonb, now())")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.fuhrpark_adac_ticken(now(), false)")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.tagesbericht_netz_ereignisse_fuhrpark()")))).toBe("42501");
    }
    const g = await q("select has_function_privilege('service_role', 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') s, has_function_privilege('service_role', 'public.fuhrpark_adac_ticken(timestamptz, boolean)', 'execute') t");
    expect(g[0]).toEqual({ s: true, t: false });
  });
});

describe("T5a ADAC · ⑧ inverse", () => {
  it("le tick et la règle tombent ; le corps D2 de 20261129901500 revient à l'octet ; aucune ligne effacée", async () => {
    const n0 = await alle();
    await db.exec("update public.app_config set value = value - 'fuhrpark:tuev_60_server_1204' - 'fuhrpark:fuehrerschein_60_server_1204' - 'fuhrpark:adac_frist_1204' - 'material:miete_ende_server_1204' - 'material:bestand_niedrig_server_1204' where key = 'read_from'");   // M10-A1 intégration 4 : les inverses refusent 55000 sous clé AN (banc a1-t45-inverse-garde) — on éteint d'abord, comme la fiche le demande
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261204200120_fuhrpark_adac_frist_inverse.sql"), "utf8")));
    expect((await q("select to_regprocedure('public.fuhrpark_adac_ticken(timestamptz, boolean)') a, to_regprocedure('public._fz_adac_soll(jsonb, timestamptz)') b"))[0]).toEqual({ a: null, b: null });
    expect(await prosrc()).toBe(koerper("20261129901500_netz_g11_mangel.sql"));
    expect((await q("select has_function_privilege('service_role', 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') s"))[0].s).toBe(true);
    expect(await alle()).toBe(n0);
  });
});
