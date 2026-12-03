// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — migration 20261028020500 :
//  app_state_probe. La sonde JOUE l'écriture avec les droits de la session
//  (RLS, trg_15/16/17) puis l'annule : rien n'est écrit, la version ne bouge
//  pas. C'est elle que la cascade de Baustelle interroge avant tout geste
//  (lib/baustelleCascade.js kaskadeVorpruefung) : plus d'état à moitié.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, U } from "./_ma-schreiben.js";
import { r32Base } from "./_r32.js";

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

async function probe(wer, key, wert, entfernen) {
  const claims = JSON.stringify({ sub: U[wer], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return (await db.query(entfernen ? "select public.app_state_probe($1, $2, $3) r" : "select public.app_state_probe($1, $2) r", entfernen ? [key, JSON.stringify(wert), entfernen] : [key, JSON.stringify(wert)])).rows[0].r; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

const LN = () => ({
  "KW43|0|1": { st: "geprueft", fileId: "f1", wer: "Anna" },
  "KW43|1|1": { st: "hochgeladen", quelle: "sakra", fileId: "f2", wer: "Bert" },
});
const TBZ = () => ({ "bl-a": { baustelleKey: "KW43|0", von: "LN" }, "bl-b": { baustelleKey: "KW43|1", von: "LN" } });

describe("app_state_probe — juger sans écrire", () => {
  it("la cascade de l'Einsatzleitung (retirer le LN du Kasten 0) : refusée — rien n'est écrit", async () => {
    await setzen(db, "state:ln", LN());
    const vor = await lesen(db, "state:ln");
    const rest = { ...LN() }; delete rest["KW43|0|1"];
    const urteil = await probe("einsatzleiter", "state:ln", rest);
    expect(urteil).not.toBe("ok");
    expect(urteil).toMatch(/^(projiziert|abgelehnt: )/);
    expect(await lesen(db, "state:ln")).toEqual(vor);
  });
  it("la même cascade par le LN-Management : ok — et toujours rien d'écrit", async () => {
    await setzen(db, "state:ln", LN());
    const vor = await lesen(db, "state:ln");
    const rest = { ...LN() }; delete rest["KW43|0|1"];
    // 28.10.2026 (EXT-19 · 3.5.4, Listen-Wache) : sans annonce, la perte est refusée ; la cascade sonde AVEC
    // les retraits qu'elle annoncera (app_state_probe à trois arguments, 20261030290000) → « ok ».
    expect(await probe("lnb", "state:ln", rest)).toMatch(/^abgelehnt: schrumpfen_verboten/);
    expect(await probe("lnb", "state:ln", rest, ["KW43|0|1"])).toBe("ok");
    expect(await probe("einsatzleiter", "state:ln", rest, ["KW43|0|1"])).not.toBe("ok");   // l'annonce ne relâche pas la part
    expect(await lesen(db, "state:ln")).toEqual(vor);
  });
  it("une écriture que la projection réduirait : « projiziert »", async () => {
    await setzen(db, "state:ln", LN());
    // le Postfach détache un fichier ET pose un contrôle : le détachement passerait seul
    const neu = { ...LN(), "KW43|1|1": { ...LN()["KW43|1|1"], fileId: null, freigegeben: true, st: "geprueft" } };
    expect(await probe("fuhrpark", "state:ln", neu)).toBe("projiziert");
  });
  it("hors de la matrice : « keine_zeile » (la RLS cache l'écriture)", async () => {
    await setzen(db, "state:ln", LN());
    expect(await probe("statistiker", "state:ln", {})).toBe("keine_zeile");
  });
  it("state:tankbelegzuordnung : la cascade du plan (retirer l'entrée du chantier) passe (phase 2, part plan)", async () => {
    await setzen(db, "state:tankbelegzuordnung", TBZ());
    const rest = { ...TBZ() }; delete rest["bl-a"];
    expect(await probe("einsatzleiter", "state:tankbelegzuordnung", rest)).toBe("ok");
    expect((await lesen(db, "state:tankbelegzuordnung")).value).toEqual(TBZ());
  });
  it("un JSON illisible : « abgelehnt »", async () => {
    await setzen(db, "state:ln", LN());
    const claims = JSON.stringify({ sub: U.lnb, role: "authenticated" });
    await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
    await db.exec("set role authenticated");
    try { expect((await db.query("select public.app_state_probe('state:ln', '{kaputt') r")).rows[0].r).toMatch(/^abgelehnt: /); }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  });
});
