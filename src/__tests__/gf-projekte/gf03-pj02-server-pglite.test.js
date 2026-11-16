// RELECTURE t25b (a21aec857) — banc serveur de B + bloc p1/p2 (tâche confiée à une PERSONNE, besitzerId). 2 ROUGES / 13 verts.
// RELECTURE delta GF-03 : le banc serveur de B (src/__tests__/gf-projekte/) + le bloc « RELECTURE C.aud-gf » (d1, d2) — 2 ROUGES, 9 verts.
// ============================================================
//  GF-PROJEKTE · 07.11.2026 (B.kosten) — les deux gardes serveur sous un vrai
//  Postgres (PGlite, toutes les migrations).
//  GF-03 (20261108209800) : une session qm ne pose pas d'Aufgabe « zugewiesen »
//    chez un autre profil ; elle reprend un fait de SA file ; la chefin assigne.
//  PJ-02 (20261108209810) : state:nachtraege, entrée qui naît ou change, exige
//    schreiben.nachtrag — le statistiker (schreiben.projekte) est refusé.
//  ROUGE SANS LES MIGRATIONS : GF_PJ_OHNE=1. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATIONEN = ["20261108209800_gf03_koordination_zuweisen_qm.sql", "20261108209810_pj02_nachtraege_schreiben_nachtrag.sql"];
const OHNE = process.env.GF_PJ_OHNE === "1";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[drole], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
async function patchAls(drole, key, wert) {
  const v = await version(key);
  return als(drole, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: MIGRATIONEN } : undefined);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const KK = "state:koordination";
const todo = (id, x) => ({ id, titel: "AUDIT Aufgabe " + id, prioritaet: "wichtig", status: "offen", ...x });
const S = (todos) => ({ todos, ziele: [], berichte: [] });

describe("GF-03 · le qm propose, il n'assigne pas — au serveur", () => {
  it("le décor : le qm écrit state:koordination (sa propre tâche passe)", async () => {
    await setzen(db, KK, S([]));
    expect(await fehler(patchAls("qm", KK, S([todo("t1", { besitzerRolle: "qm", quelle: "selbst" })])))).toBeNull();
  });
  // TRAIN 25 (07.11.2026, DEMANDE A.t24 3m69) : sur l'arbre fusionné, la garde T1 de R3
  // (c15_e18_garde, 20261107135300/135400, trg_17_c15_e18_*) passe AVANT trg_18_gf03 (déclencheurs
  // BEFORE, ordre alphabétique). Pour une tâche EXISTANTE dont la Herkunft change sans que la session en
  // soit le donneur, T1 refuse la première. L'attente juge alors le refus de l'une OU l'autre garde
  // nommée (jamais un 42501 anonyme), code et valeur inchangée compris. t3b est le cas où T1 laisse
  // passer (le qm est le donneur d'avant, gesetztVon) : là, seule GF-03 refuse, et son message est exigé.
  const T1_ODER_GF03 = /T1 : Geber, Träger und Herkunft|gf03_zuweisen_verweigert/;
  for (const [name, start, neu, garde] of [
    ["une Aufgabe NEUVE zugewiesen chez l'einsatzleiter", [], [todo("t2", { besitzerRolle: "einsatzleiter", quelle: "zugewiesen", zugewiesenVon: "Quentin (erfunden)" })], /gf03_zuweisen_verweigert/],
    ["une tâche selbst qui DEVIENT zugewiesen chez lohn (T1 ou GF-03)", [todo("t3", { besitzerRolle: "lohn", quelle: "selbst" })], [todo("t3", { besitzerRolle: "lohn", quelle: "zugewiesen", zugewiesenVon: "qm" })], T1_ODER_GF03],
    ["t3b · une tâche que le qm a posée (gesetztVon qm) chez lohn qui DEVIENT zugewiesen : T1 laisse passer, GF-03 seule refuse",
      [todo("t3b", { besitzerRolle: "lohn", quelle: "selbst", gesetztVon: "qm" })],
      [todo("t3b", { besitzerRolle: "lohn", quelle: "zugewiesen", gesetztVon: "qm", zugewiesenVon: "qm" })], /gf03_zuweisen_verweigert/],
  ]) {
    it(`qm : ${name} → refusé (42501), la valeur ne bouge pas`, async () => {
      await setzen(db, KK, S(start));
      const r = await fehler(patchAls("qm", KK, S(neu)));
      expect(r, "le serveur a laissé le qm assigner").not.toBeNull();
      expect(r.code, r.message).toBe("42501");
      expect(r.message).toMatch(garde);
      expect((await lesen(db, KK)).value.todos).toEqual(start);
    });
  }
  it("qm reprend un fait de SA file (besitzerRolle qm) ; chefin assigne ; une Aufgabe déjà donnée s'édite", async () => {
    await setzen(db, KK, S([]));
    const fait = todo("t4", { besitzerRolle: "qm", quelle: "zugewiesen", zugewiesenVon: "qm" });
    expect(await fehler(patchAls("qm", KK, S([fait])))).toBeNull();
    const ordre = todo("t5", { besitzerRolle: "einsatzleiter", quelle: "zugewiesen", zugewiesenVon: "chefin" });
    expect(await fehler(patchAls("chefin", KK, S([fait, ordre])))).toBeNull();
    expect(await fehler(patchAls("qm", KK, S([fait, { ...ordre, titel: "AUDIT korrigiert" }])))).toBeNull();
    expect((await lesen(db, KK)).value.todos.length).toBe(2);
  });
});

