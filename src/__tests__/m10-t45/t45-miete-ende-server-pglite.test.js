// ============================================================
//  M10 · LOT T5b (04.12.2026) — la fin d'une location de matériel sonne au serveur (20261204200130) et devient un
//  fait du Netz (groupe D2 « material », 20261204200150).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (ids « mi-* », désignations « Test … »).
//   ① AUS : tick {lauf: aus}, rien écrit ; groupe D2 sans clé : [] ; Netz AUS : {aus: true}
//   ② horloge arrêtée / source illisible / absente : rien écrit
//   ③ AN : parité avec miete.js#mieteHinweise (überfällig / heute / 1..3 Tage) ; texte SANS montant ; rejouer = 0
//   ④ porteur du jour de material_logistik : la cloche au porteur SEUL ; un fait déjà sonné ne sonne plus
//   ⑤ le Netz : fait D2 → netzLauf → « Ablauf starten: mietmaterial » (S101, niveau 1 : argent, la Leitung décide)
//   ⑥ volume (plafond 500, < 1 s) · ⑦ droits · ⑧ inverses (200150 puis 200130)
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { mieteHinweise } from "../../modules/material/miete.js";
import { netzLauf } from "../../lib/zwilling/netzLauf.js";
import { drahtKatalog } from "../../lib/zwilling/drahtVorschlaege.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";

const J = "2026-12-04T05:00:00.000Z";   // 06:00 Berlin
const HEUTE = "2026-12-04";
const SCHLUESSEL = "material:miete_ende_server_1204";
const MI = (id, rueckgabeGeplant, o = {}) => ({ id, bezeichnung: "Test Gerät " + id, baustelle: "Test Baustelle", rueckgabeGeplant,
  preis: 123.45, preisArt: "tag", kaution: 500, vermieter: "Test Verleih", status: "im_einsatz", ...o });
const MAT = {
  inventar: [],
  miete: [
    MI("mi-3", "2026-12-07"),                                       // 3 j → bald (3)
    MI("mi-1", "2026-12-05", { baustelle: "" }),                    // 1 j → bald (3), sans Baustelle
    MI("mi-0", "2026-12-04"),                                       // aujourd'hui → 0
    MI("mi-ue", "2026-11-28"),                                      // dépassée → überfällig
    MI("mi-alt", "2026-10-01"),                                     // dépassée depuis 64 j → überfällig (cloche), hors Netz (> 30 j)
    MI("mi-4", "2026-12-08"),                                       // 4 j → rien
    MI("mi-zur", "2026-12-05", { rueckgabeIst: "2026-12-03" }),     // rendue → rien
    MI("mi-st", "2026-12-05", { status: "zurueckgegeben" }),        // rendue (statut) → rien
    MI("mi-ar", "2026-12-05", { archiv: { art: "storniert" } }),    // archivée → rien
    MI("mi-faux", "2026-12-05", { rueckgabeIst: "2026-02-30" }),    // un 30.02 n'est pas un jour : ouverte → bald
    MI("mi-kap", "2026-02-30"),                                     // jour impossible → rien
    MI("", "2026-12-05"),                                           // sans id → rien
  ],
};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const ticken = async (jetzt = J, morgens = false) => (await q("select public.material_miete_ende_ticken($1::timestamptz, $2) r", [jetzt, morgens]))[0].r;
const zeilen = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel from public.notifications where typ = 'mat_miete_ende' order by quelle_id, empfaenger_id");
const alle = async () => (await q("select count(*)::int n from public.notifications"))[0].n;
const d2 = async () => (await q("select public.tagesbericht_netz_ereignisse_material() r"))[0].r;

