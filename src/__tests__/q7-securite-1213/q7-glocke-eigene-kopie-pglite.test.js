// ============================================================
//  Q7 · CLOCHE ADRESSÉE À UN RÔLE : CHAQUE DESTINATAIRE NE VOIT QUE SA COPIE (20261213210100 ; constat N1, point 2).
//  La GF sonne « dispo:qm » : glocke_senden écrit une copie pour QM et une pour l'Administrator, même adresse `an`.
//   ① AVANT (l'inverse rejoué) : QM lit AUSSI la copie de l'Administrator — le constat reproduit (banc ROUGE dessus) ;
//   ② APRÈS : QM lit sa seule copie, l'Administrator la sienne, LN-Management / le Mitarbeiter / le compte sans
//     profil rien ; la lecture du client (empfaenger_id = soi) rend la même chose qu'avant ;
//   ③ une ligne SANS destinataire (empfaenger_id null) reste lue par son canal, et par lui seul ;
//   ④ personne ne marque « lu » la copie d'un autre (notifications_update, inchangée) ;
//   ⑤ le plan : le destinataire ET la ligne sans destinataire cherchés dans l'index (BitmapOr), jamais tout notifications.
//  ERFUNDENE DATEN.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { q7Welt, versuch, als, U } from "./_q7.js";

const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261213210100_q7_glocke_eigene_kopie_inverse.sql");
const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "20261213210100_q7_glocke_eigene_kopie.sql");
const GLOCKE = { id: "q7:glocke:qm", an: "dispo:qm", typ: "nachricht", titel: "Bitte prüfen", text: "Testtext" };

let db;
const sicht = async (w) => {
  const r = await versuch(db, w, "select empfaenger_id::text e from public.notifications where quelle_id like 'q7:glocke:%' order by 1");
  expect(r.ok, `${w} : ${r.message}`).toBe(true);
  return r.rows.map((x) => x.e);
};
const eigeneSicht = async (w) => {
  const r = await versuch(db, w, "select quelle_id q from public.notifications where empfaenger_id = $1::uuid and quelle_id like 'q7:glocke:%' order by 1", [U[w]]);
  return r.rows.map((x) => x.q);
};

beforeAll(async () => {
  db = await q7Welt();
  await als(db, "chefin", () => db.query("select public.glocke_senden($1::jsonb)", [JSON.stringify([GLOCKE])]));
  // une ligne de canal SANS destinataire (forme ancienne, posée hors session)
  await db.exec(`insert into public.notifications (typ, titel, an, quelle_id, empfaenger_id) values ('nachricht', 'Kanal', 'dispo:qm', 'q7:glocke:kanal', null)`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7 · cloche à un rôle : sa propre copie seulement", () => {
  it("le décor : deux copies (QM, Administrator) et une ligne de canal sans destinataire", async () => {
    const z = (await db.query("select empfaenger_id::text e from public.notifications where quelle_id = 'q7:glocke:qm' order by 1")).rows.map((x) => x.e);
    expect(z).toEqual([U.master, U.qm].sort());
  });

  it("① AVANT (inverse) : QM lit aussi la copie de l'Administrator — le constat de N1 reproduit", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(INVERSE, "utf8")));
    expect((await sicht("qm")).filter(Boolean), "QM lit deux copies").toEqual([U.master, U.qm].sort());
    await db.exec(__anwenden(() => fs.readFileSync(MIGRATION, "utf8")));
  }, 120000);

  it("② APRÈS : chaque destinataire lit sa seule copie ; les autres comptes rien", async () => {
    expect((await sicht("qm")).filter(Boolean)).toEqual([U.qm]);
    expect(await sicht("master")).toEqual([U.master]);
    for (const w of ["lnb", "ma1", "ma2", "leer"]) expect(await sicht(w), w).toEqual([]);
  }, 120000);

  it("② la lecture du client (empfaenger_id = soi) rend la même chose qu'avant", async () => {
    expect(await eigeneSicht("qm")).toEqual(["q7:glocke:qm"]);
    expect(await eigeneSicht("master")).toEqual(["q7:glocke:qm"]);
  }, 120000);

  it("③ une ligne sans destinataire reste lue par son canal (QM), par lui seul", async () => {
    expect(await sicht("qm")).toContain(null);
    for (const w of ["master", "lnb", "ma1", "leer"]) expect(await sicht(w), w).not.toContain(null);
  }, 120000);

  it("④ QM ne marque pas « lu » la copie de l'Administrator", async () => {
    const r = await versuch(db, "qm", "update public.notifications set gelesen_am = now() where quelle_id = 'q7:glocke:qm' and empfaenger_id = $1::uuid", [U.master]);
    expect(r.ok && r.n).toBe(0);
  }, 120000);

  it("⑤ le plan reste indexé : BitmapOr sur l'index du destinataire, pas de Seq Scan", async () => {
    const plan = await als(db, "qm", async () => {
      await db.exec("set enable_seqscan = off");
      try { return (await db.query("explain select id from public.notifications")).rows.map((z) => z["QUERY PLAN"]).join("\n"); }
      finally { await db.exec("reset enable_seqscan"); }
    });
    expect(plan).toMatch(/BitmapOr/);
    expect(plan).toMatch(/Index Cond: \(empfaenger_id IS NULL\)/);
    expect(plan).toMatch(/notifications_empfaenger/);
    expect(plan).not.toMatch(/Seq Scan on notifications/);
    expect(plan, "le canal reste un InitPlan, pas un appel par ligne").toMatch(/InitPlan/);
  }, 120000);
});
