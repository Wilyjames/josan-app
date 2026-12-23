// A2-TERRAIN (23.12.2026) — suite de a2-1223-ln-postfach-refus : les autres portes qui RÉPONDENT leur refus au lieu de le jeter.
//  Dossiers et Wörterbuch : { refus }. Faden archivieren : { fehler } ou { nurAnsicht } (rien d'écrit) ; { schon } = déjà rangé, l'état voulu est là.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { dossierRepository } from "../../../modules/smart/dossierRepository.js";
import { woerterbuchRepository } from "../../../modules/smart/woerterbuchRepository.js";
import { chatRepository } from "../../../modules/chat/repository.js";
import { gesteVon, _bancGestenLeeren } from "../gesten.js";
import { registrieren as geld, GELD_GESTEN } from "../wirkung/geld.js";
import { registrieren as komm, KOMM_GESTEN } from "../wirkung/komm.js";

const NEIN = { refus: { code: "kein_recht", text: "Nein der Porte (erfunden)" } };
const ctx = { id: "x1", bis: "2026-12-30", text: "Entscheidung (erfunden)", konvId: "k1", rolle: "chefin" };
const mit = (liste, muster) => liste.filter((g) => muster.test(g.id) && gesteVon(g.id) && gesteVon(g.id).ausfuehren).map((g) => gesteVon(g.id));
beforeEach(() => { _bancGestenLeeren(); geld(); komm(); });
afterEach(() => vi.restoreAllMocks());

describe("ein Nein der Porte ist kein Erfolg", () => {
  it("Dossiers und Wörterbuch : hin und zurück", async () => {
    for (const n of ["aufschieben", "entscheiden", "loesungBestaetigen", "wiederOeffnen"]) vi.spyOn(dossierRepository, n).mockResolvedValue(NEIN);
    vi.spyOn(woerterbuchRepository, "annehmen").mockResolvedValue(NEIN);
    const g = mit(GELD_GESTEN, /dossier(Aufschieben|Entscheiden|LoesungBestaetigen|WiederOeffnen)|woerterbuchAnnehmen/i);
    expect(g.length).toBeGreaterThanOrEqual(5);
    for (const x of g) { await expect(x.ausfuehren(x.entwurf(ctx), {}), x.id).rejects.toThrow("Nein der Porte");
      if (x.rueckgaengig) await expect(x.rueckgaengig(x.entwurf(ctx), {}, {}), x.id).rejects.toThrow("Nein der Porte"); }
  });
  it("Faden archivieren : ohne Faden oder nur zur Ansicht = gescheitert ; schon archiviert = in Ordnung", async () => {
    const spion = vi.spyOn(chatRepository, "archivieren"), g = mit(KOMM_GESTEN, /archivieren/i);
    const laeuft = []; spion.mockResolvedValue({ archiviertAm: "2026-12-23" });
    for (const x of g) { spion.mockClear(); await x.ausfuehren(x.entwurf(ctx), {}).catch(() => 0); if (spion.mock.calls.length) laeuft.push(x); }
    expect(laeuft.length).toBeGreaterThan(0);
    for (const x of laeuft) for (const [antwort, ok] of [[{ fehler: "keinFaden" }, false], [{ nurAnsicht: true }, false], [{ schon: true }, true]]) {
      spion.mockResolvedValue(antwort); const p = x.ausfuehren(x.entwurf(ctx), {});
      if (ok) await expect(p, x.id).resolves.toBeTruthy(); else await expect(p, x.id).rejects.toThrow(/Faden|ansehen/);
    }
  });
});
