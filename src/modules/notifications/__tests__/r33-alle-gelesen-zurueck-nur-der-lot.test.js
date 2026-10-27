// ============================================================
//  R33 · „ALLE-GELESEN ZURÜCKNEHMEN“ MACHTE EINZELN GELESENES WIEDER UNGELESEN.
//
//  Weg (Tabellen-Backend, Dispo-Profil, KV-Kopie `state:notifv2` wird wie im
//  Normalbetrieb mitgeschrieben):
//   1. Meldung A wird einzeln geöffnet → `gelesen_am` auf SEINER Tabellenzeile.
//   2. „Alle als gelesen markieren“ → die Tabelle markiert nur B.
//      `tables.markAlleGelesen` ruft für die Planungs-Hinweise zusätzlich
//      `kv.markAlleGelesen` — der liest aber die GANZE KV-Kopie, in der A
//      (Lesestatus liegt in der Tabelle, nicht im KV) noch ungelesen ist, und
//      gibt A und B als „Hinweis-Ids“ zurück. Der Lot im Verlauf nennt so
//      [B, A, B].
//   3. „Alle-gelesen zurücknehmen“ setzt alle Nicht-Hinweis-Ids des Lots in
//      der Tabelle auf ungelesen — also auch A, die der Benutzer VOR dem Klick
//      selbst gelesen hatte. Badge steigt, Toast meldet „3 wieder ungelesen“.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// ---- Ein minimaler Supabase-Ersatz: nur die Tabelle `notifications`. ----
const ZEILEN = [];
const UID = "u-lohn-1";
function abfrage(patch) {
  const filter = [];
  const q = {
    eq(k, v) { filter.push((z) => z[k] === v); return q; },
    is(k, v) { filter.push((z) => (z[k] ?? null) === v); return q; },
    in(k, vs) { filter.push((z) => vs.includes(z[k])); return q; },
    neq(k, v) { filter.push((z) => z[k] !== v); return q; },
    _run() {
      const treffer = ZEILEN.filter((z) => z.empfaenger_id === UID && filter.every((f) => f(z)));
      if (patch) for (const z of treffer) Object.assign(z, patch);
      return { data: treffer.map((z) => ({ ...z })), error: null };
    },
    select() { return Promise.resolve(q._run()); },
    then(res, rej) { return Promise.resolve(q._run()).then(res, rej); },
  };
  return q;
}
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: UID } } } }) },
    from: () => ({ update: (patch) => abfrage(patch) }),
  },
}));

const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { _tablesBackend, KV_NOTIF_V2_KEY } = await import("../repository.js");

const WHO = { art: "dispo", drole: "lohn" };
const meldung = (id) => ({ id, an: "dispo:lohn", typ: "lohn_info", prioritaet: "wichtig",
  titel: "Meldung " + id, text: "", created_at: "2026-10-27T08:00:00.000Z" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Lohnbuchhaltung", rolle: "lohn" });
  ZEILEN.length = 0;
  // Die Tabelle: A schon einzeln gelesen, B ungelesen.
  ZEILEN.push({ quelle_id: "A", an: "dispo:lohn", empfaenger_id: UID, gelesen_am: "2026-10-27T09:00:00.000Z", zurueckgezogen_am: null });
  ZEILEN.push({ quelle_id: "B", an: "dispo:lohn", empfaenger_id: UID, gelesen_am: null, zurueckgezogen_am: null });
  // Die mitgeschriebene KV-Kopie kennt beide — ohne Lesestatus.
  await sSet(KV_NOTIF_V2_KEY, [meldung("A"), meldung("B")]);
});
afterEach(() => { setVerlaufAkteur(null); });

describe("R33 · Tabellen-Backend: der Lot von „Alle als gelesen“ nennt nur, was er markiert hat", () => {
  it("Zurücknehmen macht NUR B wieder ungelesen — A war vorher schon gelesen", async () => {
    await _tablesBackend.markAlleGelesen(WHO);
    expect(ZEILEN.find((z) => z.quelle_id === "B").gelesen_am, "B wird markiert").toBeTruthy();

    const r = await _tablesBackend.letzteLesemarkierungZuruecknehmen(WHO, { grund: "versehentlich" });
    expect(ZEILEN.find((z) => z.quelle_id === "B").gelesen_am, "B ist zurück auf ungelesen").toBeNull();
    expect(ZEILEN.find((z) => z.quelle_id === "A").gelesen_am,
      "A war vor dem Klick gelesen und bleibt gelesen").toBe("2026-10-27T09:00:00.000Z");
    expect(r.anzahl, "der Toast nennt genau eine Meldung").toBe(1);
  });
});

// R33 · Etappe 3 — die Glocke bietet „↩ Alle-gelesen zurücknehmen“ nur an,
// solange dieser Lot offen ist (lesemarkierungOffen.js liest dasselbe Journal).
describe("R33 · E3 · die Glocke sieht, ob es etwas zurückzunehmen gibt", () => {
  it("vor dem Klick nein, danach ja, nach dem Zurücknehmen wieder nein", async () => {
    const { lesemarkierungAbfrage } = await import("../lesemarkierungOffen.js");
    const offen = () => lesemarkierungAbfrage(WHO, true).queryFn();
    expect(await offen()).toBe(false);
    await _tablesBackend.markAlleGelesen(WHO);
    expect(await offen()).toBe(true);
    await _tablesBackend.letzteLesemarkierungZuruecknehmen(WHO, { grund: "versehentlich" });
    expect(await offen()).toBe(false);
  });
});
