// ============================================================
//  MOD-RECHTE-1111 · ① « Alle Rechte » : zwei Haken kurz nacheinander.
//
//  Fehler : der Schirm merkte sich nur EIN Recht « unterwegs ». Haken A
//  (Antwort steht noch aus), dann Haken B → A war wieder frei, obwohl seine
//  Speicherung lief ; ein zweiter Tipp auf A schickte dieselbe Änderung noch
//  einmal. Und sobald A fertig war, wurde B frei, obwohl B noch lief.
//  Soll : jedes Recht bleibt gesperrt, bis SEINE Antwort da ist ; kein
//  doppelter Aufruf von rechte_setzen.
//  Kein Rechtewert der App wird hier gesetzt : erfundener Server im Speicher.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("./spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("./spiel.js")).josanWahlSpiel());

const { default: RechteMatrix } = await import("../../modules/rechte/RechteMatrix.jsx");
const { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { rollenMitRecht, rechteLaden } = await import("../../lib/rechte.js");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { rendern, anker, neuesSpiel, serverSpiel, kurz } = await import("./spiel.js");

const R = "teamleiter";
let server, props, A, B;
const haken = (k, recht) => anker(k, `recht.${recht}.${R}`);
const spiel = () => rendern(RechteMatrix, props);

beforeAll(() => { setRechteZeilen([]); setRechteKatalog(null); });
beforeEach(async () => {
  neuesSpiel();
  const zeilen = [];
  for (const e of rechteKatalog()) for (const d of rollenMitRecht(e.recht)) if (DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: DROLE_ZU_ROLLE[d], permission: e.recht });
  server = serverSpiel(zeilen, rechteKatalog().map((e) => ({ ...e })));
  expect(await rechteLaden(server.supabase)).toBe(true);
  props = { supabase: server.supabase, rolleStart: R, c15Scharf: [], toast: () => {} };
  // zwei Sonderrechte, die das Profil NICHT hat (zwei Haken zum Setzen)
  [A, B] = rechteKatalog().filter((e) => e.art === "sonder" && e.recht !== "rechte.write" && !rollenMitRecht(e.recht).includes(R)).map((e) => e.recht);
  expect(A && B, "zwei freie Sonderrechte").toBeTruthy();
});
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("MOD-RECHTE-1111 ① jedes Recht bleibt gesperrt, bis seine eigene Antwort da ist", () => {
  it("A unterwegs, dann B : A bleibt gesperrt (kein zweiter Aufruf möglich)", async () => {
    let k = spiel();
    expect(haken(k, A).props.disabled).toBe(false);
    const pa = haken(k, A).props.onChange({ target: { checked: true } });
    k = spiel();
    expect(haken(k, A).props.disabled, "A läuft").toBe(true);
    const pb = haken(k, B).props.onChange({ target: { checked: true } });
    k = spiel();
    expect(haken(k, B).props.disabled, "B läuft").toBe(true);
    expect(haken(k, A).props.disabled, "A läuft immer noch").toBe(true);
    server.rufe[0].antworten(); await pa; k = spiel();
    expect(haken(k, A).props.disabled, "A ist fertig").toBe(false);
    expect(haken(k, A).props.checked, "A ist gesetzt").toBe(true);
    expect(haken(k, B).props.disabled, "B läuft noch, obwohl A fertig ist").toBe(true);
    server.rufe[1].antworten(); await pb; k = spiel();
    expect(haken(k, B).props.disabled).toBe(false);
    expect(haken(k, B).props.checked).toBe(true);
    expect(server.rufe.map((r) => r.aenderungen.map((a) => a.recht).join()), "genau ein Aufruf je Haken").toEqual([A, B]);
  });

  it("ein Fehler gibt den Haken wieder frei, der Stand bleibt der alte", async () => {
    let k = spiel();
    const pa = haken(k, A).props.onChange({ target: { checked: true } });
    await kurz(); server.rufe[0].antworten("Die letzte Rolle eines Rechts lässt sich nicht entfernen (x)."); await pa;
    k = spiel();
    expect(haken(k, A).props.disabled).toBe(false);
    expect(haken(k, A).props.checked).toBe(false);
  });
});
