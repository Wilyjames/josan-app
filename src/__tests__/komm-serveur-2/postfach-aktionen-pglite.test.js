// ============================================================
//  08.11.2026 · LAUF 4 · B.ks2 — lot komm-serveur-2 (A jin9, B4) — 20261108270100 :
//  Postfach › Aktionen, vu par le bureau, sous un vrai Postgres (PGlite), monde team-t2k.
//  ① Check-in-Protokoll : Dispo lit celui d'un MA ; le MA lit le sien ; personne d'autre
//  ② Check-in korrigieren : trace (qui, quand, avant, après, motif), ajout seul, l'original
//    jamais réécrit, la dernière fait foi ; refus nommés ; idempotent
//  ③ tables fermées (aucun droit de table, aucun DELETE), classe betrieb
//  ④ Abwesenheit erfassen : une ligne « eingereicht » dans state:antraege, sans suite de
//    paie ni de plan ; chevauchement refusé ; idempotent
//  ⑤ Dokument anfordern : le type dokument_anfordern, réponse par la RPC existante
//  ⑥ Schulung : inscrire, lire (Dispo / le MA lui-même), archiver (jamais effacer)
//  Mutants à la fin (chacun tué). Rouge sans 270100 (KS2_ROT=1). Tout est INVENTÉ.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen, MIG } from "../bugs947/l15/_pglite-dekor.js";
import { POSTFACH } from "../team-dispo-server-k7/_vertrag.js";

export const AKTIONEN = "20261108270100_team_postfach_aktionen.sql";
const ROT = process.env.KS2_ROT === "1";
// Trois comptes Dispo de plus, INVENTÉS : Vera (verwaltung, Prüfer), Gina (chefin = GF), Mats (material, sans droit d'heures).
const EXTRA = Object.freeze({
  vera: { sub: "00000000-0000-4000-8000-000027010001", email: "vera.verwaltung@ks2.test", drole: "verwaltung", name: "Vera Verwaltung" },
  gina: { sub: "00000000-0000-4000-8000-000027010002", email: "gina.gf@ks2.test", drole: "chefin", name: "Gina Gf" },
  mats: { sub: "00000000-0000-4000-8000-000027010003", email: "mats.material@ks2.test", drole: "material", name: "Mats Material" },
  // A 1g2b : un compte Verwaltung HORS profil disposition (droit schulungen.write), et un Testkonto Verwaltung.
  wera: { sub: "00000000-0000-4000-8000-000027010004", email: "wera.verwaltung@ks2.test", drole: "verwaltung", name: "Wera Verwaltung", role: "verwaltung" },
  pv:   { sub: "00000000-0000-4000-8000-000027010005", email: "p-verw@josan-test.invalid", drole: "verwaltung", name: "Probe Verwaltung" },
});
const id = (n) => (EXTRA[n] || KONTEN[n]).sub;
let db;
async function alsX(name, fn) {
  if (!EXTRA[name]) return als(db, name, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id(name), role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const START = new Date(Date.now() - 3 * 3600e3);
const plus = (min) => new Date(START.getTime() + min * 60e3).toISOString();
const REF = "2026-W45:0:2:anna-a";
const REF2 = "2026-W45:1:3:anna-a";
const REF3 = "2026-W44:0:1:anna-a";          // trois jours avant : X9 (fenêtre du plan)
const REF_B2 = "2026-W45:2:4:ben-b";         // unterwegs sans vor_ort : X8
const REF_B3 = "2026-W45:3:5:ben-b";         // l'ordre revérifié à « übernommen » (wo0e 4)
const rpc = (wer, sql, p = []) => alsX(wer, () => db.query(sql, p));
const r1 = (wer, sql, p) => rpc(wer, sql, p).then((x) => x.rows[0].r, (e) => e.code);
const prot = (wer, profil = null) => r1(wer, "select public.team_checkin_protokoll($1) r", [profil]);
const korr = (wer, kid, feld, neu, grund = "Telefonisch bestätigt", ref = REF, profil = id("anna")) =>
  r1(wer, "select public.team_checkin_korrigieren($1, $2, $3, $4, $5, $6) r", [kid, profil, ref, feld, neu, grund]);
const abw = (wer, aid, typ, von, bis = null, profil = id("anna")) =>
  r1(wer, "select public.team_abwesenheit_erfassen($1, $2, $3, $4, $5, $6) r", [aid, profil, typ, von, bis, "ruft an"]);
const antraege = async () => JSON.parse((await eins(db, "select value from public.app_state where key = 'state:antraege'")).value);
const tag = (d) => new Date(Date.now() + d * 86400e3).toISOString().slice(0, 10);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(AKTIONEN);
  db = await weltAufbauen({ ohne: ROT ? [AKTIONEN] : [] });
  for (const k of Object.values(EXTRA)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, $3, $4, $5, true)", [k.sub, k.email, k.role || "disposition", k.drole, k.name]);
  }
  const zeile = "insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, baustelle, start_am, unterwegs_am, vor_ort_am, feierabend_am, minuten) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)";
  await db.query(zeile, [id("anna"), REF, "anna-a", "Baustelle Nord", plus(0), plus(-30), plus(10), null, 10]);
  await db.query(zeile, [id("anna"), REF2, "anna-a", "Baustelle Süd", plus(-1440), plus(-1470), plus(-1435), plus(-960), 5]);
  await db.query(zeile, [id("ben"), "2026-W45:0:2:ben-b", "ben-b", "Baustelle Nord", plus(0), null, plus(0), null, 0]);
  await db.query(zeile, [id("anna"), REF3, "anna-a", "Baustelle West", plus(-4320), plus(-4340), plus(-4310), null, 10]);
  await db.query(zeile, [id("ben"), REF_B2, "ben-b", "Baustelle Ost", plus(-120), plus(-140), null, null, null]);
  await db.query(zeile, [id("ben"), REF_B3, "ben-b", "Baustelle Ost", plus(-600), plus(-630), plus(-590), null, 10]);
  await db.query("insert into public.app_state (key, value, version) values ('state:antraege', $1, 7) on conflict (key) do update set value = excluded.value, version = 7",
    [JSON.stringify([{ id: "u-alt-1", typ: "urlaub", name: "Ben Bauer", maId: "ben-b", von: tag(3), bis: tag(5), status: "genehmigt" }])]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① Check-in-Protokoll", () => {
  it("la Dispo lit celui d'Anna ; Anna lit le sien ; la forme suit le contrat", async () => {
    const p = await prot("tom", id("anna"));
    expect(p.map((z) => z.ref)).toEqual([REF, REF2, REF3]);
    expect(Object.keys(p[0]).sort()).toEqual(POSTFACH.PROTOKOLL_ZEILE);
    expect(Object.keys(p[0].original).sort()).toEqual(POSTFACH.PROTOKOLL_ORIGINAL);
    expect(Object.keys(p[0].vorschlag).sort()).toEqual(POSTFACH.VORSCHLAG_FELDER);
    expect(p[0]).toMatchObject({ baustelle: "Baustelle Nord", minuten: 10, korrigiert: false, korrekturen: [],
      vorschlag: { unterwegs: null, vor_ort: null, feierabend: null } });
    expect((await prot("anna")).map((z) => z.ref)).toEqual([REF, REF2, REF3]);
    expect((await prot("anna", id("anna"))).length).toBe(3);
  });
  it("personne d'autre : Ben (MA) pour Anna, Testkonto, Dispo inactive, anon ; la Dispo sur une cible non-MA", async () => {
    expect(await prot("ben", id("anna"))).toBe("42501");
    for (const n of ["probe", "alt", null]) expect(await prot(n, id("anna")), String(n)).toBe("42501");
    expect(await prot("tom", id("eva"))).toBe("22023");
    expect(await prot("tom", null)).toBe("22023");
  });
});

