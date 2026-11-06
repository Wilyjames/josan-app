// AUDIT-DOKUMENTE LN (prod a1f95e4a4) — banc de CONSTAT, attendu ROUGE tant que non corrigé.
// S1 (20261103180000) met state:sakrakanal, state:lnklaerung et state:lnanfragen en « offen » dans
// la liste blanche de lecture MA : la session Mitarbeiter lit la valeur ENTIÈRE. Le tri « ce qui
// me regarde » (kanal.js#nachrichtenFuerLeser, lnAnfrageRepository.fuerMitarbeiter) n'est fait
// qu'à l'écran : un GET REST rend le message adressé à un AUTRE Sakra, la Klärung interne
// LN-Management ↔ Einsatzleitung d'un autre chantier, et la réclamation adressée à un autre.
// Données inventées. PGlite + toutes les migrations (helper w4/_ma-schreiben.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, U } from "../w4/_ma-schreiben.js";

let db;
async function liestRoh(wer, key) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: "mitarbeiter", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
    return r ? r.value : "";
  } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "state:sakrakanal", { messages: [
    { id: "k-1", text: "AN-BERT-PRIVAT: deine Abmahnung liegt im Büro", vonName: "Rita LNB", vonRolle: "lnb",
      an: { id: "bert-b", name: "Bert Brandt" }, dateien: ["f-abmahnung-bert"], ts: "2026-10-20T08:00:00Z", gelesenVon: [] },
  ] });
  await setzen(db, "state:lnklaerung", [
    { id: "kl-1", ref: { weekTag: "KW43", bi: 4, tag: 2 }, status: "offen",
      frage: "KLAERUNG-INTERN: Bert war laut Kunde erst 10:30 da — Stunden kürzen?", von: "Rita LNB" },
  ]);
  await setzen(db, "state:lnanfragen", [
    { id: "a-1", key: "KW43|4|box", titel: "ANFRAGE-FREMD Baustelle Z", empfaenger: [{ id: "bert-b", name: "Bert Brandt" }], status: "offen" },
  ]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("la MA Anna ne lit pas ce qui est adressé à Bert / au bureau", () => {
  it("contrôle : le compte Dispo lit le canal", async () => {
    // (lecture service) la valeur est bien là
    expect((await db.query("select value from public.app_state where key='state:sakrakanal'")).rows[0].value).toContain("AN-BERT-PRIVAT");
  });
  it("① state:sakrakanal : le message adressé nommément à Bert", async () => {
    expect(await liestRoh("anna", "state:sakrakanal"), "Anna lit le message privé de Bert").not.toContain("AN-BERT-PRIVAT");
  });
  it("② state:lnklaerung : la Klärung interne d'un chantier où Anna n'est pas", async () => {
    expect(await liestRoh("anna", "state:lnklaerung"), "Anna lit la Klärung interne").not.toContain("KLAERUNG-INTERN");
  });
  it("③ state:lnanfragen : la réclamation adressée à Bert", async () => {
    expect(await liestRoh("anna", "state:lnanfragen"), "Anna lit l'Anfrage de Bert").not.toContain("ANFRAGE-FREMD");
  });
  it("conforme attendu : state:ln_postfach (bureau) n'est pas lisible par la MA", async () => {
    await setzen(db, "state:ln_postfach", { kwAbschluesse: [{ id: "kwa:2026-KW43:x", kw: "2026-KW43", POSTFACH: "INTERN" }] });
    expect(await liestRoh("anna", "state:ln_postfach")).not.toContain("INTERN");
  });
});