beforeAll(async () => {
  db = await basisAufbauen();
  await setzen("state:material", MAT);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T5b Miete · ① AUS : hier, à l'octet", () => {
  it("clé absente / « aus » : aus ; hors 06:xx : nicht_jetzt ; aucune ligne", async () => {
    const n0 = await alle();
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "aus");
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "an");
    expect(await ticken("2026-12-04T07:49:00.000Z", true)).toEqual({ lauf: "nicht_jetzt" });
    await schalter(SCHLUESSEL, null);
    expect(await alle()).toBe(n0);
  });
  it("groupe D2 : Netz AUS → {aus: true} ; Netz AN sans clé → [] (rien lu)", async () => {
    expect(await d2()).toEqual({ aus: true });
    await schalter("tagesbericht:netz", "an");
    expect(await d2()).toEqual([]);
    await schalter(SCHLUESSEL, "aus");
    expect(await d2()).toEqual([]);
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T5b Miete · ② ce qui ne tourne pas, ce qui ne se lit pas", () => {
  it("uhr_aus / nicht_gelesen / ohne_material : rien écrit", async () => {
    await schalter(SCHLUESSEL, "an");
    const n0 = await alle();
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    try { expect(await ticken()).toEqual({ lauf: "uhr_aus" }); } finally { await q("update public.waechter_uhr set aktiv = true where id = 1"); }
    await setzen("state:material", "{kaputt");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    await setzen("state:material", "[1]");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    await q("delete from public.app_state where key = 'state:material'");
    expect(await ticken()).toEqual({ lauf: "ohne_material" });
    expect(await alle()).toBe(n0);
    await setzen("state:material", MAT);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T5b Miete · ③ AN, aucun porteur : dispo:material, comme l'écran", () => {
  it("parité avec mieteHinweise ; aucun montant ; rejouer = 0", async () => {
    await schalter(SCHLUESSEL, "an");
    const r = await ticken(J, true);
    // l'écran : les signaux de retour (sans la fin de Baustelle, hors lot)
    const js = MAT.miete.filter((m) => m.id).flatMap((m) => mieteHinweise(m, HEUTE, "").map((h) =>
      `mat-miete:${m.id}:${m.rueckgabeGeplant}:${h.art === "ueberfaellig" ? "ueberfaellig" : h.tage === 0 ? "0" : "3"}:traeger`));
    expect(js.sort()).toEqual(["mat-miete:mi-0:2026-12-04:0:traeger", "mat-miete:mi-1:2026-12-05:3:traeger", "mat-miete:mi-3:2026-12-07:3:traeger",
      "mat-miete:mi-alt:2026-10-01:ueberfaellig:traeger", "mat-miete:mi-faux:2026-12-05:3:traeger", "mat-miete:mi-ue:2026-11-28:ueberfaellig:traeger"]);
    const z = await zeilen();
    expect([...new Set(z.map((x) => x.quelle_id))].sort()).toEqual(js);
    expect([r.lauf, r.an, r.soll, r.schon, r.gekappt, r.ohne_empfaenger]).toEqual(["gelaufen", "dispo:material", 6, 0, 0, 0]);
    expect([...new Set(z.map((x) => x.empfaenger_id))].sort()).toEqual([KONTEN.master.sub, KONTEN.material.sub].sort());
    expect(z.every((x) => x.an === "dispo:material")).toBe(true);
    const by = (id) => z.find((x) => x.quelle_id.startsWith(`mat-miete:${id}:`));
    expect([by("mi-3").titel, by("mi-3").text, by("mi-3").p, by("mi-3").ziel]).toEqual(["Mietmaterial: Rückgabe bald fällig",
      "Test Gerät mi-3 · Test Baustelle — Rückgabe an den Vermieter in 3 Tagen fällig (07.12.2026).", "info", { view: "material" }]);
    expect(by("mi-1").text).toBe("Test Gerät mi-1 — Rückgabe an den Vermieter in 1 Tag fällig (05.12.2026).");
    expect([by("mi-0").titel, by("mi-0").p]).toEqual(["Mietmaterial: Rückgabe heute fällig", "wichtig"]);
    expect([by("mi-ue").titel, by("mi-ue").text, by("mi-ue").p]).toEqual(["Mietmaterial: Rückgabe überfällig",
      "Test Gerät mi-ue · Test Baustelle — Rückgabe an den Vermieter war am 28.11.2026 geplant und ist nicht erfasst.", "wichtig"]);
    // l'argent ne sort jamais : ni prix, ni caution, ni loueur
    expect(z.some((x) => /123|500|€|Verleih|Kaution|Preis/.test(x.text + x.titel))).toBe(false);
    const n = z.length;
    const r2 = await ticken(J, true);
    expect([r2.gesetzt, r2.schon]).toEqual([0, 6]);
    expect((await zeilen()).length).toBe(n);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T5b Miete · ④ porteur du jour de material_logistik", () => {
  it("la cloche au porteur SEUL (konto:) ; les faits déjà sonnés ne sonnent plus", async () => {
    await db.exec(`insert into public.tagesbericht_funktionen (id, name, position) values ('material_logistik', 'Material & Logistik', 8) on conflict (id) do nothing;
      insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab)
        values ('00000000-0000-4000-8000-0000000c4511', '${KONTEN.lnb.sub}', 'material_logistik', 'haupt', '2026-01-01');`);
    await schalter(SCHLUESSEL, "an");
    await setzen("state:material", { ...MAT, miete: [...MAT.miete, MI("mi-neu", "2026-12-06")] });
    const r = await ticken(J, true);
    expect([r.an, r.soll, r.schon, r.gesetzt]).toEqual(["traeger", 7, 6, 1]);
    const neu = (await zeilen()).filter((x) => x.quelle_id.startsWith("mat-miete:mi-neu:"));
    expect(neu.map((x) => [x.an, x.empfaenger_id])).toEqual([[`konto:${KONTEN.lnb.sub}`, KONTEN.lnb.sub]]);
    // le lendemain (palier suivant du même retour) : une sonnerie de plus, au porteur
    const r2 = await ticken("2026-12-06T05:00:00.000Z", true);
    expect(r2.an).toBe("traeger");
    expect((await zeilen()).filter((x) => x.quelle_id === "mat-miete:mi-neu:2026-12-06:0:traeger").map((x) => x.empfaenger_id)).toEqual([KONTEN.lnb.sub]);
    await setzen("state:material", MAT);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T5b Miete · ⑤ le Netz : un fait, une proposition, niveau 1", () => {
  it("D2 sous la clé (fenêtre 30 j) → netzLauf → Ablauf starten: mietmaterial (S101), après le « Ja »", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    const fakten = await d2();
    expect(fakten).toEqual([
      { typ: "material:miete_ende", objekt: "mi-0.20261204" }, { typ: "material:miete_ende", objekt: "mi-1.20261205" },
      { typ: "material:miete_ende", objekt: "mi-3.20261207" }, { typ: "material:miete_ende", objekt: "mi-faux.20261205" },
      { typ: "material:miete_ende", objekt: "mi-ue.20261128" }]);
    const lage = { heute: HEUTE, feiertage: [], funktionen: [{ id: "material_logistik", name: "material_logistik", position: 1 }], aufgaben: [],
      ablaeufe: MODELLE.modelle, glocken: [], dossiers: [], entscheidungen: [{ draht_id: "S101", entscheidung: "ja", stufe: 3 }], ereignisse: fakten };
    expect(netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false) }).zeilen).toEqual([]);
    const an = netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false, { [SCHLUESSEL]: true }) });
    expect(an.zeilen.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.stufe])).toEqual(Array.from({ length: 5 }, () => ["S101", "starten", "mietmaterial", 1]));
    expect(netzLauf({ lage: { ...lage, entscheidungen: [] }, register: KERN.register, vorschlaege: drahtKatalog(false, { [SCHLUESSEL]: true }) }).zeilen).toEqual([]);
    const w = await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(an.zeilen), J, "{}"]);
    expect(w[0].r).toEqual({ neu: 5, schon_da: 0, ungueltig: 0 });
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T5b Miete · ⑥ volume", () => {
  it("1 500 locations dues aujourd'hui : plafond 500, < 1 s ; D2 < 1 s", async () => {
    await setzen("state:material", { inventar: [], miete: Array.from({ length: 1500 }, (_, i) => MI(`v${i}`, "2026-12-05")) });
    await schalter(SCHLUESSEL, "an");
    const r = await ticken();
    if (process.env.T45_ZEIGEN) process.stdout.write(`MIETE VOLUMEN ${JSON.stringify(r)}\n`);
    expect([r.soll, r.gesetzt]).toEqual([1500, 500]);
    expect(r.dauer_ms).toBeLessThan(1000);
    await schalter("tagesbericht:netz", "an");
    const t0 = performance.now();
    expect((await d2()).length).toBe(1500);
    const ms = performance.now() - t0;
    if (process.env.T45_ZEIGEN) process.stdout.write(`MIETE D2 ${ms.toFixed(0)} ms\n`);
    expect(ms).toBeLessThan(1000);
    await schalter("tagesbericht:netz", null);
    await setzen("state:material", MAT);
    await schalter(SCHLUESSEL, null);
  }, 120000);
});