describe("RELECTURE C.aud-gf (delta a5248df63) — deux chemins que 209800 ne juge pas", () => {
  it("d1 · qm pose une tâche quelle « selbst » chez l'einsatzleiter → refusé", async () => {
    await setzen(db, KK, S([]));
    const r = await fehler(patchAls("qm", KK, S([todo("d1", { besitzerRolle: "einsatzleiter", quelle: "selbst" })])));
    expect(r, "le serveur a laissé le qm poser une tâche chez l'EL").not.toBeNull();
    // train 25 : tâche NEUVE, T1 ne la juge pas — la preuve est celle de GF-03.
    expect(r.code, r.message).toBe("42501");
    expect(r.message).toMatch(/gf03_zuweisen_verweigert/);
    expect((await lesen(db, KK)).value.todos).toEqual([]);
  });
  it("d2 · qm réattribue à l'einsatzleiter un fait de SA file (déjà zugewiesen) → refusé", async () => {
    const fait = todo("d2", { besitzerRolle: "qm", quelle: "zugewiesen", zugewiesenVon: "qm" });
    await setzen(db, KK, S([fait]));
    const r = await fehler(patchAls("qm", KK, S([{ ...fait, besitzerRolle: "einsatzleiter" }])));
    expect(r, "le serveur a laissé le qm réattribuer").not.toBeNull();
    // train 25 : le qm est le donneur d'avant (zugewiesenVon qm), T1 laisse passer — GF-03 seule refuse.
    expect(r.code, r.message).toBe("42501");
    expect(r.message).toMatch(/gf03_zuweisen_verweigert/);
    expect((await lesen(db, KK)).value.todos).toEqual([fait]);
  });
  it("d1b (B.kosten, train 25) · qm pose une tâche NEUVE sans besitzerRolle → passe : elle n'est posée chez aucun service (W4 smoke ⑦)", async () => {
    await setzen(db, KK, S([]));
    expect(await fehler(patchAls("qm", KK, S([todo("d1b", { quelle: "selbst" })])))).toBeNull();
    // … mais lui donner ensuite un porteur d'un autre service reste refusé (règle b).
    const r = await fehler(patchAls("qm", KK, S([todo("d1b", { quelle: "selbst", besitzerRolle: "einsatzleiter" })])));
    expect(r, "le serveur a laissé le qm donner un porteur").not.toBeNull();
    expect(r.code, r.message).toBe("42501");
    expect((await lesen(db, KK)).value.todos[0].besitzerRolle).toBeUndefined();
  });
});

describe("RELECTURE C.aud-gf t25b — la tâche confiée à une PERSONNE (besitzerId, todoFehler l'admet)", () => {
  it("p1 · qm pose une tâche NEUVE à une personne d'un autre service (besitzerId, sans rôle) → refusé", async () => {
    await setzen(db, KK, S([]));
    const r = await fehler(patchAls("qm", KK, S([todo("p1", { quelle: "selbst", besitzerId: "ma-el-1", besitzerName: "Erik EL (erfunden)" })])));
    expect(r, "le serveur a laissé le qm confier une tâche à une personne").not.toBeNull();
  });
  it("p2 · qm confie ensuite à une personne une tâche sans porteur → refusé", async () => {
    await setzen(db, KK, S([todo("p2", { quelle: "selbst" })]));
    const r = await fehler(patchAls("qm", KK, S([todo("p2", { quelle: "selbst", besitzerId: "ma-el-1", besitzerName: "Erik EL (erfunden)" })])));
    expect(r, "le serveur a laissé le qm confier une tâche à une personne").not.toBeNull();
  });
});

const KN = "state:nachtraege";
const nt = (id, status = "erfasst", betrag = 950) => ({ id, nr: "N-" + id, projektId: "p-a", status, betrag, betreff: "AUDIT Mehrstunden" });

describe("PJ-02 · un Nachtrag s'écrit avec schreiben.nachtrag — au serveur", () => {
  it("le décor : statistiker tient schreiben.projekte, pas schreiben.nachtrag ; projektmanager tient les deux", async () => {
    const recht = async (d, r) => (await als(d, () => q("select public.hat_recht($1) h", [r])))[0].h;
    expect(await recht("statistiker", "schreiben.projekte")).toBe(true);
    expect(await recht("statistiker", "schreiben.nachtrag")).toBe(false);
    expect(await recht("projektmanager", "schreiben.nachtrag")).toBe(true);
  });
  for (const [name, start, neu] of [
    ["un Nachtrag NEUF", [], [nt("n1")]],
    ["le betrag d'un Nachtrag erfasst changé", [nt("n1")], [nt("n1", "erfasst", 99999)]],
    ["erfasst → eingereicht", [nt("n1")], [nt("n1", "eingereicht")]],
  ]) {
    it(`statistiker : ${name} → refusé, la valeur ne bouge pas`, async () => {
      await setzen(db, KN, start);
      const r = await fehler(patchAls("statistiker", KN, neu));
      expect(r, "le serveur a laissé le statistiker écrire un Nachtrag").not.toBeNull();
      expect(r.code, r.message).toBe("42501");
      expect(r.message).toMatch(/nachtrag_schreiben_verweigert/);
      expect((await lesen(db, KN)).value).toEqual(start);
    });
  }
  it("projektmanager erfasst et soumet ; une écriture inchangée passe ; le service n'est pas jugé", async () => {
    await setzen(db, KN, []);
    expect(await fehler(patchAls("projektmanager", KN, [nt("n1")]))).toBeNull();
    expect(await fehler(patchAls("projektmanager", KN, [nt("n1", "eingereicht")]))).toBeNull();
    await setzen(db, KN, [nt("n1", "eingereicht"), nt("n2")]);
    expect((await lesen(db, KN)).value.length).toBe(2);
  });
});
