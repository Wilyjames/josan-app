// ============================================================
//  PR-gf-c-10 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU.
//  Anträge (Vorschuss, Sonstige), deux décideurs sur la même demande.
//  GF-A refuse avec motif ; le Mitarbeiter reçoit la cloche « abgelehnt ».
//  GF-B (ou un second onglet), dont la liste montre encore « beantragt »,
//  clique « 👁 In Prüfung nehmen » (un clic, sans question, sans notiz).
//  La porte lit abgelehnt → pruefung, le permet, et n'exige aucun motif :
//  la décision est défaite en silence et `bearbeitungNotiz` (le motif du refus)
//  est écrasé par null. Le Mitarbeiter garde sa cloche de refus.
//
//  Cause : src/modules/antraege/timeline.js:76 (`abgelehnt: ["pruefung"]`) ;
//  src/modules/antraege/repository.js:560 (`antragUebergangFehler`, sans motif exigé)
//  et :575-576 (`bearbeitungNotiz: clean(notiz) || null`) ;
//  src/modules/antraege/components/SonstigeAntraegeBereich.jsx:211 (bouton nu).
//  À verdir : la porte exige `clean(notiz)` quand `a.status === "abgelehnt" && status === "pruefung"`
//  (le seul chemin voulu est « ↩ Entscheidung zurücknehmen », qui porte un motif),
//  et ne réécrit rien quand `a.status === status`.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, sendeAlle: async (l) => l, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository } = await import("../../modules/antraege/repository.js");

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("PR-gf-c-10 · un refus motivé ne se défait pas d'un clic sans motif", () => {
  it("« In Prüfung nehmen » depuis un écran périmé ne ressuscite pas la demande refusée", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({ maId: "ma-gfc10", name: "P-GFC10-ERFUNDEN", typ: "vorschuss", betrag: 200, grund: "Miete (erfunden)" });
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "abgelehnt", notiz: "zu hoch (erfunden)", bearbeitetVon: "GF-A" });
    let fehler = null; let nach = null;
    try { nach = await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "pruefung", notiz: "", bearbeitetVon: "GF-B" }); } catch (e) { fehler = e; }
    expect({ refuse: !!fehler, status: nach && nach.status, motif: nach && nach.bearbeitungNotiz })
      .toEqual({ refuse: true, status: null, motif: null });
  });
});
