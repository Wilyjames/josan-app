// ============================================================
//  M40-W2 (06.12.2026, mission 4 de M3, défaut C4-D6a, OUI de M3 15:47Z) — le geste « korrigieren / entfernen » d'une ligne
//  LN du Los (TrackerLos.jsx), sous la clé EXISTANTE projekte:ln_zeile_korrigieren_1204 (M10-C5, fiche
//  docs/schalter/projekte-ln-zeile-korrigieren-1204.md ; AN en prod d'après la carte de M3 du 06.12 15:20Z : le geste est donc
//  VISIBLE dès la pose). Ce banc : AUS = l'écran d'hier À L'OCTET (md5 du HTML rendu par la version d'avant, ad752bd529),
//  avec et sans droit ; AN sans droit = hier aussi ; AN avec droit : un bouton dans la cellule LN-Nr. de chaque ligne, cibles
//  44 px, aucun nom. Les gestes eux-mêmes : offenbach-ln-zeile-geste-1206.test.jsx. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import TrackerLos from "../components/TrackerLos.jsx";
import { trackerStand } from "../trackerDaten.js";
import { bueroProjektMitLn, HEUTE, leereDaten } from "./fixtures/offenbach-tracker-1204.js";

const PROD = { "projekte:nachtrag_modell_1203": "an", "projekte:nachtrag_tracker": "an" };
const KEY = "projekte:ln_zeile_korrigieren_1204";
const md5 = (s) => createHash("md5").update(s).digest("hex");
const rendre = (darf) => {
  const p = bueroProjektMitLn(); const st = trackerStand(p, leereDaten(), { heute: HEUTE });
  return renderToStaticMarkup(<TrackerLos los={p.lose[0]} t={st.lose[0]} rang={0} param={st.param} darf={darf} onSpeichern={async () => true} />);
};
// md5 du HTML de TrackerLos sur ad752bd529 (avant ce lot), même fixture, même jour figé
// (regelé le 23.12.2026, P1-PROJEKTE : seule l'écriture des Mengen change, « 2.520 » ; trackerDaten.js d'avant remis, les md5 d'hier reviennent)
const HIER = { darf: "f6ac6e13e959c03e64e420eeafa9bf67", lesen: "e7990d091538bff34d3421b940961b73" };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-03-15T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

describe("C4-D6a · geste à l'écran — AUS = hier", () => {
  it("clé absente, « aus », « true » : le HTML de TrackerLos est celui d'hier à l'octet (avec et sans droit)", () => {
    for (const w of [undefined, "aus", "true"]) {
      _readFromFuerBank(w === undefined ? PROD : { ...PROD, [KEY]: w });
      expect(md5(rendre(true)), String(w)).toBe(HIER.darf);
      expect(md5(rendre(false)), String(w)).toBe(HIER.lesen);
    }
  });
  it("clé AN sans droit d'écrire : hier aussi (lecture seule, aucun bouton)", () => {
    _readFromFuerBank({ ...PROD, [KEY]: "an" });
    expect(md5(rendre(false))).toBe(HIER.lesen);
  });
  it("clé AN avec droit : un bouton « Korrigieren » dans la cellule LN-Nr. de chaque ligne LN (4), 44 px, rien d'autre ne bouge", () => {
    _readFromFuerBank({ ...PROD, [KEY]: "an" });
    const html = rendre(true);
    expect(md5(html)).not.toBe(HIER.darf);
    const knoepfe = html.match(/data-testid="trl-korrigieren-\d+"/g) || [];
    expect(knoepfe).toEqual(["0", "1", "2", "3"].map((i) => `data-testid="trl-korrigieren-${i}"`));
    expect((html.match(/<button[^>]*trl-korrigieren[^>]*>/g) || []).every((b) => b.includes("min-height:44px"))).toBe(true);
    expect(html).not.toContain("Aktion");   // aucune colonne neuve : le bouton reste visible sans défiler la table (capture 1280 du 06.12)
    expect(html).not.toContain("trl-korrektur");   // le formulaire ne s'ouvre qu'au clic
    // sans l'ajout AN (l'enveloppe et le bouton de la cellule LN-Nr.), le HTML est celui d'hier : rien d'autre n'a bougé
    const ohne = html.replace(/<div style="[^"]*"><span>([^<]*)<\/span><button[^>]*trl-korrigieren-\d+[^>]*>[^<]*<\/button><\/div>/g, "$1");
    expect(md5(ohne)).toBe(HIER.darf);
    expect(html).not.toMatch(/Person|Mitarbeiter/);   // aucun nom de personne (la fixture n'en porte pas ; le titre du Los est un chantier inventé)
  });
});
