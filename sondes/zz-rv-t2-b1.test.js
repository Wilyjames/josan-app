// SONDES B1 DE RELECTURE ADVERSE T2 (jetable, non versé). DONNÉES INVENTÉES.
import { describe, it, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { baseAufbauen, setzen, eigenLesen, U } from "../w4/_ma-schreiben.js";

const ROT = process.env.DF_ROT === "1";
const OUT = "/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/sondes-b1.json" + (ROT ? ".rot" : "");
U.ohne = "00000000-0000-4000-8000-0000000a4a77";
const R = {};
const z2 = (n) => String(n).padStart(2, "0");
const mon = (off) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7); return d; };
const tagVon = (m) => { const e = new Date(m); e.setDate(e.getDate() + 6);
  return `${z2(m.getDate())}.${z2(m.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const zelle = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
const zeile = (t) => Array.from({ length: 7 }, (_, d) => t[d] || leer());
const woche = (off) => ({ tag: tagVon(mon(off)), monday: `${mon(off).toISOString().slice(0, 10)}T00:00:00.000Z`, blocks: [
  { a: "A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [], p: [zeile({ 1: zelle("100", "Bert Brandt", "bert-b") }), zeile({ 1: zelle("100", "Bert Brandt", "") })] }] });
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
beforeAll(async () => {
  db = await baseAufbauen({ ohne: ROT ? ["20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql"] : [] });
  // une MA SANS maId dont le nom de profil est celui de Bert (une seule fiche « Bert Brandt » en table)
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'ohne@test', 'mitarbeiter', null, 'Bert Brandt')", [U.ohne]);
  await db.exec("set session_replication_role = replica");
  await q("insert into public.mitarbeiter (id, name, source_key) values ('b0000000-0000-4000-8000-0000000000b1', 'Bert Brandt', 'bert-b')");
  await db.exec("set session_replication_role = origin");
  const tags = [];
  for (const off of [0, -10, -11, -12, -16, 10]) { const w = woche(off); tags.push(w.tag); await setzen(db, `plan:week:${w.tag}`, w); }
  await setzen(db, "plan:index", tags);
  const ist = {};
  for (const t of tags) { ist[`${t}_0_1_0`] = { von: "07:00", st: "bestaetigt", notiz: "ohne-maId " + t }; ist[`${t}_0_1_1`] = { von: "07:00", notiz: "namens-zelle " + t }; }
  R.tags = tags;
  await setzen(db, "state:ist", ist);
  await setzen(db, "state:verf", { "bert-b": { mo: "ja", notiz: "VERF-BERT" }, "anna-a": { mo: "nein" } });
  await setzen(db, "state:qualis", [{ id: "q1", maId: "bert-b", name: "QUALI-BERT" }, { id: "q2", maId: "anna-a", name: "QUALI-ANNA" }]);
}, 900000);
afterAll(async () => { fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); if (db) await db.close(); });
describe("b1", () => {
  it("MA sans maId, homonyme par le nom de profil", async () => {
    for (const k of ["state:verf", "state:qualis", "state:ist"]) {
      const v = await eigenLesen(db, "ohne", k).catch((e) => ({ err: e.code }));
      R["ohne:" + k] = v && v.value !== undefined ? JSON.stringify(v.value).slice(0, 400) : v;
    }
    R.ohneIds = (await q(`select set_config('request.jwt.claims', $1, true), public.app_state_eigene_ids() ids`, [JSON.stringify({ sub: U.ohne, role: "authenticated" })]))[0].ids;
  });
  it("fenêtre ist : ce que Bert garde, semaine par semaine", async () => {
    const v = (await eigenLesen(db, "bert", "state:ist")).value;
    R.bertIst = Object.keys(v).sort();
    const d = (await eigenLesen(db, "anna", "state:ist")).value;
    R.annaIst = Object.keys(d).sort();
  });
});
