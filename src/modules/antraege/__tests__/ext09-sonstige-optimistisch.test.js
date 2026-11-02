// ============================================================
//  EXT-09 · 28.10.2026 — SONSTIGE ANTRÄGE / VORSCHUSS: DIE OBERFLÄCHE
//  BESTÄTIGT SOFORT, UND NIMMT ZURÜCK, WENN DIE TÜR NEIN SAGT.
//
//  Vorher (hooks.js#useSonstigeAntraege) war jede Aktion pessimistisch:
//  `await repo…; await refresh()` — der eingereichte Vorschuss erschien in
//  der Liste des Mitarbeiters erst nach Schreibung UND Neuladen, die
//  Entscheidung der Dispo ebenso. Regel des Loses: optimistisch mit
//  Rücknahme. Eine Geste bleibt EIN Schreibvorgang (die Repository-Tür,
//  einmal) — der Cache ist keine Schreibung.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import * as hooks from "../aktionen.js";

const KEY = ["sonstige_antraege", "uebersicht"];
const ALT = { id: "S0", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "P1", betrag: 50 };
let qc;
beforeEach(() => {
  qc = new QueryClient();
  qc.setQueryData(KEY, { antraege: [ALT], checkins: [] });
});
const verzoegert = () => { let gib, nimm; const p = new Promise((r, j) => { gib = r; nimm = j; }); return { p, gib, nimm }; };
const ids = () => qc.getQueryData(KEY).antraege.map((a) => `${a.id}:${a.status}`);

describe("EXT-09 · sonstige Anträge optimistisch mit Rücknahme", () => {
  it("① Stellen: der Antrag steht SOFORT als „beantragt“ in der Liste, die Tür wird genau einmal gerufen", async () => {
    expect(typeof hooks.sonstigeAktionen, "sonstigeAktionen (aktionen.js) fehlt").toBe("function");
    const d = verzoegert(); let rufe = 0;
    const repo = { antragStellen: () => { rufe++; return d.p; } };
    const akt = hooks.sonstigeAktionen({ qc, repo, refresh: async () => {} });
    const lauf = akt.antragStellen({ id: "S1", typ: "vorschuss", betrag: 100, mitarbeiterId: "P1", name: "Ext" });
    await Promise.resolve(); await Promise.resolve();
    expect(ids()).toEqual(["S0:genehmigt", "S1:beantragt"]);
    d.gib({ id: "S1", status: "beantragt" });
    await lauf;
    expect(rufe).toBe(1);
  });
  it("② Stellen abgewiesen: der Eintrag verschwindet wieder, der Fehler erreicht das Formular", async () => {
    const repo = { antragStellen: async () => { throw new Error("Heute schon ein Vorschuss"); } };
    const akt = hooks.sonstigeAktionen({ qc, repo, refresh: async () => {} });
    await expect(akt.antragStellen({ id: "S2", typ: "vorschuss", betrag: 100 })).rejects.toThrow("Heute schon");
    expect(ids()).toEqual(["S0:genehmigt"]);
  });
  it("③ Entscheiden: der Status steht sofort; abgewiesen → der alte Status kehrt zurück", async () => {
    const d = verzoegert();
    const repo = { antragBearbeiten: () => d.p };
    const akt = hooks.sonstigeAktionen({ qc, repo, refresh: async () => {} });
    qc.setQueryData(KEY, { antraege: [{ ...ALT, id: "S3", status: "beantragt" }], checkins: [] });
    const lauf = akt.antragBearbeiten({ id: "S3", status: "genehmigt", notiz: "ok", bearbeitetVon: "chefin" });
    await Promise.resolve(); await Promise.resolve();
    expect(ids()).toEqual(["S3:genehmigt"]);
    d.nimm(new Error("Recht fehlt"));
    await expect(lauf).rejects.toThrow("Recht fehlt");
    expect(ids()).toEqual(["S3:beantragt"]);
  });
  it("④ ein Doppel (gleiche id schon im Cache) legt keine zweite Zeile", async () => {
    const repo = { antragStellen: async () => ALT };
    const akt = hooks.sonstigeAktionen({ qc, repo, refresh: async () => {} });
    await akt.antragStellen({ id: "S0", typ: "vorschuss", betrag: 50 });
    expect(ids()).toEqual(["S0:genehmigt"]);
  });
});
