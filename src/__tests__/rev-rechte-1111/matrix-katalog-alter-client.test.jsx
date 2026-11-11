// ============================================================
//  REV-RECHTE-1111 · « Alle Rechte » : eine späte Antwort des ALTEN Clients
//  (supabase gewechselt, Schirm verlassen) überschreibt den Katalog nicht mehr.
//  Fehler : kein « weg »-Schutz im Effekt — die zuletzt ANKOMMENDE Antwort gewann.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("../mod-rechte-1111/spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("../mod-rechte-1111/spiel.js")).josanWahlSpiel());

const { default: RechteMatrix } = await import("../../modules/rechte/RechteMatrix.jsx");
const { rendern, neuesSpiel, kurz } = await import("../mod-rechte-1111/spiel.js");
const { welt, leeren } = await import("./welt.js");

beforeAll(leeren); afterAll(leeren);
let server;
beforeEach(async () => { neuesSpiel(); server = await welt(); });

const langsam = (zeilen) => {
  let los;
  const p = new Promise((r) => { los = () => r({ data: zeilen, error: null }); });
  const k = { select: () => k, then: (f, g) => p.then(f, g) };
  return { sb: { from: () => k, rpc: server.supabase.rpc }, los };
};
const eintrag = (recht) => ({ recht, art: "sonder", gruppe: "Testwelt", label: "Erfunden " + recht, erklaerung: "x", standard: [], unentziehbar: [] });

describe("REV-RECHTE-1111 · Katalog : nur die Antwort des aktuellen Clients zählt", () => {
  it("alter Client antwortet NACH dem neuen → der neue Katalog bleibt", async () => {
    const alt = langsam([eintrag("test.alt")]), neu = langsam([eintrag("test.neu")]);
    const p = (sb) => ({ supabase: sb, rolleStart: "teamleiter", c15Scharf: [] });
    rendern(RechteMatrix, p(alt.sb));
    rendern(RechteMatrix, p(neu.sb));
    neu.los(); await kurz(); alt.los(); await kurz();
    const k = rendern(RechteMatrix, p(neu.sb));
    const anker = k.map((x) => x.props && x.props["data-anker"]).filter(Boolean);
    expect(anker).toContain("recht.test.neu.teamleiter");
    expect(anker).not.toContain("recht.test.alt.teamleiter");
  });
});
