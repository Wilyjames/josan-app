// Z1 — une carte ouvre le dossier de Z3 seulement si c'est un choix à faire. Données inventées.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
import DossierEinzeln, { istEntscheidung } from "../DossierEinzeln.jsx";
import { FAELLE, JETZT } from "../../entscheidung/__tests__/beispiel.js";
const halt = vi.fn(), geteilt = () => ({ stand: () => ({ FAELLE, DRAN: null, gelesen: 1 }), abonnieren: () => () => {}, halt });
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"], now: JETZT }); }); afterAll(() => { vi.useRealTimers(); });   // die Beispiele tragen feste Tage : am 25.12.2026 um 14 Uhr war ihr letzter vorbei
describe("Dossier aus der Karte (Z1)", () => {
  // l'exemple est daté du 23.12. : l'heure de l'essai aussi, sinon ses échéances passent avec le calendrier
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"], now: JETZT }); }); afterAll(() => { vi.useRealTimers(); });
  it("ein Fall mit Wegen ist eine Entscheidung, ein unbekannter nicht ; der geteilte Rechner wird wieder losgelassen", () => {
    const ja = FAELLE.faelle.filter((f) => istEntscheidung(f.id, "einsatzleiter", geteilt)); expect(ja.length).toBeGreaterThan(0);
    for (const f of ja) expect(f.optionen.some((o) => (o.schritte || []).length)).toBe(true);
    expect(istEntscheidung("gibt es nicht", "einsatzleiter", geteilt)).toBe(false); expect(istEntscheidung("x", "chefin", () => ({ stand: () => ({ FAELLE: null }), halt }))).toBe(false);
    expect(halt).toHaveBeenCalledTimes(FAELLE.faelle.length + 2);
  });
  it("« Zurück » steht immer da", () => { expect(renderToStaticMarkup(<DossierEinzeln id="x" profil="chefin" geteilt={geteilt} />)).toContain("Zurück"); });
});
