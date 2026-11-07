// ============================================================
//  SRV-APP-STATE-DECLENCHEURS · étape 2 — 20261107100100 : la paire
//  state:dispomsgs|nachrichten de app_state_schreibmatrix, et le standard du
//  domaine « nachrichten », suivent le code (josan-v2-001 ⑥).
//  ROUGE : SRV_MATRIX_OHNE=1 joue la base sans la migration.
//  ① la matrice semée pour state:dispomsgs = celle que le code dérive ;
//  ② le standard « nachrichten » = roles.js ;
//  ③ rejouable (×2 : mêmes lignes) ;
//  ④ chaque mutant de la migration est tué par ① ou ②.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { SCHREIB_BEREICHE } from "../../lib/roles.js";
import { matrixAusDemCode } from "../bugs947/l15/_matrix-aus-dem-code.js";
import { baseAufbauen } from "../w4/_ma-schreiben.js";

const MIG = "20261107100100_srv_schreibmatrix_dispomsgs_nachrichten.sql";
const SQL = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
const OHNE = process.env.SRV_MATRIX_OHNE === "1";
const KEY = "state:dispomsgs";

let VORL;
const zeilen = async (db) => ({
  matrix: (await db.query("select bereich from public.app_state_schreibmatrix where grundschluessel = $1 order by 1", [KEY])).rows.map((r) => r.bereich),
  standard: (await db.query("select drole from public.app_state_bereich_standard where bereich = 'nachrichten' order by 1")).rows.map((r) => r.drole),
  gesamt: Number((await db.query("select count(*) n from public.app_state_schreibmatrix")).rows[0].n),
});
const soll = () => ({
  matrix: matrixAusDemCode(process.cwd()).paare.filter(([k]) => k === KEY).map(([, b]) => b).sort(),
  standard: [...(SCHREIB_BEREICHE.nachrichten.standard || [])].sort(),
});
const passt = (ist) => JSON.stringify({ matrix: ist.matrix, standard: [...ist.standard].sort() }) === JSON.stringify(soll());

// 07.11.2026 (train 24) : la prod porte 20261106150400 (dispoteam), dont la partie ④bis sème DÉJÀ
// la même paire et le même standard, avec « on conflict do nothing ». Dans la base complète,
// 100100 n'a donc plus d'effet, et ses mutants ne pourraient rien changer. Pour juger 100100 sur SON
// contenu, ①–④ jouent dans le monde « sans le semis de 150400 ④bis » : ce sont exactement les lignes
// de son rollback (150400, l. 56), le reste de 150400 (la garde) restant posé. Le cas ⑤ constate,
// par une assertion vraie, que 150400 porte la paire et que 100100 n'y ajoute rien.
const OHNE_150400_SEMIS = `delete from public.app_state_schreibmatrix where grundschluessel = 'state:dispomsgs' and bereich = 'nachrichten';
  delete from public.app_state_bereich_standard where bereich = 'nachrichten'
    and not exists (select 1 from public.app_state_schreibmatrix m where m.bereich = 'nachrichten');`;
async function mit(sql, { leer = true } = {}) {
  const db = await VORL.clone();
  if (leer) await db.exec(OHNE_150400_SEMIS);
  if (sql) await db.exec(sql);
  const r = await zeilen(db);
  await db.close();
  return r;
}

const MUTANTEN = [
  ["autre domaine", "('state:dispomsgs', 'nachrichten')", "('state:dispomsgs', 'chat')"],
  ["autre clé", "('state:dispomsgs', 'nachrichten')", "('state:dispomsg', 'nachrichten')"],
  ["clé demo:", "('state:dispomsgs', 'nachrichten')", "('demo:state:dispomsgs', 'nachrichten')"],
  ["paire absente", "insert into public.app_state_schreibmatrix (grundschluessel, bereich) values\n  ('state:dispomsgs', 'nachrichten')\non conflict (grundschluessel, bereich) do nothing;", "select 1;"],
  ["standard sans qm", ", 'material', 'qm']", ", 'material']"],
  ["standard sur un autre domaine", "select 'nachrichten', d from unnest", "select 'chat', d from unnest"],
];

beforeAll(async () => { VORL = await baseAufbauen({ ohne: [MIG] }); }, 240000);

describe("20261107100100 · la matrice d'écriture suit le code pour state:dispomsgs", () => {
  it("le code dérive bien la paire (sinon cette migration n'aurait pas lieu d'être)", () => {
    expect(soll().matrix).toEqual(["nachrichten"]);
  });

  it("① ② la matrice et le standard semés sont ceux du code et de roles.js", { timeout: 120000 }, async () => {
    const ist = await mit(OHNE ? null : SQL);
    expect(ist.matrix).toEqual(soll().matrix);
    expect([...ist.standard].sort()).toEqual(soll().standard);
  });

  it("③ rejouable : deux fois = une fois", { timeout: 120000 }, async () => {
    const eins = await mit(OHNE ? null : SQL);
    const zwei = await mit(OHNE ? null : SQL + "\n" + SQL);
    expect(zwei).toEqual(eins);
  });

  it("⑤ en prod, 150400 porte déjà la paire : la base complète la sème sans 100100, et 100100 n'y ajoute rien", { timeout: 120000 }, async () => {
    const ohneMig = await mit(null, { leer: false });
    const mitMig = await mit(SQL, { leer: false });
    expect(passt(ohneMig)).toBe(true);
    expect(mitMig).toEqual(ohneMig);
    // et le monde de ①–④ est bien sans la paire : sinon les mutants ne jugeraient rien
    const leer = await mit(null);
    expect(leer.matrix).toEqual([]);
    expect(passt(leer)).toBe(false);
  });

  it("④ chaque mutant est tué", async () => {
    const ueberlebt = [];
    for (const [name, von, nach] of MUTANTEN) {
      expect([name, SQL.includes(von)]).toEqual([name, true]);
      if (passt(await mit(SQL.replace(von, nach)))) ueberlebt.push(name);
    }
    expect(ueberlebt).toEqual([]);
  }, 240000);
});
