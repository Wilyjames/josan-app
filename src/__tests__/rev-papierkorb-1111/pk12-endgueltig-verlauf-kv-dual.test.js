// ============================================================
//  11.11.2026 · REVUE papierkorb — PK-12. La porte neuve
//  (20261111302000) écrit sa ligne dans la TABLE du journal (event_log) et
//  répond `protokolliert: true`. Tant que le Verlauf de ce poste lit le KV
//  (mode « kv » ou « dual » sans insert seul), cette ligne y est invisible :
//  la suppression définitive ne se lirait dans aucun Verlauf. Même règle que
//  RETEST-355 R5 pour la restauration (repository.js, papierkorbVerlaufNachziehen) :
//  hors « tables » et hors insert seul, le poste pose la ligne au journal qu'il lit.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const LOG = [];
let MODUS = "tables";
let NUR_EINFUEGEN = false;
vi.mock("../../lib/verlaufTabelle.js", () => ({ verlaufModus: () => MODUS, verlaufNurEinfuegen: () => NUR_EINFUEGEN }));
vi.mock("../../lib/verlauf.js", () => ({ logEreignis: async (e) => { LOG.push(e); return e; } }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));
import { papierkorbEndgueltigNachziehenWennNoetig } from "../../modules/papierkorb/repository.js";

const ROH = { id: "pk-1", domaene: "dokumente", eintrag_id: "d-1", grund: null };
const NEU_OK = { ok: true, gefunden: true, archiviert: true, protokolliert: true };
beforeEach(() => { LOG.length = 0; MODUS = "tables"; NUR_EINFUEGEN = false; });

describe("PK-12 : porte neuve, `protokolliert: true`", () => {
  for (const modus of ["kv", "dual"]) {
    it(`mode « ${modus} » : le poste pose la ligne au journal qu'il lit (une seule)`, async () => {
      MODUS = modus;
      await papierkorbEndgueltigNachziehenWennNoetig(NEU_OK, ROH, "Fiche");
      expect(LOG).toHaveLength(1);
      expect(LOG[0].aktion).toBe("papierkorb_endgueltig_geloescht");
    });
  }
  it("mode « tables » : rien en plus (le serveur l'a écrite)", async () => {
    await papierkorbEndgueltigNachziehenWennNoetig(NEU_OK, ROH, "Fiche");
    expect(LOG).toHaveLength(0);
  });
  it("insert seul (K4-KOLL-EVENTLOG) : rien en plus, la table est lue", async () => {
    MODUS = "dual"; NUR_EINFUEGEN = true;
    await papierkorbEndgueltigNachziehenWennNoetig(NEU_OK, ROH, "Fiche");
    expect(LOG).toHaveLength(0);
  });
  it("geste refusé (ok false) : rien, quel que soit le mode", async () => {
    MODUS = "kv";
    await papierkorbEndgueltigNachziehenWennNoetig({ ...NEU_OK, ok: false }, ROH, "Fiche");
    expect(LOG).toHaveLength(0);
  });
});
