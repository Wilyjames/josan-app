// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026) — BANC D'ÉGALITÉ : unterkunft et distanz/matrix lues par l'edge
//  (supabase/functions/ks-schaetz-waechter/kvQuelle.js) = lues par l'app (unterkunftRepository.liste,
//  distanzRepository.lesen), sur le MÊME monde PGlite (toutes les migrations). DONNÉES INVENTÉES.
//  Côté app : le vrai repository, son sGet servi par app_state de la même base (JSON.parse du texte, repli fb).
//  Modes : read_from["kvs:<d>"] absent / kv / dual / tables. En dual/tables, l'edge passe par la vraie porte
//  kv_tabellen_lesen ; si elle refuse ou manque, elle relit app_state comme l'app.
//  DÉCLARÉ : côté app, la porte n'est pas jouée (sGet est servi au niveau de storage.js) ; l'égalité porte donc sur
//  la décision, le repli et la normalisation, pas sur la recomposition serveur de la porte.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";

const h = vi.hoisted(() => ({ db: null, lesungen: [] }));
vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  const sGet = async (key, fb) => {
    h.lesungen.push(key);
    const r = (await h.db.query("select value from public.app_state where key = $1", [key])).rows;
    const v = r.length && r[0].value != null ? JSON.parse(r[0].value) : null;
    return v == null ? JSON.parse(JSON.stringify(fb)) : v;
  };
  return { ...m, sGet };
});

import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { unterkuenfteLesen, matrixLesen, kvLesen, modusVonKarte, UNTERKUNFT_KEY, DISTANZ_KEY } from "../../../supabase/functions/ks-schaetz-waechter/kvQuelle.js";
import { unterkunftRepository, UNTERKUNFT_KEY as APP_UK } from "../../modules/unterkunft/repository.js";
import { distanzRepository, DISTANZ_KEY as APP_DZ } from "../../modules/einsatzsteuerung/repository.js";

const q = async (sql, p) => (await h.db.query(sql, p)).rows;
const tuerLog = [];
const db = {
  appState: async (key) => { const r = await q("select value from public.app_state where key = $1", [key]); return r.length ? r[0].value : null; },
  tuer: async (keys) => { tuerLog.push(keys.join(",")); try { return await q("select * from public.kv_tabellen_lesen($1::text[])", [keys]); } catch { return null; } },
};
const setzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [key, wert == null ? null : JSON.stringify(wert)]);
const loeschen = (key) => q("delete from public.app_state where key = $1", [key]);   // PGlite local seulement (monde du banc)

const WELTEN = [
  ["absente", null, null],
  ["vide", {}, {}],
  ["forme juste", { unterkuenfte: [{ id: "u1", name: "Haus Probe", adresse: "Testweg 2, 76131 Karlsruhe", plaetze: 3 }] },
    { eintraege: { "ma-bau|Musterweg 1|Probestr. 5": { km: 50, lage: "berechnet", quelle: "test", am: "2026-10-01" } } }],
  ["forme fausse", { unterkuenfte: "pas une liste" }, { eintraege: "pas un objet" }],
  ["valeur null", { unterkuenfte: null }, { eintraege: null }],
];
const KARTEN = [{}, { "kvs:unterkunft": "kv", "kvs:distanzmatrix": "kv" }, { "kvs:unterkunft": "dual", "kvs:distanzmatrix": "dual" },
  { "kvs:unterkunft": "tables", "kvs:distanzmatrix": "tables" }, { "kvs:unterkunft": "tables", "kvs:distanzmatrix": "kv" }];

beforeAll(async () => {
  h.db = new PGlite({ extensions: { pgcrypto } });
  await h.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(h.db, f);
  await h.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(h.db);
}, 600000);
afterAll(async () => { if (h.db) await h.db.close(); });

describe("T40 e5 · unterkunft et matrice : l'edge lit comme l'app", () => {
  it("mêmes clés que l'app", () => {
    expect(UNTERKUNFT_KEY).toBe(APP_UK);
    expect(DISTANZ_KEY).toBe(APP_DZ);
  });

  it("la décision kv / porte suit read_from[\"kvs:<d>\"] comme backendFlag.modusFuer", () => {
    const m = modusVonKarte({ "kvs:unterkunft": "tables", "kvs:distanzmatrix": "dual", x: "ein" });
    expect([m("kvs:unterkunft"), m("kvs:distanzmatrix"), m("x"), m("absent")]).toEqual(["tables", "dual", "kv", "kv"]);
    expect(modusVonKarte(null)("kvs:unterkunft")).toBe("kv");
  });

  for (const [name, uk, dz] of WELTEN) {
    it(`monde « ${name} » : égalité sous ${KARTEN.length} cartes`, async () => {
      if (uk == null) { await loeschen(UNTERKUNFT_KEY); await loeschen(DISTANZ_KEY); }
      else { await setzen(UNTERKUNFT_KEY, uk); await setzen(DISTANZ_KEY, dz); }
      h.lesungen = [];
      const app = { uk: await unterkunftRepository.liste(), dz: await distanzRepository.lesen() };
      expect(h.lesungen).toEqual([UNTERKUNFT_KEY, DISTANZ_KEY]);
      for (const karte of KARTEN) {
        tuerLog.length = 0;
        expect(await unterkuenfteLesen(db, karte), JSON.stringify(karte)).toEqual(app.uk);
        expect(await matrixLesen(db, karte), JSON.stringify(karte)).toEqual(app.dz);
        const porte = Object.values(karte).filter((v) => v === "dual" || v === "tables").length;
        expect(tuerLog.length, "la porte n'est appelée qu'en dual/tables").toBe(porte);
      }
    });
  }

  it("mesuré : sans compte (clé service), la porte refuse la clé ; l'edge relit app_state", async () => {
    await setzen(UNTERKUNFT_KEY, { unterkuenfte: [{ id: "u9" }] });
    const z = await db.tuer([UNTERKUNFT_KEY]);
    expect(z).toEqual([expect.objectContaining({ key: UNTERKUNFT_KEY, da: false, quelle: "verweigert" })]);
    expect(await unterkuenfteLesen(db, { "kvs:unterkunft": "tables" })).toEqual([{ id: "u9" }]);
  });

  it("une lecture tombée lève (la source manque : rien ne sera écrit)", async () => {
    const panne = { appState: async () => { throw new Error("netz"); }, tuer: async () => null };
    await expect(unterkuenfteLesen(panne, {})).rejects.toThrow("netz");
    await expect(kvLesen(panne, DISTANZ_KEY, { "kvs:distanzmatrix": "tables" }, {})).rejects.toThrow("netz");
  });
});
