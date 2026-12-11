// ============================================================
//  M10 (06.12) · BRANCHEMENT D1 — clé projekte:ln_abruf_vorschlag_1204. Le VRAI LvLosePanel (écran d'hier et onglet Los du
//  Nachtrag-Modell), rendu en SSR sur l'onglet du Los, avec un LN freigegeben DANS la requête des documents :
//   · clé AUS : aucun bloc de proposition, et l'écran est celui d'hier même avec des documents présents ;
//   · clé AN : la proposition du LN apparaît au Los, avec les positions du LV (libellés) et les lignes « zuzuordnen » ;
//   · un LN déjà Abruf n'est pas reproposé ; un LN non libéré n'est jamais proposé ;
//   · un droit absent (darf = false) : rien n'est monté.
//  DONNÉES INVENTÉES (fixtures offenbach-tracker-1204 + un LN fictif).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import LvLosePanel from "../../../modules/projekte/components/LvLosePanel.jsx";
import { NACHTRAG_MODELL_SCHALTER } from "../../../modules/projekte/nachtragModell.js";
import { bueroProjekt, leereDaten, LOS_ID } from "../../../modules/projekte/__tests__/fixtures/offenbach-tracker-1204.js";

const D1 = "projekte:ln_abruf_vorschlag_1204";
const PROD = { "projekte:nachtrag_tracker": "an" };
const zeile = (o) => ({ nr: "1", name: "Person A (erfunden)", datumLang: "16.", tag: "MI", von: "07:00", bis: "16:00", pause: "30", taetigkeit: "C", svs: "8,5", nz: null, fz: null, ...o });
const FREIGABE = { art: "freigabe", am: "2026-12-17T09:30:00.000Z", von: "P-LN-Manager (erfunden)", version: 1 };
const dok = (projektId, o = {}) => ({ id: "dok-b-1", wurzel: "dok-b-1", version: 1, vorlage: "LNW-INFRAGO", zustand: "freigegeben", lnProjekt: projektId, lnNummer: "X-2026-0101",
  tabellen: { blatt1: [zeile(), { leer: true }, zeile({ name: "Person B (erfunden)", taetigkeit: "K", svs: "9" })] }, entscheidungen: [FREIGABE], ...o });

const rendre = (projekt, doks, { darf = true } = {}) => {
  queryClient.setQueryData(["projekte", "lv-rechnungen"], leereDaten());
  if (doks) queryClient.setQueryData(["ln-abruf-dokumente"], doks);
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf={darf} darfNachtrag darfLeitung reiterStart="lose" ansichtStart={`los:${LOS_ID}`} /></QueryClientProvider>);
};

beforeEach(() => { queryClient.clear(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-03-15T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

for (const modellAn of [false, true]) {
  const karte = (d1) => ({ ...PROD, ...(modellAn ? { [NACHTRAG_MODELL_SCHALTER]: "an" } : {}), ...(d1 ? { [D1]: "an" } : {}) });
  const projekt = () => ({ ...bueroProjekt(), ...(modellAn ? { nachtragModell: true } : {}) });
  describe(`branchement D1 · Nachtrag-Modell ${modellAn ? "AN" : "AUS"}`, () => {
    it("clé AUS : aucun bloc, et l'écran est octet pour octet celui sans documents", () => {
      _readFromFuerBank(karte(false));
      const p = projekt();
      const mit = rendre(p, [dok(p.id)]);
      queryClient.clear();
      const ohne = rendre(p, null);
      expect(mit).not.toContain("lv-abruf-vorschlaege");
      expect(mit).toBe(ohne);
    });
    it("clé AN : le LN freigegeben est proposé au Los, positions du LV et ligne « zuzuordnen » (lettre K)", () => {
      _readFromFuerBank(karte(true));
      const p = projekt();
      const h = rendre(p, [dok(p.id)]);
      expect(h).toContain('data-testid="lv-abruf-vorschlaege"');
      expect(h).toContain('data-testid="lv-abruf-vorschlag-X-2026-0101"');
      expect(h).toContain("01.01.0010 · [h] Einsatz Sicherungsaufsicht");
      expect(h).toContain("Vorschlag aus dem freigegebenen LN");
      // 10.12 rot-b (8a682d4e53, Wortlaut 459) : le <select> natif est devenu JosanWahl (bouton listbox) — la ligne de la lettre K attend toujours une position
      expect(h).toMatch(/<button type="button" class="jw-knopf" aria-label="Position wählen X-2026-0101" aria-haspopup="listbox"[^>]*><span class="jw-wert" title="zuzuordnen">zuzuordnen<\/span>/);
      expect(h).toContain('data-testid="lv-abruf-uebernehmen-X-2026-0101"');
      expect(h).not.toContain("Person A");   // aucun nom à l'écran
      expect(h).not.toContain("Person B");
    });
    it("clé AN : un LN déjà Abruf du Los n'est pas reproposé ; un LN non libéré n'est jamais proposé", () => {
      _readFromFuerBank(karte(true));
      const p = projekt(); p.lose[0].abrufe = [{ ln: "X-2026-0101", rechnungNr: "", datum: null, mengen: { "01.01.0010": 8.5 } }];
      expect(rendre(p, [dok(p.id)])).not.toContain("lv-abruf-vorschlag-X-2026-0101");
      queryClient.clear();
      const q = projekt();
      expect(rendre(q, [dok(q.id, { zustand: "entwurf", entscheidungen: [] })])).not.toContain("lv-abruf-vorschlaege");
    });
    it("clé AN sans le droit de saisir (darf = false) : rien n'est monté", () => {
      _readFromFuerBank(karte(true));
      const p = projekt();
      expect(rendre(p, [dok(p.id)], { darf: false })).not.toContain("lv-abruf-vorschlaege");
    });
  });
}