describe("② Check-in korrigieren", () => {
  it("une correction : la trace (qui, quand, avant, après, motif) ; OUVERTE, elle ne change pas la valeur (vorschlag)", async () => {
    const r = await korr("tom", "korr_0001", "vor_ort", plus(25), "Kam später, laut Polier");
    expect(r.neu).toBe(true);
    expect(r.zeile).toMatchObject({ korrigiert: false, minuten: 10, original: { minuten: 10 } });          // F1 : offen ne compte pas
    expect(new Date(r.zeile.vorOrtAm).toISOString()).toBe(plus(10));
    expect(new Date(r.zeile.original.vorOrtAm).toISOString()).toBe(plus(10));
    const vs = r.zeile.vorschlag.vor_ort;
    expect(Object.keys(vs).sort()).toEqual(POSTFACH.VORSCHLAG);
    expect(vs).toMatchObject({ korrektur: "korr_0001", wer: "Tom" });
    expect(new Date(vs.neu).toISOString()).toBe(plus(25));
    expect(r.zeile.vorschlag).toMatchObject({ unterwegs: null, feierabend: null });
    const k = r.zeile.korrekturen[0];
    expect(Object.keys(k).sort()).toEqual(POSTFACH.KORREKTUR);
    expect(k).toMatchObject({ feld: "vor_ort", grund: "Kam später, laut Polier", wer: "Tom" });
    expect(new Date(k.alt).toISOString()).toBe(plus(10));
    const roh = await eins(db, "select vor_ort_am, minuten from public.ma_checkin_status where zuweisung_ref = $1", [REF]);
    expect([new Date(roh.vor_ort_am).toISOString(), roh.minuten]).toEqual([plus(10), 10]);   // jamais réécrit
    const t = await eins(db, "select akteur, am from public.team_checkin_korrekturen where id = 'korr_0001'");
    expect(t.akteur).toBe(id("tom"));
    expect(Math.abs(new Date(t.am) - Date.now())).toBeLessThan(120e3);
  });
  it("une seconde correction ouverte : les deux restent ; « alt » = la valeur EFFECTIVE (l'original, rien n'est confirmé) ; vorschlag = la dernière", async () => {
    const r = await korr("eva", "korr_0002", "vor_ort", plus(20), "Korrektur der Korrektur");
    expect(r.zeile.korrekturen.length).toBe(2);
    expect(r.zeile.minuten).toBe(10);
    expect(new Date(r.zeile.korrekturen[1].alt).toISOString()).toBe(plus(10));
    expect(r.zeile.vorschlag.vor_ort.korrektur).toBe("korr_0002");
    expect((await prot("anna"))[0]).toMatchObject({ minuten: 10, vorschlag: { vor_ort: { korrektur: "korr_0002" } } });   // Anna voit « wird geprüft »
  });
  it("rejeu de la même id : rien de neuf ; l'id d'un autre bureau : refus", async () => {
    expect((await korr("tom", "korr_0001", "vor_ort", plus(40))).neu).toBe(false);
    expect(await korr("eva", "korr_0001", "vor_ort", plus(40))).toBe("42501");
    expect((await eins(db, "select count(*)::int n from public.team_checkin_korrekturen")).n).toBe(2);
  });
  it("refus nommés", async () => {
    expect(await korr("anna", "korr_m001", "vor_ort", plus(30))).toBe("42501");             // MA
    expect(await korr("probe", "korr_m002", "vor_ort", plus(30))).toBe("42501");            // Testkonto
    expect(await korr("tom", "korr_m003", "vor_ort", plus(30), "  ")).toBe("22023");        // motif
    expect(await korr("tom", "korr_m004", "pause", plus(30))).toBe("22023");                // champ
    expect(await korr("tom", "korr_m005", "vor_ort", new Date(Date.now() + 3600e3).toISOString())).toBe("22023");   // futur
    expect(await korr("tom", "korr_m006", "vor_ort", plus(-60 * 15))).toBe("22023");        // hors fenêtre du plan
    expect(await korr("tom", "korr_m007", "unterwegs", plus(30))).toBe("22023");            // unterwegs après vor_ort
    expect(await korr("tom", "korr_m008", "feierabend", plus(5))).toBe("22023");            // feierabend avant vor_ort
    expect(await korr("tom", "korr_m009", "vor_ort", plus(10))).toBe("22023");              // aucune différence (avec la valeur effective)
    expect(await korr("tom", "korr_m010", "vor_ort", plus(30), "x", "2026-W45:9:9:anna-a")).toBe("22023");   // pas de check-in
    expect(await korr("tom", "korr_m011", "vor_ort", plus(30), "Grund", REF, id("eva"))).toBe("22023");      // cible non-MA
    expect(await korr("tom", "x", "vor_ort", plus(30))).toBe("22023");                      // id
    expect(await korr("mats", "korr_m013", "vor_ort", plus(30))).toBe("42501");             // Dispo sans droit d'heures (material)
    expect(await korr("vera", "korr_m014", "vor_ort", plus(30))).toBe("42501");             // Verwaltung : prüft, ne corrige pas
    expect(await prot("mats", id("anna"))).toBe("42501");
    const ben = await korr("tom", "korr_m012", "feierabend", plus(60), "Grund", "2026-W45:0:2:ben-b", id("ben"));
    expect(ben.neu).toBe(true);
    expect((await eins(db, "select count(*)::int n from public.team_checkin_korrekturen")).n).toBe(3);
  });
  it("X8 : un check-in avec unterwegs mais sans vor_ort, corrigé en feierabend → « Feierabend ohne vor Ort »", async () => {
    expect(await korr("tom", "korr_x008", "feierabend", plus(-30), "Grund", REF_B2, id("ben"))).toBe("22023");
    expect(await rpc("tom", "select public.team_checkin_korrigieren('korr_x008', $1, $2, 'feierabend', $3, 'Grund')", [id("ben"), REF_B2, plus(-30)])
      .then(() => "ok", (e) => e.message)).toBe("Feierabend ohne vor Ort");
  });
  it("X9 : feierabend à +30 h du plan, ordre respecté, dans le passé → refus de la fenêtre", async () => {
    expect(await rpc("tom", "select public.team_checkin_korrigieren('korr_x009', $1, $2, 'feierabend', $3, 'Grund')", [id("anna"), REF3, plus(-4320 + 30 * 60)])
      .then(() => "ok", (e) => e.message)).toBe("Uhrzeit passt nicht zur Schicht");
    expect((await eins(db, "select count(*)::int n from public.team_checkin_korrekturen")).n).toBe(3);
  });
});

