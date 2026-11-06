// ============================================================
//  AUDIT-DROITS A11 — CLÉS QUE LA MATRICE SERVEUR OUVRE AUX 15 RÔLES (A10 généralisé).
//  app_state_schreibmatrix (+ _ergaenzung) × rollenrechte-produktion.json : 26 clés écrivables par
//  ≥ 12 profils. On essaie, en profil Kraftstoff (sans droit métier sur ces domaines), un upsert
//  REST direct qui change le CONTENU métier. Mesure : accepté / refusé, par clé. Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als } from "./_welt.js";

const FAELLE = {
  "state:qualis": [[{ maId: "bert-b", typ: "sipo", gueltigBis: "2027-01-01" }], [{ maId: "bert-b", typ: "sipo", gueltigBis: "2020-01-01" }]],
  "state:dokumentation_regeln": [{ r1: { pflicht: true } }, { r1: { pflicht: false } }],
  "state:akten": [{ a1: { baustelle: "B-1", status: "offen" } }, { a1: { baustelle: "B-1", status: "geschlossen" } }],
  "state:sentinelle": [{ s: { aktiv: true } }, { s: { aktiv: false } }],
  "state:dokumentationen": [[{ id: "d1", text: "echt" }], [{ id: "d1", text: "gefälscht" }]],
  "state:smart-bilanz": [{ w: "echt" }, { w: "gefälscht" }],
};
let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());

it("mesure : Kraftstoff réécrit-il le contenu ?", async () => {
  const out = {};
  for (const [k, [alt, neu]] of Object.entries(FAELLE)) {
    await db.exec("set session_replication_role = replica");
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(alt)]);
    await db.exec("set session_replication_role = origin");
    let code = "ok", n = 0;
    await als(db, "kraftstoff", async () => {
      try { n = (await db.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(neu), k])).affectedRows; } catch (e) { code = e.code; }
    });
    const v = (await db.query("select value from public.app_state where key = $1", [k])).rows[0].value;
    out[k] = { code, n, geaendert: v === JSON.stringify(neu) };
  }
  fs.writeFileSync("audit-droits/out/breite-schreibmatrix.json", JSON.stringify(out, null, 1));
  console.log("[A11]", JSON.stringify(out));
  expect(Object.keys(out).length).toBe(6);
  // ROUGE sur a1f95e4a4 : dokumentation_regeln (Wortlaut 197 : « réglables par la Geschäftsführung »,
  // client sonder.doku_schwellen), sentinelle (constats de planbarkeit), smart-bilanz (sonder.josan_bilanz).
  const ouverts = Object.entries(out).filter(([, r]) => r.geaendert).map(([k]) => k);
  expect(ouverts, "Kraftstoff a réécrit").toEqual([]);
}, 600000);
