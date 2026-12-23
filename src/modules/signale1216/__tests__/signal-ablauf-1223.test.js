// C2-STUFE4 : « läuft ab » n'est pas « abgelaufen », pour toutes les sortes à deux états. Données inventées ; le serveur (147500) dit la même chose.
import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import { ZWEI_STAENDE, ablaufStand, meldungName, sorteName, fahrzeugId, ablaufSache } from "../signalAblauf.js";
import { signalName, alleNamen } from "../signalName.js";
import { einordnung } from "../signalStandard.js";
import { planSignal } from "../signalName.js";

const TAG = "2027-01-05", T = Object.keys(ZWEI_STAENDE).filter((t) => t !== "unterkunft_zahlung_ueberfaellig");
const faelle = T.flatMap((typ) => [
  [{ typ, quelle_id: `x:1:2027-01-30:30:dispo:a`, titel: "läuft ab", text: "" }, false], [{ typ, quelle_id: "x:1:2027-01-05:0", titel: "heute", text: "" }, false],
  [{ typ, quelle_id: "x:1:2027-01-04:7", titel: "läuft ab", text: "" }, true], [{ typ, quelle_id: "x:1:abgelaufen:a", titel: "", text: "" }, true],
  [{ typ, quelle_id: "y1", titel: "TÜV ist ABGELAUFEN", text: "" }, true], [{ typ, quelle_id: null, titel: null, text: null }, false],
  [{ typ, quelle_id: "y2", titel: "Kündigungsfrist: 4.1.2027", text: "Haus · bis 2027-06-30" }, true], [{ typ, quelle_id: "y3", titel: "Frist", text: "am 01.12.2026 gemeldet, gilt bis 09.02.2027" }, false],
]);
describe("deux états", () => {
  it("le palier, la date, le titre décident ; chaque sorte a ses deux noms", () => {
    for (const [m, vorbei] of faelle) { expect(ablaufStand(m, TAG).vorbei, JSON.stringify(m)).toBe(vorbei); expect(meldungName(m, TAG)).toBe(vorbei ? ZWEI_STAENDE[m.typ][0] : signalName(m.typ)); }
    for (const t of T) { expect(ZWEI_STAENDE[t][0]).toMatch(/abgelaufen|überfällig|vorbei/); expect(ZWEI_STAENDE[t][0]).not.toBe(signalName(t)); expect(sorteName(t)).toBe(ZWEI_STAENDE[t][1]); }
    expect(ablaufStand({ typ: "antrag_neu", text: "01.01.2020" }, TAG)).toBe(null);
  });
  it("aucune sorte avec une date d'échéance n'est oubliée", () => { for (const { typ } of alleNamen()) if ((einordnung(typ, planSignal(typ)).mass || {}).ablauf) expect(ZWEI_STAENDE[typ], typ).toBeTruthy(); });
  it("le véhicule et la chose sont dans l'identifiant", () => {
    expect(fahrzeugId({ id: "fz-tuev:f1:2027-01-30:30:a" })).toBe("f1"); expect(fahrzeugId({ id: "fz-fs:m1:2027-01-30:30" })).toBe(null);
    expect(ablaufSache({ id: "fz-tuev:f1:2027-01-30:30:a" })).toBe(ablaufSache({ id: "fz-tuev:f1:2027-01-30:7:b" })); expect(ablaufSache({ id: "y1" })).toBe("y1");
  });
});
describe("Sammelmeldung, 147500", () => {
  let pg; const sql = fs.readFileSync("supabase/migrations/20261223147500_signal_abgelaufen_1223.sql", "utf8");
  beforeAll(async () => { pg = new PGlite(); await pg.exec("create role anon; create role authenticated;"); await pg.exec(sql.slice(0, sql.indexOf("create or replace function public.signale_v2_digest"))); }, 60000);
  afterAll(() => pg.close());
  it("le serveur dit le même nom que l'app", async () => {
    for (const [m] of [...faelle, [{ typ: "antrag_neu", quelle_id: "x:1:2020-01-01", titel: "", text: "" }], [{ typ: "unterkunft_zahlung_ueberfaellig", quelle_id: "u", titel: "", text: "" }]]) {
      const { rows } = await pg.query("select public.signal_vorbei_name_1223($1, $2, $3, $4, $5::date) n", [m.typ, m.quelle_id, m.titel, m.text, TAG]), a = ablaufStand(m, TAG);
      expect(rows[0].n, JSON.stringify(m)).toBe(a && a.vorbei ? ZWEI_STAENDE[m.typ][0] : null);
    }
  });
});