describe("②bis la file « zu prüfen » (Verwaltung / Lohn)", () => {
  const offen = (wer, alle = false) => r1(wer, "select public.team_checkin_pruefung_offen($1) r", [alle]);
  const entsch = (wer, k, e, n = null) => r1(wer, "select public.team_checkin_pruefung_entscheiden($1, $2, $3) r", [k, e, n]);
  it("chaque correction sonne UNE fois chez chaque Prüfer (pas chez l'auteur), sans motif ni heure dans la cloche", async () => {
    const n = (await db.query("select empfaenger_id, text, ziel from public.notifications where typ = 'team_checkin_korrektur' and quelle_id like 'tck:korr_0001:%'")).rows;
    expect(new Set(n.map((x) => x.empfaenger_id))).toEqual(new Set([id("vera"), id("gina")]));
    expect(n[0].text).not.toContain("Polier");
    expect(n[0].ziel).toEqual({ team: "checkin_pruefung", korrektur: "korr_0001" });
    expect((await eins(db, "select count(*)::int n from public.notifications where empfaenger_id = $1 and typ = 'team_checkin_korrektur'", [id("tom")])).n).toBe(0);
  });
  it("Vera lit la file (forme du contrat), tranche ; la décision est unique ; le Protokoll la montre", async () => {
    const l = await offen("vera");
    expect(l.map((x) => x.korrektur).sort()).toEqual(["korr_0001", "korr_0002", "korr_m012"]);
    expect(Object.keys(l[0]).sort()).toEqual(POSTFACH.PRUEFUNG_ZEILE);
    const e = await entsch("vera", "korr_0001", "uebernommen", "in Ist übernommen");
    expect(Object.keys(e).sort()).toEqual(POSTFACH.PRUEFUNG_ENTSCHEIDEN);
    expect(e).toMatchObject({ korrektur: "korr_0001", ergebnis: "uebernommen", neu: true });
    expect((await entsch("vera", "korr_0001", "uebernommen")).neu).toBe(false);
    expect(await entsch("gina", "korr_0001", "verworfen")).toBe("22023");                  // déjà tranchée
    expect((await offen("vera")).map((x) => x.korrektur).sort()).toEqual(["korr_0002", "korr_m012"]);
    expect((await offen("vera", true)).find((x) => x.korrektur === "korr_0001")).toMatchObject({ status: "uebernommen", entschieden_von: "Vera" });
    const z = (await prot("tom", id("anna")))[0];
    expect(z.korrekturen.map((k) => k.pruefung)).toEqual(["uebernommen", null]);
    // F1 : CONFIRMÉE, elle compte ; korr_0002 (ouverte) reste dans vorschlag
    expect(z).toMatchObject({ korrigiert: true, minuten: 25, vorschlag: { vor_ort: { korrektur: "korr_0002" } } });
    expect(new Date(z.vorOrtAm).toISOString()).toBe(plus(25));
  });
  it("deux confirmées : la dernière fait foi ; une nouvelle ouverte ne change rien ; « alt » = la valeur confirmée", async () => {
    await entsch("vera", "korr_0002", "uebernommen");
    let z = (await prot("tom", id("anna")))[0];
    expect(z).toMatchObject({ minuten: 20, vorschlag: { vor_ort: null } });
    const r = await korr("tom", "korr_0003", "vor_ort", plus(15), "Nochmal nachgefragt");
    expect(new Date(r.zeile.korrekturen[2].alt).toISOString()).toBe(plus(20));
    z = (await prot("tom", id("anna")))[0];
    expect(z).toMatchObject({ minuten: 20, vorschlag: { vor_ort: { korrektur: "korr_0003" } } });
    expect(await korr("tom", "korr_0004", "vor_ort", plus(20))).toBe("22023");             // = la valeur effective : aucune différence
  });
  it("la GF (chefin) corrige — elle est du bureau — mais ne tranche pas sa propre correction (quatre yeux)", async () => {
    expect((await korr("gina", "korr_g001", "feierabend", plus(-900), "laut Bauleiter", REF2)).neu).toBe(true);
    expect((await korr("gina", "korr_g002", "unterwegs", plus(-1480), "laut Bauleiter", REF2)).neu).toBe(true);
    expect(await entsch("gina", "korr_g001", "uebernommen")).toBe("42501");
    expect(await entsch("gina", "korr_g002", "uebernommen")).toBe("42501");
    let z = (await prot("tom", id("anna"))).find((x) => x.ref === REF2);
    expect(z.vorschlag.feierabend.korrektur).toBe("korr_g001");
    expect(new Date(z.feierabendAm).toISOString()).toBe(plus(-960));                      // ouverte : la valeur d'avant
    expect((await entsch("vera", "korr_g001", "verworfen")).ergebnis).toBe("verworfen");
    z = (await prot("tom", id("anna"))).find((x) => x.ref === REF2);
    expect(new Date(z.feierabendAm).toISOString()).toBe(plus(-960));                      // verworfen : la valeur d'avant, pour toujours
    expect(z.vorschlag).toMatchObject({ feierabend: null, unterwegs: { korrektur: "korr_g002" } });
    expect(z.korrigiert).toBe(false);
  });
  it("E1 : verworfen sur unterwegs → la valeur d'avant ; la correction encore ouverte reste dans vorschlag", async () => {
    expect((await korr("gina", "korr_g003", "unterwegs", plus(-1475), "laut Polier", REF2)).neu).toBe(true);
    expect((await entsch("vera", "korr_g003", "verworfen")).ergebnis).toBe("verworfen");
    const z = (await prot("tom", id("anna"))).find((x) => x.ref === REF2);
    expect(new Date(z.unterwegsAm).toISOString()).toBe(plus(-1470));                    // l'original : la verworfen ne compte pas
    expect(z.vorschlag.unterwegs.korrektur).toBe("korr_g002");                           // la plus récente OUVERTE
  });
  it("« übernommen » revérifie l'ordre : unterwegs (ouverte) puis vor_ort (ouverte) — la 1re confirmée, la 2e refusée et reste offen", async () => {
    expect((await korr("tom", "korr_o001", "unterwegs", plus(-595), "laut Polier", REF_B3, id("ben"))).neu).toBe(true);   // ≤ vor_ort -590
    expect((await korr("tom", "korr_o002", "vor_ort", plus(-600), "laut Polier", REF_B3, id("ben"))).neu).toBe(true);     // ≥ unterwegs -630
    expect((await entsch("vera", "korr_o001", "uebernommen")).neu).toBe(true);
    const e = await rpc("vera", "select public.team_checkin_pruefung_entscheiden('korr_o002', 'uebernommen', null) r").then(() => "ok", (x) => `${x.code} ${x.message}`);
    expect(e).toBe("22023 Reihenfolge stimmt nicht — die Korrektur bleibt offen");
    expect((await eins(db, "select count(*)::int n from public.team_checkin_pruefungen where korrektur_id = 'korr_o002'")).n).toBe(0);
    expect((await offen("vera")).map((x) => x.korrektur)).toContain("korr_o002");
    const z = (await prot("tom", id("ben"))).find((x) => x.ref === REF_B3);
    expect(new Date(z.unterwegsAm).toISOString()).toBe(plus(-595));
    expect(new Date(z.vorOrtAm).toISOString()).toBe(plus(-590));
    expect(z.vorschlag.vor_ort.korrektur).toBe("korr_o002");
    expect((await entsch("vera", "korr_o002", "verworfen")).ergebnis).toBe("verworfen");   // le refus n'a rien figé : on peut la rejeter
  });
  it("RESTRICT : un profil qui porte une correction ne s'efface pas ; une correction tranchée non plus", async () => {
    for (const [tab, col] of [["team_checkin_korrekturen", "profile_id"], ["team_checkin_pruefungen", "korrektur_id"]]) {
      const c = await eins(db, `select c.confdeltype t from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
        where c.conrelid = 'public.${tab}'::regclass and c.contype = 'f' and a.attname = '${col}'`);
      expect(c.t, tab).toBe("r");
    }
    await db.exec("begin");
    try {
      await db.query("savepoint s");
      const e = await db.query("delete from public.profiles where id = $1", [id("anna")]).then(() => "ok", (x) => x.code + " " + (x.constraint || ""));
      expect(e).toBe("23001 team_checkin_korrekturen_profile_id_fkey");          // restrict_violation
      await db.query("rollback to savepoint s");
      const f = await db.query("delete from public.team_checkin_korrekturen where id = 'korr_0001'").then(() => "ok", (x) => x.code + " " + (x.constraint || ""));
      expect(f).toBe("23001 team_checkin_pruefungen_korrektur_id_fkey");
    } finally { await db.exec("rollback"); }
  });
  it("hors Prüfer : Tom (teamleiter), Mats, Anna (MA), Testkonto, anon → 42501 ; résultat inconnu → 22023", async () => {
    for (const n of ["tom", "mats", "anna", "probe", null]) {
      expect(await offen(n), String(n)).toBe("42501");
      expect(await entsch(n, "korr_0002", "uebernommen"), String(n)).toBe("42501");
    }
    expect(await entsch("vera", "korr_0002", "vielleicht")).toBe("22023");
    expect(await entsch("vera", "korr_nichtda", "verworfen")).toBe("22023");
  });
});

