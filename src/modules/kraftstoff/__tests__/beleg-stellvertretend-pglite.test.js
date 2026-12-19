// ============================================================
//  M3 · 27.11.2026 — Banc PGlite de 20261127140000_kraftstoff_beleg_stellvertretend.sql
//  Le Kraftstoff-Manager dépose le Tankbeleg AU NOM du Mitarbeiter, avec protocole en ajout seul.
//  Clé read_from["kraftstoff:beleg_stellvertretend"] = "an" ; AUS = l'app d'aujourd'hui.
//  Données de banc fictives (aucune personne réelle).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261127140000_kraftstoff_beleg_stellvertretend.sql";
const MIG_BETRAG = "20261127150000_kraftstoff_beleg_stellvertretend_betrag.sql";   // 27.11 : Betrag laut Beleg obligatoire (fausse dette)
const SCHALTER = "kraftstoff:beleg_stellvertretend";
const KM = "00000000-0000-4000-8000-00000000c501";   // Kraftstoff-Manager (drole kraftstoff), lui-même Mitarbeiter « ma-km »
const MA = "00000000-0000-4000-8000-00000000c502";   // Mitarbeiter « ma-a »
const VW = "00000000-0000-4000-8000-00000000c503";   // autre compte de bureau (verwaltung)
const GF = "00000000-0000-4000-8000-00000000c504";   // Geschäftsführung
const FK = "state:fuelreq";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;

async function als(sub, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
}
async function versuch(sub, fn) {
  try { return { ok: await als(sub, fn) }; } catch (e) { return { fehler: e.code, text: e.message }; }
}
async function schalter(wert) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [SCHALTER, wert]);
}

const BYTES = Buffer.from("%PDF-1.4 banc stellvertretend " + "x".repeat(64));
const DATEN = "data:application/pdf;base64," + BYTES.toString("base64");
const SHA = createHash("sha256").update(BYTES).digest("hex");
const BYTES2 = Buffer.from("%PDF-1.4 zweiter beleg " + "y".repeat(80));
const DATEN2 = "data:application/pdf;base64," + BYTES2.toString("base64");
const SHA2 = createHash("sha256").update(BYTES2).digest("hex");

const W = (belege = []) => ({
  anfragen: [
    { id: "an-a", maId: "ma-a", status: "ausgezahlt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" },
    { id: "an-km", maId: "ma-km", status: "ausgezahlt", betragFreigegeben: 30, createdAt: "2026-11-20T07:00:00.000Z" },
  ],
  transaktionen: [
    { id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" },
    { id: "tx-km", anfrageId: "an-km", maId: "ma-km", betrag: 30, createdAt: "2026-11-20T08:00:00.000Z" },
  ],
  belege, bewegungen: [], konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [],
});
async function stand(w) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
  finally { await db.exec("set session_replication_role = origin"); }
}
async function datei(id, data, sha) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["file:" + id, JSON.stringify({ name: id + ".pdf", type: "application/pdf", data, sha256: sha })]); }
  finally { await db.exec("set session_replication_role = origin"); }
}
const rpc = (sub, a) => versuch(sub, async () => (await q(
  "select public.kraftstoff_beleg_stellvertretend_protokollieren($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) as r",
  [a.aktion || "hochladen", a.tx || "tx-a", a.datei === undefined ? "d-1" : a.datei, a.name || "whatsapp-beleg.pdf",
    a.groesse === undefined ? BYTES.length : a.groesse, a.sha === undefined ? SHA : a.sha, a.eingang === undefined ? "whatsapp" : a.eingang,
    a.grund === undefined ? "Foto per WhatsApp vom Mitarbeiter erhalten" : a.grund, a.eingangAm || null,
    a.belegDatum || "2026-11-20", a.betrag === undefined ? 40 : a.betrag, a.liter || null, a.abwGrund || null]))[0].r);
