// ============================================================
//  KV-DROITS A10 — FIN DU BALAYAGE KV (C.aud-droits, BALAYAGE-REGLES-KV.md §1 ;
//  mesure bancs/a2) : six clés que la session Mitarbeiter lisait ENTIÈRES
//  (state:dokumente et state:notifv2 ont leurs portes à elles, e16_01 et C15 E16 : hors lot).
//  ROUGE sans le lot (KVD_ROT=1) ; le geste réel de chaque écran reste vert :
//  la MA lit SA part, elle y ajoute ou y répond, rien d'autrui ne se perd.
//  Session REST, droits de PRODUCTION, interrupteurs MA « scharf ». DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, setzen, wert, als, lesen, aendern, KONTEN, ROT } from "./_basis.js";

let db;
const ANNA = KONTEN.anna.sub;
const ALT = {
  "app:stammdaten": { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" },
    { id: "jan-w1", name: "Jan Weber" }, { id: "jan-w2", name: "Jan Weber" }] },
  "chat:konv:d_x_anna-arndt__chef": { messages: [{ id: "m1", vonId: "chef", text: "Hallo Anna" }] },
  "chat:konv:d_x_bert-brandt__chef": { messages: [{ id: "m2", vonId: "chef", text: "Abmahnung Bert" }] },
  "state:chatindex": ["d_x_anna-arndt__chef", "d_x_bert-brandt__chef"],
  "file:fa": { name: "anna.pdf" }, "file:fb": { name: "bert-au.pdf" }, "file:fc": { name: "bert-lohn.pdf" },
  "state:fileindex": ["fa", "fb", { id: "fc", name: "Bert Lohn 10" }],
  "state:notifv2": [{ id: "n1", an: "ma:anna-a", titel: "Für Anna" }, { id: "n2", an: "ma:bert-b", titel: "Bert: Abmahnung" },
    { id: "n3", an: "dispo", titel: "Urlaub Bert" }, { id: "n4", an: "ma:*", titel: "Alle" }, { id: "n5", an: `konto:${ANNA}`, titel: "Konto Anna" }],
  "state:notifstatus": { "ma:anna-a": { n1: { g: 1 } }, "ma:bert-b": { n2: { g: 1 } }, "dispo:chefin": { n3: { g: 1 } } },
  "state:nichtkonformitaeten": [
    { id: "nk1", erfasstVon: "Anna Arndt", erfasstRolle: "mitarbeiter", beschreibung: "Leiter fehlt" },
    { id: "nk2", erfasstVon: "QM", beschreibung: "Sperrung", erklaerungen: [
      { id: "nk2-E01", maId: "anna-a", name: "Anna Arndt", frage: "Warum?" },
      { id: "nk2-E02", maId: "bert-b", name: "Bert Brandt", frage: "Alkohol?" },
      { id: "nk2-E03", maId: "jan-w2", name: "Jan Weber", frage: "Jan2 geheim" }] },
    { id: "nk3", erfasstVon: "Bert Brandt", erfasstRolle: "mitarbeiter", beschreibung: "Bert intern" }],
  "state:dokumentregister": [{ wurzel: "w1", titel: "Anna Beleg", versionen: [{ dateien: [{ dateiId: "file:fa" }] }] },
    { wurzel: "w2", titel: "Bert AU", versionen: [{ dateien: [{ dateiId: "file:fb" }] }] }],
  "state:dokumentregister_zeiger": [{ id: "z1", wurzel: "w1", ziel: "tankbelege" }, { id: "z2", wurzel: "w2", ziel: "akte" }],
};
const ids = (l) => (l || []).map((x) => (typeof x === "string" ? x : x.id));
beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state_ma_dateiautor (key, profil) values ('file:fa', $1), ('file:fn', $1)", [ANNA]);
}, 900000);
afterAll(async () => db && db.close());
const zurueck = () => setzen(db, ALT);

