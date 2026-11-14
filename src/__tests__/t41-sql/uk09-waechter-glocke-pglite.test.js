// ============================================================
//  14.11.2026 · train 41 · couloir SQL du domaine (M1.a3-sql, compte M5).
//  UK-09 : les cloches des gardiens (uk-pruefung/bedarf/leerstand/freigabe,
//  ks-beleg-mahnung) ne s'ÉCRIVENT qu'avec le droit du domaine, sous
//  read_from["waechter:glocke_nur_mit_recht"] = "an". Retrait et Lesestand libres.
//  SQL SANS NUMÉRO (supabase/vorschlaege/t41_uk09_*.sql) : M4 numérote.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN, als, code } from "../m2-s-droits/_welt.js";

// Une fois numéroté par A.mig (supabase/migrations/<n°>_t41_uk09_waechter_glocke_nur_mit_recht.sql), le banc lit CE fichier et le
// retire du monde de départ : l'« avant » reste l'avant, le fichier joué reste celui qui part.
const UK09_POSE = fs.readdirSync(path.join(process.cwd(), "supabase", "migrations")).filter((f) => f.endsWith("_t41_uk09_waechter_glocke_nur_mit_recht.sql"));
const UK09 = fs.readFileSync(UK09_POSE.length === 1
  ? path.join(process.cwd(), "supabase", "migrations", UK09_POSE[0])
  : path.join(process.cwd(), "supabase", "vorschlaege", "t41_uk09_waechter_glocke_nur_mit_recht.sql"), "utf8");
