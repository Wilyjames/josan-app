// ============================================================
//  LOT L · F-L2-2 (11.11.2026) — app_state_eigen_lesen('state:antraege') rend
//  à un Mitarbeiter les demandes « à son nom » ENTIÈRES (règle eigen.namen de
//  la spec) : un HOMONYME reçoit le « detail » des demandes de l'autre, AU
//  comprise — interrupteur datei_name_eindeutig AUS comme EIN (…1940 ferme le
//  fichier, pas la ligne). 20261111419500 : à EIN, pour state:antraege, une
//  demande est « la mienne » par l'identifiant (maId) seulement, plus par le
//  nom — derrière read_from.antraege_eigen_strikt (AUS par défaut).
//  `LOTL_OHNE=1` : sans la migration, ② est rouge. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { welt, als, KONTEN, MA, OHNE } from "./_welt.js";

// maId des Anträge = id de la fiche app:stammdaten (app_state_ma_akte), comme en production.

const MIGRATION = "20261111419500_lot_l_antraege_eigen_nur_mit_id.sql";
const KEY = "state:antraege";
let db;
const setzen = (key, wert) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);
const schalter = (an, feld = "antraege_eigen_strikt") => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', jsonb_build_object('${feld}', 'ein')) on conflict (key) do update set value = public.app_config.value || excluded.value`
  : `update public.app_config set value = value - '${feld}' where key = 'read_from'`);
const benHeisst = async (name) => {
  await db.query("update public.mitarbeiter set name = $1 where id = $2", [name, MA.ben]);
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: KONTEN.anna.name }, { id: "ben-b", name }] });
};
/** Ce que la porte du Mitarbeiter rend : la porte simple et la porte groupée (elles doivent dire pareil). */
async function liest(wer) {
  return als(db, wer, async () => {
    const [{ r: eins }] = (await db.query("select public.app_state_eigen_lesen($1) r", [KEY])).rows;
    const [{ r: viele }] = (await db.query("select public.app_state_eigen_viele_lesen(array[$1]::text[]) r", [KEY])).rows;
    const lesen = (e) => (e && e.value != null ? (typeof e.value === "string" ? JSON.parse(e.value) : e.value) : null);
    return { eins: lesen(eins), viele: lesen(viele && viele[KEY]) };
  });
}
const nachId = (liste) => Object.fromEntries((liste || []).map((a) => [a.id, a]));

beforeAll(async () => {
  db = await welt([MIGRATION]);
  const anna = KONTEN.anna.name;
  await setzen(KEY, [
    { id: "a-id", name: anna, maId: "anna-a", typ: "krank", art: "Krank", von: "2026-11-16", bis: "2026-11-18", status: "offen", detail: "AU erfunden", grund: "erfunden" },
    { id: "a-urlaub", name: anna, maId: "anna-a", typ: "urlaub", art: "Urlaub", von: "2026-11-20", bis: "2026-11-21", status: "offen", detail: "Urlaub erfunden" },
    { id: "a-ohne-id", name: anna, typ: "urlaub", art: "Urlaub", von: "2026-12-01", bis: "2026-12-02", status: "offen", detail: "alt, ohne maId" },
    { id: "b-id", name: KONTEN.ben.name, maId: "ben-b", typ: "urlaub", art: "Urlaub", von: "2026-11-23", bis: "2026-11-24", status: "offen", detail: "Ben erfunden" },
  ]);
  await benHeisst(anna);   // Ben porte désormais le même nom qu'Anna
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L · F-L2-2 — state:antraege : la mienne par l'identifiant, plus par le nom (interrupteur)", () => {
  it("① AUS (défaut) : comme avant — l'homonyme reçoit ENTIÈRE la demande d'Anna sans maId (le nom suffit)", async () => {
    const { eins, viele } = await liest("ben");
    expect(viele).toEqual(eins);
    const m = nachId(eins);
    expect(m["a-ohne-id"].detail).toBe("alt, ohne maId");
    expect(m["a-id"]?.detail).toBeUndefined();   // celles qui portent le maId d'Anna : déjà fermées
    expect(m["b-id"].detail).toBe("Ben erfunden");
  });

  it("② EIN : l'homonyme ne reçoit plus le detail des demandes d'Anna (porte simple ET groupée)", async () => {
    await schalter(true);
    const { eins, viele } = await liest("ben");
    expect(viele).toEqual(eins);
    const m = nachId(eins);
    for (const id of ["a-id", "a-urlaub", "a-ohne-id"]) {
      expect(m[id]?.detail, id).toBeUndefined();
      expect(m[id]?.grund, id).toBeUndefined();
    }
    expect(m["b-id"].detail).toBe("Ben erfunden");   // la sienne, par l'identifiant
  });

  it("③ EIN : Anna garde ses demandes qui portent son maId, entières", async () => {
    const m = nachId((await liest("anna")).eins);
    expect(m["a-id"].detail).toBe("AU erfunden");
    expect(m["a-urlaub"].detail).toBe("Urlaub erfunden");
    expect(m["b-id"]?.detail).toBeUndefined();
  });

  it("④ EIN : la demande sans maId n'est plus « la mienne » par le nom — réduite à l'absence (limite écrite au runbook)", async () => {
    const m = nachId((await liest("anna")).eins);
    expect(m["a-ohne-id"]?.detail).toBeUndefined();
    expect(m["a-ohne-id"]?.grund).toBeUndefined();
  });

  it("⑤ datei_name_eindeutig EIN seul ne ferme pas la ligne (c'est F-L2-2) ; antraege_eigen_strikt la ferme", async () => {
    await schalter(false);
    await schalter(true, "datei_name_eindeutig");
    expect(nachId((await liest("ben")).eins)["a-ohne-id"].detail).toBe("alt, ohne maId");
    await schalter(true);
    expect(nachId((await liest("ben")).eins)["a-ohne-id"]?.detail).toBeUndefined();
    await schalter(false, "datei_name_eindeutig");
  });

  it("⑥ bascule arrière : AUS rend la lecture d'avant, mot pour mot", async () => {
    await schalter(false);
    const { eins, viele } = await liest("ben");
    expect(viele).toEqual(eins);
    expect(nachId(eins)["a-ohne-id"].detail).toBe("alt, ohne maId");
    expect(nachId((await liest("anna")).eins)["a-ohne-id"].detail).toBe("alt, ohne maId");
  });

  it.skipIf(OHNE)("⑦ rejouée : même corps, même lecture (la garde reconnaît son propre corps)", async () => {
    const corps = async () => (await db.query("select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)')")).rows[0].prosrc;
    const avant = await corps();
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIGRATION), "utf8")));
    expect(await corps()).toBe(avant);
    await schalter(true);
    expect(nachId((await liest("ben")).eins)["a-ohne-id"]?.detail).toBeUndefined();
    await schalter(false);
  });
});
