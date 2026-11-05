// ============================================================
//  05.11.2026 — UN REFUS DE DROIT SE REND EN PROMESSE REJETÉE, JAMAIS EN LEVÉE
//  SYNCHRONE. `mitWache` (src/lib/torwache.js) choisit la forme du refus sur
//  la porte qu'il garde : `AsyncFunction` → `Promise.reject`, sinon `throw`.
//  Le sérialiseur `nacheinander` (dokumentation/repository.js) remplaçait
//  `archivieren` et `senden` par un `function (a)` ordinaire : la garde les
//  voyait synchrones et LEVAIT le refus dans l'appel même. Un appelant qui
//  écrit `const p = repo.archivieren(x); … await p` (ou `.catch`) voyait
//  l'exception sauter par-dessus son traitement. Ce banc JOUE la porte.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { dokumentationRepository } = await import("../repository.js");

const OHNE = { dokumentation: ["chefin"] };   // la Geschäftsführung retire le droit au profil

afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("dokumentation · archivieren et senden refusés : une promesse rejetée, pas une levée", () => {
  for (const [porte, arg] of [
    ["archivieren", { abteilungId: "qm", spanne: { art: "monat", schluessel: "2026-11" }, fokus: "", variante: "" }],
    ["senden", { clientRequestId: "refus-forme-1", an: "ma:m01" }],
  ]) {
    it(`${porte} : l'appel rend une promesse, et elle rejette avec le motif`, async () => {
      setVerlaufAkteur({ name: "Beispiel Statistik", drole: "statistiker" });
      setSchreibRechteAktuell(OHNE);
      let p;
      expect(() => { p = dokumentationRepository[porte](arg); }, "le refus ne se lève pas dans l'appel").not.toThrow();
      expect(p).toBeInstanceOf(Promise);
      await expect(p).rejects.toThrow(/Keine Berechtigung/);
    });
  }
});
