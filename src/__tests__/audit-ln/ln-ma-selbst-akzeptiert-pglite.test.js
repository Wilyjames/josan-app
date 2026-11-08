// AUDIT-DOKUMENTE LN (prod a1f95e4a4) — banc de CONSTAT, attendu ROUGE tant que non corrigé.
// state:ln : le Mitarbeiter écrit la clé « tag|bi|d » de SON Block-Tag (trg_15, schreibregel
// « karte/blocktag ») — mais RIEN au serveur ne juge le CONTENU de l'entrée : il peut s'accepter
// lui-même (st « geprueft »), effacer un refus et son compteur, ou rabattre un LN déjà accepté.
// Le client (lnRepository.einreichen) refuse ces gestes ; la porte REST/RPC, non.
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
      p: [[leer(), zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer()]] },
  ],
};
const K = "state:ln";
const AKZ = { st: "geprueft", wer: "Anna Arndt", fileId: "f-ok", pruefer: "Rita LNB", pruefTs: "2026-10-21T08:00:00Z" };
const ABG = { st: "abgelehnt", wer: "Anna Arndt", fileId: "f-x", anzahlAblehnungen: 2, motiv: "Unleserlich" };

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "plan:week:KW43", WOCHE);
  await setzen(db, K, { "KW43|0|2": AKZ, "KW43|0|3": ABG });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const refuse = (r, msg) => expect(r.ok, msg + " — " + JSON.stringify(r)).toBe(false);

describe("state:ln · la MA ne juge pas son propre Nachweis", () => {
  it("contrôle : son dépôt « hochgeladen » sur son Block-Tag passe", async () => {
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW43|0|1": { st: "hochgeladen", wer: "Anna Arndt", fileId: "f-1", quelle: "sakra" } }), {});
    expect(r.ok, JSON.stringify(r)).toBe(true);
  });
  it("① s'accepter soi-même (st geprueft) est refusé", async () => {
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW43|0|1": { st: "geprueft", wer: "Anna Arndt", fileId: "f-1", pruefer: "Anna Arndt" } }), {});
    const nachher = (await lesen(db, K)).value["KW43|0|1"];
    refuse(r, `auto-acceptation écrite au serveur : ${JSON.stringify(nachher)}`);
  });
  it("② rabattre un LN ACCEPTÉ en « hochgeladen » est refusé", async () => {
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW43|0|2": { st: "hochgeladen", wer: "Anna Arndt", fileId: "f-neu", quelle: "sakra" } }), {});
    refuse(r, `LN accepté écrasé : ${JSON.stringify((await lesen(db, K)).value["KW43|0|2"])}`);
  });
  it("③ effacer le compteur de refus (escalade S-085) est refusé", async () => {
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW43|0|3": { st: "hochgeladen", wer: "Anna Arndt", fileId: "f-y", quelle: "sakra" } }), {});
    const v = (await lesen(db, K)).value["KW43|0|3"];
    expect(r.ok && !(v && v.anzahlAblehnungen), `compteur de refus perdu : ${JSON.stringify(v)}`).toBe(false);
  });
});