describe(`KV-DROITS A10 · balayage KV ${ROT ? "(monde SANS le lot)" : "(monde avec le lot)"}`, () => {
  it("ROUGE : la MA ne lit plus aucune des six clés ENTIÈRE (la ligne REST est cachée)", async () => {
    await zurueck();
    const sicht = await als(db, "anna", async () => (await db.query("select key from public.app_state where key = any($1)",
      [["state:chatindex", "state:fileindex", "state:notifstatus", "state:nichtkonformitaeten", "state:dokumentregister", "state:dokumentregister_zeiger"]])).rows.map((r) => r.key));
    expect(sicht).toEqual([]);
  });
  it("chatindex : ses fils seulement ; elle ouvre un fil neuf, celui de Bert reste", async () => {
    await zurueck();
    const s = await als(db, "anna", () => lesen(db, "state:chatindex"));
    expect(s.zeile).toBeNull();
    expect(s.teil).toEqual(["d_x_anna-arndt__chef"]);
    const c = await als(db, "anna", () => aendern(db, "state:chatindex", (v) => [...v, "d_y_anna-arndt__chef"]));
    expect(c).toBe("ok");
    expect(await wert(db, "state:chatindex")).toEqual(["d_x_anna-arndt__chef", "d_x_bert-brandt__chef", "d_y_anna-arndt__chef"]);
  });
  it("fileindex : ses pièces seulement (ni l'id ni le nom d'autrui) ; elle dépose, l'index garde tout", async () => {
    await zurueck();
    const s = await als(db, "anna", () => lesen(db, "state:fileindex"));
    expect(s.zeile).toBeNull();
    expect(ids(s.teil)).toEqual(["fa"]);
    const c = await als(db, "anna", () => aendern(db, "state:fileindex", (v) => [...v, "fn"]));
    expect(c).toBe("ok");
    expect(ids(await wert(db, "state:fileindex"))).toEqual(["fa", "fb", "fc", "fn"]);
  });
  it("notifstatus : sa sous-carte ; elle accuse, la carte de Bert et de la Dispo reste", async () => {
    await zurueck();
    const s = await als(db, "anna", () => lesen(db, "state:notifstatus"));
    expect(s.zeile).toBeNull();
    expect(s.teil).toEqual({ "ma:anna-a": { n1: { g: 1 } } });
    const c = await als(db, "anna", () => aendern(db, "state:notifstatus", (v) => ({ ...v, "ma:anna-a": { ...v["ma:anna-a"], n4: { g: 1 } } })));
    expect(c).toBe("ok");
    const w = await wert(db, "state:notifstatus");
    expect(Object.keys(w).sort()).toEqual(["dispo:chefin", "ma:anna-a", "ma:bert-b"]);
    expect(w["ma:anna-a"].n4).toEqual({ g: 1 });
  });
  it("nichtkonformitaeten : ses saisies et SA question — ni celle de Bert, ni l'écart de Bert ; elle répond, le reste demeure", async () => {
    await zurueck();
    const s = await als(db, "anna", () => lesen(db, "state:nichtkonformitaeten"));
    expect(s.zeile).toBeNull();
    expect(ids(s.teil)).toEqual(["nk1", "nk2"]);
    expect(ids(s.teil[1].erklaerungen)).toEqual(["nk2-E01"]);
    const c = await als(db, "anna", () => aendern(db, "state:nichtkonformitaeten", (v) => v.map((n) => n.id !== "nk2" ? n
      : { ...n, erklaerungen: n.erklaerungen.map((e) => ({ ...e, antwort: "Weil", antwortAm: "2026-11-07T08:00:00Z" })) })));
    expect(c).toBe("ok");
    const w = await wert(db, "state:nichtkonformitaeten");
    expect(ids(w)).toEqual(["nk1", "nk2", "nk3"]);
    expect(w[1].erklaerungen.map((e) => [e.id, e.antwort || null])).toEqual([["nk2-E01", "Weil"], ["nk2-E02", null], ["nk2-E03", null]]);
  });
  it("nichtkonformitaeten : un homonyme (Jan Weber, maId jan-w1) ne voit pas la question de l'autre Jan (maId jan-w2)", async () => {
    await zurueck();
    const s = await als(db, "jan1", () => lesen(db, "state:nichtkonformitaeten"));
    expect(ids(s.teil)).toEqual([]);
  });
  it("dokumentregister et zeiger : ses fiches et leurs liens seulement ; sa fiche neuve entre, celle de Bert reste", async () => {
    await zurueck();
    const r = await als(db, "anna", () => lesen(db, "state:dokumentregister"));
    const z = await als(db, "anna", () => lesen(db, "state:dokumentregister_zeiger"));
    expect([r.zeile, z.zeile]).toEqual([null, null]);
    expect(r.teil.map((f) => f.wurzel)).toEqual(["w1"]);
    expect(ids(z.teil)).toEqual(["z1"]);
    const c = await als(db, "anna", () => aendern(db, "state:dokumentregister",
      (v) => [...v, { wurzel: "w3", titel: "Anna neu", versionen: [{ dateien: [{ dateiId: "file:fn" }] }] }]));
    expect(c).toBe("ok");
    expect((await wert(db, "state:dokumentregister")).map((f) => f.wurzel).sort()).toEqual(["w1", "w2", "w3"]);
  });
  it("la Dispo lit toujours tout (QM : écarts ; Chefin : accusés)", async () => {
    await zurueck();
    const qm = await als(db, "qm", () => lesen(db, "state:nichtkonformitaeten"));
    expect(ids(qm.zeile)).toEqual(["nk1", "nk2", "nk3"]);
    const ch = await als(db, "chefin", () => lesen(db, "state:notifstatus"));
    expect(Object.keys(ch.zeile).sort()).toEqual(["dispo:chefin", "ma:anna-a", "ma:bert-b"]);
  });
});
