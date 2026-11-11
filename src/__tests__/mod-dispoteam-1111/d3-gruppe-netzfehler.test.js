// ============================================================
//  11.11.2026 · AUDIT dispoteam · D3 — « Ganzes Team » übersteht einen Netzfehler.
//
//  VORHER : (a) kam der Tab zurück, während das Netz noch fehlte, schlug die Lesung fehl,
//  `lesen` gab null und der Speicher wurde GELEERT — der Faden verschwand, die Pastille
//  fiel auf 0 ; (b) scheiterte nach einer geglückten Lesung nur der Vermerk « zugestellt »,
//  WARF gruppeLaden — nach einem geglückten Senden hieß es « nicht gesendet », der Entwurf
//  blieb stehen und ein zweiter Versuch schrieb die Nachricht doppelt (neue Id).
//  JETZT : ein Lesefehler lässt stehen, was der Tab hat ; der Vermerk ist best-effort.
//  Kein Mitglied (der Server antwortet null, OHNE Fehler) : weiterhin leer — kein Recht mehr.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const s = vi.hoisted(() => ({ antworten: [], rufe: [] }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (name, args) => { s.rufe.push([name, args]); const f = s.antworten.shift(); return f ? f(name, args) : { data: null, error: { message: "unerwarteter Ruf " + name } }; } },
}));

import { setDemo } from "../../lib/storage.js";
import { gruppeLaden, gruppeJetzt, gruppeLeeren } from "../../modules/dispoteam/gruppeSpeicher.js";
import { _gruppeSeitZuruecksetzen } from "../../modules/chat/gruppeSeit.js";

const ich = { email: "ada@beispiel.test", id: "k-ada", name: "Ada Beispiel" };
const MITGLIEDER = [{ id: "k-ada", email: "ada@beispiel.test", name: "Ada Beispiel", drole: "dispo" }, { id: "k-bo", email: "bo@beispiel.test", name: "Bo Muster", drole: "dispo" }];
const n = (id, ts) => ({ id, von: "k-bo", ts, inhalt: { text: "Text " + id } });
const voll = (nachrichten, vermerke) => () => ({ data: { nachrichten, vermerke, reaktionen: [], mitglieder: MITGLIEDER, stumm: false, stand: "2026-11-10T10:00:00Z" }, error: null });
const netzAus = () => ({ data: null, error: { message: "TypeError: Failed to fetch" } });
const ids = () => gruppeJetzt().nachrichten.map((m) => m.id);

beforeEach(() => {
  setDemo(false); s.antworten = []; s.rufe = []; _gruppeSeitZuruecksetzen(); gruppeLeeren();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe("dispoteam D3 · die Gruppe im Speicher des Tabs und das Netz", () => {
  it("(a) ein Lesefehler nach einer guten Lesung leert den Faden NICHT", async () => {
    s.antworten = [voll([n("n1", "2026-11-10T09:00:00Z")], [{ n: "n1", p: "k-ada", z: "2026-11-10T09:00:05Z", g: null }])];
    await gruppeLaden(ich, {});
    expect(ids()).toEqual(["n1"]);
    s.antworten = [netzAus];
    await gruppeLaden();
    expect(gruppeJetzt().bereit).toBe(true);
    expect(ids()).toEqual(["n1"]);
    expect(gruppeJetzt().mitglieder.length).toBe(2);
  });

  it("(b) scheitert nur der Vermerk « zugestellt », wirft gruppeLaden nicht und die neue Nachricht steht da", async () => {
    s.antworten = [voll([n("n1", "2026-11-10T09:00:00Z"), n("n2", "2026-11-10T09:30:00Z")], [{ n: "n1", p: "k-ada", z: "2026-11-10T09:00:05Z", g: null }]), netzAus];
    await expect(gruppeLaden(ich, {})).resolves.toBeTruthy();
    expect(s.rufe.map((r) => r[0])).toContain("dispo_gruppe_vermerken");
    expect(ids()).toEqual(["n1", "n2"]);
  });

  it("(b') der Vermerk gelingt, die Lesung danach scheitert : der Faden von vorher bleibt", async () => {
    s.antworten = [voll([n("n1", "2026-11-10T09:00:00Z")], []), () => ({ data: null, error: null }), netzAus];
    await expect(gruppeLaden(ich, {})).resolves.toBeTruthy();
    expect(ids()).toEqual(["n1"]);
  });

  it("kein Mitglied mehr (null OHNE Fehler) : der Speicher wird geleert, wie bisher", async () => {
    s.antworten = [voll([n("n1", "2026-11-10T09:00:00Z")], [{ n: "n1", p: "k-ada", z: "2026-11-10T09:00:05Z", g: null }])];
    await gruppeLaden(ich, {});
    s.antworten = [() => ({ data: null, error: null })];
    await gruppeLaden();
    expect(gruppeJetzt().bereit).toBe(false);
    expect(ids()).toEqual([]);
  });

  it("ein Lesefehler OHNE vorherige Lesung : leer und nicht bereit (nichts erfunden)", async () => {
    s.antworten = [netzAus];
    await gruppeLaden(ich, {});
    expect(gruppeJetzt().bereit).toBe(false);
  });
});
