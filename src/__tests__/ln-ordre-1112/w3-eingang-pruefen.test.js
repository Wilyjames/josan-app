// ============================================================
//  LN-ORDRE · WAGON W3a (12.11.2026) — « PRÜFEN » DEPUIS LA LECTURE EINGANG.
//  Interrupteur `ln:ordre_zutun` ("an"), AUS par défaut. Concept :
//  docs/ln-ordre/KONZEPT.md §4-§5 (fin de la rupture Eingang → Zu tun).
//  Banc node : rendu serveur du Postfach réel sur « Eingang » (AUS et AN) ;
//  le clic lui-même (ouverture de la ligne) se prouve au navigateur, par
//  M2.chef-preuves — ici on lit son branchement dans le code.
//  Harnais repris de modules/ln/__tests__/wortlaut-266-postfach-rendu.test.js.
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
const { lnOrdreZutunAn, lnOrdreZutunSetzen, LN_ORDRE_ZUTUN_SCHALTER } = await import("../../modules/ln/lnOrdre.js");
const { LNW_VORLAGE_ID } = await import("../../lib/lnwVordruck.js");

afterEach(() => lnOrdreZutunSetzen(null));

const WOCHE = { tag: "27.09-03.10.26", monday: "2026-09-27",
  blocks: [{ titles: ["Baustelle-A"], days: [{ kunde: "Kunde-A", anr: "A-0001", uhrzeit: "07:00" }] }] };
const DATA = { weeks: [WOCHE], stammdaten: { schreibrechte: null } };
const DOK = { id: "dok-a1", wurzel: "dok-a1", version: 1, vorlage: LNW_VORLAGE_ID("InfraGO"), vorlageVersion: "1",
  baustelle: "27.09-03.10.26|0", zeitraum: { von: "2026-09-27", bis: "2026-10-01" },
  felder: { anr: { wert: "A-0001", schicht: "plan" }, lnNr: { wert: "LN-0001", schicht: "plan" } },
  zustand: "zurück erhalten", erstelltAm: "2026-09-30T08:00:00.000Z",
  rueckgabe: { dateiId: "dokr-a1", name: "scan.pdf", woche: "", version: 1, am: "2026-09-30T09:00:00.000Z", von: null } };
const LEER_STAND = () => ({ kwAbschluesse: [], erwartungen: [], ausnahmen: [], prioritaeten: {} });
const rendre = () => {
  WELT.dokumente = [DOK]; WELT.kw = []; WELT.stand = LEER_STAND();
  return renderToStaticMarkup(createElement(LnPostfach, { data: DATA, lnState: {}, schichten: null, drole: "lnb", akteur: "LN-Management", sichtAnfang: "eingang" }));
};
const PRUEFEN = 'data-testid="ln-eingang-pruefen"';

describe("W3a · « Prüfen » sur la lecture Eingang", () => {
  it("AUS par défaut, nom du runbook", () => {
    lnOrdreZutunSetzen(null);
    expect(lnOrdreZutunAn()).toBe(false);
    expect(LN_ORDRE_ZUTUN_SCHALTER).toBe("ln:ordre_zutun");
    expect(fs.readFileSync("docs/schalter/ln-ordre-zutun.md", "utf8")).toContain("ln:ordre_zutun");
  });
  it("le Postfach réel, lecture Eingang : AUS = aucun « Prüfen », AN = « Prüfen » sur les lignes", () => {
    lnOrdreZutunSetzen(false);
    const aus = rendre();
    expect(aus).toContain('data-testid="ln-eingang"');
    expect(aus).not.toContain(PRUEFEN);
    lnOrdreZutunSetzen(true);
    const an = rendre();
    const zeilen = (an.match(/data-testid="ln-eingang-zeile"/g) || []).length;
    expect(zeilen, "sans ligne, le banc ne prouverait rien").toBeGreaterThan(0);
    expect((an.match(new RegExp(PRUEFEN, "g")) || []).length, "un « Prüfen » par ligne").toBe(zeilen);
    expect(an).not.toContain('data-testid="ln-postfach-eingang-offen"');   // rien d'ouvert avant le clic
  });
  it("le branchement du clic : « Prüfen » choisit CE dossier, et la ligne complète du Postfach (ses gestes) s'ouvre au-dessus de la lecture", () => {
    const src = fs.readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8");
    expect(src).toMatch(/const eingangOeffnen = zutunAn \? \(id\) => \{ setGewaehlt\(id\);/);
    expect(src).toContain('{sicht === SICHT_EINGANG && zutunAn && offenesDossier && (<div className="lnp-liste" data-testid="ln-postfach-eingang-offen">{Zeile(offenesDossier, null)}</div>)}');
    expect(src).toContain("onOeffnen={eingangOeffnen}");
    // la décision reste au Postfach : la tafel n'écrit rien et n'importe aucune porte
    const et = fs.readFileSync("src/modules/ln/components/LnEingangTafel.jsx", "utf8");
    expect(et).not.toMatch(/Repository|torWache|darfSchreiben/);
  });
});
