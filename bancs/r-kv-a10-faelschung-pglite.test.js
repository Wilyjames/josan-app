// ============================================================
//  RELECTURE C.aud-droits — kv-droits-a10 (20261108100300) : la MA FORGE ou RETIRE ce qu'elle
//  ne voit pas, clé par clé. Oracle : rien d'autrui ne change (valeur mot pour mot), quelle que
//  soit la voie (part ou REST). Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, setzen, wert, als, lesen, aendern, rest, teil, code, KONTEN } from "./_basis.js";

let db;
const ANNA = KONTEN.anna.sub;
const ALT = {
  "app:stammdaten": { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] },
  "chat:konv:d_x_anna-arndt__chef": { messages: [{ id: "m1", vonId: "chef", text: "Hallo Anna" }] },
  "chat:konv:d_x_bert-brandt__chef": { messages: [{ id: "m2", vonId: "chef", text: "Bert" }] },
  "state:chatindex": ["d_x_anna-arndt__chef", "d_x_bert-brandt__chef"],
  "file:fa": { name: "anna.pdf" }, "file:fb": { name: "bert-au.pdf" }, "file:fc": { name: "bert-lohn.pdf" },
  "state:fileindex": ["fa", "fb", { id: "fc", name: "Bert Lohn 10" }],
  "state:notifstatus": { "ma:anna-a": { n1: { g: 1 } }, "ma:bert-b": { n2: { g: 1 } }, "dispo:chefin": { n3: { g: 1 } } },
  "state:nichtkonformitaeten": [
    { id: "nk1", erfasstVon: "Anna Arndt", erfasstRolle: "mitarbeiter", beschreibung: "Leiter fehlt" },
    { id: "nk3", erfasstVon: "Bert Brandt", erfasstRolle: "mitarbeiter", beschreibung: "Bert intern" }],
  "state:dokumentregister": [{ wurzel: "w1", titel: "Anna Beleg", versionen: [{ dateien: [{ dateiId: "file:fa" }] }] },
    { wurzel: "w2", titel: "Bert AU", versionen: [{ dateien: [{ dateiId: "file:fb" }] }] }],
  "state:dokumentregister_zeiger": [{ id: "z1", wurzel: "w1", ziel: "tankbelege" }, { id: "z2", wurzel: "w2", ziel: "akte" }],
};
const zurueck = () => setzen(db, ALT);
const ids = (l) => (l || []).map((x) => (typeof x === "string" ? x : x.id || x.wurzel));
beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state_ma_dateiautor (key, profil) values ('file:fa', $1)", [ANNA]);
}, 900000);
afterAll(async () => db && db.close());

// les deux voies : la part (comme kvEigen.js) et l'upsert REST direct
async function beide(key, neu) {
  const t = await als(db, "anna", () => code(teil(db, key, neu)));
  const nachTeil = await wert(db, key);
  await zurueck();
  const r = await als(db, "anna", () => rest(db, key, neu));
  const nachRest = await wert(db, key);
  await zurueck();
  return { t, r, nachTeil, nachRest };
}

it("chatindex : la MA envoie [] puis l'id du fil de Bert — le fil de Bert reste, une seule fois", async () => {
  await zurueck();
  for (const neu of [[], ["d_x_bert-brandt__chef"], ["d_x_anna-arndt__chef", "d_x_bert-brandt__chef", "d_x_bert-brandt__chef"]]) {
    const x = await beide("state:chatindex", neu);
    for (const w of [x.nachTeil, x.nachRest]) expect(w.filter((i) => i === "d_x_bert-brandt__chef").length, JSON.stringify([neu, x])).toBe(1);
  }
});
it("fileindex : la MA forge {id:'fc'} renommé et retire 'fb' — l'objet de Bert reste mot pour mot", async () => {
  await zurueck();
  const x = await beide("state:fileindex", ["fa", { id: "fc", name: "gefälscht" }]);
  for (const w of [x.nachTeil, x.nachRest]) {
    expect(w, JSON.stringify(x)).toContainEqual({ id: "fc", name: "Bert Lohn 10" });
    expect(w).toContain("fb");
    expect(w.filter((i) => (typeof i === "string" ? i : i.id) === "fc").length).toBe(1);
  }
});
it("notifstatus : la MA forge la sous-carte de Bert et retire celle de la Dispo — rien ne change chez eux", async () => {
  await zurueck();
  const x = await beide("state:notifstatus", { "ma:anna-a": { n1: { g: 1 } }, "ma:bert-b": { n2: { g: 0 }, nX: { g: 1 } } });
  for (const w of [x.nachTeil, x.nachRest]) {
    expect(w["ma:bert-b"], JSON.stringify(x)).toEqual({ n2: { g: 1 } });
    expect(w["dispo:chefin"]).toEqual({ n3: { g: 1 } });
  }
});
it("nichtkonformitaeten : la MA forge nk3 (Bert) avec le même id — l'écart de Bert reste mot pour mot", async () => {
  await zurueck();
  const x = await beide("state:nichtkonformitaeten", [ALT["state:nichtkonformitaeten"][0],
    { id: "nk3", erfasstVon: "Anna Arndt", erfasstRolle: "mitarbeiter", beschreibung: "überschrieben" }]);
  for (const w of [x.nachTeil, x.nachRest]) expect(w.find((n) => n.id === "nk3"), JSON.stringify(x)).toEqual(ALT["state:nichtkonformitaeten"][1]);
});
it("dokumentregister : la MA forge la fiche w2 (Bert) — la fiche de Bert reste mot pour mot", async () => {
  await zurueck();
  const x = await beide("state:dokumentregister", [ALT["state:dokumentregister"][0],
    { wurzel: "w2", titel: "überschrieben", versionen: [{ dateien: [{ dateiId: "file:fa" }] }] }]);
  for (const w of [x.nachTeil, x.nachRest]) expect(w.filter((f) => f.wurzel === "w2"), JSON.stringify(x)).toEqual([ALT["state:dokumentregister"][1]]);
});
it("dokumentregister_zeiger : la MA retire z2 et forge z2 vers sa fiche — le lien de Bert reste", async () => {
  await zurueck();
  const x = await beide("state:dokumentregister_zeiger", [{ id: "z1", wurzel: "w1", ziel: "tankbelege" }, { id: "z2", wurzel: "w1", ziel: "x" }]);
  for (const w of [x.nachTeil, x.nachRest]) expect(w.filter((z) => z.id === "z2"), JSON.stringify(x)).toEqual([ALT["state:dokumentregister_zeiger"][1]]);
});
it("lecture : par aucune voie la MA ne lit le fil, la pièce ou l'écart de Bert", async () => {
  await zurueck();
  const s = await als(db, "anna", async () => {
    const out = {};
    for (const k of ["state:chatindex", "state:fileindex", "state:notifstatus", "state:nichtkonformitaeten", "state:dokumentregister", "state:dokumentregister_zeiger"])
      out[k] = JSON.stringify(await lesen(db, k));
    return out;
  });
  const alles = Object.values(s).join(" ");
  for (const fremd of ["bert-brandt", "Bert Lohn", "ma:bert-b", "Bert intern", "Bert AU", "\"w2\"", "dispo:chefin"]) expect(alles, fremd).not.toContain(fremd);
});