describe("③ tables fermées", () => {
  for (const t of ["team_checkin_korrekturen", "team_checkin_pruefungen", "team_schulungen"]) {
    it(`${t} : RLS sans policy, aucun droit de table (même rejouée après les droits par défaut), classe betrieb`, async () => {
      if (!ROT) await spielen(db, AKTIONEN);    // en contre-preuve, la migration reste absente
      for (const r of ["authenticated", "anon"]) {
        expect((await eins(db, `select has_table_privilege('${r}', 'public.${t}', 'select, insert, update, delete') a`)).a, r).toBe(false);
      }
      const z = await eins(db, `select c.relrowsecurity rls, (select count(*) from pg_policy p where p.polrelid = c.oid)::int pol from pg_class c where c.oid = 'public.${t}'::regclass`);
      expect(z).toEqual({ rls: true, pol: 0 });
      expect(await rpc("tom", `delete from public.${t}`).then(() => "ok", (e) => e.code)).toBe("42501");
      expect(await rpc("tom", `update public.${t} set am = am`).then(() => "ok", (e) => e.code)).toBe("42501");
      expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = $1", [t])).klasse).toBe("betrieb");
    });
  }
  it("les aides internes ne s'appellent pas ; les RPC : authenticated oui, anon non", async () => {
    for (const f of ["team_postfach_ma(uuid)", "team_checkin_zeile(uuid, text)", "team_postfach_buero(uuid)", "team_checkin_pruefer(uuid)", "team_schulung_buero(uuid)"]) {
      expect((await eins(db, `select has_function_privilege('authenticated', 'public.${f}', 'execute') a`)).a, f).toBe(false);
    }
    for (const f of POSTFACH.RPC) {
      expect(await eins(db, `select has_function_privilege('anon', 'public.${f}', 'execute') n, has_function_privilege('authenticated', 'public.${f}', 'execute') a`), f)
        .toEqual({ n: false, a: true });
    }
  });
});

