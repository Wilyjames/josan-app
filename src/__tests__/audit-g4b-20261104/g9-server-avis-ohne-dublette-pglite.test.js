// ============================================================
//  G9 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : « App ET serveur,
//  avec blocage des doublons ».  Migration : 20261109110300.
//
//  ① le même fait (type + objet) passé deux fois au serveur ne sonne qu'une fois ;
//  ② un avis lu ou retiré peut revenir (relance du lendemain) ;
//  ③ un autre objet, un autre type, un autre destinataire : un avis chacun ;
//    sans objet (ref_id nul) la garde se tait ;
//  ④ la relance serveur rejouée (erinnerungen_verarbeiten, deux scans) : une cloche ;
//  ⑤ les cloches de Schicht restent à l'app : le déclencheur trg_70 n'en pose aucune.
//  Mutant : sans la migration (G9_OHNE=1) → ① ④ ROUGES. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261109110300_g9_server_avis_ohne_dublette.sql";
const OHNE = process.env.G9_OHNE === "1";
const REF = "00000000-0000-4000-8000-00000000a901";
const REF2 = "00000000-0000-4000-8000-00000000a902";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const sonne = (emp, typ, ref, tab = "zuweisungen") =>
  q("select public.benachrichtige_profil($1, $2, 'wichtig', 'AUDIT Titel', null, $3, $4) id", [emp, typ, tab, ref]);
const zahl = async (emp, typ) => Number((await q("select count(*) n from public.notifications where empfaenger_id = $1 and typ = $2", [emp, typ]))[0].n);

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G9 · le serveur ne sonne pas deux fois le même fait", () => {
  it("① deux appels, un avis — le même id est rendu", async () => {
    const a = (await sonne(U.chefin, "g9_test", REF))[0].id;
    const b = (await sonne(U.chefin, "g9_test", REF))[0].id;
    expect(b).toBe(a);
    expect(await zahl(U.chefin, "g9_test")).toBe(1);
  });
  it("② lu ou retiré : il peut revenir", async () => {
    await q("update public.notifications set gelesen_am = now() where empfaenger_id = $1 and typ = 'g9_test'", [U.chefin]);
    await sonne(U.chefin, "g9_test", REF);
    expect(await zahl(U.chefin, "g9_test")).toBe(2);
    await q("update public.notifications set zurueckgezogen_am = now() where empfaenger_id = $1 and typ = 'g9_test' and gelesen_am is null", [U.chefin]);
    await sonne(U.chefin, "g9_test", REF);
    expect(await zahl(U.chefin, "g9_test")).toBe(3);
  });
  it("③ autre objet, autre type, autre destinataire, sans objet : un avis chacun", async () => {
    await sonne(U.chefin, "g9_b", REF);
    await sonne(U.chefin, "g9_b", REF2);
    await sonne(U.chefin, "g9_c", REF);
    await sonne(U.master, "g9_b", REF);
    expect(await zahl(U.chefin, "g9_b")).toBe(2);
    expect(await zahl(U.chefin, "g9_c")).toBe(1);
    expect(await zahl(U.master, "g9_b")).toBe(1);
    await sonne(U.chefin, "g9_ohne", null, null);
    await sonne(U.chefin, "g9_ohne", null, null);
    expect(await zahl(U.chefin, "g9_ohne")).toBe(2);
  });
  it("④ la relance serveur rejouée : une seule cloche par fait", async () => {
    const id = "00000000-0000-4000-8000-00000000a9e1";
    await q(`insert into public.erinnerungen (id, typ, ref_tabelle, ref_id, empfaenger_id, stufe, naechste_am, aktiv, eskalation_rolle)
             values ($1, 'bestaetigung', 'zuweisungen', $2, $3, 1, now() - interval '1 minute', true, 'einsatzleiter')`, [id, REF2, U.chefin]);
    await q("select public.erinnerungen_verarbeiten()");
    await q("update public.erinnerungen set stufe = 1, aktiv = true, naechste_am = now() - interval '1 minute' where id = $1", [id]);
    await q("select public.erinnerungen_verarbeiten()");
    expect(await zahl(U.chefin, "erinnerung_bestaetigung")).toBe(1);
  });
  it("⑤ les cloches de Schicht restent à l'app (E2/E6) : le corps de trg_70 n'en pose aucune", async () => {
    const src = (await q("select prosrc from pg_proc where proname = 'zuweisung_benachrichtigen'"))[0]?.prosrc || "";
    expect(src).not.toMatch(/benachrichtige_(mitarbeiter|profil|rolle)\s*\(/);
  });
});
