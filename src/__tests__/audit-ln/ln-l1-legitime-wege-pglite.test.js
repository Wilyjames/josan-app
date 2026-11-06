// LAUF 4 · lot ln-l123 · L-1 — les chemins LÉGITIMES de l'écran MA restent verts
// sous la garde de contenu state:ln (20261107192500) : dépôt, correction après refus
// (le compteur survit), remplacement de son propre fichier, retrait d'un dépôt ouvert ;
// et la garde refuse le retrait d'un refus. La Dispo n'est pas jugée par cette garde.
// Données inventées. PGlite + toutes les migrations (helper w4/_ma-schreiben.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern } from "../w4/_ma-schreiben.js";

let db;
const zelle = (name, id) => ["Sakra", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW43", monday: "2026-10-19T00:00:00.000Z",
  blocks: [
    { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [],
      p: [[zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"),
        zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), leer(), leer()]] },
  ],
};
const K = "state:ln";
const hoch = (fid, extra = {}) => ({ st: "hochgeladen", wer: "Anna Arndt", fileId: fid, quelle: "sakra", ...extra });

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "plan:week:KW43", WOCHE);
  await setzen(db, K, {
    "KW43|0|0": { st: "abgelehnt", wer: "Anna Arndt", fileId: "f-x", anzahlAblehnungen: 1, motiv: "Unleserlich", pruefer: "Rita LNB" },
    "KW43|0|1": hoch("f-1"),
    "KW43|0|2": { st: "abgelehnt", wer: "Anna Arndt", fileId: "f-y", anzahlAblehnungen: 2 },
  });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const setze = (key, rec) => aendern(db, "anna", K, (m) => ({ ...(m || {}), [key]: rec }), {});
const ohne = (key) => aendern(db, "anna", K, (m) => { const n = { ...(m || {}) }; delete n[key]; return n; }, {});

describe("state:ln · la MA garde ses gestes", () => {
  it("correction après refus : le dépôt passe et le compteur de refus survit (S-085)", async () => {
    const r = await setze("KW43|0|0", hoch("f-neu", { anzahlAblehnungen: 1 }));
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const v = (await lesen(db, K)).value["KW43|0|0"];
    expect(v.st).toBe("hochgeladen");
    expect(v.anzahlAblehnungen).toBe(1);
  });
  it("un ancien client qui oublie le compteur : le serveur le remet, le dépôt passe", async () => {
    await setzen(db, K, { ...(await lesen(db, K)).value, "KW43|0|3": { st: "abgelehnt", wer: "Anna Arndt", fileId: "f-z", anzahlAblehnungen: 3 } });
    const r = await setze("KW43|0|3", hoch("f-z2"));
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect((await lesen(db, K)).value["KW43|0|3"].anzahlAblehnungen).toBe(3);
  });
  it("un compteur posé par la MA sur un premier dépôt ne s'écrit pas", async () => {
    const r = await setze("KW43|0|4", hoch("f-4", { anzahlAblehnungen: 0 }));
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect((await lesen(db, K)).value["KW43|0|4"]).not.toHaveProperty("anzahlAblehnungen");
  });
  it("remplacer son propre fichier encore non jugé passe", async () => {
    const r = await setze("KW43|0|1", hoch("f-1b"));
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect((await lesen(db, K)).value["KW43|0|1"].fileId).toBe("f-1b");
  });
  it("retirer un dépôt ouvert (hochgeladen) passe", async () => {
    const r = await ohne("KW43|0|1");
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect((await lesen(db, K)).value).not.toHaveProperty("KW43|0|1");
  });
  it("retirer un refus est refusé (il se corrige)", async () => {
    const r = await ohne("KW43|0|2");
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect((await lesen(db, K)).value["KW43|0|2"].st).toBe("abgelehnt");
  });
  it("un autre statut que « hochgeladen » (whatsapp, sans pruefer) est refusé", async () => {
    const r = await setze("KW43|0|4", { st: "whatsapp", wer: "Anna Arndt", fileId: "f-4" });
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect((await lesen(db, K)).value["KW43|0|4"].st).toBe("hochgeladen");
  });
  it("poser un pruefer sur son dépôt est refusé", async () => {
    const r = await setze("KW43|0|4", hoch("f-4", { pruefer: "Anna Arndt" }));
    expect(r.ok, JSON.stringify(r)).toBe(false);
  });
});