describe("④ Abwesenheit erfassen", () => {
  it("une ligne « eingereicht », quelle team_postfach, version +1 ; aucune suite de plan ni de paie", async () => {
    const r = await abw("tom", "abw_00001", "krank", tag(0), tag(1));
    expect(r).toEqual({ id: "abw_00001", neu: true, status: "eingereicht" });
    const l = await antraege();
    expect(l.length).toBe(2);
    expect(l[1]).toMatchObject({ id: "abw_00001", typ: "krank", maId: "anna-a", name: "Anna Arndt", von: tag(0), bis: tag(1),
      status: "eingereicht", quelle: "buero", kanal: "team_postfach", erfasstVon: id("tom") });
    expect((await eins(db, "select version from public.app_state where key = 'state:antraege'")).version).toBe(8);
    // le lecteur des absences ACCORDÉES (plan / Bestätigung) ne la compte pas
    const n = (await eins(db, "select count(*)::int n from public.bestaetigung_abwesenheiten($1::jsonb, null) a where a.antrag_id = 'abw_00001'", [JSON.stringify(l)])).n;
    expect(n).toBe(0);
    // la trace event_log (précédent r33) : qui, quoi — sans le type (« krank » = donnée de santé)
    const ev = await eins(db, "select akteur, typ, payload from public.event_log where quelle_key = 'team_abwesenheit_erfassen' and ref_text = 'abw_00001'");
    expect(ev).toMatchObject({ akteur: id("tom"), typ: "antraege.abwesenheit_erfasst", payload: { maId: "anna-a", kanal: "team_postfach" } });
    expect(JSON.stringify(ev.payload)).not.toContain("krank");
  });
  it("rejeu : rien ; chevauchement : konflikt, rien d'écrit ; un autre MA sur des jours libres : écrit", async () => {
    expect(await abw("tom", "abw_00001", "krank", tag(0), tag(1))).toEqual({ id: "abw_00001", neu: false });
    expect(await abw("eva", "abw_00002", "abwesend", tag(1))).toEqual({ id: "abw_00002", neu: false, konflikt: "abw_00001" });
    expect(await abw("tom", "abw_00003", "krank", tag(4), null, id("ben"))).toEqual({ id: "abw_00003", neu: false, konflikt: "u-alt-1" });
    expect((await antraege()).length).toBe(2);
    expect((await abw("tom", "abw_00004", "abwesend", tag(1), null, id("ben"))).neu).toBe(true);
    expect((await antraege()).length).toBe(3);
  });
  it("refus nommés : MA, Testkonto, type urlaub, bis < von, trop loin en arrière, cible non-MA", async () => {
    expect(await abw("anna", "abw_m0001", "krank", tag(9))).toBe("42501");
    expect(await abw("probe", "abw_m0002", "krank", tag(9))).toBe("42501");
    expect(await abw("tom", "abw_m0003", "urlaub", tag(9))).toBe("22023");
    expect(await abw("tom", "abw_m0004", "krank", tag(9), tag(8))).toBe("22023");
    expect(await abw("tom", "abw_m0005", "krank", tag(-40))).toBe("22023");
    expect(await abw("tom", "abw_m0006", "krank", tag(9), null, id("eva"))).toBe("22023");
    expect((await antraege()).length).toBe(3);
  });
  it("le droit existant décide : un drole sans domaine abwesenheit / zeitbefund (material) est refusé", async () => {
    expect(await abw("mats", "abw_m0007", "krank", tag(9))).toBe("42501");
    expect((await antraege()).length).toBe(3);
  });
  it("state:antraege absente : la clé naît avec la ligne", async () => {
    await db.exec("begin");
    try {
      await db.query("delete from public.app_state where key = 'state:antraege'");
      expect((await abw("tom", "abw_00009", "krank", tag(2))).neu).toBe(true);
      expect((await antraege()).map((e) => e.id)).toEqual(["abw_00009"]);
    } finally { await db.exec("rollback"); }
  });
});

describe("⑤ Dokument anfordern", () => {
  const frist = () => new Date(Date.now() + 2 * 86400e3).toISOString();
  it("le type dokument_anfordern : details.dokument obligatoire ; la MA répond par team_anforderung_antworten", async () => {
    const r = await r1("tom", "select public.team_anforderung_stellen($1, 'dokument_anfordern', $2, $3, $4) r",
      ["dok_00001", frist(), [id("anna")], { dokument: "AU-Bescheinigung", text: "Bitte bis Freitag" }]);
    expect(r).toMatchObject({ id: "dok_00001", empfaenger: 1 });
    const a = await eins(db, "select details, public.team_anforderung_titel(typ) t, public.team_anforderung_fluss(typ) f from public.team_anforderung where id = 'dok_00001'");
    expect(a).toEqual({ details: { dokument: "AU-Bescheinigung", text: "Bitte bis Freitag" }, t: "Dokument senden", f: null });
    expect(await r1("tom", "select public.team_anforderung_stellen($1, 'dokument_anfordern', $2, $3, $4) r",
      ["dok_00002", frist(), [id("anna")], { text: "ohne Dokument" }])).toBe("22023");
    expect(await r1("anna", "select public.team_anforderung_stellen($1, 'dokument_anfordern', $2, $3, $4) r",
      ["dok_00003", frist(), [id("ben")], { dokument: "AU" }])).toBe("42501");
    expect(await r1("anna", "select public.team_anforderung_antworten('dok_00001', $1) r", [{ beleg: "file:abc123" }]))
      .toEqual({ id: "dok_00001", status: "erledigt" });
  });
  it("les huit types d'avant gardent leur titre et leur flux", async () => {
    const r = await eins(db, `select public.team_anforderung_titel('erinnerung') a, public.team_anforderung_titel('checkliste') b,
      public.team_anforderung_fluss('ln_anfordern') c, public.team_anforderung_fluss('erinnerung') d`);
    expect(r).toEqual({ a: "Erinnerung", b: "Baustellen-Checkliste", c: "ln", d: null });
  });
});

