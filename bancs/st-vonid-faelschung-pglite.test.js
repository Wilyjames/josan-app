// C.aud-droits (audit ma-chat-plus t-1, NON livré) : un MA ne peut pas AJOUTER un message au nom d'un autre (vonId).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, aendern } from "./_ma-schreiben.js";
let db;
beforeAll(async () => { db = await baseAufbauen(); }, 300000);
afterAll(async () => { if (db) await db.close(); });
describe("vonId", () => {
  it("ajouter un message vonId=bert-b : refusé ; le sien : accepté", async () => {
    const K = "chat:konv:s_kw43_b0_t1";
    await setzen(db, K, { messages: [{ id: "c-1", vonId: "anna-a", text: "Hallo", gelesenVon: [] }] });
    const faux = await aendern(db, "anna", K, (k) => ({ ...k, messages: [...k.messages, { id: "c-9", vonId: "bert-b", text: "faux", gelesenVon: [] }] }));
    const neu = await aendern(db, "anna", "chat:konv:a_lohn_anna-arndt", () => ({ messages: [{ id: "c-8", vonId: "bert-b", text: "faux", gelesenVon: [] }] }));
    const echt = await aendern(db, "anna", K, (k) => ({ ...k, messages: [...k.messages, { id: "c-2", vonId: "anna-a", text: "echt", gelesenVon: [] }] }));
    process.stderr.write("VONID " + JSON.stringify([faux, neu, echt]).slice(0, 600) + "\n");
    expect(faux.ok).toBe(false); expect(neu.ok).toBe(false); expect(echt.ok).toBe(true);
  });
});
