// ============================================================
//  N1 · LIGNE 215 (M4.8, 13.12.2026, clé zwilling:alt_rueckbau_1213) — LES CARTES NETZ QUI DOUBLENT LE CATALOGUE SE TAISENT.
//   ① sous rueckbau AN + catalogue AN (katalogErsetzt), le Cockpit ne monte plus : « Eskalation: Kette und verantwortliche
//      Funktion », « Profil-Verteilung (v3) », « Alles auf Stufe 3 außer Lohn und Geld » ; AUS (ou catalogue éteint) : la
//      garde d'hier, intacte, au caractère près
//   ② aucun fichier supprimé ; les cartes qui ne doublent pas le catalogue restent montées comme hier
//  Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { katalogErsetzt } from "../../modules/tagesbericht/zwillingVerteilung.js";
import { RUECKBAU_SCHALTER } from "../../modules/zwillingRegler/etape8/schalter.js";
import { VERTEILUNG_SCHALTER as KATALOG } from "../../modules/zwillingRegler/stand.js";

const COCKPIT = "src/modules/tagesbericht/components/NetzCockpit.jsx";
const quelle = () => fs.readFileSync(COCKPIT, "utf8");
const zeile = (karte) => quelle().split("\n").find((z) => z.includes(`? <${karte}`));

beforeEach(() => { KARTE.an = new Set(); schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"]))); });   // DOSSIER (19.12, A61) : zwillingRegler/stand.js lit le lecteur pur — la même carte que le mock
afterEach(() => { schalterLeserSetzen(null); });

describe("① les trois cartes qui doublent le catalogue", () => {
  const GARDEN = {
    EskalationVerantwortungKarte: "an.steuerung === true && rejeuReglageDarf(ich && ich.drole) && zwillingRejeuReglageAn() && zwillingVerantwortungAn() ?",
    ProfilVerteilungKarte: "profilVerteilungHier(an, ich && ich.drole) ?",
    Stufe3VorschlagKarte: "an.steuerung === true && stufe3VorschlagDarf(ich && ich.drole) && stufe3VorschlagAn() ?",
  };
  for (const [karte, hier] of Object.entries(GARDEN)) {
    it(`${karte} : !katalogErsetzt() devant la garde d'hier, intacte`, () => {
      const z = zeile(karte);
      expect(z).toBeTruthy();
      expect(z).toContain(`{!expertenZu && !katalogErsetzt() && ${hier} <${karte}`);
    });
  }
  it("katalogErsetzt : vrai seulement rueckbau AN ET catalogue AN (AUS ou catalogue seul : l'écran d'hier)", () => {
    expect(katalogErsetzt()).toBe(false);
    KARTE.an.add(RUECKBAU_SCHALTER);
    expect(katalogErsetzt()).toBe(false);
    KARTE.an.delete(RUECKBAU_SCHALTER); KARTE.an.add(KATALOG);
    expect(katalogErsetzt()).toBe(false);
    KARTE.an.add(RUECKBAU_SCHALTER);
    expect(katalogErsetzt()).toBe(true);
  });
  it("katalogErsetzt vient du même module que la carte Verteilung (une seule règle)", () => {
    // R214 (13.12) retire la carte Verteilung et son import verteilungHier : katalogErsetzt reste importé du même module (une seule règle).
    expect(quelle()).toContain('import { katalogErsetzt } from "../zwillingVerteilung.js";');
    expect(quelle()).not.toMatch(/function katalogErsetzt|const katalogErsetzt/);
    expect(quelle().split("katalogErsetzt()").length - 1).toBe(3);
  });
});

describe("② rien d'effacé, le reste comme hier", () => {
  it("les fichiers des trois cartes restent", () => {
    for (const f of ["EskalationVerantwortungKarte", "ProfilVerteilungKarte", "Stufe3VorschlagKarte"])
      expect(fs.existsSync(`src/modules/tagesbericht/components/${f}.jsx`)).toBe(true);
  });
  it("les cartes qui ne doublent pas le catalogue ne lisent pas katalogErsetzt", () => {
    for (const k of ["FunktionReglerKarte", "SignalKanalKarte", "EntlastungKarte", "KetteFusionKarte", "NetzPauseFragtKarte"]) {
      const z = zeile(k);
      expect(z).toBeTruthy();
      expect(z).not.toContain("katalogErsetzt");
    }
  });
});
