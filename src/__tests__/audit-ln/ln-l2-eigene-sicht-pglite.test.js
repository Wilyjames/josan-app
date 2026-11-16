// LAUF 4 · lot ln-l123 · L-2 — ce que la MA GARDE sous la projection (20261107192600) :
// elle lit par sa part (app_state_eigen_lesen) le canal entier, ses messages, ceux qui la
// nomment ; ses Anfragen ; les Klärungen de sa Schicht. Elle écrit sur sa part (gelesenVon)
// sans toucher ce qu'elle ne voit pas. La Dispo lit toujours la ligne entière.
// Données inventées. PGlite + toutes les migrations (helper w4/_ma-schreiben.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, eigenLesen, aendern, U } from "../w4/_ma-schreiben.js";

let db;
const zelle = (name, id) => ["Sakra", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW43", monday: "2026-10-19T00:00:00.000Z",
  blocks: [
    { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [],
      p: [[leer(), leer(), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer(), leer()]] },
    { a: "Baustelle Z", rn: "", t: ["", "Z", "", "", "", "", ""], d: [], m: [],
      p: [[leer(), leer(), zelle("Bert Brandt", "bert-b"), leer(), leer(), leer(), leer()]] },
  ],
};
const msg = (id, extra) => ({ id, text: id, vonName: "Rita LNB", vonRolle: "lnb", ts: "2026-10-20T08:00:00Z", gelesenVon: [], ...extra });

async function liestRoh(wer, key) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: wer === "dispo" ? "einsatzleiter" : "mitarbeiter", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
    return r ? r.value : "";
  } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "plan:week:KW43", WOCHE);
  await setzen(db, "state:sakrakanal", { messages: [
    msg("k-alle"),
    msg("k-anna", { an: { id: "anna-a", name: "Anna Arndt" } }),
    msg("k-anna-name", { anListe: [{ name: "anna  arndt" }, { id: "carl-c", name: "Carl" }] }),
    msg("k-von-anna", { vonName: "Anna Arndt", vonId: "anna-a", vonRolle: "sakra", an: { id: "rita", name: "Rita LNB" } }),
    msg("k-bert", { an: { id: "bert-b", name: "Bert Brandt" } }),
  ] });
  await setzen(db, "state:lnklaerung", [
    { id: "kl-anna", ref: { weekTag: "KW43", bi: 0, tag: 2 }, status: "offen", frage: "KL-ANNA", von: "Rita LNB" },
    { id: "kl-bert", ref: { weekTag: "KW43", bi: 1, tag: 2 }, status: "offen", frage: "KL-BERT", von: "Rita LNB" },
  ]);
  await setzen(db, "state:lnanfragen", [
    { id: "a-anna", key: "KW43|0|box", titel: "A-ANNA", empfaenger: [{ id: "anna-a", name: "Anna Arndt" }], status: "offen" },
    { id: "a-bert", key: "KW43|1|box", titel: "A-BERT", empfaenger: [{ id: "bert-b", name: "Bert Brandt" }], status: "offen" },
  ]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("la MA lit sa part du canal, des Klärungen et des Anfragen", () => {
  it("canal : le message à tous, ceux qui la nomment (id ou nom), le sien — pas celui de Bert", async () => {
    const ids = (await eigenLesen(db, "anna", "state:sakrakanal")).value.messages.map((m) => m.id);
    expect(ids).toEqual(["k-alle", "k-anna", "k-anna-name", "k-von-anna"]);
  });
  it("Bert lit le sien et le message à tous, pas ceux d'Anna", async () => {
    const ids = (await eigenLesen(db, "bert", "state:sakrakanal")).value.messages.map((m) => m.id);
    expect(ids).toEqual(["k-alle", "k-bert"]);
  });
  it("Klärung : celle de sa Schicht seulement", async () => {
    expect((await eigenLesen(db, "anna", "state:lnklaerung")).value.map((k) => k.id)).toEqual(["kl-anna"]);
  });
  it("Anfragen : celles dont elle est destinataire", async () => {
    expect((await eigenLesen(db, "anna", "state:lnanfragen")).value.map((a) => a.id)).toEqual(["a-anna"]);
  });
  it("la Dispo lit toujours la ligne entière (et n'a pas de part)", async () => {
    for (const [k, mot] of [["state:sakrakanal", "k-bert"], ["state:lnklaerung", "KL-BERT"], ["state:lnanfragen", "A-BERT"]]) {
      expect(await liestRoh("dispo", k), k).toContain(mot);
      expect(await eigenLesen(db, "dispo", k), k).toBeNull();
    }
  });
  it("écrire sur sa part ne touche jamais ce qu'elle ne voit pas (l'écriture MA du canal reste refusée comme avant : pas de schreibregel)", async () => {
    const vor = (await lesen(db, "state:sakrakanal")).value;
    const r = await aendern(db, "anna", "state:sakrakanal", (v) => ({ ...v,
      messages: v.messages.map((m) => (m.id === "k-alle" ? { ...m, gelesenVon: [...(m.gelesenVon || []), "anna-a"] } : m)) }));
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect(r.code).toBe("42501");
    expect((await lesen(db, "state:sakrakanal")).value).toEqual(vor);
  });
});
