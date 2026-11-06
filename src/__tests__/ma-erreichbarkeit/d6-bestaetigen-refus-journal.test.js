// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D6 — LES REFUS DU GESTE « BESTÄTIGEN » NE
//  LAISSAIENT AUCUNE TRACE.
//
//  Schicht passée, autre personne, motif manquant : la commande
//  `schichtBestaetigen` refusait, l'écran montrait un toast, et rien n'était
//  journalisé — la Dispo ne pouvait pas savoir que des Mitarbeiter butaient.
//  Règle : chaque refus écrit UNE entrée de Verlauf : aktion, motif (un code,
//  pas une phrase), étape — sans nom, sans maId, sans texte libre de la
//  personne (le motif de refus qu'elle aurait tapé n'y va pas).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { schichtBestaetigen } from "../../modules/bestaetigung/befehle.js";
import { verlaufDienst } from "../../lib/dienste.js";

const WEEK = { tag: "02.11-08.11.26", monday: "2026-11-02T00:00:00.000Z", blocks: [] };
const E = (o = {}) => ({ id: "x", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 6, pi: 0,
  uhrzeit: "07:00-15:00", von: "07:00", bis: "15:00", baustelle: "B", ...o });

let spur;
beforeEach(() => { spur = vi.spyOn(verlaufDienst, "schreibe").mockResolvedValue(null); });
afterEach(() => { spur.mockRestore(); vi.useRealTimers(); });

async function refus(eingabe) {
  let fehler = null;
  try { await schichtBestaetigen(eingabe); } catch (e) { fehler = e; }
  expect(fehler, "la commande refuse").toBeTruthy();
  const eintraege = spur.mock.calls.map((c) => c[0]).filter((e) => e && e.aktion === "bestaetigung_verweigert");
  expect(eintraege.length, "une entrée de Verlauf par refus").toBe(1);
  return eintraege[0];
}

const PERSONNEL = /Anna|Muster|ma-anna|krank/i;

describe("D6 — chaque refus est journalisé, sans donnée personnelle", () => {
  it("autre personne → motif andere_person", async () => {
    const e = await refus({ week: WEEK, einsatz: E(), name: "Bernd Beispiel", status: "bestaetigt" });
    expect(e.grund).toBe("andere_person");
    expect(e.details).toMatchObject({ befehl: "schichtBestaetigen", schritt: "rechte", motiv: "andere_person" });
    expect(JSON.stringify(e)).not.toMatch(PERSONNEL);
    expect(JSON.stringify(e)).not.toMatch(/Bernd|Beispiel/);
  });

  it("motif manquant sur un refus → motif grund_fehlt", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-03T08:00:00.000Z"));
    const e = await refus({ week: WEEK, einsatz: E(), name: "Anna Muster", status: "abgelehnt", grund: "" });
    expect(e.grund).toBe("grund_fehlt");
    expect(e.details.schritt).toBe("pruefen");
    expect(JSON.stringify(e)).not.toMatch(PERSONNEL);
  });

  it("Schicht passée → motif schicht_vorbei, et le texte libre tapé n'est pas copié", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-20T08:00:00.000Z"));
    const e = await refus({ week: WEEK, einsatz: E({ tag: 0 }), name: "Anna Muster", status: "abgelehnt", grund: "bin krank" });
    expect(e.grund).toBe("schicht_vorbei");
    expect(JSON.stringify(e)).not.toMatch(PERSONNEL);
  });
});