const SCHALTER = "waechter:glocke_nur_mit_recht";
let db;
const M = {};
let lauf = 0;
const glocke = (praefix, text = "Hinweis") => ({ an: "dispo", typ: "waechter_test", id: `${praefix}t41-${++lauf}`, titel: "Gardien", text });
const senden = (wer, g) => als(db, wer, () => code(db.query("select public.glocke_senden($1::jsonb)", [JSON.stringify([g])])));
const zeilen = async (id) => (await db.query("select titel, text, zurueckgezogen_am is not null zurueck, gelesen_am is not null gelesen from public.notifications where quelle_id = $1", [id])).rows;
const schalter = (an) => db.query(
  an ? "update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'"
     : "update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]);
/** UPDATE direct sous l'identité de `wer` (claims seuls, sans RLS) : le déclencheur juge, pas la policy. */
async function aendern(wer, id, set) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.query(`update public.notifications set ${set} where quelle_id = $1`, [id]);
    await db.exec("commit");
  } catch (e) { await db.exec("rollback"); throw e; }
}
async function szenario() {
  const r = {};
  const fall = async (k, wer, praefix) => { const g = glocke(praefix); r[k] = { code: await senden(wer, g), n: (await zeilen(g.id)).length }; };
  await fall("tlBedarf", "teamleiter", "uk-bedarf:");
  await fall("ukBedarf", "unterkunft", "uk-bedarf:");
  await fall("elFreigabe", "einsatzleiter", "uk-freigabe:");
  await fall("lnbMahnung", "lnb", "ks-beleg-mahnung:");
  await fall("ksMahnung", "kraftstoff", "ks-beleg-mahnung:");
  await fall("tlAndere", "teamleiter", "beleg-fehlt:");
  // une relance posée par le Kraftstoff ; le LNB la retire (Tankbeleg arrivé), puis tente de la réécrire
  const m = glocke("ks-beleg-mahnung:");
  await senden("kraftstoff", m);
  r.mahnungDa = (await zeilen(m.id)).length;
  r.lnbZurueck = await als(db, "lnb", () => code(db.query("select public.glocke_zurueckziehen($1::text[])", [[m.id]])));
  r.nachZurueck = (await zeilen(m.id)).every((z) => z.zurueck);
  await aendern("lnb", m.id, "zurueckgezogen_am = null");
  r.nachWiederauf = (await zeilen(m.id)).every((z) => z.zurueck);
  // une autre : le LNB lit (Lesestand libre), puis change le titre (contenu lié)
  const m2 = glocke("ks-beleg-mahnung:");
  await senden("kraftstoff", m2);
  await aendern("lnb", m2.id, "gelesen_am = now()");
  r.gelesen = (await zeilen(m2.id)).every((z) => z.gelesen);
  await aendern("lnb", m2.id, "titel = 'Gefälscht'");
  r.titel = [...new Set((await zeilen(m2.id)).map((z) => z.titel))];
  // sans compte (service_role, cron) : jamais lié
  const s = glocke("uk-leerstand:");
  await db.query("select set_config('request.jwt.claims', '', false)");
  await db.query("insert into public.notifications (an, typ, quelle_id, titel, text) values ('dispo', 'waechter_test', $1, 'Cron', 'x')", [s.id]);
  r.cron = (await zeilen(s.id)).length;
  return r;
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: UK09_POSE });
  M.ohne = await szenario();          // avant le fichier
  await db.exec(UK09); await db.exec(UK09);
  M.aus = await szenario();           // fichier posé, clé absente
  await schalter(true);
  M.an = await szenario();
  M.acl = (await db.query(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon,
      has_function_privilege('authenticated', p.oid, 'execute') auth
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('waechter_glocke_recht', 'notifications_waechter_schutz') order by 1`)).rows;
  // mutants
  await schalter(false);
  await db.exec(UK09.replace(/ {2}if not coalesce\(\(select c\.value ->> 'waechter:glocke_nur_mit_recht'[^\n]*\n[^\n]*\n {2}end if;\n/, ""));
  M.mutOhneSchalter = await szenario();
  await schalter(true);
  await db.exec(UK09.replace("and not (old.zurueckgezogen_am is not null and new.zurueckgezogen_am is null) then", "and false then"));
  M.mutRueckzugGebunden = await szenario();
}, 600000);

describe("T41 UK-09 · AUS = aujourd'hui", () => {
  it("avant le fichier, chacun écrit les cloches des gardiens (le trou de la source)", () => {
    expect(M.ohne.tlBedarf.code).toBe("ok");
    expect(M.ohne.tlBedarf.n).toBeGreaterThan(0);
    expect(M.ohne.lnbMahnung.n).toBeGreaterThan(0);
  });
  it("fichier posé deux fois, clé absente : exactement le même résultat qu'avant", () => {
    expect(M.aus).toEqual(M.ohne);
  });
});

describe("T41 UK-09 · AN : écrire demande le droit du domaine", () => {
  it("Unterkunft sans schreiben.unterkunft (Teamleiter) : la cloche n'est pas écrite, sans erreur", () => {
    expect(M.an.tlBedarf).toEqual({ code: "ok", n: 0 });
  });
  it("avec schreiben.unterkunft (Unterkunft, Einsatzleiter) : écrite", () => {
    expect(M.an.ukBedarf.n).toBe(M.ohne.ukBedarf.n);
    expect(M.an.elFreigabe.n).toBe(M.ohne.elFreigabe.n);
    expect(M.an.ukBedarf.n).toBeGreaterThan(0);
  });
  it("ks-beleg-mahnung : LNB non, Kraftstoff oui", () => {
    expect(M.an.lnbMahnung).toEqual({ code: "ok", n: 0 });
    expect(M.an.ksMahnung.n).toBe(M.ohne.ksMahnung.n);
  });
  it("une autre cloche (beleg-fehlt) reste libre ; sans compte (cron) aussi", () => {
    expect(M.an.tlAndere.n).toBe(M.ohne.tlAndere.n);
    expect(M.an.cron).toBe(M.ohne.cron);
  });
  it("le RETRAIT reste libre (Tankbeleg arrivé chez un LNB) ; la REMISE d'une cloche retirée est liée", () => {
    expect(M.an.mahnungDa).toBeGreaterThan(0);
    expect(M.an.lnbZurueck).toBe("ok");
    expect(M.an.nachZurueck).toBe(true);
    expect(M.an.nachWiederauf).toBe(true);
    expect(M.ohne.nachWiederauf).toBe(false);
  });
  it("Lesestand libre ; le contenu ne change pas sans le droit", () => {
    expect(M.an.gelesen).toBe(true);
    expect(M.an.titel).toEqual(["Gardien"]);
    expect(M.ohne.titel).toEqual(["Gefälscht"]);
  });
  it("droits d'exécution : ni anon, ni (pour le déclencheur) authenticated", () => {
    expect(M.acl).toEqual([
      { proname: "notifications_waechter_schutz", anon: false, auth: false },
      { proname: "waechter_glocke_recht", anon: false, auth: true },
    ]);
  });
});

describe("T41 UK-09 · mutants (le banc mord)", () => {
  it("sans l'interrupteur : la garde mord dès la pose (AUS ne serait plus aujourd'hui)", () => {
    expect(M.mutOhneSchalter.tlBedarf.n).toBe(0);
    expect(M.mutOhneSchalter).not.toEqual(M.ohne);
  });
  it("retrait lié comme dans la source : le LNB ne retire plus la relance", () => {
    expect(M.mutRueckzugGebunden.nachZurueck).toBe(false);
  });
});
