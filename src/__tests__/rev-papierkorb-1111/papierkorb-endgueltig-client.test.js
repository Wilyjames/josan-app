// ============================================================
//  11.11.2026 · REVUE papierkorb — PK-7 côté poste. Le code part AVANT la
//  migration 20261111302000 : il doit marcher avant ET après.
//   · serveur neuf  : porte papierkorb_endgueltig_archivieren, archive, journal
//     écrit par le serveur → le poste n'écrit PAS une deuxième ligne ;
//   · serveur ancien (PGRST202 / 42883 / 404) : papierkorb_leeren, et le poste
//     écrit la ligne comme avant ;
//   · autre refus (42501) : levé tel quel, pas de repli silencieux.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const LOG = [];
const RUFE = [];
let NEU = null;   // réponse de la porte neuve
vi.mock("../../lib/verlaufTabelle.js", () => ({ verlaufModus: () => "tables", verlaufNurEinfuegen: () => false }));
vi.mock("../../lib/verlauf.js", () => ({ logEreignis: async (e) => { LOG.push(e); return e; } }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (fn, args) => {
      RUFE.push([fn, args.p_id]);
      if (fn === "papierkorb_endgueltig_archivieren") return NEU;
      if (fn === "papierkorb_leeren") return { data: true, error: null };
      return { data: null, error: { code: "PGRST202" } };
    },
  },
}));
import { papierkorbEndgueltigLoeschen, papierkorbEndgueltigNachziehenWennNoetig } from "../../modules/papierkorb/repository.js";

const ROH = { id: "pk-1", domaene: "dokumente", eintrag_id: "d-1", grund: null };
beforeEach(() => { LOG.length = 0; RUFE.length = 0; });

describe("serveur NEUF (après 20261111302000)", () => {
  it("une seule porte appelée, archive annoncée, AUCUNE ligne de journal en plus", async () => {
    NEU = { data: { ok: true, gefunden: true, archiviert: true, protokolliert: true }, error: null, status: 200 };
    const r = await papierkorbEndgueltigLoeschen("pk-1");
    expect(r).toEqual({ ok: true, gefunden: true, archiviert: true, protokolliert: true });
    expect(RUFE).toEqual([["papierkorb_endgueltig_archivieren", "pk-1"]]);
    await papierkorbEndgueltigNachziehenWennNoetig(r, ROH, "Fiche");
    expect(LOG).toHaveLength(0);
  });
  it("ligne déjà partie : ok false, rien au journal", async () => {
    NEU = { data: { ok: false, gefunden: false, archiviert: false, protokolliert: true }, error: null, status: 200 };
    const r = await papierkorbEndgueltigLoeschen("pk-1");
    expect(r.ok).toBe(false);
    await papierkorbEndgueltigNachziehenWennNoetig(r, ROH, "Fiche");
    expect(LOG).toHaveLength(0);
  });
});

describe("serveur ANCIEN (avant la migration)", () => {
  for (const [code, status] of [["PGRST202", 404], ["42883", 400], [undefined, 404]]) {
    it(`porte neuve absente (${code || "404"}) → papierkorb_leeren, et le poste écrit sa ligne`, async () => {
      NEU = { data: null, error: { code, message: "x" }, status };
      const r = await papierkorbEndgueltigLoeschen("pk-1");
      expect(RUFE.map((x) => x[0])).toEqual(["papierkorb_endgueltig_archivieren", "papierkorb_leeren"]);
      expect(r).toEqual({ ok: true, gefunden: true, archiviert: false, protokolliert: false });
      await papierkorbEndgueltigNachziehenWennNoetig(r, ROH, "Fiche");
      expect(LOG).toHaveLength(1);
      expect(LOG[0].aktion).toBe("papierkorb_endgueltig_geloescht");
    });
  }
});

describe("refus du serveur", () => {
  it("42501 : levé tel quel, l'ancienne porte n'est PAS essayée", async () => {
    NEU = { data: null, error: { code: "42501", message: "Papierkorb: endgültig leeren nur durch den Administrator" }, status: 403 };
    await expect(papierkorbEndgueltigLoeschen("pk-1")).rejects.toMatchObject({ code: "42501" });
    expect(RUFE).toEqual([["papierkorb_endgueltig_archivieren", "pk-1"]]);
  });
});
