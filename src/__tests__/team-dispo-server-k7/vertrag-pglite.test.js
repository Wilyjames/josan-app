// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — y6dp, BANC DE CONTRAT (C.rel-k4, a6ww 8) :
//  les formes RÉELLES des réponses que KOMM lit, sous un vrai Postgres
//  (PGlite), monde team-t2k (pas de monde komm). Les clés attendues viennent
//  de _vertrag.js (exporté pour KOMM). Champ renommé, ajouté ou retiré = rouge.
//  ① team_gruppen_meine : ungelesen, letzte.wer, letzte.mein
//  ② le fil du groupe Dispo : Erinnerung (sichtbarAb, dringend, erledigt), Frage (antworten), Aufgabe (faellig)
//  ③ dispo_status_lesen : { id, wer, status { text, emoji, bis } }
//  Les types aussi (nombre, booléen, chaîne). Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import * as V from "./_vertrag.js";

let db;
const keys = (o) => Object.keys(o).sort();
const r = async (wer, sql, p = []) => (await als(db, wer, async () => (await eins(db, sql, p)).r));

beforeAll(async () => {
  db = await weltAufbauen();
  const g = await r("tom", "select public.team_gruppe_anlegen('Vertrag', 'allgemein', $1) r", [[KONTEN.eva.sub]]);
  await als(db, "tom", () => db.query("select public.team_gruppe_senden($1, 'tom_vt_0001', 'Hallo Gruppe')", [g]));
  const s = (wer, id, inh) => als(db, wer, () => db.query("select public.dispo_gruppe_senden($1, $2::jsonb)", [id, JSON.stringify(inh)]));
  await s("tom", "vt-er", { art: "erinnerung", text: "Stundenzettel", sichtbarAb: "2026-11-13T09:00:00Z", dringend: true });
  await s("eva", "vt-fr", { art: "frage", text: "Wer fährt?", antworten: ["Ich", "Du"] });
  await s("tom", "vt-au", { art: "aufgabe", titel: "Tor 3 prüfen", faellig: "2026-11-13" });
  await als(db, "tom", () => db.query("select public.dispo_status_setzen('Auf der Baustelle', '🚧', '2099-01-01T00:00:00Z')"));
}, 600000);
afterAll(async () => { await db?.close(); });

describe("contrat des réponses lues par KOMM", () => {
  it("① team_gruppen_meine", async () => {
    const m = await r("eva", "select public.team_gruppen_meine() r");
    expect(keys(m)).toEqual([...V.GRUPPEN_MEINE]);
    const z = m.gruppen.find((x) => x.name === "Vertrag");
    expect(keys(z)).toEqual([...V.GRUPPE_ZEILE]);
    expect(keys(z.letzte)).toEqual([...V.GRUPPE_LETZTE]);
    expect(z).toMatchObject({ ungelesen: 1, offen: 0, letzte: { wer: "Tom Leiter", mein: false, text: "Hallo Gruppe" } });
    expect(typeof z.ungelesen).toBe("number");
    expect(typeof z.letzte.mein).toBe("boolean");
  });

  it("② le fil du groupe Dispo : Erinnerung, Frage, Aufgabe", async () => {
    const n = (await r("eva", "select public.dispo_gruppe_lesen() r")).nachrichten;
    const er = n.find((x) => x.id === "vt-er"), fr = n.find((x) => x.id === "vt-fr"), au = n.find((x) => x.id === "vt-au");
    expect(keys(er)).toEqual([...V.FADEN_NACHRICHT_ERINNERUNG]);
    expect(keys(fr)).toEqual([...V.FADEN_NACHRICHT]);
    expect(keys(er.inhalt)).toEqual([...V.FADEN_INHALT.erinnerung]);
    expect(keys(fr.inhalt)).toEqual([...V.FADEN_INHALT.frage]);
    expect(keys(au.inhalt)).toEqual([...V.FADEN_INHALT.aufgabe]);
    expect(er).toMatchObject({ erledigt: false, inhalt: { art: "erinnerung", sichtbarAb: "2026-11-13T09:00:00.000Z", dringend: true } });
    expect(fr.inhalt.antworten).toEqual(["Ich", "Du"]);
    expect(au.inhalt).toMatchObject({ art: "aufgabe", faellig: "2026-11-13" });
  });

  it("③ dispo_status_lesen", async () => {
    const l = await r("eva", "select public.dispo_status_lesen() r");
    expect(l).toHaveLength(1);
    expect(keys(l[0])).toEqual([...V.STATUS_ZEILE]);
    expect(keys(l[0].status)).toEqual([...V.STATUS_STATUS]);
    expect(l[0]).toMatchObject({ id: KONTEN.tom.sub, wer: "Tom", status: { text: "Auf der Baustelle", emoji: "🚧" } });
  });
});

describe("mutant (tué) : un champ renommé casse le contrat", () => {
  it("V1 « ungelesen » renommé « neu » dans team_gruppen_meine : les clés ne sont plus celles du contrat", async () => {
    const def = (await eins(db, "select pg_get_functiondef('public.team_gruppen_meine()'::regprocedure) as d")).d;
    expect(def).toContain("'ungelesen', (select count(*)");
    await db.exec("begin");
    try {
      await db.exec(def.replace("'ungelesen', (select count(*)", "'neu', (select count(*)"));
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.eva.sub, role: "authenticated" })]);
      const m = (await eins(db, "select public.team_gruppen_meine() r")).r;
      expect(keys(m.gruppen[0])).not.toEqual([...V.GRUPPE_ZEILE]);
    } finally { await db.exec("rollback"); }
  });
});