/** l'écriture CAS du client sur state:fuelreq */
const cas = (sub, w) => versuch(sub, async () => (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [FK, JSON.stringify(w)])).length);
const beleg = (extra = {}) => ({ id: "b-a", transaktionId: "tx-a", dateiId: "d-1", dateien: ["d-1"], belegBetrag: 40, betragGesendet: 40, status: "eingereicht", createdAt: "2026-11-21T09:00:00.000Z", ...extra });
const protokoll = async () => q("select aktion, akteur::text, mitarbeiter_id, transaktion_id, eingang, begruendung, sha256, datei_groesse, datei_name, abweichung, abweichung_grund, vorher, ersetzt_datei_ids, am from public.kraftstoff_beleg_stellvertretend order by am, id");

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);   // pire cas : les droits de table par défaut de Supabase sont rendus — RLS et déclencheur doivent tenir seuls
  for (const [id, mail, role, drole, ma] of [[KM, "km@stv.test", "disposition", "kraftstoff", "ma-km"], [MA, "ma@stv.test", "mitarbeiter", null, "ma-a"],
    [VW, "vw@stv.test", "disposition", "verwaltung", null], [GF, "gf@stv.test", "disposition", "chefin", null]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)", [id, mail, role, drole, ma]);
  }
  await datei("d-1", DATEN, SHA);
  await datei("d-2", DATEN2, SHA2);
}, 240_000);
afterAll(async () => { if (db) await db.close(); });

describe("Kraftstoff · Beleg stellvertretend — la migration est dans la chaîne", () => {
  it("la migration est jouée par migrationsListe() (aucune liste « ohne » à compléter)", () => {
    expect(migrationsListe()).toContain(MIG);
    expect(migrationsListe()).toContain(MIG_BETRAG);
    expect(migrationsListe().indexOf(MIG_BETRAG)).toBeGreaterThan(migrationsListe().indexOf(MIG));
  });
});

describe("AUS (défaut) — l'app d'aujourd'hui", () => {
  it("la porte refuse 55000, aucune ligne de protocole", async () => {
    await schalter(null); await stand(W());
    const r = await rpc(KM, {});
    expect(r.fehler).toBe("55000");
    expect(await protokoll()).toHaveLength(0);
  });
  it("les gardes sont inertes : un Beleg marqué sans protocole passe, un fichier se réécrit", async () => {
    await schalter("aus"); await stand(W());
    const r = await cas(KM, W([beleg({ stellvertretend: { protokollId: "00000000-0000-4000-8000-000000000000" } })]));
    expect(r.ok).toBe(1);
    await stand(W());
  });
});

