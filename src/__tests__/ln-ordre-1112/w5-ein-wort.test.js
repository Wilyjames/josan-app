// ============================================================
//  LN-ORDRE · WAGON W5 (12.11.2026) — SIGNATURE : UN MOT.
//  Interrupteur `ln:ordre_unterschrift` ("an"), AUS par défaut. Concept :
//  docs/ln-ordre/KONZEPT.md §6 (« Zur Unterschrift senden »), D3.
//  Banc node : le Postfach réel (rendu serveur, harnais de
//  wortlaut-266-postfach-rendu) ; le Dokument-Schirm est lu dans son code.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const WELT = vi.hoisted(() => ({ dokumente: [], kw: [], stand: null, zeiger: [] }));
vi.mock("@tanstack/react-query", () => ({
  onlineManager: { isOnline: () => true, subscribe: () => () => {} },   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  useQuery: ({ queryKey }) => ({
    data: String(queryKey && queryKey[0]) === "dokumente" ? WELT.dokumente
      : String(queryKey && queryKey[0]) === "dokumentregister" ? WELT.zeiger
        : (String(queryKey && queryKey[0]) === "ln" && String(queryKey[2]) === "stand") ? WELT.stand
          : WELT.kw,
  }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
  QueryClient: class { getQueryCache() { return { subscribe: () => () => {} }; } constructor() { this.inert = true; } invalidateQueries() {} },
  QueryClientProvider: ({ children }) => children,
  useMutation: () => ({ mutate: () => {}, mutateAsync: async () => {}, isPending: false }),
}));

const { default: LnPostfach } = await import("../../modules/ln/components/LnPostfach.jsx");
const { lnOrdreUnterschriftAn, lnOrdreUnterschriftSetzen, LN_ORDRE_UNTERSCHRIFT_SCHALTER, ZUR_UNTERSCHRIFT_SENDEN } = await import("../../modules/ln/lnOrdre.js");
const { LNW_VORLAGE_ID } = await import("../../lib/lnwVordruck.js");
const { BEREIT_ZUR_UNTERSCHRIFT } = await import("../../lib/dokument/vertrauen.js");

afterEach(() => lnOrdreUnterschriftSetzen(null));

const WOCHE = { tag: "27.09-03.10.26", monday: "2026-09-27",
  blocks: [{ titles: ["Baustelle-A"], days: [{ kunde: "Kunde-A", anr: "A-0001", uhrzeit: "07:00" }] }] };
const DOK = { id: "dok-a1", wurzel: "dok-a1", version: 1, vorlage: LNW_VORLAGE_ID("InfraGO"), vorlageVersion: "1",
  baustelle: "27.09-03.10.26|0", zeitraum: { von: "2026-09-27", bis: "2026-10-01" },
  felder: { anr: { wert: "A-0001", schicht: "plan" }, lnNr: { wert: "LN-0001", schicht: "plan" } },
  zustand: "Entwurf", erstelltAm: "2026-09-30T08:00:00.000Z" };
const rendre = () => {
  WELT.dokumente = [DOK]; WELT.kw = []; WELT.stand = { kwAbschluesse: [], erwartungen: [], ausnahmen: [], prioritaeten: {} };
  return renderToStaticMarkup(createElement(LnPostfach, { data: { weeks: [WOCHE], stammdaten: { schreibrechte: null } },
    lnState: {}, schichten: null, drole: "lnb", akteur: "LN-Management", sichtAnfang: "zeitraum" }));
};
const knopf = (h) => { const i = h.indexOf('data-anker="ln-postfach.freigeben"'); return i < 0 ? "" : h.slice(i, h.indexOf("</button>", i)); };

describe("W5 · un seul verbe pour la libération", () => {
  it("AUS par défaut, nom du runbook", () => {
    lnOrdreUnterschriftSetzen(null);
    expect(lnOrdreUnterschriftAn()).toBe(false);
    expect(LN_ORDRE_UNTERSCHRIFT_SCHALTER).toBe("ln:ordre_unterschrift");
    expect(fs.readFileSync("docs/schalter/ln-ordre-unterschrift.md", "utf8")).toContain("ln:ordre_unterschrift");
  });
  it("LN-Postfach : AUS = « Bereit zur Unterschrift », AN = « Zur Unterschrift senden » (même bouton, même ancre)", () => {
    lnOrdreUnterschriftSetzen(false);
    const aus = knopf(rendre());
    expect(aus, "le bouton doit exister dans ce monde").not.toBe("");
    expect(aus).toContain("Bereit zur Unterschrift");
    lnOrdreUnterschriftSetzen(true);
    const an = knopf(rendre());
    expect(an).toContain(ZUR_UNTERSCHRIFT_SENDEN);
    expect(an).not.toContain("Bereit zur Unterschrift");
  });
  it("Dokument-Schirm : même verbe sous AN, l'ancien à AUS (lu dans le code)", () => {
    const src = fs.readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8");
    // 04.12 (V-C2-3, M10-C2) : l emoji devient l icône au trait de la maison ; le verbe, lui, ne change pas
    expect(src).toContain('{lnOrdreUnterschriftAn() ? <>{ik("send")}{tt(ZUR_UNTERSCHRIFT_SENDEN)}</> : <>{ik("schloss_offen")}{tt("Zur Unterschrift freigeben")}</>}</button>}');
    // la boîte de confirmation garde son titre (« Zur Unterschrift freigeben » : ce que le geste fait) — banc z7 ⑯
    expect(src).toContain('titel: tt("Zur Unterschrift freigeben"),');
  });
  it("l'ÉTAT garde son nom (lib/dokument/vertrauen.js non touché)", () => {
    expect(BEREIT_ZUR_UNTERSCHRIFT).toBe("Bereit zur Unterschrift");
  });
});
