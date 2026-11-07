// ============================================================
//  LOHN-OUVERTS · m8 (07.11.2026) — LA MOITIÉ SERVEUR : à qui la base livre
//  une cloche `dispo:lohn`. Base PGlite jouée de bout en bout (toutes les
//  migrations du dépôt, dernière définition gagnante de glocke_empfaenger :
//  20261029180800_r35). Aucune migration nouvelle : la règle serveur livre
//  DÉJÀ `dispo:lohn` au profil lohn + master, et à eux seuls ; c'est l'émetteur
//  (client) qui adressait en plus `dispo:chefin`. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen } from "../../../../__tests__/w4/_ma-schreiben.js";

const P = {
  chefin: ["00000000-0000-4000-8000-00000000a801", "chefin", "chefin", null],
  lohn: ["00000000-0000-4000-8000-00000000a802", "lohn", "lohn", null],
  master: ["00000000-0000-4000-8000-00000000a803", "master", "master", null],
  einsatzleiter: ["00000000-0000-4000-8000-00000000a804", "einsatzleiter", "einsatzleiter", null],
  kraftstoff: ["00000000-0000-4000-8000-00000000a805", "kraftstoff", "kraftstoff", null],
  ma: ["00000000-0000-4000-8000-00000000a806", "mitarbeiter", "mitarbeiter", "erna-erfunden"],
};
let db;
beforeAll(async () => {
  db = await baseAufbauen();
  for (const [n, [id, role, drole, maId]] of Object.entries(P)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `m8-${n}@test`]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)",
      [id, `m8-${n}@test`, role, drole, maId]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const wer = async (an) => {
  const ids = (await db.query("select public.glocke_empfaenger($1) as id", [an])).rows.map((r) => r.id);
  return Object.keys(P).filter((n) => ids.includes(P[n][0])).sort();
};

describe("m8 · serveur : la cloche de paie (dispo:lohn) va au Lohn et au master", () => {
  it("dispo:lohn → lohn + master ; chefin, einsatzleiter, kraftstoff, MA non", async () => {
    expect(await wer("dispo:lohn")).toEqual(["lohn", "master"]);
  }, 60000);
  it("témoin : dispo:chefin livrerait la chefin — c'est pourquoi l'émetteur ne l'adresse plus", async () => {
    expect(await wer("dispo:chefin")).toEqual(["chefin", "master"]);
  }, 60000);
});