describe("AN — le Kraftstoff-Manager dépose et range pour un AUTRE Mitarbeiter", () => {
  let pid;
  it("hochladen : protocole écrit (auteur, heure serveur, MA, transaction, canal, motif, sha256, taille, nom, état d'avant)", async () => {
    await schalter("an"); await stand(W());
    const r = await rpc(KM, {});
    expect(r.fehler).toBeUndefined();
    pid = r.ok.id;
    expect(r.ok.mitarbeiterId).toBe("ma-a");
    expect(r.ok.abweichung).toBe(false);
    const p = await protokoll();
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ aktion: "hochladen", akteur: KM, mitarbeiter_id: "ma-a", transaktion_id: "tx-a", eingang: "whatsapp",
      sha256: SHA, datei_name: "whatsapp-beleg.pdf", abweichung: false, vorher: null });
    expect(Number(p[0].datei_groesse)).toBe(BYTES.length);
  });
  it("le Beleg marqué qui cite cette ligne s'écrit dans state:fuelreq", async () => {
    const r = await cas(KM, W([beleg({ stellvertretend: { protokollId: pid, eingang: "whatsapp", rolle: "kraftstoff" } })]));
    expect(r).toEqual({ ok: 1 });
  });
  it("un Beleg marqué SANS ligne de protocole est refusé (23514)", async () => {
    const w = W([beleg({ stellvertretend: { protokollId: pid } }),
      { ...beleg({ id: "b-km", transaktionId: "tx-km", stellvertretend: { protokollId: "00000000-0000-4000-8000-0000000000ff" } }) }]);
    const r = await cas(KM, w);
    expect(r.fehler).toBe("23514");
  });
  it("la marque ne s'efface pas (23514)", async () => {
    const r = await cas(KM, W([beleg()]));
    expect(r.fehler).toBe("23514");
  });
  it("une transaction qui a déjà un Beleg ne se recouvre pas (23505)", async () => {
    const r = await rpc(KM, { datei: "d-2", sha: SHA2, groesse: BYTES2.length });
    expect(r.fehler).toBe("23505");
  });
  it("ersetzen garde l'ancien fichier : le protocole nomme les fichiers remplacés, la garde les tient", async () => {
    const r = await rpc(KM, { aktion: "ersetzen", datei: "d-2", sha: SHA2, groesse: BYTES2.length, grund: "Bessere Kopie per E-Mail nachgereicht", eingang: "email" });
    expect(r.fehler).toBeUndefined();
    const p = await protokoll();
    expect(p.at(-1)).toMatchObject({ aktion: "ersetzen", ersetzt_datei_ids: ["d-1"] });
    expect(p.at(-1).vorher).toMatchObject({ belegId: "b-a", dateien: ["d-1"], status: "eingereicht" });
    const neu = beleg({ dateiId: "d-2", dateien: ["d-2"], stellvertretend: { protokollId: r.ok.id },
      ersetzteDateien: [{ dateiId: "d-1", am: "2026-11-27T10:00:00.000Z", grund: "Bessere Kopie per E-Mail nachgereicht" }] });
    expect(await cas(KM, W([neu]))).toEqual({ ok: 1 });
    // perdre l'ancien fichier de la liste : refus
    expect((await cas(KM, W([{ ...neu, ersetzteDateien: [] }]))).fehler).toBe("23514");
    // l'ancien binaire ne se réécrit pas et ne s'efface pas
    const ueber = await versuch(KM, () => q("update public.app_state set value = 'null' where key = 'file:d-1'"));
    expect(ueber.fehler).toBe("23514");
    await versuch(KM, () => q("delete from public.app_state where key = 'file:d-1'"));   // RLS ou garde : la ligne reste
    await expect(q("delete from public.app_state where key = 'file:d-1'")).rejects.toThrow(/nie gelöscht/);   // même hors RLS (propriétaire)
    await expect(q("update public.app_state set value = 'null' where key = 'file:d-1'")).rejects.toThrow(/nie überschrieben/);
    expect((await q("select value from public.app_state where key = 'file:d-1'"))[0].value).toContain(SHA);
  });
  it("la direction (sonder.vollzugriff) peut aussi déposer", async () => {
    await stand(W());
    const r = await rpc(GF, { tx: "tx-km", betrag: 30 });
    expect(r.fehler).toBeUndefined();
    expect(r.ok.mitarbeiterId).toBe("ma-km");
  });
});

describe("AN — les refus", () => {
  it("le Kraftstoff-Manager est refusé sur SA propre transaction (42501, auto-validation)", async () => {
    await stand(W());
    const r = await rpc(KM, { tx: "tx-km", betrag: 30 });
    expect(r.fehler).toBe("42501");
    expect(r.text).toMatch(/Eigene Tankbelege/);
  });
  it("un Mitarbeiter est refusé (42501)", async () => {
    expect((await rpc(MA, {})).fehler).toBe("42501");
  });
  it("un autre compte de bureau (verwaltung) est refusé (42501)", async () => {
    expect((await rpc(VW, {})).fehler).toBe("42501");
  });
  it("Eingang manquant, Begründung < 10 caractères : refus (22023)", async () => {
    expect((await rpc(KM, { eingang: null })).fehler).toBe("22023");
    expect((await rpc(KM, { eingang: "telefon" })).fehler).toBe("22023");
    expect((await rpc(KM, { grund: "zu kurz" })).fehler).toBe("22023");
  });
  it("taille ou empreinte qui ne correspondent pas au fichier stocké : refus (22023)", async () => {
    expect((await rpc(KM, { groesse: BYTES.length + 1 })).fehler).toBe("22023");
    expect((await rpc(KM, { sha: SHA2 })).fehler).toBe("22023");
    expect((await rpc(KM, { datei: "fehlt" })).fehler).toBe("P0002");
  });
  it("Abweichung (date hors ±3 jours, montant) SANS motif : refus ; AVEC motif : passe et marqué", async () => {
    const r1 = await rpc(KM, { belegDatum: "2026-11-10" });
    expect(r1.fehler).toBe("22023");
    expect(r1.text).toMatch(/Abweichung bestätigt/);
    expect((await rpc(KM, { betrag: 75 })).fehler).toBe("22023");
    const vor = (await protokoll()).length;
    const r2 = await rpc(KM, { belegDatum: "2026-11-10", abwGrund: "Beleg vom Vortag der Fahrt, Fahrt verschoben" });
    expect(r2.fehler).toBeUndefined();
    expect(r2.ok.abweichung).toBe(true);
    const p = await protokoll();
    expect(p).toHaveLength(vor + 1);
    expect(p.at(-1)).toMatchObject({ abweichung: true, abweichung_grund: "Beleg vom Vortag der Fahrt, Fahrt verschoben" });
  });
});