describe("T5b Miete · ⑦ droits", () => {
  it("personne n'exécute la règle ni le tick ; le groupe D2 au service_role seul", async () => {
    for (const k of ["material", "chefin", "master", "ma"]) {
      expect(await als(db, k, () => code(q("select * from public._mat_miete_soll('{}'::jsonb, now())")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.material_miete_ende_ticken(now(), false)")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.tagesbericht_netz_ereignisse_material()")))).toBe("42501");
    }
    const g = await q(`select has_function_privilege('service_role', 'public.tagesbericht_netz_ereignisse_material()', 'execute') d,
      has_function_privilege('service_role', 'public.material_miete_ende_ticken(timestamptz, boolean)', 'execute') t`);
    expect(g[0]).toEqual({ d: true, t: false });
    const sd = await q("select p.proname, p.prosecdef, p.proconfig from pg_proc p where p.proname in ('_mat_miete_soll', 'material_miete_ende_ticken', 'tagesbericht_netz_ereignisse_material') order by 1");
    expect(sd.map((x) => [x.prosecdef, x.proconfig])).toEqual(Array.from({ length: 3 }, () => [true, ["search_path=\"\""]]));
  });
});

describe("T5b Miete · ⑧ inverses", () => {
  it("200150 puis 200130 : les fonctions tombent, aucune ligne effacée", async () => {
    const n0 = await alle();
    const rb = (f) => db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", f), "utf8")));
    await db.exec("update public.app_config set value = value - 'fuhrpark:tuev_60_server_1204' - 'fuhrpark:fuehrerschein_60_server_1204' - 'fuhrpark:adac_frist_1204' - 'material:miete_ende_server_1204' - 'material:bestand_niedrig_server_1204' where key = 'read_from'");   // M10-A1 intégration 4 : les inverses refusent 55000 sous clé AN (banc a1-t45-inverse-garde) — on éteint d'abord, comme la fiche le demande
    await rb("20261204200150_netz_d2_material_inverse.sql");
    expect((await q("select to_regprocedure('public.tagesbericht_netz_ereignisse_material()') a"))[0].a).toBeNull();
    await rb("20261204200130_material_miete_ende_server_inverse.sql");
    expect((await q("select to_regprocedure('public.material_miete_ende_ticken(timestamptz, boolean)') a, to_regprocedure('public._mat_miete_soll(jsonb, timestamptz)') b"))[0]).toEqual({ a: null, b: null });
    expect(await alle()).toBe(n0);
  });
});
