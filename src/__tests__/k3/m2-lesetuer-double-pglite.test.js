// ============================================================
//  K3-FIX-WAECHTER-SERVER · 30.10.2026 — Audit 10-M2: „die versionierte
//  Lesetür scheitert bei jedem Boot der Rolle Kraftstoff (400)“.
//  URSACHE (gemessen): nicht die Tür, sondern das PostgREST-Double der
//  Messbank (scripts/r33/boot-bank/pgrest.mjs). Es reichte nur Arrays aus
//  Strings als SQL-Array durch; `p_versionen` (Zahlen/null) ging als JSON-Text
//  und der Cast nach bigint[] scheiterte → 400. Echtes PostgREST wandelt
//  JSON-Arrays in bigint[]. Die Tür selbst antwortet jeder Rolle (siehe unten).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { U, setzen } from "../w4/_ma-schreiben.js";
import { PgRest, fakeJwt } from "../../../scripts/r33/boot-bank/pgrest.mjs";

let db, rest, version;
beforeAll(async () => {
  db = await r32Base();
  await setzen(db, "state:fuelreq", { anfragen: [{ id: "a-t1", maId: "ma-t1", name: "Test" }], bewegungen: [], konten: {} });
  version = Number((await db.query("select version from public.app_state where key = 'state:fuelreq'")).rows[0].version);
  rest = new PgRest(db, new Map());
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const tuer = (wer, body) => rest.behandeln({ method: "POST", url: "http://bank.localhost/rest/v1/rpc/kv_tabellen_lesen_versioniert",
  headers: { authorization: "Bearer " + fakeJwt({ id: U[wer], email: wer + "@r32" }), "content-type": "application/json" }, body: JSON.stringify(body) });

describe("10-M2 · die versionierte Lesetür über das Double", () => {
  for (const wer of ["kraftstoff", "master", "lohn", "teamleiter"]) {
    it(`${wer}: bekannte Version → 200`, async () => {
      const r = await tuer(wer, { p_keys: ["state:fuelreq"], p_versionen: [version] });
      expect(r.status, r.body).toBe(200);
      const z = JSON.parse(r.body)[0];
      expect(z.key).toBe("state:fuelreq");
    });
  }
  it("kraftstoff: dieselbe Version → „unveraendert“ ohne Wert (die Egress-Ersparnis greift)", async () => {
    const z = JSON.parse((await tuer("kraftstoff", { p_keys: ["state:fuelreq"], p_versionen: [version] })).body)[0];
    expect(z.quelle).toBe("unveraendert");
    expect(z.value).toBeNull();
  });
  it("gemischte Versionen mit null (zwei Schlüssel) → 200", async () => {
    const r = await tuer("kraftstoff", { p_keys: ["state:fuelreq", "app:stammdaten"], p_versionen: [version, null] });
    expect(r.status, r.body).toBe(200);
  });
  it("ein jsonb-Parameter bekommt ein Zahlen-Array weiter als JSON", async () => {
    await db.exec("create or replace function public.k3_m2_json_probe(p_liste jsonb) returns int language sql as $$ select jsonb_array_length(p_liste) $$; grant execute on function public.k3_m2_json_probe(jsonb) to authenticated;");
    const r = await rest.behandeln({ method: "POST", url: "http://bank.localhost/rest/v1/rpc/k3_m2_json_probe",
      headers: { authorization: "Bearer " + fakeJwt({ id: U.kraftstoff, email: "k@r32" }) }, body: JSON.stringify({ p_liste: [1, null, 3] }) });
    expect(r.status, r.body).toBe(200);
    expect(JSON.parse(r.body)).toBe(3);
  });
  it("Text-Arrays bleiben wie bisher (p_keys allein)", async () => {
    const r = await rest.behandeln({ method: "POST", url: "http://bank.localhost/rest/v1/rpc/kv_tabellen_lesen",
      headers: { authorization: "Bearer " + fakeJwt({ id: U.kraftstoff, email: "k@r32" }) }, body: JSON.stringify({ p_keys: ["state:fuelreq"] }) });
    expect(r.status, r.body).toBe(200);
  });
});
