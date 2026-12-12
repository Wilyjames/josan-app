// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (clé projekte:ln_stand_massgeblich_1211) — les ÉCRANS, données inventées.
//  AUS (absente, « aus », autre valeur) : LvLosePanel (écran d'hier et Nachtrag-Modell), chaque vue, rend À L'OCTET ce qu'il
//  rend sans aucune donnée LN — même quand des LN envoyés sont dans le cache. AN : la trace « Stand laut gesendeten LN »
//  et les Entwürfe calculés « automatisch aus LN » au registre ; un projet non Büro reste celui d'hier.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import { LN_STAND_QK } from "../useLnStand.js";
import { LN_STAND_MASSGEBLICH_SCHALTER } from "../lnStandMassgeblich.js";
import { NACHTRAG_MODELL_SCHALTER } from "../nachtragModell.js";

const LV = [
  { nr: "01.01.0010", kurztext: "[h] Sicherungsaufsicht Stunden", einheit: "h", preis: 50, mengeLV: 100, mengeNT: 0 },
  { nr: "01.01.0020", kurztext: "[ZSS] Zulage", einheit: "ZSS", preis: 20, mengeLV: 10, mengeNT: 0 },
  { nr: "01.02.0010", kurztext: "[h] HIB Stunden", einheit: "h", preis: 40, mengeLV: 10, mengeNT: 0 },
  { nr: "01.02.0020", kurztext: "[ZSS] Zulage HIB", einheit: "ZSS", preis: 15, mengeLV: 10, mengeNT: 0 },
];
const projekt = (extra = {}) => ({ id: "pj-of", titel: "OF erfunden", kunde: "DB InfraGO", pnr: "P-OF", anrs: [], ln_modus: "infrago_buero", nachtragModell: true,
  zeitraum: { von: "2026-11-01", bis: "2026-12-31" },
  lose: [{ id: "los-of", projektNr: "P-OF", titel: "Los OF", kurz: "Los 7", zeitraum: { von: "2026-11-01", bis: "2026-12-31" }, positionen: LV.map((x) => ({ ...x })),
    abrufe: [{ ln: "F-2026-0007", rechnungNr: "RE-1", mengen: { "01.02.0010": 8 } }] }], ...extra });
const z = (name, datumLang, b, svs) => ({ name, tag: "MO", datumLang, von: "07:00", bis: "15:00", taetigkeit: b, svs });
const DOK = { id: "dok-of-1", wurzel: "dok-of-1", version: 1, vorlage: "LNW-INFRAGO", lnProjekt: "pj-of", lnNummer: "F-2026-0007", zustand: "gesendet",
  zeitraum: { von: "2026-11-09", bis: "2026-11-09" }, sids: [], verlauf: [{ von: "Entwurf", nach: "gesendet", am: "2026-11-10T09:00:00Z" }],
  tabellen: { blatt1: [z("Ada Erfunden", "9.", "C", "9,5"), z("Bo Erfunden", "9.", "F", "12"), z("Cy Erfunden", "9.", "D", "4")] } };
const LN_DATEN = { dokumente: [DOK], versand: [], versandLn: [], versandGelesen: true, gefallen: null };

function rendern(p, { mitLn = true, ...props } = {}) {
  queryClient.clear();
  queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {}, nachtraege: [] });
  if (mitLn) queryClient.setQueryData(LN_STAND_QK, LN_DATEN);
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={p} darf darfNachtrag darfEntscheiden darfLeitung drole="master" {...props} /></QueryClientProvider>);
}
const VIEWS = [{}, { ansichtStart: "nachtraege" }, { ansichtStart: "los:los-of" }, { ansichtStart: "alarm" }, { reiterStart: "lose" }];
const NEU = ["Stand laut gesendeten LN", "automatisch aus LN", "verbraucht laut LN", "ln-stand", "nm-auto"];

beforeEach(() => { _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank(null); queryClient.clear(); });

describe("AUS : l'écran d'hier à l'octet, LN envoyés en cache ou non", () => {
  for (const modell of [false, true]) for (const karte of [{}, { [LN_STAND_MASSGEBLICH_SCHALTER]: "aus" }, { [LN_STAND_MASSGEBLICH_SCHALTER]: "ein" }]) {
    it(`modèle ${modell ? "AN" : "AUS"} · carte ${JSON.stringify(karte)}`, () => {
      for (const v of VIEWS) {
        _readFromFuerBank({ ...karte, ...(modell ? { [NACHTRAG_MODELL_SCHALTER]: "an" } : {}) });
        const mit = rendern(projekt(), v);
        const ohne = rendern(projekt(), { ...v, mitLn: false });
        const gestern = rendern(projekt({ ln_modus: undefined }), { ...v, mitLn: false });
        expect(mit, JSON.stringify(v)).toBe(ohne);
        expect(mit, JSON.stringify(v)).toBe(gestern);
        for (const w of NEU) expect(mit.includes(w), w).toBe(false);
      }
    });
  }
});

describe("AN : les LN envoyés font foi à l'écran", () => {
  it("Nachtrag-Modell : trace au Cockpit et au Los, Entwürfe calculés au registre (Mehrmenge chiffrée + ohne Position)", () => {
    _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an", [NACHTRAG_MODELL_SCHALTER]: "an" });
    const c = rendern(projekt());
    expect(c).toContain("Stand laut gesendeten LN");
    expect(c).toMatch(/F-2026-0007<\/span><span class="lnst-ver"[^>]*>v1<\/span><span class="lnst-wie">als versendet markiert · 10\.11\.2026/);
    const l = rendern(projekt(), { ansichtStart: "los:los-of" });
    expect(l).toContain('data-testid="ln-stand-los-los-of"');
    expect(l).toContain("verbraucht laut LN");
    expect(l).toMatch(/01\.02\.0010<\/span>.*?<b>12<\/b><span> \/ 10 h<\/span><span class="lnst-mehr">\+2 über Soll/);   // 12 h HIB pour un Soll de 10
    expect(l).toContain("Abruf weicht vom gesendeten LN ab");   // l'Abruf saisi (8) rapproche : le LN (12) compte
    const n = rendern(projekt(), { ansichtStart: "nachtraege" });
    expect((n.match(/data-testid="nm-auto"/g) || []).length).toBe(2);
    expect(n).toContain("Automatisch aus F-2026-0007@v1");   // Bemerkung de l'Entwurf « Mehrmengen » (12 h HIB pour 10 au LV)
    expect(n).toContain("Mehrleistung laut LN · Buchstabe D · 4 h");
    expect(n).toContain('data-testid="nm-ohne-position"');
    expect(n).not.toContain('data-testid="nm-geste" data-id="ln_stand_1211');   // un Entwurf calculé n'a pas de geste (rien à écrire)
  });
  it("écran d'hier (modèle AUS) : la trace et la consommation par le LN", () => {
    _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an" });
    const h = rendern(projekt(), { reiterStart: "lose" });
    expect(h).toContain("Stand laut gesendeten LN");
    expect(h).toContain('data-testid="ln-stand-los-los-of"');
  });
  it("projet non Büro : l'écran d'hier", () => {
    _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an", [NACHTRAG_MODELL_SCHALTER]: "an" });
    for (const v of VIEWS) {
      const p = projekt({ ln_modus: "standard" });
      const an = rendern(p, v);
      _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an" });
      expect(an).toBe(rendern(p, { ...v, mitLn: false }));
      _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an", [NACHTRAG_MODELL_SCHALTER]: "an" });
    }
  });
});
