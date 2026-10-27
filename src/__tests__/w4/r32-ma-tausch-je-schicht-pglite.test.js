// ============================================================
//  R3.2 (27.10.2026) — UN SEUL ÉCHANGE OUVERT PAR SCHICHT, JUGÉ PAR LA BASE
//  (20261028020600, trg_15_app_state_ma_tausch). Le MA ne voit plus les
//  échanges de ses collègues (040770) : la règle du client
//  (SCHICHT_HAT_SCHON_ANTRAG) est tenue par le serveur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, eigenAendern } from "./_ma-schreiben.js";
import { schichtOrt } from "../../data/schichtTor.js";

const BERT_OFFEN = { id: "t-bert", typ: "tausch", mitarbeiterId: "bert-b", name: "Bert Brandt",
  schichtRef: "KW44-2026:1:2:bert-b", status: "beantragt" };
const anna = (ref, id = "t-anna") => ({ id, typ: "tausch", mitarbeiterId: "anna-a", name: "Anna Arndt",
  schichtRef: ref, status: "beantragt" });

let db;
beforeAll(async () => { db = await baseAufbauen(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

async function versuch(vorher, neu) {
  await setzen(db, "state:sonstige_antraege", { antraege: vorher, checkins: [] });
  return eigenAendern(db, "anna", "state:sonstige_antraege", (v) => ({ ...v, antraege: [...((v && v.antraege) || []), neu] }));   // R3.1 (040780) : la ligne est cachée au MA, il écrit SA part (kvEigen)
}

describe("R3.2 · trg_15_app_state_ma_tausch", () => {
  it("la clé SQL est celle de schichtOrt (objet, chaîne ':' et '_', illisible)", async () => {
    const refs = [{ weekTag: "KW44-2026", block: 1, tag: 2 }, { tagLabel: "KW44-2026", block: "03", tag: "4" },
      { schichtId: "KW44-2026:1:2:x" }, "KW44-2026:1:2:bert-b", "KW_44_1_2_p7", "kaputt", { weekTag: "W", block: "a", tag: 1 }, null];
    for (const r of refs) {
      const o = schichtOrt(r);
      const js = o ? `${o.weekTag}|${o.block}|${o.tag}` : null;
      const [{ k }] = (await db.query("select public.app_state_schicht_schluessel($1::jsonb) as k", [JSON.stringify(r)])).rows;
      expect(k, JSON.stringify(r)).toBe(js);
    }
  });

  it("un échange ouvert d'un collègue sur la même Schicht : refus 42501", async () => {
    const r = await versuch([BERT_OFFEN], anna({ weekTag: "KW44-2026", block: 1, tag: 2 }));
    expect(r.ok).toBe(false);
    expect(r.code).toBe("42501");
    expect(r.message).toMatch(/Für diese Schicht läuft schon ein Antrag/);
    expect((await lesen(db, "state:sonstige_antraege")).value.antraege.map((a) => a.id)).toEqual(["t-bert"]);
  });

  it("passe : échange clos, supprimé, autre Schicht, référence illisible", async () => {
    for (const [vorher, ref] of [
      [{ ...BERT_OFFEN, status: "abgelehnt" }, { weekTag: "KW44-2026", block: 1, tag: 2 }],
      [{ ...BERT_OFFEN, status: "entfallen" }, "KW44-2026:1:2:anna-a"],
      [{ ...BERT_OFFEN, geloescht: true }, "KW44-2026:1:2:anna-a"],
      [BERT_OFFEN, { weekTag: "KW44-2026", block: 1, tag: 3 }],
      [BERT_OFFEN, "kaputt"],
    ]) {
      const r = await versuch([vorher], anna(ref));
      expect(r, JSON.stringify([vorher.status, ref])).toEqual({ ok: true });
    }
  });

  it("un « genehmigt » non encore umgesetzt tient encore la Schicht (ANTRAG_ERLEDIGT)", async () => {
    const r = await versuch([{ ...BERT_OFFEN, status: "genehmigt" }], anna("KW44-2026:1:2:anna-a"));
    expect(r.code).toBe("42501");
  });

});