describe("⑥ Schulung", () => {
  const erf = (wer, sid, profil = id("anna"), thema = "Sicherheitsunterweisung Gleisbau") =>
    r1(wer, "select public.team_schulung_zuweisen($1, $2, $3, $4, $5) r", [sid, profil, thema, tag(10), "Raum 2"]);
  const les = (wer, profil = null) => r1(wer, "select public.team_schulungen_lesen($1) r", [profil]);
  it("inscrire ; la Dispo et Anna la lisent ; Ben non", async () => {
    expect(await erf("tom", "sch_00001")).toEqual({ id: "sch_00001", neu: true });
    expect(await erf("tom", "sch_00001")).toEqual({ id: "sch_00001", neu: false });
    expect(await erf("eva", "sch_00001")).toBe("42501");
    const d = await les("eva", id("anna"));
    expect(d.length).toBe(1);
    expect(Object.keys(d[0]).sort()).toEqual(POSTFACH.SCHULUNG);
    expect(d[0]).toMatchObject({ thema: "Sicherheitsunterweisung Gleisbau", von_name: "Tom", archiviert_am: null });
    expect((await les("anna")).length).toBe(1);
    expect(await les("ben", id("anna"))).toBe("42501");
    expect(await erf("anna", "sch_m0001", id("ben"))).toBe("42501");
    expect(await erf("tom", "sch_m0002", id("anna"), " ")).toBe("22023");
    expect(await erf("tom", "sch_m0003", id("eva"))).toBe("22023");
  });
  it("la Verwaltung lit les affectations (schulungen.select) ; ni Mats, ni Anna, ni Ben", async () => {
    const v = await r1("vera", "select public.team_schulungen_verwaltung_lesen() r");
    expect(v.map((x) => x.id)).toEqual(["sch_00001"]);
    expect(Object.keys(v[0]).sort()).toEqual(POSTFACH.SCHULUNG_VERWALTUNG);
    expect(v[0]).toMatchObject({ profil: id("anna"), ma_name: "Anna Arndt", mitarbeiter_id: "anna-a", von_name: "Tom" });
    for (const n of ["mats", "anna", "ben", "probe", null]) expect(await r1(n, "select public.team_schulungen_verwaltung_lesen() r"), String(n)).toBe("42501");
  });
  it("archiver : Anna ne la voit plus, la Dispo la voit archivée ; la ligne reste", async () => {
    const a = await r1("tom", "select public.team_schulung_archivieren('sch_00001') r");
    expect(a.archiviert_am).toBeTruthy();
    expect(await r1("tom", "select public.team_schulung_archivieren('sch_00001') r")).toEqual(a);   // idempotent
    expect(await r1("anna", "select public.team_schulung_archivieren('sch_00001') r")).toBe("42501");
    expect(await les("anna")).toEqual([]);
    expect((await les("tom", id("anna")))[0].archiviert_am).toBeTruthy();
    expect(await r1("vera", "select public.team_schulungen_verwaltung_lesen() r")).toEqual([]);
    expect((await r1("vera", "select public.team_schulungen_verwaltung_lesen(null, true) r")).length).toBe(1);
    expect((await eins(db, "select count(*)::int n from public.team_schulungen")).n).toBe(1);
  });
  it("A 1g2b : Wera (Verwaltung, schulungen.write, pas un compte Dispo) affecte et archive ; Testkonto et MA → 42501", async () => {
    expect(await r1("wera", "select public.team_schulung_zuweisen($1, $2, $3, $4, $5) r", ["sch_w0001", id("ben"), "Erste Hilfe", tag(30), null]))
      .toEqual({ id: "sch_w0001", neu: true });
    expect((await r1("tom", "select public.team_schulungen_lesen($1) r", [id("ben")])).map((x) => x.id)).toEqual(["sch_w0001"]);
    expect((await r1("wera", "select public.team_schulung_archivieren('sch_w0001') r")).archiviert_am).toBeTruthy();
    for (const n of ["pv", "anna"]) {
      expect(await r1(n, "select public.team_schulung_zuweisen($1, $2, $3, $4, $5) r", ["sch_x" + n + "01", id("ben"), "X", null, null]), n).toBe("42501");
      expect(await r1(n, "select public.team_schulung_archivieren('sch_w0001') r"), n).toBe("42501");
    }
  });
});

