// LOT glocke-droits (B.glocke, 07.11.2026) — A6, NON-RÉGRESSION : ce que la porte
// lecteur de glocke_zurueckziehen (20261107170100) ne doit PAS casser.
//  · un Büro-Platz retire une cloche de MAISON chez tous (fz-tuev, uk-*, relais :
//    la bauart de 20261031123600 ②) ;
//  · l'émetteur d'une cloche de fil la retire chez tous ;
//  · le lecteur d'un fil retire SA copie ;
//  · un salarié retire ce qu'il a émis, et sa copie (droits-fuites, repris tel quel).
import { describe, it, expect, beforeEach, beforeAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const LETZTE = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
  .filter((f) => fs.readFileSync(path.join(MIG, f), "utf8").includes("create or replace function public.glocke_zurueckziehen(")).pop();
const src = fs.readFileSync(path.join(MIG, LETZTE), "utf8");
const i = src.indexOf("create or replace function public.glocke_zurueckziehen(");
const ZURUECK = src.slice(i, src.indexOf("end $$;", i) + 7);

const FP1 = "11111111-1111-4111-8111-111111111111";   // Fuhrpark, Platz 1
const FP2 = "22222222-2222-4222-8222-222222222222";   // Fuhrpark, Platz 2
const LNB1 = "33333333-3333-4333-8333-333333333333";
const LNB2 = "44444444-4444-4444-8444-444444444444";
const MA = "55555555-5555-4555-8555-555555555555";
const MA2 = "66666666-6666-4666-8666-666666666666";

const DF_STUB = `create function public.glocke_ist_stueck(p_typ text, p_quelle_id text) returns boolean language sql stable as $$ select false $$;
    create function public.glocke_med_verdeckt(p_quelle_id text, p_an text) returns boolean language sql stable as $$ select false $$;`;
// C.rel-df mi-G1 (21:45Z) : la définition a DEUX branches (droits-fuites présent ou non) — chaque cas
// se juge dans les DEUX mondes, avec les helpers de droits-fuites (stubs neutres) et sans eux.
const WELTEN = [["avec droits-fuites (branche 1)", DF_STUB], ["sans droits-fuites (branche 2)", ""]];
let db;
async function aufbauen(extra) {
  db = new PGlite();
  await db.exec(`
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table public.profiles (id uuid primary key, role text, aktiv boolean default true);
    create function public.app_state_ma_sitzung() returns boolean language sql stable as $$
      select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter') $$;
    create table public.notifications (id uuid primary key default gen_random_uuid(), empfaenger_id uuid,
      absender_id uuid, quelle_id text, typ text, an text, zurueckgezogen_am timestamptz, gelesen_am timestamptz);
    insert into public.profiles (id, role) values ('${FP1}','disposition'), ('${FP2}','disposition'),
      ('${LNB1}','disposition'), ('${LNB2}','disposition'), ('${MA}','mitarbeiter'), ('${MA2}','mitarbeiter');
    ${extra}
    ${ZURUECK}
  `);
}
beforeEach(async () => { await db.exec("delete from public.notifications"); });
const als = (uid) => db.exec(`select set_config('request.jwt.claim.sub', '${uid}', false)`);
const lege = (rows) => db.exec("insert into public.notifications (empfaenger_id, absender_id, quelle_id, typ) values "
  + rows.map(([e, a, q, t]) => `('${e}', '${a}', '${q}', '${t}')`).join(", "));
const zurueck = (ids) => db.query("select public.glocke_zurueckziehen($1::text[]) as n", [ids]);
const aktiv = async (q) => (await db.query(
  "select empfaenger_id from public.notifications where quelle_id = $1 and zurueckgezogen_am is null order by 1", [q])).rows.map((r) => r.empfaenger_id);

describe.each(WELTEN)("%s", (_welt, extra) => {
  beforeAll(() => aufbauen(extra));
describe("A6 · ce que la porte lecteur laisse faire", () => {
  it("un Büro-Platz retire une cloche de MAISON émise par un autre, chez tous", async () => {
    await lege([[FP1, FP1, "fz-tuev:fz1:faellig", "fz_tuev"], [FP2, FP1, "fz-tuev:fz1:faellig", "fz_tuev"]]);
    await als(FP2);
    await zurueck(["fz-tuev:fz1:faellig"]);
    expect(await aktiv("fz-tuev:fz1:faellig")).toEqual([]);
  });
  it("l'émetteur d'une cloche de fil la retire chez tous ses lecteurs", async () => {
    await lege([[LNB1, MA, "chat:k1:m1:dispo:lnb", "chat_nachricht"], [LNB2, MA, "chat:k1:m1:dispo:lnb", "chat_nachricht"]]);
    await als(MA);
    await zurueck(["chat:k1:m1:dispo:lnb"]);
    expect(await aktiv("chat:k1:m1:dispo:lnb")).toEqual([]);
  });
  it("le lecteur d'un fil retire SA copie, et la sienne seulement", async () => {
    await lege([[LNB1, MA, "chat:k1:m2:dispo:lnb", "chat_nachricht"], [LNB2, MA, "chat:k1:m2:dispo:lnb", "chat_nachricht"]]);
    await als(LNB1);
    expect((await zurueck(["chat:k1:m2:dispo:lnb"])).rows[0].n).toBe(1);
    expect(await aktiv("chat:k1:m2:dispo:lnb")).toEqual([LNB2]);
  });
  it("un salarié lecteur d'un fil privé retire sa copie", async () => {
    await lege([[MA2, MA, "chat:d_x:m3:ma:m02", "chat_nachricht"]]);
    await als(MA2);
    await zurueck(["chat:d_x:m3:ma:m02"]);
    expect(await aktiv("chat:d_x:m3:ma:m02")).toEqual([]);
  });
  it("un salarié retire ce qu'il a émis chez tous (droits-fuites, repris)", async () => {
    await lege([[FP1, MA, "zuweisung-status:m01:w:b0:t1:0:abgelehnt", "zuweisung_status"],
      [FP2, MA, "zuweisung-status:m01:w:b0:t1:0:abgelehnt", "zuweisung_status"]]);
    await als(MA);
    await zurueck(["zuweisung-status:m01:w:b0:t1:0:abgelehnt"]);
    expect(await aktiv("zuweisung-status:m01:w:b0:t1:0:abgelehnt")).toEqual([]);
  });
});
});