describe("Le protocole est EN AJOUT SEUL — pour tout le monde", () => {
  it("authenticated : aucune ligne ne se modifie ni ne s'efface (RLS sans policy d'écriture)", async () => {
    const vor = await protokoll();
    for (const sub of [KM, GF, MA]) {
      await versuch(sub, () => q("update public.kraftstoff_beleg_stellvertretend set begruendung = 'umgeschrieben durch Test'"));
      await versuch(sub, () => q("delete from public.kraftstoff_beleg_stellvertretend"));
      const ins = await versuch(sub, () => q("insert into public.kraftstoff_beleg_stellvertretend (aktion, akteur, mitarbeiter_id, transaktion_id, eingang, begruendung) values ('entfernen', $1, 'ma-a', 'tx-a', 'papier', 'direkt eingetragen ohne Porte')", [sub]));
      expect(ins.fehler).toBe("42501");
    }
    expect(await protokoll()).toEqual(vor);
  });
  it("même le propriétaire de la table : UPDATE, DELETE, TRUNCATE refusés (déclencheur)", async () => {
    await expect(q("update public.kraftstoff_beleg_stellvertretend set begruendung = 'umgeschrieben als Eigentümer'")).rejects.toThrow(/nie geändert/);
    await expect(q("delete from public.kraftstoff_beleg_stellvertretend")).rejects.toThrow(/nie geändert/);
    await expect(db.exec("truncate public.kraftstoff_beleg_stellvertretend")).rejects.toThrow(/nie geändert/);
  });
  it("la porte n'est pas ouverte à anon ; les fonctions internes sont fermées", async () => {
    const acl = await q(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth, p.prosecdef, p.proconfig
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'kraftstoff_beleg_st%'`);
    const by = Object.fromEntries(acl.map((r) => [r.proname, r]));
    expect(by.kraftstoff_beleg_stellvertretend_protokollieren).toMatchObject({ anon: false, auth: true, prosecdef: true });
    expect(by.kraftstoff_beleg_stellvertretend_protokollieren.proconfig.join()).toMatch(/search_path=public, pg_temp/);
    expect(by.kraftstoff_beleg_stellvertretend_pruefen).toMatchObject({ anon: false, auth: false });
    expect(by.kraftstoff_beleg_stv_datei_halten).toMatchObject({ anon: false, auth: false });
    const rls = await q("select relrowsecurity, relforcerowsecurity from pg_class where oid = 'public.kraftstoff_beleg_stellvertretend'::regclass");
    expect(rls[0]).toEqual({ relrowsecurity: true, relforcerowsecurity: true });
  });
  it("lecture : le Mitarbeiter voit SES lignes, pas celles des autres ; verwaltung ne voit rien", async () => {
    const ma = await als(MA, () => q("select distinct mitarbeiter_id from public.kraftstoff_beleg_stellvertretend"));
    expect(ma.map((r) => r.mitarbeiter_id)).toEqual(["ma-a"]);
    expect(await als(VW, () => q("select 1 from public.kraftstoff_beleg_stellvertretend"))).toHaveLength(0);
    const gf = await als(GF, () => q("select distinct mitarbeiter_id from public.kraftstoff_beleg_stellvertretend order by 1"));
    expect(gf.map((r) => r.mitarbeiter_id)).toEqual(["ma-a", "ma-km"]);
  });
});

describe("20261127150000 — Betrag laut Beleg OBLIGATOIRE (sinon toute l'avance devenait une fausse dette)", () => {
  const def = async () => (await q("select pg_get_functiondef('public.kraftstoff_beleg_stellvertretend_protokollieren(text, text, text, text, bigint, text, text, text, date, date, numeric, numeric, text)'::regprocedure) d"))[0].d;
  it("hochladen : montant NULL, 0, négatif ou NaN → refus 22023, aucune ligne de protocole", async () => {
    await schalter("an"); await stand(W());
    const vor = (await protokoll()).length;
    for (const betrag of [null, 0, -1, "NaN"]) {
      const r = await rpc(KM, { betrag });
      expect(r.fehler, String(betrag)).toBe("22023");
      expect(r.text).toBe("Betrag laut Beleg ist Pflicht");
    }
    expect(await protokoll()).toHaveLength(vor);
  });
  it("ersetzen : montant NULL ou 0 → refus 22023 ; avec un montant > 0 → passe", async () => {
    await stand(W([beleg()]));
    const vor = (await protokoll()).length;
    for (const betrag of [null, 0]) {
      const r = await rpc(KM, { aktion: "ersetzen", datei: "d-2", sha: SHA2, groesse: BYTES2.length, betrag });
      expect(r.fehler, String(betrag)).toBe("22023");
      expect(r.text).toBe("Betrag laut Beleg ist Pflicht");
    }
    expect(await protokoll()).toHaveLength(vor);
    const ok = await rpc(KM, { aktion: "ersetzen", datei: "d-2", sha: SHA2, groesse: BYTES2.length, betrag: 39.9 });
    expect(ok.fehler).toBeUndefined();
    expect(await protokoll()).toHaveLength(vor + 1);
  });
  it("entfernen ne porte pas de montant : inchangé", async () => {
    const pid = (await q("select id::text from public.kraftstoff_beleg_stellvertretend where transaktion_id = 'tx-a' order by am desc, id limit 1"))[0].id;
    await stand(W([beleg({ stellvertretend: { protokollId: pid } })]));
    const r = await rpc(KM, { aktion: "entfernen", datei: null, sha: null, groesse: null, betrag: null, grund: "Falsche Datei, vom Mitarbeiter gemeldet" });
    expect(r.fehler).toBeUndefined();
  });
  it("mêmes signature, droits et options que 20261127140000 (seul ajout : le contrôle du montant)", async () => {
    const acl = (await q(`select has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth, p.prosecdef, p.proconfig
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'kraftstoff_beleg_stellvertretend_protokollieren'`));
    expect(acl).toHaveLength(1);
    expect(acl[0]).toMatchObject({ anon: false, auth: true, prosecdef: true });
    expect(acl[0].proconfig.join()).toMatch(/search_path=public, pg_temp/);
    expect(await def()).toContain("Betrag laut Beleg ist Pflicht");
  });
  it("inverse exact : rend le corps de 20261127140000 à l'identique ; la migration se rejoue ensuite", async () => {
    const mit = await def();
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/" + MIG_BETRAG.replace(".sql", "_inverse.sql"), "utf8")));
    const ohne = await def();
    expect(ohne).not.toContain("Betrag laut Beleg ist Pflicht");
    await spielen(db, MIG);   // le corps d'origine
    expect(await def()).toBe(ohne);
    await spielen(db, MIG_BETRAG);
    await spielen(db, MIG_BETRAG);   // rejouable
    expect(await def()).not.toBe(ohne);
    // 29.11.2026 (M9, M3 t39p B3) : 901700 redéfinit la fonction au jour de Berlin (trois endroits de date) ;
    //  la dernière définition de la chaîne est la sienne — banc propre : beleg-stellvertretend-berliner-tag-pglite.test.js
    await spielen(db, "20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag.sql");
    expect(await def()).toBe(mit);
    await stand(W());
    expect((await rpc(KM, { betrag: null })).fehler).toBe("22023");
  });
});

describe("Inverse exact", () => {
  it("l'inverse retire tout ce que la migration pose, et la migration se rejoue ensuite", async () => {
    const inv = fs.readFileSync("supabase/rollback/" + MIG.replace(".sql", "_inverse.sql"), "utf8");
    await db.exec(inv);
    const reste = await q(`select proname from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'kraftstoff_beleg_st%')
      union all select tgname from pg_trigger where tgname like '%beleg_stellvertretend%'
      union all select relname from pg_class where relname = 'kraftstoff_beleg_stellvertretend'`);
    expect(reste).toEqual([]);
    await spielen(db, MIG);
    await spielen(db, MIG);   // rejouable
    expect((await q("select count(*)::int n from public.kraftstoff_beleg_stellvertretend"))[0].n).toBe(0);
  });
});
