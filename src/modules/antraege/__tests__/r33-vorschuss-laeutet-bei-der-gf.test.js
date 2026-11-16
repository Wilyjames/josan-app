// R3.3 · F3 (Inhaber via Koordinator, 27.10.2026) — Ein neuer Vorschuss läutete
// bei Verwaltung und Lohn, nie bei der Geschäftsführung, die ihn mit Lohn
// entscheidet. Fällt der Antrag weg, wird auch ihre Glocke zurückgezogen.
//
// 30.10.2026 · QCM Q-144 (ABW.6) — NACHGEZOGEN, NICHTS ZURÜCKGENOMMEN.
// « Cloches des demandes selon l'écran Droits, pour tous les types »: die
// Empfänger stehen nicht mehr im Code, sondern im Rechte-Schirm. Die GF
// bekommt ihre Vorschuss-Glocke weiter (R3.3 · F3 bleibt wahr) — und mit ihr
// jedes Profil, das diesen Typ nach der Matrix entscheiden darf, also auch
// der Administrator. Der zweite Fall dieses Bancs sagte „ein Tausch läutet
// nicht bei der GF“; das war die Folge der festen Liste, kein Entscheid. Die
// GF hält `sonder.antrag_tausch` im Standard, also läutet es jetzt bei ihr —
// und der Schirm ist der Ort, an dem der Inhaber das abstellt, ohne eine
// Zeile Code. Genau das misst der neue zweite Fall.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const GESENDET = [], ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setRechteZeilen, setRechteKatalog } = await import("../../../lib/rechteSpeicher.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

beforeEach(() => { setDemo(true); GESENDET.length = 0; ZURUECK.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("R3.3 F3 Vorschuss-Glocke für die Geschäftsführung", () => {
  it("dispo:chefin bekommt die Glocke, neben Lohn und Verwaltung", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    const an = GESENDET.filter((n) => String(n.id || "").startsWith("antrag:" + v.id)).map((n) => n.an).sort();
    expect(an).toEqual(["dispo:chefin", "dispo:lohn", "dispo:master", "dispo:verwaltung"]);
  });
  it("beim Tausch entscheidet der Schirm: ohne `sonder.antrag_tausch` schweigt die GF", async () => {
    setRechteZeilen([{ rolle: "einsatzleiter", permission: "sonder.antrag_tausch" }]);
    await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "tausch", zielMitarbeiterId: "bodo",
      grund: "Arzt", schichtRef: { weekTag: "KW", block: 0, tag: 1, pi: 0 } });
    expect(GESENDET.map((n) => n.an)).not.toContain("dispo:chefin");
  });
  it("mit dem Recht im Standard läutet der Tausch auch bei der GF", async () => {
    await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "tausch", zielMitarbeiterId: "bodo",
      grund: "Arzt", schichtRef: { weekTag: "KW", block: 0, tag: 1, pi: 0 } });
    expect(GESENDET.map((n) => n.an)).toContain("dispo:chefin");
  });
  it("fällt der Vorschuss weg, verschwindet auch die GF-Glocke", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    await repo.mitarbeiterEntfernt("anna", "Vera Klein");
    expect(ZURUECK).toContain("antrag:" + v.id + ":gf");
  });
});