const mutant = async (fn, alt, neu, wer, sql, p) => {
  let def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
  const paare = Array.isArray(alt) ? alt : [[alt, neu]];
  for (const [a, n] of paare) { expect(def).toContain(a); def = def.replace(a, n); }
  await db.exec("begin");
  try {
    await db.exec(def);
    await db.query("savepoint s");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id(wer), role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await db.query(sql, p)).rows[0].r; } catch (e) { r = e.code; await db.query("rollback to savepoint s"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};
const KORR = "public.team_checkin_korrigieren(text, uuid, text, text, timestamptz, text)";
const KSQL = "select public.team_checkin_korrigieren($1, $2, $3, $4, $5, $6) r";

describe("mutants (chacun tué)", () => {
  it("M1 sans la porte du bureau : Anna corrige sa propre heure", async () => {
    const r = await mutant(KORR, "if not public.team_postfach_buero(ich) then raise", "if false then raise",
      "anna", KSQL, ["korr_mu01", id("anna"), REF, "vor_ort", plus(1), "selbst"]);
    expect(r.neu).toBe(true);
  });
  it("M2 sans « p_profil = ich » : Ben lit le Protokoll d'Anna", async () => {
    const r = await mutant("public.team_checkin_protokoll(uuid, date)", "and (p_profil is null or p_profil = ich) then\n    wer := ich;",
      "then\n    wer := coalesce(p_profil, ich);", "ben", "select public.team_checkin_protokoll($1) r", [id("anna")]);
    expect(r.map((z) => z.ref)).toContain(REF);
  });
  it("F1-a « ignorer ergebnis » : une verworfen compte (feierabend de REF2 = korr_g001)", async () => {
    const r = await mutant("public.team_checkin_zeile(uuid, text)",
      "and x.ergebnis = 'uebernommen'\n   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'feierabend'",
      "\n   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'feierabend'",
      "tom", "select public.team_checkin_protokoll($1) r", [id("anna")]);
    expect(new Date(r.find((x) => x.ref === REF2).feierabendAm).toISOString()).toBe(plus(-900));
  });
  it("F1-b « offen compte » : la correction ouverte korr_0003 devient la valeur effective", async () => {
    const r = await mutant("public.team_checkin_zeile(uuid, text)",
      "join public.team_checkin_pruefungen x on x.korrektur_id = k.id and x.ergebnis = 'uebernommen'\n   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'vor_ort'",
      "where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'vor_ort'",
      "tom", "select public.team_checkin_protokoll($1) r", [id("anna")]);
    expect(r[0].minuten).toBe(15);
  });
  it("E1 « ignorer ergebnis » sur unterwegs : la verworfen korr_g003 devient la valeur", async () => {
    const r = await mutant("public.team_checkin_zeile(uuid, text)",
      "and x.ergebnis = 'uebernommen'\n   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'unterwegs'",
      "\n   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'unterwegs'",
      "tom", "select public.team_checkin_protokoll($1) r", [id("anna")]);
    expect(new Date(r.find((x) => x.ref === REF2).unterwegsAm).toISOString()).toBe(plus(-1475));
  });
  it("O1 sans la revérification de l'ordre à « übernommen » : la correction qui casse l'ordre passe", async () => {
    // korr_o002 est verworfen au banc : on rejoue la situation sur une correction neuve, dans la transaction du mutant
    const def = (await eins(db, "select pg_get_functiondef('public.team_checkin_pruefung_entscheiden(text, text, text)'::regprocedure) as d")).d;
    const alt = "if p_ergebnis = 'uebernommen' then\n    z := public.team_checkin_zeile";
    expect(def).toContain(alt);
    await db.exec("begin");
    try {
      await db.exec(def.replace(alt, "if false then\n    z := public.team_checkin_zeile"));
      await db.query("insert into public.team_checkin_korrekturen (id, profile_id, zuweisung_ref, feld, alt, neu, grund, akteur) values ('korr_o003', $1, $2, 'vor_ort', $3, $4, 'Grund', $5)",
        [id("ben"), REF_B3, plus(-590), plus(-600), id("tom")]);
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id("vera"), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await db.query("select public.team_checkin_pruefung_entscheiden('korr_o003', 'uebernommen', null) r")).rows[0].r;
      await db.exec("reset role");
      expect(r.neu).toBe(true);
      const z = (await db.query("select public.team_checkin_zeile($1, $2) z", [id("ben"), REF_B3])).rows[0].z;
      expect(new Date(z.vorOrtAm) < new Date(z.unterwegsAm)).toBe(true);                // l'ordre est cassé
    } finally { await db.exec("rollback"); }
  });
  it("X8 sans « Feierabend ohne vor Ort » : la correction passe", async () => {
    const r = await mutant(KORR, "if f is not null and v is null then raise", "if false then raise",
      "tom", KSQL, ["korr_mu_x8", id("ben"), REF_B2, "feierabend", plus(-30), "Grund"]);
    expect(r.neu).toBe(true);
  });
  it("X9 la fenêtre élargie à 48 h : feierabend à +30 h passe", async () => {
    const r = await mutant(KORR, "p_neu > t.start_am + interval '24 hours'", "p_neu > t.start_am + interval '48 hours'",
      "tom", KSQL, ["korr_mu_x9", id("anna"), REF3, "feierabend", plus(-4320 + 30 * 60), "Grund"]);
    expect(r.neu).toBe(true);
  });
  it("M3 la première correction fait foi au lieu de la dernière", async () => {
    const r = await mutant("public.team_checkin_zeile(uuid, text)", "k.feld = 'vor_ort' order by k.am desc, k.id desc", "k.feld = 'vor_ort' order by k.am, k.id",
      "tom", "select public.team_checkin_protokoll($1) r", [id("anna")]);
    expect(r[0].minuten).toBe(25);                       // korr_0001 au lieu de korr_0002 (les deux confirmées)
  });
  it("M4 sans l'ordre : unterwegs après vor_ort passe", async () => {
    const r = await mutant(KORR, "(u is not null and v is not null and u > v) or ", "",
      "tom", KSQL, ["korr_mu04", id("anna"), REF, "unterwegs", plus(30), "Grund"]);
    expect(r.neu).toBe(true);
  });
  it("M5 sans « Keine Änderung » : une correction vide se trace", async () => {
    const r = await mutant(KORR, "if w_alt is not distinct from p_neu then raise", "if false then raise",
      "tom", KSQL, ["korr_mu05", id("anna"), REF, "vor_ort", plus(20), "Grund"]);
    expect(r.neu).toBe(true);
  });
  it("M6 sans le chevauchement : une seconde absence le même jour s'écrit", async () => {
    const r = await mutant("public.team_abwesenheit_erfassen(text, uuid, text, date, date, text)", "if v_konflikt is not null then", "if false then",
      "eva", "select public.team_abwesenheit_erfassen($1, $2, $3, $4, $5, $6) r", ["abw_mu06", id("anna"), "abwesend", tag(1), null, null]);
    expect(r.neu).toBe(true);
  });
  it("M7 « genehmigt » au lieu d'« eingereicht » : le lecteur des absences accordées la compte", async () => {
    const fn = "public.team_abwesenheit_erfassen(text, uuid, text, date, date, text)";
    const def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
    const alt = "'status', 'eingereicht',\n";
    expect(def).toContain(alt);
    await db.exec("begin");
    try {
      await db.exec(def.replace(alt, "'status', 'genehmigt',\n"));
      await als(db, "tom", () => db.query("select public.team_abwesenheit_erfassen('abw_mu07', $1, 'krank', $2::date, null, null)", [id("anna"), tag(20)]));
      const l = await antraege();
      const n = (await eins(db, "select count(*)::int n from public.bestaetigung_abwesenheiten($1::jsonb, null) a where a.antrag_id = 'abw_mu07'", [JSON.stringify(l)])).n;
      expect(n).toBe(1);
    } finally { await db.exec("rollback"); }
  });
  it("M8 sans la version optimiste : une écriture sur une version périmée écrase au lieu de refuser (PT409)", async () => {
    const fn = "public.team_abwesenheit_erfassen(text, uuid, text, date, date, text)";
    const SQL = "select public.team_abwesenheit_erfassen('abw_mu08', $1, 'krank', $2::date, null, null) r";
    const peri = ["v_da := found;", "v_da := found; v_ver := v_ver - 1;"];      // une version lue périmée
    expect(await mutant(fn, [peri], null, "tom", SQL, [id("anna"), tag(25)])).toBe("PT409");
    const r = await mutant(fn, [peri, ["where key = 'state:antraege' and version is not distinct from v_ver;", "where key = 'state:antraege';"]], null,
      "tom", SQL, [id("anna"), tag(25)]);
    expect(r.neu).toBe(true);
  });
  it("M9 sans « dokument » obligatoire : une demande sans pièce nommée passe", async () => {
    const def = (await eins(db, "select pg_get_functiondef('public.team_anforderung_details_rein(text, jsonb)'::regprocedure) as d")).d;
    const alt = "raise exception 'Dokument fehlt' using errcode = '22023';";
    expect(def).toContain(alt);
    await db.exec("begin");
    try {
      await db.exec(def.replace(alt, "null;").replace("aus := aus || jsonb_build_object('dokument', btrim(d ->> 'dokument'));", "null;"));
      const r = await als(db, "tom", () => db.query("select public.team_anforderung_stellen('dok_mu09', 'dokument_anfordern', $1, $2, '{}'::jsonb) r",
        [new Date(Date.now() + 86400e3).toISOString(), [id("anna")]])).then((x) => x.rows[0].r, (e) => e.code);
      expect(r.id).toBe("dok_mu09");
    } finally { await db.exec("rollback"); }
  });
  it("M10 sans le filtre d'archive pour le MA : Anna voit une Schulung archivée", async () => {
    const r = await mutant("public.team_schulungen_lesen(uuid)", "and (dispo or s.archiviert_am is null)", "",
      "anna", "select public.team_schulungen_lesen(null) r");
    expect(r.length).toBe(1);
  });
  it("M12 sans le droit d'heures du bureau : Mats (material) corrige", async () => {
    const r = await mutant("public.team_postfach_buero(uuid)",
      "and (public.hat_recht_fuer(p_profil, 'durchfuehrung.write') or public.hat_recht_fuer(p_profil, 'zeitbefund.write'))", "",
      "mats", KSQL, ["korr_mu12", id("anna"), REF, "vor_ort", plus(2), "Grund"]);
    expect(r.neu).toBe(true);
  });
  it("M13 sans les quatre yeux : Gina tranche sa propre correction", async () => {
    const r = await mutant("public.team_checkin_pruefung_entscheiden(text, text, text)", "if k.akteur is not distinct from ich then raise", "if false then raise",
      "gina", "select public.team_checkin_pruefung_entscheiden('korr_g002', 'uebernommen', null) r");
    expect(r.neu).toBe(true);
  });
  it("M14 sans la porte Prüfer : Tom (teamleiter) lit la file", async () => {
    const r = await mutant("public.team_checkin_pruefung_offen(boolean)", "if not public.team_checkin_pruefer(ich) then raise", "if false then raise",
      "tom", "select public.team_checkin_pruefung_offen(false) r");
    expect(Array.isArray(r)).toBe(true);
  });
  it("M15 sans « p_profil = ich » pour le MA : Ben lit les Schulungen d'Anna", async () => {
    const r = await mutant("public.team_schulungen_lesen(uuid)", "and (p_profil is null or p_profil = ich) then\n    wer := ich;",
      "then\n    wer := coalesce(p_profil, ich);", "ben", "select public.team_schulungen_lesen($1) r", [id("anna")]);
    expect(Array.isArray(r)).toBe(true);
  });
  it("M16 sans la porte schulungen.select : Mats lit toutes les affectations", async () => {
    const r = await mutant("public.team_schulungen_verwaltung_lesen(date, boolean)", "and public.hat_recht_fuer(ich, 'schulungen.select')", "",
      "mats", "select public.team_schulungen_verwaltung_lesen(null, true) r");
    expect(r.length).toBeGreaterThan(0);
  });
  it("S1 sans le OU schulungen.write : Wera (Verwaltung hors Dispo) est refusée", async () => {
    const r = await mutant("public.team_schulung_buero(uuid)", "or (p_profil is not null and", "or (false and",
      "wera", "select public.team_schulung_zuweisen('sch_mu_s1', $1, 'Thema', null, null) r", [id("ben")]);
    expect(r).toBe("42501");
  });
  it("S2 sans « pas un Testkonto » sur la voie schulungen.write : le Testkonto Verwaltung affecte", async () => {
    const r = await mutant("public.team_schulung_buero(uuid)", "and not public.ist_testkonto(p.email)", "",
      "pv", "select public.team_schulung_zuweisen('sch_mu_s2', $1, 'Thema', null, null) r", [id("ben")]);
    expect(r.neu).toBe(true);
  });
  it("M11 un « grant select … to authenticated » dans la migration : le droit de table revient", async () => {
    const sql = fs.readFileSync(path.join(MIG, AKTIONEN), "utf8");
    const alt = "revoke all on public.team_checkin_korrekturen from public, anon, authenticated;";
    expect(sql).toContain(alt);
    await db.exec("begin");
    try {
      await db.exec(sql.replace(alt, alt + "\ngrant select, delete on public.team_checkin_korrekturen to authenticated;"));
      expect((await eins(db, "select has_table_privilege('authenticated', 'public.team_checkin_korrekturen', 'delete') a")).a).toBe(true);
    } finally { await db.exec("rollback"); }
  });
});
